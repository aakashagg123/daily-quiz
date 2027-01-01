#!/usr/bin/env python3
"""Merge tools/src into data/bank-L{n}.json and write data/facts.json.

Question ids come from the question text, so a rebuild keeps ids and option order stable.
legacy_L{n}.json holds the first 360 questions with the ids already in saved progress.
"""
import glob, hashlib, json, random, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC, DATA = ROOT / "tools" / "src", ROOT / "data"
SECTIONS = {"english": "English", "dilr": "DILR", "maths": "Maths"}


def digest(*parts):
    return hashlib.sha256("\x1f".join(parts).encode()).hexdigest()


def read(name):
    path = SRC / name
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else []


def question(level, code, raw, context):
    h = digest(context, raw["stem"], *sorted(raw["options"]))
    options = list(raw["options"])
    random.Random(h).shuffle(options)
    q = {"id": f"L{level}-{code}{h[:8]}", "stem": raw["stem"], "options": options,
         "answer": options.index(raw["options"][0]), "why": raw["why"]}
    if context:
        q["context"] = context
    return q


def build(level):
    bank = {s: [] for s in SECTIONS.values()}
    seen = set()

    def add(section, q, group=None):
        key = (q.get("context", ""), q["stem"], tuple(sorted(q["options"])))
        if key in seen:
            return False
        seen.add(key)
        if group:
            q["g"] = group
        bank[section].append(q)
        return True

    legacy = read(f"legacy_L{level}.json")
    for q in legacy:
        q = dict(q)
        section = q.pop("section")
        add(section, q, q["id"].rsplit("-", 1)[0] if section == "DILR" else None)
    for raw in read(f"english_L{level}.json"):
        add("English", question(level, "E", raw, ""))
    for raw in read(f"maths_L{level}.json"):
        add("Maths", question(level, "M", raw, ""))
    for item in read(f"dilr_L{level}.json"):
        pair = [question(level, "D", raw, item["context"]) for raw in item["questions"]]
        group = "P" + pair[0]["id"]
        if len(pair) == 2 and not any((q["context"], q["stem"], tuple(sorted(q["options"]))) in seen for q in pair):
            for q in pair:
                add("DILR", q, group)

    # Fixed shuffled order, with each DILR pair kept together.
    for section, items in bank.items():
        items.sort(key=lambda q: (digest(q.get("g", q["id"])), q["id"]))
    (DATA / f"bank-L{level}.json").write_text(json.dumps(bank, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    counts = {s: len(v) for s, v in bank.items()}
    print(f"level {level}: {counts} = {sum(counts.values())}")
    return sum(counts.values())


def facts():
    out = []
    for path in sorted(glob.glob(str(SRC / "facts_*.json"))):
        for f in json.loads(Path(path).read_text(encoding="utf-8")):
            out.append({"id": "F" + digest(f["fact"])[:8], **f})
    out.sort(key=lambda f: digest(f["id"]))
    (DATA / "facts.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("facts:", len(out))


if __name__ == "__main__":
    DATA.mkdir(exist_ok=True)
    print("total:", sum(build(n) for n in range(1, 6)))
    facts()
