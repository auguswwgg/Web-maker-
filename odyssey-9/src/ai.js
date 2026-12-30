import { cells, T, H, los, path, doorAt, idx, cellOf, roomAt, DOORS } from './map.js';
import { clamp, damp, lerp, pick, smooth, angDiff } from './util.js';
import * as A from './audio.js';

const D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const R = (a, b) => a + Math.random() * (b - a);
const face = (o, p) => Math.atan2(p.x - o.x, p.z - o.z);
/** Celda aleatoria a cierta distancia de recorrido, opcionalmente fuera de la vista */
function spot(p, min, max, hidden = true) {
  for (let i = 0; i < 80; i++) { const [x, y] = pick(cells), c = { x: x * T, z: y * T }; if (doorAt.has(idx(x, y))) continue; if (hidden && los(p.x, p.z, c.x, c.z)) continue; const l = path(c.x, c.z, p.x, p.z).length; if (l * T >= min && l * T <= max) return c; }
  return null;
}
class Walker { // sigue rutas BFS y abre puertas a su paso
  constructor(m) { this.m = m; this.x = 0; this.z = 0; this.yaw = 0; this.state = 'away'; this.t = 0; this.cd = 20; this.route = []; this.rt = 0; this.stun = 0; m.visible = false; }
  put(c) { this.x = c.x; this.z = c.z; this.route = []; this.rt = 0; this.m.visible = true; }
  go(dt, to, sp) {
    this.rt -= dt; if (this.rt <= 0) { this.route = path(this.x, this.z, to.x, to.z); this.rt = 0.5; }
    let n = this.route[0]; if (!n) return true;
    while (n && Math.hypot(n[0] - this.x, n[1] - this.z) < 0.25) { this.route.shift(); n = this.route[0]; } if (!n) return true;
    const d = doorAt.get(idx(...cellOf(n[0], n[1]))); if (d && !d.lock && !d.want) { d.want = true; A.sfx('door', { x: d.wx, z: d.wz }, 0.9); } if (d && d.open < 0.6) sp *= 0.12;
    const a = Math.atan2(n[0] - this.x, n[1] - this.z); this.x += Math.sin(a) * sp * dt; this.z += Math.cos(a) * sp * dt; this.yaw += angDiff(a, this.yaw) * Math.min(1, dt * 6); return false;
  }
  away(cd) { this.state = 'away'; this.cd = cd; this.m.visible = false; }
}

export class Golden extends Walker {
  update(dt, g) {
    const m = this.m; if (this.state === 'away') {
      this.cd -= dt; if (this.cd > 0 || !g.lightOn || g.hidden || g.danger > 0.45 || g.act < 1) return;
      const f = g.fwd, c = cells.map(([x, y]) => ({ x: x * T, z: y * T })).filter((c) => { const d = D(c, g.p); return d > 6.5 && d < 15 && ((c.x - g.p.x) * f.x + (c.z - g.p.z) * f.z) / d > 0.975 && !doorAt.has(idx(...cellOf(c.x, c.z))) && los(g.p.x, g.p.z, c.x, c.z); }).sort((a, b) => D(b, g.p) - D(a, g.p));
      if (!c.length) return; this.put(c[0]); this.state = 'watch'; this.look = this.gr = 0; g.flick = 0.35; g.hint('gold', 'NO APARTES LA VISTA. NO APAGUES LA LUZ.'); A.sfx('drone', { x: this.x, z: this.z }, 0.9);
    }
    if (this.state === 'watch') {
      const d = D(this, g.p), dot = ((this.x - g.p.x) * g.fwd.x + (this.z - g.p.z) * g.fwd.z) / d, seen = dot > 0.72 && los(g.p.x, g.p.z, this.x, this.z) && g.lightOn;
      m.position.set(this.x, 1.42 + Math.sin(g.t * 0.7) * 0.02, this.z); m.rotation.set(0, face(this, g.p), 0.05 * Math.sin(g.t * 0.4)); m.scale.setScalar(1.05);
      if (g.hidden) return this.away(R(30, 50));
      if (seen) { this.look += dt; this.gr = 0; g.san -= dt * 0.014; g.gl = Math.max(g.gl, 0.12 + this.look * 0.05); if (Math.random() < dt * (1 + this.look)) g.flick = 0.08; } else this.gr += dt;
      if (this.look > 6) { g.flick = 0.3; this.away(R(45, 85)); A.sfx('keys', { x: this.x, z: this.z }, 0.7); } else if (this.gr > 0.75 || d < 2.4) { this.state = 'face'; this.t = 0; g.jump(); }
    }
    if (this.state === 'face') {
      const c = g.cam.position; m.position.set(c.x + g.look.x * 0.66, c.y + g.look.y * 0.66 + 0.02, c.z + g.look.z * 0.66); m.rotation.set(g.pitch * 0.9, g.yaw, 0.06); m.scale.setScalar(0.92);
      this.t += dt; if (this.t > 1.5) { g.hitSanity(0.3, 'golden'); this.away(R(50, 90)); g.flick = 0.5; }
    }
  }
  shot(g) { if (this.state !== 'watch') return false; this.away(R(70, 110)); g.flick = 0.4; A.sfx('keys', this, 1.2); return true; }
}

