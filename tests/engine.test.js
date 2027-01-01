import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as E from "../js/engine.js";
import { BASE, BABY } from "../js/copy.js";
import { TROPHIES, award, trophySvg } from "../js/trophies.js";

const read = (n) => JSON.parse(readFileSync(new URL(`../data/bank-L${n}.json`, import.meta.url)));
const bank = read(1);
const byId = new Map(E.SECTIONS.flatMap((s) => bank[s].map((q) => [q.id, { ...q, section: s }])));
const questionsFor = (ids) => ids.map((id) => byId.get(id));
const date = (n) => new Date(Date.UTC(2027, 0, n)).toISOString().slice(0, 10);

function playDay(state, n, right, options = { daily: true }) {
  const round = E.startRound(state, bank, date(n), options);
  const q = questionsFor(round.ids);
  q.forEach((x, i) => E.answer(state, round, i < right ? x.answer : (x.answer + 1) % 4, x.answer));
  E.finishRound(round, q);
}

const banks = [1, 2, 3, 4, 5].map(read);
const level = (id) => Number(id[1]);
function give(state, ...marks) {   // 1 = right, 0 = miss, null = skip
  const round = { answers: [] };
  return marks.map((m) => E.answer(state, round, m === null ? null : m ? 2 : 0, 2));
}

test("three right in a row moves up; one miss or skip moves down", () => {
  const state = E.initialState();
  assert.deepEqual(give(state, 1, 1, 1), [0, 0, 1]);
  assert.deepEqual(give(state, 1, 1, null), [0, 0, -1]);
  assert.equal(state.level, 1);
  assert.deepEqual(give(state, 1, 1, 0, 1, 1), [0, 0, 0, 0, 0]);
  assert.deepEqual(give(state, 1), [1]);
});

test("level stays between 1 and 5, and a binge can reach the top", () => {
  const state = E.initialState();
  give(state, 0, 0);
  assert.equal(state.level, 1);
  for (let i = 0; i < 30; i++) give(state, 1);
  assert.equal(state.level, 5);
  assert.ok(E.isValidState(JSON.parse(JSON.stringify(state))));
  give(state, 0);
  assert.equal(state.level, 4);
  assert.equal(state.highest, 5);
});

test("unseen questions follow the level; a begun DILR pair stays whole", () => {
  for (const [section, seen] of [["Mixed", 1], ["Mixed", 3], ["DILR", 1], ["Maths", 2]]) {
    const state = E.initialState();
    const round = E.startRound(state, bank, date(1), { section });
    const before = [...round.ids];
    round.answers = Array(seen).fill(0);
    state.level = 3;
    E.retune(state, banks[2], round);
    const pair = section !== "Maths" && seen % 2 === 1 && (section === "DILR" || seen === 3);
    const keep = seen + (pair ? 1 : 0);
    assert.deepEqual(round.ids.slice(0, keep), before.slice(0, keep));
    assert.ok(round.ids.slice(keep).every((id) => level(id) === 3), `${section} ${seen}`);
    assert.equal(new Set(round.ids).size, 6);
    const sections = round.ids.map((id) => E.SECTIONS.find((s) => banks[level(id) - 1][s].some((q) => q.id === id)));
    assert.deepEqual(sections, section === "Mixed" ? ["English", "English", "DILR", "DILR", "Maths", "Maths"] : Array(6).fill(section));
  }
});

test("extra quizzes are unlimited and fresh", () => {
  const state = E.initialState();
  for (let i = 0; i < 20; i++) playDay(state, 1, 0, { section: "Mixed" });
  const ids = state.rounds.flatMap((r) => r.ids);
  assert.equal(new Set(ids).size, ids.length);
});

test("subject quizzes hold one subject, and DILR stays in pairs", () => {
  const state = E.initialState();
  for (const section of E.SECTIONS) {
    const round = E.startRound(state, bank, date(1), { section });
    assert.equal(round.ids.length, 6);
    assert.ok(questionsFor(round.ids).every((q) => q.section === section));
  }
  const d = questionsFor(state.rounds[1].ids);
  for (const i of [0, 2, 4]) assert.equal(d[i].g, d[i + 1].g);
});

