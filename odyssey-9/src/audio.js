import VO from './voices.js';
import BANK from './sonidos.js';
import { REC } from './media.js';
import { clamp, pick } from './util.js';

// Todo el sonido (salvo las voces) se sintetiza en vivo con WebAudio.
let ac, master, dry, rev, voiceBus, noiseBuf, brownBuf; const voices = {}, recs = {}, snd = {}, want = {}; const loops = {}; let cv, lpf, bedBus, ringT = 0;
export const ready = () => !!ac;
export const now = () => (ac ? ac.currentTime : 0);
let vol = 0.9;
export const setVolume = (v) => { vol = v; if (master) master.gain.value = v; };
export const suspend = (s) => { if (ac) s ? ac.suspend() : ac.resume(); };

export function init() {
  if (ac) { ac.resume(); return; }
  ac = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = 0.002; comp.release.value = 0.22; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.08; comp.connect(lim); lim.connect(ac.destination);
  lpf = ac.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 20000; lpf.Q.value = 0.3; { const d = ac.createDelay(0.1), h = ac.createBiquadFilter(); d.delayTime.value = 0.03; for (const [f, a] of [[0.63, 0.0011], [0.17, 0.0018], [7.3, 0.00005]]) { const o = ac.createOscillator(), q = ac.createGain(); o.frequency.value = f; q.gain.value = a; o.connect(q); q.connect(d.delayTime); o.start(); } h.type = 'highshelf'; h.frequency.value = 6200; h.gain.value = -6; lpf.connect(d); d.connect(h); h.connect(comp); } master = ac.createGain(); master.gain.value = vol; master.connect(lpf); bedBus = ac.createGain(); bedBus.connect(master);
  dry = ac.createGain(); dry.connect(master);
  const sr = ac.sampleRate;
  noiseBuf = ac.createBuffer(1, sr * 3, sr); brownBuf = ac.createBuffer(1, sr * 4, sr);
  { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const b = brownBuf.getChannelData(0); let l = 0; for (let i = 0; i < b.length; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; b[i] = l * 3.5; } const f = 4000; for (let i = 0; i < f; i++) b[i] = b[i] * (i / f) + b[b.length - f + i] * (1 - i / f); }
  cv = ac.createConvolver(); cv.buffer = room('nave'); rev = ac.createGain(); rev.gain.value = 0.55; rev.connect(cv); cv.connect(master);
  voiceBus = ac.createGain(); voiceBus.connect(master);
  for (const [V, to] of [[REC, recs], [VO, voices], [BANK, snd]]) for (const k in V) { const s = atob(V[k]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); ac.decodeAudioData(u.buffer, (b) => { to[k] = b; if (to === snd) got(k); }, () => {}); }
  for (const k in own) dec(own[k]); bed();
}
/** Eco de cada lugar: pasillos de metal, cañón o calles vacías */
const rooms = {}; function room(k) {
  if (rooms[k]) return rooms[k]; const [len, dec, hi, refl] = { nave: [2.4, 2.6, 0.16, [0.011, 0.019, 0.031, 0.043]], canon: [4.2, 1.3, 0.3, [0.17, 0.31, 0.52, 0.83]], ciudad: [3.4, 1.9, 0.24, [0.09, 0.16, 0.27, 0.44]] }[k], sr = ac.sampleRate, ir = ac.createBuffer(2, sr * len, sr);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; l += ((Math.random() * 2 - 1) - l) * (1 - Math.min(0.95, hi + t * 0.25)); d[i] = l * Math.exp(-t * dec) * (i < sr * 0.012 ? 0 : 1) * (k === 'nave' ? 1 : 0.5); } refl.forEach((t, i) => { const at = Math.floor((t + c * 0.0037 * (i + 1)) * sr); for (let j = 0; j < 90; j++) d[at + j] += (Math.random() * 2 - 1) * Math.exp(-j / 22) * 1.5 * 0.72 ** i; }); }
  return (rooms[k] = ir);
}
export function space(k) { if (ac && cv.buffer !== room(k)) cv.buffer = room(k); }
const G = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
const F = (type, f, q, to) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
function pan(pos, wet = 0.6) {
  if (!pos) { const g = G(1, dry); if (wet) g.connect(rev); return g; }
  const p = ac.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 1.6; p.rolloffFactor = 1.25;
  set(p, pos); const g = G(1, p); p.connect(dry); const s = G(wet, rev); p.connect(s); g.p = p; return g;
}
const set = (p, o) => { const y = o.y ?? 1.4; if (p.positionX) { p.positionX.value = o.x; p.positionY.value = y; p.positionZ.value = o.z; } else p.setPosition(o.x, y, o.z); };
export function listener(p, f) {
  if (!ac) return; const l = ac.listener;
  if (l.positionX) { l.positionX.value = p.x; l.positionY.value = p.y; l.positionZ.value = p.z; l.forwardX.value = f.x; l.forwardY.value = f.y; l.forwardZ.value = f.z; l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0; }
  else { l.setPosition(p.x, p.y, p.z); l.setOrientation(f.x, f.y, f.z, 0, 1, 0); }
}
const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
function burst(out, { t = 0, f = 1000, q = 1, type = 'bandpass', a = 0.004, d = 0.1, g = 0.5, f2 }) {
  const T = ac.currentTime + t, s = ac.createBufferSource(); s.buffer = noiseBuf; const e = G(0, out), b = F(type, f, q, e); s.connect(b); env(e, T, a, g, d);
  if (f2) { b.frequency.setValueAtTime(f, T); b.frequency.exponentialRampToValueAtTime(f2, T + a + d); } s.start(T, Math.random() * 2); s.stop(T + a + d + 0.05);
}
function tone(out, { t = 0, f = 440, f2, type = 'sine', a = 0.004, d = 0.3, g = 0.3, det = 0 }) {
  const T = ac.currentTime + t, o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, T); if (f2) o.frequency.exponentialRampToValueAtTime(f2, T + a + d); o.detune.value = det; const e = G(0, out); o.connect(e); env(e, T, a, g, d); o.start(T); o.stop(T + a + d + 0.05);
}
const S = {
  step(o, k = 1) { burst(o, { f: 160, q: 1.2, d: 0.09, g: 0.7 * k }); burst(o, { f: 1900 + Math.random() * 900, q: 5, d: 0.05, g: 0.12 * k }); tone(o, { f: 210 + Math.random() * 60, d: 0.12, g: 0.07 * k, type: 'triangle' }); },
  suit(o) { burst(o, { f: 700 + Math.random() * 500, q: 2, a: 0.05, d: 0.14, g: 0.05 }); },
  duct(o) { for (let i = 0; i < 5; i++) { burst(o, { t: i * 0.13 + Math.random() * 0.05, f: 300 + Math.random() * 200, q: 4, d: 0.12, g: 0.5 }); tone(o, { t: i * 0.13, f: 95 + Math.random() * 30, d: 0.25, g: 0.22, type: 'triangle' }); } },
  creak(o) { const f = 70 + Math.random() * 120; for (let i = 0; i < 14; i++) burst(o, { t: i * 0.07 + Math.random() * 0.04, f: f * (6 + i * 0.25), q: 24, d: 0.1, g: 0.35 }); tone(o, { f, f2: f * 0.7, a: 0.3, d: 1.2, g: 0.13, type: 'sawtooth' }); },
  thud(o) { tone(o, { f: 62, f2: 26, d: 0.7, g: 0.95 }); burst(o, { f: 130, type: 'lowpass', d: 0.35, g: 0.9 }); for (const f of [330, 517, 871]) tone(o, { f, d: 0.6, g: 0.03, type: 'triangle' }); },
  bang(o) { tone(o, { f: 90, f2: 30, d: 0.9, g: 1.1 }); burst(o, { f: 400, f2: 90, type: 'lowpass', d: 0.4, g: 1.2 }); for (const f of [187, 311, 468, 743, 1201]) tone(o, { f: f * (0.98 + Math.random() * 0.04), d: 1.3, g: 0.07, type: 'triangle' }); },
  click(o) { // chasquido húmedo de mandíbulas
    const n = 3 + (Math.random() * 5 | 0); for (let i = 0; i < n; i++) { const t = i * (0.045 + Math.random() * 0.05); burst(o, { t, f: 1500 + Math.random() * 1800, q: 3, d: 0.022, g: 0.8 }); burst(o, { t: t + 0.012, f: 500 + Math.random() * 300, f2: 240, q: 5, d: 0.07, g: 0.55 }); } },
  keys(o) { for (let i = 0; i < 6; i++) { const t = i * 0.05 + Math.random() * 0.04, f = 2600 + Math.random() * 2600; tone(o, { t, f, d: 0.35, g: 0.07 }); tone(o, { t, f: f * 1.51, d: 0.22, g: 0.045 }); burst(o, { t, f: 6000, q: 2, d: 0.02, g: 0.12 }); } },
  shot(o) { burst(o, { f: 5000, f2: 200, type: 'lowpass', a: 0.001, d: 0.45, g: 2.6 }); tone(o, { f: 170, f2: 34, d: 0.4, g: 1.4 }); burst(o, { t: 0.02, f: 900, d: 1.3, g: 0.35, type: 'lowpass' }); tone(o, { t: 0.03, f: 3900, a: 0.02, d: 2.6, g: 0.035 }); },
  dry(o) { burst(o, { f: 2600, q: 5, d: 0.03, g: 0.7 }); tone(o, { f: 900, d: 0.04, g: 0.1, type: 'square' }); },
  beep(o) { tone(o, { f: 1480, d: 0.09, g: 0.22, type: 'square' }); },
  bad(o) { tone(o, { f: 190, d: 0.5, g: 0.28, type: 'square' }); tone(o, { t: 0.12, f: 143, d: 0.6, g: 0.28, type: 'square' }); },
  good(o) { tone(o, { f: 880, d: 0.1, g: 0.16, type: 'square' }); tone(o, { t: 0.12, f: 1175, d: 0.2, g: 0.16, type: 'square' }); },
  crank(o) { for (let i = 0; i < 4; i++) burst(o, { t: i * 0.045, f: 1100 + i * 170, q: 7, d: 0.03, g: 0.6 }); tone(o, { f: 115, f2: 170, d: 0.2, g: 0.14, type: 'sawtooth' }); },
  sw(o) { burst(o, { f: 3200, q: 3, d: 0.018, g: 0.6 }); burst(o, { t: 0.03, f: 1500, q: 3, d: 0.02, g: 0.35 }); },
  door(o) { burst(o, { f: 900, f2: 300, a: 0.08, d: 0.7, g: 0.35 }); tone(o, { f: 70, f2: 120, a: 0.1, d: 0.6, g: 0.25, type: 'sawtooth' }); burst(o, { t: 0.7, f: 200, type: 'lowpass', d: 0.2, g: 0.9 }); },
  locked(o) { tone(o, { f: 220, d: 0.12, g: 0.14, type: 'square' }); tone(o, { t: 0.16, f: 220, d: 0.12, g: 0.14, type: 'square' }); burst(o, { f: 300, d: 0.1, g: 0.5 }); },
  locker(o) { burst(o, { f: 700, q: 3, d: 0.14, g: 0.6 }); for (const f of [240, 410, 655]) tone(o, { f, d: 0.35, g: 0.06, type: 'triangle' }); },
  tape(o) { burst(o, { f: 1800, q: 4, d: 0.03, g: 0.7 }); burst(o, { t: 0.09, f: 900, q: 4, d: 0.05, g: 0.6 }); },
  steam(o) { burst(o, { f: 5200, type: 'highpass', a: 0.1, d: 1.5, g: 0.4 }); },
  powerdown(o) { tone(o, { f: 240, f2: 18, a: 0.02, d: 3.2, g: 0.6, type: 'sawtooth' }); tone(o, { f: 121, f2: 14, a: 0.02, d: 3.6, g: 0.6, type: 'square' }); burst(o, { f: 2000, f2: 60, type: 'lowpass', d: 2.8, g: 0.8 }); },
  sting(o) { for (const f of [92, 97.6, 138, 311, 329, 622, 661, 1396]) tone(o, { f, f2: f * 0.93, a: 0.004, d: 1.5, g: 0.17, type: 'sawtooth' }); burst(o, { f: 3000, f2: 200, d: 0.9, g: 1.2 }); },
  drone(o) { for (const f of [41, 43.5, 58.2]) tone(o, { f, a: 1.4, d: 4, g: 0.35, type: 'sawtooth' }); burst(o, { f: 300, f2: 90, type: 'lowpass', a: 1.5, d: 3, g: 0.4 }); },
  shriek(o) { for (let i = 0; i < 5; i++) tone(o, { t: i * 0.03, f: 700 + i * 231, f2: 240 + i * 90, a: 0.03, d: 0.9, g: 0.14, type: 'sawtooth' }); burst(o, { f: 2400, f2: 700, q: 2, a: 0.02, d: 1, g: 1.1 }); },
  growl(o) { for (const f of [36, 38.7, 55]) tone(o, { f, f2: f * 0.8, a: 0.4, d: 1.9, g: 0.42, type: 'sawtooth' }); for (let i = 0; i < 16; i++) burst(o, { t: i * 0.11, f: 190 + Math.random() * 120, q: 6, d: 0.1, g: 0.6 }); },
  crack(o) { for (let i = 0; i < 9; i++) burst(o, { t: i * 0.05 + Math.random() * 0.04, f: 1700 + Math.random() * 2500, q: 2, d: 0.025, g: 1.1 }); burst(o, { f: 300, type: 'lowpass', d: 0.2, g: 0.9 }); },
  munch(o) { for (let i = 0; i < 10; i++) { const t = i * 0.19; burst(o, { t, f: 500 + Math.random() * 900, q: 2, d: 0.09, g: 1.2 }); burst(o, { t: t + 0.05, f: 2500, q: 2, d: 0.03, g: 0.9 }); } },
  rew(o) { const T = ac.currentTime, x = ac.createOscillator(), e = G(0.12, o); x.type = 'sawtooth'; x.frequency.setValueAtTime(300, T); x.frequency.exponentialRampToValueAtTime(2600, T + 0.8); x.frequency.setValueAtTime(2600, T + 2.4); x.frequency.exponentialRampToValueAtTime(160, T + 2.9); x.connect(e); x.start(T); x.stop(T + 3); burst(o, { f: 4200, q: 0.7, a: 0.3, d: 2.6, g: 0.5 }); for (let i = 0; i < 26; i++) burst(o, { t: i * 0.1, f: 1300, q: 4, d: 0.03, g: 0.35 }); },
  sob(o) { for (let i = 0; i < 4; i++) { tone(o, { t: i * 0.3, f: 330 - i * 14, f2: 270 - i * 14, a: 0.05, d: 0.2, g: 0.13, type: 'triangle' }); burst(o, { t: i * 0.3, f: 1100, q: 3, a: 0.05, d: 0.16, g: 0.16 }); } },
  hb(o, g = 1) { tone(o, { f: 58, f2: 38, d: 0.16, g: 0.8 * g }); tone(o, { t: 0.2, f: 50, f2: 34, d: 0.2, g: 0.6 * g }); },
  clatter(o) { for (let i = 0; i < 16; i++) { const t = Math.random() * 0.7; burst(o, { t, f: 600 + Math.random() * 3000, q: 6, d: 0.07, g: 0.5 }); tone(o, { t, f: 400 + Math.random() * 1500, d: 0.18, g: 0.04, type: 'triangle' }); } },
  boom(o) { tone(o, { f: 74, f2: 21, a: 0.003, d: 2.2, g: 1.5 }); tone(o, { f: 148, f2: 32, a: 0.002, d: 0.7, g: 0.9, type: 'square' }); burst(o, { f: 6000, f2: 120, type: 'lowpass', a: 0.002, d: 0.9, g: 1.9 }); },
  riser(o) { for (const f of [61, 64.7, 91.5]) tone(o, { f, f2: f * 2.1, a: 2.6, d: 0.15, g: 0.16, type: 'sawtooth' }); burst(o, { f: 200, f2: 2600, q: 2, a: 2.6, d: 0.12, g: 0.3 }); },
  smg(o) { burst(o, { f: 4200, f2: 260, type: 'lowpass', a: 0.001, d: 0.11, g: 1.5 }); tone(o, { f: 190, f2: 48, d: 0.1, g: 0.9 }); burst(o, { t: 0.03, f: 2600, q: 4, d: 0.03, g: 0.25 }); },
  mini(o) { burst(o, { f: 5200, f2: 420, type: 'lowpass', a: 0.001, d: 0.065, g: 1.2 }); tone(o, { f: 150, f2: 52, d: 0.06, g: 0.8 }); },
  spin(o) { tone(o, { f: 70, f2: 460, d: 0.4, g: 0.35 }); burst(o, { f: 900, f2: 3200, q: 3, d: 0.4, g: 0.25 }); },
  spinoff(o) { tone(o, { f: 440, f2: 60, d: 0.8, g: 0.25 }); burst(o, { f: 2600, f2: 500, q: 3, d: 0.8, g: 0.18 }); },
  drum(o) { tone(o, { f: 96, f2: 36, d: 0.24, g: 1 }); burst(o, { f: 220, type: 'lowpass', d: 0.1, g: 0.5 }); },
  skitter(o) { for (let i = 0; i < 16; i++) { const t = i * 0.042 + Math.random() * 0.02; burst(o, { t, f: 2300 + Math.random() * 2600, q: 7, d: 0.018, g: 0.9 }); tone(o, { t, f: 900 + Math.random() * 1300, d: 0.05, g: 0.05, type: 'triangle' }); } },
  scrape(o) { burst(o, { f: 1900 + Math.random() * 900, f2: 1100, q: 14, a: 0.12, d: 0.4, g: 0.9 }); tone(o, { f: 760 + Math.random() * 200, f2: 610, a: 0.1, d: 0.4, g: 0.05, type: 'sawtooth' }); burst(o, { f: 170, q: 2, a: 0.05, d: 0.3, g: 0.5 }); },
  moan(o) { for (const [f, d] of [[146, 0], [149, 7], [219, -9]]) tone(o, { f, f2: f * 0.72, a: 0.9, d: 2.4, g: 0.1, det: d, type: 'triangle' }); burst(o, { f: 700, f2: 420, q: 5, a: 0.9, d: 2.2, g: 0.35 }); },
  gasp(o) { burst(o, { f: 900, f2: 1900, q: 1.5, a: 0.25, d: 0.3, g: 0.55 }); },
};
/** Grabaciones del banco: cuántas variantes hay y a qué volumen suenan */
const B = { shriek: [3, 0.85], growl: [3, 0.85], sting: [3, 0.95], boom: [2, 0.9], bang: [3, 0.75], skitter: [3, 0.8], scrape: [2, 0.7], moan: [2, 0.7], sob: [2, 0.6], laugh: [2, 0.6], rattle: [2, 0.8], crack: [2, 0.8], munch: [2, 0.95], step: [4, 0.6], paso: [4, 0.6], creak: [2, 0.55], keys: [2, 0.6], clatter: [1, 0.7], thud: [1, 0.85], duct: [2, 0.75], door: [1, 0.6], hb: [1, 0.85], gasp: [1, 0.6], riser: [1, 0.7], drone: [1, 0.8], powerdown: [1, 0.9], click: [2, 0.8], knock: [1, 0.9], smg: [2, 0.8], mini: [2, 0.6] }, lastV = {};
function shot(name, out, k = 1, spread = 0.07) { const [n, v] = B[name]; let i = Math.floor(Math.random() * n); if (n > 1 && i === lastV[name]) i = (i + 1) % n; const b = snd[name + i]; if (!b) return false; lastV[name] = i; const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = 1 + (Math.random() - 0.5) * 2 * spread; s.connect(G(v * k, out)); s.start(); return true; }
/* ---- Audios del jugador: sustituyen una línea (por su clave) o un sonido de las llaves (k_…) ---- */
const own = {}; let curve, atT = 0; export const hook = { voz: null, fin: null };
/** x: { ab, fx, max }. fx: voz de llave. max: segundos que se usan */
export function custom(k, x) { if (x) { own[k] = { ...x, k }; return ac ? dec(own[k]) : Promise.resolve(true); } delete own[k]; return Promise.resolve(true); }
export const hasOwn = (k) => !!own[k]?.b;
function dec(c) { // quita el silencio del principio e iguala el volumen
  if (!c.ab) return Promise.resolve(false); return new Promise((ok) => { const bad = () => { c.mal = 1; ok(false); }; try { ac.decodeAudioData(c.ab.slice(0), (b) => { const d = b.getChannelData(0), n = Math.floor(b.sampleRate * 0.01); let pk = 0, i0 = 0; for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i])); if (pk < 0.004) return bad(); for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > pk * 0.08) { i0 = Math.max(0, i - n * 3); break; } c.o = i0 / b.sampleRate; c.g = Math.min(9, 0.85 / pk); c.d = Math.min(c.max || 30, b.duration - c.o); c.b = b; ok(true); }, bad)?.catch?.(() => {}); } catch { bad(); } });
}
function playOwn(c, out, g = 1, rate = 1) {
  const e = G(c.g * g, out), t = ac.currentTime, r = rate * (c.fx ? 0.74 : 1), src = (q, to, w = 0) => { const s = ac.createBufferSource(); s.buffer = c.b; s.playbackRate.value = q; s.connect(to); s.start(t + w, c.o, c.d); return s; }; let L;
  if (c.fx) { if (!curve) { curve = new Float32Array(257); for (let i = 0; i < 257; i++) curve[i] = Math.tanh(((i - 128) / 128) * 3.2); } const w = ac.createWaveShaper(); w.curve = curve; w.connect(G(0.75, e)); e.connect(G(0.35, rev)); const lo = G(0.8, w); L = [src(r, w), src(r * 0.52, lo, 0.012), src(r * 1.03, G(0.4, w), 0.03)]; } else L = [src(r, e)];
  return { d: c.d / r, stop() { for (const s of L) try { s.stop(); } catch { /* ya terminó */ } } };
}
/** Oír en el estudio lo que se grabó */
export function prueba(k) { const c = own[k]; if (!ac || !c?.b) return 0; if (ac.state !== 'running') ac.resume?.(); cur = playOwn(c, voiceBus, 1.1); return cur.d; }
/** Una llave se asoma: casi no suena */
export function peek(pos) { if (!ac || ac.state !== 'running') return; if (own.k_asoma?.b) playOwn(own.k_asoma, pan(pos, 1), 1.6); else { const p = pan(pos, 1); p.gain.value = 0.5; shot('scrape', p, 0.6); } }
const buzz = (p) => { try { navigator.vibrate?.(p); } catch { /* sin vibración */ } };
export function sfx(name, pos, g = 1, arg) {
  if (!ac || ac.state !== 'running') return; if (pos && own.k_ataque?.b && (name === 'shriek' || name === 'growl')) { if (ac.currentTime > atT) { atT = ac.currentTime + 1.6; playOwn(own.k_ataque, pan(pos, 0.7), g * 1.2); } return; } const p = pan(pos, pos ? 0.7 : 0.35); p.gain.value = g; if (name === 'step' && ground) name = 'paso';
  if (!(B[name] && shot(name, p, typeof arg === 'number' ? arg : 1, name === 'hb' ? 0.02 : 0.07))) S[name]?.(p, arg);
  if (!pos && (name === 'sting' || name === 'shriek')) { hush(1.1); buzz([90, 40, 160]); } else if (name === 'hb' && g * (arg ?? 1) > 0.8) buzz(28);
}
let ground = false; export const soil = (v) => { ground = v; }; // suelo de tierra o de rejilla
/** Calla el ambiente s segundos: el silencio antes (y después) del susto */
export function hush(s) { if (!ac) return; const t = ac.currentTime, b = bedBus.gain; b.cancelScheduledValues(t); b.setTargetAtTime(0.04, t, 0.03); b.setTargetAtTime(1, t + s, 0.9); }
/** Susto en plena cara: grito, violines, golpe y los oídos zumbando */
export function scare(k = 1) {
  if (!ac) return; if (own.k_grito?.b) { hush(1.1); buzz([90, 40, 160]); playOwn(own.k_grito, pan(null, 0.3), 1.6 * k); } else sfx('shriek', null, 1.35 * k); sfx('sting', null, (own.k_grito?.b ? 0.6 : 1.2) * k); sfx('boom', null, 1.2 * k); const t = ac.currentTime, f = lpf.frequency; if (t < ringT) return; ringT = t + 5; f.cancelScheduledValues(t); f.setValueAtTime(20000, t); f.setValueAtTime(20000, t + 1.1); f.exponentialRampToValueAtTime(900, t + 1.5); f.exponentialRampToValueAtTime(20000, t + 4.6); for (const q of [5230, 5290]) tone(lpf, { t: 1, f: q, a: 0.4, d: 3, g: 0.022 });
}
/** Susurro pegado a la oreja; q = -1 izquierda, 1 derecha, 0 rodea la cabeza */
export function whisper(k, q = 0, g = 1) {
  if (own.k_susurro?.b && ac?.state === 'running') { const p = ac.createStereoPanner?.() || G(1); if (p.pan) p.pan.value = (q || (Math.random() < 0.5 ? -1 : 1)) * 0.95; p.connect(master); return playOwn(own.k_susurro, p, g * 0.8).d; } const b = snd[k]; if (!ac || !b || ac.state !== 'running') return 0; const s = ac.createBufferSource(), p = ac.createStereoPanner?.() || G(1), t = ac.currentTime, d = b.duration; s.buffer = b; s.connect(G(g, p)); p.connect(master); p.connect(G(0.18, rev)); if (p.pan) { p.pan.setValueAtTime(q ? q * 0.95 : -1, t); if (!q) p.pan.linearRampToValueAtTime(1, t + d); } s.start(); return d;
}
/** Sonidos lejanos que no se explican. Devuelve cuál sonó */
const FAR = { nave: ['bang', 'duct', 'creak', 'moan', 'skitter', 'knock', 'laugh', 'scrape', 'sob', 'shriek', 'step'], canon: ['moan', 'shriek', 'growl', 'laugh', 'scrape', 'creak', 'sob'], ciudad: ['moan', 'sob', 'laugh', 'shriek', 'scrape', 'keys', 'clatter', 'bang', 'creak'] }; let farT = 12, farL = '';
export function far(dt, p, where, k = 1) {
  if (!ac || (farT -= dt * k) > 0) return ''; farT = 13 + Math.random() * 20; let n = pick(FAR[where]); if (n === farL) n = pick(FAR[where]); farL = n; const a = Math.random() * 6.28, r = 9 + Math.random() * 12, q = { x: p.x + Math.sin(a) * r, y: 1 + Math.random() * 4, z: p.z + Math.cos(a) * r }, o = pan(q, 2.4), l = F('lowpass', 1500 + Math.random() * 1800, 0.6, o), e = G(2.2, l); shot(n, e, 1, 0.16); return n;
}
let fearV = 0;
/** Miedo de 0 a 1: sube los violines, el coro y el murmullo de gente */
export function fear(v, dt) { fearV += (v - fearV) * Math.min(1, dt * (v > fearV ? 2.2 : 0.5)); level('tension', fearV ** 2 * 0.24, 0.15); level('coro', 0.035 + fearV * 0.17, 0.3); level('gente', Math.max(0, fearV - 0.45) * 0.4, 0.3); }
/** Ambiente de cada lugar */
export function place(k) { level('nave', k === 'nave' ? 0.42 : 0, 0.8); level('viento', k === 'canon' ? 0.5 : k === 'ciudad' ? 0.36 : 0, 0.8); if (!k) for (const l of ['tension', 'coro', 'gente']) level(l, 0, 0.3); space(k || 'nave'); soil(k === 'canon' || k === 'ciudad'); }

