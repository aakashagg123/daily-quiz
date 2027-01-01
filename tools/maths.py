"""Maths templates. Each returns (stem, correct, [three other options], why)."""
from fractions import Fraction
from math import comb, factorial, gcd

NAMES = ["Asha", "Meera", "Ravi", "Kabir", "Nisha", "Arjun", "Farah", "Dev", "Tara", "Imran"]


def num(x):
    x = Fraction(x)
    if x.denominator == 1:
        return str(x.numerator)
    d = x.denominator
    while d % 2 == 0:
        d //= 2
    while d % 5 == 0:
        d //= 5
    return f"{float(x):g}" if d == 1 else f"{x.numerator}/{x.denominator}"


def rs(x):
    return "₹" + num(x)


def near(rng, x, steps, fmt=num):
    """Three distinct positive values near x."""
    pool = []
    for s in steps:
        for v in (x + s, x - s):
            if v > 0 and v != x and v not in pool:
                pool.append(v)
    return [fmt(v) for v in rng.sample(pool, 3)]


# ---------- Level 1: school maths ----------
def percent_of(r):
    p, n = r.choice([5, 10, 15, 20, 25, 40, 60, 75]), r.choice(range(80, 900, 20))
    a = Fraction(p * n, 100)
    return f"What is {p}% of {n}?", num(a), near(r, a, [2, 5, 10, 20]), f"10% means one tenth: {n} ÷ 10 = {num(a)}." if p == 10 else f"10% of {n} is {num(Fraction(n, 10))}. Scale it to {p}%: {num(a)}."


def discount(r):
    m, d = r.choice(range(400, 2400, 100)), r.choice([10, 20, 25, 30, 40])
    a = m - Fraction(m * d, 100)
    return (f"A kurta is marked at ₹{m}. The shop gives {d}% off. What do you pay?", rs(a),
            near(r, a, [20, 50, 100], rs), f"The discount is {d}% of ₹{m} = {rs(m - a)}. You pay {rs(a)}.")


def average(r):
    while True:
        xs = [r.randrange(12, 60) for _ in range(5)]
        if sum(xs) % 5 == 0:
            break
    a = sum(xs) // 5
    return f"Find the average of {', '.join(map(str, xs))}.", num(a), near(r, a, [1, 2, 3, 5]), f"The total is {sum(xs)}. Divide by 5 to get {a}."


def ratio_split(r):
    a, b = r.choice([(2, 3), (3, 4), (1, 4), (3, 5), (4, 5), (5, 7)])
    k = r.randrange(40, 200, 10)
    total, x, y = (a + b) * k, r.choice(NAMES[:5]), r.choice(NAMES[5:])
    ans = b * k
    return (f"{x} and {y} share ₹{total} in the ratio {a}:{b}. How much does {y} get?", rs(ans),
            [rs(a * k), rs(ans + k), rs(total - k)], f"There are {a + b} parts of ₹{k} each. {y} gets {b} parts = ₹{ans}.")


def distance(r):
    v, t = r.choice([30, 40, 45, 50, 60, 72]), r.choice([2, 3, 4, 5])
    a = v * t
    return f"A car travels at {v} km/h for {t} hours. How far does it go?", f"{a} km", near(r, a, [10, 20, v], lambda z: f"{num(z)} km"), f"Distance = speed × time = {v} × {t} = {a} km."


def linear(r):
    x, a, b = r.randrange(3, 25), r.randrange(2, 9), r.randrange(4, 40)
    c = a * x + b
    return f"If {a}x + {b} = {c}, what is x?", num(x), near(r, x, [1, 2, 3, 4]), f"Subtract {b}: {a}x = {c - b}. Divide by {a}: x = {x}."


def rectangle(r):
    l, w = r.randrange(8, 30), r.randrange(3, 8)
    p = 2 * (l + w)
    return (f"A rectangle has length {l} m and perimeter {p} m. What is its area?", f"{l * w} m²",
            near(r, l * w, [l, w, 8, 10], lambda z: f"{num(z)} m²"), f"Width = {p}/2 − {l} = {w} m. Area = {l} × {w} = {l * w} m².")


def unit_price(r):
    n, m, u = r.choice([3, 4, 5, 6]), r.choice([8, 9, 10, 12]), r.choice([12, 15, 18, 25, 35])
    return (f"{n} notebooks cost ₹{n * u}. What do {m} notebooks cost?", rs(m * u),
            near(r, m * u, [u, 10, 5], rs), f"One notebook costs ₹{u}. So {m} cost ₹{m * u}.")


