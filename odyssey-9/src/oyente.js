// El Oyente: ciego, con bocinas por orejas. Viene cuando haces ruido, te habla por la rendija y arranca el escondite si llegaste tarde.
import * as THREE from 'three';
import * as A from './audio.js';
import { los, path } from './map.js';
import { clamp, damp, lerp, smooth, fbm, rng, angDiff, pick } from './util.js';
import { Walker, D, spot } from './ai.js';
import { rough, tint, strand, cyl, mat, geo, brazoGeo } from './llaves.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Voz en inglés, subtítulo en español
export const LINES = {
  o1: [null, '«Te oí, capitán.»'], o2: [null, '«Oigo tu corazón.»'], o3: ['algo', '¿Capitán? Ya se fue. Ya puedes salir.'], o4: [null, '«Nadie. Aquí no hay nadie.»'], o5: [null, '«Te encontré.»'], o6: [null, '«No le puedes cerrar la puerta a una llave.»'],
  o7: [null, '«Corre.»'], o8: [null, '«Muy lento, capitán.»'], o9: [null, '«Respira para mí. Solo una vez.»'], oa: ['speed', 'No te muevas. Nos puede oír.'], ob: [null, '«Me gusta cuando se esconden.»'], oc: ['kreek', 'Capitán… ¿por qué cerraste la puerta?'], od: [null, 'Advertencia. Fuga de oxígeno.'], oe: [null, 'Energía principal fuera de línea.'],
};
const PI = Math.PI, RUST = [0.8, 0.62, 0.52], MEAT = [0.52, 0.2, 0.17], BONE = [0.78, 0.7, 0.54], SKIN = [0.62, 0.5, 0.44], DARK = [0.012, 0.008, 0.008], R = (a, b) => a + Math.random() * (b - a);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- Modelo ---------- */
/** De la cadera al cuello: espinazo doblado, costillas abiertas y un manojo de llaves clavado en la espalda */
function torso() {
  const r = rng(51), L = [], add = (g, c) => L.push(tint(g, c)); add(rough(strand([[0, -0.05, 0], [0, 0.3, -0.1], [0, 0.68, -0.15], [0, 0.98, -0.04], [0, 1.14, 0.2]], 0.07, 40, 12), 0.6), MEAT); add(rough(new THREE.SphereGeometry(0.15, 20, 16).scale(1.15, 0.7, 0.85), 0.6), MEAT);
  for (let i = 0; i < 11; i++) { const t = i / 10; add(new THREE.ConeGeometry(0.024, 0.13, 7).rotateX(-1.9).translate(0, 0.1 + t * 0.85, -0.19 - Math.sin(t * PI) * 0.06), BONE); }
  for (let i = 0; i < 7; i++) for (const q of [-1, 1]) { const y = 0.44 + i * 0.075, w = 0.17 + Math.sin((i / 6) * 2.4) * 0.07; add(strand([[0, y, -0.14], [q * w, y + 0.01, -0.1], [q * w * 1.08, y - 0.05, 0.06], [q * 0.05 * (1 + (i % 3)), y - 0.1, 0.17]], 0.014, 16, 7), BONE); }
  add(rough(new THREE.SphereGeometry(0.16, 20, 16).scale(1, 1.6, 0.6).translate(0, 0.66, -0.02), 0.9), [0.3, 0.08, 0.07]); for (const q of [-1, 1]) add(rough(strand([[0, 1, -0.06], [q * 0.17, 1.01, -0.05], [q * 0.27, 0.95, 0]], 0.055, 14, 9), 0.6), MEAT);
  for (let i = 0; i < 34; i++) { const t = r(), a = (r() - 0.5) * 2.2, l = 0.24 + r() * 0.34, g = mergeGeometries([new THREE.CylinderGeometry(0.013, 0.01, l, 6).translate(0, -l / 2, 0), new THREE.BoxGeometry(0.06, 0.03, 0.014).translate(0.032, -l + 0.03, 0), new THREE.BoxGeometry(0.045, 0.024, 0.014).translate(0.026, -l + 0.09, 0), new THREE.TorusGeometry(0.036, 0.011, 6, 14).translate(0, 0.03, 0)].map((q) => q.toNonIndexed())); g.rotateY(r() * 6).rotateX(-2.2 + r() * 1.4).rotateY(a).translate(Math.sin(a) * 0.11, 0.35 + t * 0.62, -0.17 - Math.cos(a) * 0.05); add(g, RUST); }
  return mergeGeometries(L);
}
/** Cabeza sin ojos: piel cosida sobre las cuencas y una cerradura con dientes en lugar de cara. Mira a +z */
function cabeza() {
  const r = rng(23), L = [], add = (g, c) => L.push(tint(g, c)), s = new THREE.SphereGeometry(1, 72, 56), p = s.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = smooth(0, 0.4, z), e = smooth(1, 0.3, Math.hypot((Math.abs(x) - 0.42) / 0.27, (y - 0.42) / 0.2)) * f, m = smooth(1.1, 0.6, Math.hypot(x / 0.42, (y + 0.08) / 0.32)) * f, sl = smooth(0.34, 0.16, Math.abs(x) - Math.max(0, -y - 0.2) * 0.22) * smooth(-0.05, -0.2, y) * smooth(-0.98, -0.8, y) * f, n = fbm(x * 0.5 + 0.5, y * 0.5 + 0.5 + z * 0.3, 8, 4, 5), k = 1 + (n - 0.5) * 0.16 - e * 0.13 - Math.max(m, sl) * 0.42; p.setXYZ(i, x * 0.175 * k, y * 0.265 * (y > 0 ? 1.08 : 1), z * 0.2 * k); } s.computeVertexNormals(); add(s, SKIN);
  for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { const x = q * (0.035 + i * 0.016); add(strand([[x - 0.006, 0.148, 0.168], [x, 0.118, 0.186 - i * 0.005], [x + 0.006, 0.088, 0.17]], 0.0042, 8, 5), DARK); } // puntadas
  add(rough(new THREE.TorusGeometry(0.083, 0.02, 12, 40, PI * 1.62).rotateZ(-PI * 0.31).translate(0, -0.022, 0.158), 0.4), RUST); for (const q of [-1, 1]) add(strand([[q * 0.042, -0.095, 0.162], [q * 0.055, -0.17, 0.15], [q * 0.078, -0.245, 0.11]], 0.017, 14, 8), RUST);
  for (let i = 0; i < 22; i++) { const a = -0.9 + (i / 21) * (PI + 1.8), l = 0.045 + r() * 0.04; add(new THREE.ConeGeometry(0.0075, l, 6).rotateZ(PI).translate(0, -l / 2, 0).rotateX(-0.25).translate(0, 0.076, 0).rotateZ(a - PI / 2).translate(0, -0.022, 0.166), BONE); } for (const q of [-1, 1]) for (let i = 0; i < 8; i++) { const l = 0.035 + r() * 0.03; add(new THREE.ConeGeometry(0.007, l, 6).rotateZ(q * PI / 2).translate(-q * l / 2, 0, 0).translate(q * (0.045 + i * 0.0035), -0.1 - i * 0.018, 0.163 - i * 0.005), BONE); }
  for (let i = 0; i < 20; i++) { const a = PI + (r() - 0.5) * 3.2, x = Math.sin(a), z = Math.cos(a), e = 0.3 + r() * 0.5; add(strand([[x * 0.08, 0.27, z * 0.08], [x * 0.19, 0.12, z * 0.2], [x * 0.2 + (r() - 0.5) * 0.1, -e * 0.5, z * 0.22], [x * 0.17 + (r() - 0.5) * 0.16, -e, z * 0.18]], 0.006, 14, 4), [0.06, 0.045, 0.04]); } return mergeGeometries(L);
}
/** Bocina de gramófono hecha de hueso y hierro: se abre hacia +x */
function bocina() { const P = []; for (let i = 0; i <= 18; i++) { const t = i / 18; P.push(new THREE.Vector2(0.02 + t ** 2.6 * 0.17, t * 0.3)); } const L = [tint(rough(new THREE.LatheGeometry(P, 34), 0.35), RUST), tint(new THREE.TorusGeometry(0.19, 0.011, 8, 40).rotateX(PI / 2).translate(0, 0.3, 0), BONE)]; for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; L.push(tint(strand([[Math.cos(a) * 0.025, 0.02, Math.sin(a) * 0.025], [Math.cos(a) * 0.045, 0.17, Math.sin(a) * 0.045], [Math.cos(a) * 0.15, 0.285, Math.sin(a) * 0.15]], 0.006, 12, 5), MEAT)); } return mergeGeometries(L).rotateZ(-PI / 2); }
/** Pata con la rodilla al revés y garras de llave. La cadera queda en el origen */
function pata() { const L = [tint(rough(strand([[0, 0.02, 0], [0.02, -0.26, 0.17], [0.02, -0.5, 0.16]], 0.062, 18, 10), 0.8), MEAT), tint(rough(strand([[0.02, -0.48, 0.17], [0.02, -0.68, -0.05], [0.02, -0.86, -0.13]], 0.04, 16, 9), 0.7), MEAT), tint(rough(strand([[0.02, -0.84, -0.13], [0.02, -0.96, -0.02], [0.02, -1.02, 0.1]], 0.032, 14, 8), 0.6), RUST), tint(new THREE.SphereGeometry(0.062, 12, 9).translate(0.02, -0.49, 0.18), BONE)]; for (let i = -1; i < 2; i++) L.push(tint(strand([[0.02, -0.99, 0.06], [0.02 + i * 0.05, -0.98, 0.16], [0.02 + i * 0.085, -1.035, 0.25]], 0.014, 10, 6), RUST)); return mergeGeometries(L); }

