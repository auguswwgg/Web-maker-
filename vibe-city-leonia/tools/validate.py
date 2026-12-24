#!/usr/bin/env python3
"""Check coverage, references and internal consistency. Exit code 1 on any error.

Usage: python3 tools/validate.py
"""
import collections, itertools, re, sys
import build
from build import CH, KEYS, VOL, bounds, load, payout, systems

errors, notes = [], []


def need(ok, msg):
    if not ok:
        errors.append(msg)


d = load()
ids = {t: [r["id"] for r in d[t]] for t in ("districts", "factions", "npcs", "vehicles", "weapons", "properties", "species", "activities", "businesses", "missions")}
for t, l in ids.items():
    need(len(l) == len(set(l)), f"{t}: duplicate ids {[k for k, c in collections.Counter(l).items() if c > 1]}")
for t in ("npcs", "species", "activities", "businesses", "properties", "missions", "factions", "districts"):
    c = collections.Counter(r["name"] for r in d[t])
    need(max(c.values()) == 1, f"{t}: duplicate names {[k for k, v in c.items() if v > 1]}")
need(len({(v['maker'], v['model']) for v in d['vehicles']}) == len(d['vehicles']), "vehicles: duplicate model")
for t in build.TABLES:
    for i, r in enumerate(d[t], 2):
        for k, v in r.items():
            need(v.strip() != "", f"{t}.psv line {i}: empty {k}")

# --- minimum counts from the brief
acts = collections.Counter(m["act"] for m in d["missions"])
for act, n in {"Prologue": 1, "Act I": 10, "Act II": 12, "Act III": 12, "Act IV": 12, "Act V": 12, "Epilogue": 5}.items():
    need(acts[act] >= n, f"{act}: {acts[act]} missions, need {n}")
criminals = [p for p in d["npcs"] if p["faction"].startswith("F")]
for label, have, want in [("factions", len(d["factions"]), 12), ("criminal NPCs", len(criminals), 60), ("businesses", len(d["businesses"]), 172),
                          ("business categories", len({b['category'] for b in d['businesses']}), 43), ("species", len(d["species"]), 170),
                          ("vehicles", len(d["vehicles"]), 100), ("vehicle classes", len({v['class'] for v in d['vehicles']}), 28),
                          ("activities", len(d["activities"]), 100), ("activity kinds", len({a['kind'] for a in d['activities']}), 23),
                          ("tracks", len(d["tracks"]), 34), ("districts", len(d["districts"]), 27),
                          ("species groups", len({s['group'] for s in d['species']}), 12), ("property types", len({p['type'] for p in d['properties']}), 11),
                          ("weapon categories", len({w['category'] for w in d['weapons']}), 10), ("tipping roles", len(d["tipping"]), 7)]:
    need(have >= want, f"{label}: {have}, need {want}")
    notes.append(f"{label}: {have} (brief {want})")

# --- missions: every field, payouts, flags read only after being set
set_by, order = {}, ids["missions"]
for m in d["missions"]:
    miss = [k for k in KEYS.values() if not m.get(k)]
    need(not miss, f"{m['id']}: missing {miss}")
    try:
        payout(m["payout"])
    except Exception:
        need(False, f"{m['id']}: bad payout {m['payout']}")
    for k in ("stealth", "loud", "unlocks"):
        for f in re.findall(r"`(\w+)`", m[k]):
            set_by.setdefault(f, m["id"])
set_by["black_car"] = "P01"
for m in d["missions"]:
    for k in KEYS.values():
        for f in re.findall(r"`(\w+)`", m[k]):
            need(f in set_by, f"{m['id']}.{k}: flag `{f}` is never set")
            if f in set_by:
                need(order.index(set_by[f]) <= order.index(m["id"]), f"{m['id']}: reads `{f}` before {set_by[f]} sets it")
    for x in re.findall(r"\bD(\d\d)\b", m["location"]):
        need("D" + x in ids["districts"], f"{m['id']}: unknown district D{x}")
    for g in re.findall(r"\b(?:P0\d|I{1,3}\d\d|IV\d\d|V\d\d|E0\d)\b", m["gates"]):
        need(g in order and order.index(g) < order.index(m["id"]), f"{m['id']}: gate {g} is not earlier")
    need(m["stealth"] != m["loud"], f"{m['id']}: branches are identical")
pieces = {}
for m in d["missions"]:
    for p in re.findall(r"Ledger piece (L\d)", m["unlocks"]):
        pieces[p] = m["id"]
need(sorted(pieces) == [f"L{i}" for i in range(1, 8)], f"ledger pieces {pieces}")

# --- reachability: which missions does the finale depend on?
gate = {}
last = {}
for m in d["missions"]:
    gate[m["id"]] = {g for g in re.findall(build.MISSION_RE, m["gates"])}
    if "through" in m["gates"]:
        a, b = re.findall(build.MISSION_RE, m["gates"])[:2]
        gate[m["id"]] |= set(order[order.index(a):order.index(b) + 1])
    last[m["act"]] = m["id"]
acts_order = list(last)
for m in d["missions"]:
    i = acts_order.index(m["act"])
    if i:
        gate[m["id"]].add(last[acts_order[i - 1]])
