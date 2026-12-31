// Qué se está haciendo en el video. Compara cada cuadro con frases de 39 actividades.
import { ESC, ACC, VEC } from '../lib/acciones/frases.js';
const lib = new URL('../lib/', import.meta.url).href; let hilo, W;
const pide = (m, t = []) => new Promise((ok, no) => { const l = setTimeout(() => no(new Error('tardó demasiado')), 90000); hilo.onmessage = ({ data }) => { clearTimeout(l); data.error ? no(new Error(data.error)) : ok(data); }; hilo.onerror = e => { clearTimeout(l); no(new Error(e.message || 'no abrió')); }; hilo.postMessage(m, t); });
export async function abrirOjo() {
  if (!W) { const b = Uint8Array.from(atob(VEC), c => c.charCodeAt(0)); W = Float32Array.from(new Int16Array(b.buffer), v => v * ESC); }
  if (hilo?.listo) return; hilo?.terminate(); hilo = new Worker(new URL('./hilo-ver.js', import.meta.url)); await pide({ base: lib }); hilo.listo = true;
}
const c = document.createElement('canvas'); c.width = c.height = 224; const x = c.getContext('2d', { willReadFrequently: true });
export class Actividad {
  constructor() { this.s = new Float64Array(ACC.length); this.n = 0; this.gato = 0; }
  async cuadro(v, w, h) { // video vertical u horizontal: mira uno o dos recortes cuadrados
    const L = Math.min(w, h), r = Math.max(w, h) / L; for (const k of r > 1.5 ? [0.2, 0.8] : [0.5]) {
      x.drawImage(v, (w - L) * k, (h - L) * k, L, L, 0, 0, 224, 224); const d = x.getImageData(0, 0, 224, 224).data, { r: e } = await pide({ d }, [d.buffer]); let q = 0; for (const z of e) q += z * z; q = 100 / Math.sqrt(q);
      const l = []; let f = 0; for (const [id, , , num] of ACC) { let m = -1e9; for (let i = 0; i < num; i++, f++) { let s = 0; for (let j = 0; j < 512; j++) s += W[f * 512 + j] * e[j]; if (s * q > m) m = s * q; if (id === 'mascota' && i < 2) this.gato += i ? s : -s; } l.push(m); }
      const mx = Math.max(...l); let t = 0; const p = l.map(z => { const y = Math.exp(z - mx); t += y; return y; }); p.forEach((z, i) => { this.s[i] += z / t; }); this.n++;
    }
  }
  lista() { return ACC.map(([id, texto, tipo], i) => ({ id, texto, tipo, p: this.s[i] / Math.max(1, this.n) })).sort((a, b) => b.p - a.p); }
}
