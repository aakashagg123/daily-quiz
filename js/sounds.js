// Sleep sounds, made from arithmetic on the device. No recordings, no downloads.
// render() is pure, so it can be tested without a browser.

export const RATE = 44100;
export const LOOP_SECONDS = 90;
const FADE_SECONDS = 4;   // the tail is folded into the head, so the loop has no seam

export const SOUNDS = [
  { id: "rain", name: "Monsoon rain", note: "Steady rain with soft drops", icon: "🌧️" },
  { id: "ocean", name: "Slow ocean", note: "Long waves that come and go", icon: "🌊" },
  { id: "hush", name: "Deep hush", note: "Warm, low noise that hides other sounds", icon: "🤎" },
  { id: "night", name: "Summer night", note: "Crickets and a light breeze", icon: "🌙" },
  { id: "stream", name: "Hill stream", note: "Running water and small bubbles", icon: "💧" },
  { id: "heart", name: "Calm heartbeat", note: "A slow, soft beat. Best with a speaker or headphones", icon: "💗" },
  { id: "chimes", name: "Moon chimes", note: "Gentle bells, far apart", icon: "🔔" },
];

function randomFrom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One-pole low-pass. Its cutoff can change on every sample.
const lowpass = (rate) => {
  let y = 0;
  return (x, hz) => (y += (1 - Math.exp((-2 * Math.PI * hz) / rate)) * (x - y));
};

function pink(r) {
  let b0 = 0, b1 = 0, b2 = 0;
  return () => {
    const w = r() * 2 - 1;
    b0 = 0.99765 * b0 + w * 0.099046;
    b1 = 0.963 * b1 + w * 0.2965164;
    b2 = 0.57 * b2 + w * 1.0526913;
    return (b0 + b1 + b2 + w * 0.1848) * 0.2;
  };
}

function brown(r) {
  let y = 0;
  return () => (y = (y + 0.02 * (r() * 2 - 1)) / 1.02) * 3.5;
}

// Add one short sound into both channels at a stereo position (0 left, 1 right).
function place(out, start, length, pan, sample) {
  const [left, right] = out;
  const gl = Math.cos((pan * Math.PI) / 2), gr = Math.sin((pan * Math.PI) / 2);
  for (let i = 0; i < length && start + i < left.length; i++) {
    const v = sample(i);
    left[start + i] += v * gl;
    right[start + i] += v * gr;
  }
}

// Call fn at random times, on average every `gap` seconds.
function scatter(r, n, rate, gap, fn) {
  for (let t = r() * gap; t * rate < n; t += gap * (0.4 + r() * 1.2)) fn(Math.floor(t * rate));
}

