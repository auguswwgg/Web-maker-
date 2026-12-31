// Utilidades compartidas y estado global del motor.
import * as THREE from 'three';
export { THREE };

export const G = {
  scene: null, camera: null, renderer: null, player: null, npcs: null,
  vehicles: [], time: 8, day: 1, mode: 'menu', // menu | play | cine | panel | dialog
  quality: 'media', auto: null, lamps: [], pois: [], areas: [], interact: [], doors: [], breakables: [],
};

export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => (t = clamp(t), t * t * (3 - 2 * t));
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const wrapA = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
export const dampA = (a, b, k, dt) => a + wrapA(b - a) * (1 - Math.exp(-k * dt));
export const dist2 = (a, b, c, d) => Math.hypot(a - c, b - d);
export const wait = s => new Promise(r => setTimeout(r, G.auto ? 1 : s * 1000));

export function rng(seed) {
  let a = (seed * 2654435761) >>> 0 || 1;
  const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.r = (a, b) => a + (b - a) * f();
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  f.i = (a, b) => Math.floor(f.r(a, b + 1));
  f.ok = p => f() < p;
  return f;
}
export const pick = a => a[Math.floor(Math.random() * a.length)];

const hash = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export function vnoise(x, y, wrap = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const w = v => wrap ? ((v % wrap) + wrap) % wrap : v;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(w(xi), w(yi)), b = hash(w(xi + 1), w(yi)), c = hash(w(xi), w(yi + 1)), d = hash(w(xi + 1), w(yi + 1));
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}
export function fbm(x, y, o = 4, wrap = 0) {
  let s = 0, a = .5, n = 0;
  for (let i = 0; i < o; i++) { s += vnoise(x, y, wrap) * a; n += a; x *= 2; y *= 2; if (wrap) wrap *= 2; a *= .5; }
  return s / n;
}

// ---- Colisiones: cajas alineadas a ejes en una rejilla espacial ----
const CELL = 16;
export class Colliders {
  constructor() { this.grid = new Map(); this.all = []; this.q = 0; }
  key(i, j) { return i * 4096 + j; }
  add(x0, y0, z0, x1, y1, z1, tag) {
    const c = { x0, y0, z0, x1, y1, z1, tag, q: 0, dead: false };
    this.all.push(c);
    for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++)
      for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) {
        const k = this.key(i, j); let l = this.grid.get(k); if (!l) this.grid.set(k, l = []); l.push(c);
      }
    return c;
  }
  near(x, z, r, fn) {
    const q = ++this.q;
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++)
      for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
        const l = this.grid.get(this.key(i, j)); if (!l) continue;
        for (const c of l) if (c.q !== q && !c.dead) { c.q = q; fn(c); }
      }
  }
  // Empuja un cilindro fuera de las cajas. Devuelve la magnitud del empuje.
  push(p, r, h, step = .45) {
    let moved = 0;
    this.near(p.x, p.z, r, c => {
      if (p.y + h < c.y0 || p.y + step > c.y1) return;
      const nx = clamp(p.x, c.x0, c.x1), nz = clamp(p.z, c.z0, c.z1);
      let dx = p.x - nx, dz = p.z - nz; const d = Math.hypot(dx, dz);
      if (d >= r) return;
      if (d > 1e-5) { const k = (r - d) / d; p.x += dx * k; p.z += dz * k; moved = Math.max(moved, r - d); }
      else {
        const a = p.x - c.x0, b = c.x1 - p.x, e = p.z - c.z0, f = c.z1 - p.z, m = Math.min(a, b, e, f);
        if (m === a) p.x = c.x0 - r; else if (m === b) p.x = c.x1 + r; else if (m === e) p.z = c.z0 - r; else p.z = c.z1 + r;
        moved = Math.max(moved, m);
      }
    });
    return moved;
  }
  top(x, z, y, r = .2) { // altura de la caja pisable más alta bajo los pies
    let best = -1e9;
    this.near(x, z, r, c => { if (x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r && c.y1 <= y + .5 && c.y1 > best) best = c.y1; });
    return best;
  }
  ray(o, d, max) { // d normalizado; devuelve {t, c}
    let bt = max, bc = null;
    const ix = 1 / (d.x || 1e-9), iy = 1 / (d.y || 1e-9), iz = 1 / (d.z || 1e-9);
    for (const c of this.all) {
      if (c.dead) continue;
      const a = (c.x0 - o.x) * ix, b = (c.x1 - o.x) * ix, e = (c.y0 - o.y) * iy, f = (c.y1 - o.y) * iy, g = (c.z0 - o.z) * iz, h = (c.z1 - o.z) * iz;
      const n = Math.max(Math.min(a, b), Math.min(e, f), Math.min(g, h)), m = Math.min(Math.max(a, b), Math.max(e, f), Math.max(g, h));
      if (m >= Math.max(n, 0) && n < bt && n > 0) { bt = n; bc = c; }
    }
    return { t: bt, c: bc };
  }
}
export const COL = new Colliders();

