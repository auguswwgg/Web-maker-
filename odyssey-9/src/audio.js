import VO from './voices.js';
import { REC } from './media.js';
import { clamp, pick } from './util.js';

// Todo el sonido (salvo las voces) se sintetiza en vivo con WebAudio.
let ac, master, dry, rev, voiceBus, noiseBuf, brownBuf; const voices = {}, recs = {}; const loops = {};
export const ready = () => !!ac;
export const now = () => (ac ? ac.currentTime : 0);
let vol = 0.9;
export const setVolume = (v) => { vol = v; if (master) master.gain.value = v; };
export const suspend = (s) => { if (ac) s ? ac.suspend() : ac.resume(); };

export function init() {
  if (ac) { ac.resume(); return; }
  ac = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(ac.destination);
  master = ac.createGain(); master.gain.value = vol; master.connect(comp);
  dry = ac.createGain(); dry.connect(master);
  const sr = ac.sampleRate;
  noiseBuf = ac.createBuffer(1, sr * 3, sr); brownBuf = ac.createBuffer(1, sr * 4, sr);
  { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const b = brownBuf.getChannelData(0); let l = 0; for (let i = 0; i < b.length; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; b[i] = l * 3.5; } const f = 4000; for (let i = 0; i < f; i++) b[i] = b[i] * (i / f) + b[b.length - f + i] * (1 - i / f); }
  const ir = ac.createBuffer(2, sr * 2.6, sr);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, k = Math.min(1, 0.12 + t * 0.25); l += ((Math.random() * 2 - 1) - l) * (1 - k); d[i] = l * Math.exp(-t * 2.4) * (i < sr * 0.012 ? 0 : 1); } }
  const cv = ac.createConvolver(); cv.buffer = ir; rev = ac.createGain(); rev.gain.value = 0.55; rev.connect(cv); cv.connect(master);
  voiceBus = ac.createGain(); voiceBus.connect(master);
  for (const [V, to] of [[REC, recs], [VO, voices]]) for (const k in V) { const s = atob(V[k]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); ac.decodeAudioData(u.buffer, (b) => { to[k] = b; }, () => {}); }
  bed();
}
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
export function sfx(name, pos, g = 1, arg) { if (!ac || ac.state !== 'running') return; const p = pan(pos, 0.55); p.gain.value = g; S[name](p, arg); }

let cur;
/** Tramo de una grabación original. Devuelve un asa para leer el tiempo de reproducción. */
export function tape(b, from, dur) {
  if (!ac) return null; stopVoice(); const h = { t0: 0 }; let tries = 0; const go = () => { if (h.dead) return; if (!recs[b]) { if (tries++ < 80) setTimeout(go, 100); return; } const s = ac.createBufferSource(), e = G(1.15, voiceBus); s.buffer = recs[b]; s.connect(e); e.connect(G(0.06, rev)); s.start(0, from, dur); h.t0 = ac.currentTime; cur = s; }; cur = { stop() { h.dead = 1; } }; go(); return h;
}
export const tapeTime = (h) => (h && ac ? (h.t0 ? ac.currentTime - h.t0 : 0) : null);
// Frases sueltas de las grabaciones, para los clones, los camarotes y las llaves
const CLIP = { m_joe: [['box', 26.85, 1.1], ['box', 28.4, 1], ['box', 34.05, 1.9], ['j67', 3.3, 1.4]], m_speed: [['box', 109.4, 1.2], ['box', 115.1, 0.85], ['box', 116.45, 0.8]], m_kreek: [['box', 41.7, 1.2], ['box', 44.6, 1.2]], chant: [['box', 5.6, 1.9], ['box', 96.7, 0.95]], knock: [['box', 14.5, 1.6]] };
export function stopVoice() { if (cur) { try { cur.stop(); } catch { /* ya terminó */ } cur = null; } }
/** Reproduce una voz; devuelve la duración en segundos. Con pos es posicional (mimics). */
export function voice(name, { pos, g = 1, rate = 1, main = true } = {}) {
  const c = CLIP[name] && pick(CLIP[name]), b = c ? recs[c[0]] : voices[name]; if (!ac || !b) return 0; if (main) stopVoice();
  const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; const e = G(g, pos ? pan(pos, 1.1) : voiceBus); if (!pos) e.connect(G(0.12, rev));
  s.connect(e); c ? s.start(0, c[1], c[2]) : s.start(); if (main) cur = s; return (c ? c[2] : b.duration) / rate;
}
function loop(name, buf, chain) { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; const g = G(0, master); s.connect(chain ? chain(g) : g); s.start(); loops[name] = g; }
function bed() {
  loop('rumble', brownBuf, (g) => F('lowpass', 150, 0.7, g));
  loop('air', brownBuf, (g) => F('bandpass', 420, 0.8, g));
  loop('static', noiseBuf, (g) => F('highpass', 900, 0.5, g));
  loop('hiss', noiseBuf, (g) => F('highpass', 4200, 0.5, g));
  const hum = G(0, master); for (const f of [50, 100.4, 151]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(F('lowpass', 210, 1, G(0.2, hum))); o.start(); } loops.hum = hum;
  const dr = G(0, master); for (const f of [55, 58.3, 82.6]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const l = ac.createOscillator(); l.frequency.value = 0.07 + Math.random() * 0.1; l.connect(G(4, o.detune)); l.start(); o.connect(F('lowpass', 320, 2, G(0.25, dr))); o.start(); } loops.dread = dr;
  const wh = G(0, master); for (const f of [2210, 2216]) { const o = ac.createOscillator(); o.frequency.value = f; o.connect(G(0.5, wh)); o.start(); } loops.whine = wh;
}
export function level(name, v, k = 0.4) { if (ac) loops[name].gain.setTargetAtTime(v, ac.currentTime, k); }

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
