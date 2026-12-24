#!/usr/bin/env python3
"""Compile data/ and chapters/ into volumes/ (Markdown) and data/json/ (engine import).

Usage: python3 tools/build.py [--alt-names]
  --alt-names  apply the replacement names in data/display_names.psv to volumes/ and data/json/
The .psv and mission .txt files plus chapters/ are the sources; never edit volumes/ by hand.
"""
import collections, json, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA, CH, VOL = ROOT / "data", ROOT / "chapters", ROOT / "volumes"


def psv(name):
    lines = [l for l in (DATA / f"{name}.psv").read_text().splitlines() if l.strip()]
    head = lines[0].split("|")
    rows = []
    for n, line in enumerate(lines[1:], 2):
        cells = line.split("|")
        if len(cells) != len(head):
            raise SystemExit(f"{name}.psv:{n}: expected {len(head)} fields, found {len(cells)}")
        rows.append(dict(zip(head, cells)))
    return rows


KEYS = {"N": "narrative", "C": "characters", "G": "gates", "L": "location", "S": "support",
        "A": "antagonists", "O": "objectives", "B": "beats", "ST": "stealth", "LO": "loud",
        "OP": "optional", "F": "failure", "K": "checkpoints", "H": "heat", "E": "evidence",
        "P": "payout", "CC": "character_consequences", "RC": "relationship_consequences",
        "DC": "district_consequences", "U": "unlocks", "R": "replay", "D": "dialogue"}


def missions():
    out = []
    for f in ("missions_a.txt", "missions_b.txt"):
        for line in (DATA / f).read_text().splitlines():
            if line.startswith("#") and not line.startswith("## "):
                continue
            if line.startswith("## "):
                mid, name, act = line[3:].split("|")
                out.append({"id": mid, "name": name, "act": act})
            elif line.strip():
                key, text = line.split(" ", 1)
                if key not in KEYS or KEYS[key] in out[-1]:
                    raise SystemExit(f"{f}: bad or repeated key {key} in {out[-1]['id']}")
                out[-1][KEYS[key]] = text
    return out


TABLES = ["districts", "factions", "npcs", "vehicles", "weapons", "properties", "species",
          "activities", "categories", "businesses", "tipping", "feed", "stations", "tracks",
          "microdetails", "qa"]


def load():
    d = {t: psv(t) for t in TABLES}
    d["missions"] = missions()
    return d


def money(v):
    return f"${int(v):,}".replace("$-", "-$")


def table(head, rows):
    return "\n".join(["| " + " | ".join(head) + " |", "|" + "---|" * len(head)]
                     + ["| " + " | ".join(str(c) for c in r) + " |" for r in rows])


def group(rows, key):
    g = collections.OrderedDict()
    for r in rows:
        g.setdefault(r[key], []).append(r)
    return g


def bullets(pairs):
    return "\n".join(f"- **{k}:** {v}" for k, v in pairs)


def payout(p):
    """'clean/dirty/loot', optionally one set per branch separated by ';'."""
    res = []
    for part in p.split(";"):
        m = re.match(r"\s*(-?\d+)/(-?\d+)/(-?\d+)\s*(\w*)", part)
        res.append(((m.group(4) or "").capitalize(), *[money(x) for x in m.groups()[:3]]))
    return res


def r_missions(d):
    out = []
    for act, ms in group(d["missions"], "act").items():
        out.append(f"## {act}: {len(ms)} missions\n")
        for m in ms:
            pay = payout(m["payout"])
            col = lambda i: "; ".join((f"{p[0]} {p[i]}" if p[0] else p[i]) for p in pay)
            beats = re.sub(r"\s*(\d+)\. ", r"\n\1. ", " " + m["beats"]).strip()
            out.append(f"### {m['id']}. {m['name']}\n\n{m['narrative']}\n\n> {m['dialogue']}\n\n"
                       + bullets([("Character requirement", m["characters"]), ("Entry gates", m["gates"]),
                                  ("Location", m["location"]), ("Supporting characters", m["support"]),
                                  ("Antagonists", m["antagonists"]), ("Objectives", m["objectives"])])
                       + f"\n\n**Mission beats**\n\n{beats}\n\n"
                       + bullets([("Stealth branch", m["stealth"]), ("Loud branch", m["loud"]),
                                  ("Optional objective", m["optional"]), ("Failure conditions", m["failure"]),
                                  ("Checkpoints", m["checkpoints"]), ("Police heat", m["heat"]),
                                  ("Evidence generated", m["evidence"])])
                       + "\n\n" + table(["Clean payout", "Dirty payout", "Loot-bag value"], [[col(1), col(2), col(3)]])
                       + "\n\n" + bullets([("Character consequences", m["character_consequences"]),
                                           ("Relationship consequences", m["relationship_consequences"]),
                                           ("District consequences", m["district_consequences"]),
                                           ("Unlock rewards", m["unlocks"]), ("Replay", m["replay"])]) + "\n")
    return "\n".join(out)


