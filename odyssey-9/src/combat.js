// Combate: metralleta, chispas y oleadas de llaves menores
import * as THREE from 'three';
import * as A from './audio.js';
import { cells, collide, los, path, T } from './map.js';
import { clamp, damp, pick } from './util.js';
import { Walker, D } from './ai.js';
import { glowTex, boxUV, flat } from './entities.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Metralleta de cápsula: apunta a -z */
export function buildSMG(tx) {
  const b = (w, h, d, x = 0, y = 0, z = 0, rx = 0) => flat(new THREE.BoxGeometry(w, h, d).rotateX(rx).translate(x, y, z)), c = (r, l, x, y, z, s = 16) => flat(new THREE.CylinderGeometry(r, r, l, s).rotateX(Math.PI / 2).translate(x, y, z));
  const steel = [b(0.034, 0.05, 0.27, 0, 0.022, -0.02), b(0.024, 0.014, 0.25, 0, 0.054, -0.03), c(0.0175, 0.15, 0, 0.025, -0.225), c(0.009, 0.23, 0, 0.025, -0.255), c(0.015, 0.035, 0, 0.025, -0.36), b(0.006, 0.026, 0.01, 0, 0.072, -0.14), b(0.026, 0.028, 0.02, 0, 0.074, 0.06), b(0.012, 0.012, 0.2, 0.012, 0.02, 0.2), b(0.012, 0.012, 0.2, -0.012, 0.02, 0.2), b(0.034, 0.1, 0.018, 0, -0.012, 0.3)];
  for (let i = 0; i < 9; i++) steel.push(b(0.028, 0.006, 0.008, 0, 0.064, -0.135 + i * 0.024)); for (let i = 0; i < 6; i++) steel.push(flat(new THREE.TorusGeometry(0.0175, 0.003, 6, 16).translate(0, 0.025, -0.17 - i * 0.022)));
  const grip = [b(0.028, 0.105, 0.042, 0, -0.05, 0.078, 0.34), b(0.026, 0.08, 0.032, 0, -0.042, -0.155, -0.12)], mag = [b(0.022, 0.16, 0.044, 0, -0.085, -0.045, -0.14), b(0.026, 0.014, 0.05, 0, -0.166, -0.034, -0.14)];
  const G = new THREE.Group(), m = new THREE.MeshStandardMaterial({ ...tx.dark, color: 0xb6babf, roughness: 0.62, metalness: 1, envMapIntensity: 1 }), g = new THREE.MeshStandardMaterial({ color: 0x25272a, roughness: 0.8 });
  G.add(new THREE.Mesh(boxUV(mergeGeometries(steel), 6), m), new THREE.Mesh(mergeGeometries(grip), g)); const M = new THREE.Mesh(mergeGeometries(mag), new THREE.MeshStandardMaterial({ color: 0x3a3d40, roughness: 0.5, metalness: 0.7 })); G.add(M);
  const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffb040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); f.scale.setScalar(0.2); f.position.set(0, 0.025, -0.42); f.visible = false; G.add(f); G.userData = { mag: M, muzzle: f }; G.traverse((o) => (o.castShadow = true)); return G;
}

/** Chispas y restos: un solo draw call */
export class Sparks {
  constructor(scene) {
    const n = (this.n = 260); this.i = 0; this.p = new Float32Array(n * 3).fill(-99); this.c = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.l = new Float32Array(n); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.c, 3));
    this.o = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.055, vertexColors: true, map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); this.o.frustumCulled = false; scene.add(this.o);
    this.tr = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 1).translate(0, 0, -0.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.9, 0.7), transparent: true, opacity: 0.75, depthWrite: false })); this.tr.visible = false; this.tr.frustumCulled = false; scene.add(this.tr); this.tt = 0;
  }
  burst(x, y, z, k = 8, s = 3, col = [2.4, 1.3, 0.4]) { for (let j = 0; j < k; j++) { const i = this.i = (this.i + 1) % this.n, q = i * 3, a = Math.random() * 6.28, e = Math.random() * 2 - 0.6, r = s * (0.3 + Math.random()); this.p.set([x, y, z], q); this.v.set([Math.cos(a) * r, e * r, Math.sin(a) * r], q); this.c.set(col, q); this.l[i] = 0.35 + Math.random() * 0.5; } }
  tracer(a, b) { this.tr.position.copy(a); this.tr.lookAt(b); this.tr.rotateY(Math.PI); this.tr.scale.z = a.distanceTo(b); this.tr.visible = true; this.tt = 0.03; }
  update(dt) { if ((this.tt -= dt) < 0) this.tr.visible = false; for (let i = 0; i < this.n; i++) { if (this.l[i] <= 0) continue; const q = i * 3; this.l[i] -= dt; this.v[q + 1] -= 8 * dt; for (let k = 0; k < 3; k++) this.p[q + k] += this.v[q + k] * dt; if (this.p[q + 1] < 0.02) { this.p[q + 1] = 0.02; this.v[q + 1] *= -0.4; } if (this.l[i] <= 0) this.p[q + 1] = -99; else if (this.l[i] < 0.25) for (let k = 0; k < 3; k++) this.c[q + k] *= 1 - dt * 6; } this.o.geometry.attributes.position.needsUpdate = this.o.geometry.attributes.color.needsUpdate = true; }
}

