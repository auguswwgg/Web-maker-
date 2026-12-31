// Modos de juego sin video: Gorilla (infección, como las traes en grupo) y Box (contra un rival en el ring).
import * as T from 'three';
import { formas, Forma, fundir, M, azar, INICIO } from './mundo.js';
import { rico, RELOJ } from './brillo.js';
import { Gorila } from './experiencia.js';
import { guardia } from './retos.js';
import { quieto } from './medida.js';
import { son, vibra } from './audio.js';
const V = T.Vector3, a = new V(), b = new V(), Y = new V(0, 1, 0), P2 = Math.PI / 2;
const guarda = (k, v) => { try { const g = +localStorage.getItem('gorila-' + k) || 0; if (v > g) localStorage.setItem('gorila-' + k, v); return Math.max(g, v); } catch { return v; } };
export const MODOS = {
  gorilla: ['Gorilla', 'Un gorila empieza infectado y contagia a quien toque. Corre, trepa y escapa: si quedas hasta el final, ganas. Si te contagian, te toca atrapar a los demás.'],
  box: ['Box', 'Tres rondas contra un rival. Pega en la cabeza o en el cuerpo, cúbrete cuando su guante se ponga rojo y contraataca. Cada rival es más fuerte.'],
};

// ---------- Gorilla ----------
export class Gorilla {
  constructor(J) { this.J = J; this.on = false; }
  empezar() {
    const J = this.J, m = J.monos; this.on = true; this.g0 = { juego: m.juego, n: m.l.length, cosas: J.cosas.l, dron: J.cosas.dron, vis: [] }; for (const e of [...J.cosas.l, ...J.cosas.dron]) { this.g0.vis.push([e.o, e.o.visible]); e.o.visible = false; } J.cosas.l = []; J.cosas.dron = []; J.portales.quitar();
    while (m.l.length < 7) m.nuevo(); this.ronda = 0; this.puntos = 0; m.juego = true; m.contagio = (de, a) => this.contagia(de, a); this.nueva();
  }
  nueva() {
    const J = this.J, m = J.monos; this.ronda++; this.t = 90; this.cuenta = 5; this.fin = 0; this.mios = 0; J.jug.reiniciar(); m.prisa = 1 + Math.min(0.5, (this.ronda - 1) * 0.08); m.l.forEach((q, i) => { const an = i / m.l.length * 6.283 + 0.4, R = azar(7, 11); q.ko = 0; q.mano = null; q.v.set(0, 0, 0); q.p.set(Math.sin(an) * R, 2, Math.cos(an) * R); });
    const yo = this.ronda % 3 === 0; m.inf = new Set([yo ? 'yo' : m.l[Math.random() * m.l.length | 0]]); m.cool = 5; J.aviso(yo ? `Ronda ${this.ronda}: tú empiezas infectado. ¡Atrápalos!` : `Ronda ${this.ronda}: ¡corre, no dejes que te toquen!`, 4);
  }
  contagia(de, a) {
    const J = this.J, m = J.monos; if (this.fin > 0 || m.inf.has(a)) return; m.inf.add(a); m.cool = Math.max(m.cool, 0.5); const p = a === 'yo' ? J.cab : a.p; J.cosas.chispas(b.copy(p), '#ff5d1f', 14, 3, 0.05); son('tag');
    if (a === 'yo') { vibra(160); J.aviso('¡Te infectaron! Ahora atrapa a los demás', 3); } else if (de === 'yo') { this.mios++; this.puntos += 20; vibra(50); J.aviso(`¡Contagiado! Faltan ${this.sanos()}`, 1.4); J.punto('tag'); }
    const s = this.sanos(), yo = m.inf.has('yo'); if (!s) this.acaba(de === 'yo' || this.mios ? `¡Infectaron a todos! Tú atrapaste a ${this.mios}` : 'Infectaron a todos', this.mios * 5); else if (s === 1 && !yo) this.acaba('¡Eres el último en pie! Ganaste', 100, true);
  }
  sanos() { const m = this.J.monos; return m.l.filter(q => !m.inf.has(q)).length + (m.inf.has('yo') ? 0 : 1); }
  acaba(t, k, gano) { this.puntos += k; this.fin = 5; this.mejor = guarda('gorilla', Math.round(this.puntos)); this.J.aviso(t, 4); son('banana'); if (gano) { vibra(200); for (const q of this.J.monos.l) q.fiesta = 4; } }
  tick(dt) {
    if (!this.on) return; const J = this.J, m = J.monos; if (this.fin > 0) { m.cool = 1; this.fin -= dt; if (this.fin <= 0) this.nueva(); } else if (this.cuenta > 0) { this.cuenta -= dt; m.cool = Math.max(0.1, this.cuenta); if (this.cuenta <= 0) { J.aviso('¡Ya!', 1); son('boton'); } } else { this.t -= dt; const yo = m.inf.has('yo'); if (!yo) this.puntos += dt; if (this.t <= 0) yo ? this.acaba(`Se acabó el tiempo. Se salvaron ${this.sanos()}`, 0) : this.acaba('¡Sobreviviste! Ganaste la ronda', 100, true); }
    J.hud(this.cuenta > 0 ? `Empieza en ${Math.ceil(this.cuenta)}` : `${m.inf.has('yo') ? 'Infectado' : 'A salvo'}   ${Math.max(0, Math.ceil(this.t))} s   Sanos: ${this.sanos()}   Puntos: ${Math.floor(this.puntos)}`);
  }
  quitar() { if (!this.on) return; const J = this.J, m = J.monos, g = this.g0; this.on = false; m.inf = m.contagio = null; m.prisa = 1; m.juego = g.juego; J.cosas.l = g.cosas; J.cosas.dron = g.dron; for (const [o, v] of g.vis) o.visible = v; while (m.l.length > g.n) m.quitar(m.l.at(-1)); if (!m.l.includes(m.trae)) m.trae = m.l[0] || null; J.hud(null); }
}