export class Centipede extends Walker {
  constructor(m) { super(m); this.h = 1; this.ck = 0; this.wander = null; }
  update(dt, g) {
    const m = this.m, d = D(this, g.p); if (g.act < 2) return;
    if (this.state === 'away') { this.cd -= dt * (g.lightOn ? 1 : 1.8); if (this.cd <= 0) { const c = spot(g.p, 12, 34); if (c) { this.put(c); this.state = 'crawl'; this.h = 1; this.prep = this.lit = this.life = 0; A.sfx('duct', this, 1); } } return; }
    if (this.stun > 0) { this.stun -= dt; m.userData.amp.value = 2.6; if (this.stun <= 0) this.flee(); this.pose(dt, g); return; } m.userData.amp.value = 1;
    this.ck -= dt; if (this.ck <= 0) { A.sfx('click', { x: this.x, y: 2.4, z: this.z }, 1.2); this.ck = this.state === 'lunge' ? 0.18 : R(0.9, 2.8); if (Math.random() < 0.18) A.sfx('duct', { x: this.x, y: 2.8, z: this.z }, 0.6); }
    const L = d < 9 && los(g.p.x, g.p.z, this.x, this.z), beam = g.lightOn && L && ((this.x - g.p.x) * g.fwd.x + (this.z - g.p.z) * g.fwd.z) / d > 0.91 && g.pitch > -0.5;
    if (this.state === 'crawl') {
      this.life += dt; const n = g.noise; let to, sp = 1.5; if (g.t - n.t < 11 && D(n, this) < n.r + 8) { to = n; sp = 2.7; } else if (!g.lightOn && d < 14 && !g.hidden) { to = g.p; sp = 2.1; } else { if (!this.wander || D(this.wander, this) < 1.2) this.wander = spot(g.p, 3, 16, false) || g.p; to = this.wander; }
      this.go(dt, to, sp); if (this.life > 75 && d > 9) return this.away(R(20, 45));
      if (L && d < 5 && !g.hidden) { g.hint('cent', 'ALÚMBRALA DE FRENTE. ODIA LA LUZ.'); if (beam) { this.lit += dt; g.gl = Math.max(g.gl, 0.3); if (this.lit > 1.1) return this.flee(); } else this.prep += dt * (g.lightOn ? 1 : 1.8); if (this.prep > 1.7) { this.state = 'lunge'; this.t = 0; this.lit = 0; A.sfx('shriek', this, 1.5); } } else this.prep = Math.max(0, this.prep - dt * 0.5);
    } else if (this.state === 'lunge') {
      this.t += dt; this.yaw = face(this, g.p); g.gl = Math.max(g.gl, 0.55); if (beam) this.lit += dt; if (this.lit > 0.5) return this.flee();
      if (this.t > 0.75) { const s = 5.6 * dt; this.x += Math.sin(this.yaw) * s; this.z += Math.cos(this.yaw) * s; } if (d < 0.85) return g.kill('centipede', this); if (!L || g.hidden || this.t > 3) this.flee();
    } else if (this.state === 'flee') { this.t += dt; const c = this.wander; if (c) this.go(dt, c, 5); if (this.t > 2.2) return this.away(R(26, 50)); }
    this.pose(dt, g);
  }
  flee() { this.state = 'flee'; this.t = 0; this.rt = 0; A.sfx('shriek', this, 1); this.wander = spot({ x: this.x, z: this.z }, 8, 24, true); }
  pose(dt, g) { const up = this.state === 'lunge' || this.stun > 0 ? 0 : 1; this.h = damp(this.h, up, this.state === 'lunge' ? 5 : 3, dt); const m = this.m, h = this.h, w = Math.sin(g.t * 9) * 0.05; m.position.set(this.x, lerp(1.35, H - 0.34, h), this.z); m.rotation.set(0, this.yaw, 0, 'YXZ'); m.rotation.x = h * 1.42; m.rotation.z = w * (0.4 + h); m.scale.setScalar(0.95); }
  shot(g) { if (this.state === 'away') return false; this.stun = 3; this.state = 'lunge'; A.sfx('shriek', this, 1.2); return true; }
}