// ---- Rejilla de navegación (1 m) con A* por ventana ----
export const NAV = {
  R: 1600, W: 3200, g: new Uint8Array(3200 * 3200),
  block(x0, z0, x1, z1, inflate = .32) {
    let a = Math.floor(x0 - inflate + 1600.5), b = Math.ceil(x1 + inflate + 1599.5) - 1, c = Math.floor(z0 - inflate + 1600.5), d = Math.ceil(z1 + inflate + 1599.5) - 1;
    if (a > b) a = b = Math.floor((x0 + x1) / 2 + 1600); if (c > d) c = d = Math.floor((z0 + z1) / 2 + 1600); // un muro fino ocupa siempre una celda
    a = Math.max(0, a); c = Math.max(0, c); b = Math.min(3199, b); d = Math.min(3199, d);
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) this.g[j * 3200 + i] = 1;
  },
  free(x, z) { const i = Math.floor(x + 1600), j = Math.floor(z + 1600); return i >= 0 && j >= 0 && i < 3200 && j < 3200 && !this.g[j * 3200 + i]; },
  build() { for (const c of COL.all) { const y = G.H((c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2); if (c.y0 < y + 1.7 && c.y1 > y + .35) this.block(c.x0, c.z0, c.x1, c.z1); } },
  // celdas conectadas con el exterior: evita colocar objetivos en patios cerrados
  flood(x, z) { const W = 3200, q = new Int32Array(W * W), r = this.r = new Uint8Array(W * W); let h = 0, t = 0; const s = Math.floor(x + 1600) + Math.floor(z + 1600) * W; q[t++] = s; r[s] = 1; while (h < t) { const n = q[h++], i = n % W; for (const m of [i ? n - 1 : -1, i < W - 1 ? n + 1 : -1, n - W, n + W]) if (m >= 0 && m < W * W && !r[m] && !this.g[m]) { r[m] = 1; q[t++] = m; } } },
  open(x, z) { return this.free(x, z) && (!this.r || this.r[Math.floor(z + 1600) * 3200 + Math.floor(x + 1600)] === 1); },
  nearest(x, z, reach) {
    const ok = reach ? this.open : this.free; if (ok.call(this, x, z)) return [x, z];
    for (let r = 1; r < (reach ? 40 : 8); r++) for (let a = 0; a < 8 * r; a++) { const t = a / (8 * r) * 6.2832, X = x + Math.cos(t) * r, Z = z + Math.sin(t) * r; if (ok.call(this, X, Z)) return [X, Z]; }
    return [x, z];
  },
  line(x0, z0, x1, z1) {
    const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d * 2);
    for (let i = 0; i <= n; i++) if (!this.free(lerp(x0, x1, i / n), lerp(z0, z1, i / n))) return false;
    return true;
  },
  path(sx, sz, tx, tz, M = 40) {
    [sx, sz] = this.nearest(sx, sz); [tx, tz] = this.nearest(tx, tz);
    if (this.line(sx, sz, tx, tz)) return [[tx, tz]];
    const x0 = Math.floor(Math.min(sx, tx)) - M, z0 = Math.floor(Math.min(sz, tz)) - M;
    const w = Math.ceil(Math.abs(sx - tx)) + 2 * M, h = Math.ceil(Math.abs(sz - tz)) + 2 * M;
    if (w * h > 420000) return [[tx, tz]];
    const gs = new Float32Array(w * h).fill(1e9), from = new Int32Array(w * h).fill(-1), heap = [], F = [];
    const push = (n, f) => { let i = heap.length; heap.push(n); F.push(f); while (i) { const p = i - 1 >> 1; if (F[p] <= F[i]) break;[heap[p], heap[i]] = [heap[i], heap[p]];[F[p], F[i]] = [F[i], F[p]]; i = p; } };
    const pop = () => { const r = heap[0], a = heap.pop(), b = F.pop(); if (heap.length) { heap[0] = a; F[0] = b; let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && F[c + 1] < F[c]) c++; if (F[c] >= F[i]) break;[heap[c], heap[i]] = [heap[i], heap[c]];[F[c], F[i]] = [F[i], F[c]]; i = c; } } return r; };
    const s = Math.floor(sx - x0) + Math.floor(sz - z0) * w, tI = Math.floor(tx - x0), tJ = Math.floor(tz - z0), t = tI + tJ * w;
    const hh = (i, j) => { const a = Math.abs(i - tI), b = Math.abs(j - tJ); return Math.max(a, b) + .414 * Math.min(a, b); };
    gs[s] = 0; push(s, 0); let it = 0, ok = false;
    while (heap.length && it++ < 200000) {
      const n = pop(); if (n === t) { ok = true; break; }
      const i = n % w, j = (n / w) | 0;
      for (let k = 0; k < 8; k++) {
        const di = [1, -1, 0, 0, 1, 1, -1, -1][k], dj = [0, 0, 1, -1, 1, -1, 1, -1][k], a = i + di, b = j + dj;
        if (a < 0 || b < 0 || a >= w || b >= h || !this.free(a + x0 + .5, b + z0 + .5)) continue;
        if (k > 3 && (!this.free(i + di + x0 + .5, j + z0 + .5) || !this.free(i + x0 + .5, j + dj + z0 + .5))) continue;
        const m = a + b * w, c = gs[n] + (k > 3 ? 1.414 : 1);
        if (c < gs[m]) { gs[m] = c; from[m] = n; push(m, c + hh(a, b)); }
      }
    }
    if (!ok) return M < 100 && w * h < 150000 ? this.path(sx, sz, tx, tz, 130) : [[tx, tz]];
    const pts = []; for (let n = t; n !== -1; n = from[n]) pts.push([n % w + x0 + .5, ((n / w) | 0) + z0 + .5]);
    pts.reverse(); const out = []; let a = 0;
    while (a < pts.length - 1) { let b = Math.min(pts.length - 1, a + 40); while (b > a + 1 && !this.line(...pts[a], ...pts[b])) b -= Math.max(1, (b - a) >> 2); out.push(pts[b]); a = b; }
    out.push([tx, tz]); return out;
  },
};
