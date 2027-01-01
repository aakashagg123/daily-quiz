// Makes a sleep sound away from the screen, so the app stays smooth while it works.
import { render, fadeOut, wav, LOOP_SECONDS } from "./sounds.js";

onmessage = ({ data: { id, fadeSeconds } }) => {
  const parts = render(id, LOOP_SECONDS);
  const loop = wav(parts), fade = wav(fadeOut(parts, fadeSeconds));
  postMessage({ loop, fade }, [loop, fade]);
};
