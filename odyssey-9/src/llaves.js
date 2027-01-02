// Llaves de la Tierra: Zancudas (con patas), Quietas (solo se mueven si no las miras), Colgadas (caen de los cables) y Llavecitas (enjambre que huye de la luz).
import * as THREE from 'three';
import * as A from './audio.js';
import { clamp, damp, lerp, smooth, fbm, rng, angDiff } from './util.js';
import { boxUV, flat, paint, eyeball, eyeTex } from './entities.js';
import { Asoma } from './susto.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, UP = V3(0, 1, 0), RUST = [0.8, 0.62, 0.52], MEAT = [0.52, 0.2, 0.17], BONE = [0.78, 0.7, 0.54], DARK = [0.012, 0.008, 0.008];
export const cyl = (a, b, l, y, n = 12) => new THREE.CylinderGeometry(a, b, l, n, 5).translate(0, y, 0);
/** Deforma con ruido para que nada se vea liso ni nuevo */
export const rough = (g, k, f = 3) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + (fbm(x * 0.4 + 0.5 + z * 0.3, y * 0.4 + 0.5 + z * 0.2, f * 4, 3, 7) - 0.5) * k; p.setXYZ(i, x * n, y, z * n); } g.computeVertexNormals(); return g; };
export const tint = (g, c) => { g = flat(g); paint(g, c); const p = g.attributes.position, q = g.attributes.color; for (let i = 0; i < p.count; i++) { const k = 0.6 + 0.8 * fbm(p.getX(i) * 0.5 + 0.5 + p.getZ(i) * 0.4, p.getY(i) * 0.5 + 0.5, 18, 3, 3); q.setXYZ(i, c[0] * k, c[1] * k, c[2] * k); } return boxUV(g, 1.8); };
export const strand = (pts, r, n = 18, m = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V3(...p))), n, r, m);
const BIT = [[0.02, -0.72], [0.34, -0.7], [0.34, -0.8], [0.22, -0.81], [0.22, -0.88], [0.37, -0.89], [0.37, -1.0], [0.25, -1.01], [0.25, -1.08], [0.33, -1.09], [0.33, -1.2], [0.02, -1.22]];
const bit = (k = 1) => { const s = new THREE.Shape(); BIT.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x * k, y)); return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }).translate(0, 0, -0.025); };

/** Cuerpo de llave viva: anillo con un ojo dentro, dientes hacia adentro y paletón. Centro del anillo en el origen. */
function bodyGeo() {
  const L = [tint(rough(new THREE.TorusGeometry(0.36, 0.09, 16, 44).scale(1, 1.12, 1.1), 0.5), RUST), tint(rough(cyl(0.085, 0.062, 0.98, -0.92), 0.5), RUST), tint(bit(1.15), RUST)], r = rng(31); for (const [y, a] of [[-0.47, 0.13], [-0.55, 0.11], [-0.86, 0.1]]) L.push(tint(cyl(a, a, 0.05, y, 18), RUST)); L.push(tint(cyl(0.06, 0.004, 0.3, -1.5), RUST));
  for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283 + r() * 0.1, l = 0.11 + r() * 0.09; L.push(tint(new THREE.ConeGeometry(0.02, l, 7).rotateZ(PI).translate(0, 0.33 - l / 2, 0.075).rotateZ(a).scale(1, 1.12, 1), BONE)); }
  for (let i = 0; i < 15; i++) { const a = r() * 6.28, b = a + (r() - 0.5) * 0.9; L.push(tint(strand([[Math.cos(a) * 0.35, Math.sin(a) * 0.38, 0.02], [Math.cos((a + b) / 2) * 0.26, Math.sin((a + b) / 2) * 0.28, 0.09], [Math.cos(b) * 0.17, Math.sin(b) * 0.17, 0.1]], 0.012 + r() * 0.012, 10, 5), MEAT)); }
  for (let i = 0; i < 9; i++) { const a = r() * 6.28; L.push(tint(strand([[Math.cos(a) * 0.09, -0.42, Math.sin(a) * 0.09], [Math.cos(a) * 0.13, -0.6, Math.sin(a) * 0.13], [Math.cos(a + 0.5) * 0.1, -0.75 - r() * 0.6, Math.sin(a + 0.5) * 0.1]], 0.011, 12, 5), MEAT)); } return mergeGeometries(L);
}
/** Huesos de pata de longitud 1 sobre +y */
function boneGeo(shin) {
  const L = []; if (shin) { L.push(tint(rough(cyl(0.012, 0.075, 1, 0.5, 9), 0.7), RUST), tint(new THREE.SphereGeometry(0.095, 12, 9), MEAT)); for (let i = 0; i < 5; i++) L.push(tint(new THREE.ConeGeometry(0.02, 0.2 - i * 0.02, 6).rotateZ(-1.0).translate(0.1, 0.12 + i * 0.14, 0).rotateY(i * 2.2), BONE)); }
  else { L.push(tint(rough(cyl(0.07, 0.095, 1, 0.5, 10), 0.8), MEAT)); for (let i = 0; i < 4; i++) L.push(tint(strand([[Math.cos(i * 1.6) * 0.09, 0, Math.sin(i * 1.6) * 0.09], [Math.cos(i * 1.6 + 0.6) * 0.1, 0.5, Math.sin(i * 1.6 + 0.6) * 0.1], [Math.cos(i * 1.6 + 1) * 0.07, 1, Math.sin(i * 1.6 + 1) * 0.07]], 0.018, 10, 5), RUST)); } return mergeGeometries(L);
}
const cache = {}; export const geo = (k, f) => cache[k] || (cache[k] = f()); // la misma malla sirve para los tres capítulos
export const mat = (tx, o = {}) => new THREE.MeshPhysicalMaterial({ ...tx.bloodIron, vertexColors: true, roughness: 0.75, metalness: 0.35, envMapIntensity: 0.6, clearcoat: 0.55, clearcoatRoughness: 0.22, ...o }); // mojadas: barniz sobre hierro