MISSION_RE = r"\b(?:P0\d|I{1,3}\d\d|IV\d\d|V\d\d|E0\d)\b"


def flag_table(d):
    """[(flag, setter id, branch, consequence, [reader ids])] in campaign order."""
    rows, seen = [], set()
    for m in d["missions"]:
        for branch in ("stealth", "loud", "unlocks"):
            for f in re.findall(r"`(\w+)`", m[branch]):
                if f in seen:
                    continue
                own = [x for x in d["missions"] if x is not m and any(f"`{f}`" in x[k] for k in KEYS.values())]
                if own and d["missions"].index(own[0]) < d["missions"].index(m):
                    continue
                seen.add(f)
                readers = {x["id"] for x in own} | set(re.findall(MISSION_RE, m[branch]))
                if branch == "unlocks":
                    text = "Set by the final choice in this mission"
                else:
                    text = m[branch].split(f"`{f}`", 1)[1].strip(" ;,")
                    text = text.split(";")[0] if "`" in text else text
                rows.append((f, m["id"], branch, text, [i["id"] for i in d["missions"] if i["id"] in readers and i is not m]))
    return rows


def r_flags(d):
    return table(["Flag", "Set by", "Branch", "Consequence", "Later readers"],
                 [[f"`{f}`", s, b.capitalize(), t[:1].upper() + t[1:], ", ".join(r) or "World"] for f, s, b, t, r in flag_table(d)])


def names(d):
    n = {}
    for t in ("districts", "factions", "npcs", "missions", "businesses", "activities", "properties"):
        for r in d[t]:
            n[r["id"]] = r["name"]
    return n


def refs(text, n):
    return ", ".join(f"{n[x.strip()]} ({x.strip()})" for x in text.split(","))


def r_factions(d):
    n, out = names(d), []
    for f in d["factions"]:
        mem = [f"{p['name']} \"{p['alias']}\" ({p['id']}), {p['role'].lower()}" for p in d["npcs"] if p["faction"] == f["id"]]
        acts = [f"{a['name']} ({a['id']})" for a in d["activities"] if a["kind"] == "Faction missions" and f["id"] in a["start"] + a["reward"]]
        out.append(f"### {f['id']}. {f['name']}\n\n" + bullets([
            ("Type", f["type"]), ("Symbol", f["symbol"]), ("Colours", f["colors"]),
            ("Territory", refs(f["territory"], n)), ("Headquarters", f["hq"]),
            ("Leadership", refs(f["leader"], n)), ("Members", "; ".join(mem)),
            ("Recruitment", f["recruitment"]), ("Financial operations", f["finance"]),
            ("Vehicles", f["vehicles"]), ("Clothing", f["clothing"]), ("Weapons", f["weapons"]),
            ("Rivals", refs(f["rivals"], n)), ("Allies", refs(f["allies"], n)),
            ("Police relationship", f["police"]), ("Mission involvement", refs(f["missions"], n)),
            ("Repeatable faction activity", "; ".join(acts) or "See mission involvement"),
            ("Daily routine", f["routine"]), ("World events", f["world_events"]),
            ("Relationship consequences", f["consequences"])]) + "\n")
    return "\n".join(out)


