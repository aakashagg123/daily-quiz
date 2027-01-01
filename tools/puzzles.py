"""DILR sets. Each returns two (context, stem, correct, [three others], why) tuples.

Logic puzzles are brute-forced: a set is used only when its clues allow exactly one answer.
"""
from itertools import permutations

PEOPLE = ["Asha", "Bina", "Chetan", "Diya", "Esha", "Farhan", "Gauri", "Hari", "Isha", "Jay", "Kiran", "Lata"]


def ordinal(n):
    return {1: "1st", 2: "2nd", 3: "3rd"}.get(n, f"{n}th")


def table(level, r):
    shops = r.sample(["Anand", "Bharat", "Chandni", "Deepak", "Ekta"], 4)
    months = ["Jan", "Feb", "Mar"]
    step = {1: 10, 2: 5, 3: 1}[level]
    while True:
        d = {s: [r.randrange(40, 200, step) for _ in months] for s in shops}
        tot = {s: sum(v) for s, v in d.items()}
        growth = {s: (v[2] - v[0]) / v[0] for s, v in d.items()}
        ranked = sorted(shops, key=lambda s: -tot[s])
        g = sorted(shops, key=lambda s: -growth[s])
        if tot[ranked[0]] != tot[ranked[1]] and growth[g[0]] > 0 and growth[g[0]] - growth[g[1]] > 0.02:
            break
    ctx = "Books sold by each shop\n" + "\n".join(f"{s}: " + ", ".join(f"{m} {v}" for m, v in zip(months, d[s])) for s in shops)
    others = lambda win: r.sample([s for s in shops if s != win], 3)
    q1 = (ctx, "Which shop sold the most books over the three months?", ranked[0], others(ranked[0]),
          "Totals: " + ", ".join(f"{s} {tot[s]}" for s in shops) + ".")
    if level == 1:
        a, b = r.sample(shops, 2)
        if tot[a] < tot[b]:
            a, b = b, a
        if tot[a] == tot[b]:
            return table(level, r)
        diff = tot[a] - tot[b]
        q2 = (ctx, f"How many more books did {a} sell than {b} in all?", str(diff),
              [str(diff + 10), str(diff + 20), str(abs(diff - 10) if diff != 10 else 40)],
              f"{a} sold {tot[a]} and {b} sold {tot[b]}. The difference is {diff}.")
    else:
        q2 = (ctx, "Which shop had the highest percentage growth from Jan to Mar?", g[0], others(g[0]),
              "Growth: " + ", ".join(f"{s} {growth[s] * 100:.2f}%" for s in shops) + ".")
    return [q1, q2]


def clue_pool(names, r):
    """(text, test) pairs about seats 0..n-1, left to right."""
    n = len(names)
    pool = []
    for a in names:
        for k in range(n):
            pool.append((f"{a} is not {ordinal(k + 1)} from the left.", lambda p, a=a, k=k: p[a] != k))
        pool.append((f"{a} sits at one of the two ends.", lambda p, a=a: p[a] in (0, n - 1)))
    for a, b in permutations(names, 2):
        pool.append((f"{a} sits immediately to the left of {b}.", lambda p, a=a, b=b: p[a] + 1 == p[b]))
        pool.append((f"{a} sits somewhere to the left of {b}.", lambda p, a=a, b=b: p[a] < p[b]))
        pool.append((f"Exactly one person sits between {a} and {b}.", lambda p, a=a, b=b: abs(p[a] - p[b]) == 2))
        pool.append((f"{a} and {b} do not sit next to each other.", lambda p, a=a, b=b: abs(p[a] - p[b]) != 1))
    r.shuffle(pool)
    return pool


def solve(universe, pool):
    """Pick clues until one solution is left, then drop the ones that add nothing."""
    target = universe[0]
    chosen, left = [], universe[1]
    for text, test in pool:
        if not test(target):
            continue
        smaller = [s for s in left if test(s)]
        if len(smaller) < len(left):
            chosen.append((text, test))
            left = smaller
        if len(left) == 1:
            break
    assert len(left) == 1
    for clue in list(chosen):
        rest = [c for c in chosen if c is not clue]
        if sum(all(t(s) for _, t in rest) for s in universe[1]) == 1:
            chosen = rest
    return target, [t for t, _ in chosen]


def seating(level, r):
    n = {1: 4, 2: 5, 3: 6}[level]
    names = r.sample(PEOPLE, n)
    every = [dict(zip(names, p)) for p in permutations(range(n))]
    while True:
        sol, clues = solve((r.choice(every), every), clue_pool(names, r))
        if len(clues) >= 3:
            break
    order = sorted(names, key=sol.get)
    r.shuffle(clues)
    ctx = (f"{', '.join(names[:-1])} and {names[-1]} sit in a row of {n} chairs, all facing you. Left means your left.\n"
           + "\n".join("• " + c for c in clues))
    why = "Left to right: " + ", ".join(order) + "."
    k = r.randrange(n)
    q1 = (ctx, f"Who sits {ordinal(k + 1)} from the left?", order[k], r.sample([x for x in names if x != order[k]], 3), why)
    k2 = r.choice([i for i in range(n) if i != k])
    q2 = (ctx, f"Where does {order[k2]} sit, counting from the left?", ordinal(k2 + 1),
          [ordinal(i + 1) for i in r.sample([i for i in range(n) if i != k2], 3)], why)
    return [q1, q2]


