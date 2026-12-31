import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as E from "../js/engine.js";
import { BASE, BABY } from "../js/copy.js";

const bank = JSON.parse(readFileSync(new URL("../data/level-1.json", import.meta.url)));
const questionsFor = (id) => bank.find((s) => s.id === id)?.questions;
const date = (n) => `2027-01-${String(n).padStart(2, "0")}`;

function playDay(state, n, right) {
  const day = E.startDay(state, bank, date(n));
  const q = questionsFor(day.set);
  day.answers = q.map((x, i) => (i < right ? x.answer : (x.answer + 1) % 4));
  return E.finishDay(state, date(n), q);
}

test("24 of 30 moves up, 23 does not", () => {
  for (const [scores, level] of [[[6, 6, 4, 4, 4], 2], [[6, 5, 4, 4, 4], 1]]) {
    const state = E.initialState();
    scores.forEach((s, i) => playDay(state, i + 1, s));
    assert.equal(state.level, level);
  }
});

test("five days are needed, and gaps do not matter", () => {
  const state = E.initialState();
  [1, 3, 9, 20].forEach((n) => playDay(state, n, 6));
  assert.equal(state.level, 1);
  assert.equal(playDay(state, 28, 6), 2);
  assert.deepEqual(state.window, []);
});

test("a day with fewer than 4 answers does not count", () => {
  const state = E.initialState();
  const day = E.startDay(state, bank, date(1));
  day.answers = [0, 1, 2];
  E.finishDay(state, date(1), questionsFor(day.set));
  assert.deepEqual(state.window, []);
  assert.equal(E.leaves(state), 1);
});

test("one quiz per date, a new set the next date, finishing twice counts once", () => {
  const state = E.initialState();
  const first = E.startDay(state, bank, date(1));
  assert.equal(E.startDay(state, bank, date(1)), first);
  assert.notEqual(E.startDay(state, bank, date(2)).set, first.set);
  playDay(state, 3, 6);
  E.finishDay(state, date(3), questionsFor(state.days[date(3)].set));
  assert.equal(state.window.length, 1);
});

test("a half-done earlier day is closed", () => {
  const state = E.initialState();
  const day = E.startDay(state, bank, date(1));
  day.answers = questionsFor(day.set).slice(0, 4).map((q) => q.answer);
  E.settle(state, date(2), questionsFor);
  assert.deepEqual(state.window, [4]);
});

test("with every set used, the oldest comes back", () => {
  const state = E.initialState();
  bank.forEach((_, i) => playDay(state, i + 1, 0));
  assert.equal(E.unusedCount(state, bank), 0);
  assert.equal(E.startDay(state, bank, date(25)).set, bank[0].id);
});

test("level can go down by choice, never above the highest reached", () => {
  const state = { ...E.initialState(), level: 2, highest: 2 };
  E.setLevel(state, 3);
  assert.equal(state.level, 2);
  E.setLevel(state, 1);
  assert.equal(state.level, 1);
});

test("a backup survives a round trip; junk is refused", () => {
  const state = E.initialState();
  playDay(state, 1, 5);
  assert.ok(E.isValidState(JSON.parse(JSON.stringify(state))));
  for (const bad of [null, {}, { ...state, level: 9 }, { ...state, days: { x: {} } }]) assert.ok(!E.isValidState(bad));
});

test("no line says wrong or incorrect", () => {
  const all = [...Object.values(BASE), ...Object.values(BABY)].flat().join(" ");
  assert.doesNotMatch(all, /wrong|incorrect/i);
});