def interest(r):
    p, rate, t = r.choice(range(2000, 9001, 1000)), r.choice([5, 6, 8, 10]), r.choice([2, 3, 4])
    a = Fraction(p * rate * t, 100)
    return (f"What is the simple interest on ₹{p} at {rate}% a year for {t} years?", rs(a),
            near(r, a, [p // 100, p // 50, 100, 40], rs), f"Interest = {p} × {rate} × {t} / 100 = {rs(a)}.")


def bells(r):
    a, b = r.choice([(6, 8), (9, 12), (10, 15), (12, 18), (8, 20), (15, 20), (14, 21), (16, 24)])
    l = a * b // gcd(a, b)
    return (f"Two alarms ring every {a} and {b} minutes. They ring together now. After how many minutes do they next ring together?",
            num(l), [num(a * b if a * b != l else l * 3), num(l // 2 if l // 2 != a + b else l + a), num(a + b)],
            f"Take the lowest common multiple of {a} and {b}. It is {l}.")


def fraction_left(r):
    d = r.choice([4, 5, 6, 8])
    k = r.choice([k for k in range(1, d // 2 + 1) if gcd(k, d) == 1])
    n = d * r.randrange(6, 30)
    left = n - n * k // d
    return (f"A book has {n} pages. {r.choice(NAMES)} has read {k}/{d} of it. How many pages are left?",
            num(left), near(r, left, [d, n // d, 3]) , f"{k}/{d} of {n} is {n * k // d}. {n} − {n * k // d} = {left}.")


def work_together(r):
    a, b, t = r.choice([(6, 3, 2), (12, 6, 4), (10, 15, 6), (20, 30, 12), (12, 4, 3), (15, 10, 6), (24, 8, 6), (18, 9, 6)])
    x, y = r.choice(NAMES[:5]), r.choice(NAMES[5:])
    return (f"{x} can paint a wall in {a} hours and {y} in {b} hours. How long do they take together?",
            f"{t} hours", near(r, t, [1, 2, 3], lambda z: f"{num(z)} hours"),
            f"In one hour they do 1/{a} + 1/{b} = 1/{t} of the wall. So {t} hours.")


# ---------- Level 2: two steps ----------
def successive(r):
    a, b = r.choice([10, 20, 25, 30, 40]), r.choice([10, 20, 25, 30])
    net = Fraction((100 + a) * (100 - b), 100) - 100
    word = lambda z: "no change" if z == 0 else f"{num(abs(z))}% {'rise' if z > 0 else 'fall'}"
    wrong = []
    for v in (Fraction(a - b), -net, net + 5, net - 5, net + 10):
        if v != net and word(v) not in wrong:
            wrong.append(word(v))
    return (f"A price rises by {a}% and then falls by {b}%. What is the net change?", word(net), wrong[:3],
            f"100 → {100 + a} → {num(100 + net)}. " + ("So there is no change." if net == 0 else
            f"That is {'an' if word(net).startswith(('8', '11', '18')) else 'a'} {word(net)}."))


def markup(r):
    c, m, d = r.choice(range(200, 1201, 100)), r.choice([25, 40, 50, 60]), r.choice([10, 20, 25])
    sp = Fraction(c * (100 + m) * (100 - d), 10000)
    pr = sp - c
    return (f"A seller marks an item {m}% above its cost of ₹{c}, then gives {d}% off. What is the profit?", rs(pr),
            near(r, pr, [c // 20, c // 10, 15], rs), f"Marked price ₹{c * (100 + m) // 100}. Selling price {rs(sp)}. Profit = {rs(pr)}.")


def newcomer(r):
    n, avg, up = r.choice([4, 5, 7, 9, 11]), r.randrange(20, 45), r.choice([1, 2, 3])
    new = (avg + up) * (n + 1) - avg * n
    return (f"The average age of {n} people is {avg}. One person joins and the average rises by {up}. How old is the new person?",
            num(new), near(r, new, [up, n, n + 1]), f"New total {(n + 1)} × {avg + up} = {(n + 1) * (avg + up)}. Old total {n * avg}. Difference {new}.")


def pipes(r):
    a, b, t = r.choice([(6, 12, 12), (4, 6, 12), (10, 15, 30), (8, 24, 12), (12, 20, 30), (15, 30, 30), (5, 20, 20 / 3), (9, 18, 18)])
    t = Fraction(a * b, b - a)
    h = lambda z: f"{num(z)} hours"
    return (f"A pipe fills a tank in {a} hours. A leak empties the full tank in {b} hours. With both open, how long does the empty tank take to fill?",
            h(t), near(r, t, [2, 3, 4], h), f"Each hour adds 1/{a} and loses 1/{b}. The net gain is {Fraction(1, a) - Fraction(1, b)} of the tank per hour. So {num(t)} hours.")


def trains(r):
    l1, l2 = r.choice([120, 150, 180, 200]), r.choice([100, 130, 170, 220])
    total_v = r.choice([20, 25, 30, 35, 40])
    v1 = total_v // 2 + r.choice([0, 1, 2, 3])
    v2 = total_v - v1
    t = Fraction(l1 + l2, total_v)
    s = lambda z: f"{num(z)} s"
    return (f"Two trains, {l1} m and {l2} m long, move towards each other at {v1} m/s and {v2} m/s. How long do they take to cross fully?",
            s(t), near(r, t, [1, 2, 3, 4], s), f"Cover {l1 + l2} m at {total_v} m/s: {num(t)} seconds.")


def add_water(r):
    a, b, k = r.choice([(3, 1), (4, 1), (5, 2), (7, 3), (2, 1), (5, 3)]) + (r.choice([4, 5, 6, 8, 10]),)
    milk, water = a * k, b * k
    add = milk - water
    return (f"A {milk + water} litre mix has milk and water in the ratio {a}:{b}. How much water must be added to make the ratio 1:1?",
            f"{add} litres", near(r, add, [2, 4, k, 5], lambda z: f"{num(z)} litres"), f"Milk {milk}, water {water}. Add {milk} − {water} = {add} litres.")


def compound(r):
    p, rate = r.choice(range(2000, 12001, 1000)), r.choice([5, 10, 20])
    ci = Fraction(p * (100 + rate) ** 2, 10000) - p
    return (f"What is the compound interest on ₹{p} at {rate}% a year for 2 years, compounded yearly?", rs(ci),
            [rs(Fraction(p * rate * 2, 100)), rs(ci + p * rate // 100), rs(p + ci)],
            f"Amount = {p} × {num(Fraction(100 + rate, 100))}² = {rs(p + ci)}. Interest = {rs(ci)}.")


def ages(r):
    while True:  # the mother was 20 to 35 when her son was born
        child, k = r.randrange(6, 14), r.choice([3, 4, 5])
        if 20 <= child * (k - 1) <= 35:
            break
    yrs = r.choice([4, 5, 6, 8])
    parent = child * k
    return (f"A mother is {k} times as old as her son. In {yrs} years their ages will add to {parent + child + 2 * yrs}. How old is the son now?",
            num(child), near(r, child, [1, 2, 3, 4]), f"Now their sum is {parent + child} = {k + 1} × son. So the son is {child}.")


def ladder(r):
    a, b, c = r.choice([(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29)])
    k = r.choice([1, 2, 3])
    a, b, c = a * k, b * k, c * k
    m = lambda z: f"{num(z)} m"
    return (f"A {c} m ladder leans on a wall. Its foot is {a} m from the wall. How high does it reach?", m(b),
            near(r, b, [1, 2, 3, k + 3], m), f"Height² = {c}² − {a}² = {b * b}. Height = {b} m.")


def two_numbers(r):
    a, b = r.randrange(20, 80), r.randrange(5, 19)
    return (f"Two numbers add to {a + b} and differ by {a - b}. What is their product?", num(a * b),
            near(r, a * b, [a, b, 10, 20]), f"The numbers are {a} and {b}. Product = {a * b}.")


def remainder(r):
    d, rem = r.choice([7, 9, 11, 13]), r.randrange(2, 6)
    mult = r.choice([2, 3, 4, 5])
    a = rem * mult % d
    return (f"A number leaves remainder {rem} when divided by {d}. What remainder does {mult} times the number leave?",
            num(a), [num(v) for v in r.sample([v for v in range(d) if v != a], 3)],
            f"{mult} × {rem} = {rem * mult}. Divided by {d}, it leaves {a}.")


def dice(r):
    s = r.choice([4, 5, 6, 7, 8, 9, 10])
    ways = 6 - abs(s - 7)
    a = Fraction(ways, 36)
    wrong = [str(v) for v in (Fraction(ways + 1, 36), Fraction(ways - 1, 36), Fraction(1, 12 if a != Fraction(1, 12) else 4), Fraction(ways + 2, 36), Fraction(1, 2)) if v != a]
    return (f"Two fair dice are rolled. What is the chance that the total is {s}?", str(a), list(dict.fromkeys(wrong))[:3],
            f"{ways} of the 36 outcomes give {s}. That is {a}.")


# ---------- Level 3: easy CAT ----------
def leaves_midway(r):
    a, b, k = r.choice([(12, 24, 4), (20, 30, 5), (15, 30, 6), (10, 40, 4), (18, 36, 6), (24, 48, 8), (30, 45, 9), (16, 48, 4)])
    rest = (1 - k * (Fraction(1, a) + Fraction(1, b))) * b
    d = lambda z: f"{num(z)} days"
    return (f"A can finish a job in {a} days and B in {b} days. They work together for {k} days, then A leaves. How many more days does B need?",
            d(rest), near(r, rest, [2, 3, 4, 6], d), f"Together they finish {num(k * (Fraction(1, a) + Fraction(1, b)))} of the job. B does the rest in {num(rest)} days.")


def round_trip(r):
    a, b = r.choice([(30, 60), (40, 60), (20, 30), (45, 90), (60, 90), (40, 120), (36, 45), (48, 80)])
    v = Fraction(2 * a * b, a + b)
    k = lambda z: f"{num(z)} km/h"
    return (f"A trip is driven at {a} km/h and the return at {b} km/h. What is the average speed for the whole journey?",
            k(v), [k(Fraction(a + b, 2)), k(v - 3), k(v + 2)], f"Average speed = 2ab/(a+b) = {num(v)} km/h, not the simple mean.")


def replace(r):
    total, out = r.choice([(40, 8), (50, 10), (60, 12), (30, 6), (80, 16), (40, 10), (60, 15), (90, 30)])
    left = Fraction((total - out) ** 2, total)
    l = lambda z: f"{num(z)} litres"
    return (f"A can holds {total} litres of pure milk. {out} litres are removed and replaced with water. This is done twice. How much milk remains?",
            l(left), [l(total - 2 * out), l(left + 2), l(total - out)], f"Milk left = {total} × (1 − {out}/{total})² = {num(left)} litres.")


def zeros(r):
    n = r.choice([30, 45, 60, 80, 100, 125, 150, 200])
    z = sum(n // 5 ** i for i in range(1, 5))
    return (f"How many zeros are at the end of {n}! ?", num(z), near(r, z, [1, 2, 4, 5]),
            f"Count the factors of 5: {' + '.join(str(n // 5 ** i) for i in range(1, 5) if n // 5 ** i)} = {z}.")


def primes(n):
    out, p = [], 2
    while n > 1:
        e = 0
        while n % p == 0:
            n, e = n // p, e + 1
        if e:
            out.append((p, e))
        p += 1
    return out


def factors(r):
    n = r.choice([48, 60, 72, 90, 96, 120, 144, 180, 200, 240, 360])
    c = sum(1 for i in range(1, n + 1) if n % i == 0)
    return (f"How many positive factors does {n} have?", num(c), near(r, c, [1, 2, 3, 4]),
            f"{n} = {' × '.join(f'{p}^{e}' for p, e in primes(n))}. Factors: {' × '.join(f'({e}+1)' for _, e in primes(n))} = {c}.")


def roots(r):
    a, b = r.sample(range(2, 12), 2)
    s, p = a + b, a * b
    q = a * a + b * b
    return (f"The roots of x² − {s}x + {p} = 0 are p and q. What is p² + q²?", num(q),
            [num(s * s), num(q - p), num(q + p)], f"p² + q² = (p+q)² − 2pq = {s * s} − {2 * p} = {q}.")


def ap_sum(r):
    a, d, n = r.randrange(2, 10), r.randrange(2, 7), r.choice([10, 12, 15, 20, 25])
    s = n * (2 * a + (n - 1) * d) // 2
    return (f"What is the sum of the first {n} terms of {a}, {a + d}, {a + 2 * d}, …?", num(s),
            near(r, s, [d, n, a + (n - 1) * d]), f"Sum = n/2 × (2a + (n−1)d) = {n}/2 × {2 * a + (n - 1) * d} = {s}.")


def arrangements(r):
    word = r.choice(["LEVEL", "MAMMA", "APPLE", "TEETH", "GARDEN", "MOTHER", "BANANA", "PEPPER", "LOTUS", "SUNNY"])
    n = factorial(len(word))
    for ch in set(word):
        n //= factorial(word.count(ch))
    return (f"In how many different ways can the letters of {word} be arranged?", num(n),
            [num(n * 2), num(n // 2 if n % 2 == 0 else n + 5), num(n + len(word) * 2)],
            f"Take {len(word)}! and divide by the factorial of each repeated letter's count. Result: {n}.")


def balls(r):
    red, blue = r.randrange(3, 8), r.randrange(3, 8)
    a = Fraction(comb(red, 2), comb(red + blue, 2))
    wrong = [Fraction(red, red + blue) ** 2, Fraction(red, red + blue), 1 - a, a / 2]
    return (f"A bag has {red} red and {blue} blue balls. Two are drawn together. What is the chance both are red?",
            num(a), list(dict.fromkeys(num(v) for v in wrong if v != a))[:3],
            f"C({red},2) / C({red + blue},2) = {comb(red, 2)}/{comb(red + blue, 2)} = {num(a)}.")


def boat(r):
    still, stream = r.choice([(10, 2), (12, 3), (15, 5), (9, 3), (14, 2), (18, 6), (11, 1), (16, 4)])
    d = (still ** 2 - stream ** 2) * r.choice([1, 2])
    t = Fraction(d, still - stream) + Fraction(d, still + stream)
    h = lambda z: f"{num(z)} hours"
    return (f"A boat moves at {still} km/h in still water. The stream flows at {stream} km/h. How long is a round trip to a point {d} km downstream?",
            h(t), near(r, t, [2, 4, 5, 6], h), f"{d}/{still + stream} + {d}/{still - stream} = {num(t)} hours.")


def alligation(r):
    lo, hi = r.choice([(40, 70), (30, 50), (60, 90), (20, 45), (50, 80), (35, 55)])
    x, y = r.choice([(1, 2), (2, 3), (3, 2), (1, 4), (4, 1)])
    mean = Fraction(lo * x + hi * y, x + y)
    wrong = [f"{a}:{b}" for a, b in [(y, x), (x, x + y), (y, x + y), (1, 1), (3, 5)] if Fraction(a, b) != Fraction(x, y)]
    return (f"In what ratio must rice at ₹{lo}/kg and ₹{hi}/kg be mixed to get rice worth ₹{num(mean)}/kg?",
            f"{x}:{y}", list(dict.fromkeys(wrong))[:3], f"Ratio = ({hi} − {num(mean)}) : ({num(mean)} − {lo}) = {x}:{y}.")


def circle(r):
    p = r.choice([10, 20, 30, 40, 50, 60])
    a = Fraction((100 + p) ** 2, 100) - 100
    pc = lambda z: f"{num(z)}%"
    return (f"The radius of a circle grows by {p}%. By what percent does its area grow?", pc(a),
            [pc(p), pc(2 * p), pc(a + 10)], f"Area scales with radius²: ({num(Fraction(100 + p, 100))})² = {num(Fraction((100 + p) ** 2, 10000))}.")


def overlap(r):
    both, only_a, only_b, none = r.randrange(8, 25), r.randrange(10, 40), r.randrange(10, 40), r.randrange(4, 20)
    total = both + only_a + only_b + none
    a, b = both + only_a, both + only_b
    return (f"Of {total} people, {a} like tea, {b} like coffee and {none} like neither. How many like both?", num(both),
            near(r, both, [2, 3, 4, none]), f"At least one: {total} − {none} = {total - none}. Both = {a} + {b} − {total - none} = {both}.")


def power_rem(r):
    base, mod = r.choice([(2, 7), (3, 7), (2, 5), (3, 5), (7, 10), (3, 11), (4, 9), (2, 9)])
    exp = r.randrange(25, 120)
    a = pow(base, exp, mod)
    cycle = next(k for k in range(1, mod + 1) if pow(base, k, mod) == 1 % mod)
    return (f"What is the remainder when {base} to the power {exp} is divided by {mod}?", num(a),
            [num(v) for v in r.sample([v for v in range(mod) if v != a], 3)],
            f"The remainders repeat every {cycle} powers. {exp} mod {cycle} = {exp % cycle}, which gives {a}.")


MATHS = {
    1: [percent_of, discount, average, ratio_split, distance, linear, rectangle, unit_price, interest, bells, fraction_left, work_together],
    2: [successive, markup, newcomer, pipes, trains, add_water, compound, ages, ladder, two_numbers, remainder, dice],
    3: [leaves_midway, round_trip, replace, zeros, factors, roots, ap_sum, arrangements, balls, boat, alligation, circle, overlap, power_rem],
}