/** Patas de todas las Zancudas en dos dibujos: muslos y espinillas */
class Patas {
  constructor(s, tx, n) { const m = mat(tx); this.im = [0, 1].map((k) => { const o = new THREE.InstancedMesh(geo('b' + k, () => boneGeo(k)), m, n * 6); o.frustumCulled = false; o.castShadow = true; o.receiveShadow = true; s.add(o); return o; }); this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.d = V3(0, 0, 0); this.S = V3(1, 1, 1); this.Z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n * 6; i++) this.hide(i); }
  bone(k, i, a, b, w) { const l = this.d.copy(b).sub(a).length(); this.Q.setFromUnitVectors(UP, this.d.divideScalar(l || 1)); this.im[k].setMatrixAt(i, this.M.compose(a, this.Q, this.S.set(w, l, w))); }
  hide(i) { this.im[0].setMatrixAt(i, this.Z); this.im[1].setMatrixAt(i, this.Z); }
  /** Esconde las patas de las que no se ven y sube los cambios */
  flush(l = []) { for (const e of l) if (!e.m.visible) for (let j = 0; j < 6; j++) this.hide(e.i * 6 + j); for (const o of this.im) o.instanceMatrix.needsUpdate = true; }
}
const _h = V3(0, 0, 0), _f = V3(0, 0, 0), _k = V3(0, 0, 0), _p = V3(0, 0, 0), _n = V3(0, 0, 0);