need_set, stack = set(), ["V12"]
while stack:
    x = stack.pop()
    if x not in need_set:
        need_set.add(x)
        stack += gate[x]
main_line = [x for x in order if not x.startswith("E")]
optional = [x for x in main_line if x not in need_set]
for p, mid in pieces.items():
    need(mid in need_set, f"ledger piece {p} is in optional mission {mid}")
notes.append(f"optional campaign missions: {optional}")

# --- cross references
D, N, F, M = (set(ids[t]) for t in ("districts", "npcs", "factions", "missions"))
for t in ("businesses", "activities", "properties"):
    for r in d[t]:
        need(r["district"] in D, f"{r['id']}: unknown district {r['district']}")
for f in d["factions"]:
    need(set(f["territory"].split(",")) <= D, f"{f['id']}: territory")
    need(set(f["missions"].split(",")) <= M, f"{f['id']}: missions {set(f['missions'].split(',')) - M}")
    need(f["leader"] in N, f"{f['id']}: leader")
    need(sum(p["faction"] == f["id"] for p in d["npcs"]) == 5, f"{f['id']}: needs five members")
    for key in ("rivals", "allies"):
        for o in f[key].split(","):
            other = next(x for x in d["factions"] if x["id"] == o)
            need(f["id"] in other[key].split(","), f"{f['id']} lists {o} in {key}, but {o} does not list {f['id']}")
    need(not set(f["rivals"].split(",")) & set(f["allies"].split(",")), f"{f['id']}: rival and ally overlap")
for p in d["npcs"]:
    need(int(p["age"]) >= 18, f"{p['id']}: under 18")
    for x in re.findall(r"\bN\d{3}\b", " ".join(p.values())):
        need(x in N, f"{p['id']}: unknown {x}")
    for x in re.findall(r"\b(?:I{1,3}\d\d|IV\d\d|V\d\d|P0\d|E0\d)\b", p["gameplay"]):
        need(x in M, f"{p['id']}: unknown mission {x}")
for t in d["tracks"]:
    need(t["station"] in {s["station"] for s in d["stations"]}, f"track {t['no']}: unknown station")
for a, b in itertools.combinations(d["districts"], 2):
    ax0, ax1, ay0, ay1 = bounds(a); bx0, bx1, by0, by1 = bounds(b)
    need(min(ax1, bx1) <= max(ax0, bx0) or min(ay1, by1) <= max(ay0, by0), f"map overlap {a['id']} {b['id']}")
cats = {c["category"] for c in d["categories"]}
for b in d["businesses"]:
    need(b["category"] in cats, f"{b['id']}: category {b['category']}")
need(len({b["interior"] for b in d["businesses"]}) == len(d["businesses"]), "duplicate interior")
for v in d["vehicles"]:
    need(v["theft"] in "123", f"{v['id']}: theft tier")

# --- systems and chapters
raw = "\n\n".join(p.read_text() for p in sorted(CH.glob("*.md")))
found = list(systems(raw))
need([s[0] for s in found] == [f"SYS-{i:02d}" for i in range(1, len(found) + 1)], "system numbering")
need(len(found) == raw.count("@@SYS"), "malformed system block")
for sid, name, f, _ in found:
    need(set(f) == set("MSEPHQ"), f"{sid}: sections {sorted(f)}")
    need(len(f.get("Q", "").split(";;")) >= 3, f"{sid}: fewer than 3 acceptance checks")
need([int(x) for x in re.findall(r"^# Chapter (\d+)", raw, re.M)] == list(range(1, 41)), "chapters 1-40 in order")
for x in re.findall(r"SYS-(\d+)", raw):
    need(1 <= int(x) <= len(found), f"unknown SYS-{x}")
for f in re.findall(r"`(\w+)`", raw):
    need(f in set_by, f"chapters: flag `{f}` never set")
covered = set()
for q in d["qa"]:
    for part in q["systems"].replace("SYS-", "").split(", "):
        a, _, b = part.partition("-")
        covered |= set(range(int(a), int(b or a) + 1))
need(covered == set(range(1, len(found) + 1)), f"QA matrix misses {set(range(1, len(found) + 1)) - covered}")

# --- generated text
text = "\n".join(p.read_text() for p in sorted(VOL.glob("*.md")))
need("{{" not in text and "@@SYS" not in text, "unexpanded directive")
for bad in ("etc.", "and more", "various activities", "additional content", "TBD", "TODO", "lorem"):
    for m in re.finditer(r"(?<!\w)" + re.escape(bad) + r"(?!\w)", text, re.I):
        ctx = text[max(0, m.start() - 40):m.end() + 25].replace("\n", " ")
        need(bad == "and more" and re.search(r"and more \w+", ctx), f"banned phrase '{bad}': ...{ctx}...")

notes.append(f"systems: {len(found)}, all with five sections and acceptance checks")
notes.append(f"missions: {len(d['missions'])} {dict(acts)}; {len(set_by)} persistent flags")
print("\n".join(notes))
if errors:
    print(f"\n{len(errors)} ERRORS"); print("\n".join(errors)); sys.exit(1)
print("\nAll checks passed.")
