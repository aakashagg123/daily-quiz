import { test } from "node:test";
import assert from "node:assert/strict";
import { render, wav, fadeOut, SOUNDS } from "../js/sounds.js";

test("every sound is stereo, audible, unclipped and loops without a jump", () => {
  for (const { id } of SOUNDS) {
    const out = render(id, 12);
    assert.equal(out.length, 2);
    for (const ch of out) {
      let peak = 0, sum = 0, step = 0;
      for (let i = 0; i < ch.length; i++) {
        peak = Math.max(peak, Math.abs(ch[i]));
        sum += ch[i] ** 2;
        if (i) step = Math.max(step, Math.abs(ch[i] - ch[i - 1]));
      }
      assert.ok(Number.isFinite(sum) && peak <= 0.9, `${id} peak ${peak}`);
      assert.ok(Math.sqrt(sum / ch.length) > 0.01, `${id} is too quiet`);
      assert.ok(Math.abs(ch[0] - ch[ch.length - 1]) <= step, `${id} jumps at the seam`);
    }
  }
});

test("the WAV file has the right size and the fade ends in silence", () => {
  const out = render("rain", 2);
  assert.equal(wav(out).byteLength, 44 + out[0].length * 4);
  const [left] = fadeOut(out, 1);
  assert.ok(Math.abs(left[left.length - 1]) < 1e-4);
});
