// Combate: metralleta, chispas y oleadas de llaves menores
import { buildZancudas } from './llaves.js';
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
/** Chispas con física: gravedad, aire, rebote en suelo y paredes. Cada una es una raya que se estira con su velocidad y se enfría. */
export class Sparks {
  /** suelo(x,z): altura; libre(x,z): falso donde hay pared */
  constructor(scene, { suelo = null, libre = null } = {}) {
    const n = (this.n = 320); this.i = 0; this.suelo = suelo; this.libre = libre; this.s = Array.from({ length: n }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), c: [1, 1, 1], l: 0, m: 1, w: 1 })); this.vivas = 0;
    this.o = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), n); this.o.setColorAt(0, new THREE.Color(1, 1, 1)); this.o.frustumCulled = false; this.o.count = 0; this.o.visible = false; scene.add(this.o); this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.D = new THREE.Vector3(); this.S = new THREE.Vector3(); this.Z = new THREE.Vector3(0, 0, 1); this.C = new THREE.Color();
    this.tr = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 1).translate(0, 0, -0.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.9, 0.7), transparent: true, opacity: 0.75, depthWrite: false })); this.tr.visible = false; this.tr.frustumCulled = false; scene.add(this.tr); this.tt = 0;
  }
  burst(x, y, z, k = 8, s = 3, col = [2.4, 1.3, 0.4]) { for (let j = 0; j < k; j++) { const o = this.s[(this.i = (this.i + 1) % this.n)], a = Math.random() * 6.28, e = Math.random() * 2 - 0.6, r = s * (0.3 + Math.random()); o.p.set(x, y, z); o.v.set(Math.cos(a) * r, e * r, Math.sin(a) * r); o.c = col; o.l = o.m = 0.45 + Math.random() * 0.75; o.w = 0.6 + Math.random() * 0.8; } }
  tracer(a, b) { this.tr.position.copy(a); this.tr.lookAt(b); this.tr.rotateY(Math.PI); this.tr.scale.z = a.distanceTo(b); this.tr.visible = true; this.tt = 0.03; }
  update(dt) {
    if ((this.tt -= dt) < 0) this.tr.visible = false; let n = 0; const air = Math.exp(-1.1 * dt);
    for (const o of this.s) {
      if (o.l <= 0) continue; o.l -= dt; if (o.l <= 0) continue; const { p, v } = o; v.y -= 9.8 * dt; v.multiplyScalar(air); const X = p.x + v.x * dt, Z = p.z + v.z * dt;
      if (this.libre && !this.libre(X, Z) && this.libre(p.x, p.z)) { if (!this.libre(X, p.z)) v.x *= -0.5; if (!this.libre(p.x, Z)) v.z *= -0.5; v.y *= 0.8; } else { p.x = X; p.z = Z; } p.y += v.y * dt;
      const f = (this.suelo ? this.suelo(p.x, p.z) : 0) + 0.015; if (p.y < f && v.y < 0 && p.y > f - 1.5) { p.y = f; v.y *= -0.45; v.x *= 0.72; v.z *= 0.72; if (v.y < 0.5) v.y = 0; }
      const q = o.l / o.m, sp = v.length(), w = 0.0075 * o.w * (0.4 + q); this.D.copy(v).divideScalar(sp || 1); this.Q.setFromUnitVectors(this.Z, sp > 0.01 ? this.D : this.Z); this.o.setMatrixAt(n, this.M.compose(p, this.Q, this.S.set(w, w, Math.max(w, Math.min(0.42, sp * 0.034))))); this.o.setColorAt(n++, this.C.setRGB(o.c[0] * 1.5 * Math.min(1, q * 2.5), o.c[1] * 1.5 * q ** 0.8, o.c[2] * 1.5 * q ** 1.7)); // se enfría: de blanco a rojo
    }
    this.o.count = this.vivas = n; this.o.visible = n > 0; if (n) this.o.instanceMatrix.needsUpdate = this.o.instanceColor.needsUpdate = true;
  }
}