def r_npcs(d):
    n, out = names(d), []
    order = [f["id"] for f in d["factions"]]
    label = {"CIVIC": "Civilians and professionals", "LAW": "Law and supervision"}
    g = group(d["npcs"], "faction")
    for fid in order + ["LAW", "CIVIC"]:
        out.append(f"## {n.get(fid, label.get(fid))}\n")
        for p in g[fid]:
            rel = re.sub(r"\b([NF]\d{2,3})\b", lambda m: f"{n[m.group(1)]} ({m.group(1)})", p["relationships"])
            title = p["name"] if p["name"] != "Unknown" else "Agent Sixteen"
            out.append(f"### {p['id']}. {title}\n\n" + bullets([
                ("Known as", p["alias"]), ("Age and role", f"{p['age']}; {p['role']}"),
                ("Appearance", p["appearance"]), ("Personality", p["personality"]),
                ("Background", p["background"]), ("Relationships", rel),
                ("Gameplay role", p["gameplay"]), ("Schedule", p["schedule"]),
                ("Behaviour under stress", p["behavior"])]) + "\n")
    return "\n".join(out)


def bounds(r):
    return [float(x) for x in r["bounds_km"].split(",")]


def r_worldmap(d):
    rows = []
    for r in d["districts"]:
        x0, x1, y0, y1 = bounds(r)
        rows.append([r["id"], r["name"], f"{x0:g}-{x1:g}", f"{y0:g}-{y1:g}", f"{(x1-x0)*(y1-y0):.1f} km²"])
    # schematic: one character pair per square kilometre, north at the top
    grid = [["··"] * 24 for _ in range(30)]
    for r in d["districts"]:
        x0, x1, y0, y1 = bounds(r)
        for y in range(30):
            for x in range(24):
                if x0 <= x + .5 < x1 and y0 <= y + .5 < y1:
                    grid[y][x] = r["id"][1:]
    art = "\n".join(f"{y:>2} " + " ".join(grid[y]) for y in range(29, -1, -1))
    art += "\n   " + " ".join(f"{x:02d}" for x in range(24))
    return ("**Schematic.** Each pair is one square kilometre and shows the district number; dots are connecting land or water. "
            "Districts narrower than a cell can be hidden here, so the table is authoritative.\n\n```text\n" + art + "\n```\n\n"
            + table(["ID", "District", "East-west km", "South-north km", "Area"], rows))


FOOD = {"Restaurants", "Cafés", "Diners", "Fast-food restaurants", "Cuban cafés"}


def r_districts(d):
    out = []
    for r in d["districts"]:
        x0, x1, y0, y1 = bounds(r)
        b = [x for x in d["businesses"] if x["district"] == r["id"]]
        shop = [f"{x['name']} ({x['id']})" for x in b if x["category"] not in FOOD]
        food = [f"{x['name']} ({x['id']})" for x in b if x["category"] in FOOD]
        acts = [f"{x['name']} ({x['id']})" for x in d["activities"] if x["district"] == r["id"]]
        near = min((x for x in d["districts"] if any(y["district"] == x["id"] and y["category"] in FOOD for y in d["businesses"])),
                   key=lambda o: (o["id"] != r["id"], abs(sum(bounds(o)[:2]) - x0 - x1) + abs(sum(bounds(o)[2:]) - y0 - y1)))
        day, night = r["density_day_night"].split("/")
        out.append(f"### {r['id']}. {r['name']}\n\n" + bullets([
            ("Map footprint", f"X {x0:g}-{x1:g} km, Y {y0:g}-{y1:g} km ({(x1-x0)*(y1-y0):.1f} km²)"),
            ("Architectural identity", r["architecture"]), ("Road layout", r["roads"]),
            ("Population density", f"{int(day):,} per km² by day; {int(night):,} by night"),
            ("Traffic profile", r["traffic"]), ("Economic profile", r["economy"]),
            ("NPC routines", r["routines"]), ("Police presence", r["police"]),
            ("Criminal presence", r["crime"]),
            ("Shops and services", "; ".join(shop) or "No permanent shop; supplies arrive by mobile vendor from the nearest served district"),
            ("Restaurants", "; ".join(food) or f"No permanent kitchen; residents eat at home or travel to {near['name']} ({near['id']})"),
            ("Activities", "; ".join(acts) or "Free-roam events listed below"),
            ("Hidden location", r["hidden"]), ("Environmental and world events", r["events"]),
            ("Weather behaviour", r["weather"]), ("Day and night", r["day_night"])]) + "\n")
    return "\n".join(out)


