export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
export const angDiff = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

const P = new Uint8Array(65536);
{ const r = rng(77); for (let i = 0; i < P.length; i++) P[i] = r() * 256; }
const h2 = (x, y, s) => P[(x * 251 + y * 6011 + s * 3571) & 65535] / 255;
/** Ruido de valor periódico (período p en celdas) */
export function vnoise(x, y, p, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y);
  let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const w = (n) => ((n % p) + p) % p;
  const a = h2(w(xi), w(yi), s), b = h2(w(xi + 1), w(yi), s), c = h2(w(xi), w(yi + 1), s), d = h2(w(xi + 1), w(yi + 1), s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
export function fbm(u, v, base = 4, oct = 5, s = 0) {
  let r = 0, a = 0.5, p = base, t = 0;
  for (let i = 0; i < oct; i++) { r += a * vnoise(u * p, v * p, p, s + i); t += a; a *= 0.5; p *= 2; }
  return r / t;
}
