import * as E from "./engine.js";
import { line } from "./copy.js";
import { load, save } from "./store.js";

const root = document.getElementById("app");
const banks = {};
let { state, problem } = load();
let today = E.dateKey();

// Build elements with textContent only, so no data is ever read as HTML.
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else if (v !== false && v != null) el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...kids.flat().filter((c) => c != null && c !== false));
  return el;
}

function leaf(soft) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", soft ? "leaf leaf--soft" : "leaf");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", "M4 20C4 9 11 4 21 3c0 11-6 18-16 17l-2 2-1-1 2-1z");
  svg.append(path);
  return svg;
}

const button = (label, onclick, extra = "") => h("button", { type: "button", class: `btn ${extra}`.trim(), onclick }, label);
const baby = () => state.settings.babyLines;
const setOf = (id) => banks[Number(id.slice(1, id.indexOf("-")))]?.find((s) => s.id === id);
const questionsFor = (id) => setOf(id)?.questions;
const levelName = (n) => `Level ${n} · ${E.LEVELS[n - 1]}`;
const niceDate = (key) => new Date(`${key}T12:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", weekday: "short" });

function persist() {
  if (!save(state)) problem = "This browser did not save your progress. Turn off private browsing.";
}

function show(...nodes) {
  document.documentElement.dataset.size = state.settings.largeText ? "large" : "";
  root.replaceChildren(
    h("header", { class: "row row--between" },
      h("span", { class: "brand" }, "Little Leaves"),
      h("span", { class: "row" }, button("Home", home, "btn--quiet"), button("Settings", settings, "btn--quiet"))),
    problem ? h("p", { class: "card card--note", role: "alert" }, problem) : "",
    ...nodes);
  window.scrollTo(0, 0);
  root.focus();
}

function refresh() {
  today = E.dateKey();
  const up = E.settle(state, today, questionsFor);
  persist();
  return up;
}

function home() {
  const up = refresh();
  const day = state.days[today];
  const played = E.leaves(state);
  const total = state.window.reduce((a, b) => a + b, 0);
  const label = !day ? "Start today’s quiz" : day.done ? "See today’s quiz" : "Continue today’s quiz";
  const left = E.unusedCount(state, banks[state.level]);
  show(
    up ? h("p", { class: "card card--soft" }, `${line("levelUp", baby(), today)} Welcome to ${levelName(up)}.`) : "",
    h("section", { class: "card card--soft" },
      h("p", { class: "small soft" }, "Today’s thought"),
      h("h2", {}, line("thought", baby(), today))),
    h("section", { class: "card stack" },
      h("div", { class: "row row--between" }, h("span", { class: "badge" }, levelName(state.level)), h("span", { class: "small soft" }, "6 questions · about 10 minutes")),
      h("div", { class: "meter", role: "img", "aria-label": `${total} of ${E.PASS} points to the next level` },
        h("span", { style: `width:${Math.min(100, (total / E.PASS) * 100)}%` })),
      h("p", { class: "small soft" }, state.level < E.MAX_LEVEL
        ? `Points: ${total} of ${E.PASS}. Counted days: ${state.window.length} of ${E.WINDOW}. Reach ${E.PASS} to level up.`
        : "You are at the highest level for now. New levels will come."),
      h("button", { type: "button", class: "btn btn--block", onclick: play }, label)),
    h("section", { class: "card stack" },
      h("h3", {}, "Your garden"),
      h("div", { class: "garden" }, Array.from({ length: played }, (_, i) => leaf(i % 3 === 2))),
      h("p", { class: "small soft" }, played ? `${played} ${played === 1 ? "day" : "days"} grown. Missed days take nothing away.` : "Your first leaf is six questions away."),
      played ? button("Past days", past, "btn--quiet") : ""),
    !day && left <= 5 ? h("p", { class: "card card--note" }, left ? `New questions needed soon: ${left} days left at this level.` : "No new questions at this level. Today is a revisit.") : "");
}

function play() {
  refresh();
  E.startDay(state, banks[state.level], today);
  persist();
  next();
}

function next() {
  const day = state.days[today];
  const questions = day && questionsFor(day.set);
  if (!questions) return home();
  if (day.done || day.answers.length >= questions.length) return summary();
  question(day, questions, day.answers.length, false);
}

function question(day, questions, i, answered) {
  const q = questions[i];
  const picked = day.answers[i];
  const choose = (choice) => {
    // A tab left open past midnight starts the new day.
    if (E.dateKey() !== today) return home();
    if (day.answers.length !== i) return next();
    day.answers.push(choice);
    persist();
    question(day, questions, i, true);
  };
  const option = (text, k) => {
    const right = answered && k === q.answer;
    const mine = answered && k === picked;
    return h("button", { type: "button", class: `option${right ? " option--right" : mine ? " option--yet" : ""}`, disabled: answered, onclick: () => choose(k) },
      h("span", { class: "option__key" }, `${k + 1}.`), h("span", {}, text),
      right ? h("span", { class: "option__tag" }, mine ? "✓ Yours" : "✓ Answer") : mine ? h("span", { class: "option__tag" }, "Your pick") : null);
  };
  const mood = picked === null ? "skip" : picked === q.answer ? "right" : "yet";
  show(
    h("div", { class: "progress", role: "img", "aria-label": `Question ${i + 1} of ${questions.length}` },
      questions.map((_, k) => h("span", { class: k < i || (k === i && answered) ? "is-done" : k === i ? "is-now" : "" }))),
    h("div", { class: "row row--between" }, h("span", { class: "badge" }, q.section), h("span", { class: "small soft" }, q.id)),
    q.context ? h("section", { class: "card context" }, q.context) : "",
    h("p", { class: "stem" }, q.stem),
    h("div", { class: "stack" }, q.options.map(option)),
    answered
      ? h("section", { class: "card card--soft", "aria-live": "polite" },
          h("h3", {}, line(mood, baby(), q.id + today)),
          h("p", {}, q.why),
          h("button", { type: "button", class: "btn btn--block", onclick: next }, i + 1 < questions.length ? "Next question" : "See my day"))
      : button("Skip this one", () => choose(null), "btn--quiet"));
}

function summary() {
  const day = state.days[today];
  const questions = questionsFor(day.set);
  const up = E.finishDay(state, today, questions);
  persist();
  const bySection = ["English", "DILR", "Maths"].map((s) => {
    const idx = questions.map((q, i) => (q.section === s ? i : -1)).filter((i) => i >= 0);
    return [s, idx.filter((i) => day.answers[i] === questions[i].answer).length, idx.length];
  });
  show(
    h("section", { class: "card card--soft" }, h("h1", {}, line("done", baby(), today))),
    up ? h("section", { class: "card card--soft" }, h("h2", {}, line("levelUp", baby(), today)), h("p", {}, `From tomorrow: ${levelName(up)}.`)) : "",
    h("section", { class: "card stack" },
      h("h2", {}, `${day.score} of ${questions.length} today`),
      bySection.map(([s, got, of]) => h("div", { class: "field" }, h("span", {}, s), h("span", { class: "badge" }, `${got} of ${of}`))),
      E.answeredCount(day) < E.MIN_ANSWERED ? h("p", { class: "small soft" }, "A gentle day. It does not count for or against your level.") : "",
      h("div", { class: "garden" }, leaf(false))),
    button("Review the answers", () => review(today), "btn--quiet btn--block"));
}

function past() {
  const dates = Object.keys(state.days).filter((d) => state.days[d].done).sort().reverse();
  show(h("h1", {}, "Past days"),
    dates.length ? h("div", { class: "stack" }, dates.map((d) =>
      h("button", { type: "button", class: "option", onclick: () => review(d) },
        h("span", {}, niceDate(d)), h("span", { class: "option__tag" }, `${state.days[d].score} of 6`))))
      : h("p", { class: "soft" }, "No finished days yet."));
}

function review(date) {
  const day = state.days[date];
  const questions = questionsFor(day.set) ?? [];
  show(h("h1", {}, niceDate(date)),
    questions.map((q, i) => h("section", { class: "card stack" },
      h("div", { class: "row row--between" }, h("span", { class: "badge" }, q.section), h("span", { class: "small soft" }, q.id)),
      q.context ? h("p", { class: "context small" }, q.context) : "",
      h("p", { class: "context" }, q.stem),
      h("p", { class: "option option--right" }, h("span", {}, q.options[q.answer]), h("span", { class: "option__tag" }, "✓ Answer")),
      day.answers[i] !== q.answer && day.answers[i] != null ? h("p", { class: "small soft" }, `Your pick: ${q.options[day.answers[i]]}`) : "",
      h("p", { class: "small" }, q.why))));
}

function download(name, text, type) {
  const a = h("a", { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function reminder(time) {
  const [hh, mm] = time.split(":");
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
  download("little-leaves-reminder.ics", [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Little Leaves//EN", "BEGIN:VEVENT",
    "UID:daily@little-leaves", `DTSTAMP:${stamp}`, `DTSTART:${today.replaceAll("-", "")}T${hh}${mm}00`,
    "DURATION:PT10M", "RRULE:FREQ=DAILY", "SUMMARY:Little Leaves: today’s quiz",
    `URL:${location.href.split("#")[0]}`, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Little Leaves",
    "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n"), "text/calendar");
}

async function restore(file) {
  let data = null;
  try { data = JSON.parse(await file.text()); } catch { /* not JSON */ }
  if (!E.isValidState(data)) {
    problem = "This file is not a Little Leaves backup. Select the backup file.";
    return settings();
  }
  if (!confirm("A restore replaces the progress on this device. Continue?")) return;
  state = data;
  problem = null;
  persist();
  home();
}

function toggle(key, label) {
  const box = h("input", { type: "checkbox", checked: state.settings[key], onchange: () => { state.settings[key] = box.checked; persist(); settings(); } });
  return h("label", { class: "field" }, label, box);
}

function settings() {
  const time = h("input", { type: "time", value: "10:30", "aria-label": "Reminder time" });
  const level = h("select", { "aria-label": "Level", onchange: () => { E.setLevel(state, Number(level.value)); persist(); settings(); } },
    Array.from({ length: state.highest }, (_, i) => h("option", { value: i + 1, selected: i + 1 === state.level }, levelName(i + 1))));
  const file = h("input", { type: "file", accept: "application/json,.json", hidden: true, onchange: () => file.files[0] && restore(file.files[0]) });
  show(h("h1", {}, "Settings"),
    h("section", { class: "card stack" },
      toggle("babyLines", "Baby lines"), toggle("largeText", "Larger text"),
      h("div", { class: "field" }, "Level", level),
      h("p", { class: "small soft" }, "A new level applies from the next quiz you start.")),
    h("section", { class: "card stack" },
      h("h3", {}, "Daily reminder"),
      h("p", { class: "small soft" }, "Make a calendar file, then open it to add the reminder."),
      h("div", { class: "row" }, time, button("Make reminder", () => reminder(time.value || "10:30"), "btn--quiet"))),
    h("section", { class: "card stack" },
      h("h3", {}, "Backup"),
      h("p", { class: "small soft" }, "Progress stays on this device. Save a backup now and then."),
      h("div", { class: "row" },
        button("Back up", () => download(`little-leaves-${today}.json`, JSON.stringify(state), "application/json"), "btn--quiet"),
        button("Restore", () => file.click(), "btn--quiet"), file)),
    h("p", { class: "small soft" }, "These puzzles are for your enjoyment. They are not medical advice, and they promise nothing about your baby."));
}

async function boot() {
  try {
    await Promise.all(Array.from({ length: E.MAX_LEVEL }, async (_, i) => {
      const res = await fetch(`data/level-${i + 1}.json`);
      if (!res.ok) throw new Error(res.status);
      banks[i + 1] = await res.json();
    }));
  } catch {
    root.replaceChildren(h("p", { class: "card card--note", role: "alert" }, "The questions did not load. Connect to the internet and reload the page."));
    return;
  }
  home();
  addEventListener("storage", () => { ({ state, problem } = load()); home(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && E.dateKey() !== today) home(); });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
}

boot();
