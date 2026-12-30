import * as THREE from 'three';
import { fbm, vnoise, clamp, lerp, smooth, rng } from './util.js';

/** f(u,v) -> {h, c:[r,g,b] 0..1, r: rugosidad, m: metal, e: emisión} ; todo periódico */
function bake(size, f, nStr = 2, rep = 1) {
  const n = size * size, h = new Float32Array(n), a = new Uint8Array(n * 4), rm = new Uint8Array(n * 4), nm = new Uint8Array(n * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x, o = f(x / size, y / size); h[i] = o.h;
    for (let k = 0; k < 3; k++) a[i * 4 + k] = clamp(o.c[k]) * 255;
    a[i * 4 + 3] = 255; rm[i * 4] = 255; rm[i * 4 + 1] = clamp(o.r) * 255; rm[i * 4 + 2] = clamp(o.m) * 255; rm[i * 4 + 3] = 255;
  }
  const k = (nStr * size) / 256, w = size - 1;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x, dx = (h[y * size + ((x - 1) & w)] - h[y * size + ((x + 1) & w)]) * k * 8, dy = (h[((y - 1) & w) * size + x] - h[((y + 1) & w) * size + x]) * k * 8;
    const l = 1 / Math.hypot(dx, dy, 1);
    nm[i * 4] = (dx * l * 0.5 + 0.5) * 255; nm[i * 4 + 1] = (dy * l * 0.5 + 0.5) * 255; nm[i * 4 + 2] = (l * 0.5 + 0.5) * 255; nm[i * 4 + 3] = 255;
  }
  const tex = (d, srgb) => {
    const t = new THREE.DataTexture(d, size, size); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep);
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
  };
  const r = tex(rm);
  return { map: tex(a, true), normalMap: tex(nm), roughnessMap: r, metalnessMap: r };
}
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const RUST = [0.32, 0.15, 0.07], RUST2 = [0.17, 0.08, 0.05], GRIME = [0.05, 0.05, 0.05];
const line = (d, w) => 1 - smooth(w * 0.4, w, Math.abs(d));

