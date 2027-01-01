// Quiz rules. Pure functions: no DOM, no storage, so they can be tested.
export const LEVELS = ["Seed", "Sprout", "Bud", "Bloom", "Canopy"];
export const SECTIONS = ["English", "DILR", "Maths"];
export const MAX_LEVEL = 5;
export const UP_STREAK = 3;       // right answers in a row that move up one level
export const PER_ROUND = 6;

export function dateKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const dayNumber = (key) => Math.round(Date.parse(`${key}T00:00:00Z`) / 86400000);

export function initialState() {
  return { v: 2, level: 1, highest: 1, run: 0, rounds: [], trophies: {}, facts: { seen: [], saved: [] },
    settings: { babyLines: true, largeText: false, font: "inter" } };
}

// Unused items first, in bank order. With too few left, the ones used longest ago.
function take(pool, count, lastUsed) {
  const fresh = pool.filter((x) => !lastUsed.has(x.id));
  if (fresh.length >= count) return fresh.slice(0, count);
  const old = pool.filter((x) => lastUsed.has(x.id)).sort((a, b) => lastUsed.get(a.id) - lastUsed.get(b.id));
  return [...fresh, ...old].slice(0, count);
}

function lastUse(state) {
  const map = new Map();
  state.rounds.forEach((r, i) => r.ids.forEach((id) => map.set(id, i)));
  return map;
}

// section: "Mixed" or one of SECTIONS. DILR questions always come in their pairs.
export function pickQuestions(state, bank, section = "Mixed") {
  const used = lastUse(state);
  const pick = (name, count) => {
    if (name !== "DILR") return take(bank[name], count, used).map((q) => q.id);
    const pairs = new Map();
    for (const q of bank.DILR) (pairs.get(q.g) ?? pairs.set(q.g, []).get(q.g)).push(q.id);
    const groups = [...pairs.values()].map((ids) => ({ id: ids[0], ids }));
    return take(groups, count / 2, used).flatMap((g) => g.ids);
  };
  if (section !== "Mixed") return pick(section, PER_ROUND);
  return SECTIONS.flatMap((name) => pick(name, 2));
}

export const freshLeft = (state, bank) => {
  const used = lastUse(state);
  return SECTIONS.reduce((n, s) => n + bank[s].filter((q) => !used.has(q.id)).length, 0);
};

export const dailyFor = (state, date) => state.rounds.find((r) => r.daily && r.date === date);

// A daily quiz exists once per date. Extra rounds have no limit.
export function startRound(state, bank, date, { daily = false, section = "Mixed" } = {}) {
  const existing = daily ? dailyFor(state, date) : null;
  if (existing) return existing;
  const round = { date, daily, section: daily ? "Mixed" : section, level: state.level,
    ids: pickQuestions(state, bank, daily ? "Mixed" : section), answers: [], done: false };
  state.rounds.push(round);
  return round;
}

export const score = (round, questions) => round.answers.reduce((n, a, i) => n + (a === questions[i].answer ? 1 : 0), 0);
export const answeredCount = (round) => round.answers.filter((a) => a !== null).length;

// THE LEVEL ALGORITHM. It runs after every answer, in every quiz.
//   right answer      -> run + 1. At UP_STREAK: level + 1 (up to MAX_LEVEL), run = 0.
//   miss or skip      -> run = 0, level - 1 (down to 1).
// So after a fall she climbs back only with UP_STREAK right answers in a row.
// Returns +1, -1 or 0: the change of level.
export function answer(state, round, choice, correct) {
  round.answers.push(choice);
  const before = state.level;
  if (choice === correct) {
    state.run += 1;
    if (state.run >= UP_STREAK && state.level < MAX_LEVEL) {
      state.level += 1;
      state.highest = Math.max(state.highest, state.level);
      state.run = 0;
    }
    state.run = Math.min(state.run, UP_STREAK - 1);
  } else {
    state.run = 0;
    state.level = Math.max(1, state.level - 1);
  }
  return state.level - before;
}

