// claysound.js: sound for a clay film, made from nothing: no samples, no downloads, no licences to ask for.
//
//   return { update, sound: { music: 'playful', ambient: 'birds', hush: [[3.1, 3.9]], at: [[0.4, 'step'], [3.2, 'splash', { gain: 1.2 }], [4, 'laugh', { pitch: 1.3 }]] } };
//
// soundtrack(sound, seconds) gives two Float32Arrays (left, right). render.mjs puts them in the MP4.
export const RATE = 44100;
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), hz = (m) => 440 * 2 ** ((m - 69) / 12);
const rng = (seed) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const make = (s, f) => { const n = Math.max(1, Math.round(s * RATE)), b = new Float32Array(n); for (let i = 0; i < n; i++) b[i] = f(i / RATE, i); return b; };
const fade = (t, s, a = 0.004, r = 0.02) => Math.min(1, t / a, Math.max(0, (s - t) / r));
// A filter that can move as it goes: f and q may be functions of the time.
const filter = (b, type, f, q = 0.8) => {
  let lo = 0, band = 0; const o = new Float32Array(b.length), F = typeof f === 'function' ? f : () => f, res = 1 / q;
  for (let i = 0; i < b.length; i++) {
    const g = Math.tan(Math.PI * clamp(F(i / RATE), 20, 16000) / RATE), h = 1 / (1 + g * (g + res)), v1 = h * (band + g * (b[i] - lo)), v2 = lo + g * v1;
    band = 2 * v1 - band; lo = 2 * v2 - lo; o[i] = type === 'low' ? v2 : type === 'band' ? v1 * res : b[i] - res * v1 - v2;
  }
  return o;
};
const add = (...bs) => { const o = new Float32Array(Math.max(...bs.map((b) => b.length))); for (const b of bs) for (let i = 0; i < b.length; i++) o[i] += b[i]; return o; };
const times = (b, f) => b.map((x, i) => x * (typeof f === 'function' ? f(i / RATE) : f));
const later = (b, s) => { const o = new Float32Array(b.length + Math.round(s * RATE)); o.set(b, Math.round(s * RATE)); return o; };
const noise = (s, r) => make(s, () => r() * 2 - 1);
// A tone whose pitch is a function of the time, with the strengths of its overtones.
const tone = (s, f, harm = [1], env = () => 1) => { const ph = harm.map(() => 0); return make(s, (t) => { const q = f(t); let y = 0; for (let k = 0; k < harm.length; k++) { ph[k] += (TAU * q * (k + 1)) / RATE; y += harm[k] * Math.sin(ph[k]); } return y * env(t); }); };

// ---- instruments ---------------------------------------------------------------------------------------------------
// A plucked string (Karplus and Strong): a burst of noise that goes round and round and softens.
const pluck = (m, s, r, { soft = 0.5, ring = 0.996 } = {}) => {
  const f = hz(m), n = RATE / f + 0.5, size = Math.ceil(n) + 2, d = new Float32Array(size), o = new Float32Array(Math.round(s * RATE)); let prev = 0, p = 0;
  for (let i = 0; i < size; i++) { const w = r() * 2 - 1; prev += (w - prev) * (1 - soft * 0.8); d[i] = prev; } { const mean = d.reduce((a, x) => a + x, 0) / size; for (let i = 0; i < size; i++) d[i] -= mean; }
  const whole = Math.floor(n), part = n - whole;
  for (let i = 0; i < o.length; i++) { const at = (k) => d[(p - k + size * 4) % size], x = at(whole) * (1 - part) + at(whole + 1) * part, y = at(whole - 1 < 1 ? 1 : whole - 1) * (1 - part) + at(whole) * part; o[i] = x; d[p] = ring * 0.5 * (x + y); p = (p + 1) % size; }
  return times(o, (t) => 1.5 * fade(t, s, 0.001, 0.08));
};
const bar = (m, s, parts) => make(s, (t) => parts.reduce((y, [k, a, d]) => y + a * Math.sin(TAU * hz(m) * k * t) * Math.exp(-t * d), 0) * fade(t, s, 0.002, 0.05));
const marimba = (m, s) => bar(m, Math.max(s, 0.6), [[1, 0.8, 6], [3.93, 0.22, 16], [9.5, 0.06, 40]]);
const musicbox = (m, s) => bar(m + 12, Math.max(s, 1.4), [[1, 0.5, 2.6], [2.01, 0.12, 4], [5.4, 0.1, 9], [8.9, 0.04, 18]]);
const pad = (m, s) => filter(tone(s + 0.5, (t) => hz(m) * (1 + 0.003 * Math.sin(t * 29)), [0.5, 0.25, 0.14, 0.08, 0.04], (t) => Math.min(1, t / 0.35) * clamp((s + 0.5 - t) / 0.5, 0, 1)), 'low', 1400);
const tuba = (m, s) => filter(tone(s, () => hz(m), [0.7, 0.4, 0.25, 0.1], (t) => Math.min(1, t / 0.02) * Math.exp(-t * 3.2) * fade(t, s, 0.005, 0.05)), 'low', 700);
const shaker = (s, r) => times(filter(noise(s, r), 'high', 5500), (t) => 0.5 * Math.exp(-t * 55) * Math.min(1, t / 0.006));
const clarinet = (m, s) => filter(tone(s, (t) => hz(m) * (1 + 0.005 * Math.sin(t * 32) * clamp(t * 3 - 0.5, 0, 1)), [0.6, 0.03, 0.3, 0.03, 0.13, 0.02, 0.06], (t) => fade(t, s, 0.03, 0.07)), 'low', 2600);