/** Llave con seis patas: acecha en el borde de la luz, embiste y vuelve a la oscuridad */
export class Zancuda {
  constructor(s, body, mt, legs, i, k = 1) {
    this.legs = legs; this.i = i; this.k = k; const m = (this.m = new THREE.Group()); m.rotation.order = 'YXZ'; const b = new THREE.Mesh(body, mt); b.castShadow = true; m.add(b); this.eye = eyeball(0.21, eyeTex(['#e0b040', '#5a1004'], '#b0170c'), { color: 0x8a7f74, emissive: 0xff4a28, emissiveIntensity: 0.22, roughness: 0.05, envMapIntensity: 1 }); this.eye.material.emissiveMap = this.eye.material.map; this.eye.position.z = 0.03; m.add(this.eye); m.scale.setScalar(k); s.add(m);
    this.feet = Array.from({ length: 6 }, (_, j) => ({ p: V3(0, 0, 0), a: V3(0, 0, 0), b: V3(0, 0, 0), t: 1, an: (j < 3 ? -1 : 1) * (0.62 + (j % 3) * 0.85) })); this.gy = 0; this.y = 0; this.x = this.z = this.yaw = 0; this.sl = 0; this.t = 1; this.wall = 0; this.sp = 0; this.off();
  }
  off() { this.on = false; this.st = 'off'; this.m.visible = false; for (let j = 0; j < 6; j++) this.legs.hide(this.i * 6 + j); }
  /** wall: ±1 baja por una fachada; 0 ya está en el suelo */
  put(x, z, wall = 0, y = 7) { Object.assign(this, { on: true, x, z, y: wall ? y : 0, wall, st: wall ? 'wall' : 'stalk', hp: 13, t: 0, wait: 1.2 + Math.random() * 2, yaw: 0, sl: 0, curl: 0, r: 0.85, dir: Math.random() < 0.5 ? -1 : 1, sk: 0, dead: 0 }); this.m.visible = true; this.pose(0, 1); }
  rest(f, o) { const R = 1.22 * this.k, a = this.yaw + f.an; if (this.wall) return o.set(this.wall * 12.9, this.y + Math.cos(f.an) * R * 1.15, this.z + Math.sin(f.an) * R); const X = this.x + Math.sin(a) * R, Z = this.z + Math.cos(a) * R; return o.set(X, 0.03 + (this.hy ? this.hy(X, Z) : this.gy), Z); }
  hit(d) { this.hp -= d; this.sl = 0.16; if (this.hp <= 0) { this.st = 'dead'; this.dead = 0.001; A.sfx('shriek', this, 1.1); A.sfx('crack', this, 1.3); return true; } if (this.st === 'rush' && this.hp < 7 && !this.hurtd) { this.hurtd = 1; this.flee(); } return false; }
  flee() { this.st = 'flee'; this.t = 0; A.sfx('shriek', this, 0.6); }
  update(dt, w) {
    if (!this.on) return; this.t += dt; this.sl = Math.max(0, this.sl - dt); const P = w.p, dx = P.x - this.x, dz = P.z - this.z, d = Math.hypot(dx, dz) || 1, to = Math.atan2(dx, dz); let sp = 0, a = to;
    if (this.st === 'dead') { this.dead += dt; if (this.wall) { this.y = Math.max(0, this.y - dt * 9); if (!this.y) this.wall = 0; } if (this.dead > 9) this.off(); else this.pose(dt); return; }
    if (this.st === 'wall') { if (this.t > 0.7) this.y -= dt * (3.4 + Math.sin(this.t * 7) * 2.4); this.yaw = to; if (this.y <= 0.3) { this.y = 0; this.wall = 0; this.st = 'stalk'; this.t = 0; this.x = Math.sign(this.x) * 11.6; for (const f of this.feet) f.t = 1; } }
    else if (this.st === 'stalk') { const seen = w.lit(this), R = seen ? 11.5 : 9; a = to + this.dir * (d > R + 3 ? 0.35 : d < R - 2 ? 2.5 : 1.45); sp = d > R + 3 ? 5.5 : seen ? 3.4 : 2.2; if (this.wait > 0) this.wait -= dt * (seen ? 0.6 : 1.3); else if (d < 13 && w.rushers() < 1) { this.st = 'rush'; this.t = 0; A.sfx('growl', this, 1.7); A.sfx('skitter', this, 1.6); } }
    else if (this.st === 'rush') { if (this.t > 0.55) { sp = this.sl ? 2.6 : 8.2; } a = to + Math.sin(this.t * 9) * 0.3; if (d < 1.5) { w.bite(22, this); this.flee(); } if (this.t > 5) this.flee(); }
    else if (this.st === 'flee') { a = to + PI + this.dir * 0.5; sp = 8.5; if (this.t > 1.5) { this.st = 'stalk'; this.wait = 1.4 + Math.random() * 2.4; this.dir *= -1; } }
    if (this.wall) this.yaw = to; else { this.x += Math.sin(a) * sp * dt; this.z += Math.cos(a) * sp * dt; w.collide(this, 0.5); const h = w.half(this.z) + 1.5; if (Math.abs(this.x) > h) { this.x = Math.sign(this.x) * h; this.dir *= -1; } this.z = clamp(this.z, w.zmin - 2, w.zmax ?? P.z + 16); this.yaw += angDiff(to, this.yaw) * Math.min(1, dt * 8); }
    if (sp > 1 || this.wall) { this.sk -= dt * (sp + 2); if (this.sk <= 0) { this.sk = 4.6; A.sfx('skitter', { x: this.x, y: this.y + 0.3, z: this.z }, this.st === 'rush' ? 1.5 : 0.8); } } this.sp = sp; this.pose(dt);
  }
  /** Marcha: cada pata se planta y da el paso cuando el cuerpo se aleja; rodilla por dos huesos */
  pose(dt, snap) {
    const K = this.k, T = performance.now() / 1000 + this.i * 1.7, W = this.wall, m = this.m, de = this.st === 'dead' ? smooth(0, 0.7, this.dead) : 0, low = this.st === 'rush' && this.t < 0.55 ? 0.45 : 0, bx = this.sl ? (Math.random() - 0.5) * 0.1 : 0, hb = (1.62 - low + Math.sin(T * 2.3) * 0.05) * K;
    if (W) { m.position.set(W * (12.9 - 1.15), this.y, this.z); m.rotation.set(0, W > 0 ? -PI / 2 : PI / 2, 0); m.rotation.z = Math.sin(T * 9) * 0.1; } else { m.position.set(this.x + bx, this.gy + lerp(hb, 0.42 * K, de), this.z); m.rotation.set(lerp(this.st === 'rush' ? -0.35 : 0.12 + Math.sin(T * 1.7) * 0.05, 1.5, de), this.yaw, Math.sin(T * 1.3) * 0.08 + (this.sp > 4 ? Math.sin(T * 19) * 0.08 : 0)); } if (!K) return; this.eye.rotation.set(Math.sin(T * 0.7) * 0.12, Math.sin(T * 1.9) * 0.16, 0);
    const L1 = 1.02 * K, L2 = 1.72 * K; let mv = 0; for (const f of this.feet) mv += f.t < 1 ? 1 : 0;
    this.feet.forEach((f, j) => {
      this.rest(f, _f); if (snap) { f.p.copy(_f); f.t = 1; } else if (f.t >= 1) { const q = f.p.distanceTo(_f), g = (j + (j > 2 ? 1 : 0)) % 2; if (q > (this.sp > 4 || W ? 0.6 : 0.4) * K && (mv < 3 || q > 1.3 * K) && (g === (Math.floor(T * (K > 2 ? 1.1 : 6)) & 1) || q > 1.5 * K)) { f.t = 0; f.a.copy(f.p); mv++; if (K > 2) this.stomp = f; } } if (f.t < 1) { f.b.copy(_f); f.t = Math.min(1, f.t + dt * (K > 2 ? 1.7 : 9)); f.p.lerpVectors(f.a, f.b, smooth(0, 1, f.t)); const e = Math.sin(f.t * PI) * 0.35 * K; if (W) f.p.x -= W * e; else f.p.y += e; if (f.t === 1 && K > 2) this.step?.(f.p); }
      const an = W ? 0 : this.yaw + f.an; if (W) _h.set(m.position.x + W * 0.12, this.y - 0.35 + Math.cos(f.an) * 0.1, this.z + Math.sin(f.an) * 0.1); else _h.set(this.x + Math.sin(an) * 0.11 * K + bx, m.position.y - lerp(0.5, 0.1, de) * K, this.z + Math.cos(an) * 0.11 * K);
      if (de) { _f.set(this.x + Math.sin(an) * 0.42 * K, this.gy + (0.95 + Math.sin(j * 3) * 0.2) * K, this.z + Math.cos(an) * 0.42 * K); _f.lerpVectors(f.p, _f, de); } else _f.copy(f.p); const dd = _n.copy(_f).sub(_h).length(), d = clamp(dd, (L2 - L1) * 1.02, (L1 + L2) * 0.995); _n.divideScalar(dd || 1); if (W) _p.set(-W, 0, 0); else _p.set(Math.sin(an) * 0.7, 1, Math.cos(an) * 0.7); _p.addScaledVector(_n, -_p.dot(_n)).normalize(); const q = (L1 * L1 - L2 * L2 + d * d) / (2 * d); _k.copy(_h).addScaledVector(_n, q).addScaledVector(_p, Math.sqrt(Math.max(0, L1 * L1 - q * q))); _f.copy(_h).addScaledVector(_n, d); this.legs.bone(0, this.i * 6 + j, _h, _k, K); this.legs.bone(1, this.i * 6 + j, _k, _f, K);
    });
  }
}