// Swap the questions she has not seen yet for ones at her present level.
// bank must be the bank of state.level. A DILR pair already begun is kept whole.
export function retune(state, bank, round) {
  const sectionOf = (i) => round.section !== "Mixed" ? round.section : SECTIONS[Math.floor(i / 2)];
  let from = round.answers.length;
  // DILR pairs sit at even + odd positions. The context of a begun pair is already read.
  if (from % 2 === 1 && sectionOf(from) === "DILR") from += 1;
  const stale = [];
  for (let i = from; i < round.ids.length; i++) if (Number(round.ids[i][1]) !== state.level) stale.push(i);
  if (!stale.length) return;
  const kept = round.ids.filter((_, i) => !stale.includes(i));
  const others = { rounds: state.rounds.map((r) => (r === round ? { ids: kept } : r)) };
  for (const section of SECTIONS) {
    const slots = stale.filter((i) => sectionOf(i) === section);
    if (!slots.length) continue;
    const fresh = pickQuestions(others, bank, section).filter((id) => !kept.includes(id));
    slots.forEach((i, k) => { round.ids[i] = fresh[k]; });
  }
}

// Close a round once.
export function finishRound(round, questions) {
  if (!round || round.done) return;
  round.done = true;
  round.score = score(round, questions);
}

// Close daily quizzes left half done on earlier days.
export function settle(state, today, questionsFor) {
  for (const round of state.rounds) {
    if (round.done || !round.daily || round.date >= today) continue;
    const questions = questionsFor(round.ids);
    if (questions) finishRound(round, questions);
  }
}

// A level chosen by hand. It does not change "highest", so it wins no level trophy.
export function setLevel(state, level) {
  if (!Number.isInteger(level) || level < 1 || level > MAX_LEVEL || level === state.level) return;
  state.level = level;
  state.run = 0;
}

export const playedDates = (state) => [...new Set(state.rounds.filter((r) => answeredCount(r) > 0).map((r) => r.date))].sort();

// A kind streak: one rest day does not break it. Two rest days in a row do.
export function streaks(state, today) {
  let best = 0, run = 0, prev = null;
  for (const date of playedDates(state)) {
    const n = dayNumber(date);
    run = prev !== null && n - prev <= 2 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = n;
  }
  return { current: prev !== null && dayNumber(today) - prev <= 2 ? run : 0, best };
}

// Bring an older save up to date. Anything unexpected is returned as it is, for isValidState to judge.
export function migrate(old) {
  if (old?.v === 2) {
    const { window, parked, ...rest } = old;   // left over from an older level rule
    return { run: 0, ...rest, settings: { font: "inter", ...rest.settings } };
  }
  if (old?.v !== 1) return old;
  // Version 1 had one set of six per day.
  const rounds = Object.entries(old.days ?? {}).sort(([a], [b]) => a.localeCompare(b)).map(([date, d]) => ({
    date, daily: true, section: "Mixed", level: d.level, ids: [1, 2, 3, 4, 5, 6].map((k) => `${d.set}-q${k}`),
    answers: d.answers, done: d.done, ...(d.done ? { score: d.score ?? 0 } : {}),
  }));
  return { ...initialState(), level: old.level, highest: old.highest, rounds, settings: { ...initialState().settings, ...old.settings } };
}

// Check a saved or restored state before the app trusts it.
export function isValidState(s) {
  const int = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
  const strings = (a) => Array.isArray(a) && a.every((x) => typeof x === "string");
  return Boolean(
    s && s.v === 2 && int(s.level, 1, MAX_LEVEL) && int(s.highest, 1, MAX_LEVEL)
    && int(s.run, 0, UP_STREAK - 1)
    && s.settings && typeof s.settings.babyLines === "boolean" && typeof s.settings.largeText === "boolean"
    && s.trophies && typeof s.trophies === "object" && Object.values(s.trophies).every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    && s.facts && strings(s.facts.seen) && strings(s.facts.saved)
    && Array.isArray(s.rounds) && s.rounds.every((r) =>
      r && /^\d{4}-\d{2}-\d{2}$/.test(r.date) && typeof r.daily === "boolean" && typeof r.done === "boolean"
      && ["Mixed", ...SECTIONS].includes(r.section) && int(r.level, 1, MAX_LEVEL)
      && strings(r.ids) && r.ids.length === PER_ROUND && r.ids.every((id) => /^L[1-5]-/.test(id))
      && (!r.done || int(r.score, 0, PER_ROUND))
      && Array.isArray(r.answers) && r.answers.length <= PER_ROUND && r.answers.every((a) => a === null || int(a, 0, 3))));
}