let cur;
/** Tramo de una grabación original. Devuelve un asa para leer el tiempo de reproducción. */
export function tape(b, from, dur) {
  if (!ac) return null; stopVoice(); const h = { t0: 0 }; let tries = 0; const go = () => { if (h.dead) return; if (!recs[b]) { if (tries++ < 80) setTimeout(go, 100); return; } const s = ac.createBufferSource(), e = G(1.15, voiceBus); s.buffer = recs[b]; s.connect(e); e.connect(G(0.06, rev)); s.start(0, from, dur); h.t0 = ac.currentTime; cur = s; }; cur = { stop() { h.dead = 1; } }; go(); return h;
}
export const tapeTime = (h) => (h && ac ? (h.t0 ? ac.currentTime - h.t0 : 0) : null);
// Frases sueltas de las grabaciones, para los clones, los camarotes y las llaves
const CLIP = { m_joe: [['box', 26.85, 1.1], ['box', 28.4, 1], ['box', 34.05, 1.9], ['j67', 3.3, 1.4]], m_speed: [['box', 109.4, 1.2], ['box', 115.1, 0.85], ['box', 116.45, 0.8]], m_kreek: [['box', 41.7, 1.2], ['box', 44.6, 1.2]], chant: [['box', 5.6, 1.9], ['box', 96.7, 0.95]], knock: [['box', 14.5, 1.6]] };
export function stopVoice() { hook.fin?.(); if (cur) { try { cur.stop(); } catch { /* ya terminó */ } cur = null; } }
/** Reproduce una voz; devuelve la duración en segundos. Con pos es posicional (mimics). */
export function voice(name, { pos, g = 1, rate = 1, main = true } = {}) {
  const u = own[name]; if (ac && u && (u.b || (u.mal && u.video))) { if (main) stopVoice(); if (!u.b) return hook.voz?.(name, u.vd || 3, false) || 0; const e = pos ? pan(pos, 1.1) : voiceBus, h = playOwn(u, e, pos ? g * 1.2 : 1.05, 1); if (main) { cur = h; if (u.video) hook.voz?.(name, h.d, true); } return h.d; }
  const c = CLIP[name] && pick(CLIP[name]), b = c ? recs[c[0]] : voices[name]; if (!ac || !b) return 0; if (main) stopVoice();
  const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; const e = G(g, pos ? pan(pos, 1.1) : voiceBus); if (!pos) e.connect(G(0.12, rev));
  s.connect(e); c ? s.start(0, c[1], c[2]) : s.start(); if (main) cur = s; return (c ? c[2] : b.duration) / rate;
}
function got(k) { // llegó un bucle del banco: arranca con el volumen que ya se había pedido
  if (!k.startsWith('l_')) return; const n = k.slice(2), s = ac.createBufferSource(), b = snd[k]; s.buffer = b; s.loop = true; s.loopStart = 0.15; s.loopEnd = 11.15; const g = G(want[n] || 0, bedBus); s.connect(g); s.start(0, 0.15 + Math.random() * 9); loops[n] = g;
}
function loop(name, buf, chain) { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; const g = G(0, bedBus); s.connect(chain ? chain(g) : g); s.start(); loops[name] = g; }
function bed() {
  loop('rumble', brownBuf, (g) => F('lowpass', 150, 0.7, g));
  loop('air', brownBuf, (g) => F('bandpass', 420, 0.8, g));
  loop('static', noiseBuf, (g) => F('highpass', 900, 0.5, g));
  loop('hiss', noiseBuf, (g) => F('highpass', 4200, 0.5, g));
  const hum = G(0, bedBus); for (const f of [50, 100.4, 151]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(F('lowpass', 210, 1, G(0.2, hum))); o.start(); } loops.hum = hum;
  const dr = G(0, bedBus); for (const f of [55, 58.3, 82.6]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const l = ac.createOscillator(); l.frequency.value = 0.07 + Math.random() * 0.1; l.connect(G(4, o.detune)); l.start(); o.connect(F('lowpass', 320, 2, G(0.25, dr))); o.start(); } loops.dread = dr;
  const wh = G(0, bedBus); for (const f of [2210, 2216]) { const o = ac.createOscillator(); o.frequency.value = f; o.connect(G(0.5, wh)); o.start(); } loops.whine = wh;
}
export function level(name, v, k = 0.4) { want[name] = v; if (ac && loops[name]) loops[name].gain.setTargetAtTime(v, ac.currentTime, k); }