export function makeTextures() {
  const rivet = (u, v, n, o, R) => { const x = ((u * n) % 1) - 0.5, y = (v - o) * n; const d = Math.hypot(x, y); return d < R ? Math.sqrt(1 - (d / R) ** 2) : 0; };
  const wall = bake(512, (u, v) => {
    const g = fbm(u, v, 4, 6), g2 = fbm(u, v, 16, 4, 9), drip = fbm(u, v * 0.12 + 0.3, 32, 2, 21) * fbm(u, v, 3, 3, 5);
    const vv = (v * 2) % 1, seam = Math.max(line(vv - 0.5, 0.012), line(u - 0.5, 0.012), line(vv, 0.01), line(vv - 1, 0.01));
    const rv = Math.max(rivet(u, vv, 12, 0.54, 0.16), rivet(u, vv, 12, 0.96, 0.16));
    const rust = smooth(0.52, 0.68, g + seam * 0.12 + rv * 0.05 + drip * 0.25), scr = vnoise(u * 256, v * 6, 256, 3) > 0.93 ? 1 : 0;
    let c = mix3([0.36, 0.38, 0.37], [0.24, 0.26, 0.27], g2); c = mix3(c, mix3(RUST, RUST2, g2), rust); c = mix3(c, GRIME, clamp(seam * 0.8 + smooth(0.4, 0.75, drip * 1.7) * 0.6));
    return { h: 0.5 - seam * 0.35 + rv * 0.25 + g2 * 0.06 + rust * (g2 - 0.5) * 0.3, c, r: 0.42 + rust * 0.45 + g * 0.15 - scr * 0.1, m: 0.75 * (1 - rust) };
  }, 1.6);
  const dark = bake(256, (u, v) => {
    const g = fbm(u, v, 4, 5, 2), g2 = fbm(u, v, 32, 3, 4), rust = smooth(0.55, 0.7, g);
    return { h: g2 * 0.2 + g * 0.15, c: mix3(mix3([0.13, 0.135, 0.14], [0.08, 0.085, 0.09], g2), RUST2, rust), r: 0.45 + rust * 0.4 + g2 * 0.1, m: 0.7 * (1 - rust) };
  }, 0.4);
  const floor = bake(512, (u, v) => {
    const a = (u * 16) % 1, b = (v * 16) % 1, odd = (Math.floor(u * 16) + Math.floor(v * 16)) & 1;
    const p = odd ? [a - 0.5, b - 0.5] : [b - 0.5, a - 0.5], dm = clamp(1 - Math.hypot(p[0] / 0.42, p[1] / 0.12)) ** 0.5;
    const g = fbm(u, v, 3, 6, 40), g2 = fbm(u, v, 24, 3, 41), wet = smooth(0.47, 0.58, g), seam = Math.max(line(u, 0.008), line(u - 1, 0.008), line(v, 0.008), line(v - 1, 0.008));
    let c = mix3([0.17, 0.175, 0.18], [0.1, 0.1, 0.105], g2); c = mix3(c, RUST2, smooth(0.52, 0.7, fbm(u, v, 6, 4, 50)) * 0.8); c = mix3(c, [0.03, 0.032, 0.035], wet * 0.7 + seam * 0.6);
    return { h: (dm * 0.3 + g2 * 0.08) * (1 - wet * 0.88) - seam * 0.3, c, r: lerp(0.62 + g2 * 0.2, 0.06, wet), m: lerp(0.65, 0.3, wet) };
  }, 1.5);
  const door = bake(256, (u, v) => {
    const g = fbm(u, v, 4, 5, 60), haz = v < 0.16 ? (((u * 6 + v * 6) % 1) > 0.5 ? 1 : 0) : -1, seam = Math.max(line(v - 0.17, 0.012), line(v - 0.55, 0.012), line((u * 3) % 1, 0.02));
    const wear = smooth(0.5, 0.66, g); let c = haz === 1 ? [0.55, 0.38, 0.05] : haz === 0 ? [0.04, 0.04, 0.04] : [0.27, 0.29, 0.29];
    return { h: 0.5 - seam * 0.4 - wear * 0.1 + fbm(u, v, 32, 2, 3) * 0.05, c: mix3(mix3(c, RUST2, wear), GRIME, seam * 0.7), r: 0.45 + wear * 0.4, m: haz >= 0 ? 0.2 : 0.7 * (1 - wear) };
  }, 1.5);
  const bloodIron = bake(256, (u, v) => {
    const g = fbm(u, v, 5, 6, 70), g2 = fbm(u, v, 24, 3, 71), str = fbm(u, v * 0.2, 40, 2, 72), b = smooth(0.5, 0.6, g * 0.6 + str * 0.45);
    let c = mix3([0.42, 0.33, 0.32], [0.2, 0.13, 0.12], g2); c = mix3(c, [0.2, 0.012, 0.015], b);
    return { h: g2 * 0.4 + g * 0.25 - b * 0.1, c, r: lerp(0.65, 0.22, b), m: lerp(0.55, 0.05, b) };
  }, 1.1);
  const flesh = bake(256, (u, v) => {
    const g = fbm(u, v, 6, 5, 80), vein = 1 - Math.abs(fbm(u, v, 5, 4, 81) * 2 - 1), k = smooth(0.86, 0.98, vein), seg = Math.abs(Math.sin(u * Math.PI * 16));
    return { h: g * 0.5 + k * 0.25 + seg * 0.35, c: mix3(mix3([0.27, 0.025, 0.025], [0.07, 0.01, 0.012], g * 1.2), [0.4, 0.09, 0.07], k * 0.6), r: 0.16 + g * 0.35, m: 0 };
  }, 2.4);
  const gold = bake(256, (u, v) => {
    const g = fbm(u, v, 5, 6, 90), g2 = fbm(u, v, 48, 2, 91), scr = vnoise(u * 128, v * 9, 128, 7) > 0.9 ? 1 : 0, t = smooth(0.55, 0.75, g);
    return { h: g2 * 0.12 - scr * 0.05 + g * 0.1, c: mix3([0.78, 0.53, 0.25], [0.33, 0.21, 0.07], t * 0.75 + scr * 0.12), r: 0.27 + t * 0.3 + g2 * 0.1, m: 1 };
  }, 0.8);
  const fabric = bake(256, (u, v) => {
    const g = fbm(u, v, 4, 5, 100), w = (Math.sin(u * 256 * 0.8) * Math.sin(v * 256 * 0.8)) * 0.5 + 0.5, fold = fbm(u, v * 0.5, 6, 2, 101);
    return { h: w * 0.035 + fold * 0.9 + g * 0.2, c: mix3([0.62, 0.62, 0.6], [0.33, 0.32, 0.3], g * 0.9), r: 0.88, m: 0 };
  }, 1.8);
  return { wall, dark, floor, door, bloodIron, flesh, gold, fabric };
}

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData = { g, w, h }; return t;
}
export const signTex = (txt, sub = '', arrow = '') => canvasTex(512, 128, (g, w, h) => {
  g.fillStyle = '#c9c7ba'; g.fillRect(0, 0, w, h); g.fillStyle = '#16181a'; g.fillRect(6, 6, w - 12, h - 12); g.fillStyle = '#d8d3bd';
  const L = arrow === '←', R = arrow === '→'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (arrow) { g.font = 'bold 74px Arial'; g.fillText(arrow, L ? 46 : R ? w - 46 : 46, h / 2); }
  let s = 54; const mw = w - (arrow ? 130 : 50), cx = w / 2 + (L || (arrow && !R) ? 36 : R ? -36 : 0);
  do { g.font = `bold ${s}px "Arial Narrow",Arial,sans-serif`; s -= 2; } while (g.measureText(txt).width > mw && s > 16);
  g.fillText(txt, cx, sub ? h * 0.42 : h / 2); if (sub) { g.font = '20px monospace'; g.fillStyle = '#d06a3a'; g.fillText(sub, cx, h * 0.76); }
  const r = rng(txt.length * 31); g.fillStyle = 'rgba(30,18,8,.35)'; for (let i = 0; i < 60; i++) g.fillRect(r() * w, r() * h, r() * 24, r() * 3);
});
export const bloodTex = (seed) => canvasTex(256, 256, (g) => {
  const r = rng(seed); g.fillStyle = 'rgba(52,2,4,.93)';
  for (let k = 0; k < 9; k++) { const a = r() * 6.28, d = r() * 46; g.beginPath(); for (let i = 0; i <= 24; i++) { const t = (i / 24) * 6.283, q = (28 + r() * 16); g.lineTo(128 + Math.cos(a) * d + Math.cos(t) * q, 128 + Math.sin(a) * d + Math.sin(t) * q); } g.fill(); }
  for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = 50 + r() * r() * 76; g.beginPath(); g.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, r() * 4.5 * (1.3 - d / 128), 0, 7); g.fill(); }
});
export const smokeTex = () => canvasTex(128, 128, (g, w) => {
  const im = g.createImageData(w, w); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - 64, y - 64) / 64, a = clamp(1 - d) ** 1.4 * fbm(x / w, y / w, 4, 4, 33) * 1.5; const i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = clamp(a) * 255; } g.putImageData(im, 0, 0);
});
