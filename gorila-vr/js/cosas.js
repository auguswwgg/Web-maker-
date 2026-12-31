// Todo lo que se mueve y no eres tú: armas, bombas, cajas, barriles, balas, partículas.
import * as T from 'three';
import { fundir, M, barrer, dist, normal, azar, PEDESTALES } from './mundo.js';
import { son } from './audio.js';
import { rico } from './brillo.js';
const V = T.Vector3, C = (r, h, l = 8, r2 = r) => new T.CylinderGeometry(r2, r, h, l), Q = (a, b, c) => new T.BoxGeometry(a, b, c), E = (r, d = 1) => new T.IcosahedronGeometry(r, d && d + 2);
const mat = () => rico(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.22, envMapIntensity: 0.75 }), { grano: 0.1, escala: 9, borde: 0.25 });
const P2 = Math.PI / 2, n = new V(), a = new V();

// Los modelos apuntan hacia -z.
export const ARMAS = {
  portal: { nombre: 'Pistola de portales', uso: 'Cada disparo alterna azul y naranja', cad: 0.4, g: () => [[C(0.085, 0.34, 10, 0.07), '#f6f1e6', M(0, 0.05, -0.12, P2)], [C(0.095, 0.05, 10), '#2aa7ff', M(0, 0.05, -0.2, P2)], [C(0.095, 0.05, 10), '#ff8a1f', M(0, 0.05, -0.06, P2)], [C(0.03, 0.1, 6), '#33302b', M(0, 0.05, -0.33, P2)], ...[0, 2.1, 4.2].map(k => [Q(0.025, 0.03, 0.2), '#33302b', M(Math.sin(k) * 0.09, 0.05 + Math.cos(k) * 0.09, -0.36, 0, 0, -k)]), [Q(0.06, 0.16, 0.07), '#33302b', M(0, -0.06, 0.02, 0.3)]] },
  blaster: { nombre: 'Bláster', uso: 'Mantén el disparo para ráfaga', cad: 0.13, g: () => [[Q(0.09, 0.12, 0.36), '#7b3fe4', M(0, 0.05, -0.1)], [C(0.03, 0.22, 8), '#ffd23f', M(0, 0.06, -0.36, P2)], [E(0.05), '#5bf0c8', M(0, 0.13, -0.02)], [Q(0.11, 0.03, 0.2), '#ffd23f', M(0, 0, -0.14)], [Q(0.06, 0.16, 0.07), '#2a1c4a', M(0, -0.06, 0.02, 0.3)]] },
  escopeta: { nombre: 'Escopeta', uso: 'Dispara al piso y te lanza hacia arriba', cad: 0.7, g: () => [[C(0.04, 0.55, 8), '#4a4e57', M(-0.042, 0.06, -0.28, P2)], [C(0.04, 0.55, 8), '#4a4e57', M(0.042, 0.06, -0.28, P2)], [Q(0.13, 0.08, 0.2), '#c0392b', M(0, 0.02, -0.26)], [Q(0.08, 0.12, 0.3), '#8a4b2a', M(0, 0, 0.1, -0.25)]] },
  cohetes: { nombre: 'Lanzacohetes', uso: 'La explosión también te empuja a ti', cad: 0.9, g: () => [[C(0.1, 0.8, 10), '#2f8f4e', M(0, 0.1, -0.12, P2)], [C(0.13, 0.1, 10, 0.1), '#ffd23f', M(0, 0.1, -0.52, P2)], [C(0.1, 0.12, 10, 0.14), '#ffd23f', M(0, 0.1, 0.3, P2)], [Q(0.05, 0.1, 0.08), '#1f2a24', M(0, 0.24, -0.1)], [Q(0.06, 0.16, 0.07), '#1f2a24', M(0, -0.05, 0, 0.3)]] },
  gancho: { nombre: 'Gancho', uso: 'Mantén el disparo y te jala', cad: 0.25, g: () => [[Q(0.1, 0.11, 0.26), '#ff5d8f', M(0, 0.05, -0.06)], [C(0.07, 0.07, 10), '#33302b', M(0, 0.05, 0.02, 0, 0, P2)], [C(0.025, 0.16, 6), '#d7dbe0', M(0, 0.05, -0.26, P2)], ...[0, 2.1, 4.2].map(k => [new T.ConeGeometry(0.02, 0.12, 4), '#d7dbe0', M(Math.sin(k) * 0.05, 0.05 + Math.cos(k) * 0.05, -0.35, -P2 * 0.8, 0, -k)]), [Q(0.06, 0.16, 0.07), '#33302b', M(0, -0.06, 0.02, 0.3)]] },
  bomba: { nombre: 'Bomba', uso: 'Suéltala con fuerza para lanzarla', g: () => [[E(0.15, 2), '#2b2d3a'], [C(0.05, 0.05, 8), '#8f95a3', M(0, 0.15, 0)], [C(0.012, 0.12, 5), '#e8c9a0', M(0.02, 0.22, 0, 0, 0, -0.4)], [E(0.03, 0), '#ff7a3d', M(0.045, 0.28, 0)]] },
};