// ---- voices: clay people do not speak words ------------------------------------------------------------------------
const VOWELS = { a: [800, 1250, 2700], e: [480, 1900, 2600], i: [310, 2200, 3000], o: [480, 850, 2500], u: [340, 720, 2300], m: [260, 900, 2100] };
const voice = (s, f0, vowel, env, { breath = 0.05, seed = 1 } = {}) => {
  const r = rng(seed), V = typeof vowel === 'function' ? vowel : () => VOWELS[vowel]; let ph = 0, drift = 0;
  const src = make(s, (t) => { drift += (r() - 0.5) * 0.002; drift *= 0.9995; ph = (ph + (f0(t) * (1 + drift + 0.012 * Math.sin(t * 34))) / RATE) % 1; return (ph < 0.62 ? 0.5 - 0.5 * Math.cos((ph / 0.62) * Math.PI) : Math.max(0, 1 - (ph - 0.62) / 0.16)) - 0.45 + breath * (r() * 2 - 1); });
  const o = [0, 1, 2].map((k) => times(filter(src, 'band', (t) => V(t)[k] * (f0(0) > 260 ? 1.18 : 1), k ? 9 : 6), [1.3, 0.8, 0.35][k]));
  return times(add(...o, times(filter(src, 'low', 400), 0.35)), (t) => env(t) * fade(t, s, 0.01, 0.04));
};
const between = (a, b, k) => VOWELS[a].map((x, i) => x + (VOWELS[b][i] - x) * clamp(k, 0, 1));