export class Abyssal extends Walker {
  constructor(m) { super(m); this.st = 0; this.det = 0; }
  update(dt, g) {
    const m = this.m, d = D(this, g.p); if (g.act < 2 || (g.tapes.size < 2 && this.state === 'away')) return;
    if (this.state === 'away') { this.cd -= dt; if (this.cd <= 0 && !g.finale) this.spawn(g); return; }
    if (this.stun > 0) { this.stun -= dt; m.userData.amp.value = 2.4; m.position.x = this.x + (Math.random() - 0.5) * 0.05; return; } m.userData.amp.value = 1;
    const L = los(g.p.x, g.p.z, this.x, this.z), vis = L && !g.hidden && d < (g.lightOn ? 16 : g.crouch ? 4.5 : 8); this.life += dt;
    if (vis) { this.seen = { x: g.p.x, z: g.p.z }; if (this.state !== 'chase') { this.state = 'chase'; A.sfx('growl', this, 1.6); A.voice('chant', { pos: { x: this.x, z: this.z }, g: 1.8, rate: 0.92, main: false }); g.hint('aby', 'NO SE PUEDE MATAR. ROMPE SU LÍNEA DE VISIÓN Y ESCÓNDETE.'); } this.lost = 0; } let sp = 0;
    if (this.state === 'hunt' || this.state === 'chase') {
      sp = this.state === 'chase' ? 3.15 : 1.75; if (this.state === 'chase' && !vis) { this.lost += dt; if (g.hidden && this.lost < 0.6 && d < 7) return g.kill('abyssal', this); }
      const arr = this.go(dt, vis ? g.p : this.seen, sp); if (g.hidden && L && d < 2.3) { this.state = 'search'; this.t = 0; } else if (arr || (D(this, this.seen) < 0.8 && !vis)) { this.state = 'search'; this.t = 0; }
      if (this.state === 'hunt' && this.life < 22 && Math.random() < dt * 0.25) this.seen = { x: g.p.x, z: g.p.z };
    } else if (this.state === 'search') { this.t += dt; if (g.hidden && L && d < 4) this.yaw += angDiff(face(this, g.p), this.yaw) * dt * 2; else this.yaw += Math.sin(g.t * 0.9) * dt * 1.3; if (this.t > 6) { this.state = 'leave'; this.out = spot(g.p, 18, 60) || { x: 30, z: 40 }; this.rt = 0; } }
    else if (this.state === 'leave') { sp = 1.9; if (this.go(dt, this.out, sp) || (d > 17 && !L)) return this.away(R(50, 85) - g.tapes.size * 6); }
    // Escondido: linterna apagada + contener la respiración
    if (g.hidden && L && d < 4.6) { const bad = g.lightOn ? 2.2 : g.holding ? 0 : 1; this.det = clamp(this.det + (bad ? bad * dt : -dt * 0.6), 0, 9); g.hint('hold', 'APAGA LA LUZ [F] Y MANTÉN [ESPACIO]: NO RESPIRES'); if (this.det > 1.5) return g.kill('abyssal', this); } else this.det = Math.max(0, this.det - dt);
    if (!g.hidden && L && d < 1.25) return g.kill('abyssal', this);
    this.st -= dt * (0.5 + sp); if (this.st <= 0 && sp) { this.st = 1.5; A.sfx('thud', { x: this.x, y: 0.1, z: this.z }, 1.5); if (d < 12) { g.shake = Math.max(g.shake, 0.35 * (1 - d / 12)); } if (Math.random() < 0.5) A.sfx('click', this, 0.9); }
    if (Math.random() < dt * 0.14) A.sfx('growl', this, 1); if (d < 9) g.gl = Math.max(g.gl, 0.35 * (1 - d / 9) + (L ? 0.12 : 0));
    m.position.set(this.x, 1.42 + Math.sin(g.t * 2.1) * 0.05, this.z); m.rotation.set(0.08, this.yaw, Math.sin(g.t * 1.4) * 0.05); m.scale.set(0.98, 1.12, 1.05);
  }
  spawn(g) { const c = spot(g.p, 18, 60); if (!c) return; this.put(c); this.state = 'hunt'; this.life = this.lost = this.det = this.t = 0; this.seen = { x: g.p.x, z: g.p.z }; A.sfx('growl', this, 2.2); A.sfx('bang', this, 1.4); A.voice('chant', { pos: { x: this.x, z: this.z }, g: 2.6, rate: 0.85, main: false }); g.flick = 0.5; g.hint('abywarn', 'ALGO ENORME VIENE POR EL PASILLO. BUSCA UNA TAQUILLA O UNA MESA [E].'); }
  shot() { if (this.state === 'away') return false; this.stun = 3; A.sfx('growl', this, 1.6); return true; }
}

