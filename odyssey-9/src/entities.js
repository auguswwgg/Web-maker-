import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, lerp, smooth, fbm, rng } from './util.js';
import { canvasTex } from './textures.js';

const e2 = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));
const M4 = new THREE.Matrix4(), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const wave = { uT: { value: 0 } };

/** UV por proyección dominante, para que el metal no se estire */
export function boxUV(g, s = 0.5) {
  if (!g.attributes.normal) g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, u = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(n.getX(i)), y = Math.abs(n.getY(i)), z = Math.abs(n.getZ(i));
    const [a, b] = z >= x && z >= y ? [p.getX(i), p.getY(i)] : x >= y ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getZ(i)];
    u[i * 2] = a * s; u[i * 2 + 1] = b * s;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g;
}
export const paint = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
export const flat = (g) => { const r = g.index ? g.toNonIndexed() : g; for (const k in r.attributes) if (!['position', 'normal', 'uv', 'color', 'aT', 'aP'].includes(k)) r.deleteAttribute(k); r.morphAttributes = {}; return r; };
/** Superficie de altura: fn(s,t) -> {x,y,z,c} */
function sheet(nx, ny, fn) {
  const g = new THREE.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const o = fn(p.getX(i) * 2, p.getY(i) * 2); p.setXYZ(i, o.x, o.y, o.z); c.set(o.c, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return boxUV(g, 1.4);
}

/* ---------- The Golden Key ---------- */
function goldFace(x, y) {
  const ax = Math.abs(x), r = Math.hypot(x, y);
  let h = 0.16 * Math.sqrt(Math.max(0, 1 - r * r * 0.9)), d = 1;
  h += 0.05 * e2(x, y, 0, 0.56, 0.5, 0.24);
  h += 0.055 * e2(ax, y, 0.32, 0.36, 0.2, 0.07) - 0.02 * e2(x, y, 0, 0.3, 0.05, 0.12);
  h -= 0.085 * e2(ax, y, 0.32, 0.19, 0.2, 0.1);
  const lid = e2(ax, y, 0.33, 0.165, 0.135, 0.075); h += 0.105 * lid;
  const crease = Math.exp(-(((y - (0.255 - ((ax - 0.33) ** 2) * 1.6)) / 0.014) ** 2)) * smooth(0.2, 0.12, Math.abs(ax - 0.33)); h -= 0.02 * crease; d -= 0.45 * crease;
  const slit = Math.exp(-(((y - (0.115 + ((ax - 0.33) ** 2) * 1.1)) / 0.032) ** 2)) * smooth(0.17, 0.11, Math.abs(ax - 0.33)); h -= 0.035 * slit; d -= 0.95 * slit;
  h += 0.04 * e2(ax, y, 0.33, 0.03, 0.15, 0.04); const bag = e2(ax, y, 0.34, -0.03, 0.17, 0.02); h -= 0.014 * bag; d -= 0.25 * bag;
  h += 0.1 * e2(x, y, 0, 0.14, 0.085, 0.2) + 0.17 * e2(x, y, 0, -0.08, 0.125, 0.11) + 0.115 * e2(ax, y, 0.15, -0.105, 0.075, 0.068);
  const no = e2(ax, y, 0.085, -0.185, 0.045, 0.026); h -= 0.07 * no; d -= 0.85 * no;
  h += 0.075 * e2(ax, y, 0.52, -0.17, 0.2, 0.26);
  const nl = Math.exp(-(((ax - (0.26 + (-0.14 - y) * 0.5 + 0.03 * Math.sin(y * 9))) / 0.045) ** 2)) * smooth(-0.6, -0.4, y) * smooth(-0.08, -0.18, y); h -= 0.026 * nl; d -= 0.2 * nl;
  const mw = smooth(0.42, 0.2, ax), my = -0.462 + 0.022 * Math.cos(ax * 8);
  h += 0.17 * e2(x, y, 0, -0.355 - ax * ax * 0.25, 0.29, 0.064) + 0.215 * e2(x, y, 0, -0.56 - ax * ax * 0.1, 0.26, 0.088);
  const m = Math.exp(-(((y - my) / 0.017) ** 2)) * mw; h -= 0.1 * m; d -= 0.95 * m;
  h -= 0.03 * e2(x, y, 0, -0.655, 0.2, 0.03); h += 0.07 * e2(x, y, 0, -0.77, 0.22, 0.09);
  h += 0.006 * (fbm(x + 2, y + 2, 12, 3, 5) - 0.5);
  const rim = smooth(0.86, 0.9, r) * smooth(1.02, 0.97, r); h = lerp(h, 0.17, rim); d -= 0.55 * Math.exp(-(((r - 0.86) / 0.018) ** 2));
  if (r > 0.985) h = 0;
  return [h, clamp(d, 0.03)];
}
export function buildGolden(tx) {
  const G = new THREE.Group(), R = 0.46;
  const mat = new THREE.MeshStandardMaterial({ ...tx.gold, metalness: 0.86, roughness: 1.25, vertexColors: true, envMapIntensity: 0.55, color: 0xc9b78e });
  const face = sheet(170, 170, (u, v) => {
    const x = u * Math.sqrt(1 - (v * v) / 2), y = v * Math.sqrt(1 - (u * u) / 2), [h, d] = goldFace(x, y); // cuadrado → disco
    return { x: x * R, y: y * R, z: h * R + 0.05, c: [d, d * 0.95, d * 0.86] };
  });
  const back = paint(boxUV(new THREE.CylinderGeometry(R, R * 0.97, 0.11, 64).rotateX(Math.PI / 2), 1.4), [0.8, 0.78, 0.7]);
  const lug = paint(boxUV(new THREE.TorusGeometry(0.12, 0.055, 14, 32).translate(0, R + 0.09, 0), 1.4), [0.9, 0.87, 0.8]);
  const s = new THREE.Shape(); // cuello con muescas y paletón
  const pts = [[-0.24, 0.02], [-0.27, -0.12], [-0.2, -0.2], [-0.13, -0.17], [-0.12, -1.0], [-0.03, -1.12], [0.05, -1.05], [0.08, -0.98], [0.15, -0.93], [0.09, -0.86], [0.17, -0.78], [0.08, -0.7], [0.12, -0.63], [0.2, -0.57], [0.1, -0.48], [0.17, -0.4], [0.11, -0.3], [0.13, -0.17], [0.2, -0.2], [0.27, -0.12], [0.24, 0.02]];
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const shaft = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }).translate(0, -R + 0.06, -0.035);
  const groove = new THREE.BoxGeometry(0.035, 0.72, 0.012).translate(-0.05, -R - 0.52, 0.046);
  G.add(new THREE.Mesh(mergeGeometries([face, back, lug, paint(boxUV(shaft, 1.4), [0.95, 0.9, 0.82]), paint(boxUV(groove, 1.4), [0.25, 0.2, 0.12])].map(flat)), mat));
  for (const s of [-1, 1]) { // mirada muerta: globo apenas visible bajo el párpado
    const z = goldFace(0.33, 0.115)[0] * R + 0.05, eg = new THREE.SphereGeometry(1, 20, 12), a = new THREE.Mesh(eg, new THREE.MeshStandardMaterial({ color: 0x5d5238, roughness: 0.25 })), b = new THREE.Mesh(eg, new THREE.MeshStandardMaterial({ color: 0x050403, roughness: 0.06 }));
    a.scale.set(0.053, 0.0165, 0.012); b.scale.set(0.0165, 0.0155, 0.014); a.position.set(s * 0.33 * R, 0.118 * R, z + 0.003); b.position.copy(a.position); b.position.z += 0.002; G.add(a, b);
  }
  G.children[0].castShadow = true; G.userData.mat = mat; return G;
}

