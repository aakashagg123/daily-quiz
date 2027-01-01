import * as E from "./engine.js";
import { line, AFFIRM } from "./copy.js";
import * as player from "./player.js";
import { SOUNDS } from "./sounds.js";
import { busy } from "./loader.js";
import { playIntro } from "./intro.js";
import { drawChart } from "./chart.js";
import { FONTS, applyFont, available } from "./fonts.js";
import { load, save, KEY } from "./store.js";
import { TROPHIES, award, trophySvg, svgUrl } from "./trophies.js";

const root = document.getElementById("app");
const banks = {};
const byId = new Map();
let facts = null;
// Tabs that are off for now. Empty this list to bring them back.
const HIDDEN = ["science", "sleep"];
let view = 0;          // grows with every screen, so slow work knows if she has moved on
let starting = false;  // stops a double tap from making two quizzes
let { state, problem } = load();
applyFont(state.settings.font);
let today = E.dateKey();

// Build elements with textContent only, so no data is ever read as HTML.
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else if (k === "style") el.style.cssText = v;   // allowed by the security policy; a style attribute is not
    else if (v !== false && v != null) el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...kids.flat().filter((c) => c != null && c !== false && c !== ""));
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
const levelName = (n) => `Level ${n} · ${E.LEVELS[n - 1]}`;
const niceDate = (key) => new Date(`${key}T12:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", weekday: "short" });
const trophyImg = (t, locked, cls = "") => h("img", { src: svgUrl(trophySvg(t, locked)), alt: "", class: `${cls}${locked ? " is-locked" : ""}`, width: 600, height: 600 });

// ---------- data ----------
async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function need(level) {
  banks[level] ??= getJson(`data/bank-L${level}.json`).then((bank) => {
    for (const section of E.SECTIONS) for (const q of bank[section]) byId.set(q.id, { ...q, section });
    return bank;
  }).catch((error) => { delete banks[level]; throw error; });
  return banks[level];
}

const needIds = (ids) => Promise.all([...new Set(ids.map((id) => Number(id[1])))].map(need));
const questionsFor = (ids) => { const out = ids.map((id) => byId.get(id)); return out.every(Boolean) ? out : null; };
const loadFacts = async () => (facts ??= await getJson("data/facts.json"));

// ---------- frame ----------
function persist() {
  if (!save(state)) problem = "This browser did not save your progress. Turn off private browsing.";
}

function show(tab, ...nodes) {
  view += 1;
  document.documentElement.dataset.size = state.settings.largeText ? "large" : "";
  document.documentElement.toggleAttribute("data-night", tab === "sleep");
  applyFont(state.settings.font);
  if (tab !== "sleep") player.onChange(() => {});
  const item = (id, label, go) => h("button", { type: "button", "aria-current": tab === id ? "page" : false, onclick: go }, label);
  root.replaceChildren(...[
    h("header", { class: "row row--between" }, h("span", { class: "brand" }, "Little Leaves"), h("span", { class: "badge" }, levelName(state.level))),
    problem ? h("p", { class: "card card--note", role: "alert" }, problem) : null,
    ...nodes,
    h("nav", { class: "tabs", "aria-label": "Main" },
      [["home", "Quiz", home], ["trophies", "Trophies", hall], ["science", "Science", science], ["sleep", "Sleep", sleep], ["settings", "Settings", settings]]
        .filter(([id]) => !HIDDEN.includes(id)).map(([id, label, go]) => item(id, label, go))),
  ].flat().filter(Boolean));
  window.scrollTo(0, 0);
  root.focus({ preventScroll: true });
}

// Close old daily quizzes and record any new trophy.
async function refresh() {
  today = E.dateKey();
  await needIds(state.rounds.filter((r) => !r.done && r.daily).flatMap((r) => r.ids));
  E.settle(state, today, questionsFor);
  const won = award(state, today);
  persist();
  return won;
}

const wonCard = (won) => won.length ? h("section", { class: "card card--soft stack" },
  h("h2", {}, won.length === 1 ? "A new trophy" : `${won.length} new trophies`),
  h("div", { class: "hall" }, won.map((t) => h("button", { type: "button", class: "trophy", onclick: () => trophy(t) }, trophyImg(t), t.name)))) : null;

// ---------- quiz ----------
async function home() {
  const at = ++view;
  const [won, bank] = await busy(Promise.all([refresh(), need(state.level)]));
  if (at !== view) return;
  const daily = E.dailyFor(state, today);
  const open = [...state.rounds].reverse().find((r) => !r.daily && !r.done && r.date === today);
  const grown = E.playedDates(state).length;
  const streak = E.streaks(state, today).current;
  const section = h("select", { "aria-label": "Subject for an extra quiz" },
    h("option", { value: "Mixed" }, "Mixed"), E.SECTIONS.map((s) => h("option", { value: s }, s)));
  show("home",
    wonCard(won),
    h("section", { class: "card card--soft" }, h("p", { class: "small soft" }, "Today’s thought"), h("h2", {}, line("thought", baby(), today))),
    h("section", { class: "card stack" },
      h("div", { class: "row row--between" }, h("h3", {}, "Daily quiz"), h("span", { class: "small soft" }, "6 questions · about 10 minutes")),
      h("div", { class: "meter", role: "img", "aria-label": `${state.run} of ${E.UP_STREAK} right answers in a row` }, h("span", { style: `width:${(state.run / E.UP_STREAK) * 100}%` })),
      h("p", { class: "small soft" }, state.level < E.MAX_LEVEL
        ? `Right answers in a row: ${state.run} of ${E.UP_STREAK}. Reach ${E.UP_STREAK} to move up. A miss moves you down one level.`
        : "You are at the top level. A miss moves you down one level."),
      button(!daily ? "Start today’s quiz" : daily.done ? "See today’s result" : "Continue today’s quiz", () => play({ daily: true }), "btn--block")),
    h("section", { class: "card stack" },
      h("h3", {}, "Extra quizzes"),
      h("p", { class: "small soft" }, "Play as many as you like. Every answer counts towards your level."),
      open ? button(`Continue your ${open.section.toLowerCase() === "dilr" ? "DILR" : open.section.toLowerCase()} quiz`, () => resume(open), "btn--block") : null,
      h("div", { class: "row" }, section, button("Start a new one", () => play({ section: section.value }), "btn--quiet")),
      h("p", { class: "small soft" }, `${E.freshLeft(state, bank).toLocaleString("en-IN")} fresh questions left at this level.`)),
    h("section", { class: "card stack" },
      h("h3", {}, "Your garden"),
      h("p", {}, streak ? `Streak: ${streak} ${streak === 1 ? "day" : "days"}.` : "A new streak starts with one quiz."),
      h("div", { class: "garden" }, Array.from({ length: Math.min(grown, 120) }, (_, i) => leaf(i % 3 === 2))),
      h("p", { class: "small soft" }, grown ? `${grown} ${grown === 1 ? "day" : "days"} grown. Trophies stay yours for good.` : "Your first leaf is six questions away."),
      grown ? button("Past quizzes", past, "btn--quiet") : null));
}

async function play(options) {
  if (starting) return;
  starting = true;
  try {
    const [, bank] = await busy(Promise.all([refresh(), need(state.level)]));
    const round = E.startRound(state, bank, today, options);
    persist();
    await resume(round);
  } finally {
    starting = false;
  }
}

// Show the next open question of a round, or its result.
async function resume(round) {
  const at = ++view;
  const open = !round.done && round.answers.length < E.PER_ROUND;
  const [bank] = await busy(Promise.all([open ? need(state.level) : null, needIds(round.ids)]));
  if (at !== view) return;
  if (open) {
    E.retune(state, bank, round);
    persist();
  }
  const questions = questionsFor(round.ids);
  if (!questions) {   // a question was withdrawn after this round was made
    state.rounds.splice(state.rounds.indexOf(round), 1);
    persist();
    return home();
  }
  if (round.done || round.answers.length >= questions.length) return summary(round, questions);
  question(round, questions, round.answers.length, false);
}

function question(round, questions, i, answered, move = 0) {
  const q = questions[i];
  const picked = round.answers[i];
  const choose = (choice) => {
    // A tab left open past midnight starts the new day.
    if (E.dateKey() !== today) return home();
    if (round.answers.length !== i) return resume(round);
    const change = E.answer(state, round, choice, q.answer);
    persist();
    question(round, questions, i, true, change);
  };
  const option = (text, k) => {
    const right = answered && k === q.answer;
    const mine = answered && k === picked;
    return h("button", { type: "button", class: `option${right ? " option--right" : mine ? " option--yet" : ""}`, disabled: answered, onclick: () => choose(k) },
      h("span", { class: "option__key" }, `${k + 1}.`), h("span", {}, text),
      right ? h("span", { class: "option__tag" }, mine ? "✓ Yours" : "✓ Answer") : mine ? h("span", { class: "option__tag" }, "Your pick") : null);
  };
  const mood = picked === null ? "skip" : picked === q.answer ? "right" : "yet";
  show("home",
    h("div", { class: "progress", role: "img", "aria-label": `Question ${i + 1} of ${questions.length}` },
      questions.map((_, k) => h("span", { class: k < i || (k === i && answered) ? "is-done" : k === i ? "is-now" : "" }))),
    h("div", { class: "row row--between" }, h("span", { class: "badge" }, q.section), h("span", { class: "small soft" }, q.id)),
    q.context && !q.chart ? h("section", { class: "card context" }, q.context) : null,
    q.chart ? drawChart(q.chart) : null,
    h("p", { class: "stem" }, q.stem),
    h("div", { class: "stack" }, q.options.map(option)),
    answered
      ? h("section", { class: "card card--soft", "aria-live": "polite" },
          h("h3", {}, line(mood, baby(), q.id + today)),
          h("p", { class: "context" }, q.why),
          move > 0 ? h("p", {}, h("strong", {}, `${line("levelUp", baby(), q.id)} Now at ${levelName(state.level)}.`)) : null,
          move < 0 ? h("p", { class: "small" }, `Next up: ${levelName(state.level)}. ${E.UP_STREAK} right in a row takes you back up.`) : null,
          button(i + 1 < questions.length ? "Next question" : "See my result", () => resume(round), "btn--block"))
      : button("Skip this one", () => choose(null), "btn--quiet"));
}

function summary(round, questions) {
  E.finishRound(round, questions);
  const won = award(state, today);
  persist();
  const bySection = E.SECTIONS.map((s) => {
    const idx = questions.map((q, i) => (q.section === s ? i : -1)).filter((i) => i >= 0);
    return [s, idx.filter((i) => round.answers[i] === questions[i].answer).length, idx.length];
  }).filter(([, , of]) => of);
  show("home",
    h("section", { class: "card card--soft" }, h("h1", {}, line("done", baby(), `${round.date}-${state.rounds.length}`))),
    wonCard(won),
    h("section", { class: "card stack" },
      h("h2", {}, `${round.score} of ${questions.length}`),
      bySection.map(([s, got, of]) => h("div", { class: "field" }, h("span", {}, s), h("span", { class: "badge" }, `${got} of ${of}`))),
      h("p", { class: "small soft" }, `You are at ${levelName(state.level)}.`)),
    button("One more quiz", () => play({ section: round.section }), "btn--block"),
    button("Review the answers", () => review(round), "btn--quiet btn--block"));
}

function past() {
  const done = state.rounds.filter((r) => r.done).reverse().slice(0, 60);
  show("home", h("h1", {}, "Past quizzes"),
    done.length ? h("div", { class: "stack" }, done.map((r) =>
      h("button", { type: "button", class: "option", onclick: () => review(r) },
        h("span", {}, `${niceDate(r.date)} · ${r.daily ? "Daily" : r.section}`), h("span", { class: "option__tag" }, `${r.score} of 6`))))
      : h("p", { class: "soft" }, "No finished quizzes yet."));
}

async function review(round) {
  const at = ++view;
  await busy(needIds(round.ids));
  if (at !== view) return;
  show("home", h("h1", {}, niceDate(round.date)),
    round.ids.map((id, i) => {
      const q = byId.get(id);
      if (!q) return h("p", { class: "card soft" }, "This question was withdrawn.");
      return h("section", { class: "card stack" },
        h("div", { class: "row row--between" }, h("span", { class: "badge" }, q.section), h("span", { class: "small soft" }, q.id)),
        q.chart ? drawChart(q.chart) : q.context ? h("p", { class: "context small" }, q.context) : null,
        h("p", { class: "context" }, q.stem),
        h("p", { class: "option option--right" }, h("span", {}, q.options[q.answer]), h("span", { class: "option__tag" }, "✓ Answer")),
        round.answers[i] !== q.answer && round.answers[i] != null ? h("p", { class: "small soft" }, `Your pick: ${q.options[round.answers[i]]}`) : null,
        h("p", { class: "small context" }, q.why));
    }));
}

// ---------- trophies ----------
function hall() {
  // A trophy that needs a hidden tab stays out of the hall unless she already has it.
  const list = TROPHIES.filter((t) => state.trophies[t.id] || !(t.id === "sci" && HIDDEN.includes("science")));
  const won = list.filter((t) => state.trophies[t.id]).length;
  show("trophies",
    h("h1", {}, "Hall of fame"),
    h("p", { class: "soft" }, `${won} of ${list.length} baby mama trophies collected.`),
    h("div", { class: "hall" }, list.map((t) => {
      const locked = !state.trophies[t.id];
      return h("button", { type: "button", class: `trophy${locked ? " trophy--locked" : ""}`, onclick: () => trophy(t) }, trophyImg(t, locked), t.name);
    })));
}

function trophy(t) {
  const date = state.trophies[t.id];
  show("trophies",
    h("section", { class: "card stack" },
      trophyImg(t, !date, "trophy-big"),
      h("h1", {}, t.name),
      h("p", {}, date ? `Yours since ${niceDate(date)}.` : t.hint),
      date ? button("Show it off", () => busy(share(t, date), "Framing your trophy…"), "btn--block") : null,
      button("Back to the hall", hall, "btn--quiet btn--block")));
}

// A 1170 × 2532 picture: the full screen of an iPhone 14 at 3 times density.
async function share(t, date) {
  const W = 1170, H = 2532;
  const canvas = h("canvas", { width: W, height: H });
  const g = canvas.getContext("2d");
  const img = new Image();
  img.src = svgUrl(trophySvg(t).replace('width="600" height="600"', 'width="900" height="900"'));
  await Promise.all([img.decode(), document.fonts.load('700 90px "Inter"'), document.fonts.load('500 48px "Inter"')]);
  g.fillStyle = "#f1f7ee"; g.fillRect(0, 0, W, H);
  g.drawImage(img, 135, 620, 900, 900);
  g.textAlign = "center"; g.fillStyle = "#35763d"; g.font = '700 60px "Inter"';
  g.fillText("Little Leaves · Hall of fame", W / 2, 420);
  g.fillStyle = "#1d2a1f"; g.font = '700 84px "Inter"';
  const words = t.name.split(" ");
  let row = "", y = 1700;
  for (const w of words) {
    if (row && g.measureText(`${row} ${w}`).width > W - 120) { g.fillText(row, W / 2, y); y += 104; row = w; }
    else row = row ? `${row} ${w}` : w;
  }
  g.fillText(row, W / 2, y);
  g.fillStyle = "#52635a"; g.font = '500 48px "Inter"';
  g.fillText(`Earned ${niceDate(date)}`, W / 2, y + 120);
  const blob = await new Promise((done) => canvas.toBlob(done, "image/png"));
  const file = new File([blob], `little-leaves-${t.id}.png`, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    // Not awaited: the share sheet stays open as long as she likes.
    navigator.share({ files: [file] }).catch((e) => { if (e.name !== "AbortError") download(file.name, blob); });
  } else download(file.name, blob);
}

// ---------- science ----------
function nextFact() {
  const seen = new Set(state.facts.seen);
  let fact = facts.find((f) => !seen.has(f.id));
  if (!fact) { state.facts.seen = []; fact = facts[0]; }
  return fact;
}

function factCard(f, extra) {
  return h("article", { class: "card fact" },
    h("span", { class: "badge" }, f.category),
    h("h2", { class: "fact__title" }, f.title),
    h("p", { class: "fact__text" }, f.fact),
    h("details", { class: "fact__more" }, h("summary", {}, "Tell me more"), h("p", {}, f.more),
      h("a", { href: f.source.url, target: "_blank", rel: "noopener noreferrer" }, `Source: ${f.source.name}`)),
    extra);
}

async function science() {
  const at = ++view;
  await busy(loadFacts(), "Polishing the science…");
  if (at !== view) return;
  const f = nextFact();
  let gone = false;
  const act = (keep) => {
    if (gone) return;
    gone = true;
    card.style.transform = `translateX(${keep ? 120 : -120}%) rotate(${keep ? 14 : -14}deg)`;
    card.style.opacity = "0";
    if (!state.facts.seen.includes(f.id)) state.facts.seen.push(f.id);
    if (keep && !state.facts.saved.includes(f.id)) state.facts.saved.push(f.id);
    const won = award(state, E.dateKey());
    persist();
    const shown = view;
    setTimeout(() => { if (shown === view) (won.length ? trophy(won[0]) : science()); }, 180);
  };
  const card = factCard(f);
  let start = null, dx = 0;
  card.addEventListener("pointerdown", (ev) => {
    if (ev.target.closest("summary, a")) return;
    start = ev.clientX; dx = 0; card.setPointerCapture(ev.pointerId); card.classList.add("is-dragging");
  });
  card.addEventListener("pointermove", (ev) => {
    if (start === null) return;
    dx = ev.clientX - start;
    card.style.transform = `translateX(${dx}px) rotate(${dx / 24}deg)`;
  });
  const end = (cancelled) => {
    if (start === null) return;
    start = null; card.classList.remove("is-dragging");
    if (!cancelled && Math.abs(dx) > 90) act(dx > 0);
    else card.style.transform = "";
  };
  card.addEventListener("pointerup", () => end(false));
  card.addEventListener("pointercancel", () => end(true));
  show("science",
    h("h1", {}, "Science, biatch"),
    h("p", { class: "small soft" }, "Swipe right to keep a card. Swipe left for the next one."),
    h("div", { class: "deck", tabindex: 0, "aria-label": "Science card. Left arrow: next. Right arrow: keep.",
      onkeydown: (ev) => { if (ev.key === "ArrowLeft") act(false); if (ev.key === "ArrowRight") act(true); } }, card),
    h("div", { class: "row" }, button("Next", () => act(false), "btn--quiet"), button("Keep it", () => act(true))),
    button(`My kept cards (${state.facts.saved.length})`, kept, "btn--quiet btn--block"));
}

async function kept() {
  const at = ++view;
  await busy(loadFacts());
  if (at !== view) return;
  const list = state.facts.saved.map((id) => facts.find((f) => f.id === id)).filter(Boolean).reverse();
  show("science", h("h1", {}, "Kept cards"),
    list.length ? list.map((f) => factCard(f, button("Remove", () => { state.facts.saved = state.facts.saved.filter((x) => x !== f.id); persist(); kept(); }, "btn--quiet")))
      : h("p", { class: "soft" }, "No cards yet. Swipe right on one you love."),
    button("Back to the cards", science, "btn--quiet btn--block"));
}

// ---------- sleep ----------
let affirmFrom = new Date().getDate() * 3;

function affirmations() {
  const pool = baby() ? AFFIRM.base.flatMap((x, i) => [AFFIRM.baby[i], x]) : AFFIRM.base;
  return [0, 1, 2].map((k) => pool[(affirmFrom + k) % pool.length]);
}

function sleep() {
  const { playing, minutes, left } = player.status();
  player.onChange(sleep);
  const y = window.scrollY;
  const timer = h("select", { "aria-label": "Sleep timer", onchange: () => player.setTimer(Number(timer.value)) },
    [15, 30, 45, 60, 0].map((m) => h("option", { value: m, selected: m === minutes }, m ? `${m} minutes` : "Until I stop it")));
  const toggleSound = (id) => {
    if (playing === id) return player.stop();
    busy(player.start(id), "Tuning your lullaby…").catch(() => { player.stop(); oops("The sound did not start. Tap it again."); });
  };
  show("sleep",
    h("h1", {}, "Nighttime sleep sounds"),
    h("section", { class: "card stack" },
      h("h3", {}, "Tonight’s manifestations"),
      affirmations().map((text) => h("p", { class: "affirm" }, text)),
      button("Three more", () => { affirmFrom += 3; sleep(); }, "btn--quiet")),
    h("div", { class: "stack" }, SOUNDS.map((s) => h("button", { type: "button", class: "option sound", "aria-pressed": String(playing === s.id),
      onclick: () => toggleSound(s.id) },
      h("span", { class: "sound__icon", "aria-hidden": "true" }, s.icon),
      h("span", {}, h("strong", {}, s.name), h("br"), h("span", { class: "small soft" }, s.note)),
      h("span", { class: "option__tag" }, playing === s.id ? "Stop ■" : "Play ▶")))),
    h("section", { class: "card stack" },
      h("div", { class: "field" }, "Sleep timer", timer),
      h("p", { class: "small soft", "aria-live": "polite" }, playing && left !== null ? `Fades out in about ${left} min.` : "The sound fades out when the timer ends."),
      h("p", { class: "small soft" }, "Keep the volume low. Keep the phone and headphones off your bump.")));
  window.scrollTo(0, y);
}

// ---------- settings ----------
function download(name, blob) {
  const a = h("a", { href: URL.createObjectURL(blob), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function reminder(time) {
  const [hh, mm] = time.split(":");
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
  download("little-leaves-reminder.ics", new Blob([[
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Little Leaves//EN", "BEGIN:VEVENT",
    "UID:daily@little-leaves", `DTSTAMP:${stamp}`, `DTSTART:${today.replaceAll("-", "")}T${hh}${mm}00`,
    "DURATION:PT10M", "RRULE:FREQ=DAILY", "SUMMARY:Little Leaves: today’s quiz",
    `URL:${location.href.split("#")[0]}`, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Little Leaves",
    "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n")], { type: "text/calendar" }));
}

async function restore(file) {
  let data = null;
  try { if (file.size < 5e6) data = E.migrate(JSON.parse(await file.text())); } catch { /* not JSON */ }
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

function fontPicker() {
  return h("div", { class: "fonts", role: "group", "aria-label": "Reading font" }, FONTS.filter(available).map((f) =>
    h("button", { type: "button", "aria-pressed": String(state.settings.font === f.id), style: `font-family:${f.stack}`,
      onclick: () => { state.settings.font = f.id; persist(); settings(); } }, f.name)));
}

function settings() {
  const time = h("input", { type: "time", value: "10:30", "aria-label": "Reminder time" });
  const levels = h("div", { class: "levels", role: "group", "aria-label": "Level" }, E.LEVELS.map((name, i) =>
    h("button", { type: "button", "aria-pressed": String(i + 1 === state.level), onclick: () => { E.setLevel(state, i + 1); persist(); settings(); } },
      h("strong", {}, String(i + 1)), h("span", {}, name))));
  const file = h("input", { type: "file", accept: "application/json,.json", hidden: true, onchange: () => file.files[0] && restore(file.files[0]) });
  show("settings", h("h1", {}, "Settings"),
    h("section", { class: "card stack" },
      toggle("babyLines", "Baby lines"), toggle("largeText", "Larger text"),
      h("h3", {}, "Reading font"), fontPicker(),
      h("p", { class: "small soft" }, "Only fonts that this device has are shown."),
      h("h3", {}, "Level"), levels,
      h("p", { class: "small soft" }, "Pick any level. It applies from the next question. Level trophies are won by playing, not by picking.")),
    h("section", { class: "card stack" },
      h("h3", {}, "Daily reminder"),
      h("p", { class: "small soft" }, "Make a calendar file, then open it to add the reminder."),
      h("div", { class: "row" }, time, button("Make reminder", () => reminder(time.value || "10:30"), "btn--quiet"))),
    h("section", { class: "card stack" },
      h("h3", {}, "Backup"),
      h("p", { class: "small soft" }, "Progress stays on this device. Save a backup now and then."),
      h("div", { class: "row" },
        button("Back up", () => download(`little-leaves-${today}.json`, new Blob([JSON.stringify(state)], { type: "application/json" })), "btn--quiet"),
        button("Restore", () => file.click(), "btn--quiet"), file)),
    h("p", { class: "small soft" }, "These puzzles are for your enjoyment. They are not medical advice, and they promise nothing about your baby."));
}

// A problem never wipes the screen. She can read the note and tap again.
function oops(text = "Something did not load. Check your connection, then tap again.") {
  root.querySelector(".oops")?.remove();
  root.querySelector("header")?.after(h("p", { class: "card card--note oops", role: "alert" }, text));
}

async function boot() {
  const intro = playIntro();   // the app loads behind the scene
  try {
    await home();
  } catch {
    root.replaceChildren(h("p", { class: "card card--note", role: "alert" }, "The questions did not load. Connect to the internet."),
      button("Try again", () => location.reload(), "btn--block"));
    return;
  } finally {
    await intro;
    document.getElementById("loader").hidden = true;
  }
  addEventListener("unhandledrejection", () => oops());
  addEventListener("error", () => oops());
  // Only our own key. Other sites on the same github.io address also write to storage.
  addEventListener("storage", (e) => { if (e.key === KEY) { ({ state, problem } = load()); home(); } });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && E.dateKey() !== today) home(); });
  // Not on a developer's computer: the offline copy would hide new changes.
  if ("serviceWorker" in navigator && !["localhost", "127.0.0.1"].includes(location.hostname)) navigator.serviceWorker.register("sw.js").catch(() => {});
}

boot();
