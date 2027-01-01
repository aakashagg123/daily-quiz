// The opening scene: a baby panda and a tiny dragon walk up to her, then run past into the app.
// The art is original and fixed; no data goes into this markup.
const SEEN = "little-leaves-intro";

const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#241c1a"/><circle cx="${x + 2}" cy="${y - 2}" r="2.2" fill="#fff"/>`;
const blush = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="5" fill="#f59aa8"/>`;
const smile = (x, y) => `<path d="M${x - 8} ${y}q8 9 16 0" fill="none" stroke="#241c1a" stroke-width="3" stroke-linecap="round"/>`;

const PANDA = `<svg viewBox="0 0 160 200" aria-hidden="true">
  <g class="foot foot--a"><ellipse cx="58" cy="184" rx="20" ry="13" fill="#2f2a2a"/></g>
  <g class="foot foot--b"><ellipse cx="102" cy="184" rx="20" ry="13" fill="#2f2a2a"/></g>
  <ellipse cx="80" cy="145" rx="46" ry="42" fill="#fff" stroke="#d9d4cd" stroke-width="2"/>
  <g class="arm arm--a"><ellipse cx="36" cy="140" rx="13" ry="27" fill="#2f2a2a" transform="rotate(24 36 140)"/></g>
  <g class="arm arm--b"><ellipse cx="124" cy="140" rx="13" ry="27" fill="#2f2a2a" transform="rotate(-24 124 140)"/></g>
  <circle cx="34" cy="34" r="22" fill="#2f2a2a"/><circle cx="126" cy="34" r="22" fill="#2f2a2a"/>
  <ellipse cx="80" cy="74" rx="62" ry="56" fill="#fff" stroke="#d9d4cd" stroke-width="2"/>
  <ellipse cx="55" cy="74" rx="15" ry="20" fill="#2f2a2a" transform="rotate(32 55 74)"/>
  <ellipse cx="105" cy="74" rx="15" ry="20" fill="#2f2a2a" transform="rotate(-32 105 74)"/>
  ${eye(58, 72)}${eye(102, 72)}<ellipse cx="80" cy="92" rx="8" ry="6" fill="#2f2a2a"/>${smile(80, 101)}${blush(38, 98)}${blush(122, 98)}
</svg>`;

const DRAGON = `<svg viewBox="0 0 160 200" aria-hidden="true">
  <g class="wing wing--a"><path d="M52 118C16 74 4 92 8 128c12-8 20-4 22 8 8-10 16-8 22 2z" fill="#c9b2ee"/></g>
  <g class="wing wing--b"><path d="M108 118c36-44 48-26 44 10-12-8-20-4-22 8-8-10-16-8-22 2z" fill="#c9b2ee"/></g>
  <path d="M112 168q36 10 36-18l10 8-6-22-16 14 8 3q-4 14-30 2z" fill="#5fbfa8"/>
  <g class="foot foot--a"><ellipse cx="60" cy="184" rx="18" ry="12" fill="#4aa791"/></g>
  <g class="foot foot--b"><ellipse cx="100" cy="184" rx="18" ry="12" fill="#4aa791"/></g>
  <ellipse cx="80" cy="145" rx="40" ry="42" fill="#6fcfb6"/><ellipse cx="80" cy="154" rx="24" ry="28" fill="#fdf0cd"/>
  <g class="arm arm--a"><ellipse cx="44" cy="138" rx="10" ry="20" fill="#5fbfa8" transform="rotate(34 44 138)"/></g>
  <g class="arm arm--b"><ellipse cx="116" cy="138" rx="10" ry="20" fill="#5fbfa8" transform="rotate(-34 116 138)"/></g>
  <path d="M48 34L36 4l30 20zM112 34l12-30-30 20z" fill="#f0b429"/>
  <path d="M68 24l6-14 6 12 6-12 6 14z" fill="#f28c28"/>
  <ellipse cx="80" cy="70" rx="54" ry="50" fill="#6fcfb6"/><ellipse cx="80" cy="96" rx="34" ry="22" fill="#8fdcc7"/>
  ${eye(58, 66)}${eye(102, 66)}<circle cx="70" cy="90" r="3" fill="#2f6d5f"/><circle cx="90" cy="90" r="3" fill="#2f6d5f"/>${smile(80, 101)}${blush(40, 88)}${blush(120, 88)}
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
  scene.innerHTML = `<span class="intro__title">Little Leaves</span>
    <span class="intro__pal intro__pal--left"><span class="intro__hop">${PANDA}</span></span>
    <span class="intro__pal intro__pal--right"><span class="intro__hop">${DRAGON}</span></span>
    <span class="intro__skip">Tap to skip</span>`;
  document.body.append(scene);
  return new Promise((resolve) => {
    const end = () => { clearTimeout(timer); scene.remove(); resolve(); };
    const timer = setTimeout(end, 3900);
    scene.addEventListener("click", end);
  });
}