export function buildOyente(tx) {
  const m = new THREE.Group(), mt = mat(tx, { side: THREE.DoubleSide }), u = (m.userData = { hy: 2.3 }); mt.color.setScalar(2); m.rotation.order = 'YXZ'; const me = (g, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, mt); o.castShadow = true; o.position.set(x, y, z); o.rotation.order = 'YXZ'; p.add(o); return o; };
  const T = (u.t = new THREE.Group()); T.position.y = 1.05; m.add(T); me(torso(), T); u.leg = [-1, 1].map((q) => me(pata(), m, q * 0.12, 1.05, 0)); u.arm = [-1, 1].map((q) => me(geo('a', brazoGeo), T, q * 0.28, 0.93, 0.02)); const H = (u.h = new THREE.Group()); H.rotation.order = 'YXZ'; H.position.set(0, 1.25, 0.3); T.add(H); me(cabeza(), H); const hg = bocina();
  u.ear = [-1, 1].map((q) => { const o = me(hg, H, q * 0.14, 0.07, -0.02); o.userData.y = q > 0 ? -0.5 : PI + 0.5; o.rotation.y = o.userData.y; return o; }); for (const q of [-1, 1]) { const o = me(hg, H, q * 0.07, 0.2, -0.1); o.scale.setScalar(0.52); o.rotation.set(0, q > 0 ? 0.3 : PI - 0.3, q * 0.9); }
  const gl = (u.gl = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.34), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0.3 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k;varying vec2 v;void main(){vec2 p=(v-vec2(.5,.68))*vec2(.2,.34);float a=smoothstep(.07,.0,length(p)),b=smoothstep(.03+max(0.,-p.y)*.16,.0,abs(p.x))*step(p.y,0.)*smoothstep(-.22,-.12,p.y);gl_FragColor=vec4(vec3(1.9,.16,.04)*k*max(a*a,b*.6),1.);}' }))); gl.position.set(0, -0.085, 0.13); H.add(gl); return m;
}

