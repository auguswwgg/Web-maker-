// Monos NPC: corretean, huyen, persiguen y juegan a "las traes".
import * as T from 'three';
import { fundir, M, rayo, azar } from './mundo.js';
import { son, vibra } from './audio.js';
const V = T.Vector3, E = (r, d = 1) => new T.IcosahedronGeometry(r, d), a = new V(), b = new V();
const PELO = [['#7b5cd6', '#e8c7a0'], ['#2f7fc1', '#f0d2ad'], ['#d64f7f', '#f3d9bd'], ['#3a9d6b', '#f0d2ad'], ['#8a5a34', '#edc9a0'], ['#4a4f63', '#d9b48f']];

export class Monos {
  constructor(escena, J, n = 5) { this.escena = escena; this.J = J; this.l = []; this.geos = new Map(); this.trae = null; this.cool = 0; this.juego = true; for (let i = 0; i < n; i++) this.nuevo(); this.trae = this.l[0]; }
  geo(i) {
    if (!this.geos.has(i)) {
      const [p, c] = PELO[i], C = (r, h, r2) => new T.CylinderGeometry(r2, r, h, 7);
      this.geos.set(i, [fundir([
        [E(0.27, 2), p, M(0, 0.02, 0.02, 0, 0, 0, 1, 0.95, 0.9)], [E(0.2, 1), c, M(0, 0, -0.11, 0, 0, 0, 0.95, 1, 0.8)],
        [E(0.23, 2), p, M(0, 0.36, -0.06)], [E(0.17, 1), c, M(0, 0.33, -0.15, 0, 0, 0, 1.05, 0.95, 0.75)], [E(0.1, 1), c, M(0, 0.27, -0.25, 0, 0, 0, 1.2, 0.75, 0.8)],
        ...[-1, 1].flatMap(s => [[E(0.075, 1), c, M(s * 0.24, 0.38, -0.04)], [E(0.052, 1), '#fffaf0', M(s * 0.075, 0.41, -0.265)], [E(0.028, 1), '#1c1620', M(s * 0.07, 0.41, -0.31)], [E(0.09, 1), p, M(s * 0.14, -0.22, 0.04, 0, 0, 0, 1, 0.8, 1.2)]]),
        [new T.BoxGeometry(0.24, 0.04, 0.07), p, M(0, 0.475, -0.25)]]),
      fundir([[E(0.09, 1), p], [C(0.06, 0.42, 0.075), p, M(0, -0.2, 0)], [E(0.095, 1), c, M(0, -0.44, -0.01, 0, 0, 0, 1, 0.75, 1.15)]])]);
    }
    return this.geos.get(i);
  }
  nuevo() {
    if (this.l.length >= 12) this.quitar(this.l[0]);
    const [gc, gb] = this.geo(this.n = ((this.n ?? -1) + 1) % PELO.length), mat = new T.MeshLambertMaterial({ vertexColors: true });
    const o = new T.Group(), c = new T.Mesh(gc, mat), br = [-1, 1].map(s => { const m = new T.Mesh(gb, mat); m.position.set(s * 0.26, 0.12, 0); c.add(m); return m; }); o.add(c); this.escena.add(o);
    const an = azar(6.28), R = azar(6, 13); o.position.set(Math.cos(an) * R, 2, Math.sin(an) * R - 2);
    this.l.push({ o, c, br, mat, p: o.position, v: new V(), r: 0.34, rebote: 0.35, ko: 0, vida: 1, salto: azar(1), yaw: 0, fase: azar(6), agarrable: true, tipo: 'mono', meta: new V(), tm: 0 });
  }
  quitar(m) { this.escena.remove(m.o); this.l.splice(this.l.indexOf(m), 1); if (this.trae === m) this.trae = this.l[0] || null; }
  danar(m, k) { m.golpe = 0.12; m.vida -= k; son('golpe'); if (m.vida <= 0) this.noquear(m); }
  noquear(m) { if (!m.ko) { this.J.punto('mono'); this.J.cosas.chispas(b.copy(m.p).setY(m.p.y + 0.5), '#ffd23f', 7, 2.5, 0.06); son('golpe'); } m.ko = 3.2; m.vida = 1; }
  tocarJugador(m) { this.trae = 'yo'; this.cool = 2.5; son('tag'); vibra(120); this.J.aviso('¡Las traes! Toca a un mono para pasarla', 3); }
  pasar(m) { this.trae = m; this.cool = 2.5; m.salto = 1.6; son('tag'); vibra(50); this.J.punto('tag'); this.J.aviso('¡Se la pegaste! Ahora corre', 2); }
  tick(dt, t) {
    const J = this.J; this.cool -= dt;
    for (const m of [...this.l]) {
      const la = this.juego && this.trae === m;
      m.golpe = (m.golpe || 0) - dt; m.mat.emissive.set(m.golpe > 0 ? '#884422' : la ? '#d93a00' : '#000'); if (la && m.golpe <= 0) m.mat.emissiveIntensity = 0.75 + 0.25 * Math.sin(t * 8);
      if (m.mano) { m.o.position.copy(m.mano.pos).y -= 0.35; m.fase += dt * 18; m.br.forEach((x, i) => { x.rotation.set(Math.sin(m.fase + i * 3), 0, (i ? 1 : -1) * 1.9); }); continue; }
      J.cosas.fisica(m, dt, m.ko > 0 ? 2.5 : 5);
      if (m.p.y < -8 || m.p.length() > 60) { m.p.set(azar(-6, 6), 6, azar(-8, 2)); m.v.set(0, 0, 0); }
      if (m.ko > 0) { m.ko -= dt; m.c.rotation.x += ((m.suelo ? -1.45 : m.c.rotation.x - 5) - m.c.rotation.x) * Math.min(1, dt * 7); if (m.ko <= 0) { m.c.rotation.x = 0; m.v.y = 3; } m.br.forEach((x, i) => { x.rotation.set(0, 0, (i ? 1 : -1) * 1.4); }); continue; }
      // ¿a dónde voy?
      m.tm -= dt; m.salto -= dt; m.llamado = (m.llamado || 0) - dt; m.fiesta = (m.fiesta || 0) - dt; const dj = m.p.distanceTo(J.cab); let vel = 2.3;
      if (la) { let q = J.cab, d = this.cool > 0 ? 99 : dj; for (const o of this.l) if (o !== m && !o.ko && o.p.distanceTo(m.p) * 1.25 < d) { d = o.p.distanceTo(m.p) * 1.25; q = o.p; } m.meta.copy(q); vel = 3.5; }
      else {
        const q = this.trae === 'yo' ? J.cab : this.trae?.p, d = q && this.juego ? q.distanceTo(m.p) : 99;
        if (d < 7) { m.meta.copy(m.p).sub(q).setY(0).normalize().multiplyScalar(6).add(m.p); if (m.meta.length() > 32) m.meta.multiplyScalar(0.3); vel = 3.4; }
        else if (m.tm < 0) { m.tm = azar(2, 5); const r = azar(6.28); m.meta.set(Math.cos(r), 0, Math.sin(r)).multiplyScalar(azar(2, 6)).add(Math.random() < 0.5 && dj < 25 ? J.cab : m.p); if (m.meta.length() > 34) m.meta.multiplyScalar(0.4); }
      }
      if (m.llamado > 0 && !la) { m.meta.copy(J.cab); vel = 3.4; }
      if (m.fiesta > 0) m.meta.copy(m.p);
      a.copy(m.meta).sub(m.p).setY(0); const lejos = a.length(); if (lejos > 0.01) a.divideScalar(lejos);
      if (m.suelo && m.salto <= 0) {
        if (lejos > (la ? 0.2 : 1.5)) {
          let alto = azar(2.4, 3.2); b.copy(m.p).setY(m.p.y + 0.15);
          if (rayo(b, a, 1.3)) { a.applyAxisAngle(b.set(0, 1, 0), azar(-1.6, 1.6)); alto = 6.5; }
          m.v.x = a.x * vel; m.v.z = a.z * vel; m.v.y = alto; m.salto = azar(0.45, 0.75); m.dir = Math.atan2(-a.x, -a.z);
        } else { m.salto = m.fiesta > 0 ? 0.1 : azar(0.5, 1.4); m.dir = Math.atan2(-(J.cab.x - m.p.x), -(J.cab.z - m.p.z)); if (m.fiesta > 0 || Math.random() < 0.4) m.v.y = m.fiesta > 0 ? 4 : 2.6; }
      }
      const dy = Math.atan2(Math.sin((m.dir || 0) - m.yaw), Math.cos((m.dir || 0) - m.yaw)); m.yaw += dy * Math.min(1, dt * 9); m.o.rotation.y = m.yaw;
      const aire = m.suelo ? 0 : 1; m.anim = (m.anim || 0) + ((aire ? (m.v.y > 0 ? 0.9 : -1.1) : 0.15) - (m.anim || 0)) * Math.min(1, dt * 11);
      m.br.forEach((x, i) => { x.rotation.set(-m.anim, 0, (i ? 1 : -1) * (0.25 + Math.abs(m.anim) * 0.2)); }); m.c.rotation.x = -m.anim * 0.22; m.c.position.y = 0.08;
      // pasar "las traes"
      if (this.juego && la && this.cool <= 0) {
        if (b.copy(J.cab).setY(J.cab.y - 0.2).distanceTo(m.p) < 0.8) this.tocarJugador(m);
        else for (const o of this.l) if (o !== m && !o.ko && !o.mano && o.p.distanceTo(m.p) < 0.8) { this.trae = o; this.cool = 1.6; o.salto = 1; break; }
      }
    }
    if (this.juego && this.trae === 'yo' && this.cool <= 0) for (const h of J.jug.manos) if (h.act) for (const m of this.l) if (m.p.distanceTo(h.pos) < 0.55) { this.pasar(m); return; }
  }
}
