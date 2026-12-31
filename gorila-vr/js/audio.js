// Sonidos sintetizados: no se descarga ningún archivo.
let c, sal, ruido;
export function encender() {
  if (c) return c.resume();
  try {
    c = new (window.AudioContext || window.webkitAudioContext)();
    sal = c.createDynamicsCompressor(); const v = c.createGain(); v.gain.value = 0.55; sal.connect(v).connect(c.destination);
    ruido = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    c.resume();
  } catch { c = null; }
}
const env = (v, t) => { const g = c.createGain(); g.gain.setValueAtTime(v, c.currentTime); g.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + t); g.connect(sal); return g; };
function tono(f1, f2, t, v = 0.3, tipo = 'sine') { const o = c.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f1, c.currentTime); o.frequency.exponentialRampToValueAtTime(Math.max(f2, 20), c.currentTime + t); o.connect(env(v, t)); o.start(); o.stop(c.currentTime + t); }
function soplo(f1, f2, t, v = 0.4, q = 1) { const s = c.createBufferSource(); s.buffer = ruido; s.loop = true; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = q; f.frequency.setValueAtTime(f1, c.currentTime); f.frequency.exponentialRampToValueAtTime(Math.max(f2, 30), c.currentTime + t); s.connect(f).connect(env(v, t)); s.start(0, Math.random()); s.stop(c.currentTime + t); }
const S = {
  palma: v => { soplo(1500, 200, 0.09, 0.25 + 0.4 * v); tono(150, 70, 0.08, 0.3 * v + 0.05); },
  laser: () => tono(1300, 180, 0.13, 0.16, 'square'),
  escopeta: () => { soplo(3500, 120, 0.3, 0.8); tono(160, 40, 0.22, 0.5); },
  cohete: () => soplo(400, 2600, 0.5, 0.35, 4),
  boom: v => { soplo(1800, 40, 0.9, v); tono(110, 25, 0.6, v); },
  portal: () => { tono(220, 880, 0.28, 0.2, 'triangle'); tono(330, 1320, 0.28, 0.1); },
  cruzar: () => { tono(900, 200, 0.35, 0.2, 'triangle'); soplo(3000, 300, 0.3, 0.2, 5); },
  mal: () => tono(200, 120, 0.18, 0.18, 'square'),
  agarrar: () => tono(420, 760, 0.09, 0.22, 'triangle'),
  soltar: () => tono(560, 260, 0.1, 0.18, 'triangle'),
  gancho: () => { tono(700, 1500, 0.1, 0.12, 'sawtooth'); soplo(4000, 900, 0.12, 0.2); },
  banana: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tono(f, f, 0.18, 0.2, 'triangle'), i * 70)),
  tag: () => [660, 440, 330].forEach((f, i) => setTimeout(() => tono(f, f * 0.95, 0.16, 0.22, 'square'), i * 90)),
  golpe: () => { tono(500, 140, 0.16, 0.25, 'triangle'); soplo(900, 200, 0.08, 0.3); },
  rebote: () => tono(140, 620, 0.3, 0.35),
  bombo: () => tono(130, 42, 0.18, 0.5),
  tic: () => tono(1200, 1200, 0.04, 0.12, 'square'),
  boton: () => { tono(300, 600, 0.12, 0.25, 'square'); },
};
export const son = (n, v = 0.6) => { if (c && c.state === 'running') try { S[n](v); } catch {} };
// Nota suelta para los instrumentos
export const nota = (f, que) => { if (!c || c.state !== 'running') return; if (que === 'tambor') { tono(f * 0.5, f * 0.2, 0.2, 0.55); soplo(900 + f * 3, 200, 0.1, 0.3); } else if (que === 'guitarra') { tono(f, f, 0.7, 0.13, 'sawtooth'); tono(f * 2, f * 2, 0.25, 0.06, 'triangle'); } else { tono(f, f, 0.8, 0.26, 'triangle'); tono(f * 2, f * 2, 0.3, 0.07); } };
export const vibra = ms => { try { navigator.vibrate?.(ms); } catch {} };