const VOICES = {
  rain(out, r, rate) {
    for (const ch of out) {
      const noise = pink(r), soft = lowpass(rate), low = lowpass(rate);
      for (let i = 0; i < ch.length; i++) {
        const x = soft(noise(), 5200);
        ch[i] = (x - low(x, 250)) * (1 + 0.12 * Math.sin(i / (rate * 3.7)));
      }
    }
    scatter(r, out[0].length, rate, 0.012, (at) => {
      const hz = 900 + r() * 3200, amp = 0.02 + r() ** 3 * 0.16, tau = rate * (0.002 + r() * 0.006);
      place(out, at, tau * 6, r(), (i) => amp * Math.exp(-i / tau) * Math.sin((2 * Math.PI * hz * i) / rate));
    });
  },
  ocean(out, r, rate) {
    const n = out[0].length, swell = new Float32Array(n);
    let at = 0;
    while (at < n) {                       // each wave rises slowly, breaks, then drains away
      const len = Math.floor(rate * (9 + r() * 5)), size = 0.6 + r() * 0.4;
      for (let i = 0; i < len && at + i < n; i++) {
        const p = i / len;
        swell[at + i] = size * (p < 0.42 ? Math.sin((p / 0.42) * (Math.PI / 2)) ** 2 : Math.cos(((p - 0.42) / 0.58) * (Math.PI / 2)) ** 2);
      }
      at += len;
    }
    for (const ch of out) {
      const a = brown(r), b = pink(r), soft = lowpass(rate);
      for (let i = 0; i < n; i++) ch[i] = soft(a() * 0.7 + b() * swell[i], 350 + 3200 * swell[i] ** 2) * (0.18 + swell[i]);
    }
  },
  hush(out, r, rate) {
    for (const ch of out) {
      const noise = brown(r), soft = lowpass(rate);
      for (let i = 0; i < ch.length; i++) ch[i] = soft(noise(), 900);
    }
  },
  night(out, r, rate) {
    for (const ch of out) {
      const noise = brown(r), soft = lowpass(rate);
      for (let i = 0; i < ch.length; i++) ch[i] = soft(noise(), 500) * (0.09 + 0.05 * Math.sin(i / (rate * 2.9)));
    }
    for (let c = 0; c < 5; c++) {
      const hz = 3900 + r() * 900, pan = 0.08 + r() * 0.84, amp = 0.012 + r() * 0.025, gap = 0.7 + r() * 0.9;
      const pulses = 3 + Math.floor(r() * 2), len = Math.floor(rate * 0.018), step = Math.floor(rate * 0.032);
      scatter(r, out[0].length, rate, gap, (at) => {
        for (let k = 0; k < pulses; k++) {
          place(out, at + k * step, len, pan, (i) => amp * Math.sin((Math.PI * i) / len) ** 2 * Math.sin((2 * Math.PI * hz * i) / rate));
        }
      });
    }
  },
  stream(out, r, rate) {
    for (const ch of out) {
      const noise = pink(r), top = lowpass(rate), bottom = lowpass(rate), wobble = lowpass(rate);
      for (let i = 0; i < ch.length; i++) {
        const x = top(noise(), 2600);
        ch[i] = (x - bottom(x, 400)) * (0.5 + Math.abs(wobble(r() * 2 - 1, 6)) * 5);
      }
    }
    scatter(r, out[0].length, rate, 0.045, (at) => {
      const hz = 350 + r() * 900, amp = 0.015 + r() ** 2 * 0.05, len = Math.floor(rate * (0.02 + r() * 0.04));
      let phase = 0;
      place(out, at, len, r(), (i) => {
        phase += (2 * Math.PI * hz * (1 + (0.6 * i) / len)) / rate;   // the pitch rises, as a bubble does
        return amp * Math.sin((Math.PI * i) / len) * Math.sin(phase);
      });
    });
  },
  heart(out, r, rate) {
    for (const ch of out) {
      const noise = brown(r), soft = lowpass(rate);
      for (let i = 0; i < ch.length; i++) ch[i] = soft(noise(), 300) * 0.12;
    }
    const thump = (at, hz, amp) => place(out, at, Math.floor(rate * 0.25), 0.5, (i) => {
      const t = i / rate, env = Math.min(1, t / 0.012) * Math.exp(-t / 0.06);
      return amp * env * (Math.sin(2 * Math.PI * hz * t) + 0.35 * Math.sin(4 * Math.PI * hz * t));
    });
    for (let t = 0.2; t * rate < out[0].length; t += 1) {     // 60 beats a minute
      thump(Math.floor(t * rate), 62, 0.5);
      thump(Math.floor((t + 0.3) * rate), 78, 0.32);
    }
  },
  chimes(out, r, rate) {
    for (const ch of out) {
      const noise = brown(r), soft = lowpass(rate);
      for (let i = 0; i < ch.length; i++) ch[i] = soft(noise(), 400) * 0.035;
    }
    const scale = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];   // pentatonic: no clashing notes
    scatter(r, out[0].length, rate, 2.8, (at) => {
      const hz = scale[Math.floor(r() * scale.length)], amp = 0.05 + r() * 0.05;
      place(out, at, rate * 7, 0.15 + r() * 0.7, (i) => {
        const t = i / rate, env = Math.min(1, t / 0.02) * Math.exp(-t / 1.6);
        return amp * env * (Math.sin(2 * Math.PI * hz * t) + 0.25 * Math.exp(-t / 0.5) * Math.sin(2 * Math.PI * hz * 2.76 * t));
      });
    });
  },
};

const LOUDNESS = { rain: 0.09, ocean: 0.09, hush: 0.1, night: 0.035, stream: 0.08, heart: 0.07, chimes: 0.05 };

export function render(id, seconds = LOOP_SECONDS, rate = RATE) {
  const n = Math.floor(seconds * rate), fade = Math.floor(Math.min(FADE_SECONDS, seconds / 4) * rate);
  const raw = [new Float32Array(n + fade), new Float32Array(n + fade)];
  VOICES[id](raw, randomFrom([...id].reduce((h, c) => h * 31 + c.charCodeAt(0), 7)), rate);
  const out = raw.map((ch) => {
    const loop = ch.slice(0, n);
    for (let i = 0; i < fade; i++) {
      const a = (i / fade) * (Math.PI / 2);
      loop[i] = ch[i] * Math.sin(a) + ch[n + i] * Math.cos(a);
    }
    return loop;
  });
  // Same loudness for every sound, without ever clipping.
  let sum = 0, peak = 0;
  for (const ch of out) for (const v of ch) { sum += v * v; peak = Math.max(peak, Math.abs(v)); }
  const gain = Math.min(LOUDNESS[id] / Math.sqrt(sum / (2 * n)), 0.89 / peak);
  for (const ch of out) for (let i = 0; i < n; i++) ch[i] *= gain;
  return out;
}

// A copy of the start of the loop that fades to silence, for the end of the sleep timer.
export const fadeOut = ([l, r], seconds, rate = RATE) => [l, r].map((ch) => {
  const n = Math.min(ch.length, Math.floor(seconds * rate));
  return Float32Array.from({ length: n }, (_, i) => ch[i] * (1 - i / n) ** 2);
});

// 16-bit stereo WAV with a little dither, so quiet fades stay smooth.
export function wav([left, right], rate = RATE) {
  const n = left.length, view = new DataView(new ArrayBuffer(44 + n * 4));
  const text = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF"); view.setUint32(4, 36 + n * 4, true); text(8, "WAVEfmt ");
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 2, true);
  view.setUint32(24, rate, true); view.setUint32(28, rate * 4, true); view.setUint16(32, 4, true); view.setUint16(34, 16, true);
  text(36, "data"); view.setUint32(40, n * 4, true);
  const r = randomFrom(1);
  for (let i = 0, at = 44; i < n; i++) {
    for (const v of [left[i], right[i]]) {
      view.setInt16(at, Math.max(-32768, Math.min(32767, Math.round(v * 32767 + r() - r()))), true);
      at += 2;
    }
  }
  return view.buffer;
}
