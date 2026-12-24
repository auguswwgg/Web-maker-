#!/usr/bin/env python3
"""Build the data files used by reader/index.html from volumes/. Run after tools/build.py."""
import json, re
from build import ROOT, VOLUMES, VOL, load, bounds

out = []
for (num, title, _), path in zip(VOLUMES, sorted(VOL.glob("*.md"))):
    for part in re.split(r"(?m)^(?=# Chapter )", path.read_text())[1:]:
        head, md = part.split("\n", 1)
        n, name = re.match(r"# Chapter (\d+)\. (.+)", head).groups()
        out.append({"n": int(n), "v": num, "vt": title, "t": name, "md": re.sub(r"\n---\s*$", "", md.strip())})
d = load()
dist = [{"id": r["id"], "name": r["name"], "b": bounds(r), "a": r["architecture"], "h": r["hidden"], "n": r["day_night"]} for r in d["districts"]]
for name, rows in (("chapters", out), ("districts", dist)):
    (ROOT / "reader" / f"{name}.json").write_text("[\n" + ",\n".join(json.dumps(r, ensure_ascii=False) for r in rows) + "\n]\n")
print(len(out), "chapters,", len(dist), "districts")
