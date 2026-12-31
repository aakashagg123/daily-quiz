#!/usr/bin/env python3
"""Write data/level-N.json. Deterministic: the same code gives the same bank.

Maths and DILR answers are computed here. English comes from english.py.
Do not rebuild a level that is already in use unless you accept that its questions change.
"""
import json, random
from pathlib import Path

from maths import MATHS
from puzzles import PUZZLES
from english import ENGLISH

ROOT = Path(__file__).resolve().parent.parent
SETS = 20


def options(rng, correct, wrong):
    opts = [correct] + list(wrong)
    assert len(opts) == 4 and len(set(opts)) == 4, opts
    rng.shuffle(opts)
    return opts, opts.index(correct)


def maths(level, rng):
    """40 questions, cycling through the templates of the level."""
    out, seen, templates = [], set(), MATHS[level]
    i = tries = 0
    while len(out) < SETS * 2:
        tries += 1
        assert tries < 5000, "templates cannot make enough distinct questions"
        stem, correct, wrong, why = templates[i % len(templates)](rng)
        if stem in seen or len({correct, *wrong}) != 4:
            continue
        seen.add(stem)
        out.append((None, stem, correct, wrong, why))
        i += 1
    return out


def build(level):
    rng = random.Random(1000 + level)
    qa = maths(level, rng)
    dilr, seen = [], set()
    i = 0
    while len(dilr) < SETS:
        pair = PUZZLES[i % len(PUZZLES)](level, rng)
        key = (pair[0][0], pair[0][1])
        if key in seen:
            continue
        seen.add(key)
        dilr.append(pair)
        i += 1
    eng = [(None, s, o[0], o[1:], w) for s, o, w in ENGLISH[level]]
    assert len(eng) == SETS * 2, (level, len(eng))
    rng.shuffle(eng)

    sets = []
    for n in range(SETS):
        sid = f"L{level}-{n + 1:03d}"
        rows = ([("English", q) for q in eng[2 * n:2 * n + 2]]
                + [("DILR", q) for q in dilr[n]]
                + [("Maths", q) for q in qa[2 * n:2 * n + 2]])
        questions = []
        for k, (section, (context, stem, correct, wrong, why)) in enumerate(rows):
            opts, answer = options(rng, correct, wrong)
            q = {"id": f"{sid}-q{k + 1}", "section": section, "stem": stem,
                 "options": opts, "answer": answer, "why": why}
            if context:
                q["context"] = context
            questions.append(q)
        sets.append({"id": sid, "level": level, "questions": questions})
    path = ROOT / "data" / f"level-{level}.json"
    path.write_text(json.dumps(sets, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(path.name, len(sets), "sets")


if __name__ == "__main__":
    for level in (1, 2, 3):
        build(level)
