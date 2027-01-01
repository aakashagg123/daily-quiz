// Trophy rules and art. Vector art stays sharp at any screen density.
import { answeredCount, playedDates, streaks } from "./engine.js";

const done = (s) => s.rounds.filter((r) => r.done && answeredCount(r) > 0);
const level = (n) => ({ hint: `Reach level ${n}.`, met: (s) => s.highest >= n });
const streak = (n) => ({ hint: `Play ${n} days in a row. One rest day at a time is fine.`, met: (s, t) => streaks(s, t).best >= n });

export const TROPHIES = [
  { id: "first", name: "First flutter", animal: "chick", tone: "sun", hint: "Finish your first quiz.", met: (s) => done(s).length >= 1 },
  { id: "l2", name: "Sprout mama", animal: "bunny", tone: "rose", ...level(2) },
  { id: "l3", name: "Bud mama", animal: "koala", tone: "sky", ...level(3) },
  { id: "l4", name: "Bloom mama", animal: "panda", tone: "leaf", ...level(4) },
  { id: "l5", name: "Supreme mama of the canopy", animal: "lion", tone: "sun", ...level(5) },
  { id: "s3", name: "Three-day nester", animal: "bird", tone: "sky", ...streak(3) },
  { id: "s7", name: "Week-long waddle", animal: "penguin", tone: "lilac", ...streak(7) },
  { id: "s14", name: "Fortnight fox", animal: "fox", tone: "rose", ...streak(14) },
  { id: "s30", name: "Marvel of a month", animal: "elephant", tone: "lilac", ...streak(30) },
  { id: "s60", name: "Steady turtle", animal: "turtle", tone: "leaf", ...streak(60) },
  { id: "s100", name: "Hundred-day whale", animal: "whale", tone: "sky", ...streak(100) },
  { id: "perfect", name: "Six out of six", animal: "bee", tone: "sun", hint: "Answer all six in one round.", met: (s) => done(s).some((r) => r.score === 6) },
  { id: "r25", name: "Busy bump", animal: "frog", tone: "leaf", hint: "Finish 25 quizzes.", met: (s) => done(s).length >= 25 },
  { id: "r100", name: "Quiz queen", animal: "owl", tone: "lilac", hint: "Finish 100 quizzes.", met: (s) => done(s).length >= 100 },
  { id: "d50", name: "Fifty leaves", animal: "deer", tone: "rose", hint: "Play on 50 different days.", met: (s) => playedDates(s).length >= 50 },
  { id: "sci", name: "Science, baby", animal: "octopus", tone: "sky", hint: "Keep 25 science cards.", met: (s) => s.facts.saved.length >= 25 },
];

// Records new trophies and returns them. A trophy is never taken away.
export function award(state, today) {
  const fresh = TROPHIES.filter((t) => !state.trophies[t.id] && t.met(state, today));
  for (const t of fresh) state.trophies[t.id] = today;
  return fresh;
}

const TONES = { sun: ["#fff1c2", "#f0b429"], rose: ["#ffe0e6", "#e8728f"], sky: ["#dcefff", "#4f9fd8"], leaf: ["#e1f3da", "#4a8f4f"], lilac: ["#eee4fb", "#9270cf"] };
const INK = "#3a2e2a";

