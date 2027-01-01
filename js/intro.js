// The opening scene: a baby panda and a tiny dragon walk up to her, then run past into the app.
// The characters are our own, painted in the brush-and-wash tradition. No data goes into this markup.
const SEEN = "little-leaves-intro";

// Brush and ink, painted with arithmetic. No filters, so it stays smooth while it moves.
const INK = "#191716";
const LEAF = "#4a8f4f";

let seed = 7;
const wobble = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
const f = (n) => n.toFixed(1);

// A smooth closed shape through points.
function shape(pts, fill, extra = "") {
  const mid = (a, b) => `${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
  const d = pts.map((p, i) => `Q${f(p[0])} ${f(p[1])} ${mid(p, pts[(i + 1) % pts.length])}`).join("");
  return `<path d="M${mid(pts[pts.length - 1], pts[0])}${d}Z" fill="${fill}" ${extra}/>`;
}

// A dab of ink or wash: an oval with an uneven edge.
function blob(cx, cy, rx, ry, fill = INK, turn = 0, rough = 0.09, extra = "") {
  const a0 = (turn * Math.PI) / 180;
  return shape(Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2, k = 1 + wobble() * rough;
    const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
    return [cx + x * Math.cos(a0) - y * Math.sin(a0), cy + x * Math.sin(a0) + y * Math.cos(a0)];
  }), fill, extra);
}

// A brush stroke through points: thin where the brush lands and lifts, heavy in the middle.
function brush(pts, width, fill = INK, extra = "") {
  const at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const line = [];
  for (let s = 0; s < pts.length - 1; s++) {
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      line.push([0, 1].map((d) => 0.5 * (2 * at(s)[d] + (at(s + 1)[d] - at(s - 1)[d]) * t
        + (2 * at(s - 1)[d] - 5 * at(s)[d] + 4 * at(s + 1)[d] - at(s + 2)[d]) * t * t
        + (3 * at(s)[d] - at(s - 1)[d] - 3 * at(s + 1)[d] + at(s + 2)[d]) * t * t * t)));
    }
  }
  line.push(at(pts.length - 1));
  const sides = [[], []];
  line.forEach((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const w = (width / 2) * (0.25 + 0.75 * Math.sin(Math.PI * (0.06 + 0.86 * (i / (line.length - 1))))) * (1 + wobble() * 0.35);
    const nx = (-(b[1] - a[1]) / len) * w, ny = ((b[0] - a[0]) / len) * w;
    sides[0].push([p[0] + nx, p[1] + ny]);
    sides[1].unshift([p[0] - nx, p[1] - ny]);
  });
  return `<path d="M${sides.flat().map((p) => `${f(p[0])} ${f(p[1])}`).join("L")}Z" fill="${fill}" ${extra}/>`;
}

// A circle drawn in one sweep, left a little open, as ink painters do.
const sweep = (cx, cy, rx, ry, from, to, width) => brush(Array.from({ length: 9 }, (_, i) => {
  const a = ((from + ((to - from) * i) / 8) * Math.PI) / 180;
  return [cx + Math.cos(a) * rx * (1 + wobble() * 0.04), cy + Math.sin(a) * ry * (1 + wobble() * 0.04)];
}), width);

const eye = (x, y) => blob(x, y, 5.5, 6, INK) + `<circle cx="${x + 2}" cy="${y - 2}" r="2" fill="#fff"/>`;
const smile = (x, y) => brush([[x - 9, y - 1], [x, y + 6], [x + 9, y - 1]], 4);
const leaf = (x, y, turn) => `<g transform="rotate(${turn} ${x} ${y})">${shape([[x, y], [x + 10, y - 11], [x + 28, y - 8], [x + 36, y], [x + 24, y + 7], [x + 9, y + 7]], LEAF)}${brush([[x - 6, y + 2], [x + 12, y - 1], [x + 28, y - 2]], 2)}</g>`;

// Our own panda cub, with a new leaf on its head.
const panda = () => `<svg viewBox="0 0 160 200" aria-hidden="true">
  <g class="foot foot--a">${blob(55, 181, 22, 15, INK, -8)}</g><g class="foot foot--b">${blob(105, 181, 22, 15, INK, 8)}</g>
  ${blob(80, 146, 45, 40, "#fff")}${blob(100, 152, 20, 28, "#8d8883", 10, 0.2, 'opacity=".22"')}
  ${blob(80, 124, 48, 17, INK, 0, 0.14)}
  ${sweep(80, 146, 45, 40, 5, 175, 6)}
  <g class="arm arm--a">${blob(37, 145, 14, 30, INK, 26, 0.13)}</g><g class="arm arm--b">${blob(123, 145, 14, 30, INK, -26, 0.13)}</g>
  ${blob(34, 32, 20, 19, INK, -20, 0.18)}${blob(126, 32, 20, 19, INK, 20, 0.18)}
  ${blob(80, 73, 60, 54, "#fff", 0, 0.04)}${blob(108, 84, 26, 34, "#8d8883", 25, 0.2, 'opacity=".16"')}
  ${sweep(80, 73, 60, 54, -60, 245, 6)}
  ${blob(54, 74, 15, 21, INK, 34, 0.15)}${blob(106, 74, 15, 21, INK, -34, 0.15)}
  ${eye(57, 72)}${eye(103, 72)}<circle cx="57" cy="72" r="6.5" fill="none" stroke="#fff" stroke-width="1.5"/><circle cx="103" cy="72" r="6.5" fill="none" stroke="#fff" stroke-width="1.5"/>
  ${blob(80, 92, 9, 6, INK)}${smile(80, 104)}${leaf(80, 19, -34)}
</svg>`;

// Our own dragon hatchling, still wearing a piece of its shell.
const dragon = () => `<svg viewBox="0 0 160 200" aria-hidden="true">
  <g class="wing wing--a">${shape([[55, 118], [22, 82], [6, 104], [12, 134], [26, 122], [36, 138], [46, 128], [60, 140]], "#55504c")}${brush([[56, 118], [24, 84], [7, 108], [12, 134]], 7)}</g>
  <g class="wing wing--b">${shape([[105, 118], [138, 82], [154, 104], [148, 134], [134, 122], [124, 138], [114, 128], [100, 140]], "#55504c")}${brush([[104, 118], [136, 84], [153, 108], [148, 134]], 7)}</g>
  ${brush([[104, 170], [132, 183], [150, 170], [144, 152], [154, 142]], 15)}
  <g class="foot foot--a">${blob(60, 183, 18, 11, INK, -6)}</g><g class="foot foot--b">${blob(100, 183, 18, 11, INK, 6)}</g>
  ${blob(80, 146, 38, 40, "#9d9893", 0, 0.08)}${blob(80, 154, 22, 27, "#fff", 0, 0.1)}
  ${sweep(80, 146, 39, 41, -20, 200, 6)}
  ${[142, 154, 166].map((y) => brush([[66, y], [80, y + 4], [94, y]], 2.5)).join("")}
  <g class="arm arm--a">${brush([[52, 126], [40, 142], [46, 156]], 16)}</g><g class="arm arm--b">${brush([[108, 126], [120, 142], [114, 156]], 16)}</g>
  ${blob(80, 74, 52, 47, "#b9b4ae", 0, 0.05)}${blob(80, 97, 34, 22, "#fff", 0, 0.06)}
  ${sweep(80, 74, 52, 47, -50, 240, 6)}
  ${brush([[42, 44], [28, 26], [26, 8]], 12)}${brush([[118, 44], [132, 26], [134, 8]], 12)}
  ${shape([[50, 34], [56, 18], [72, 8], [92, 8], [106, 19], [112, 36], [100, 28], [91, 40], [80, 28], [70, 40], [61, 29]], "#fff")}${brush([[50, 34], [56, 17], [80, 6], [104, 17], [112, 36]], 4)}${brush([[50, 34], [61, 30], [70, 40], [80, 29], [91, 40], [100, 29], [112, 36]], 2.5)}
  ${eye(59, 69)}${eye(101, 69)}${blob(72, 91, 3, 3.5)}${blob(88, 91, 3, 3.5)}${smile(80, 104)}
  ${brush([[50, 96], [34, 100], [24, 112]], 3)}${brush([[110, 96], [126, 100], [136, 112]], 3)}
</svg>`;

// Still scenery: misty hills, bamboo and a wet stroke of ground.
const hill = (x, y, w, h, o) => shape([[x - w, y], [x - w * 0.5, y - h * 0.55], [x - w * 0.15, y - h], [x + w * 0.2, y - h * 0.92], [x + w * 0.55, y - h * 0.45], [x + w, y], [x, y + 20]], "url(#mist)", `opacity="${o}"`);

function cane(x, y, height, lean) {
  const at = (t) => [x + lean * t * t, y - height * t];
  let out = "";
  for (let i = 0; i < 4; i++) out += brush([at(i / 4 + 0.008), at(i / 4 + 0.12), at((i + 1) / 4 - 0.008)], 7 - i);
  for (const t of [0.45, 0.72, 0.98]) {
    const [px, py] = at(t);
    for (const [dx, dy] of [[34, 12], [-30, 16], [20, -22]]) out += brush([[px, py], [px + dx * 0.5, py + dy * 0.35], [px + dx * (1 + wobble() * 0.4), py + dy]], 8);
  }
  return out;
}

const scenery = () => `<svg class="intro__scene" viewBox="0 0 390 844" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f6a66"/><stop offset="1" stop-color="#6f6a66" stop-opacity="0"/></linearGradient></defs>
  ${hill(70, 520, 105, 290, 0.3)}${hill(330, 500, 120, 320, 0.26)}${hill(205, 500, 90, 190, 0.17)}
  ${brush([[10, 655], [110, 640], [220, 652], [385, 634]], 20, "#55504c", 'opacity=".28"')}
  ${brush([[30, 668], [150, 660], [290, 668]], 6, INK, 'opacity=".55"')}
  ${cane(26, 690, 250, 22)}${cane(52, 680, 160, -14)}${cane(366, 672, 270, -26)}${cane(342, 690, 150, 16)}
  ${blob(44, 678, 46, 20, "#8d8883", -6, 0.25, 'opacity=".5"')}${sweep(44, 678, 46, 20, 180, 360, 5)}
  ${blob(352, 674, 40, 24, "#8d8883", 8, 0.25, 'opacity=".5"')}${sweep(352, 674, 40, 24, 170, 350, 5)}
</svg>`;

// Resolves when the scene ends or she taps it. Shows once each time the app is opened.
export function playIntro() {
  try {
    if (sessionStorage.getItem(SEEN) || matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
    sessionStorage.setItem(SEEN, "1");
  } catch { /* storage blocked: still show the scene */ }
  const scene = document.createElement("button");
  scene.type = "button";
  scene.className = "intro";
  scene.setAttribute("aria-label", "Skip the opening scene");
  seed = 7;   // the same painting every time
  scene.innerHTML = `${scenery()}<span class="intro__title">Little Leaves<small>Small steps. Warm hearts. Let’s begin.</small></span>
    <span class="intro__pal intro__pal--left"><span class="intro__hop">${panda()}</span></span>
    <span class="intro__pal intro__pal--right"><span class="intro__hop">${dragon()}</span></span>
    <span class="intro__skip">Tap to skip</span>`;
  document.body.append(scene);
  return new Promise((resolve) => {
    const end = () => { clearTimeout(timer); scene.remove(); resolve(); };
    const timer = setTimeout(end, 3900);
    scene.addEventListener("click", end);
  });
}
