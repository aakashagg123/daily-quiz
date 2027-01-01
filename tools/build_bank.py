#!/usr/bin/env python3
"""Merge tools/src into data/bank-L{n}.json and write data/facts.json.

Question ids come from the question text, so a rebuild keeps ids and option order stable.
legacy_L{n}.json holds the first 360 questions with the ids already in saved progress.
"""
import glob, hashlib, json, random
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC, DATA = ROOT / "tools" / "src", ROOT / "data"
SECTIONS = {"english": "English", "dilr": "DILR", "maths": "Maths"}


def digest(*parts):
    return hashlib.sha256("\x1f".join(parts).encode()).hexdigest()


def read(name):
    path = SRC / name
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else []


def question(level, code, raw, context, chart=None):
    extra = [json.dumps(chart, sort_keys=True)] if chart else []
    h = digest(context, raw["stem"], *sorted(raw["options"]), *extra)
    options = list(raw["options"])
    random.Random(h).shuffle(options)
    q = {"id": f"L{level}-{code}{h[:8]}", "stem": raw["stem"], "options": options,
         "answer": options.index(raw["options"][0]), "why": raw["why"]}
    if context:
        q["context"] = context
    if chart:
        q["chart"] = chart
    return q


def identity(q):
    return (q.get("context", ""), json.dumps(q.get("chart"), sort_keys=True), q["stem"], tuple(sorted(q["options"])))


def blend(first, second):
    """Alternate two lists, so that new topics reach the reader early. The longer tail follows."""
    out = []
    for i in range(max(len(first), len(second))):
        out += first[i:i + 1] + second[i:i + 1]
    return out


def build(level):
    bank = {s: [] for s in SECTIONS.values()}
    seen = set()

    newer = set()   # ids of the GRE, topic and chart questions: served early

    def add(section, q, group=None, new=False):
        if identity(q) in seen:
            return False
        seen.add(identity(q))
        if group:
            q["g"] = group
        if new:
            newer.add(q["id"])
        bank[section].append(q)
        return True

    legacy = read(f"legacy_L{level}.json")
    for q in legacy:
        q = dict(q)
        section = q.pop("section")
        add(section, q, q["id"].rsplit("-", 1)[0] if section == "DILR" else None)
    for name, section, code in (("english", "English", "E"), ("gre", "English", "E"), ("maths", "Maths", "M"), ("topics", "Maths", "M")):
        for raw in read(f"{name}_L{level}.json"):
            add(section, question(level, code, raw, ""), new=name in ("gre", "topics"))
    for name in ("dilr", "charts"):
        for item in read(f"{name}_L{level}.json"):
            pair = [question(level, "D", raw, item["context"], item.get("chart")) for raw in item["questions"]]
            group = "P" + pair[0]["id"]
            if len(pair) == 2 and not any(identity(q) in seen for q in pair):
                for q in pair:
                    add("DILR", q, group, new=name == "charts")

    # A fixed shuffled order, with each DILR pair kept together. The app serves from the top.
    for section, items in bank.items():
        items.sort(key=lambda q: (digest(q.get("g", q["id"])), q["id"]))
        new = [q for q in items if q["id"] in newer]
        old = [q for q in items if q["id"] not in newer]
        if section == "English":
            bank[section] = new + old
        elif section == "Maths":
            bank[section] = blend(new, old)
        else:
            pairs = lambda qs: [qs[k:k + 2] for k in range(0, len(qs), 2)]
            bank[section] = [q for pair in blend(pairs(new), pairs(old)) for q in pair]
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