/* ---------- Tentáculos-mandíbula ---------- */
function waved(mat, amp) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.uT = wave.uT; s.uniforms.uAmp = amp;
    s.vertexShader = 'attribute float aT; attribute float aP; uniform float uT, uAmp;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float k = aT * aT * uAmp; transformed += vec3(sin(uT*2.3 + aP + aT*3.5)*.16, cos(uT*1.7 + aP*1.7 + aT*4.)*.2, sin(uT*1.3 + aP*2.3 + aT*3.)*.3) * k; }`);
  };
  mat.customProgramCacheKey = () => 'wave'; return mat;
}
function arms(sc, thick, seed) {
  const r = rng(seed), tubes = [], teeth = [];
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const y0 = 0.62 - i * 0.34, u = [0.95, 0.5, 0.2, 0.02, -0.12][i], k = [0.8, 1.02, 1, 0.95, 0.72][i], P = r() * 6.28;
    const c = new THREE.CatmullRomCurve3([V3(s * 0.5, y0, -0.15), V3(s * (0.95 * k + 0.1), y0 + u * 0.75, -0.05), V3(s * 1.55 * k, y0 + u, 0.12), V3(s * 2.02 * k, y0 + u * 0.55 - 0.18, 0.2), V3(s * 2.08 * k, y0 + u * 0.3 - 0.62, 0.28), V3(s * 1.72 * k, y0 + u * 0.2 - 0.85, 0.34)]);
    const N = 44, g = new THREE.TubeGeometry(c, N, 1, 9), p = g.attributes.position, fr = c.computeFrenetFrames(N), at = new Float32Array(p.count), ap = new Float32Array(p.count).fill(P);
    const rad = (t) => thick * lerp(1, 0.42, t) * (1 + 0.16 * Math.sin(t * 70)) * (t > 0.86 ? 1 + 0.9 * Math.sin(((t - 0.86) / 0.14) * Math.PI) : 1);
    for (let j = 0; j < p.count; j++) { const q = Math.floor(j / 10), t = q / N, o = c.getPointAt(Math.min(1, t)), R = rad(t); p.setXYZ(j, o.x + (p.getX(j) - o.x) * R, o.y + (p.getY(j) - o.y) * R, o.z + (p.getZ(j) - o.z) * R); at[j] = t; }
    g.computeVertexNormals(); g.setAttribute('aT', new THREE.BufferAttribute(at, 1)); g.setAttribute('aP', new THREE.BufferAttribute(ap, 1)); g.scale(sc, sc, sc); tubes.push(flat(g));
    const M = 26;
    for (let j = 2; j < M; j++) for (const w of [-1, 1]) { // dientes por la cara interior
      const t = (j + r() * 0.4) / M, o = c.getPointAt(t), tan = c.getTangentAt(t), inn = V3(tan.y * s, -tan.x * s, 0).normalize(), R = rad(t), L = thick * (0.75 + r() * 0.75) * lerp(1, 0.7, t);
      const dir = inn.clone().addScaledVector(V3(0, 0, 1), w * 0.42).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), dir), b = o.clone().addScaledVector(dir, R * 0.8 + L / 2);
      const tg = new THREE.ConeGeometry(thick * 0.17, L, 5).applyMatrix4(M4.compose(b, q, V3(1, 1, 1))), n = tg.attributes.position.count;
      tg.setAttribute('aT', new THREE.BufferAttribute(new Float32Array(n).fill(t), 1)); tg.setAttribute('aP', new THREE.BufferAttribute(new Float32Array(n).fill(P), 1)); tg.scale(sc, sc, sc); teeth.push(flat(tg));
    }
  }
  return [mergeGeometries(tubes), mergeGeometries(teeth)];
}
export const eyeTex = (iris, vein) => canvasTex(256, 256, (g) => {
  g.fillStyle = '#cfc4b4'; g.fillRect(0, 0, 256, 256); const r = rng(5); g.strokeStyle = vein; g.lineWidth = 1.3;
  for (let i = 0; i < 70; i++) { let a = r() * 6.28, d = 120; g.beginPath(); g.moveTo(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); while (d > 46) { d -= 9; a += (r() - 0.5) * 0.3; g.lineTo(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); } g.stroke(); }
  const q = g.createRadialGradient(128, 128, 8, 128, 128, 44); q.addColorStop(0, iris[0]); q.addColorStop(0.75, iris[1]); q.addColorStop(1, '#0a0605'); g.fillStyle = q; g.beginPath(); g.arc(128, 128, 44, 0, 7); g.fill();
  g.fillStyle = '#000'; g.beginPath(); g.arc(128, 128, 13, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(113, 112, 6, 0, 7); g.fill();
});
export const eyeball = (R, tex, o = {}) => { const g = new THREE.SphereGeometry(R, 28, 20), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, 0.5 + (p.getX(i) / R) * 0.5, 0.5 + (p.getY(i) / R) * 0.5); return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, color: 0x6e6a66, roughness: 0.12, metalness: 0, envMapIntensity: 0.4, ...o })); };