class Minion extends Walker {
  constructor(m, h) { super(m); this.h = h; this.hp = 0; this.ph = Math.random() * 9; }
  shot(g, n = 1) {
    if (this.state === 'away') return false; this.hp -= n; this.slow = 0.12; this.h.fx.burst(this.x, 1.45, this.z, 5, 3, [2, 0.25, 0.12]);
    if (this.hp <= 0) { this.away(0); this.h.fx.burst(this.x, 1.4, this.z, 34, 5.5, [2.2, 0.5, 0.15]); A.sfx('shriek', this, 1); A.sfx('keys', this, 1.6); g.kills = (g.kills || 0) + 1; } return true;
  }
}
/** Oleadas: pocas a la vez, siempre desde donde no miras o desde los puntos dados. */
export class Horde {
  constructor(protos, scene, fx, noReflect) {
    this.fx = fx; this.left = 0; this.cd = 0; this.max = 4; this.list = Array.from({ length: 5 }, (_, i) => { const s = protos[i % 5 === 4 ? 1 : 0], u = s.userData; s.userData = {}; const m = s.clone(); s.userData = u; m.traverse((o) => { o.castShadow = false; }); m.rotation.order = 'YXZ'; m.visible = false; scene.add(m); noReflect.push(m); return new Minion(m, this); });
  }
  get alive() { return this.list.filter((e) => e.state !== 'away'); }
  get busy() { return this.left > 0 || this.alive.length > 0; }
  clear() { this.left = 0; for (const e of this.list) e.away(0); }
  spawn(n, o = {}) { this.left = n; this.cd = o.delay ?? 0.6; this.pts = o.pts; this.max = o.max || 3; this.hp = o.hp || 6; A.sfx('growl', null, 1.2); }
  place(g) {
    if (this.pts) return pick(this.pts); const C = cells.map(([x, y]) => ({ x: x * T, z: y * T })); for (let i = 0; i < 50; i++) { const c = pick(C), d = D(c, g.p); if (d < 5 || d > 17 || (d < 9 && los(g.p.x, g.p.z, c.x, c.z))) continue; const l = path(c.x, c.z, g.p.x, g.p.z).length; if (l > 1 && l < 13) return c; } return null;
  }
  update(dt, g) {
    this.fx.update(dt); if (!this.busy) return; this.cd -= dt; const al = this.alive;
    if (this.left > 0 && al.length < this.max && this.cd <= 0) { const e = this.list.filter((q) => q.state === 'away').sort(() => Math.random() - 0.5)[0], c = e && this.place(g); if (c) { this.left--; this.cd = 0.8; e.put({ x: c.x + Math.random() * 0.8 - 0.4, z: c.z + Math.random() * 0.8 - 0.4 }); e.state = 'rush'; e.hp = this.hp; e.bt = 0; e.slow = 0; A.sfx('duct', e, 1.2); } else this.cd = 0.3; }
    this.dr = (this.dr || 0) - dt; if (this.dr <= 0) { this.dr = 0.44; this.bt = ((this.bt | 0) + 1) % 4; A.sfx('drum', null, this.bt === 0 ? 0.75 : 0.45); }
    for (const e of al) {
      const d = D(e, g.p), L = d < 9 && los(e.x, e.z, g.p.x, g.p.z); e.slow = Math.max(0, e.slow - dt); e.bt -= dt; const sp = (e.slow ? 1.1 : 3.7) * (e.bt > 0.5 ? -0.5 : 1);
      if (L) { const a = Math.atan2(g.p.x - e.x, g.p.z - e.z) + Math.sin(g.t * 3 + e.ph) * 0.45 * clamp(d / 4); if (d > 0.95 || sp < 0) { e.x += Math.sin(a) * sp * dt; e.z += Math.cos(a) * sp * dt; } e.yaw = Math.atan2(g.p.x - e.x, g.p.z - e.z); } else e.go(dt, g.p, Math.max(1, sp));
      for (const o of al) if (o !== e) { const q = D(o, e); if (q < 0.9 && q > 0.01) { e.x += ((e.x - o.x) / q) * dt * 1.6; e.z += ((e.z - o.z) / q) * dt * 1.6; } } collide(e, 0.28);
      if (d < 1.2 && e.bt <= 0 && !g.hidden) { e.bt = 1.1; g.bite(11, 'horda', e); } if (g.hidden && d < 2) { g.p.x = g.back.x; g.p.z = g.back.z; g.hidden = null; g.light = true; }
      const w = Math.sin(g.t * 11 + e.ph); e.m.position.set(e.x + (e.slow ? (Math.random() - 0.5) * 0.07 : 0), 1.32 + Math.abs(w) * 0.07, e.z); e.m.rotation.set(0.12, e.yaw, w * 0.1); e.m.scale.setScalar(0.8 + (e.ph % 1) * 0.12);
    }
  }
}

