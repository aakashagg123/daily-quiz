// Plays one sleep sound through an <audio> element, which can go on with the screen locked.
import { render, fadeOut, wav, SOUNDS, LOOP_SECONDS } from "./sounds.js";

const FADE = 30;
const audio = new Audio();
audio.loop = true;
const urls = {};
let playing = null, minutes = 30, endsAt = null, fading = false, listener = () => {};

const url = (parts) => URL.createObjectURL(new Blob([wav(parts)], { type: "audio/wav" }));

function build(id) {
  if (!urls.id || urls.id !== id) {
    if (urls.loop) { URL.revokeObjectURL(urls.loop); URL.revokeObjectURL(urls.fade); }
    const parts = render(id, LOOP_SECONDS);
    Object.assign(urls, { id, loop: url(parts), fade: url(fadeOut(parts, FADE)) });
  }
  return urls;
}

export const status = () => ({ playing, minutes, left: endsAt ? Math.max(0, Math.ceil((endsAt - Date.now()) / 60000)) : null });
export const onChange = (fn) => { listener = fn; };

export function stop() {
  audio.pause();
  playing = null; endsAt = null; fading = false;
  listener();
}

export function setTimer(value) {
  minutes = value;
  endsAt = playing && value ? Date.now() + value * 60000 : null;
  if (fading && playing) start(playing);
  listener();
}

export async function start(id) {
  // iPhone allows sound only straight after a tap. Unlock the element before the slow work.
  audio.loop = true;
  audio.src = url([new Float32Array(441), new Float32Array(441)]);
  audio.play().catch(() => {});
  playing = id; fading = false;
  listener("preparing");
  await new Promise((done) => setTimeout(done, 60));
  if (playing !== id) return;
  audio.src = build(id).loop;
  if (navigator.audioSession) navigator.audioSession.type = "playback";
  await audio.play();
  endsAt = minutes ? Date.now() + minutes * 60000 : null;
  if ("mediaSession" in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: SOUNDS.find((s) => s.id === id).name, artist: "Little Leaves" });
    navigator.mediaSession.setActionHandler("pause", stop);
    navigator.mediaSession.setActionHandler("play", () => audio.play());
  }
  listener();
}

// timeupdate keeps firing while audio plays, even when timers are slowed in the background.
audio.addEventListener("timeupdate", () => {
  if (!playing || !endsAt || fading || Date.now() < endsAt - FADE * 1000) return;
  fading = true;
  audio.loop = false;
  audio.src = urls.fade;
  audio.play().catch(stop);
});
audio.addEventListener("ended", () => fading && stop());