SEC = {0: "None needed", 1: "Lock and one camera", 2: "Two cameras and panic button", 3: "Camera coverage, alarm and trained staff",
       4: "Guard, silent alarm and reinforced room", 5: "Continuous monitoring, guards and timed vault"}


def r_businesses(d):
    n, out = names(d), []
    g = group(d["businesses"], "category")
    for c in d["categories"]:
        out.append(f"## {c['category']}\n\n" + bullets([
            ("Shared services", c["services"]), ("Customer routine", c["customers"]),
            ("Economic persistence", c["economy"])]) + "\n")
        for b in g[c["category"]]:
            out.append(f"### {b['id']}. {b['name']}\n\n" + bullets([
                ("Location", f"{n[b['district']]} ({b['district']})"), ("Exterior", b["exterior"]),
                ("Interior", b["interior"]), ("Opening hours", b["hours"]), ("Employees", b["staff"]),
                ("Merchandise, services and prices", b["goods"]),
                ("Security", f"Tier {b['sec']}. {SEC[int(b['sec'])]}"),
                ("Register / safe", f"{money(b['register'])} / {money(b['safe'])}"),
                ("Reputation / average daily net", f"{b['rep']} of 100 / {money(b['net_day'])}"),
                ("Protected status" if b["hook"].startswith("Unrobbable") else "Opportunity and story hook", b["hook"])]) + "\n")
    return "\n".join(out)


def r_species(d):
    out = []
    for g, rows in group(d["species"], "group").items():
        out.append(f"### {g} ({len(rows)})\n\n" + table(
            ["ID", "Species", "Habitat", "Behaviour", "Diet", "Active", "Reaction", "Sound", "Target population"],
            [[r["id"], r["name"], r["habitat"], r["behavior"], r["diet"], r["active"], r["reaction"], r["sound"], f"{int(r['pop']):,}"] for r in rows]) + "\n")
    return "\n".join(out)


def r_vehicles(d):
    out = []
    marine = {"Jet skis", "Speedboats", "Fishing boats", "Yachts", "Airboats"}
    air = {"Helicopters", "Fixed-wing aircraft"}
    for g, rows in group(d["vehicles"], "class").items():
        out.append(f"### {g} ({len(rows)})\n")
        for r in rows:
            name = f"{r['maker']} {r['model']}"
            if g in air:
                acc = "Uses climb and airspeed model"
            elif g in marine or r["accel_0_100_s"] == "0" or int(r["top_kmh"]) < 100:
                acc = "Pedal effort model" if r["accel_0_100_s"] == "0" else f"{r['accel_0_100_s']} s to 80 percent of top speed"
            else:
                acc = f"{r['accel_0_100_s']} s to 100 km/h"
            brake = "Runway or hover model" if r["brake_100_0_m"] == "0" else (
                f"{r['brake_100_0_m']} m stop from cruising speed" if g in marine or int(r["top_kmh"]) < 100 else f"{r['brake_100_0_m']} m from 100 km/h")
            out.append(f"**{r['id']}. {name}**\n\n" + table(
                ["Price", "Acceleration", "Top speed", "Braking", "Handling", "Weight", "Durability", "Energy", "NPC desirability", "Theft tier"],
                [[money(r["price"]), acc, f"{r['top_kmh']} km/h", brake, r["handling"], f"{int(r['weight_kg']):,} kg", r["durability"], r["energy"], r["desirability"], r["theft"]]])
                + f"\n\n**Customisation:** {r['custom']}. **Interior:** {r['interior']}. **Sound:** {r['sound']}.\n")
    return "\n".join(out)