/* ---------- Centipede / Abyssal ---------- */
let at; const abyTex = () => at || (at = canvasTex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 6, 64, 64, 64); q.addColorStop(0, '#000'); q.addColorStop(0.12, '#ff9060'); q.addColorStop(0.34, '#ff2010'); q.addColorStop(0.42, '#200000'); q.addColorStop(1, '#5a0a06'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }));
export function buildMonster(tx, abyssal) {
  const G = new THREE.Group(), sc = abyssal ? 0.4 : 0.36;
  const half = (y) => (y > 0.72 ? lerp(0.98, 0.6, (y - 0.72) / 0.28) : y > 0.05 ? lerp(0.9, 0.98, (y - 0.05) / 0.67) : lerp(0.27, 0.9, smooth(-1.75, 0.05, y) ** 0.9));
  const mouthW = (y) => (y > 0.02 || y < -1.35 ? 0 : 0.62 * Math.sqrt(clamp((0.02 - y) / 0.22)) * smooth(-1.42, -0.1, y) ** 0.75);
  const ink = abyssal ? [0.75, 0.6, 0.42] : [1, 0.82, 0.8];
  const face = sheet(110, 170, (s, t) => {
    const y = t < 0 ? t * 1.6 : t, x = s * half(y), ed = 1 - Math.abs(s);
    let h = 0.3 * smooth(0, 0.35, ed) + 0.1 * e2(x, y, 0, 0.6, 0.6, 0.3), d = 1, red = 0;
    const lx = x + 0.4, ly = y - 0.4, lr = Math.hypot(lx, ly * 1.15), la = Math.atan2(ly, lx); // cuenca vacía en espiral
    const hole = smooth(0.34, 0.12, lr), swirl = Math.sin(la * 1 + lr * 34) * smooth(0.62, 0.3, lr) * smooth(0.08, 0.3, lr); h += 0.035 * swirl - 0.5 * hole; d *= (1 - 0.97 * hole) * (1 + 0.28 * swirl);
    const rx = x - 0.44, ry = y - 0.36, rr = Math.hypot(rx, ry), ring = Math.sin(rr * 46 + Math.atan2(ry, rx) * 2) * smooth(0.6, 0.35, rr) * smooth(0.2, 0.3, rr); h += 0.035 * ring - 0.3 * smooth(0.27, 0.16, rr) + 0.1 * Math.exp(-(((rr - 0.3) / 0.06) ** 2)); d *= (1 + 0.3 * ring) * (1 - 0.8 * smooth(0.29, 0.2, rr)); red += 0.5 * smooth(0.36, 0.24, rr);
    const w = mouthW(y), inside = w ? smooth(w + 0.02, w - 0.07, Math.abs(x)) * smooth(0.03, -0.05, y) : 0; h -= 0.75 * inside; d *= 1 - 0.975 * inside;
    const gum = w ? Math.exp(-(((Math.abs(x) - w - 0.03) / 0.05) ** 2)) : 0; h += 0.09 * gum; red += gum;
    const pull = Math.sin((x * 9 + Math.sin(y * 5) * 1.2) * 3) * smooth(0.5, 0.1, Math.abs(y - 0.06)) * (1 - inside); h += 0.022 * pull; d *= 1 + 0.2 * pull; // piel estirada
    if (abyssal) { const cr = Math.exp(-(((x - (0.02 + 0.12 * Math.sin(y * 9) + 0.05 * Math.sin(y * 23))) / 0.016) ** 2)) * smooth(0, 0.2, y); h -= 0.14 * cr; d *= 1 - 0.95 * cr; const c2 = Math.exp(-(((y - (0.72 - x * 0.35 + 0.05 * Math.sin(x * 19))) / 0.014) ** 2)); h -= 0.1 * c2; d *= 1 - 0.9 * c2; }
    h += 0.05 * (fbm(x * 0.5 + 2, y * 0.5 + 2, 10, 4, 8) - 0.5); if (ed < 0.01) h = 0; red = clamp(red);
    return { x: x * sc, y: y * sc, z: h * sc + 0.02, c: [d * ink[0], d * ink[1] * (1 - 0.72 * red), d * ink[2] * (1 - 0.72 * red)] };
  });
  const parts = [face], teeth = [], r = rng(abyssal ? 9 : 3);
  for (let i = 0; i < 26; i++) for (const s of [-1, 1]) {
    const y = -0.03 - i * 0.05, w = mouthW(y); if (!w) continue; const L = (0.12 + r() * 0.16) * smooth(-1.5, -0.2, y) + 0.05;
    teeth.push(flat(new THREE.ConeGeometry(0.028, L * 1.35, 6).rotateZ(s * (Math.PI / 2 + (i < 5 ? 0.85 : 0.25))).translate(s * (w - L * 0.42), y - (i < 5 ? L * 0.3 : 0), 0.1 + r() * 0.08)));
  }
  for (let i = 0; i < 9; i++) { const x = -0.36 + i * 0.09, L = 0.2 + r() * 0.16; teeth.push(flat(new THREE.ConeGeometry(0.03, L, 6).rotateX(Math.PI).translate(x, -0.1 - L / 2, 0.16))); }
  const bs = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const y = 1 - (i / 40) * 2.6; bs[i ? 'lineTo' : 'moveTo'](-half(y) * sc, y * sc); } for (let i = 40; i >= 0; i--) { const y = 1 - (i / 40) * 2.6; bs.lineTo(half(y) * sc, y * sc); }
  parts.push(paint(boxUV(new THREE.ExtrudeGeometry(bs, { depth: 0.1, bevelEnabled: false }).translate(0, 0, -0.085), 1.4), [0.6, 0.5, 0.5]));
  const K = (sd) => { // paletón: muescas a la derecha (y a la izquierda en la Abyssal)
    const s = new THREE.Shape(), a = 0.075; s.moveTo(-a, 0.3); s.lineTo(-a, -1.05); s.lineTo(0.0, -1.2); s.lineTo(a * 0.9, -1.03); s.lineTo(a, -0.86);
    for (const [y, w] of [[-0.86, 0.13], [-0.62, 0.17], [-0.38, 0.12]]) { s.lineTo(a + w, y + 0.01); s.lineTo(a + w, y + 0.15); s.lineTo(a, y + 0.16); s.lineTo(a, y + 0.2); } s.lineTo(a, 0.3);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 }).translate(0, 0, -0.035); if (sd < 0) g.rotateY(Math.PI); return g;
  };
  const sy = -1.38 * sc; parts.push(paint(boxUV(K(1).translate(0, sy, 0), 1.4), abyssal ? [0.7, 0.5, 0.35] : [0.95, 0.78, 0.76])); if (abyssal) parts.push(paint(boxUV(K(-1).scale(1.02, 0.96, 0.98).translate(0, sy - 0.02, 0), 1.4), [0.55, 0.42, 0.34]));
  const iron = new THREE.MeshStandardMaterial({ ...tx.bloodIron, vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 0.5, side: THREE.DoubleSide });
  const ivory = new THREE.MeshStandardMaterial({ color: 0x8f7454, roughness: 0.3 }), body = new THREE.Mesh(mergeGeometries(parts.map(flat)), iron); body.castShadow = true; G.add(body);
  G.add(new THREE.Mesh(mergeGeometries(teeth).scale(sc, sc, sc), ivory));
  const eye = abyssal ? eyeball(0.155 * sc * 1.25, eyeTex(['#ff5030', '#c00808'], '#a00'), { emissive: 0xff2a14, emissiveMap: abyTex(), emissiveIntensity: 1.5 }) : eyeball(0.19 * sc * 1.2, eyeTex(['#93a7a0', '#33463f'], '#9a1a12'));
  eye.position.set(0.44 * sc, 0.36 * sc, 0.17 * sc + 0.02); G.add(eye);
  const blk = new THREE.MeshBasicMaterial({ color: 0x020001 }), ms = new THREE.Shape(); for (let i = 0; i <= 28; i++) { const y = 0.0 - i * 0.05; ms[i ? 'lineTo' : 'moveTo'](Math.max(0, mouthW(y) - 0.02) * sc, y * sc); } for (let i = 28; i >= 0; i--) { const y = 0.0 - i * 0.05; ms.lineTo(-Math.max(0, mouthW(y) - 0.02) * sc, y * sc); }
  const mo = new THREE.Mesh(new THREE.ShapeGeometry(ms), blk); mo.position.z = 0.055; const so = new THREE.Mesh(new THREE.CircleGeometry(0.17 * sc, 24), blk); so.position.set(-0.4 * sc, 0.4 * sc, 0.075); G.add(mo, so);
  const [tg, th] = arms(sc, abyssal ? 0.17 : 0.13, abyssal ? 4 : 2), amp = { value: 1 };
  const am = new THREE.Mesh(tg, waved(new THREE.MeshStandardMaterial({ ...tx.flesh, color: abyssal ? 0x8a6a70 : 0xffffff, roughness: 0.9, metalness: 0 }), amp)); am.castShadow = true; G.add(am);
  G.add(new THREE.Mesh(th, waved(new THREE.MeshStandardMaterial({ color: 0x9c8262, roughness: 0.28 }), amp)));
  if (abyssal) { G.add(drips()); const l = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xff2010, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55 })); l.scale.setScalar(0.55); l.position.copy(eye.position).z += 0.12; G.add(l); }
  G.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); G.userData = { eye, amp, iron }; return G;
}
let gt; export const glowTex = () => gt || (gt = canvasTex(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(0.25, 'rgba(255,255,255,.4)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }));
function drips() { // icor goteando, animado en GPU
  const n = 60, r = rng(8), g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), a = new Float32Array(n);
  for (let i = 0; i < n; i++) { p[i * 3] = (r() - 0.5) * 1.6; p[i * 3 + 1] = 0.4 - r() * 0.7; p[i * 3 + 2] = r() * 0.15; a[i] = r(); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(a, 1));
  const o = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: wave, transparent: true, vertexShader: 'attribute float aS;uniform float uT;void main(){float k=fract(uT*.5+aS*7.);vec3 p=position;p.y-=k*k*2.2;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=14./gl_Position.w;}', fragmentShader: 'void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(.035,.002,.006,.9);}' })); o.frustumCulled = false; return o;
}