/** Llave alta con cuerpo de mujer de hierro: se queda quieta mientras la alumbras */
function quietaGeo() {
  const r = rng(77), L = [], add = (g, c) => L.push(tint(g, c)); add(rough(new THREE.TorusGeometry(0.27, 0.05, 14, 40).scale(0.9, 1.25, 1).translate(0, 2.32, -0.03), 0.4), RUST);
  add(rough(new THREE.SphereGeometry(0.2, 30, 24).scale(0.86, 1.28, 0.8).translate(0, 2.3, 0), 0.5, 5), [0.6, 0.5, 0.44]); for (const q of [-1, 1]) { add(new THREE.SphereGeometry(0.052, 14, 10).scale(1, 1.35, 0.6).translate(q * 0.075, 2.37, 0.135), DARK); } add(new THREE.SphereGeometry(0.075, 18, 14).scale(0.9, 1.75, 0.6).translate(0, 2.17, 0.12), DARK);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283, l = 0.05 + r() * 0.05; add(new THREE.ConeGeometry(0.011, l, 6).rotateZ(PI).translate(0, -l / 2, 0).rotateZ(a).translate(-Math.sin(a) * -0.066, 2.17 + Math.cos(a) * 0.125, 0.163), BONE); }
  for (let i = 0; i < 26; i++) { const a = PI + (i / 25 - 0.5) * 3.4, x = Math.sin(a) * 0.19, z = Math.cos(a) * 0.16, e = 0.7 + r() * 0.7; add(strand([[x * 0.7, 2.5, z * 0.7], [x * 1.25, 2.3, z * 1.3], [x * 1.35 + (r() - 0.5) * 0.1, 2.3 - e * 0.5, z * 1.5 - 0.03], [x * 1.2 + (r() - 0.5) * 0.2, 2.4 - e, z * 1.4]], 0.011, 14, 4), [0.07, 0.055, 0.05]); } // pelo de alambre
  add(cyl(0.05, 0.07, 0.3, 1.98), MEAT); add(rough(cyl(0.24, 0.13, 0.55, 1.62, 18).scale(1, 1, 0.62), 0.5), MEAT); for (let i = 0; i < 6; i++) add(new THREE.TorusGeometry(0.235 - i * 0.017, 0.017, 7, 26).rotateX(PI / 2).scale(1, 1, 0.68).translate(0, 1.84 - i * 0.08, 0.01), BONE); add(rough(cyl(0.13, 0.2, 0.25, 1.24, 16), 0.4), MEAT);
  for (let i = 0; i < 30; i++) { const a = (i / 30) * 6.283, k = 0.19 + r() * 0.05, l = 0.95 + r() * 0.2, x = Math.cos(a), z = Math.sin(a), o = 0.17 + r() * 0.08; const g = mergeGeometries([flat(new THREE.CylinderGeometry(0.02, 0.026, l, 7).translate(0, -l / 2, 0)), flat(new THREE.BoxGeometry(0.1, 0.045, 0.03).translate(0.05, -l + 0.06, 0)), flat(new THREE.BoxGeometry(0.075, 0.035, 0.03).translate(0.04, -l + 0.16, 0)), flat(new THREE.TorusGeometry(0.05, 0.015, 6, 14).translate(0, 0.04, 0))]); g.rotateY(r() * 6).rotateX(z * o).rotateZ(-x * o * -1).translate(x * k, 1.16, z * k); add(g, RUST); } return mergeGeometries(L); // falda de llaves colgando
}
export function brazoGeo() { const L = [tint(rough(cyl(0.05, 0.035, 0.75, -0.37), 0.6), MEAT), tint(new THREE.SphereGeometry(0.055, 12, 9).translate(0, -0.75, 0), BONE), tint(rough(cyl(0.036, 0.026, 0.8, -1.15), 0.6), RUST)]; for (let i = 0; i < 5; i++) { const g = mergeGeometries([flat(new THREE.CylinderGeometry(0.013, 0.007, 0.36, 6).translate(0, -0.18, 0)), flat(new THREE.BoxGeometry(0.055, 0.022, 0.014).translate(0.028, -0.3, 0)), flat(new THREE.BoxGeometry(0.04, 0.02, 0.014).translate(0.02, -0.24, 0))]); g.rotateZ((i - 2) * 0.2).translate((i - 2) * 0.018, -1.53, 0); L.push(tint(g, RUST)); } return mergeGeometries(L); }
export class Quieta {
  constructor(s, G, AR, mt) { const m = (this.m = new THREE.Group()); const b = new THREE.Mesh(G, mt); b.castShadow = true; m.add(b); this.ar = [-1, 1].map((q) => { const o = new THREE.Mesh(AR, mt); o.position.set(q * 0.25, 1.82, 0); o.castShadow = true; m.add(o); return o; }); this.sp = [-1, 1].map((q) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.6, 1.3) })); o.position.set(q * 0.075, 2.375, 0.162); m.add(o); return o; }); s.add(m); this.off(); }
  off() { this.on = false; this.m.visible = false; }
  put(x, z, back = 0) { Object.assign(this, { on: true, x, z, y: 0, hp: 34, stun: 0, r: 0.6, sk: 0, wake: 0, cd: 0, yaw: back ? PI : 0, dead: 0 }); this.m.visible = true; this.set(1); }
  hit(d) { this.hp -= d; this.stun = 2.2; this.wake = 1; if (this.hp <= 0) { this.off(); A.sfx('crack', this, 2); A.sfx('clatter', this, 2); A.sfx('moan', this, 1.5); return true; } return false; }
  set(k) { const m = this.m; m.position.set(this.x + (this.stun > 1.9 ? (Math.random() - 0.5) * 0.07 : 0), this.gy || 0, this.z); m.rotation.y = this.yaw; this.ar.forEach((o, i) => { const q = i ? 1 : -1; o.rotation.set(lerp(-1.62, 0.04, k) + (i ? 0.12 * (1 - k) : 0), 0, q * lerp(-0.06, 0.08, k)); }); m.rotation.x = (1 - k) * 0.1; }
  update(dt, w) {
    if (!this.on) return; const P = w.p, dx = P.x - this.x, dz = P.z - this.z, d = Math.hypot(dx, dz) || 1; this.cd -= dt; this.stun = Math.max(0, this.stun - dt); if (!this.wake) { if (d < 11) this.wake = 1; return; }
    if (this.stun || w.seen(this)) { if (this.stun) this.set(this.k ?? 1); if (this.moved) { this.moved = 0; if (d < 6) { A.sfx('sting', this, clamp(1.5 - d / 6, 0.3, 1)); w.api.g.gl = Math.max(w.api.g.gl, 0.4); } } return; } // congelada: la viste
    const sp = d > 14 ? 6.5 : 4.5; this.moved = 1; this.yaw = Math.atan2(dx, dz); if (d > 1) { this.x += (dx / d) * sp * dt; this.z += (dz / d) * sp * dt; } w.collide(this, 0.35); this.z = Math.max(this.z, w.zmin); this.k = smooth(3, 8, d); this.set(this.k); this.sk -= dt; if (this.sk <= 0) { this.sk = 0.42; A.sfx('scrape', this, 1.5); }
    if (d < 1.35 && this.cd <= 0) { this.cd = 4; w.bite(32, this); const a = Math.random() * 6.28, m = w.mid?.(P.z) || 0; this.x = P.x + Math.sin(a) * 13; this.z = clamp(P.z + Math.cos(a) * 13, w.zmin + 1, w.zmax ?? P.z + 13); this.x = clamp(this.x, m - w.half(this.z) + 1, m + w.half(this.z) - 1); this.stun = 1.5; }
  }
}