// Respiración dentro del casco
let bt = 0, inh = true;
export function breath(dt, fear, hold) {
  if (!ac || hold) return; bt -= dt; if (bt > 0) return; const p = 1.7 - fear * 1.05; bt = p; inh = !inh;
  const g = 0.05 + fear * 0.17; burst(G(1, master), { f: inh ? 1250 : 620, f2: inh ? 1700 : 380, q: 1.1, a: p * 0.4, d: p * 0.45, g }); burst(G(1, master), { f: 2800, q: 6, a: p * 0.3, d: p * 0.3, g: g * 0.12 });
}

// Caja de música desafinada: melodía original en 3/4 para «CaseOh My Dear».
const N = { A4: 440, B4: 493.9, C5: 523.3, D5: 587.3, E5: 659.3, F5: 698.5, G5: 784, Gs4: 415.3, A5: 880, _: 0 };
const TUNE = 'E5 _ C5 A4 _ _ E5 _ C5 B4 _ _ D5 _ B4 Gs4 _ _ C5 B4 C5 A4 _ _ A5 _ G5 E5 _ C5 F5 _ D5 B4 _ _ E5 D5 C5 B4 _ Gs4 A4 _ _ _ _ _'.split(' ');
const mb = { v: 0, i: 0, t: 0, out: null, pos: null };
export function musicBox(v, pos) { mb.v = v; mb.pos = pos; }
export function tickMusic(dt) {
  if (!ac || mb.v < 0.01) return; if (!mb.out) mb.out = pan({ x: 0, y: 1, z: 0 }, 1.3);
  if (mb.pos) set(mb.out.p, mb.pos); mb.out.gain.value = clamp(mb.v, 0, 3);
  mb.t -= dt; if (mb.t > 0) return; mb.t += 0.33 + Math.random() * 0.05 + (Math.random() < 0.05 ? 0.35 : 0); if (mb.t < 0) mb.t = 0.3;
  const n = TUNE[mb.i++ % TUNE.length], f = N[n]; const det = Math.sin(ac.currentTime * 0.6) * 38 + (Math.random() - 0.5) * 34;
  if (f) { tone(mb.out, { f: f * 2, d: 1.5, g: 0.12, det }); tone(mb.out, { f: f * 6.02, d: 0.3, g: 0.035, det }); tone(mb.out, { f: f * 2.012, d: 1.1, g: 0.06, det }); burst(mb.out, { f: 5000, q: 3, d: 0.012, g: 0.08 }); }
  if (mb.i % 6 === 1) tone(mb.out, { f: pick([220, 164.8, 207.7]), d: 1.8, g: 0.07, det });
}