/* ---------- El Caminante: ojo vivo, tres patas y paletón ---------- */
export function buildWalker(tx) {
  const G = new THREE.Group(), head = new THREE.Group(), r = rng(12); head.position.y = 2.6; G.add(head);
  const skin = new THREE.MeshStandardMaterial({ ...tx.flesh, map: null, color: 0xffffff, vertexColors: true, roughness: 0.62, metalness: 0, envMapIntensity: 0.5 }), bone = new THREE.MeshStandardMaterial({ color: 0x8d7f68, roughness: 0.35 });
  const add = (g, m, p = G) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; p.add(o); return o; };
  // Cráneo de carne: cuenca hundida, pliegues alrededor del ojo, venas y poros
  const g = new THREE.SphereGeometry(1, 190, 140), p = g.attributes.position, uv = g.attributes.uv, c = new Float32Array(p.count * 3), R = 0.62;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = uv.getX(i) % 1, v = uv.getY(i), ex = Math.atan2(x, z), ey = Math.asin(clamp(y, -1, 1)), k = z > 0 ? 1 : 0;
    const q = Math.hypot(ex / 0.66, (ey - 0.02 + ex * 0.12) / (0.4 * (1 - 0.32 * Math.min(1, Math.abs(ex) / 0.66) ** 2))) + (1 - k) * 9, hole = smooth(1.0, 0.86, q), rim = Math.exp(-(((q - 1.1) / 0.13) ** 2)), fold = Math.sin(q * 27 + fbm(u, v, 9, 3, 2) * 7) * smooth(2.5, 1.2, q) * smooth(1.0, 1.15, q);
    const n = fbm(u, v, 5, 4, 4), f = fbm(u, v, 34, 3, 9), vn = Math.abs(fbm(u, v, 8, 4, 21) - 0.5), vein = smooth(0.022, 0.004, vn) * smooth(0.9, 1.3, q), un = smooth(-0.72, -0.9, y);
    const brow = Math.exp(-(((ey - 0.62 + ex * 0.1) / 0.16) ** 2)) * Math.exp(-((ex / 0.7) ** 2)) * k;
    const h = 1 + 0.12 * (n - 0.5) + 0.03 * (f - 0.5) + 0.075 * rim + 0.017 * fold + 0.07 * brow + 0.02 * vein - 0.42 * hole - 0.4 * un; p.setXYZ(i, x * R * h, y * R * h * 1.04, z * R * h);
    const d = clamp(0.62 + (n - 0.5) * 0.7 + (f - 0.5) * 0.5 + 0.17 * fold - 0.75 * hole - 0.5 * un - 0.22 * smooth(1.5, 1.05, q)), red = clamp(0.7 * smooth(1.45, 0.95, q) + 0.75 * vein + 0.5 * un); c.set([d * 0.86, d * 0.79 * (1 - 0.6 * red), d * 0.71 * (1 - 0.65 * red)], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 7, uv.getY(i) * 4); const hs = skin.clone(); hs.normalScale = new THREE.Vector2(0.4, 0.4); add(g, hs, head);
  // Globo ocular húmedo con párpados que cierran
  const E = new THREE.Group(); E.position.set(0, 0.015, 0.2); head.add(E); const eye = eyeball(0.375, eyeTex(['#c9b27a', '#3d2f18'], '#a3160e'), { color: 0xb9b2a8, roughness: 0.06, envMapIntensity: 1 }); E.add(eye);
  const lids = [1, -1].map((s) => { const q = new THREE.SphereGeometry(0.392, 48, 16, 0, 6.2832, 0, Math.PI / 2), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const e = P.getY(i) / 0.392, w = 1 + 0.012 * Math.sin(e * 46) + 0.05 * Math.exp(-((e / 0.07) ** 2)); P.setXYZ(i, P.getX(i) * w, P.getY(i) * w, P.getZ(i) * w); } q.computeVertexNormals(); paint(q, [0.5, 0.31, 0.27]); const m = skin.clone(); m.side = THREE.DoubleSide; const o = add(q, m, E); o.userData.s = s; return o; });
  // Boca inferior: corona de dientes de donde sale el paletón
  const teeth = []; for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283, o = i % 2, L = (o ? 0.13 : 0.2) + r() * 0.07, k = o ? 0.15 : 0.22; teeth.push(flat(new THREE.ConeGeometry(0.022, L, 7).rotateX(Math.PI).translate(0, -L / 2, 0).rotateX(0.35 - o * 0.1).rotateY(-a + Math.PI / 2).translate(Math.cos(a) * k, -0.5, Math.sin(a) * k))); } add(mergeGeometries(teeth), bone, head);
  // Llave de hierro oxidado
  const K = new THREE.Group(); K.position.y = -0.4; head.add(K); const bit = new THREE.Shape(); [[0.02, -0.72], [0.34, -0.7], [0.34, -0.8], [0.22, -0.81], [0.22, -0.88], [0.37, -0.89], [0.37, -1.0], [0.25, -1.01], [0.25, -1.08], [0.33, -1.09], [0.33, -1.2], [0.02, -1.22]].forEach(([x, y], i) => bit[i ? 'lineTo' : 'moveTo'](x, y));
  const cy = (a, b, l, y) => new THREE.CylinderGeometry(a, b, l, 20, 6).translate(0, y, 0), iron = [cy(0.062, 0.056, 1.3, -0.62), cy(0.09, 0.09, 0.05, -0.32), cy(0.082, 0.082, 0.035, -0.4), cy(0.078, 0.078, 0.04, -0.66), cy(0.056, 0.012, 0.13, -1.33), new THREE.ExtrudeGeometry(bit, { depth: 0.05, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }).translate(0, 0, -0.025)];
  add(mergeGeometries(iron.map((q) => paint(boxUV(flat(q), 1.6), [0.85, 0.72, 0.66]))), new THREE.MeshStandardMaterial({ ...tx.bloodIron, vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 0.7 }), K);
  // Patas: muslo tendinoso, rodilla en punta, caña fina y garras
  const tube = (P, N, S, rad, col) => { const cv = new THREE.CatmullRomCurve3(P), q = new THREE.TubeGeometry(cv, N, 1, S), a = q.attributes.position, cl = new Float32Array(a.count * 3); for (let j = 0; j < a.count; j++) { const i = Math.floor(j / (S + 1)), t = i / N, o = cv.getPointAt(t), an = ((j % (S + 1)) / S) * 6.283, nz = fbm(t, (an / 6.283) % 1, 10, 3, 6), w = rad(t) * (1 + 0.13 * Math.sin(an * 5 + t * 9) + 0.35 * (nz - 0.5)); a.setXYZ(j, o.x + (a.getX(j) - o.x) * w, o.y + (a.getY(j) - o.y) * w, o.z + (a.getZ(j) - o.z) * w); const d = clamp((0.5 + (nz - 0.5) * 0.9 + 0.13 * Math.sin(an * 5 + t * 9)) * col(t)); cl.set([d * 0.82, d * 0.7, d * 0.62], j * 3); } q.setAttribute('color', new THREE.BufferAttribute(cl, 3)); q.computeVertexNormals(); return boxUV(flat(q), 1.2); };
  const legs = [[-1.55, 0.45], [1.75, 0.35], [0.3, -1.75]].map(([x, z], n) => {
    const L = new THREE.Group(), l = Math.hypot(x, z), dx = x / l, dz = z / l, A = (k, y) => V3(dx * k, y, dz * k), kn = 1.05 + n * 0.06, ky = 2.75 + (n % 2) * 0.16, parts = [], horn = []; G.add(L);
    parts.push(tube([A(0.3, 2.42), A(0.62, 2.52), A(kn, ky), A(kn + 0.16, ky - 0.32), A(l - 0.12, 1.2), A(l + 0.02, 0.5), A(l - 0.04, 0.13)], 90, 14, (t) => lerp(0.17, 0.052, smooth(0, 0.42, t)) + 0.055 * Math.exp(-(((t - 0.29) / 0.035) ** 2)) + 0.045 * Math.exp(-(((t - 0.5) / 0.09) ** 2)) + 0.03 * smooth(0.93, 1, t), (t) => lerp(1.15, 0.55, smooth(0.25, 0.95, t))));
    for (let i = 0; i < 4; i++) { const a = Math.atan2(dz, dx) + [-0.75, 0, 0.75, Math.PI][i], u = Math.cos(a), w = Math.sin(a), b = A(l - 0.04, 0.1), k = i === 3 ? 0.6 : 1; parts.push(tube([b, V3(b.x + u * 0.12 * k, 0.17, b.z + w * 0.12 * k), V3(b.x + u * 0.25 * k, 0.09, b.z + w * 0.25 * k)], 14, 9, (t) => 0.05 - 0.018 * t + 0.014 * Math.sin(t * 9), () => 0.6)); horn.push(flat(new THREE.ConeGeometry(0.034, 0.22, 8).translate(0, 0.08, 0).rotateZ(-2.05).rotateY(-a).translate(b.x + u * 0.25 * k, 0.09, b.z + w * 0.25 * k))); }
    for (let i = 0; i < 5; i++) { const t = i / 4, b = A(kn + 0.05 + t * 0.2, ky + 0.06 - t * 0.5); horn.push(flat(new THREE.ConeGeometry(0.026, 0.26 - t * 0.14, 7).translate(0, 0.1, 0).rotateZ(-0.75 - t * 0.5).rotateY(-Math.atan2(dz, dx)).translate(b.x, b.y, b.z))); }
    add(mergeGeometries(parts), skin, L); add(mergeGeometries(horn), bone, L); return L;
  });
  // Nervios colgantes
  const ten = [], amp = { value: 0.55 }; for (let i = 0; i < 9; i++) { const a = r() * 6.28, k = 0.24 + r() * 0.12, l = 0.4 + r() * 0.7, q = tube([V3(Math.cos(a) * k, -0.42, Math.sin(a) * k), V3(Math.cos(a) * k * 1.25, -0.5 - l * 0.4, Math.sin(a) * k * 1.25), V3(Math.cos(a) * k * 1.1, -0.5 - l, Math.sin(a) * k * 1.1)], 22, 6, (t) => 0.022 * (1 - t * 0.75), () => 0.55), n = q.attributes.position.count, at2 = new Float32Array(n), P = r() * 6; for (let j = 0; j < n; j++) at2[j] = clamp((-0.42 - q.attributes.position.getY(j)) / 1.1); q.setAttribute('aT', new THREE.BufferAttribute(at2, 1)); q.setAttribute('aP', new THREE.BufferAttribute(new Float32Array(n).fill(P), 1)); ten.push(q); } add(mergeGeometries(ten), waved(skin.clone(), amp), head);
  /** Vida: parpadea, busca con la mirada y descarga el peso de pata en pata */
  G.userData = { head, legs, tick(t) { const b = Math.max(0, 1 - Math.abs(((t + 1.2) % 5.3) - 0.14) / 0.13), s = Math.floor(t * 0.8), h = (n) => (Math.sin(n * 91.7) * 4375.5) % 1, f = smooth(0, 0.12, (t * 0.8) % 1); lids[0].rotation.set(lerp(-0.42, 0.1, b), 0, -0.1); lids[1].rotation.set(lerp(Math.PI + 0.4, Math.PI + 0.02, b), 0, -0.1); eye.rotation.y = lerp(h(s), h(s + 1), f) * 0.3; eye.rotation.x = lerp(h(s + 40), h(s + 41), f) * 0.14; K.rotation.set(Math.sin(t * 0.8) * 0.06, Math.sin(t * 0.37) * 0.3 + 0.35, Math.sin(t * 1.1) * 0.08); legs.forEach((l, i) => { l.rotation.z = Math.sin(t * 0.9 + i * 2.1) * 0.012; l.rotation.x = Math.cos(t * 0.7 + i * 1.7) * 0.012; }); } }; G.userData.tick(2); return G;
}