/** Llave viva colgada de un cable: cae boca abajo frente a tu cara */
export class Colgada {
  constructor(s, body, mt, z) { this.z = z; this.x = 0; const m = (this.m = new THREE.Group()), b = new THREE.Mesh(body, mt); b.castShadow = true; this.eye = eyeball(0.21, eyeTex(['#c9d0d8', '#20262c'], '#c0140a'), { color: 0x8a8278, emissive: 0xff5a38, emissiveIntensity: 0.2, roughness: 0.05 }); this.eye.material.emissiveMap = this.eye.material.map; this.eye.position.z = 0.03; m.add(b, this.eye); m.rotation.order = 'YXZ'; this.ch = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 5).translate(0, 0.5, 0), mt); this.ch.geometry = tint(this.ch.geometry, RUST); s.add(m, this.ch); this.off(); }
  off() { this.on = false; this.st = 0; this.t = 0; this.y = 5.6; this.r = 0.6; this.m.visible = this.ch.visible = false; }
  put() { this.off(); this.on = true; this.hp = 5; this.x = (this.z * 7.3) % 3; this.m.visible = this.ch.visible = true; this.set(0); }
  hit(d) { this.hp -= d; if (this.hp <= 0) { this.on = false; this.m.visible = this.ch.visible = false; A.sfx('clatter', this, 1.6); A.sfx('crack', this, 1); return true; } return false; }
  set(t, yaw = 0) { this.m.position.set(this.x, this.y, this.z); this.m.rotation.set(0, yaw, PI + Math.sin(t * 2.2 + this.z) * 0.1); this.ch.position.set(this.x, this.y + 1.5, this.z); this.ch.scale.y = Math.max(0.1, 8.2 - this.y - 1.5); }
  update(dt, w) {
    if (!this.on) return; const P = w.p; this.t += dt; const d = Math.hypot(P.x - this.x, P.z - this.z);
    if (!this.st) { this.x = damp(this.x, clamp(P.x, -6, 6), 1.6, dt); if (P.z < this.z + 2.4 && P.z > this.z - 1 && w.look.z < -0.2) { this.st = 1; this.t = 0; this.x = P.x + w.look.x * 1.5; A.scare(0.9); A.sfx('keys', this, 2); w.api.g.shake = 1; w.api.g.gl = 0.8; } }
    else if (this.st === 1) { this.y = lerp(5.6, 1.72, smooth(0, 0.16, this.t)) + Math.sin(this.t * 14) * 0.12 * Math.exp(-this.t * 3); if (this.t > 0.45 && d < 1.25 && !this.bit) { this.bit = 1; w.bite(12, this); } if (this.t > 1.9) { this.st = 2; this.t = 0; A.sfx('skitter', this, 1); } } else { this.y = Math.min(6.6, this.y + dt * 5); if (this.t > 5) { this.st = 3; } }
    this.set(this.t, Math.atan2(P.x - this.x, P.z - this.z)); this.eye.rotation.x = Math.sin(this.t * 3) * 0.1;
  }
}