/** Para pruebas: cuántas grabaciones hay listas y el nivel de salida */
export function probe() { if (!ac) return null; if (!probe.n) { probe.n = ac.createAnalyser(); probe.n.fftSize = 32768; lpf.connect(probe.n); } const d = new Float32Array(32768); probe.n.getFloatTimeDomainData(d); return { st: ac.state, n: Object.keys(snd).length, loops: Object.keys(loops), pk: Math.max(...Array.from({ length: 32 }, (_, i) => Math.max(...d.subarray(i * 1024, i * 1024 + 1024)))), rms: Math.sqrt(d.reduce((a, b) => a + b * b, 0) / d.length) }; }

/** El micrófono como oído del monstruo: solo se mide el volumen; no se graba ni sale de aquí */
let mic = null;
export async function micOn(on) {
  if (!on) { mic?.st.getTracks().forEach((t) => t.stop()); mic = null; return true; } if (mic) return true; init(); const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false } }), an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(st).connect(an); mic = { st, an, d: new Float32Array(1024), base: 0.01 }; return true;
}
/** De 0 a 1: cuánto más fuerte que el ruido de fondo de tu cuarto */
export function micNivel(dt) { if (!mic) return 0; mic.an.getFloatTimeDomainData(mic.d); let s = 0; for (const v of mic.d) s += v * v; const r = Math.sqrt(s / mic.d.length); mic.base += (r - mic.base) * Math.min(1, dt * (r < mic.base ? 2 : 0.06)); return clamp((r - mic.base * 2.2 - 0.012) / 0.12); }

/** Tono de aviso de la señal intrusa: dos senos desafinados, secos */
export function tono(s) { if (!ac || ac.state !== 'running') return; const t = ac.currentTime + 0.3, q = ac.createGain(); q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(0.07, t + 0.01); q.gain.setValueAtTime(0.07, t + s); q.gain.linearRampToValueAtTime(0, t + s + 0.02); q.connect(master); for (const f of [617, 791]) { const o = ac.createOscillator(); o.frequency.value = f; o.connect(q); o.start(t); o.stop(t + s + 0.1); } }