export class Clones {
  constructor(ms) { this.ms = ms; ms.forEach((m) => (m.visible = false)); this.i = -1; this.cd = 14; this.state = 'away'; this.x = this.z = 0; }
  get m() { return this.ms[this.i]; }
  update(dt, g) {
    if (g.act < 2 || g.finale) { if (this.state !== 'away') this.gone(g); return; }
    if (this.state === 'away') { this.cd -= dt; if (this.cd > 0 || g.hidden || g.danger > 0.5) return; const c = spot(g.p, 9, 24); if (!c) return; this.i = (this.i + 1) % this.ms.length; this.x = c.x + R(-0.4, 0.4); this.z = c.z + R(-0.4, 0.4); this.state = 'stand'; this.scan = 0; this.vo = 1; this.t = 0; const m = this.m; m.visible = true; m.position.set(this.x, 0, this.z); this.reset(); return; }
    const m = this.m, u = m.userData, d = D(this, g.p); this.t += dt;
    if (this.state === 'stand') {
      m.rotation.y = face(this, g.p) + Math.PI; u.head.rotation.x = 0.42 + Math.sin(g.t * 11) * 0.02; u.body.position.y = Math.abs(Math.sin(g.t * 5.5)) * 0.006;
      this.vo -= dt; if (this.vo <= 0) { this.vo = R(8, 13); if (Math.random() < 0.75) A.voice(['m_joe', 'm_speed', 'm_kreek'][this.i], { pos: { x: this.x, z: this.z }, g: 2.1, main: false }); else A.sfx('sob', this, 1.5); }
      if (d < 8 && los(g.p.x, g.p.z, this.x, this.z)) g.hint('clone', 'NADIE ES QUIEN DICE SER. ESCANÉALO [2] ANTES DE ACERCARTE.');
      if (d < 2.1) { this.state = 'turn'; this.t = 0; A.sfx('crack', this, 1.7); } if (this.t > 60 && d > 14) this.gone(g);
    } else if (this.state === 'turn') { // gira el cuello 180° a tirones y la cara se parte
      const k = Math.floor(this.t * 14) / 14; u.head.rotation.x = 0.1; u.head.rotation.y = Math.PI * clamp(k / 0.6); const o = smooth(0.65, 0.95, this.t); u.inner.visible = o > 0; u.halves[0].rotation.y = -o * 1.05; u.halves[1].rotation.y = o * 1.05; g.gl = Math.max(g.gl, 0.6);
      if (this.t > 0.66 && !this.sh) { this.sh = true; A.sfx('shriek', this, 1.8); } if (this.t > 0.95) { const a = face(this, g.p); if (d > 0.75) { this.x += Math.sin(a) * dt * 5; this.z += Math.cos(a) * dt * 5; m.position.set(this.x, 0, this.z); } }
      if (this.t > 1.5) { this.gone(g); if (d < 3.2) g.wound('clone', this); }
    } else if (this.state === 'exposed') { u.head.rotation.y = Math.PI * smooth(0.3, 1.8, this.t); if (this.t > 1.2 && !this.sh) { this.sh = true; A.voice('m_dear', { pos: { x: this.x, z: this.z }, g: 2.2, main: false }); } if (this.t > 2.6) { g.flick = 0.45; this.gone(g); } }
  }
  reset() { const u = this.m.userData; u.head.rotation.set(0.4, 0, 0); u.inner.visible = false; u.halves.forEach((h) => (h.rotation.y = 0)); this.sh = false; }
  expose() { if (this.state === 'stand') { this.state = 'exposed'; this.t = 0; } }
  gone() { if (this.i >= 0) this.m.visible = false; this.state = 'away'; this.cd = R(28, 55); }
  shot(g) { if (this.state !== 'stand' && this.state !== 'turn') return false; A.sfx('shriek', this, 1.4); g.flick = 0.4; this.gone(); return true; }
}
export { D, roomAt, DOORS };