def matching(level, r):
    n = {1: 3, 2: 4, 3: 4}[level]
    names = r.sample(PEOPLE, n)
    drinks = r.sample(["chai", "coffee", "lassi", "juice", "buttermilk"], n)
    days = r.sample(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], n)
    universe = []
    for p in permutations(drinks):
        for q in permutations(days):
            if level == 1:
                if q != tuple(days):
                    continue
            universe.append({x: (p[i], q[i]) for i, x in enumerate(names)})
    pool = []
    for x in names:
        for d in drinks:
            pool.append((f"{x} does not drink {d}.", lambda s, x=x, d=d: s[x][0] != d))
        if level > 1:
            for day in days:
                pool.append((f"{x} does not visit on {day}.", lambda s, x=x, day=day: s[x][1] != day))
    if level > 1:
        for d in drinks:
            for day in days:
                pool.append((f"The person who drinks {d} visits on {day}.",
                             lambda s, d=d, day=day: any(v == (d, day) for v in s.values())))
    r.shuffle(pool)
    if level == 3:  # harder: negative clues first
        pool.sort(key=lambda c: "person who" in c[0])
    sol, clues = solve((r.choice(universe), universe), pool)
    intro = f"{', '.join(names[:-1])} and {names[-1]} each like a different drink: {', '.join(drinks)}."
    if level > 1:
        intro += f" Each visits a café on a different day: {', '.join(days)}."
    ctx = intro + "\n" + "\n".join("• " + c for c in clues)
    why = "Answer: " + "; ".join(f"{x} – {sol[x][0]}" + (f" – {sol[x][1]}" if level > 1 else "") for x in names) + "."
    a, b = r.sample(names, 2)
    pick = lambda right, all_: r.sample([v for v in all_ if v != right], 3) if len(all_) > 3 else [v for v in all_ if v != right] + ["Cannot be told"]
    q1 = (ctx, f"Which drink does {a} like?", sol[a][0], pick(sol[a][0], drinks), why)
    if level == 1:
        q2 = (ctx, f"Who drinks {sol[b][0]}?", b, pick(b, names), why)
    else:
        q2 = (ctx, f"On which day does {b} visit?", sol[b][1], pick(sol[b][1], days), why)
    return [q1, q2]


def venn(level, r):
    if level < 3:
        both, yoga, walk, none = r.randrange(5, 20), r.randrange(8, 35), r.randrange(8, 35), r.randrange(3, 15)
        total = both + yoga + walk + none
        ctx = (f"In a group of {total} women, {both + yoga} do yoga, {both + walk} go walking and {both} do both.")
        if level == 1:
            a1, s1 = yoga, "How many do yoga but do not walk?"
            w1 = f"{both + yoga} − {both} = {yoga}."
        else:
            a1, s1 = yoga + walk, "How many do exactly one of the two?"
            w1 = f"Only yoga {yoga} + only walking {walk} = {yoga + walk}."
        a2, s2 = none, "How many do neither?"
        w2 = f"{total} − ({both + yoga} + {both + walk} − {both}) = {none}."
    else:
        only = [r.randrange(5, 25) for _ in range(3)]
        two = [r.randrange(2, 12) for _ in range(3)]
        three, none = r.randrange(2, 9), r.randrange(3, 12)
        t, m, b = only
        tm, mb, tb = two
        total = sum(only) + sum(two) + three + none
        ctx = (f"{total} people were asked about tea, milk and buttermilk. Tea: {t + tm + tb + three}. Milk: {m + tm + mb + three}. "
               f"Buttermilk: {b + mb + tb + three}. Tea and milk: {tm + three}. Milk and buttermilk: {mb + three}. "
               f"Tea and buttermilk: {tb + three}. All three: {three}.")
        a1, s1 = tm + mb + tb, "How many like exactly two of the three drinks?"
        w1 = f"Sum of the pairs minus 3 × all three: {tm + mb + tb + 3 * three} − {3 * three} = {tm + mb + tb}."
        a2, s2 = none, "How many like none of the three?"
        w2 = f"At least one is {total - none}. {total} − {total - none} = {none}."
    opts = lambda a: [str(v) for v in r.sample([v for v in (a - 3, a - 2, a + 2, a + 3, a + 5, a + 7) if v >= 0], 3)]
    return [(ctx, s1, str(a1), opts(a1), w1), (ctx, s2, str(a2), opts(a2), w2)]


PUZZLES = [table, seating, matching, venn]