/* ---------- Comportamiento ---------- */
const frente = (h, d = 1.12) => ({ x: h.x + Math.sin(h.ry) * d, z: h.z + Math.cos(h.ry) * d });
export class Oyente extends Walker {
  /** c: { say(clave), big, hint, sub, W, g } */
  constructor(m, c) { super(m); this.c = c; this.ph = 0; this.hc = 0; this.reset(); }
  reset() { this.q = []; this.n = 0; this.veces = 0; this.roto = 0; this.lock = 0; this.mira = null; this.ult = null; this.hid = null; this.sordo = true; this.voz = 0; this.baja = 0; this.state = 'away'; this.cd = 6; this.m.visible = false; }
  away(cd) { super.away(cd); this.lock = 0; this.mira = null; this.q = []; this.n = Math.min(this.n, 0.25); this.c.fin?.(); }
  get on() { return this.state !== 'away'; }
  di(k) { this.voz = this.c.say(k) || 1.6; return this.voz; }
  luego(t, f) { this.q.push([t, f]); }
  /** Algo sonó con alcance r en p */
  oir(r, p, k) {
    if (this.sordo) return; this.n = Math.min(1.05, this.n + (k ?? (r >= 15 ? 0.042 : r >= 14 ? 0.022 : r >= 11 ? 0.042 : r >= 9 ? 0.045 : r >= 5 ? 0.07 : 0))); if (r >= 4) { this.ult = { x: p.x, z: p.z }; this.ut = 0; }
  }
  /** w: { ok: puede empezar, pelea: hay balacera obligada, fuerza, vel, mic } */
  update(dt, g, w) {
    const act = g.ch >= 10 && !g.finale; this.sordo = !act || w.pelea || g.scene; if (!act) { this.n = 0; if (this.on) this.away(30); return; } if (w.pelea && this.on && !this.lock) this.away(25);
    this.t += dt; this.ut = (this.ut ?? 9) + dt; this.voz = Math.max(0, this.voz - dt); for (let i = this.q.length; i--;) if ((this.q[i][0] -= dt) <= 0) this.q.splice(i, 1)[0][1](); if (w.mic) this.oir(w.mic > 0.25 ? 12 : 0, g.p, w.mic * dt * 0.9);
    if (this.state !== 'rompe' && this.state !== 'acecha') this.n = Math.max(0, this.n - dt * (w.pelea ? 0.4 : g.hidden || g.crouch || w.vel < 0.3 ? 0.13 : 0.05)); if (this.hid !== g.hidden) { this.hid = g.hidden; this.hd = this.on ? D(this, g.p) : 99; this.tarde = g.hidden && ((this.state === 'caza' && this.hd < 11) || (this.hd < 6.5 && los(this.x, this.z, this.hid.x + Math.sin(this.hid.ry) * 0.8, this.hid.z + Math.cos(this.hid.ry) * 0.8))); }
    if (!this.on) { this.cd -= dt; if (this.cd > 0 || !w.ok) this.n = Math.min(this.n, 0.88); if (w.ok && (w.fuerza || (this.n >= 1 && this.cd <= 0))) this.viene(g); return; }
    this[this.state](dt, g, w); if (this.on) this.pose(dt, g);
  }
  viene0() { const { W, g } = this.c; A.hush(1.3); g.flick = 1.1; A.sfx('powerdown', null, 0.5); W; }
  viene(dt, g) {
    if (dt && dt.p) { // arranca
      g = dt; const c = spot(g.p, 22, 44) || spot(g.p, 12, 70); if (!c) { this.cd = 5; return; } this.viene0(); this.put(c); this.state = 'viene'; this.t = 0; this.n = 1; this.veces++; this.ult = { x: g.p.x, z: g.p.z }; this.sp = clamp((path(c.x, c.z, g.p.x, g.p.z).length * 2) / 9.5, 2.6, 5.4); this.stp = 0; this.hp = 46; this.slow = 0; this.hid = g.hidden; this.tarde = 0; this.ro = 0; A.sfx('growl', this, 1.6);
      this.luego(0.9, () => this.di('o1')); this.c.big('TE OYÓ', this.veces < 3 ? 'Es ciego. Escóndete y no hagas ruido.' : 'Escóndete.', 2.4); if (this.veces === 2) this.comp = 1; return;
    }
    const h = g.hidden, to = h ? frente(h) : this.ult, d = D(this, g.p), L = los(g.p.x, g.p.z, this.x, this.z); if (!h && this.t < 6) this.ult = { x: g.p.x, z: g.p.z }; if (h && this.comp && this.t > 1.5 && !this.voz) { this.comp = 0; this.di('oa'); }
    this.pasos(dt, g, this.sp); const ya = this.go(dt, to, this.sp * (this.slow > 0 ? 0.5 : 1)); this.slow -= dt; if (!h && ((L && d < 9 && this.c.vel() > 1.6) || d < 2)) return this.persigue(g); if (h && (D(this, to) < 0.7 || (ya && d < 3.4))) return this.llega(g, h); if (!h && (ya || D(this, to) < 0.8)) { this.state = 'busca'; this.t = 0; this.w = null; } else if (this.t > 24) this.vete(g);
  }
  llega(g, h) { const f = frente(h, h.kind === 'locker' ? 1.0 : 1.75); this.x = f.x; this.z = f.z; this.h = h; this.t = 0; this.fr = 0; if (this.tarde) return this.arranca(g, 1); this.state = 'acecha'; this.n = 0.3; A.hush(2.5); A.sfx('creak', this, 1.2); this.c.hint('hold2', 'NO RESPIRES: MANTÉN [ESPACIO] HASTA QUE SE VAYA'); this.luego(1.1, () => this.di(this.veces % 2 ? 'o2' : 'o9')); if (this.veces > 1) this.luego(5, () => this.di('o3')); }
  /** Pegado al escondite, escuchando */
  acecha(dt, g) {
    const h = this.h; if (!g.hidden) return this.persigue(g); this.yaw += angDiff(Math.atan2(h.x - this.x, h.z - this.z), this.yaw) * Math.min(1, dt * 6); this.baja = damp(this.baja, h.kind === 'locker' ? 0 : 1, 3, dt); this.n = clamp(this.n + (g.holding ? -0.13 : 0.19) * dt, 0, 1.05); g.gl = Math.max(g.gl, 0.1 + this.n * 0.15); this.fr -= dt; if (this.fr <= 0) { this.fr = R(1.2, 2.4); A.sfx(pick(['gasp', 'click', 'rattle']), { x: this.x, y: 1.6, z: this.z }, 1.2); }
    if (this.n >= 1) return this.arranca(g, 0); if (this.t > 9.2) { this.di('o4'); this.t = 0; this.state = this.veces === 2 || (this.veces > 2 && Math.random() < 0.5) ? 'amaga' : 'sale'; this.f = 0; this.out = spot(g.p, 20, 60) || { x: 30, z: 40 }; this.rt = 0; }
  }
  /** Finge que se va. No se fue. */
  amaga(dt, g) {
    if (!g.hidden) { if (!this.m.visible) { const c = spot(g.p, 5, 12); if (c) this.put(c); } return this.persigue(g); } if (this.t < 2.2) { this.go(dt, this.out, 2.2); this.pasos(dt, g, 2.2); this.baja = damp(this.baja, 0, 4, dt); return; } if (this.f === 0) { this.f = 1; this.m.visible = false; A.hush(4.5); }
    if (this.t > 5.6 && this.f === 1) { this.f = 2; const p = frente(this.h, this.h.kind === 'locker' ? 0.72 : 1.5); this.x = p.x; this.z = p.z; this.m.visible = true; this.yaw = Math.atan2(this.h.x - p.x, this.h.z - p.z); this.baja = this.h.kind === 'locker' ? 0 : 1; A.sfx('bang', this, 2.4); A.sfx('sting', null, 1.1); A.sfx('shriek', this, 1); g.shake = 1; g.gl = 0.7; this.luego(0.8, () => this.di('ob')); } if (this.t > 8.4) { this.t = 0; this.state = 'sale'; }
  }
  sale(dt, g) { const d = D(this, g.p); this.baja = damp(this.baja, 0, 4, dt); this.go(dt, this.out, 2.7); this.pasos(dt, g, 2.7); if (!g.hidden && d < 5 && this.c.vel() > 1.6 && los(g.p.x, g.p.z, this.x, this.z)) return this.persigue(g); if (this.t > 15 || (d > 13 && !los(g.p.x, g.p.z, this.x, this.z))) this.away(R(55, 80)); }
  /** Un altavoz sonó lejos: va para allá */
  distrae(p, u) { if (!this.on || this.lock) return; this.q = []; this.state = 'lejos'; this.t = 0; this.rt = 0; this.w = { x: p.x + Math.sin(u.ry) * 0.5, z: p.z + Math.cos(u.ry) * 0.5 }; }
  lejos(dt, g) { const d = D(this, g.p); this.baja = damp(this.baja, 0, 4, dt); this.pasos(dt, g, 4.4); if (!g.hidden && d < 3.5 && this.t > 1.5 && this.c.vel() > 1.6 && los(g.p.x, g.p.z, this.x, this.z)) return this.persigue(g); if (this.go(dt, this.w, 4.4) || D(this, this.w) < 1 || this.t > 16) { this.di('o4'); this.vete(g); } }
  vete(g) { this.state = 'sale'; this.t = 0; this.out = spot(g.p, 20, 60) || { x: 30, z: 40 }; this.rt = 0; }
  /** Llegó y no te encontró: olfatea alrededor */
  busca(dt, g) {
    const d = D(this, g.p), L = los(g.p.x, g.p.z, this.x, this.z); if (g.hidden) { if (this.tarde || d < 5) { const f = frente(g.hidden); if (this.go(dt, f, 3) || D(this, f) < 0.7) return this.llega(g, g.hidden); this.pasos(dt, g, 3); return; } } else if (d < 1.7 || (L && d < 8 && this.c.vel() > 1.6) || (this.ut < 0.2 && d < 9 && L)) return this.persigue(g);
    if (!this.w || D(this, this.w) < 1) this.w = this.ut < 0.3 ? { ...this.ult } : spot(this, 2, 9, false) || this.ult; this.go(dt, this.w, 1.7); this.pasos(dt, g, 1.7); if (this.t > 8) { this.di('o4'); this.vete(g); }
  }
  persigue(g) { this.state = 'caza'; this.t = 0; this.sil = 0; this.baja = 0; this.q = []; A.scare(0.85); g.shake = 0.9; g.gl = 0.7; this.c.hint('oyecaza', '¡CORRE! LAS BALAS SOLO LO FRENAN.'); }
  caza(dt, g) {
    const d = D(this, g.p), L = los(g.p.x, g.p.z, this.x, this.z); this.slow = Math.max(0, this.slow - dt); if (this.t < 0.7) { this.yaw = Math.atan2(g.p.x - this.x, g.p.z - this.z); return; } this.n = Math.max(this.n, 0.7); if (g.hidden) { const f = frente(g.hidden); if (this.go(dt, f, 4.6) || D(this, f) < 0.8) return this.llega(g, g.hidden); this.pasos(dt, g, 4.6); return; }
    const sp = 4.45 * (this.slow ? 0.35 : 1); if (L && d < 2.4) { const a = (this.yaw = Math.atan2(g.p.x - this.x, g.p.z - this.z)); this.x += Math.sin(a) * sp * dt; this.z += Math.cos(a) * sp * dt; } else this.go(dt, g.p, sp); this.pasos(dt, g, sp); g.gl = Math.max(g.gl, 0.3 * clamp(1 - d / 8)); if (d < 1.15) return g.kill('oyente', this); this.sil = L ? 0 : this.sil + dt; if (this.t > 15 || d > 17 || (this.sil > 2.5 && this.ut > 1.5)) { this.state = 'busca'; this.t = 2; this.w = null; }
  }
  /** Te oyó o te vio entrar: arranca la puerta, te habla en la cara y te suelta una vez */
  arranca(g, tarde) { this.state = 'rompe'; this.t = 0; this.f = 0; this.q = []; this.lock = 1; this.n = 1; g.holding = false; this.di(tarde ? 'o8' : 'o5'); A.hush(1); }
  rompe(dt, g) {
    const h = this.h, t = this.t, { W } = this.c, paso = (n, a, k) => { if (this.f === n && t > a) { this.f++; W.aplasta(h, k); A.sfx('bang', this, 1.6 + k); A.sfx('crack', this, 1.2); g.shake = 0.5 + k * 0.8; g.gl = 0.3 + k * 0.5; g.fx?.burst(h.x + Math.sin(h.ry) * 0.4, 1, h.z + Math.cos(h.ry) * 0.4, 14, 4, [2, 1, 0.4]); return 1; } return 0; };
    if (this.f < 3) this.baja = damp(this.baja, h.kind === 'locker' ? 0 : 1, 6, dt); paso(0, 1.5, 0.22); paso(1, 2.1, 0.55); if (paso(2, 2.7, 1)) { const f = frente(h, 0.62); h.roto = 1; this.roto++; if (h.kind === 'locker') W.puerta(h); g.hidden = null; this.hid = null; g.back = f; g.p.x = f.x; g.p.z = f.z; g.light = true; g.bat = Math.max(g.bat, 0.3); A.sfx('clatter', this, 2); A.sfx('growl', this, 1.8); const q = frente(h, 1.55); this.x = q.x; this.z = q.z; this.baja = 0; this.luego(0.7, () => this.di(this.roto % 2 ? 'o6' : 'ob')); }
    if (this.f < 3) return; this.yaw = Math.atan2(g.p.x - this.x, g.p.z - this.z); this.mira = [this.x, this.z, 0.2]; g.gl = Math.max(g.gl, 0.15); if (t < 6.2) return;
    if (this.f === 3) { if (this.ro || g.hp <= 50) return g.kill('oyente', this); this.f = 4; this.ro = 1; this.di('o7'); g.bite(45, 'oyente', this); this.lock = 0; this.mira = null; g.yaw = Math.atan2(this.x - g.p.x, this.z - g.p.z) + (Math.random() - 0.5) * 0.3; this.n = 0.8; } if (t > 8.6) this.persigue(g);
  }
  pasos(dt, g, sp) { this.stp = (this.stp || 0) - sp * dt; if (this.stp > 0) return; this.stp = 1.5; const d = D(this, g.p), k = clamp(1.25 - d / 26, 0.25, 1); A.sfx('thud', { x: this.x, y: 0.1, z: this.z }, 1.7 * k); A.sfx('keys', this, 0.5 * k); if (d < 16) g.shake = Math.max(g.shake, 0.3 * (1 - d / 16)); if (d < 14 && Math.random() < 0.35) g.flick = Math.max(g.flick, 0.16); }
  /** Las balas lo frenan; con muchas, se larga */
  shot(g, n = 1) { if (!this.on || this.lock) return false; this.slow = 0.3; this.hp -= n; g.fx?.burst(this.x, 1.7, this.z, 4, 3, [1.4, 0.3, 0.12]); if (this.state !== 'caza' && this.state !== 'rompe') this.persigue(g); if (this.hp <= 0) { A.sfx('shriek', this, 1.8); g.flick = 0.7; this.away(R(50, 70)); } return true; }
  /* Movimiento a doce cuadros por segundo: se ve mal, y de eso se trata */
  pose(dt, g) {
    const m = this.m, u = m.userData, mv = Math.hypot(this.x - (this.px ?? this.x), this.z - (this.pz ?? this.z)) / Math.max(dt, 0.001); this.px = this.x; this.pz = this.z; this.ph += Math.min(mv, 6) * dt * 2.1; this.hc -= dt; const B = this.baja, c = this.state === 'caza' ? 1 : 0; m.position.set(this.x, 0, this.z); m.rotation.y = this.yaw; if (this.hc > 0) return; this.hc = 1 / 12;
    const s = Math.sin(this.ph), w = clamp(mv / 2.5), j = () => Math.random() - 0.5, T = g.t; u.leg.forEach((l, i) => { const q = i ? s : -s; l.rotation.x = q * 0.62 * w; l.position.y = 1.05 - B * 0.34; l.scale.y = 1 - B * 0.34 - Math.max(0, i ? Math.cos(this.ph) : -Math.cos(this.ph)) * 0.12 * w; });
    u.t.position.y = 1.05 - B * 0.34 + Math.abs(s) * 0.05 * w; u.t.rotation.set(0.12 + c * 0.38 + B * 1.18 + j() * 0.03, s * 0.1 * w, j() * 0.04); u.arm.forEach((a, i) => { const q = i ? 1 : -1, fr = this.state === 'rompe' ? 1 : 0; a.rotation.set(-u.t.rotation.x * 0.8 + (i ? -s : s) * 0.4 * w - c * 1.1 - fr * (0.9 + Math.sin(T * 17 + i * 2) * 0.5) - B * 0.3, 0, q * (0.1 + B * 0.25 + c * 0.12)); });
    const no = this.state === 'acecha' || this.state === 'busca' ? 1 : 0; if (Math.random() < 0.1 + no * 0.1) { this.hx = j() * 0.5; this.hz = j() * (0.7 + no * 0.5); this.hy = j() * (no ? 0.5 : 0.25); } u.h.rotation.set(-u.t.rotation.x * 0.85 + (this.hx || 0) * 0.4 + (this.f > 2 && this.state === 'rompe' ? 0.32 : 0.12), this.hy || 0, (this.hz || 0) + j() * 0.05); u.ear.forEach((e, i) => { e.rotation.y = e.userData.y + Math.sin(T * (2.3 + i) + i) * 0.28 + j() * 0.16; }); u.gl.material.uniforms.k.value = this.voz > 0 ? 0.7 + Math.random() * 0.7 : 0.22 + Math.sin(T * 2) * 0.06;
  }
}
