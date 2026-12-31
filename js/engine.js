// Quiz rules. Pure functions: no DOM, no storage, so they can be tested.
export const LEVELS = ["Seed", "Sprout", "Bud", "Bloom", "Canopy"];
export const MAX_LEVEL = 3;          // highest level with questions in data/
export const WINDOW = 5;             // counted days that decide a level-up
export const PASS = 24;              // correct answers needed out of 30
export const MIN_ANSWERED = 4;       // a day counts from this many answers
export const PER_DAY = 6;

export function dateKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function initialState() {
  return { v: 1, level: 1, highest: 1, window: [], days: {}, settings: { babyLines: true, largeText: false } };
}

// The first set of the level never used before. With none left, the one used longest ago.
export function pickSet(state, sets) {
  const lastUsed = {};
  for (const [date, day] of Object.entries(state.days)) {
    if (!lastUsed[day.set] || date > lastUsed[day.set]) lastUsed[day.set] = date;
  }
  const fresh = sets.find((s) => !lastUsed[s.id]);
  if (fresh) return fresh.id;
  return [...sets].sort((a, b) => lastUsed[a.id].localeCompare(lastUsed[b.id]))[0].id;
}

export function unusedCount(state, sets) {
  const used = new Set(Object.values(state.days).map((d) => d.set));
  return sets.filter((s) => !used.has(s.id)).length;
}

export function startDay(state, sets, date) {
  state.days[date] ??= { set: pickSet(state, sets), level: state.level, answers: [], done: false };
  return state.days[date];
}

export function score(day, questions) {
  return day.answers.reduce((n, a, i) => n + (a === questions[i].answer ? 1 : 0), 0);
}

export const answeredCount = (day) => day.answers.filter((a) => a !== null).length;

// Close a day once. Returns the new level on a level-up, else null.
export function finishDay(state, date, questions) {
  const day = state.days[date];
  if (!day || day.done) return null;
  day.done = true;
  day.score = score(day, questions);
  if (answeredCount(day) < MIN_ANSWERED || day.level !== state.level) return null;
  state.window = [...state.window, day.score].slice(-WINDOW);
  const total = state.window.reduce((a, b) => a + b, 0);
  if (state.window.length < WINDOW || total < PASS || state.level >= MAX_LEVEL) return null;
  state.level += 1;
  state.highest = Math.max(state.highest, state.level);
  state.window = [];
  return state.level;
}

// Close any earlier day that was left half done.
export function settle(state, today, questionsFor) {
  let levelUp = null;
  for (const date of Object.keys(state.days).sort()) {
    if (date >= today || state.days[date].done) continue;
    const questions = questionsFor(state.days[date].set);
    if (questions) levelUp = finishDay(state, date, questions) ?? levelUp;
  }
  return levelUp;
}

export function setLevel(state, level) {
  if (!Number.isInteger(level) || level < 1 || level > state.highest || level === state.level) return;
  state.level = level;
  state.window = [];
}

export const leaves = (state) => Object.values(state.days).filter((d) => answeredCount(d) > 0).length;

// Check a saved or restored state before the app trusts it.
export function isValidState(s) {
  const int = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
  return Boolean(
    s && s.v === 1 && int(s.level, 1, MAX_LEVEL) && int(s.highest, s.level, MAX_LEVEL)
    && Array.isArray(s.window) && s.window.length <= WINDOW && s.window.every((n) => int(n, 0, PER_DAY))
    && s.settings && typeof s.settings.babyLines === "boolean" && typeof s.settings.largeText === "boolean"
    && s.days && typeof s.days === "object"
    && Object.entries(s.days).every(([date, d]) =>
      /^\d{4}-\d{2}-\d{2}$/.test(date) && d && typeof d.set === "string" && int(d.level, 1, MAX_LEVEL)
      && typeof d.done === "boolean" && Array.isArray(d.answers) && d.answers.length <= PER_DAY
      && d.answers.every((a) => a === null || int(a, 0, 3))));
}
