#!/usr/bin/env python3
"""Check the structure of every data/level-N.json. Exit 1 on any fault."""
import json, sys
from collections import Counter
from pathlib import Path

errors, ids, stems = [], set(), set()
files = sorted((Path(__file__).resolve().parent.parent / "data").glob("level-*.json"))
for f in files:
    level = int(f.stem.split("-")[1])
    for s in json.loads(f.read_text(encoding="utf-8")):
        def bad(msg, sid=s["id"]):
            errors.append(f"{sid}: {msg}")
        if s["level"] != level:
            bad("wrong level")
        if s["id"] in ids:
            bad("duplicate set id")
        ids.add(s["id"])
        if Counter(q["section"] for q in s["questions"]) != {"English": 2, "DILR": 2, "Maths": 2}:
            bad("needs 2 questions per section")
        for q in s["questions"]:
            if q["id"] in ids:
                bad("duplicate question id " + q["id"])
            ids.add(q["id"])
            if len(q["options"]) != 4 or len(set(q["options"])) != 4:
                bad("needs 4 different options " + q["id"])
            if q["answer"] not in range(4):
                bad("bad answer index " + q["id"])
            if not (q["stem"].strip() and q["why"].strip()):
                bad("empty text " + q["id"])
            key = (q.get("context", ""), q["stem"], tuple(sorted(q["options"])))
            if key in stems:
                bad("repeated question " + q["id"])
            stems.add(key)

if not files:
    errors.append("no level files")
print("\n".join(errors) or f"OK: {len(files)} levels, {len(stems)} questions")
sys.exit(1 if errors else 0)