class Minion extends Walker {
  constructor(q, h) { super(q.m); this.q = q; this.h = h; this.hp = 0; this.ph = Math.random() * 9; }
  shot(g, n = 1) {
    if (this.state === 'away') return false; this.hp -= n; this.slow = 0.14; this.h.fx.burst(this.x, 1.25, this.z, 5, 3, [0.9, 0.12, 0.06]);
    if (this.hp <= 0) { this.away(0); this.h.fx.burst(this.x, 1.1, this.z, 40, 5, [1.4, 0.2, 0.08]); A.sfx('shriek', this, 1); A.sfx('crack', this, 1.6); g.kills = (g.kills || 0) + 1; } return true;
  }
}
/** Llaves con patas dentro de la nave: pocas, siempre desde donde no miras. Se agachan, embisten y se echan para atrás. */
export class Horde {
  constructor(tx, scene, fx, noReflect) { this.fx = fx; this.left = 0; this.cd = 0; this.max = 2; const { legs, zan } = buildZancudas(tx, scene, 5, (i) => 0.66 + i * 0.03); this.legs = legs; noReflect.push(...legs.im); this.list = zan.map((q) => { noReflect.push(q.m); return new Minion(q, this); }); legs.flush(zan); }
  get alive() { return this.list.filter((e) => e.state !== 'away'); }
  get busy() { return this.left > 0 || this.alive.length > 0; }
  clear() { this.left = 0; for (const e of this.list) e.away(0); this.legs.flush(this.list.map((e) => e.q)); }
  spawn(n, o = {}) { this.left = n; this.cd = o.delay ?? 0.6; this.pts = o.pts; this.max = o.max || 2; this.hp = o.hp || 10; A.sfx('skitter', null, 1); }
  place(g) {
    if (this.pts) return pick(this.pts); const C = cells.map(([x, y]) => ({ x: x * T, z: y * T })); for (let i = 0; i < 50; i++) { const c = pick(C), d = D(c, g.p); if (d < 6 || d > 17 || (d < 11 && los(g.p.x, g.p.z, c.x, c.z))) continue; const l = path(c.x, c.z, g.p.x, g.p.z).length; if (l > 1 && l < 13) return c; } return null;
  }
  update(dt, g) {
    this.fx.update(dt); if (!this.busy) { if (this.was) { this.was = 0; this.legs.flush(this.list.map((e) => e.q)); } return; } this.was = 1; this.cd -= dt; const al = this.alive;
    if (this.left > 0 && al.length < this.max && this.cd <= 0) { const e = this.list.filter((q) => q.state === 'away').sort(() => Math.random() - 0.5)[0], c = e && this.place(g); if (c) { this.left--; this.cd = 1.6; e.put({ x: c.x + Math.random() * 0.8 - 0.4, z: c.z + Math.random() * 0.8 - 0.4 }); e.state = 'rush'; e.hp = this.hp; e.bt = 0; e.slow = 0; e.cr = 0; const q = e.q; q.x = e.x; q.z = e.z; q.st = 'stalk'; q.pose(0, 1); A.sfx('creak', e, 1.4); A.sfx('skitter', e, 1.6); } else this.cd = 0.3; }
    let near = 20; for (const e of al) {
      const d = D(e, g.p), L = d < 11 && los(e.x, e.z, g.p.x, g.p.z), q = e.q; near = Math.min(near, d); e.slow = Math.max(0, e.slow - dt); e.bt -= dt; if (L && !e.cr) { e.cr = 0.75; A.sfx('growl', e, 1.5); } const hold = e.cr > 0.01 && L; if (hold) e.cr = Math.max(0.01, e.cr - dt); const sp = hold && e.cr > 0.02 ? 0 : (e.slow ? 1.4 : L ? 5 : 3.2) * (e.bt > 0.4 ? -0.9 : 1);
      if (L) { const a = Math.atan2(g.p.x - e.x, g.p.z - e.z) + Math.sin(g.t * 4 + e.ph) * 0.5 * clamp(d / 5); if (d > 0.95 || sp < 0) { e.x += Math.sin(a) * sp * dt; e.z += Math.cos(a) * sp * dt; } e.yaw = Math.atan2(g.p.x - e.x, g.p.z - e.z); } else e.go(dt, g.p, Math.max(1, sp));
      for (const o of al) if (o !== e) { const r = D(o, e); if (r < 1.2 && r > 0.01) { e.x += ((e.x - o.x) / r) * dt * 1.6; e.z += ((e.z - o.z) / r) * dt * 1.6; } } collide(e, 0.34);
      if (d < 1.25 && e.bt <= 0 && !g.hidden) { e.bt = 1.5; e.cr = 0; g.bite(17, 'horda', e); } if (g.hidden && d < 2) { g.p.x = g.back.x; g.p.z = g.back.z; g.hidden = null; g.light = true; }
      if ((e.sk = (e.sk || 0) - dt * Math.abs(sp)) <= 0) { e.sk = 2.2; A.sfx('skitter', e, L ? 1.3 : 1.9); } q.x = e.x; q.z = e.z; q.yaw = e.yaw; q.sp = Math.abs(sp); q.sl = e.slow; q.st = L ? 'rush' : 'stalk'; q.t = sp ? 1 : 0.2; q.pose(dt); e.m.visible = true;
    } this.hb = (this.hb || 0) - dt; if (this.hb <= 0) { this.hb = 0.4 + clamp(near / 16) * 0.7; A.sfx('hb', null, 1, 1.1 - clamp(near / 16) * 0.7); } this.legs.flush(this.list.map((e) => e.q));
  }
}
/** La Quieta de la nave: te sigue por los pasillos y solo camina cuando no la alumbras */
export class Acecho extends Walker {
  constructor(q) { super(q.m); this.q = q; this.cd = 12; q.wake = 1; q.stun = 0; }
  shot(g, n = 1) { if (this.state === 'away') return false; this.hp -= n; this.stun = 1.4; g.fx.burst(this.x, 1.5, this.z, 5, 3, [0.9, 0.12, 0.06]); if (this.hp <= 0) { A.sfx('moan', this, 1.6); A.sfx('clatter', this, 1.6); g.fx.burst(this.x, 1.4, this.z, 50, 5, [1.2, 0.3, 0.12]); this.away(45); } return true; }
  show(x, z, g, k = 1) { const q = this.q; q.x = this.x = x; q.z = this.z = z; q.yaw = Math.atan2(g.p.x - x, g.p.z - z); q.set(k); this.m.visible = true; }
  update(dt, g, calm) {
    if (this.state === 'away') { if (!calm || (this.cd -= dt) > 0) return; const C = cells.map(([x, y]) => ({ x: x * T, z: y * T })); for (let i = 0; i < 40; i++) { const c = pick(C), d = D(c, g.p); if (d < 7 || d > 15 || ((c.x - g.p.x) * g.fwd.x + (c.z - g.p.z) * g.fwd.z) / d > 0.2) continue; const l = path(c.x, c.z, g.p.x, g.p.z).length; if (l < 2 || l > 11) continue; this.put(c); this.state = 'stalk'; this.hp = 26; this.stun = 0; this.look = 0; this.k = 1; this.sk = 0; A.sfx('moan', c, 1.8); g.hint('quieta', 'HAY ALGO DETRÁS DE TI. SOLO CAMINA SI NO LA ALUMBRAS.'); break; } return; }
    const d = D(this, g.p), dot = ((this.x - g.p.x) * g.fwd.x + (this.z - g.p.z) * g.fwd.z) / (d || 1), L = los(g.p.x, g.p.z, this.x, this.z), seen = d < 15 && dot > 0.62 && L && g.lightOn; this.stun = Math.max(0, this.stun - dt); if (g.hidden && d < 4) return this.away(25); if (!calm && !seen) return this.away(25);
    if (seen) { this.look += dt; if (this.mv) { this.mv = 0; if (d < 5) { A.sfx('sting', this, 1.2); g.gl = Math.max(g.gl, 0.5); g.shake = 0.4; } } g.san -= dt * 0.01; if (this.look > 5.5) { g.flick = 0.6; A.sfx('scrape', this, 1.6); this.away(24 + Math.random() * 14); } this.q.stun = this.stun; return; }
    if (this.stun) return; this.mv = 1; if (L && d < 3) { const a = Math.atan2(g.p.x - this.x, g.p.z - this.z); this.x += Math.sin(a) * dt * 2.8; this.z += Math.cos(a) * dt * 2.8; this.yaw = a; } else this.go(dt, g.p, 2.9); collide(this, 0.3); this.sk -= dt; if (this.sk <= 0) { this.sk = 0.6; A.sfx('scrape', this, 1.7); } this.show(this.x, this.z, g, clamp((d - 1.5) / 5)); if (d < 1.15 && !g.hidden) { g.bite(34, 'quieta', this); this.away(32); }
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