export class Cosas {
  constructor(escena, J) {
    this.J = J; this.escena = escena; this.l = []; this.balas = []; this.ondas = [];
    this.dron = [];
    // partículas
    this.N = 260; this.part = new T.InstancedMesh(Q(1, 1, 1), new T.MeshBasicMaterial(), this.N); this.part.frustumCulled = false; this.ps = []; this.pi = 0;
    const cero = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < this.N; i++) { this.part.setMatrixAt(i, cero); this.part.setColorAt(i, new T.Color('#fff')); this.ps.push({ v: 0, p: new V(), vel: new V(), s: 1 }); }
    escena.add(this.part);
    this.gBala = Q(0.05, 0.05, 0.5); this.mBala = new T.MeshBasicMaterial({ color: new T.Color('#5bf0c8').multiplyScalar(2.6) }); this.mPerdigon = new T.MeshBasicMaterial({ color: new T.Color('#ffd23f').multiplyScalar(2.2) }); this.mGoma = new T.MeshBasicMaterial({ color: '#ff5d8f' });
    this.gGoma = E(0.12); this.gCohete = fundir([[C(0.06, 0.3, 8), '#e5383b', M(0, 0, 0, P2)], [new T.ConeGeometry(0.06, 0.14, 8), '#fff3e0', M(0, 0, -0.22, -P2)], [Q(0.2, 0.02, 0.1), '#ffd23f', M(0, 0, 0.12)], [Q(0.02, 0.2, 0.1), '#ffd23f', M(0, 0, 0.12)]]);
    this.gOnda = E(1, 2);
    Object.keys(ARMAS).forEach((k, i) => this.arma(k, i));
    const caja = fundir([[Q(0.5, 0.5, 0.5), '#c98d4a'], ...[-1, 1].flatMap(s => [[Q(0.54, 0.07, 0.54), '#8a5530', M(0, s * 0.235, 0)]]), ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => [Q(0.07, 0.5, 0.07), '#8a5530', M(x * 0.24, 0, z * 0.24)])]);
    const barril = fundir([[C(0.27, 0.72, 11), '#e5383b'], [C(0.29, 0.06, 11), '#8f1d22', M(0, 0.2, 0)], [C(0.29, 0.06, 11), '#8f1d22', M(0, -0.2, 0)], [C(0.275, 0.16, 11), '#ffd23f']]);
    const pelota = fundir([[E(0.32, 2), '#ff8fab']], 0.25);
    const pon = (tipo, g, r, x, y, z, reb) => { const e = this.crea(tipo, g, new V(x, y, z), r); e.rebote = reb; e.casa = e.p.clone(); e.agarrable = true; return e; };
    for (const [x, y, z] of [[-3.8, 0.26, 2.5], [-3.2, 0.26, 2.2], [-3.5, 0.78, 2.35], [-15, 0.5, 0], [-15.7, 0.5, 0.3], [8, 0.3, -3], [1.6, 14.1, -16]]) pon('caja', caja, 0.26, x, y, z, 0.25);
    for (const [x, y, z] of [[4.6, 0.36, 1.2], [5.3, 0.36, 0.8], [5, 0.36, 1.8], [-19.5, 2.6, -4.5], [12.8, 0.36, 1], [-6, 0.36, -8], [18.6, 0.4, 1], [1, 0.36, -11]]) pon('barril', barril, 0.34, x, y, z, 0.2);
    for (const [x, y, z] of [[2.5, 0.5, 10], [-16, 0.8, -4], [6, 0.5, -10]]) pon('pelota', pelota, 0.32, x, y, z, 0.75);
    // drones
    this.gDron = fundir([[E(0.32, 1), '#f3eee2'], [C(0.34, 0.1, 12), '#3b4a6b'], [E(0.13, 1), '#ff5d3a', M(0, 0.02, -0.26)], ...[-1, 1].flatMap(s => [[Q(0.5, 0.04, 0.06), '#3b4a6b', M(s * 0.42, 0.1, 0)], [C(0.2, 0.02, 10), '#a9d8e8', M(s * 0.65, 0.16, 0)]])]);
    for (let i = 0; i < 4; i++) { const m = new T.Mesh(this.gDron, mat()); escena.add(m); this.dron.push({ o: m, p: m.position, i, hp: 3, muerto: 0, enojo: 0, tiro: 2, golpe: 0 }); this.dron[i].p.set(0, -50, 0); this.dron[i].muerto = 0.01; }
  }
  crea(tipo, g, p, r, m = mat()) { const o = new T.Mesh(g, m); o.position.copy(p); this.escena.add(o); const e = { tipo, o, p: o.position, v: new V(), w: new V(), r, rebote: 0.3, duerme: false, quieto: 0 }; this.l.push(e); return e; }
  arma(tipo, i) {
    ARMAS[tipo].geo ||= fundir(ARMAS[tipo].g());
    const e = this.crea(tipo, ARMAS[tipo].geo, PEDESTALES[i].clone(), 0.13); e.arma = ARMAS[tipo]; e.agarrable = true; e.exhibe = i; e.lugar = i; e.o.scale.setScalar(tipo === 'bomba' ? 1.25 : 1.15); return e;
  }
  quita(e) { e.fuera = true; this.escena.remove(e.o); const i = this.l.indexOf(e); if (i >= 0) this.l.splice(i, 1); }
  reponer() {
    for (const e of [...this.l]) {
      if (e.mano) continue;
      if (e.arma) { if (e.lugar === undefined || e.viva) this.quita(e); else { e.exhibe = e.lugar; e.p.copy(PEDESTALES[e.lugar]); e.v.set(0, 0, 0); } }
      else if (e.casa) { e.p.copy(e.casa); e.v.set(0, 0, 0); e.o.rotation.set(0, 0, 0); e.duerme = false; }
    }
    Object.keys(ARMAS).forEach((k, i) => { if (!this.l.some(e => e.lugar === i)) this.arma(k, i); });
  }
  chispas(p, color, num = 10, fuerza = 4, tam = 0.07) {
    const c = new T.Color(color).multiplyScalar(1.7);
    for (let i = 0; i < num; i++) { const k = this.pi = (this.pi + 1) % this.N, q = this.ps[k]; q.v = q.t = azar(0.3, 0.8); q.p.copy(p); q.vel.set(azar(-1, 1), azar(-0.4, 1.3), azar(-1, 1)).multiplyScalar(fuerza); q.s = tam * azar(0.6, 1.6); this.part.setColorAt(k, c); }
    this.part.instanceColor.needsUpdate = true;
  }
  onda(p, r, color) { const m = new T.Mesh(this.gOnda, new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false })); m.position.copy(p); m.scale.setScalar(0.1); this.escena.add(m); this.ondas.push({ m, r, t: 0 }); }
  explotar(p, radio = 4.2, fuerza = 11) {
    const J = this.J; son('boom', Math.min(0.9, 6 / (2 + p.distanceTo(J.cab))));
    if (J.cine.forma && J.cine.dist(p) < radio) J.cine.golpe(p, 5, 1.1);
    this.onda(p, radio * 0.75, '#ffb02e'); this.onda(p, radio * 0.45, '#fff3d0'); this.chispas(p, '#ff7a3d', 26, 7, 0.13); this.chispas(p, '#4a4250', 14, 4, 0.18);
    const empuja = (q, v, k = 1) => { a.copy(q).sub(p); const d = a.length(); if (d > radio) return 0; a.y += 0.5; v.addScaledVector(a.normalize(), fuerza * k * (1 - d / radio * 0.65)); return 1 - d / radio; };
    for (const e of [...this.l]) {
      if (e.mano || e.exhibe !== undefined || e.fuera) continue;
      const k = empuja(e.p, e.v, 0.8); if (!k) continue; e.duerme = false; e.w.set(azar(-9, 9), azar(-9, 9), azar(-9, 9));
      if (e.tipo === 'barril' && e.mecha === undefined) e.mecha = 0.12 + azar(0.2);
      if (e.tipo === 'bomba' && e.viva) e.mecha = Math.min(e.mecha, 0.15);
    }
    for (const m of J.monos.l) if (!m.ia && empuja(m.p, m.v)) { J.monos.noquear(m); if (Math.random() < 0.55) { const e = J.monos.arrancar(m, ['cabeza', 'b0', 'b1'][Math.random() * 3 | 0]); if (e) e.v.copy(m.v).add(n.set(azar(-3, 3), 3, azar(-3, 3))); } }
    for (const d of this.dron) if (!d.muerto && d.p.distanceTo(p) < radio) this.pegaDron(d, 3);
    empuja(J.cab, J.jug.v, 1); if (J.cab.distanceTo(p) < radio) J.jug.empujado = 0.4;
  }
  pegaDron(d, k) { d.hp -= k; d.golpe = 0.15; d.enojo = 14; if (d.hp <= 0 && !d.muerto) { d.muerto = 9; d.o.visible = false; this.chispas(d.p, '#a9d8e8', 16, 5); this.onda(d.p, 1.2, '#ffb02e'); son('boom', 0.35); this.J.punto('dron'); } }
  bala(tipo, p, d, vel, vida = 1.6) {
    const m = new T.Mesh(tipo === 'cohete' ? this.gCohete : tipo === 'goma' ? this.gGoma : this.gBala, tipo === 'cohete' ? mat() : tipo === 'goma' ? this.mGoma : tipo === 'perdigon' ? this.mPerdigon : this.mBala);
    if (tipo === 'perdigon') m.scale.set(0.7, 0.7, 0.4);
    m.position.copy(p); this.escena.add(m); this.balas.push({ tipo, o: m, p: m.position, v: d.clone().multiplyScalar(vel), vida, r: tipo === 'cohete' ? 0.08 : tipo === 'goma' ? 0.12 : 0.03 });
  }
  // Física de una esfera con rebote; la comparten cajas, armas sueltas y monos.
  fisica(e, dt, roce = 4) {
    e.v.y -= 11 * dt; e.suelo = false;
    a.copy(e.p).addScaledVector(e.v, dt); const h = barrer(e.p, a, e.r);
    if (h) {
      e.p.copy(h.p).addScaledVector(h.n, 0.004); const vn = e.v.dot(h.n); if (h.forma.relieve && vn < -1.5) this.J.cine.golpe(h.p, Math.min(2, -vn * 0.2), 0.4);
      if (h.forma.rebote && h.n.y > 0.5) { e.v.addScaledVector(h.n, -vn + h.forma.rebote * 0.9); return h; }
      e.v.addScaledVector(h.n, -vn * (1 + (vn < -1.2 ? e.rebote : 0))); e.v.multiplyScalar(Math.exp(-roce * dt)); e.suelo = h.n.y > 0.55; e.impacto = -vn;
    } else e.p.copy(a);
    const d = dist(e.p) - e.r; if (d < -0.002) { normal(e.p, n); e.p.addScaledVector(n, -d); const vn = e.v.dot(n); if (vn < 0) e.v.addScaledVector(n, -vn); if (n.y > 0.55) e.suelo = true; }
    this.J.portales.cruzar(e.p, e.v, e.r) && son('cruzar');
    return h;
  }
  tick(dt, t) {
    const J = this.J;
    for (const e of [...this.l]) {
      if (e.fuera) continue;
      if (e.mecha !== undefined) {
        e.mecha -= dt;
        if (e.tipo === 'bomba') { const k = e.mecha < 1 ? 14 : 6, on = Math.sin(e.mecha * k * 2) > 0; e.o.material.emissive.set(on ? '#ff4a1f' : '#000'); if (on !== e.on) { e.on = on; if (on) son('tic'); } }
        if (e.mecha <= 0) {
          if (e.mano) J.soltar(e.mano, true); this.quita(e); this.explotar(e.p);
          if (e.tipo === 'barril') { const { casa, o } = e; setTimeout(() => { const b = this.crea('barril', o.geometry, casa, 0.34); b.rebote = 0.2; b.casa = casa; b.agarrable = true; }, 15000); }
          continue;
        }
      }
      if (e.mano) continue;
      if (e.exhibe !== undefined) { e.p.copy(PEDESTALES[e.exhibe]); e.p.y += Math.sin(t * 2 + e.exhibe) * 0.04; e.o.rotation.set(0.15, t * 0.7 + e.exhibe, 0); continue; }
      if (e.vuela) { a.copy(e.vuela.pos).sub(e.p); const d = a.length(), q = e.vuela; if (q.rastro && (!q.act || q.abre > 0.35)) { e.vuela = null; q.viene = null; if (e.lugar !== undefined) e.exhibe = e.lugar; continue; } if (d < 0.35 || e.tv > 0.8) { const m = e.vuela; e.vuela = null; J.tomar(m, e); } else { e.tv += dt; e.p.addScaledVector(a, Math.min(1, dt * (11 + e.tv * 26))); e.o.rotation.y += dt * 9; } continue; }
      if (e.arma && !e.viva) { e.libre = (e.libre || 0) + dt; if (e.libre > 3.5 && e.lugar !== undefined) { e.libre = 0; e.exhibe = e.lugar; e.v.set(0, 0, 0); e.duerme = false; this.chispas(PEDESTALES[e.lugar], '#ffd23f', 6, 1.5, 0.04); continue; } }
      if (e.duerme) continue;
      this.fisica(e, dt);
      const s = e.v.length();
      if (e.suelo) { e.w.set(e.v.z / e.r, 0, -e.v.x / e.r); if (e.impacto > 2.5) son('palma', Math.min(1, e.impacto / 14)); e.impacto = 0; }
      const w = e.w.length(); if (w > 0.01) e.o.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(n.copy(e.w).divideScalar(w), w * dt));
      if (s < 0.25 && e.suelo) { e.quieto += dt; if (e.quieto > 0.6 && e.tipo !== 'pelota') { e.duerme = true; e.quieto = 0; } } else e.quieto = 0;
      if (s > 4.5) for (const m of J.monos.l) if (!m.ia && !m.ko && !m.mano && m.p.distanceTo(e.p) < e.r + 0.42 && e.lanzo) { m.v.addScaledVector(e.v, 0.7); m.v.y += 2; J.monos.noquear(m); e.v.multiplyScalar(-0.3); }
      if (e.tipo === 'barril' && e.lanzo && e.suelo && s > 3) e.mecha = 0.01;
      if (e.p.y < -8 || e.p.length() > 75) { if (e.casa) { e.p.copy(e.casa); e.v.set(0, 0, 0); } else if (e.lugar !== undefined && !e.viva) e.exhibe = e.lugar; else this.quita(e); }
    }
    // balas
    for (let i = this.balas.length - 1; i >= 0; i--) {
      const b = this.balas[i]; b.vida -= dt; let fin = b.vida <= 0, boom = b.tipo === 'cohete';
      if (b.tipo === 'goma') b.v.y -= 3 * dt;
      const sub = Math.ceil(b.v.length() * dt / 0.4);
      for (let k = 0; k < sub && !fin; k++) {
        a.copy(b.p).addScaledVector(b.v, dt / sub); const h = barrer(b.p, a, b.r);
        if (h) { fin = true; b.p.copy(h.p); if (h.forma.relieve) J.cine.golpe(h.p, b.tipo === 'goma' ? 0.8 : 1.1, 0.3); if (!boom) this.chispas(b.p, b.tipo === 'laser' ? '#5bf0c8' : b.tipo === 'goma' ? '#ff5d8f' : '#ffd23f', 4, 2.5, 0.04); break; }
        b.p.copy(a); if (J.portales.cruzar(b.p, b.v, b.r)) son('cruzar');
        if (b.tipo === 'goma') { if (b.p.distanceTo(J.cab) < 0.5) { J.jug.v.addScaledVector(b.v, 0.45); J.jug.v.y += 2.5; J.jug.empujado = 0.3; son('golpe'); fin = true; } continue; }
        for (const m of J.monos.l) if (!m.ia && m.p.distanceTo(b.p) < 0.48) { fin = true; if (!boom) { m.v.addScaledVector(b.v, b.tipo === 'perdigon' ? 0.09 : 0.1); m.v.y += 1.2; J.monos.danar(m, b.tipo === 'perdigon' ? 0.5 : 0.34); } break; }
        if (!fin) for (const d of this.dron) if (!d.muerto && d.p.distanceTo(b.p) < 0.5) { fin = true; if (!boom) this.pegaDron(d, b.tipo === 'perdigon' ? 0.6 : 1); break; }
        if (!fin) for (const e of this.l) if (!e.mano && e.exhibe === undefined && e.p.distanceTo(b.p) < e.r + 0.08) { fin = true; e.duerme = false; e.v.addScaledVector(b.v, 0.12); if (e.tipo === 'barril' || e.viva) e.mecha = Math.min(e.mecha ?? 9, 0.05); break; }
      }
      if (boom && !fin) this.chispas(b.p, '#ffd9a0', 1, 0.6, 0.09);
      b.o.lookAt(a.copy(b.p).sub(b.v));
      if (fin) { this.escena.remove(b.o); this.balas.splice(i, 1); if (boom) this.explotar(b.p); }
    }
    // drones
    for (const d of this.dron) {
      if (d.muerto) { d.muerto -= dt; if (d.muerto <= 0) { d.muerto = 0; d.hp = 3; d.enojo = 0; d.o.visible = true; } continue; }
      const k = t * 0.25 + d.i * 1.57, R = 9 + d.i * 2.5; a.set(Math.cos(k) * R, 4 + d.i * 1.1 + Math.sin(t * 1.3 + d.i) * 0.6, Math.sin(k) * R - 3);
      if (d.enojo > 0) { d.enojo -= dt; a.copy(J.cab).add(n.set(Math.cos(k * 2) * 6, 3.2, Math.sin(k * 2) * 6)); d.tiro -= dt; if (d.tiro < 0) { d.tiro = 2.2; n.copy(J.cab).sub(d.p).normalize(); this.bala('goma', new V().copy(d.p).addScaledVector(n, 0.5), n, 11, 3); son('laser'); } }
      d.p.lerp(a, d.p.y < -20 ? 1 : Math.min(1, dt * 1.1)); const s = dist(d.p); if (s < 0.6) { normal(d.p, n); d.p.addScaledVector(n, 0.6 - s); }
      d.o.lookAt(a.copy(d.p).multiplyScalar(2).sub(J.cab)); d.golpe -= dt; d.o.material.emissive.set(d.golpe > 0 ? '#ff6a3a' : d.enojo > 0 ? '#401008' : '#000');
    }
    // partículas y ondas
    const m4 = new T.Matrix4();
    for (let i = 0; i < this.N; i++) { const q = this.ps[i]; if (q.v <= 0) continue; q.v -= dt; q.vel.y -= 9 * dt; q.p.addScaledVector(q.vel, dt); if (q.p.y < 0.03) { q.p.y = 0.03; q.vel.multiplyScalar(0.5); q.vel.y *= -0.6; } const s = q.v > 0 ? q.s * Math.min(1, q.v / q.t * 1.6) : 0; m4.makeScale(s, s, s).setPosition(q.p); this.part.setMatrixAt(i, m4); }
    this.part.instanceMatrix.needsUpdate = true;
    for (let i = this.ondas.length - 1; i >= 0; i--) { const o = this.ondas[i]; o.t += dt * 3.2; o.m.scale.setScalar(o.r * (1 - (1 - Math.min(o.t, 1)) ** 3) + 0.05); o.m.material.opacity = 0.8 * (1 - o.t); if (o.t >= 1) { this.escena.remove(o.m); o.m.material.dispose(); this.ondas.splice(i, 1); } }
  }
}