def r_weapons(d):
    out = []
    for g, rows in group(d["weapons"], "category").items():
        out.append(f"### {g} ({len(rows)})\n")
        if g == "Defensive equipment":
            out.append(table(["ID", "Name", "Price", "Visual identity", "Animation and trade-off", "Sound", "Acquisition"],
                             [[r["id"], r["name"], money(r["price"]), r["identity"], r["animation"], r["sound"], r["acquisition"]] for r in rows]) + "\n")
            continue
        out.append(table(["ID", "Name", "Damage", "Range m", "Rate/min", "Capacity", "Recoil", "Accuracy", "Reload s", "Price"],
                         [[r["id"], r["name"], r["damage"], r["range_m"], r["rpm"], r["magazine"] if r["magazine"] != "0" else "None", r["recoil"], r["accuracy"], r["reload_s"], money(r["price"])] for r in rows]) + "\n")
        out.append(table(["Name", "Visual identity", "Animation", "Sound", "Acquisition"],
                         [[r["name"], r["identity"], r["animation"], r["sound"], r["acquisition"]] for r in rows]) + "\n")
    return "\n".join(out)


def r_properties(d):
    n = names(d)
    out = []
    for g, rows in group(d["properties"], "type").items():
        out.append(f"### {g} ({len(rows)})\n")
        for r in rows:
            out.append(f"**{r['id']}. {r['name']}**, {n[r['district']]} ({r['district']}). {r['interior']}.\n\n" + table(
                ["Price", "Weekly cost", "Storage", "Parking", "Security 0-5", "Privacy", "Comfort"],
                [[money(r["price"]), money(r["weekly"]), r["storage"], r["parking"], r["security"], r["privacy"], r["comfort"]]])
                + f"\n\n**Customisation:** {r['customization']}. **Visitors:** {r['visits']}.\n")
    return "\n".join(out)


def r_activities(d):
    n, out = names(d), []
    for g, rows in group(d["activities"], "kind").items():
        out.append(f"### {g} ({len(rows)})\n\n" + table(
            ["ID", "Activity", "District", "Starting condition", "Objective", "Scoring", "Reward", "Failure", "Replay variation"],
            [[r["id"], r["name"], n[r["district"]], r["start"], r["objective"], r["scoring"], r["reward"], r["fail"], r["replay"]] for r in rows]) + "\n")
    return "\n".join(out)


def r_tipping(d):
    out = []
    for r in d["tipping"]:
        out.append(f"**{r['role']}**\n\n" + table(["Tier", "Step-by-step reaction"],
                   [["None", r["none"]], ["Small", r["small"]], ["Generous", r["generous"]], ["Heavy / bribe", r["heavy"]]]) + "\n")
    out.append("**Context modifiers.** Relationship 60+: one step warmer. Intoxication 60+: every role adds a water offer or removal step. "
               "Violent or Psycho profile: staff keep distance and alert security. Prior abuse: only the None response, regardless of payment. "
               "Clothing below the venue rule: host and bouncer resolve clothing before money. High venue status changes seating, never consent.")
    return "\n".join(out)


def simple(name, heads):
    return lambda d: table(heads, [list(r.values()) for r in d[name]])


def r_radio(d):
    return ("**Stations**\n\n" + simple("stations", ["Station", "Genre", "Host", "Identity", "Schedule"])(d)
            + "\n\n**Original tracks**\n\n" + simple("tracks", ["No.", "Title", "Fictional artist", "Station", "Key and tempo", "Main use"])(d))


def r_qa(d):
    out = []
    heads = ["Unit", "Integration", "Gameplay", "Performance", "Persistence", "Save/load", "NPC behaviour", "Collision", "Mission branch", "Multiplayer", "Accessibility", "Exploit"]
    for r in d["qa"]:
        v = list(r.values())
        out.append(f"### {v[0]} ({v[1]})\n\n" + table(["Test type", "Required case"], list(zip(heads, v[2:]))) + "\n")
    return "\n".join(out)


RENDER = {"missions": r_missions, "flags": r_flags, "factions": r_factions, "npcs": r_npcs, "worldmap": r_worldmap,
          "districts": r_districts, "businesses": r_businesses, "species": r_species, "vehicles": r_vehicles,
          "weapons": r_weapons, "properties": r_properties, "activities": r_activities, "tipping": r_tipping,
          "feed": simple("feed", ["Trigger", "Author", "Post", "World effect"]),
          "microdetails": simple("microdetails", ["Detail", "Trigger", "Behaviour", "Connected system"]),
          "radio": r_radio, "qamatrix": r_qa}