/* ---------- Tripulación ---------- */
const limbG = (a, b, r1, r2) => { const d = V3(...b).sub(V3(...a)), L = d.length(), g = new THREE.CylinderGeometry(r2, r1, L, 10, 1), q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()); const mid = V3(...a).add(V3(...b)).multiplyScalar(0.5); g.applyMatrix4(M4.compose(mid, q, V3(1, 1, 1))); return [flat(g), flat(new THREE.SphereGeometry(r1 * 1.04, 10, 8).translate(...a)), flat(new THREE.SphereGeometry(r2 * 1.04, 10, 8).translate(...b))]; };
const nameTex = (n) => canvasTex(256, 64, (g) => { g.fillStyle = '#15171a'; g.fillRect(0, 0, 256, 64); g.strokeStyle = '#a89c7c'; g.strokeRect(4, 4, 248, 56); g.fillStyle = '#c8bb95'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.fillText(n, 128, 44, 236); });
/** Cadáver con traje; casco opaco. pose: 'sit' (contra una pared, mirando +z) | 'lie' (boca arriba, cabeza en +z) | 'hang' (traje vacío) */
export function buildSuit(tx, name, pose, color = 0xb9b5aa) {
  const G = new THREE.Group(), F = [], B = [];
  const S = { sit: { hip: [0, 0.22, 0], ch: [0.02, 0.72, -0.12], hd: [0.08, 1.0, 0.04], kn: [[-0.2, 0.2, 0.52], [0.24, 0.46, 0.42]], ft: [[-0.3, 0.09, 0.98], [0.26, 0.09, 0.72]], el: [[-0.42, 0.42, 0.05], [0.42, 0.44, 0]], ha: [[-0.4, 0.1, 0.3], [0.24, 0.3, 0.3]] }, lie: { hip: [0, 0.17, 0], ch: [0.05, 0.2, 0.52], hd: [0.13, 0.2, 0.9], kn: [[-0.2, 0.34, -0.42], [0.2, 0.12, -0.5]], ft: [[-0.36, 0.09, -0.8], [0.3, 0.09, -0.98]], el: [[-0.46, 0.1, 0.42], [0.5, 0.1, 0.72]], ha: [[-0.56, 0.08, 0.05], [0.72, 0.08, 1.02]] }, hang: { hip: [0, 1.0, 0], ch: [0, 1.5, 0], hd: [0, 1.88, 0.02], kn: [[-0.13, 0.55, 0.03], [0.13, 0.55, 0.03]], ft: [[-0.14, 0.1, 0], [0.14, 0.1, 0]], el: [[-0.36, 1.3, 0], [0.36, 1.3, 0]], ha: [[-0.4, 0.95, 0.07], [0.4, 0.95, 0.07]] } }[pose];
  const [cx, cy, cz] = S.ch; F.push(...limbG(S.hip, S.ch, 0.17, 0.21));
  for (const i of [0, 1]) { const s = i ? 1 : -1; F.push(...limbG([S.hip[0] + s * 0.1, S.hip[1], S.hip[2]], S.kn[i], 0.115, 0.09), ...limbG(S.kn[i], S.ft[i], 0.09, 0.08), ...limbG([cx + s * 0.22, cy + (pose === 'lie' ? 0 : 0.05), cz + (pose === 'lie' ? 0.05 : 0)], S.el[i], 0.09, 0.072), ...limbG(S.el[i], S.ha[i], 0.07, 0.058)); B.push(flat(new THREE.SphereGeometry(0.075, 10, 8).scale(1, 0.7, 1.2).translate(...S.ha[i])), flat(new THREE.BoxGeometry(0.13, 0.1, 0.27).translate(S.ft[i][0], S.ft[i][1] - 0.02, S.ft[i][2] + (pose === 'lie' ? -0.03 : 0.05)))); }
  B.push(flat(new THREE.BoxGeometry(0.36, pose === 'lie' ? 0.16 : 0.46, pose === 'lie' ? 0.46 : 0.17).translate(cx, pose === 'lie' ? 0.06 : cy, cz - (pose === 'lie' ? 0 : 0.22))));
  if (pose !== 'lie') { const [hx, hy, hz] = S.hd, ring = (r, t, x, y, z) => B.push(flat(new THREE.TorusGeometry(r, t, 8, 24).rotateX(Math.PI / 2).translate(x, y, z))); ring(0.125, 0.028, (hx + cx) / 2, hy - 0.15, (hz + cz) / 2); ring(0.185, 0.022, S.hip[0], S.hip[1] + 0.08, S.hip[2]); B.push(flat(new THREE.BoxGeometry(0.22, 0.15, 0.09).translate(cx, cy - 0.16, cz + 0.2)), flat(new THREE.BoxGeometry(0.035, 0.42, 0.03).translate(cx - 0.13, cy, cz + 0.2)), flat(new THREE.BoxGeometry(0.035, 0.42, 0.03).translate(cx + 0.13, cy, cz + 0.2))); for (const q of [...S.kn, ...S.ha]) B.push(flat(new THREE.TorusGeometry(0.085, 0.018, 8, 18).translate(...q))); }
  const f = new THREE.Mesh(boxUV(mergeGeometries(F), 1.6), new THREE.MeshStandardMaterial({ ...tx.fabric, color })), b = new THREE.Mesh(boxUV(mergeGeometries(B), 1), new THREE.MeshStandardMaterial({ ...tx.dark, color: 0x999999 }));
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.165, 24, 18), new THREE.MeshStandardMaterial({ color: 0x4c4a44, roughness: 0.45 })), vis = new THREE.Mesh(new THREE.SphereGeometry(0.169, 24, 14, 0.5, 2.15, 0.95, 1.1), new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.06, metalness: 0.6 }));
  const hg = new THREE.Group(); hg.add(h, vis); hg.position.set(...S.hd); if (pose === 'sit') hg.rotation.set(0.6, 0.2, 0.3); if (pose === 'lie') hg.rotation.set(-1.1, 0.5, 0); G.add(f, b, hg);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.06), new THREE.MeshStandardMaterial({ map: nameTex(name), roughness: 0.8 })); if (pose === 'lie') { tag.rotation.x = -Math.PI / 2; tag.rotation.z = Math.PI; tag.position.set(cx, cy + 0.222, cz); } else tag.position.set(cx, cy + 0.02, cz + 0.225); G.add(tag);
  G.traverse((o) => { o.castShadow = true; }); return G;
}
export function buildClone(tx, name, hair, suit) {
  const G = new THREE.Group(), cloth = new THREE.MeshStandardMaterial({ ...tx.fabric, color: suit }), skin = new THREE.MeshStandardMaterial({ color: 0x33271f, roughness: 0.7 }), hm = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.95 });
  const el = (r, sx, sy, sz, x, y, z) => flat(new THREE.SphereGeometry(r, 18, 14).scale(sx, sy, sz).translate(x, y, z)), F = [el(0.2, 1.02, 1.3, 0.62, 0, 1.24, 0), el(0.2, 0.84, 1.1, 0.6, 0, 1.03, 0), el(0.12, 1.75, 0.55, 0.75, 0, 1.4, -0.01), el(0.15, 1.05, 0.9, 0.8, 0, 0.93, -0.01)];
  for (const s of [-1, 1]) F.push(...limbG([s * 0.09, 0.95, 0], [s * 0.1, 0.5, 0.02], 0.09, 0.068), ...limbG([s * 0.1, 0.5, 0.02], [s * 0.1, 0.06, -0.02], 0.066, 0.05), ...limbG([s * 0.2, 1.4, 0], [s * 0.26, 1.14, 0.05], 0.068, 0.055), ...limbG([s * 0.26, 1.14, 0.05], [s * 0.1, 1.2, 0.24], 0.052, 0.04));
  const body = new THREE.Mesh(boxUV(mergeGeometries(F), 1.6), cloth); G.add(body);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.065), new THREE.MeshStandardMaterial({ map: nameTex(name), roughness: 0.9 })); tag.position.set(0, 1.3, -0.13); tag.rotation.y = Math.PI; G.add(tag);
  const head = new THREE.Group(); head.position.y = 1.52; G.add(head); const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.16, 12), skin); head.add(neck);
  const gore = new THREE.MeshStandardMaterial({ ...tx.flesh, color: 0xb05048, roughness: 0.8, side: THREE.DoubleSide }), halves = [], inner = new THREE.Group(); inner.position.set(0, 0.17, 0); head.add(inner);
  for (const s of [-1, 1]) { // media cabeza; la cara mira a +z
    const p = new THREE.Group(); p.position.set(0, 0.17, -0.07); const a = s > 0 ? Math.PI / 2 : -Math.PI / 2;
    const mk = (r, m, t0, tl) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 18, a, Math.PI, t0, tl), m); o.scale.set(0.86, 1.18, 1); o.position.z = 0.07; o.castShadow = true; return o; };
    p.add(mk(0.112, skin, 0, Math.PI), mk(0.109, gore, 0, Math.PI)); hm.side = THREE.DoubleSide; const h = mk(0.121, hm, 0, 1.75); h.rotation.x = -0.5; p.add(h);
    const ey = new THREE.Mesh(new THREE.SphereGeometry(0.021, 10, 8), new THREE.MeshBasicMaterial({ color: 0x020202 })); ey.position.set(s * 0.041, 0.018, 0.166); p.add(ey); const mo = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.007, 0.012), ey.material); mo.position.set(s * 0.016, -0.062, 0.163); p.add(mo); head.add(p); halves.push(p);
  }
  const iv = new THREE.MeshStandardMaterial({ color: 0x8f7454, roughness: 0.3 }), ir = new THREE.MeshStandardMaterial({ ...tx.bloodIron, roughness: 1, metalness: 1 }), T = [];
  for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283; T.push(flat(new THREE.ConeGeometry(0.009, 0.06, 5).rotateZ(a + Math.PI / 2 + Math.PI).translate(Math.cos(a) * 0.062, Math.sin(a) * 0.088, 0.05))); T.push(flat(new THREE.ConeGeometry(0.007, 0.05, 5).rotateZ(a + Math.PI / 2 + Math.PI).translate(Math.cos(a + 0.14) * 0.05, Math.sin(a + 0.14) * 0.074, 0.02))); }
  inner.add(new THREE.Mesh(mergeGeometries(T), iv), new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 8, 26).scale(0.9, 1.25, 1), ir)); const sh = new THREE.Mesh(boxUV(new THREE.BoxGeometry(0.035, 0.3, 0.02)), ir); sh.position.set(0, -0.22, 0.03); const b1 = new THREE.Mesh(boxUV(new THREE.BoxGeometry(0.06, 0.04, 0.02)), ir), b2 = b1.clone(); b1.position.set(0.04, -0.32, 0.03); b2.position.set(0.04, -0.25, 0.03); inner.add(sh, b1, b2); inner.visible = false;
  G.traverse((o) => { if (o.isMesh) o.castShadow = true; }); G.userData = { head, halves, inner, body }; return G;
}

