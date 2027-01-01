// Plays one sleep sound through an <audio> element, which can go on with the screen locked.
import { wav, SOUNDS } from "./sounds.js";

const FADE = 30;
const audio = new Audio();
const toUrl = (buffer) => URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
const silence = toUrl(wav([new Float32Array(441), new Float32Array(441)]));
let made = null;   // the one sound kept ready: { id, files: Promise<{ loop, fade }> }
let playing = null, minutes = 30, endsAt = null, fading = null, turn = 0, listener = () => {};

function render(id) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("sound-worker.js", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }) => { worker.terminate(); resolve({ loop: toUrl(data.loop), fade: toUrl(data.fade) }); };
    worker.onerror = (event) => { event.preventDefault(); worker.terminate(); reject(new Error("The sound was not made.")); };
    worker.postMessage({ id, fadeSeconds: FADE });
  });
}

function prepare(id) {
  if (made?.id !== id) {
    made?.files.then(({ loop, fade }) => { URL.revokeObjectURL(loop); URL.revokeObjectURL(fade); }, () => {});
    const entry = (made = { id, files: render(id) });
    entry.files.catch(() => { if (made === entry) made = null; });
  }
  return made.files;
}

export const status = () => ({ playing, minutes, left: endsAt ? Math.max(0, Math.ceil((endsAt - Date.now()) / 60000)) : null });
export const onChange = (fn) => { listener = fn; };

export function stop() {
  turn += 1;
  audio.pause();
  playing = null; endsAt = null; fading = null;
  listener();
}

export function setTimer(value) {
  minutes = value;
  endsAt = playing && value ? Date.now() + value * 60000 : null;
  if (fading) start(playing).catch(stop);
  listener();
}

// A newer tap always wins: an older start gives up quietly at its next step.
export async function start(id) {
  const mine = ++turn;
  playing = id; endsAt = null; fading = null;
  // iPhone allows sound only straight after a tap. Unlock the element before the slow work.
  audio.loop = true;
  audio.src = silence;
  audio.play().catch(() => {});
  listener();
  const files = await prepare(id);
  if (mine !== turn) return;
  audio.src = files.loop;
  if (navigator.audioSession) navigator.audioSession.type = "playback";
  try {
    await audio.play();
  } catch (error) {
    if (mine !== turn) return;
    throw error;
  }
  if (mine !== turn) return;
  endsAt = minutes ? Date.now() + minutes * 60000 : null;
  if ("mediaSession" in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: SOUNDS.find((s) => s.id === id).name, artist: "Little Leaves" });
    navigator.mediaSession.setActionHandler("pause", stop);
  }
  listener();
}

// timeupdate keeps firing while audio plays, even when timers are slowed in the background.
audio.addEventListener("timeupdate", async () => {
  if (!playing || !endsAt || fading || Date.now() < endsAt - FADE * 1000) return;
  const mine = turn;
  fading = true;
  const { fade } = await made.files;
  if (mine !== turn) return;
  audio.loop = false;
  audio.src = fade;
  audio.play().catch(stop);
});
audio.addEventListener("ended", () => { if (fading) stop(); });