/** Minigun de seis cañones: apunta a -z; `rotor` gira y `muzzle` marca la boca */
export function buildMinigun(tx) {
  const b = (w, h, d, x = 0, y = 0, z = 0) => flat(new THREE.BoxGeometry(w, h, d).translate(x, y, z)), c = (r, l, x, y, z, s = 20) => flat(new THREE.CylinderGeometry(r, r, l, s).rotateX(Math.PI / 2).translate(x, y, z));
  const G = new THREE.Group(), m = new THREE.MeshStandardMaterial({ ...tx.dark, color: 0xb9bec4, roughness: 0.42, metalness: 0.55, envMapIntensity: 1.8 }), k = new THREE.MeshStandardMaterial({ color: 0x26282b, roughness: 0.75 }), brass = new THREE.MeshStandardMaterial({ color: 0xc08a35, roughness: 0.32, metalness: 0.9 }), paint = new THREE.MeshStandardMaterial({ color: 0x8a2a12, roughness: 0.6, metalness: 0.3 });
  const add = (l, q, p = G) => { const o = new THREE.Mesh(boxUV(mergeGeometries(l), 5), q); p.add(o); return o; }, rotor = new THREE.Group(); rotor.position.set(0, 0.03, 0); G.add(rotor);
  const B = [], H = []; for (let i = 0; i < 6; i++) { const a = i * 1.0472, x = Math.cos(a) * 0.036, y = Math.sin(a) * 0.036; B.push(c(0.0115, 0.5, x, y, -0.33, 14), c(0.0145, 0.03, x, y, -0.575, 14)); H.push(c(0.0075, 0.004, x, y, -0.592, 12)); }
  B.push(c(0.055, 0.022, 0, 0, -0.52), c(0.055, 0.022, 0, 0, -0.33), c(0.058, 0.05, 0, 0, -0.11), c(0.012, 0.46, 0, 0, -0.32)); add(B, m, rotor); add(H, new THREE.MeshBasicMaterial({ color: 0x000000 }), rotor);
  add([c(0.068, 0.17, 0, 0.03, 0, 28), c(0.058, 0.09, 0, 0.03, 0.125, 28), b(0.05, 0.06, 0.12, 0, -0.045, 0.03), c(0.026, 0.13, 0.062, 0.075, 0.03), b(0.016, 0.075, 0.016, 0, 0.115, -0.05), b(0.016, 0.075, 0.016, 0, 0.115, 0.09)], m);
  add([flat(new THREE.CylinderGeometry(0.013, 0.013, 0.19, 14).rotateX(Math.PI / 2).translate(0, 0.156, 0.02)), b(0.032, 0.11, 0.036, 0, -0.1, 0.15), b(0.03, 0.03, 0.09, 0, -0.045, 0.13)], k); add([c(0.0695, 0.018, 0, 0.03, -0.055, 28), c(0.0695, 0.01, 0, 0.03, 0.06, 28)], paint);
  add([b(0.1, 0.13, 0.15, -0.15, -0.14, 0.03)], new THREE.MeshStandardMaterial({ color: 0x4a4e38, roughness: 0.7, metalness: 0.2 })); const L = []; for (let i = 0; i < 11; i++) { const t = i / 10, x = -0.14 + t * 0.085, y = -0.075 + Math.sin(t * Math.PI * 0.62) * 0.1; L.push(c(0.0075, 0.062, x, y, 0.02, 10), c(0.004, 0.024, x, y, -0.02, 8)); } const belt = add(L, brass);
  const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffa030, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); f.scale.setScalar(0.34); f.position.set(0, 0.035, -0.64); f.visible = false; G.add(f); G.userData = { rotor, belt, muzzle: f }; return G;
}
