// Quiz rules. Pure functions: no DOM, no storage, so they can be tested.
export const LEVELS = ["Seed", "Sprout", "Bud", "Bloom", "Canopy"];
export const SECTIONS = ["English", "DILR", "Maths"];
export const MAX_LEVEL = 5;
export const WINDOW = 5;          // counted daily quizzes that decide a level-up
export const PASS = 24;           // correct answers needed out of 30
export const MIN_ANSWERED = 4;    // a daily quiz counts from this many answers
export const PER_ROUND = 6;

export function dateKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const dayNumber = (key) => Math.round(Date.parse(`${key}T00:00:00Z`) / 86400000);

export function initialState() {
  return { v: 2, level: 1, highest: 1, window: [], rounds: [], trophies: {}, facts: { seen: [], saved: [] },
    settings: { babyLines: true, largeText: false } };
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

// Close a round once. Only a daily quiz moves the level. Returns the new level, else null.
export function finishRound(state, round, questions) {
  if (!round || round.done) return null;
  round.done = true;
  round.score = score(round, questions);
  if (!round.daily || answeredCount(round) < MIN_ANSWERED || round.level !== state.level) return null;
  state.window = [...state.window, round.score].slice(-WINDOW);
  const total = state.window.reduce((a, b) => a + b, 0);
  if (state.window.length < WINDOW || total < PASS || state.level >= MAX_LEVEL) return null;
  delete state.parked?.[state.level];
  state.level += 1;
  state.highest = Math.max(state.highest, state.level);
  state.window = [];
  return state.level;
}

// Close daily quizzes left half done on earlier days.
export function settle(state, today, questionsFor) {
  let levelUp = null;
  for (const round of state.rounds) {
    if (round.done || !round.daily || round.date >= today) continue;
    const questions = questionsFor(round.ids);
    if (questions) levelUp = finishRound(state, round, questions) ?? levelUp;
  }
  return levelUp;
}

// A level chosen by hand. It does not change "highest", so it wins no level trophy.
// Points are kept per level, so switching away and back loses nothing.
export function setLevel(state, level) {
  if (!Number.isInteger(level) || level < 1 || level > MAX_LEVEL || level === state.level) return;
  state.parked = { ...state.parked, [state.level]: state.window };
  state.window = state.parked[level] ?? [];
  state.level = level;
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

// Earlier saves used one set of six per day. Keep that progress.
export function migrate(old) {
  if (old?.v !== 1) return old;
  const rounds = Object.entries(old.days ?? {}).sort(([a], [b]) => a.localeCompare(b)).map(([date, d]) => ({
    date, daily: true, section: "Mixed", level: d.level, ids: [1, 2, 3, 4, 5, 6].map((k) => `${d.set}-q${k}`),
    answers: d.answers, done: d.done, ...(d.done ? { score: d.score ?? 0 } : {}),
  }));
  return { ...initialState(), level: old.level, highest: old.highest, window: old.window, rounds, settings: old.settings };
}

// Check a saved or restored state before the app trusts it.
export function isValidState(s) {
  const int = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
  const strings = (a) => Array.isArray(a) && a.every((x) => typeof x === "string");
  return Boolean(
    s && s.v === 2 && int(s.level, 1, MAX_LEVEL) && int(s.highest, 1, MAX_LEVEL)
    && [s.window, ...Object.values(s.parked ?? {})].every((w) => Array.isArray(w) && w.length <= WINDOW && w.every((n) => int(n, 0, PER_ROUND)))
    && s.settings && typeof s.settings.babyLines === "boolean" && typeof s.settings.largeText === "boolean"
    && s.trophies && typeof s.trophies === "object" && Object.values(s.trophies).every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    && s.facts && strings(s.facts.seen) && strings(s.facts.saved)
    && Array.isArray(s.rounds) && s.rounds.every((r) =>
      r && /^\d{4}-\d{2}-\d{2}$/.test(r.date) && typeof r.daily === "boolean" && typeof r.done === "boolean"
      && ["Mixed", ...SECTIONS].includes(r.section) && int(r.level, 1, MAX_LEVEL)
      && strings(r.ids) && r.ids.length === PER_ROUND && r.ids.every((id) => /^L[1-5]-/.test(id))
      && Array.isArray(r.answers) && r.answers.length <= PER_ROUND && r.answers.every((a) => a === null || int(a, 0, 3))));
}