const patchTex = () => canvasTex(96, 96, (g) => { g.fillStyle = '#16305f'; g.fillRect(0, 0, 96, 96); g.fillStyle = '#c98f4a'; g.beginPath(); g.arc(48, 52, 26, 0, 7); g.fill(); g.fillStyle = '#8a5426'; for (const y of [42, 52, 62]) g.fillRect(24, y, 48, 4); g.fillStyle = '#fff'; g.font = 'bold 15px Arial'; g.textAlign = 'center'; g.fillText('2011', 48, 20); });
/** Tripulante vivo: traje blanco, casco con visor dorado (sin rostro) y extremidades articuladas. Mira a +z. */
export function buildCrew(tx, name, col) {
  const G = new THREE.Group(), cloth = new THREE.MeshStandardMaterial({ ...tx.fabric, color: 0x9d9a91 }), band = new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 }), trim = new THREE.MeshStandardMaterial({ ...tx.dark, color: 0xa8adb2 }), P = [];
  const part = (F, B, par, x, y, z) => { const p = new THREE.Group(); p.position.set(x, y, z); p.add(new THREE.Mesh(boxUV(mergeGeometries(F), 1.6), cloth)); if (B.length) p.add(new THREE.Mesh(boxUV(mergeGeometries(B), 1), trim)); par.add(p); return p; };
  const ring = (r, t, y) => flat(new THREE.TorusGeometry(r, t, 8, 22).rotateX(Math.PI / 2).translate(0, y, 0)), bx = (w, h, d, x, y, z) => flat(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
  const body = part([...limbG([0, 0, 0], [0, 0.42, 0], 0.205, 0.225), ...limbG([-0.2, 0.44, 0], [0.2, 0.44, 0], 0.1, 0.1)], [bx(0.38, 0.52, 0.18, 0, 0.3, -0.26), ring(0.212, 0.024, 0.03), ring(0.13, 0.028, 0.56), bx(0.24, 0.16, 0.09, 0, 0.22, 0.2), bx(0.03, 0.44, 0.03, -0.13, 0.32, 0.19), bx(0.03, 0.44, 0.03, 0.13, 0.32, 0.19)], G, 0, 0.98, 0);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.06), new THREE.MeshStandardMaterial({ map: nameTex(name), roughness: 0.8 })); tag.position.set(0, 0.38, 0.222); body.add(tag); const pt = new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), new THREE.MeshStandardMaterial({ map: patchTex(), roughness: 0.8 })); pt.position.set(0.16, 0.46, 0.185); pt.rotation.y = 0.35; body.add(pt);
  const head = new THREE.Group(); head.position.set(0, 0.7, 0.01); body.add(head); head.add(new THREE.Mesh(new THREE.SphereGeometry(0.175, 26, 20), new THREE.MeshPhysicalMaterial({ color: 0x9f9c93, roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.1 })), new THREE.Mesh(new THREE.SphereGeometry(0.18, 26, 16, 0.42, 2.3, 0.9, 1.15), new THREE.MeshStandardMaterial({ color: 0xc98a2c, roughness: 0.08, metalness: 1, envMapIntensity: 1.5 })));
  const lamp = new THREE.MeshBasicMaterial({ color: 0xdff0ff }); for (const q of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.05, 12).rotateX(Math.PI / 2), lamp); l.position.set(q * 0.16, 0.09, 0.08); head.add(l); }
  const arm = [], leg = []; for (const q of [-1, 1]) {
    const a = part(limbG([0, 0, 0], [0, -0.28, 0], 0.102, 0.086), [ring(0.088, 0.015, -0.27)], body, q * 0.27, 0.44, 0), f = part(limbG([0, 0, 0], [0, -0.25, 0], 0.086, 0.068), [ring(0.064, 0.016, -0.24), flat(new THREE.SphereGeometry(0.062, 12, 9).scale(0.8, 1.25, 1).translate(0, -0.32, 0.01))], a, 0, -0.28, 0); a.userData.f = f; arm.push(a); const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.103, 0.1, 0.05, 20, 1, true), band); bd.position.y = -0.13; a.add(bd);
    const l = part(limbG([0, 0, 0], [0, -0.44, 0], 0.138, 0.108), [], G, q * 0.105, 0.97, 0), h = part(limbG([0, 0, 0], [0, -0.38, 0], 0.106, 0.095), [ring(0.092, 0.016, 0), bx(0.14, 0.12, 0.29, 0, -0.46, 0.04)], l, 0, -0.44, 0); l.userData.f = h; leg.push(l); const bl = new THREE.Mesh(new THREE.CylinderGeometry(0.129, 0.125, 0.05, 20, 1, true), band); bl.position.y = -0.2; l.add(bl); }
  G.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); G.visible = false; G.userData = { body, head, arm, leg }; return G;
}
/** Bichito amarillo que parece inofensivo */
export function buildGubby() {
  const G = new THREE.Group(), y = new THREE.MeshStandardMaterial({ color: 0xe0a818, roughness: 0.35, emissive: 0x3a2400 }), k = new THREE.MeshBasicMaterial({ color: 0x050302 }), b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 18), y); b.scale.set(1.15, 0.92, 1); G.add(b);
  for (const q of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), k); e.position.set(q * 0.06, 0.04, 0.138); G.add(e); const f = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), y); f.position.set(q * 0.09, -0.13, 0.05); G.add(f); } const m = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 14, Math.PI).rotateZ(Math.PI), k); m.position.set(0, -0.01, 0.152); G.add(m); G.traverse((o) => (o.castShadow = true)); return G;
}
