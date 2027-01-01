#!/usr/bin/env python3
"""Check the structure of the built question bank and facts. Exit 1 on any fault."""
import json, sys
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"
errors, ids, total = [], set(), 0

for level in range(1, 6):
    bank = json.loads((DATA / f"bank-L{level}.json").read_text(encoding="utf-8"))
    for section in ("English", "DILR", "Maths"):
        groups = {}
        for q in bank[section]:
            total += 1
            def bad(msg, q=q):
                errors.append(f"{q['id']}: {msg}")
            if q["id"] in ids:
                bad("duplicate id")
            ids.add(q["id"])
            if not q["id"].startswith(f"L{level}-"):
                bad("wrong level")
            if len(q["options"]) != 4 or len({o.strip().lower() for o in q["options"]}) != 4:
                bad("needs 4 different options")
            if q["answer"] not in range(4):
                bad("bad answer index")
            if not (q["stem"].strip() and q["why"].strip() and all(o.strip() for o in q["options"])):
                bad("empty text")
            if section == "DILR":
                groups.setdefault(q["g"], []).append(q)
        if any(len(v) != 2 or v[0]["context"] != v[1]["context"] or v[0].get("chart") != v[1].get("chart") for v in groups.values()):
            errors.append(f"level {level}: every DILR group needs 2 questions with one context and chart")
        for q in bank[section]:
            c = q.get("chart")
            if c and not (c["type"] in ("bar", "line", "donut") and c["title"] and 1 <= len(c["series"]) <= 2
                          and all(len(s["values"]) == len(c["labels"]) and all(v > 0 for v in s["values"]) for s in c["series"])
                          and (c["type"] != "donut" or (len(c["labels"]) <= 5 and sum(c["series"][0]["values"]) == 100 and c.get("total")))):
                errors.append(f"{q['id']}: bad chart")
        if len(bank[section]) < 200:
            errors.append(f"level {level} {section}: only {len(bank[section])} questions")

facts = json.loads((DATA / "facts.json").read_text(encoding="utf-8"))
for f in facts:
    if not all(str(f.get(k, "")).strip() for k in ("id", "category", "title", "fact", "more")):
        errors.append(f"fact {f.get('id')}: empty field")
    if not f["source"]["url"].startswith("https://"):
        errors.append(f"fact {f['id']}: source needs https")
if len({f["id"] for f in facts}) != len(facts):
    errors.append("duplicate fact id")
if total < 5000:
    errors.append(f"only {total} questions")

print("\n".join(errors[:40]) or f"OK: {total} questions, {len(facts)} facts")
sys.exit(1 if errors else 0)