test("one daily quiz per date; a half-done one is closed later", () => {
  const state = E.initialState();
  const first = E.startRound(state, bank, date(1), { daily: true });
  assert.equal(E.startRound(state, bank, date(1), { daily: true }), first);
  first.answers = [0, 1, 2];
  E.settle(state, date(2), questionsFor);
  assert.ok(first.done);
});

test("with every question used, the oldest come back", () => {
  const state = E.initialState();
  const small = Object.fromEntries(E.SECTIONS.map((s) => [s, bank[s].slice(0, s === "DILR" ? 8 : 8)]));
  for (let i = 0; i < 10; i++) assert.equal(new Set(E.pickQuestions(state, small, "Mixed")).size, 6), E.startRound(state, small, date(1));
});

test("any level can be picked by hand; it wins no trophy", () => {
  const state = E.initialState();
  playDay(state, 1, 2);
  E.setLevel(state, 5);
  assert.deepEqual([state.level, state.highest, state.run], [5, 1, 0]);
  assert.ok(!award(state, date(1)).some((t) => t.id.startsWith("l")));
  E.setLevel(state, 9);
  assert.equal(state.level, 5);
});

test("one rest day keeps a streak, two end it", () => {
  const state = E.initialState();
  [1, 2, 4, 6].forEach((n) => playDay(state, n, 3));
  assert.deepEqual(E.streaks(state, date(6)), { current: 4, best: 4 });
  assert.equal(E.streaks(state, date(8)).current, 4);
  assert.deepEqual(E.streaks(state, date(9)), { current: 0, best: 4 });
});

test("trophies are won once and kept", () => {
  const state = E.initialState();
  [1, 2, 3].forEach((n) => playDay(state, n, 6));
  assert.deepEqual(award(state, date(3)).map((t) => t.id).sort(), ["first", "l2", "l3", "l4", "l5", "perfect", "s3"]);
  assert.deepEqual(award(state, date(40)), []);
  assert.equal(Object.keys(state.trophies).length, 7);
  for (const t of TROPHIES) assert.match(trophySvg(t), /^<svg.*<\/svg>$/);
});

test("old saves and backups carry over; junk is refused", () => {
  const old = { v: 1, level: 2, highest: 2, window: [5], settings: { babyLines: false, largeText: false },
    days: { "2027-01-01": { set: "L1-001", level: 1, answers: [0, 1, null, 2, 3, 0], done: true, score: 3 } } };
  const state = E.migrate(old);
  assert.ok(E.isValidState(JSON.parse(JSON.stringify(state))));
  assert.ok(questionsFor(state.rounds[0].ids).every(Boolean), "old question ids still exist");
  for (const bad of [null, {}, { ...state, level: 9 }, { ...state, rounds: [{}] }]) assert.ok(!E.isValidState(bad));
});

test("no line says wrong or incorrect", () => {
  const all = [...Object.values(BASE), ...Object.values(BABY)].flat().join(" ");
  assert.doesNotMatch(all, /wrong|incorrect/i);
});

test("old and damaged saves are handled", () => {
  const old = { ...E.initialState(), window: [4], parked: { 2: [1] } };
  delete old.run;
  delete old.settings.font;
  const now = E.migrate(old);
  assert.ok(E.isValidState(now));
  assert.deepEqual([now.run, now.settings.font, "window" in now, "parked" in now], [0, "inter", false, false]);
  for (const bad of [null, 7, "x", {}, { v: 2 }, { v: 1 }]) assert.equal(E.isValidState(E.migrate(bad)), false);
  const state = E.initialState();
  playDay(state, 1, 6);
  state.rounds[0].score = "<b>";
  assert.equal(E.isValidState(state), false);
});