SECTIONS = [("M", "1. Exact Mechanics & Inputs"), ("S", "2. States & Transitions"), ("E", "3. Edge Cases & Failure Modes"),
            ("P", "4. Persistence & World Impact"), ("H", "5. Contextual HUD/UI Rules")]


def systems(text):
    """Yield (id, name, fields, start, end) for each @@SYS block."""
    for m in re.finditer(r"^@@(SYS-\d+) (.+)\n((?:[MSEPHQ]: .+\n?)+)", text, re.M):
        yield m.group(1), m.group(2), dict(l.split(": ", 1) for l in m.group(3).strip().splitlines()), m


def expand(text, d):
    def sysblock(m):
        f = dict(l.split(": ", 1) for l in m.group(3).strip().splitlines())
        body = "\n\n".join(f"**{t}**\n\n{f[k]}" for k, t in SECTIONS)
        qa = "\n".join(f"- [ ] {x.strip()}" for x in f["Q"].split(";;"))
        return f"## {m.group(1)}. {m.group(2)}\n\n{body}\n\n**Acceptance checks**\n\n{qa}\n"
    text = re.sub(r"^@@(SYS-\d+) (.+)\n((?:[MSEPHQ]: .+\n?)+)", sysblock, text, flags=re.M)
    return re.sub(r"\{\{(\w+)\}\}", lambda m: RENDER[m.group(1)](d), text)


VOLUMES = [(1, "Vision, Controls and Protagonists", range(1, 6)), (2, "Relationships and Campaign", range(6, 9)),
           (3, "Factions, Cast and Police", range(9, 12)), (4, "Characters, Animation and Physics", range(12, 16)),
           (5, "World and Districts", range(16, 18)), (6, "Businesses, Beaches and Wildlife", range(18, 21)),
           (7, "Nightlife, Social Systems and Economy", range(21, 24)), (8, "Vehicles and Combat", range(24, 26)),
           (9, "Properties, World Simulation and Interface", range(26, 34)), (10, "Technology, Quality and Production", range(34, 41))]


def main():
    d = load()
    alt = psv("display_names") if "--alt-names" in sys.argv else []

    def rename(s):
        for r in sorted(alt, key=lambda r: -len(r["current"])):
            for a, b in ((r["current"], r["alternative"]), (r["current"].upper(), r["alternative"].upper())):
                s = re.sub(rf"\b{re.escape(a)}\b", b, s)
        return s
    raw = "\n\n".join(p.read_text().strip() for p in sorted(CH.glob("*.md"))) + "\n"
    chapters = {}
    for part in re.split(r"(?m)^(?=# Chapter )", raw):
        if part.strip():
            chapters[int(re.match(r"# Chapter (\d+)", part).group(1))] = part.strip()
    if VOL.exists():
        shutil.rmtree(VOL)
    VOL.mkdir()
    index = []
    for num, title, rng in VOLUMES:
        fn = f"volume-{num:02d}-{re.sub('[^a-z]+', '-', title.lower()).strip('-')}.md"
        toc = "\n".join("- " + chapters[c].splitlines()[0][2:] for c in rng)
        body = "\n\n---\n\n".join(expand(chapters[c] + "\n", d).strip() for c in rng)
        text = f"# VIBE CITY: LEONIA, Volume {num}\n\n*{title}. Generated from `data/` and `chapters/` by `tools/build.py`.*\n\n{toc}\n\n---\n\n{body}\n"
        (VOL / fn).write_text(rename(re.sub(r"\n{3,}", "\n\n", text)))
        index.append((num, title, fn, [chapters[c].splitlines()[0][10:] for c in rng], len(text.split())))
    js = DATA / "json"
    js.mkdir(exist_ok=True)
    for k, v in d.items():
        (js / f"{k}.json").write_text(rename(json.dumps(v, ensure_ascii=False, indent=1)) + "\n")
    for num, title, fn, chs, words in index:
        print(f"{num:>2} {words:>7,} words  {fn}")
    print("total words", f"{sum(i[4] for i in index):,}")
    return index


if __name__ == "__main__":
    main()