/** Enjambre de llavecitas con patas: la linterna las espanta */
export class Enjambre {
  constructor(s, tx, n = 46) {
    const L = [tint(new THREE.TorusGeometry(0.075, 0.022, 8, 16).translate(0, 0.17, 0.08), [0.95, 0.72, 0.34]), tint(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 7).rotateX(PI / 2).translate(0, 0.13, -0.1), [0.95, 0.72, 0.34]), tint(new THREE.BoxGeometry(0.02, 0.07, 0.07).translate(0, 0.09, -0.2), [0.95, 0.72, 0.34]), tint(new THREE.SphereGeometry(0.045, 10, 8).translate(0, 0.17, 0.085), [1, 0.9, 0.75])]; for (let i = 0; i < 6; i++) { const q = i < 3 ? -1 : 1, z = ((i % 3) - 1) * 0.09; L.push(tint(strand([[0, 0.13, z * 0.5], [q * 0.12, 0.24, z], [q * 0.2, 0, z * 1.8]], 0.009, 8, 4), RUST)); }
    this.im = new THREE.InstancedMesh(mergeGeometries(L), mat(tx, { metalness: 0.5 }), n); this.im.frustumCulled = false; s.add(this.im); this.l = Array.from({ length: n }, (_, i) => ({ x: 0, z: 0, yaw: 0, on: 0, i })); this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(0, 0, 0, 'YXZ'); this.left = 0; this.bt = 0; this.off();
  }
  off() { for (const e of this.l) e.on = 0; this.left = 0; this.im.visible = false; }
  go(x, z, n = 46) { this.o = [x, z]; this.left = n; this.im.visible = true; this.em = 0; }
  get alive() { return this.l.some((e) => e.on) || this.left > 0; }
  update(dt, w) {
    if (!this.im.visible) return; const P = w.p; this.em -= dt; if (this.left && this.em <= 0) { this.em = 0.07; const e = this.l.find((q) => !q.on); if (e) { this.left--; Object.assign(e, { on: 1, b: 0, x: this.o[0] + Math.random() - 0.5, z: this.o[1] + Math.random() - 0.5, s: 0.8 + Math.random() * 0.8, v: 3.2 + Math.random() * 1.8 }); } }
    let near = 0, sum = 0, cx = 0, cz = 0; const t = performance.now() / 1000; for (const e of this.l) { if (!e.on) { this.M.makeScale(0, 0, 0); this.im.setMatrixAt(e.i, this.M); continue; } sum++; const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || 1, lit = d < 10 && w.lit(e, 0.9); let a = Math.atan2(dx, dz) + Math.sin(t * 3 + e.i) * 0.7, sp = e.v; if (lit) { if ((e.b = (e.b || 0) + dt) > 1) { e.on = 0; w.fx.burst(e.x, 0.2 + (w.hy ? w.hy(e.x, e.z) : 0), e.z, 8, 3, [2, 0.9, 0.3]); continue; } const sd = Math.sign(-dx * w.look.z + dz * w.look.x) || 1; a = Math.atan2(-dx, -dz) - sd * 1.1; sp = 6; } if (d > 0.45 || lit) { e.x += Math.sin(a) * sp * dt; e.z += Math.cos(a) * sp * dt; } e.yaw += angDiff(a, e.yaw) * Math.min(1, dt * 12); if (d < 0.8) near++; if (d > 26) e.on = 0; cx += e.x; cz += e.z; this.E.set(0, e.yaw, Math.sin(t * 38 + e.i * 2) * 0.13); this.im.setMatrixAt(e.i, this.M.compose(_h.set(e.x, Math.abs(Math.sin(t * 30 + e.i)) * 0.03 + 0.03 + (w.hy ? w.hy(e.x, e.z) : 0), e.z), this.Q.setFromEuler(this.E), _k.setScalar(e.s))); } this.im.instanceMatrix.needsUpdate = true;
    this.bt -= dt; if (near > 2 && this.bt <= 0) { this.bt = 0.9; w.hurt(3 + Math.min(5, near * 0.5)); } this.sn = (this.sn || 0) - dt; if (sum && this.sn <= 0) { this.sn = 0.4; A.sfx('skitter', { x: cx / sum, y: 0.2, z: cz / sum }, 0.9); } if (!sum && !this.left) this.im.visible = false;
  }
  shot(x, z) { let n = 0; for (const e of this.l) if (e.on && Math.hypot(e.x - x, e.z - z) < 0.8) { e.on = 0; n++; } return n; }
}