// ---- effects: every one is (seconds or null, random numbers, seed) => samples, at about the same loudness ----------
const bell = (f, s, d = 5) => make(s, (t) => (Math.sin(TAU * f * t) + 0.5 * Math.sin(TAU * f * 2.76 * t) * Math.exp(-t * 6) + 0.25 * Math.sin(TAU * f * 5.4 * t) * Math.exp(-t * 12)) * Math.exp(-t * d) * 0.5 * fade(t, s));
const burst = (s, f, q, d, r, type = 'band') => times(filter(noise(s, r), type, f, q), (t) => Math.exp(-t * d) * fade(t, s, 0.002));
export const SOUNDS = {
  step: (s, r) => add(times(burst(0.14, 900 + 500 * r(), 1, 45, r), 0.9), tone(0.12, (t) => 130 - 500 * t, [0.7], (t) => Math.exp(-t * 40))),
  pop: () => tone(0.14, (t) => 320 + 5200 * t, [0.9, 0.15], (t) => Math.exp(-t * 32) * fade(t, 0.14)),
  plop: () => tone(0.22, (t) => 260 + 900 * t * t * 18, [0.9, 0.1], (t) => Math.exp(-t * 15) * fade(t, 0.22)),
  boing: (s) => { s ??= 0.9; return tone(s, (t) => 170 * (1 + 0.55 * t) * (1 + 0.22 * Math.exp(-t * 2) * Math.sin(TAU * (11 - 3 * t) * t)), [0.6, 0.35, 0.3, 0.12], (t) => Math.exp(-t * 3.6) * fade(t, s)); },
  whoosh: (s, r) => { s ??= 0.45; return times(filter(noise(s, r), 'band', (t) => 400 + 2400 * Math.sin((Math.PI * t) / s) ** 2, 1.4), (t) => 1.6 * Math.sin((Math.PI * t) / s) ** 2); },
  thud: (s, r) => add(tone(0.4, (t) => 50 + 90 * Math.exp(-t * 26), [1, 0.3], (t) => Math.exp(-t * 11) * fade(t, 0.4)), times(burst(0.15, 500, 0.8, 32, r, 'low'), 1.2)),
  bump: (s, r) => add(tone(0.25, (t) => 90 + 120 * Math.exp(-t * 30), [0.9, 0.2], (t) => Math.exp(-t * 16) * fade(t, 0.25)), times(burst(0.08, 1200, 1, 60, r), 0.5)),
  splash: (s, r) => add(times(filter(noise(1.3, r), 'band', (t) => 700 + 2600 * Math.exp(-t * 3.5), 0.7), (t) => 1.5 * Math.min(1, t / 0.02) * Math.exp(-t * 4.2) * fade(t, 1.3)), ...Array.from({ length: 9 }, (_, i) => later(times(tone(0.09, (t) => 500 + 900 * r() * 0 + 380 * (i % 4) + 3800 * t, [0.3], (t) => Math.exp(-t * 35) * fade(t, 0.09)), 0.8), 0.25 + 0.75 * r()))),
  squeak: (s) => { s ??= 0.22; return tone(s, (t) => 1250 + 500 * Math.sin((Math.PI * t) / s) + 60 * Math.sin(t * 190), [0.4, 0.25, 0.1], (t) => Math.sin((Math.PI * t) / s) ** 0.6); },
  polish: (s, r) => { s ??= 0.6; return add(times(filter(noise(s, r), 'band', (t) => 2300 + 900 * Math.sin(t * TAU * 5), 2), (t) => 0.9 * Math.abs(Math.sin(t * Math.PI * 5)) * fade(t, s)), times(SOUNDS.squeak(0.1, r), 0.25)); },
  click: (s, r) => add(burst(0.05, 2600, 2, 130, r), tone(0.04, () => 900, [0.4], (t) => Math.exp(-t * 120))),
  tap: (s, r) => add(times(burst(0.06, 1500, 2, 90, r), 0.7), tone(0.08, () => 420, [0.6, 0.2], (t) => Math.exp(-t * 55) * fade(t, 0.08))),
  knock: (s, r) => add(...[0, 0.19, 0.38].map((d) => later(add(tone(0.12, () => 210, [0.8, 0.4, 0.2], (t) => Math.exp(-t * 38) * fade(t, 0.12)), times(burst(0.05, 1100, 1, 90, r), 0.6)), d))),
  ding: () => bell(1320, 1.4, 3.5),
  bike: (s, r) => add(...[0, 0.11, 0.22, 0.33].map((d) => later(times(bell(2100, 0.5, 9), 0.6), d))),
  sparkle: (s, r) => add(...Array.from({ length: 9 }, (_, i) => later(times(bell([2093, 2637, 3136, 4186, 3520][i % 5] * (1 + 0.01 * r()), 0.7, 7), 0.5 - 0.03 * i), i * 0.055 + 0.02 * r()))),
  magic: (s, r) => add(...Array.from({ length: 14 }, (_, i) => later(times(bell(hz(72 + [0, 2, 4, 7, 9][i % 5] + 12 * Math.floor(i / 5)), 0.8, 6), 0.4), i * 0.045))),
  creak: (s, r) => { s ??= 0.7; let ph = 0; return times(filter(make(s, (t) => { ph += (38 + 46 * Math.sin((Math.PI * t) / s) + 10 * r()) / RATE; if (ph > 1) { ph -= 1; return 7; } return 0; }), 'band', (t) => 800 + 700 * t / s, 7), (t) => 1.6 * fade(t, s, 0.05, 0.1)); },
  crash: (s, r) => add(times(burst(1, 1800, 0.5, 6, r), 1.2), ...Array.from({ length: 10 }, () => later(times(r() > 0.5 ? SOUNDS.bump(0, r) : SOUNDS.tap(0, r), 0.7), 0.55 * r()))),
  clatter: (s, r) => add(...Array.from({ length: 9 }, (_, i) => later(times(bell(700 + 1500 * r(), 0.25, 22), 0.9 - 0.07 * i), 0.5 * (i / 9) ** 1.3))),
  rustle: (s, r) => { s ??= 0.4; return times(filter(noise(s, r), 'high', 3200), (t) => 0.7 * fade(t, s, 0.03, 0.1) * (0.35 + 0.65 * Math.abs(Math.sin(t * 46) * Math.sin(t * 17)))); },
  flap: (s, r) => { s ??= 0.22; return add(times(filter(noise(s, r), 'band', (t) => 900 - 2200 * t, 0.9), (t) => 1.5 * Math.sin((Math.PI * t) / s) ** 1.5), tone(s, () => 75, [0.4], (t) => Math.sin((Math.PI * t) / s))); },
  rise: (s) => { s ??= 0.6; return tone(s, (t) => 420 * 2 ** ((1.6 * t) / s) * (1 + 0.012 * Math.sin(t * 42)), [0.55, 0.06], (t) => fade(t, s, 0.03, 0.06)); },
  fall: (s) => { s ??= 0.8; return tone(s, (t) => 1300 * 2 ** ((-1.9 * t) / s) * (1 + 0.012 * Math.sin(t * 42)), [0.55, 0.06], (t) => fade(t, s, 0.03, 0.06)); },
  skid: (s, r) => { s ??= 0.5; return add(tone(s, (t) => 820 + 90 * Math.sin(t * 60) - 200 * t, [0.2, 0.16, 0.12, 0.08], (t) => fade(t, s, 0.03, 0.1)), times(filter(noise(s, r), 'band', 1900, 2), (t) => 0.5 * fade(t, s, 0.03, 0.1))); },
  roll: (s, r) => { s ??= 1; return times(filter(noise(s, r), 'low', 420, 1), (t) => 2.4 * fade(t, s, 0.08, 0.15) * (0.55 + 0.45 * Math.abs(Math.sin(t * 31)))); },
  slam: (s, r) => add(SOUNDS.thud(0, r), times(burst(0.3, 800, 0.6, 18, r, 'low'), 1.5)),
  sizzle: (s, r) => { s ??= 1.5; return times(filter(make(s, () => (r() > 0.985 ? (r() * 2 - 1) * 2.4 : (r() * 2 - 1) * 0.25)), 'high', 3000), (t) => fade(t, s, 0.1, 0.3)); },
  // voices. pitch 1 is a grown-up; 1.5 a child; 0.75 a big old man; 2 a mouse
  laugh: (s, r, k) => { s ??= 1.3; const n = Math.max(3, Math.round(s / 0.17)); return add(...Array.from({ length: n }, (_, i) => later(voice(0.15, (t) => (255 - (i * 75) / n + 15 * r()) * (1.08 - 0.9 * t), (t) => between('a', 'e', t * 2), (t) => 1.1 * Math.exp(-t * 9) * Math.min(1, t / 0.02) * (1 - (0.45 * i) / n), { breath: 0.35, seed: k + i }), i * 0.17))); },
  giggle: (s, r, k) => { s ??= 0.8; const n = Math.max(3, Math.round(s / 0.115)); return add(...Array.from({ length: n }, (_, i) => later(voice(0.1, () => 330 + 50 * Math.sin(i * 1.9), 'i', (t) => 0.9 * Math.exp(-t * 16) * Math.min(1, t / 0.015), { breath: 0.3, seed: k + i }), i * 0.115))); },
  ah: (s, r, k) => { s ??= 0.5; return voice(s, (t) => 215 - 45 * t / s, 'a', (t) => Math.min(1, t / 0.05), { seed: k }); },
  oh: (s, r, k) => { s ??= 0.45; return voice(s, (t) => 190 + 90 * Math.sin((2.2 * t) / s), 'o', (t) => Math.min(1, t / 0.05), { seed: k }); },
  hm: (s, r, k) => { s ??= 0.5; return voice(s, (t) => 150 + 45 * (t / s) ** 2, 'm', () => 1.3, { seed: k }); },
  huh: (s, r, k) => voice(0.3, (t) => 165 + 420 * t * t * 3, (t) => between('u', 'a', t * 6), () => 1, { breath: 0.2, seed: k }),
  wow: (s, r, k) => { s ??= 0.8; return voice(s, (t) => 180 + 130 * Math.sin((Math.PI * t) / s), (t) => between('u', 'a', 1.6 * Math.sin((Math.PI * t) / s)), () => 1, { seed: k }); },
  yay: (s, r, k) => { s ??= 0.8; return voice(s, (t) => 250 + 110 * Math.min(1, t / 0.15) - 30 * t, (t) => between('a', 'i', (t / s) * 1.5 - 0.2), () => 1, { seed: k }); },
  gasp: (s, r) => times(filter(noise(0.4, r), 'band', (t) => 900 + 2600 * t, 2.2), (t) => 1.5 * Math.min(1, t / 0.18) * fade(t, 0.4, 0.01, 0.07)),
  sigh: (s, r, k) => { s ??= 0.9; return add(times(voice(s, (t) => 200 - 80 * t / s, (t) => between('a', 'u', t / s), (t) => 0.5 * (1 - t / s), { breath: 0.5, seed: k }), 1), times(filter(noise(s, r), 'band', 1100, 1), (t) => 0.5 * Math.sin((Math.PI * t) / s))); },
  ouch: (s, r, k) => voice(0.5, (t) => 300 + 90 * Math.exp(-t * 9) - 160 * t, (t) => between('a', 'u', t * 3), (t) => 1.1 * Math.exp(-t * 2.5), { seed: k }),
  scream: (s, r, k) => { s ??= 1; return voice(s, (t) => 420 + 60 * Math.sin(t * 46) - 120 * (t / s), 'a', () => 1, { breath: 0.15, seed: k }); },
  cry: (s, r, k) => { s ??= 1.2; return voice(s, (t) => 300 - 70 * ((t * 2.2) % 1) + 10 * Math.sin(t * 40), 'a', (t) => 0.25 + 0.75 * Math.abs(Math.sin(t * 2.2 * Math.PI)), { breath: 0.15, seed: k }); },
  sneeze: (s, r, k) => add(voice(0.45, (t) => 200 + 260 * t, 'a', (t) => 0.7 * Math.min(1, t / 0.2), { breath: 0.4, seed: k }), later(add(times(filter(noise(0.35, r), 'high', 2200), (t) => 1.3 * Math.exp(-t * 11)), voice(0.25, (t) => 300 - 500 * t, 'u', (t) => Math.exp(-t * 9), { seed: k })), 0.5)),
  snore: (s, r) => { s ??= 1.8; return times(filter(make(s, (t) => ((t * (t < s / 2 ? 34 : 0)) % 1 < 0.3 ? 1 : -0.3) + 0.5 * (r() * 2 - 1)), 'band', (t) => (t < s / 2 ? 420 : 1500), 1.4), (t) => 1.1 * Math.abs(Math.sin((TAU * t) / s)) * (t < s / 2 ? 1 : 0.35)); },
  talk: (s, r, k) => { s ??= 1; const n = Math.max(1, Math.round(s / 0.15)), v = 'aeiou'; return add(...Array.from({ length: n }, (_, i) => { const a = v[Math.floor(r() * 5)], b = v[Math.floor(r() * 5)], p = 165 + 70 * r() - (30 * i) / n; return later(voice(0.14, (t) => p * (1 + 0.5 * t), (t) => between(a, b, t * 7), (t) => Math.sin(Math.PI * clamp(t / 0.14, 0, 1)) ** 0.5, { breath: 0.1, seed: k + i }), i * 0.15); })); },
  meow: (s, r, k) => { s ??= 0.7; return voice(s, (t) => 420 + 260 * Math.sin((Math.PI * t) / s) - 60 * t, (t) => between('i', 'a', 1.5 * Math.sin((Math.PI * t) / s)), (t) => Math.sin((Math.PI * t) / s) ** 0.5, { seed: k }); },
  bark: (s, r, k) => voice(0.2, (t) => 320 - 700 * t, (t) => between('o', 'a', t * 14), (t) => 1.5 * Math.exp(-t * 11), { breath: 0.5, seed: k }),
  honk: () => filter(tone(0.34, (t) => 330 + 60 * Math.sin((Math.PI * t) / 0.34), [0.4, 0.5, 0.5, 0.4, 0.35, 0.25, 0.15], (t) => fade(t, 0.34, 0.02, 0.06)), 'band', 1100, 1.2),
  quack: () => filter(tone(0.2, (t) => 240 - 260 * t, [0.4, 0.5, 0.5, 0.45, 0.4, 0.3, 0.2, 0.15], (t) => fade(t, 0.2, 0.01, 0.05)), 'band', 1400, 1.6),
  chirp: (s, r) => add(...[0, 0.13, 0.24].map((d) => later(tone(0.08, (t) => 3200 + 1400 * Math.sin(t * 40) + 500 * r() * 0, [0.35], (t) => Math.sin((Math.PI * t) / 0.08)), d))),
};
const swell = (b, rate, r) => { const p = r() * TAU; return times(b, (t) => 0.6 + 0.4 * Math.sin(t * rate + p)); };
export const AMBIENT = {
  birds: (s, r) => { const o = [times(filter(noise(s, r), 'low', 500), 0.12)]; for (let t = 0.3 * r(); t < s - 0.4; t += 0.7 + 1.5 * r()) { const f = 2600 + 1600 * r(), n = 2 + Math.floor(r() * 4), g = 0.1 + 0.16 * r(); for (let i = 0; i < n; i++) o.push(later(tone(0.07, (u) => f + 700 * Math.sin(u * 45 + i), [g], (u) => Math.sin((Math.PI * u) / 0.07)), t + i * 0.1)); } return add(...o).subarray(0, Math.round(s * RATE)); },
  sea: (s, r) => times(filter(swell(noise(s, r), 1.5, r), 'low', (t) => 700 + 350 * Math.sin(t * 1.5)), 0.55),
  wind: (s, r) => times(filter(noise(s, r), 'band', (t) => 380 + 170 * Math.sin(t * 1.1) + 70 * Math.sin(t * 2.9), 3), 0.9),
  rain: (s, r) => add(times(filter(noise(s, r), 'high', 2600), 0.16), filter(make(s, () => (r() > 0.9985 ? (r() * 2 - 1) * 5 : 0)), 'band', 2200, 2)),
  night: (s, r) => add(times(filter(noise(s, r), 'low', 300), 0.1), make(s, (t) => 0.09 * Math.sin(TAU * 4300 * t) * Math.max(0, Math.sin(t * TAU * 21)) * (Math.sin(t * TAU * 0.9) > 0.1 ? 1 : 0))),
  room: (s, r) => times(filter(noise(s, r), 'low', 260), 0.18),
  city: (s, r) => times(filter(swell(noise(s, r), 0.9, r), 'low', 330), 0.7),
  machine: (s, r) => add(times(filter(noise(s, r), 'low', 240), (t) => 0.5 + 0.4 * Math.sin(t * TAU * 1.9)), tone(s, () => 98, [0.07, 0.05, 0.03])),
};