const c = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const e = (x, y, rx, ry, fill, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ""}/>`;
const p = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const eyes = (y = 96, dx = 15) => [100 - dx, 100 + dx].map((x) => c(x, y, 5.5, INK) + c(x + 2, y - 2, 1.8, "#fff")).join("");
const cheeks = (y = 110, dx = 27) => e(100 - dx, y, 7, 4.5, "#f59aa8") + e(100 + dx, y, 7, 4.5, "#f59aa8");
const smile = (y = 112) => p(`M92 ${y}q8 8 16 0`, "none", `stroke="${INK}" stroke-width="3" stroke-linecap="round"`);
const beak = (y = 106) => p(`M92 ${y}h16l-8 10z`, "#f28c28");
const head = (fill, r = 42) => c(100, 102, r, fill);
const ears = (fill, inner, y = 66, dx = 32, r = 17) => [100 - dx, 100 + dx].map((x) => c(x, y, r, fill) + c(x, y, r * 0.55, inner)).join("");
const points = (fill, inner) => p("M62 92L64 48l34 24z", fill) + p("M138 92l-2-44-34 24z", fill) + p("M68 76l2-18 14 11z", inner) + p("M132 76l-2-18-14 11z", inner);

const ART = {
  chick: () => p("M100 62q-6-20 4-26-1 12 10 14", "#ffd54a") + head("#ffd54a") + eyes() + beak() + cheeks(),
  bunny: () => e(80, 56, 11, 32, "#fff", -8) + e(120, 56, 11, 32, "#fff", 8) + e(80, 58, 5, 22, "#f7b6c4", -8) + e(120, 58, 5, 22, "#f7b6c4", 8) + head("#fff") + eyes() + smile() + cheeks(),
  koala: () => ears("#9aa7b4", "#e9dfe4", 78, 40, 22) + head("#b3bfca") + eyes(94, 20) + e(100, 108, 10, 14, INK) + cheeks(114, 30),
  panda: () => ears("#2f2a2a", "#2f2a2a") + head("#fff") + e(83, 96, 11, 14, "#2f2a2a", 30) + e(117, 96, 11, 14, "#2f2a2a", -30) + c(85, 95, 5, "#fff") + c(115, 95, 5, "#fff") + c(86, 96, 3, INK) + c(114, 96, 3, INK) + e(100, 110, 6, 4, INK) + smile(117) + cheeks(116, 30),
  lion: () => Array.from({ length: 14 }, (_, i) => c(100 + 45 * Math.cos(i * Math.PI / 7), 102 + 45 * Math.sin(i * Math.PI / 7), 14, "#c8702a")).join("") + ears("#f2b552", "#c8702a", 72, 28, 11) + head("#f8c664") + eyes() + e(100, 108, 7, 5, INK) + smile(115) + cheeks(),
  bird: () => head("#72c0e8") + e(100, 122, 26, 20, "#eaf7ff") + p("M98 62q2-18 14-20-8 10-2 20", "#72c0e8") + eyes() + beak() + cheeks(),
  penguin: () => head("#33405a") + p("M100 82c-16-18-36-2-30 20 5 22 18 34 30 34s25-12 30-34c6-22-14-38-30-20z", "#fff") + eyes() + beak() + cheeks(112, 23),
  fox: () => points("#ee7b30", "#fff") + head("#ee7b30") + p("M60 106q20 2 40 20 20-18 40-20-8 36-40 38-32-2-40-38z", "#fff") + eyes() + e(100, 118, 7, 5, INK) + smile(126),
  elephant: () => e(58, 100, 26, 32, "#a9b7d6") + e(142, 100, 26, 32, "#a9b7d6") + e(58, 100, 15, 21, "#f3c3cf") + e(142, 100, 15, 21, "#f3c3cf") + head("#bcc8e2", 38) + eyes(92) + p("M100 104q-2 28 10 36 8 4 10-4", "none", 'stroke="#a9b7d6" stroke-width="13" stroke-linecap="round"') + cheeks(108, 24),
  turtle: () => e(100, 126, 54, 28, "#4f9a55") + p("M70 120l14 14M130 120l-14 14M100 134v18", "none", 'stroke="#2f6d36" stroke-width="4"') + c(100, 92, 36, "#a5d88a") + eyes(88) + smile(102) + cheeks(100, 24),
  whale: () => p("M142 108q24-2 26-30 10 10 20 2-6 22-24 24-6 14-20 16z", "#4f8fd0") + e(94, 112, 54, 40, "#69a9e6") + e(94, 130, 40, 20, "#e3f2ff") + p("M86 66q-14-22-22-8M90 66q8-24 20-10", "none", 'stroke="#69a9e6" stroke-width="5" stroke-linecap="round"') + eyes(104, 22) + smile(116) + cheeks(116, 36),
  bee: () => e(64, 84, 22, 30, "#dff1ff", -35) + e(136, 84, 22, 30, "#dff1ff", 35) + head("#ffd23f") + p("M64 122q36 14 72 0M72 136q28 10 56 0", "none", `stroke="${INK}" stroke-width="8" stroke-linecap="round"`) + p("M86 63q-8-22-18-18M114 63q8-22 18-18", "none", `stroke="${INK}" stroke-width="3"`) + c(68, 45, 5, INK) + c(132, 45, 5, INK) + eyes(92) + smile(106) + cheeks(104),
  frog: () => c(76, 70, 19, "#78c257") + c(124, 70, 19, "#78c257") + e(100, 108, 50, 40, "#78c257") + [76, 124].map((x) => c(x, 69, 11, "#fff") + c(x, 70, 6, INK)).join("") + p("M76 112q24 22 48 0", "none", `stroke="${INK}" stroke-width="4" stroke-linecap="round"`) + cheeks(112, 36),
  owl: () => points("#8d6ac4", "#c9b2ee") + head("#a585d8", 44) + c(82, 96, 17, "#fff") + c(118, 96, 17, "#fff") + c(82, 96, 8, INK) + c(118, 96, 8, INK) + c(85, 93, 2.5, "#fff") + c(121, 93, 2.5, "#fff") + beak(110) + e(100, 132, 20, 10, "#e7dbfa"),
  deer: () => p("M78 70q-18-12-16-34M68 52l-14-6M122 70q18-12 16-34M132 52l14-6", "none", 'stroke="#8a5a34" stroke-width="6" stroke-linecap="round"') + e(58, 88, 18, 9, "#c98b55", 25) + e(142, 88, 18, 9, "#c98b55", -25) + head("#dca06a") + e(100, 122, 22, 17, "#f8e6cf") + eyes() + e(100, 114, 7, 5, INK) + smile(122) + cheeks(),
  octopus: () => [58, 78, 100, 122, 142].map((x, i) => p(`M${x} 118q${i < 2 ? -12 : 12} 22 2 34`, "none", 'stroke="#ef8a80" stroke-width="13" stroke-linecap="round"')).join("") + c(100, 94, 46, "#f59f94") + eyes(94) + smile(110) + cheeks(108),
};

// A complete SVG string. Only fixed strings from this file go into it.
export function trophySvg(trophy, locked = false) {
  const [soft, strong] = locked ? ["#e7e7e2", "#b9bcb4"] : TONES[trophy.tone];
  const art = ART[trophy.animal]();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="600" height="600">`
    + p("M68 150l-16 46 22-9 13 17 13-44zM132 150l16 46-22-9-13 17-13-44z", strong)
    + c(100, 100, 92, strong) + c(100, 100, 80, "#fff") + c(100, 100, 73, soft)
    + (locked ? `<g opacity=".22" style="filter:grayscale(1)">${art}</g>` + p("M86 100h28v24H86z", "#6d726a") + p("M91 100v-7a9 9 0 0118 0v7", "none", 'stroke="#6d726a" stroke-width="5"') : art)
    + `</svg>`;
}

export const svgUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
