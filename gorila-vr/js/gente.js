// Quién sale en el video y qué hace cada quien: sigue a cada persona por separado
// y encuentra en qué momento alguien le lanza un golpe a otra persona.
import * as T from 'three';
const V = T.Vector3, solapa = (a, b) => { const x = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), y = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); if (x <= 0 || y <= 0) return 0; const i = x * y; return i / (a.w * a.h + b.w * b.h - i); };

export class Gente {
  constructor(pose) { this.pose = pose; this.l = []; this.n = 0; this.c = document.createElement('canvas'); this.x = this.c.getContext('2d', { willReadFrequently: true }); }
  color(x, W, H, b) { return [0.18, 0.5].flatMap(k => this.trozo(x, W, H, b, k)); } // playera y pantalón
  trozo(x, W, H, b, y0) { const d = x.getImageData(Math.max(0, (b.x + b.w * 0.3) * W | 0), Math.max(0, (b.y + b.h * y0) * H | 0), Math.max(1, b.w * 0.4 * W | 0), Math.max(1, b.h * 0.27 * H | 0)).data, c = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) c[k] += d[i + k]; return c.map(v => v * 4 / d.length); }
  // cajas: personas detectadas en este cuadro, en fracciones de la imagen
  cuadro(cv, x, t, cajas) {
    const W = cv.width, H = cv.height, libres = []; this.n++;
    for (const b of cajas.sort((p, q) => q.w * q.h * q.s - p.w * p.h * p.s)) if (b.h > 0.2 && !libres.some(o => solapa(o, b) > 0.6)) { b.col = this.color(x, W, H, b); libres.push(b); }
    if (!libres.length && !cajas.length && this.n % 2) { const L = this.pose.detect(cv).landmarks[0]; if (L && L[11].visibility > 0.6 && L[12].visibility > 0.6) { const xs = L.map(q => q.x), ys = L.map(q => q.y), l = (v) => Math.min(1, Math.max(0, v)), x0 = l(Math.min(...xs)), y0 = l(Math.min(...ys)), b = { x: x0, y: y0, w: l(Math.max(...xs)) - x0, h: l(Math.max(...ys)) - y0, s: 0.4 }; if (b.h > 0.3 && b.w > 0.05) { b.col = this.color(x, W, H, b); libres.push(b); } } } // primer plano: el detector no ve "persona"
    const pares = []; for (const p of this.l) if (t - p.t < 1.6) for (const b of libres) { const o = p.caja, d = Math.hypot(o.x + o.w / 2 - b.x - b.w / 2, (o.y + o.h / 2 - b.y - b.h / 2)) / Math.max(o.h, b.h), c = Math.hypot(...p.col.map((v, i) => v - b.col[i])) / 255, k = d * 1.3 + c * 0.85 + Math.abs(Math.log(o.h / b.h)) * 0.35 - solapa(o, b) * 0.5; if (k < 0.75) pares.push([k, p, b]); }
    pares.sort((a, b) => a[0] - b[0]); const ya = new Set(), hoy = []; for (const [, p, b] of pares) { if (ya.has(p) || ya.has(b)) continue; ya.add(p); ya.add(b); p.caja = b; p.t = t; p.col = p.col.map((v, i) => v * 0.8 + b.col[i] * 0.2); hoy.push(p); }
    for (const b of libres) if (!ya.has(b) && this.l.length < 24) { const p = { caja: b, t, col: b.col, m: [], area: 0 }; this.l.push(p); hoy.push(p); }
    hoy.sort((p, q) => q.caja.h * q.caja.w - p.caja.h * p.caja.w); for (const p of hoy.slice(0, 3)) {
      const b = p.caja, m = { t, b }; p.m.push(m); const px = b.w * 0.14 + 0.01, py = b.h * 0.1, x0 = Math.max(0, b.x - px) * W, y0 = Math.max(0, b.y - py) * H, w = Math.min(W, (b.x + b.w + px) * W) - x0, h = Math.min(H, (b.y + b.h + py) * H) - y0, e = 288 / Math.max(w, h);
      this.c.width = Math.max(8, Math.round(w * e)); this.c.height = Math.max(8, Math.round(h * e)); this.x.drawImage(cv, x0, y0, w, h, 0, 0, this.c.width, this.c.height);
      const r = this.pose.detect(this.c); let mejor = -1, k = 0; r.landmarks.forEach((L, i) => { const n = L.map(q => ({ x: (x0 + q.x * w) / W, y: (y0 + q.y * h) / H })), xs = n.map(q => q.x), ys = n.map(q => q.y), q = { x: Math.min(...xs), y: Math.min(...ys) }; q.w = Math.max(...xs) - q.x; q.h = Math.max(...ys) - q.y; const s = solapa(q, b), de_pie = b.w > b.h * 1.1 || (n[23].y + n[24].y - n[11].y - n[12].y) / 2 > b.h * 0.12; if (s > Math.max(k, 0.22) && de_pie) { k = s; mejor = i; m.n = n; } });
      if (mejor >= 0 && r.landmarks[mejor][11].visibility > 0.4 | r.landmarks[mejor][12].visibility > 0.4) m.w = r.worldLandmarks[mejor]; else m.n = null;
      const a = b.w * b.h * (m.w ? 1.4 : 1) * (hoy.some(o => o !== p && solapa(o.caja, b) > 0.05) ? 0.6 : 1); if (a > p.area) { p.area = a; const f = p.foto ||= document.createElement('canvas'), g = 200 / h; f.height = 200; f.width = Math.min(260, Math.max(90, Math.round(w * g))); f.getContext('2d').drawImage(this.c, 0, 0, f.width, 200); }
    }
  }
  // Junta tramos de la misma persona y deja hasta 3 protagonistas, de izquierda a derecha.
  protagonistas(dur, tiempos) {
    const l = this.l.filter(p => p.m.length >= 3).sort((p, q) => q.m.length - p.m.length), out = [];
    for (const p of l) { const igual = out.find(o => !o.m.some(m => p.m.some(q => q.t === m.t)) && Math.hypot(...o.col.map((v, i) => v - p.col[i])) < 55); if (igual) { igual.m.push(...p.m); igual.m.sort((a, b) => a.t - b.t); if (p.area > igual.area) { igual.area = p.area; igual.foto = p.foto; } } else out.push(p); }
    const peso = p => p.m.length / this.n * Math.sqrt(p.area), mx = Math.max(0, ...out.map(peso)); const alto = p => p.m.map(m => m.b.h).sort((a, b) => a - b)[p.m.length >> 1], mh = Math.max(0, ...out.filter(p => p.m.length >= this.n * 0.25).map(alto)); let g = out.filter(p => p.foto && alto(p) > mh * 0.5 && p.m.length >= this.n * 0.25 && peso(p) > mx * 0.28).sort((p, q) => peso(q) - peso(p)).slice(0, 3); if (!g.length && out[0]?.foto && out[0].m.length >= this.n * 0.15) g = [out[0]];
    for (const p of g) this.suaviza(p, dur, tiempos); const cx = p => p.m.reduce((s, q) => s + q.b.x + q.b.w / 2, 0) / p.m.length; g.sort((p, q) => cx(p) - cx(q)); return g;
  }
  suaviza(D, dur, tiempos) {
    const ok = D.m.filter(m => m.w); D.pasos = []; D.mov = 0; D.presente = D.m.length / this.n; D.vel = []; if (ok.length < Math.max(3, D.m.length * 0.2)) return;
    const lee = t => { let i = ok.findIndex(p => p.t >= t); if (i < 0) i = ok.length - 1; const q = ok[i], p = ok[Math.max(0, i - 1)]; return [p, q, q.t > p.t ? Math.min(1, Math.max(0, (t - p.t) / (q.t - p.t))) : 0]; }, mz = (a, b, k) => a + (b - a) * k;
    const cr = tiempos.map(t => { const [p, q, k] = lee(t); return { t, J: q.w.map((e, i) => new V(mz(p.w[i].x, e.x, k), -mz(p.w[i].y, e.y, k), -mz(p.w[i].z, e.z, k))), I: q.n.map((e, i) => [mz(p.n[i].x, e.x, k), mz(p.n[i].y, e.y, k)]), cx: mz(p.b.x + p.b.w / 2, q.b.x + q.b.w / 2, k), h: mz(p.b.h, q.b.h, k) }; });
    D.pasos = cr.map((c0, i) => { const l = [cr[Math.max(0, i - 1)], c0, cr[Math.min(cr.length - 1, i + 1)]]; return { t: c0.t, h: c0.h, I: c0.I, cx: (l[0].cx + 2 * c0.cx + l[2].cx) / 4, J: c0.J.map((_, k) => new V().addScaledVector(l[0].J[k], 0.22).addScaledVector(l[1].J[k], 0.56).addScaledVector(l[2].J[k], 0.22)) }; });
    D.vel = D.pasos.map((p, i) => { if (!i) return 0; const o = D.pasos[i - 1], dt = p.t - o.t || 1; let s = 0; for (const k of [15, 16, 25, 26, 27, 28]) s += p.J[k].distanceTo(o.J[k]) / 6; return (s + Math.abs(p.cx - o.cx)) / dt; }); D.mov = D.vel.reduce((a, b) => a + b, 0) / D.vel.length;
    if (D.vel.length > 24) { const dt = dur / D.vel.length, me = D.mov; let m = 0; for (let l = Math.ceil(0.35 / dt); l * dt < 1.1; l++) { let k = 0; for (let i = l; i < D.vel.length; i++) k += (D.vel[i] - me) * (D.vel[i - l] - me); if (k > m) { m = k; D.pasoCuerpo = l * dt; } } }
  }
  // Golpes: la mano o el pie de alguien sale rápido hacia el cuerpo de otra persona.
  static golpes(g, asp) {
    for (const p of g) p.golpes = []; if (g.length < 2) return; const N = Math.max(...g.map(p => p.pasos.length));
    for (const p of g) { const l = []; for (let i = 1; i < N; i++) for (const o of g) if (o !== p && o.pasos.length && p.pasos.length) { const A = p.pasos[i], B = p.pasos[i - 1], O = o.pasos[i], dt = A.t - B.t || 1, h = (A.h + O.h) / 2, ox = (O.I[11][0] + O.I[12][0]) / 2, oy = (O.I[0][1] + (O.I[23][1] + O.I[24][1]) / 2) / 2; for (const [k, pie] of [[15, 0], [16, 0], [27, 1], [28, 1]]) { if (pie && A.I[k][1] > O.I[25][1]) continue; const d1 = Math.hypot((A.I[k][0] - ox) * asp, A.I[k][1] - oy) / h, d0 = Math.hypot((B.I[k][0] - ox) * asp, B.I[k][1] - oy) / h, v = (d0 - d1) / dt; if (d1 < 0.42 && v > 0.45) l.push({ t: A.t, v, pie: !!pie, mano: k % 2 ? 0 : 1, a: o }); } }
      l.sort((a, b) => b.v - a.v); for (const q of l) if (!p.golpes.some(e => Math.abs(e.t - q.t) < 0.55)) p.golpes.push(q); p.golpes.sort((a, b) => a.t - b.t); }
  }
}
export function cuerpoEn(p, t, dur, out) { const P = p.pasos; if (!P?.length) return null; const f = Math.min(P.length - 1, Math.max(0, t / dur * P.length)), i = f | 0, a = P[i], b = P[Math.min(P.length - 1, i + 1)], k = f - i; for (let j = 0; j < 33; j++) (out[j] ||= new V()).lerpVectors(a.J[j], b.J[j], k); out.cx = a.cx + (b.cx - a.cx) * k; return out; }