// ---- music ---------------------------------------------------------------------------------------------------------
// bpm, beats in a bar (4), root, scale, chords (steps of the scale), what plays the tune, how much of it there is.
export const MUSIC = {
  playful: { bpm: 132, root: 60, scale: [0, 2, 4, 5, 7, 9, 11], chords: [0, 3, 4, 0, 5, 3, 4, 0], lead: marimba, comp: 'uke', bass: true, shake: true, busy: 0.72 },
  tender: { bpm: 84, root: 65, scale: [0, 2, 4, 5, 7, 9, 11], chords: [0, 5, 3, 4, 0, 5, 3, 0], lead: musicbox, comp: 'pad', bass: false, shake: false, busy: 0.5 },
  sneaky: { bpm: 112, root: 57, scale: [0, 2, 3, 5, 7, 8, 11], chords: [0, 0, 3, 4, 0, 0, 4, 0], lead: clarinet, comp: 'pizz', bass: true, shake: false, busy: 0.55, short: true },
  sad: { bpm: 72, root: 62, scale: [0, 2, 3, 5, 7, 8, 10], chords: [0, 5, 3, 4, 0, 5, 3, 0], lead: musicbox, comp: 'pad', bass: false, shake: false, busy: 0.4 },
  triumph: { bpm: 126, root: 60, scale: [0, 2, 4, 5, 7, 9, 11], chords: [0, 4, 5, 3, 0, 4, 3, 0], lead: clarinet, comp: 'uke', bass: true, shake: true, busy: 0.8 },
  lazy: { bpm: 92, root: 67, scale: [0, 2, 4, 5, 7, 9, 10], chords: [0, 3, 0, 4, 0, 3, 4, 0], lead: clarinet, comp: 'uke', bass: true, shake: false, busy: 0.45 },
  waltz: { bpm: 156, beats: 3, root: 62, scale: [0, 2, 4, 5, 7, 9, 11], chords: [0, 1, 4, 0, 3, 0, 4, 0], lead: musicbox, comp: 'pizz', bass: true, shake: false, busy: 0.7 },
};
function tune(name, seconds, seed) {
  const M = MUSIC[name], r = rng(seed * 31 + 7), notes = []; if (!M) throw new Error(`sound: no music called "${name}". There is ${Object.keys(MUSIC).join(', ')}`);
  const beats = M.beats ?? 4, strong = beats === 3 ? 6 : 4;      // strong: a waltz leans on one, the others on one and three (in half beats)
  const bars = Math.max(2, Math.round((seconds - 0.4) / (beats * 60 / M.bpm))), beat = Math.max(0.3, (seconds - Math.min(1, seconds * 0.15)) / ((bars - 1) * beats + 0.5)), note = (k) => M.root + M.scale[((k % 7) + 7) % 7] + 12 * Math.floor(k / 7);
  const put = (at, b, g, pan) => notes.push({ at: Math.max(0, at + 0.012 * (r() - 0.5)), b: times(b, g), pan });      // nobody plays exactly on the beat
  // One bar of rhythm and shape, said again over each chord with the odd change: that is what makes it a tune.
  const motif = () => { const m = []; let step = [0, 2, 4][Math.floor(r() * 3)]; for (let e = 0; e < beats * 2; e++) { if (e === 0 || r() < M.busy * (e % 2 ? 0.55 : 1)) { m.push([e, step]); step = clamp(step + [-2, -1, 1, 1, 2][Math.floor(r() * 5)], -1, 8); } } return m; };
  const A = motif(), B = motif();
  for (let b = 0; b < bars; b++) {
    const t0 = b * beat * beats, last = b === bars - 1, c = last ? 0 : bars < 5 ? M.chords[bars - b === 2 ? 2 : b % 2 ? 1 : 0] : M.chords[b % 8], triad = [c, c + 2, c + 4];
    if (last) { triad.concat(c + 7).forEach((k, i) => put(t0 + i * 0.03, M.comp === 'pad' ? pad(note(k), 0.9) : pluck(note(k), 1.4, r), M.comp === 'pad' ? 0.09 : 0.34, (i - 1.5) * 0.2)); put(t0, M.lead(note(7), 0.7), 0.5, 0.1); if (M.bass) put(t0, tuba(note(0) - 24, 0.7), 0.7, 0); break; }
    if (M.comp === 'pad') triad.forEach((k, i) => put(t0, pad(note(k) - 12, beat * beats), 0.085, (i - 1) * 0.4));
    else for (const q of beats === 3 ? [1, 2] : M.comp === 'uke' ? [1, 2.5, 3] : [1, 3]) triad.forEach((k, i) => put(t0 + q * beat + i * 0.014, pluck(note(k), M.comp === 'uke' ? 0.45 : 0.18, r, { soft: 0.6, ring: 0.99 }), 0.24, -0.35));
    if (M.bass) { put(t0, tuba(note(c) - 24, beat * 0.9), 0.7, 0); if (beats > 3) put(t0 + 2 * beat, tuba(note(c + (b % 2 ? 2 : 4)) - 24 - (c > 2 ? 12 : 0) + 0, beat * 0.9), 0.5, 0); }
    if (M.shake) for (let e = 0; e < beats * 2; e++) put(t0 + e * beat / 2, shaker(0.1, r), e % 2 ? 0.22 : 0.1, 0.4);
    const m = b % 4 === 2 ? B : A; m.forEach(([e, k], i) => { const next = m[i + 1]?.[0] ?? beats * 2; let step = k + c; if (e % strong === 0 && !triad.some((q) => (q - step) % 7 === 0)) step -= 1; const g = M.short ? 0.18 : Math.min(1.2, (next - e) * beat / 2); put(t0 + e * beat / 2, M.lead(note(step), g), (e % strong ? 0.36 : 0.46) * (M.lead === clarinet ? 0.6 : 1), 0.15); });
  }
  return notes;
}

