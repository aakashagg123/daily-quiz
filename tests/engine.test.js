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
  round.answers = q.map((x, i) => (i < right ? x.answer : (x.answer + 1) % 4));
  return E.finishRound(state, round, q);
}

test("24 of 30 moves up, 23 does not", () => {
  for (const [scores, level] of [[[6, 6, 4, 4, 4], 2], [[6, 5, 4, 4, 4], 1]]) {
    const state = E.initialState();
    scores.forEach((s, i) => playDay(state, i + 1, s));
    assert.equal(state.level, level);
  }
});

test("extra quizzes are unlimited, fresh, and never move the level", () => {
  const state = E.initialState();
  for (let i = 0; i < 40; i++) playDay(state, 1, 6, { section: "Mixed" });
  assert.equal(state.level, 1);
  assert.deepEqual(state.window, []);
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

test("one daily quiz per date, and finishing twice counts once", () => {
  const state = E.initialState();
  const first = E.startRound(state, bank, date(1), { daily: true });
  assert.equal(E.startRound(state, bank, date(1), { daily: true }), first);
  playDay(state, 2, 6);
  E.finishRound(state, state.rounds[1], questionsFor(state.rounds[1].ids));
  assert.equal(state.window.length, 1);
});

test("a short daily does not count; a half-done one is closed later", () => {
  const state = E.initialState();
  const round = E.startRound(state, bank, date(1), { daily: true });
  round.answers = [0, 1, 2];
  E.settle(state, date(2), questionsFor);
  assert.deepEqual(state.window, []);
  assert.ok(round.done);
});

test("with every question used, the oldest come back", () => {
  const state = E.initialState();
  const small = Object.fromEntries(E.SECTIONS.map((s) => [s, bank[s].slice(0, s === "DILR" ? 8 : 8)]));
  for (let i = 0; i < 10; i++) assert.equal(new Set(E.pickQuestions(state, small, "Mixed")).size, 6), E.startRound(state, small, date(1));
});

test("any level can be picked by hand; it wins no trophy and keeps points", () => {
  const state = E.initialState();
  playDay(state, 1, 5);
  E.setLevel(state, 5);
  assert.equal(state.level, 5);
  assert.equal(state.highest, 1);
  assert.ok(E.isValidState(JSON.parse(JSON.stringify(state))));
  assert.ok(!award(state, date(1)).some((t) => t.id.startsWith("l")));
  E.setLevel(state, 9);
  assert.equal(state.level, 5);
  E.setLevel(state, 1);
  assert.deepEqual(state.window, [5]);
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
  assert.deepEqual(award(state, date(3)).map((t) => t.id).sort(), ["first", "perfect", "s3"]);
  assert.deepEqual(award(state, date(40)), []);
  assert.equal(Object.keys(state.trophies).length, 3);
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