/** Zancudas sueltas: devuelve la lista y sus patas */
export function buildZancudas(tx, s, n, k = (i) => 0.86 + i * 0.07) { const mt = mat(tx), legs = new Patas(s, tx, n); return { legs, zan: Array.from({ length: n }, (_, i) => new Zancuda(s, geo('c', bodyGeo), mt, legs, i, k(i))) }; }
export const buildQuieta = (tx, s) => new Quieta(s, geo('q', quietaGeo), geo('a', brazoGeo), mat(tx));
export const buildColgada = (tx, s) => new Colgada(s, geo('c', bodyGeo), mat(tx), 0);
/** Fila de Quietas inmóviles, en un solo dibujo */
export function filaQuietas(tx, s, n) { const L = [geo('q', quietaGeo).clone()]; for (const q of [-1, 1]) L.push(geo('a', brazoGeo).clone().translate(q * 0.25, 1.82, 0)); const o = new THREE.InstancedMesh(mergeGeometries(L), mat(tx), n); o.frustumCulled = false; o.castShadow = true; s.add(o); return o; }
/** Crea a todas las llaves del capítulo 3 */
export function buildLlaves(tx, s, cables) { const mt = mat(tx), body = geo('c', bodyGeo), { legs, zan } = buildZancudas(tx, s, 6, (i) => (i === 5 ? 6.4 : 0.86 + i * 0.07)), giant = zan.pop(); return { legs, zan, giant, qui: [0, 1, 2, 3].map(() => buildQuieta(tx, s)), col: cables.map((z) => new Colgada(s, body, mt, z)), swarm: new Enjambre(s, tx) }; }
/** Dos que se asoman: una Quieta agarrada de la esquina y una llave con ojo, más abajo */
export function buildAsoma(tx, s) { const q = buildQuieta(tx, s), c = buildColgada(tx, s); q.set(1); q.ar[0].rotation.set(-0.95, 0, -0.35); q.ar[1].rotation.set(-0.95, 0, 0.35); c.ch.visible = false; q.m.children[0].material.color.setScalar(1.9); c.m.children[0].material.color.setScalar(1.7); for (const e of q.sp) { e.scale.setScalar(2.1); e.material.color.setRGB(7, 5.6, 4); } c.eye.material.emissiveIntensity = 0.9; const a = new Asoma([q.m, c.m], [0, 1.45]); a.eye = c.eye; return a; }