// ---- the mix -------------------------------------------------------------------------------------------------------
export function soundtrack(sound = {}, seconds, { every = 0 } = {}) {
  let { music = null, ambient = null, at = [], hush = [], musicGain = 1, ambientGain = 1, seed = 1, ...odd } = Array.isArray(sound) ? { at: sound } : sound;
  const bad = Object.keys(odd)[0]; if (bad) throw new Error(`sound: no option called "${bad}". There is music, ambient, at, hush, musicGain, ambientGain, seed`);
  if (every > 0 && every < seconds) { const laps = Array.from({ length: Math.ceil(seconds / every) }, (_, i) => i * every); at = laps.flatMap((d) => at.map(([t, ...e]) => [t + d, ...e])); hush = laps.flatMap((d) => hush.map(([a, b]) => [a + d, b + d])); }      // the picture goes round again, and so do its sounds
  const n = Math.round(seconds * RATE), bus = () => [new Float32Array(n), new Float32Array(n)], M = bus(), X = bus();
  const mix = ([L, R], b, t, g, pan = 0) => { const s = Math.round(t * RATE), a = (clamp(pan, -1, 1) + 1) * (Math.PI / 4), l = Math.cos(a) * g, q = Math.sin(a) * g; for (let i = Math.max(0, -s); i < b.length && s + i < n; i++) { L[s + i] += b[i] * l; R[s + i] += b[i] * q; } };
  if (music) for (const { at: t, b, pan } of tune(music, seconds, seed)) mix(M, b, t, 1, pan);
  // The music makes room: it stops for a hush, and dips under anything loud.
  const duck = new Float32Array(n).fill(1);
  at.forEach((e, i) => {
    const [t, name, o = {}] = e, { gain = 1, pitch = 1, pan = 0, length = null, ...no } = o, f = SOUNDS[name];
    if (!f) throw new Error(`sound: no sound called "${name}". There is ${Object.keys(SOUNDS).join(', ')}`); if (Object.keys(no)[0]) throw new Error(`sound: "${name}" has no option "${Object.keys(no)[0]}". There is gain, pitch, pan, length`);
    let b = f(length == null ? null : length * pitch, rng(seed * 97 + i * 13 + 5), seed * 50 + i * 20); let peak = 0; for (const x of b) peak = Math.max(peak, Math.abs(x)); b = times(b, 0.62 / (peak || 1));
    const p = pitch * (0.975 + 0.05 * rng(i + 3)()), out = new Float32Array(Math.floor(b.length / p)); for (let j = 0; j < out.length; j++) { const k = j * p, q = Math.floor(k); out[j] = b[q] + ((b[q + 1] ?? 0) - b[q]) * (k - q); }      // no two footsteps are the same
    mix(X, out, t, gain, pan); const s = Math.round(t * RATE); if (gain > 0.6 && name !== 'step') for (let j = Math.max(0, s - 1500); j < Math.min(n, s + out.length); j++) duck[j] = Math.min(duck[j], 0.55);
  });
  for (const [a, b] of hush) for (let j = Math.max(0, Math.round(a * RATE)); j < Math.min(n, b * RATE); j++) duck[j] = 0;
  let d = duck[0] ?? 1; for (let j = 0; j < n; j++) { d += (duck[j] - d) * (duck[j] < d ? 0.0015 : 0.00012); M[0][j] *= d * 0.62 * musicGain; M[1][j] *= d * 0.62 * musicGain; }
  const out = bus(), wet = bus(); for (let c = 0; c < 2; c++) for (let j = 0; j < n; j++) { out[c][j] = M[c][j] + X[c][j]; wet[c][j] = M[c][j] * 0.5 + X[c][j] * 0.35; }
  // A small room: eight echoes that feed back, a little different in each ear.
  for (let c = 0; c < 2; c++) for (const ms of [29.7, 37.1, 41.1, 43.7]) { const len = Math.round(((ms + c * 1.7) / 1000) * RATE), line = new Float32Array(len); let lp = 0, p = 0; for (let j = 0; j < n; j++) { const y = line[p]; lp += (y - lp) * 0.35; line[p] = wet[c][j] + lp * 0.72; p = (p + 1) % len; out[c][j] += y * 0.055; } }
  if (ambient) for (const [i, name] of [ambient].flat().entries()) { const f = AMBIENT[name]; if (!f) throw new Error(`sound: no ambient called "${name}". There is ${Object.keys(AMBIENT).join(', ')}`); mix(out, f(seconds, rng(seed + i)), 0, 0.3 * ambientGain, -0.15); mix(out, f(seconds, rng(seed + 40 + i)), 0, 0.3 * ambientGain, 0.15); }
  for (let c = 0; c < 2; c++) out[c] = filter(out[c], 'high', 55, 0.7);
  let peak = 0; for (const b of out) for (const x of b) peak = Math.max(peak, Math.abs(x));
  const g = peak > 0 ? 1.15 / peak : 0, end = Math.min(0.25, seconds / 8) * RATE; return out.map((b) => b.map((x, j) => Math.tanh(x * g) * Math.min(1, j / 200, (n - j) / end)));
}

// The two sides as a 16-bit WAV file.
export function wav([L, R]) {
  const n = L.length, b = new ArrayBuffer(44 + n * 4), v = new DataView(b), str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, RATE, true); v.setUint32(28, RATE * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) { v.setInt16(44 + i * 4, clamp(L[i], -1, 1) * 32767, true); v.setInt16(46 + i * 4, clamp(R[i], -1, 1) * 32767, true); }
  return new Uint8Array(b);
}

export const INSTRUMENTS = { pluck, marimba, musicbox, clarinet, tuba, pad };