// ---------- Box: se mezcla en Experiencia, que ya sabe guardar y devolver el mundo ----------
const RIVALES = [['Novato', '#3a9d6b'], ['Zurdo', '#2a6fd0'], ['Martillo', '#e8862a'], ['Rayo', '#ffd23f'], ['Campeón', '#d03030']];
export const box = {
  montarBox() {
    const c = s => new T.Color(s); this.video = this.datos; const v = { currentTime: 0, ended: false, paused: true, play: () => Promise.resolve(), pause() {}, muted: true };
    this.datos = { modo: true, v, ini: 0, fin: 1e9, dur: 1, asp: 1.6, T: 0.55, fase: 0, gente: [], pasos: [], golpes: 0, color: { arriba: c('#27305e'), abajo: c('#3a3550'), uno: c('#3f6bff'), dos: c('#ff4d5e'), luz: 0.1 } }; this.montar('box');
  },
  pon_box() {
    const J = this.J, lam = () => rico(new T.MeshLambertMaterial({ vertexColors: true }), { grano: 0.2 }), cil = (r, h) => new T.CylinderGeometry(r, r, h, 18), l = [[new T.BoxGeometry(6.6, 0.24, 6.6), '#e9e2d2', M(0, 0.12, 3.6)], [new T.BoxGeometry(7, 0.2, 7), '#27407f', M(0, 0.1, 3.6)], [cil(0.9, 0.012), '#d03030', M(0, 0.243, 3.6)], [cil(0.78, 0.014), '#e9e2d2', M(0, 0.244, 3.6)]];
    for (const x of [-3.1, 3.1]) for (const z of [0.5, 6.7]) l.push([cil(0.1, 1.5), x * (z - 3.6) > 0 ? '#d03030' : '#2a6fd0', M(x, 0.95, z)], [new T.BoxGeometry(0.3, 1, 0.3), '#fff3dc', M(x * 0.97, 1.05, 3.6 + (z - 3.6) * 0.97)]);
    for (const [y, c] of [[0.75, '#d03030'], [1.1, '#ffffff'], [1.45, '#2a6fd0']]) for (const s of [-3.1, 3.1]) l.push([cil(0.028, 6.2), c, M(s, y, 3.6, P2)], [cil(0.028, 6.2), c, M(0, y, 3.6 + s, 0, 0, P2)]);
    // gradas con público y lámparas
    for (let f = 0; f < 4; f++) for (let q = 0; q < 4; q++) l.push([new T.BoxGeometry(17 + f * 3, 0.7 + f * 0.75, 1.5), '#2b2740', M(Math.sin(q * P2) * (8 + f * 1.5), 0.35 + f * 0.375, 3.6 + Math.cos(q * P2) * (8 + f * 1.5), 0, q * P2)]);
    this.g.add(new T.Mesh(fundir(l), lam())); const N = 260, gp = fundir([[new T.IcosahedronGeometry(0.24, 2), '#ffffff', M(0, 0.25, 0, 0, 0, 0, 1.1, 1.2, 0.9)], [new T.IcosahedronGeometry(0.19, 2), '#ffffff', M(0, 0.66, 0)], [new T.IcosahedronGeometry(0.13, 2), '#d9b48f', M(0, 0.64, 0.1)]]), pu = new T.InstancedMesh(gp, lam(), N), o = new T.Object3D(), col = new T.Color(); this.publico = []; for (let i = 0; i < N; i++) { const f = Math.random() * 4 | 0, q = Math.random() * 4 | 0, w = azar(-7 - f * 1.3, 7 + f * 1.3), R = 8 + f * 1.5; o.position.set(Math.sin(q * P2) * R + Math.cos(q * P2) * w, 0.7 + f * 0.75, 3.6 + Math.cos(q * P2) * R - Math.sin(q * P2) * w); o.rotation.y = q * P2 + Math.PI; o.updateMatrix(); pu.setMatrixAt(i, o.matrix); pu.setColorAt(i, col.setHSL(Math.random(), 0.45, 0.5)); this.publico.push([o.position.clone(), o.rotation.y]); } pu.frustumCulled = false; this.pu = pu; this.g.add(pu);
    for (const x of [-1.8, 1.8]) { const f = new T.Mesh(new T.BoxGeometry(1.4, 0.08, 4), new T.MeshBasicMaterial({ color: new T.Color('#fff2cf').multiplyScalar(2) })); f.position.set(x, 5.4, 3.6); this.g.add(f); } J.mundo.amb.intensity = 2.3; J.mundo.sol.intensity = 2.2;
    formas.push(new Forma('caja', new V(0, 0.12, 3.6), null, 3.4, 0.12, 3.4)); J.cab.set(0, 0.9, 5);
    const gu = () => new T.Mesh(this.gG ||= fundir([[new T.IcosahedronGeometry(0.1, 4), '#ffffff', M(0, 0, 0, 0, 0, 0, 1, 0.92, 1.15)], [cil(0.066, 0.09), '#fff3dc', M(0, 0, 0.12, P2)], [new T.IcosahedronGeometry(0.045, 3), '#ffffff', M(0.085, 0.02, 0, 0, 0, 0, 0.8, 0.8, 1.4)]]), rico(new T.MeshStandardMaterial({ vertexColors: true, color: '#d03030', roughness: 0.35 }), { grano: 0.1 }));
    this.mg = [gu(), gu()]; this.mg.forEach(x => { x.material.color.set('#2a6fd0'); x.scale.setScalar(0.62); this.g.add(x); }); this.rg = [gu(), gu()]; this.rg.forEach(x => { x.scale.setScalar(1.6); this.g.add(x); });
    this.nivel = 0; this.reposo = i => this.tapa > 0 ? new V(i ? 0.1 : -0.1, 0, -0.36) : new V(i ? 0.19 : -0.19, -0.19, -0.42); this.tapa = 0;
    this.toqueLibre = (x, y, cam, W, H) => { if (!this.gori || this.fase === 'cuenta10') { this.golpeo(0); return true; } const q = this.cerca([{ p: this.zona(1), z: 1 }, { p: this.zona(0), z: 0 }], x, y, cam, W, H, H * 0.24); if (!q) return false; this.golpeo(q.z); return true; }; this.rivalNuevo();
  },
  zona(c, out = new V()) { return out.copy(this.rp).setY(c ? 1.34 : 0.88); },
  rivalNuevo() {
    const [n, c] = RIVALES[Math.min(this.nivel, RIVALES.length - 1)], J = this.J; if (this.gori) this.g.remove(this.gori.o); this.gori = new Gorila(this.g, 0, 0.24, 2.6, 0.9, new T.Color(c)); this.nombre = this.nivel >= RIVALES.length ? `${n} ${this.nivel - RIVALES.length + 2}` : n; this.rapido = 1 + this.nivel * 0.16; this.rp = new V(0, 0.24, 2.6); this.giroR = 0; this.vidas = [100, 100]; this.caidas = [0, 0]; this.golpesB = [0, 0]; this.ronda = 1; this.L = []; this.campana(); J.aviso(`Rival: ${this.nombre}`, 2.6);
  },
  campana() { this.fase = 'espera'; this.reloj = 60; this.te = 2.8; this.ac = null; this.sig = 1.2; this.abre = 0; this.tumba = 0; this.aire = 100; this.J.cab.set(0, 0.9, 4.9); this.rp.set(0, 0.24, 2.6); son('boton'); this.tableroB(); },
  tableroB() {
    const x = this.mx, [t, r] = this.vidas; x.clearRect(0, 0, 1024, 150); x.fillStyle = 'rgba(24,14,30,.86)'; x.beginPath(); x.roundRect(4, 4, 1016, 142, 40); x.fill(); x.textBaseline = 'middle'; x.fillStyle = '#fff3dc'; x.font = '42px "Lilita One", Nunito, sans-serif'; x.textAlign = 'left'; x.fillText('Tú', 36, 42); x.textAlign = 'right'; x.fillText(this.nombre, 988, 42); x.textAlign = 'center'; x.font = '38px "Lilita One", Nunito, sans-serif'; x.fillText(`Ronda ${this.ronda}`, 512, 40); x.font = '58px "Lilita One", Nunito, sans-serif'; x.fillText(String(Math.max(0, Math.ceil(this.reloj))), 512, 100);
    for (const [v, x0, c] of [[t, 36, '#5bf07a'], [r, 588, '#ff5d5d']]) { x.fillStyle = '#ffffff30'; x.beginPath(); x.roundRect(x0, 74, 400, 36, 18); x.fill(); if (v > 1) { const w = Math.max(36, v * 4); x.fillStyle = c; x.beginPath(); x.roundRect(x0 === 36 ? x0 : x0 + 400 - w, 74, w, 36, 18); x.fill(); } } x.fillStyle = '#ffffff30'; x.fillRect(36, 122, 400, 10); x.fillStyle = '#ffd23f'; x.fillRect(36, 122, this.aire * 4, 10); this.mt.needsUpdate = true; this.vt = Math.ceil(this.reloj);
  },
  // Tú pegas. z: 1 cabeza, 0 cuerpo
  golpeo(z, mano) {
    const J = this.J; if (this.fase === 'cuenta10') { this.fuerza++; vibra(15); return; } if (this.fase !== 'pelea' || this.tapa > 0 && J.modo === 'tactil') return; const i = mano ?? (this.mI = 1 - (this.mI || 0)); this.cdG ||= [0, 0]; if (this.cdG[i] > 0) return; this.cdG[i] = 0.3; const p = this.zona(z); if (mano === undefined) this.manoA(i, b.copy(p).sub(J.cab).setLength(0.8).add(J.cab), 0.17);
    if (p.distanceTo(J.cab) > 1.9) { son('mal'); return; } const cansado = this.aire < 14; this.aire = Math.max(0, this.aire - 13); const cubre = z && this.guardiaR > 0.5; let k = (z ? 3.8 : 2.5) * (this.abre > 0 ? 1.7 : 1) * (cansado ? 0.45 : 1); if (cubre) k = 0.5; this.vidas[1] -= k; this.golpesB[0] += cubre ? 0 : 1; this.racha = cubre ? 0 : this.racha + 1; this.hit = cubre ? 0.35 : 1; this.hitS = i ? -1 : 1; this.puntos += Math.ceil(k); son(cubre ? 'palma' : 'golpe', 1); vibra(cubre ? 15 : 45); J.cosas.chispas(p, cubre ? '#fff3dc' : this.abre > 0 ? '#ffd23f' : '#ff8a5d', cubre ? 5 : 13, 3, 0.03); this.avB = cubre ? (this.avB || 0) + 1 : 0; if (this.avB === 2) J.aviso('Se está cubriendo: pégale al cuerpo', 1.4); if (cansado && !(this.avC > RELOJ.value)) { this.avC = RELOJ.value + 5; J.aviso('Estás cansado: respira un momento', 1.4); }
    if (!cubre && this.ac?.t < this.ac?.d && Math.random() < 0.3) this.ac = null; if (this.vidas[1] <= 0) this.cae(1); this.tableroB();
  },
  cubierto() { const J = this.J; if (this.tapa > 0) return true; return J.modo !== 'tactil' && J.jug.manos.some(h => h.act && h.pos.y > J.cab.y - 0.3 && h.pos.distanceTo(J.cab) < 0.62 && h.vel.length() < 1.6); },
  cae(q) {
    const J = this.J; this.vidas[q] = 0; this.caidas[q]++; this.ac = null; son('golpe'); vibra(220); if (q) { this.puntos += 50; this.fase = 'rivalcae'; this.te = 0; this.levanta = this.caidas[1] >= 3 || this.caidas[1] === 2 && Math.random() < 0.4 ? 0 : azar(4, 8); J.aviso('¡Lo tumbaste!', 1.4); } else { this.fase = 'cuenta10'; this.te = 0; this.fuerza = 0; this.necesita = 5 + this.caidas[0] * 3; J.aviso(J.modo === 'tactil' ? '¡Te tumbó! Toca rápido para levantarte' : '¡Te tumbó! Mueve las manos rápido para levantarte', 2.4); }
  },
  acabaB(gane, como) { const J = this.J; this.fase = 'fin'; this.te = 5; this.gane = gane; if (gane) { this.puntos += 100; this.nivel++; } const m = guarda('box', this.nivel); J.aviso(gane ? `¡Ganaste ${como}! Rivales vencidos: ${this.nivel}` : `Perdiste ${como}. Tu récord: ${m} rivales. ¡Revancha!`, 4.6); son('banana'); this.fiestaB = gane ? 4 : 0; if (gane) for (let i = 0; i < 5; i++) J.cosas.chispas(b.set(azar(-2, 2), azar(1.6, 3), azar(2, 4)), ['#ffd23f', '#ff5d8f', '#5bf0c8', '#2aa7ff', '#fff'][i], 16, 4, 0.04); },
  boton(q, v) { if (q === 'cubre') this.tapa = v ? 99 : 0; else if (v) this.golpeo(Math.sin(this.J.pitch) < -0.2 ? 0 : 1); },
  tick_box(dt) {
    const J = this.J, g = this.gori, r = this.rp; for (const i of [0, 1]) if (this.cdG) this.cdG[i] -= dt; this.aire = Math.min(100, this.aire + dt * (this.tapa > 0 ? 16 : 24)); this.hit = Math.max(0, (this.hit || 0) - dt * 3.6); this.abre = Math.max(0, this.abre - dt); this.fiestaB = Math.max(0, (this.fiestaB || 0) - dt); this.te += this.fase === 'rivalcae' || this.fase === 'cuenta10' ? dt : -dt;
    J.cab.x = T.MathUtils.clamp(J.cab.x, -2.7, 2.7); J.cab.z = T.MathUtils.clamp(J.cab.z, 0.9, 6.3); let caido = 0, meta = 0.85;
    if (this.fase === 'espera' && this.te <= 0) { this.fase = 'pelea'; J.aviso('¡A pelear!', 1); son('boton'); }
    else if (this.fase === 'rivalcae') { caido = Math.min(1, this.te * 3); const n = Math.floor(this.te); if (n !== this.nc && n > 0) { this.nc = n; if (n > 1) J.aviso(String(n - 1), 0.9); } if (this.levanta && this.te > this.levanta) { this.vidas[1] = 60 - this.caidas[1] * 12; this.fase = 'pelea'; this.sig = 1; this.nc = 0; J.aviso('¡Se levantó!', 1.2); this.tableroB(); } else if (this.te > 11) { this.nc = 0; this.acabaB(true, 'por nocaut'); } }
    else if (this.fase === 'cuenta10') { if (J.modo !== 'tactil') { this.mv = (this.mv || 0) + J.jug.manos.reduce((s, h) => s + (h.act ? Math.min(3, h.vel.length()) : 0), 0) * dt; if (this.mv > 0.7) { this.mv = 0; this.fuerza++; } } this.tumba = Math.min(1, this.tumba + dt * 4); const n = Math.floor(this.te); if (n !== this.nc && n > 2) { this.nc = n; J.aviso(`${n - 2}…  ${Math.max(0, this.necesita - this.fuerza)} más`, 0.95); } if (this.fuerza >= this.necesita && this.te > 1.5) { this.vidas[0] = 60 - this.caidas[0] * 10; this.nc = 0; if (this.caidas[0] > 3) this.acabaB(false, 'por nocaut'); else { this.fase = 'pelea'; this.sig = 1.8; J.aviso('¡Arriba! Sigue peleando', 1.3); } this.tableroB(); } else if (this.te > 12) { this.nc = 0; this.acabaB(false, 'por nocaut'); } }
    else if (this.fase === 'fin') { caido = this.gane && this.vidas[1] <= 0 ? 1 : 0; if (this.te <= 0) this.rivalNuevo(); }
    else if (this.fase === 'pelea') {
      this.reloj -= dt; if (Math.ceil(this.reloj) !== this.vt || (this.tb = (this.tb || 0) + dt) > 0.25) { this.tb = 0; this.tableroB(); } if (this.reloj <= 0) { if (this.ronda >= 3) { this.acabaB(this.golpesB[0] * 5 + this.vidas[0] >= this.golpesB[1] * 5 + this.vidas[1], 'por puntos'); } else { this.ronda++; this.vidas = this.vidas.map(v => Math.min(100, v + 22)); this.campana(); J.aviso(`Ronda ${this.ronda}`, 1.8); } }
      // El rival: se cubre, avisa con el guante rojo y pega; si fallas en cubrirte, duele; si te cubres, queda abierto
      this.sig -= dt * this.rapido; const A = this.ac; if (!A && this.sig <= 0) { this.ac = { t: 0, d: Math.max(0.42, 0.8 / this.rapido), i: this.nivel === 1 ? 0 : Math.random() * 2 | 0, x: J.cab.x, z: J.cab.z, q: Math.random() < 0.18 + this.nivel * 0.09 ? 1 : 0 }; } else if (A) { A.t += dt; meta = 0.3; if (A.t >= A.d + 0.13 && !A.ya) { A.ya = true; const fuera = Math.hypot(J.cab.x - A.x, J.cab.z - A.z) > 0.55; if (fuera) { J.aviso('¡Lo esquivaste!', 0.8); this.abre = 1; this.puntos += 5; } else if (this.cubierto()) { son('palma', 1); vibra(25); this.abre = 1; this.puntos += 5; this.vidas[0] -= 1; J.aviso('¡Cubierto! Pégale', 0.8); } else { this.vidas[0] -= 7 + this.nivel * 1.5; this.golpesB[1]++; this.racha = 0; son('golpe'); vibra(140); this.sacude = 1; J.cosas.chispas(this.frenteB(b), '#ff2d3d', 10, 2, 0.02); if (this.vidas[0] <= 0) this.cae(0); } this.tableroB(); } if (A.t > A.d + 0.34) { this.ac = A.q && this.fase === 'pelea' ? { ...A, t: A.d * 0.35, ya: false, q: 0, i: 1 - A.i, x: J.cab.x, z: J.cab.z } : null; this.sig = azar(0.9, 2.1); } }
      if (J.modo !== 'tactil') for (const h of J.jug.manos) if (h.act && h.vel.length() > 1.25) for (const z of [1, 0]) { this.zona(z, b); if (h.vel.dot(a.copy(b).sub(h.pos)) > 0 && h.pos.distanceTo(b) < (z ? 0.76 : 0.76)) { this.golpeo(z && h.pos.y < J.cab.y - 0.33 ? 0 : z, h.i); break; } }
    }
    if (this.fase !== 'cuenta10') this.tumba = Math.max(0, this.tumba - dt * 3); if (this.tumba > 0) J.cab.y = Math.min(J.cab.y, 0.9 - this.tumba * 0.35); this.sacude = Math.max(0, (this.sacude || 0) - dt * 4); if (this.sacude > 0 && J.modo === 'tactil') J.pitch += (Math.random() - 0.5) * this.sacude * 0.03;
    // cuerpo del rival
    const abierto = this.abre > 0 && this.fase === 'pelea'; if (abierto) meta = 0; this.guardiaR = (this.guardiaR ?? 1) + ((this.fase === 'pelea' && Math.sin(RELOJ.value * 0.9 * this.rapido + this.nivel) < -0.35 && !this.ac ? 0.1 : meta) - (this.guardiaR ?? 1)) * Math.min(1, dt * 8);
    a.copy(J.cab).sub(r).setY(0); const d = a.length(), an = Math.atan2(a.x, a.z); a.normalize(); if (!caido) { const lado = Math.sin(RELOJ.value * 0.7) * 0.35 * (this.fase === 'pelea' ? 1 : 0); r.addScaledVector(a, (d - (this.ac ? 1.2 : 1.42)) * Math.min(1, dt * 3)); r.addScaledVector(b.set(a.z, 0, -a.x), lado * dt); r.x = T.MathUtils.clamp(r.x, -2.6, 2.6); r.z = T.MathUtils.clamp(r.z, 0.9, 6.3); }
    const Q = this.pose1 ||= guardia(), q2 = quieto(RELOJ.value, 0), L = this.L; for (let i = 0; i < 33; i++) (L[i] ||= new V()).lerpVectors(q2[i], Q[i], this.guardiaR); L.cx = 0.5; const h = b.copy(L[11]).sub(L[12]).clone(), up = b.copy(L[11]).add(L[12]).sub(L[23]).sub(L[24]), f = Math.atan2(h.y * up.z - h.z * up.y, h.x * up.y - h.y * up.x), mr = an - f; this.giroR += Math.atan2(Math.sin(mr - this.giroR), Math.cos(mr - this.giroR)) * Math.min(1, dt * 8);
    const A = this.ac; g.pega = A && A.t > A.d ? Math.min(1, (A.t - A.d) / 0.3) : 0; g.pegaI = A?.i; g.casa.copy(r); g.o.rotation.order = 'YXZ'; g.o.rotation.set(0, this.giroR, 0); g.pose(L, dt); const k = this.hit * this.hit, avisa = A && A.t < A.d ? A.t / A.d : 0; g.o.position.set(r.x - a.x * (k * 0.28 + avisa * 0.1), 0.24 + Math.abs(Math.sin(RELOJ.value * 4)) * 0.03 * (caido ? 0 : 1) + caido * 0.2, r.z - a.z * (k * 0.28 + avisa * 0.1)); g.o.rotation.set(-k * 0.35 - caido * 1.45, this.giroR, k * 0.22 * (this.hitS || 1)); g.o.updateMatrixWorld();
    this.rg.forEach((x, i) => { x.position.copy(g.p[i ? 5 : 2]); g.o.localToWorld(x.position); x.lookAt(J.cab); x.rotateY(Math.PI); const rojo = A && (A.i ? 1 : 0) === i && A.t < A.d + 0.2; x.scale.setScalar(rojo ? 1.6 + avisa * 0.8 : 1.6); x.material.emissive.set(rojo ? '#ff1500' : '#000'); x.material.emissiveIntensity = rojo ? 1.2 + avisa * 2 : 0; x.material.color.set(rojo ? '#ff2d1f' : '#8f2430'); });
    this.manosLibres(dt); this.mg.forEach((x, i) => { const h = J.jug.manos[i]; x.visible = h.act || J.modo === 'tactil'; x.position.copy(h.P[9]); x.quaternion.copy(J.qCab); });
    const e = this.oP ||= new T.Object3D(), viva = this.fiestaB > 0 ? 0.35 : 0.07 + this.hit * 0.15; if (!J.liviano || (this.np = (this.np || 0) + 1) % 3 === 0) { this.publico.forEach(([p, y], i) => { e.position.copy(p); e.position.y += Math.abs(Math.sin(RELOJ.value * (3 + i % 5 * 0.7) + i)) * viva; e.rotation.y = y; e.updateMatrix(); this.pu.setMatrixAt(i, e.matrix); }); this.pu.instanceMatrix.needsUpdate = true; }
  },
  frenteB(out) { return out.set(0, 0, -0.5).applyQuaternion(this.J.qCab).add(this.J.cab); },
};
