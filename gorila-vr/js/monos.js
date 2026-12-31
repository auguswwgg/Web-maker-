// Monos NPC: corretean, huyen, persiguen y juegan a "las traes".
import * as T from 'three';
import { fundir, M, rayo, azar } from './mundo.js';
import { son, vibra } from './audio.js';
import { malla } from './npcia.js';
import { rico } from './brillo.js';
const pelo = () => rico(new T.MeshLambertMaterial({ vertexColors: true }), { grano: 0.34, escala: 24, borde: 0.8 });
const V = T.Vector3, E = (r, d = 1) => new T.IcosahedronGeometry(r, d + 2), a = new V(), b = new V();
const PELO = [['#7b5cd6', '#e8c7a0'], ['#2f7fc1', '#f0d2ad'], ['#d64f7f', '#f3d9bd'], ['#3a9d6b', '#f0d2ad'], ['#8a5a34', '#edc9a0'], ['#4a4f63', '#d9b48f']];

// Carácter: cómo se mueve y qué dice cada quien
export const PERS = {
  jugueton: ['Juguetón', ['¡A que no me alcanzas!', '¡Juega conmigo!', '¡Wiii!']],
  miedoso: ['Miedoso', ['¡No te acerques!', '¡Ay, nanita!', '¿Ya te fuiste?']],
  enojon: ['Enojón', ['¡Este es mi lugar!', '¡Hazte para allá!', 'Grrr…']],
  carinoso: ['Cariñoso', ['¡Te extrañé!', '¿Un abrazo?', '¡Eres mi favorito!']],
  flojo: ['Flojo', ['Zzz…', 'Cinco minutos más', 'Qué flojera']],
  bailarin: ['Bailarín', ['¡Que suene!', '¡Mira este paso!', '¡Eso!']],
  bromista: ['Bromista', ['¡Te lo tiré!', '¡Caíste!', 'Jijiji']],
};
const CLAVES = Object.keys(PERS);
export class Monos {
  constructor(escena, J, n = 5) { this.escena = escena; this.J = J; this.l = []; this.partes = []; this.geos = new Map(); this.trae = null; this.cool = 0; this.juego = true; for (let i = 0; i < n; i++) this.nuevo(); this.trae = this.l[0]; }
  geo(i) {
    if (!this.geos.has(i)) {
      const [p, c] = PELO[i], C = (r, h, r2) => new T.CylinderGeometry(r2, r, h, 12);
      this.geos.set(i, [fundir([
        [E(0.27, 2), p, M(0, 0.02, 0.02, 0, 0, 0, 1, 0.95, 0.9)], [E(0.2, 1), c, M(0, 0, -0.11, 0, 0, 0, 0.95, 1, 0.8)],
        [E(0.1, 1), '#fff3dc', M(0, 0.22, -0.04, 0, 0, 0, 1, 0.5, 1)], ...[-1, 1].flatMap(s => [[E(0.07, 1), '#fff3dc', M(s * 0.22, 0.12, 0)], [E(0.09, 1), p, M(s * 0.14, -0.22, 0.04, 0, 0, 0, 1, 0.8, 1.2)]])]),
      fundir([[E(0.09, 1), p], [C(0.06, 0.42, 0.075), p, M(0, -0.2, 0)], [E(0.095, 1), c, M(0, -0.44, -0.01, 0, 0, 0, 1, 0.75, 1.15)]]),
      fundir([[E(0.23, 2), p], [E(0.17, 1), c, M(0, -0.03, -0.09, 0, 0, 0, 1.05, 0.95, 0.75)], [E(0.1, 1), c, M(0, -0.09, -0.19, 0, 0, 0, 1.2, 0.75, 0.8)],
        ...[-1, 1].flatMap(s => [[E(0.075, 1), c, M(s * 0.24, 0.02, 0.02)], [E(0.052, 1), '#fffaf0', M(s * 0.075, 0.05, -0.205)], [E(0.03, 1), '#1c1620', M(s * 0.07, 0.05, -0.245)], [E(0.009, 0), '#ffffff', M(s * 0.07 + 0.012, 0.066, -0.272)]]),
        [new T.BoxGeometry(0.24, 0.04, 0.07), p, M(0, 0.115, -0.19)]])]);
    }
    return this.geos.get(i);
  }
  // NPC hecho por la IA con una foto o video. Son amistosos: ni se les dispara ni se desarman (pueden ser personas reales)
  // ---------- Carácter ----------
  cambiar(m, k) { m.pers = k || CLAVES[(CLAVES.indexOf(m.pers) + 1) % CLAVES.length]; if (m.exper !== undefined) m.exper = m.pers; m.fijo = null; m.o.rotation.z = 0; m.tm = 0; m.salto = 0.2; this.decir(m, `Ahora soy: ${PERS[m.pers][0]}`, 2.6); son('boton'); vibra(30); this.J.cosas.chispas(b.copy(m.p).setY(m.p.y + 0.6), '#fff3dc', 8, 2, 0.04); return PERS[m.pers][0]; }
  decir(m, t, s = 1.9) {
    if (!m.globo) { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; m.globo = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, fog: false, depthWrite: false })); m.globo.scale.set(1.3, 0.325, 1); m.globo.position.y = m.ia ? 1.15 : 0.98; m.globo.renderOrder = 80; m.o.add(m.globo); }
    const tx = m.globo.material.map, c = tx.image, x = c.getContext('2d'); let k = 46; x.clearRect(0, 0, 512, 128); do x.font = `${k--}px "Lilita One", Nunito, sans-serif`; while (x.measureText(t).width > 440); const w = x.measureText(t).width + 56; x.fillStyle = '#fff3dc'; x.beginPath(); x.roundRect(256 - w / 2, 8, w, 84, 38); x.moveTo(240, 88); x.lineTo(256, 118); x.lineTo(274, 88); x.fill(); x.fillStyle = '#35220f'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 256, 51); tx.needsUpdate = true; m.dice = s;
  }
  // Decide meta y velocidad según su carácter. Devuelve la velocidad, o null si sigue lo normal.
  humor(m, dt, dj, t) {
    const J = this.J, p = m.pers; m.cdH = (m.cdH || 0) - dt; m.habla = (m.habla ?? azar(2, 9)) - dt; if (m.habla < 0) { m.habla = azar(8, 18); if (dj < 8 && J.modo) this.decir(m, PERS[p][1][Math.random() * 3 | 0]); }
    const lejosDe = v => { m.meta.copy(m.p).sub(J.cab).setY(0); if (m.meta.lengthSq() < 0.01) m.meta.x = 1; m.meta.normalize().multiplyScalar(5).add(m.p); if (m.meta.length() > 30) m.meta.multiplyScalar(0.2); return v; }, frente = () => { m.dir = Math.atan2(-(J.cab.x - m.p.x), -(J.cab.z - m.p.z)); };
    if (m.meta2) { m.meta.copy(m.meta2); m.salto = Math.min(m.salto, 0.12); return 4.6; } if (m.boca) { m.meta.copy(J.cab); m.salto = Math.min(m.salto, 0.12); return 4.4; }
    if (p === 'miedoso') { if (dj < 5.5) { if (m.cdH < 0) { m.cdH = 5; this.decir(m, PERS[p][1][Math.random() * 2 | 0]); } m.salto = Math.min(m.salto, 0.1); return lejosDe(4); } m.c.position.x = Math.sin(t * 40) * 0.008; return null; }
    if (p === 'carinoso') { if (dj < 1) return lejosDe(1.8); if (dj < 1.9) { m.meta.copy(m.p); m.v.x *= 0.85; m.v.z *= 0.85; if (m.cdH < 0) { m.cdH = 6; this.J.cosas.chispas(b.copy(m.p).setY(m.p.y + 0.7), '#ff5d8f', 6, 1.4, 0.05); } } else m.meta.copy(J.cab); return 3.2; }
    if (p === 'enojon') { if (dj > 11) return null; m.meta.copy(J.cab); if (dj < 1.25 && m.cdH < 0) { m.cdH = 3.2; a.copy(J.cab).sub(m.p).setY(0).normalize(); J.jug.v.addScaledVector(a, 4.5); J.jug.v.y += 2.2; J.jug.empujado = 0.35; son('golpe'); vibra(60); this.decir(m, PERS[p][1][1]); m.v.copy(a).multiplyScalar(-3).setY(2.5); m.salto = 1.2; } else if (m.cdH > 0) return lejosDe(2.2); return 3.1; }
    if (p === 'flojo') { m.meta.copy(m.p); m.salto = Math.max(m.salto, 0.6); if (m.cdH < 0) { m.cdH = azar(4, 8); if (dj < 9) this.decir(m, 'Zzz…', 2.2); } return 1; }
    if (p === 'bailarin') { m.meta.copy(m.fijo || m.p); if (m.meta.distanceTo(m.p) > 1.6) return 2.6; m.meta.copy(m.p); m.giro = (m.giro || 0) - dt; if (this.golpe > 0 && m.suelo) { m.v.y = 2.1; m.salto = 0.3; m.lado = -(m.lado || 1); if (Math.random() < 0.14) m.giro = 0.6; } if (m.giro > 0) m.dir = m.yaw + 1.2; else frente(); return 2; }
    if (p === 'bromista') { const h = J.jug.manos.find(h => h.tiene && h.tiene.tipo !== 'mono'); if (h && m.cdH < 0 && dj < 9) { m.meta.copy(J.cab); m.salto = Math.min(m.salto, 0.25); if (dj < 1.3) { m.cdH = 9; J.soltar(h, true); this.decir(m, PERS[p][1][0]); son('rebote'); vibra(60); m.v.y = 4; } return 3.7; } return m.cdH > 6 ? lejosDe(3.8) : null; }
    return null;
  }
  nuevoIA(at, x, z, pers = 'jugueton') {
    if (this.l.length >= 12) this.quitar(this.l.find(m => !m.ia && !m.mano) || this.l[0]);
    const o = new T.Group(), c = new T.Group(), cuerpo = malla(at); cuerpo.position.y = -0.34; c.add(cuerpo); o.add(c); o.position.set(x, 1.2, z); this.escena.add(o);
    const m = { o, c, br: [], cuerpo, ia: at, mat: { emissive: new T.Color() }, p: o.position, v: new V(), r: 0.34, rebote: 0.35, ko: 0, vida: 1, salto: 1, yaw: 0, fase: azar(6), agarrable: true, tipo: 'mono', meta: new V(), tm: 0, falta: {}, crece: {}, tq: 0, pers };
    this.l.push(m); return m;
  }
  // ---------- Quitar y poner piezas ----------
  donde(m, k, out) { return m.c.localToWorld(out.copy(k === 'cabeza' ? b.set(0, 0.38, -0.06) : b.set(k === 'b0' ? -0.3 : 0.3, -0.05, 0))); }
  pieza(m, k) { return k === 'cabeza' ? m.cab : m.br[+k[1]]; }
  ver(m, k, si) { this.pieza(m, k).visible = si; }
  arrancar(m, k) {
    if (m.ia || m.falta[k]) return null; m.o.updateMatrixWorld(true); const p = this.donde(m, k, new V()); const geo = this.pieza(m, k).geometry; m.falta[k] = true; this.ver(m, k, false);
    const e = this.J.cosas.crea('parte', geo, p, 0.2, pelo()); e.geo = geo; if (k !== 'cabeza') e.o.geometry = geo.clone().translate(0, 0.2, 0);
    Object.assign(e, { agarrable: true, k, de: m, t: 0, rebote: 0.5 }); e.o.quaternion.copy(m.o.quaternion); this.partes.push(e); m.salto = 0.5; m.v.y += 2.5; m.susto = 1.2;
    this.J.cosas.chispas(p, '#fff3dc', 9, 3, 0.05); this.J.cosas.chispas(p, '#ffd23f', 6, 3, 0.05); son('rebote'); vibra(40); return e;
  }
  poner(m, e) {
    const k = e.k; m.falta[k] = false; delete m.crece[k]; this.pieza(m, k).geometry = e.geo; if (m !== e.de) e.de.crece[k] = 7; this.ver(m, k, true); m.v.y = 3; son('agarrar'); this.J.cosas.chispas(this.donde(m, k, a), '#5bf0c8', 8, 2.5, 0.05);
    if (m !== e.de) this.J.aviso(k === 'cabeza' ? '¡Cambio de cabeza!' : '¡Brazo prestado!', 1.8); this.J.cosas.quita(e);
  }
  tickPartes(dt) {
    for (const e of [...this.partes]) {
      const m = e.de, vivo = this.l.includes(m); if (e.fuera) { this.partes.splice(this.partes.indexOf(e), 1); if (vivo && m.falta[e.k] && !(m.crece[e.k] > 0)) m.crece[e.k] = 1; continue; }
      if (!vivo) { if (!e.mano) this.J.cosas.quita(e); continue; } if (e.vuela) continue; if (e.mano) { e.t = 0; continue; }
      e.t += dt; if (e.t < 0.35) continue;
      const o = this.l.find(o => o.falta[e.k] && !o.mano && this.donde(o, e.k, a).distanceTo(e.p) < 0.6); if (o && (o !== m || e.t > 0.8)) { this.poner(o, e); continue; }
      if (e.t > 12) { this.donde(m, e.k, a); e.p.lerp(a, Math.min(1, dt * 5)); e.v.set(0, 0, 0); } // la pieza vuelve sola
    }
    for (const m of this.l) for (const k in m.crece) { m.crece[k] -= dt; if (m.crece[k] <= 0) { delete m.crece[k]; m.falta[k] = false; this.pieza(m, k).geometry = m.g0[k === 'cabeza' ? 2 : 1]; this.ver(m, k, true); } }
  }
  nuevo() {
    if (this.l.length >= 12) this.quitar(this.l[0]);
    const G0 =  this.geo(this.n = ((this.n ?? -1) + 1) % PELO.length), [gc, gb, gh] = G0, mat = pelo();
    const o = new T.Group(), c = new T.Mesh(gc, mat), br = [-1, 1].map(s => { const m = new T.Mesh(gb, mat); m.position.set(s * 0.26, 0.12, 0); c.add(m); return m; }), cab = new T.Mesh(gh, mat); cab.position.set(0, 0.36, -0.06); c.add(cab); o.add(c); this.escena.add(o);
    const an = azar(6.28), R = azar(6, 13); o.position.set(Math.cos(an) * R, 2, Math.sin(an) * R - 2);
    this.l.push({ o, c, br, cab, g0: G0, falta: {}, crece: {}, mat, p: o.position, v: new V(), r: 0.34, rebote: 0.35, ko: 0, vida: 1, salto: azar(1), yaw: 0, fase: azar(6), agarrable: true, tipo: 'mono', meta: new V(), tm: 0, pers: CLAVES[this.nm = ((this.nm ?? -1) + 1) % CLAVES.length] });
  }
  quitar(m) { this.escena.remove(m.o); m.globo?.material.map.dispose(); this.l.splice(this.l.indexOf(m), 1); if (this.trae === m) this.trae = this.l[0] || null; }
  danar(m, k) { m.golpe = 0.12; m.vida -= k; son('golpe'); if (m.vida <= 0) this.noquear(m); }
  noquear(m) { if (m.ia) return; if (!m.ko) { this.J.punto('mono'); this.J.cosas.chispas(b.copy(m.p).setY(m.p.y + 0.5), '#ffd23f', 7, 2.5, 0.06); son('golpe'); } m.ko = 3.2; m.vida = 1; }
  tocarJugador(m) { this.trae = 'yo'; this.cool = 2.5; son('tag'); vibra(120); this.J.aviso('¡Las traes! Toca a un mono para pasarla', 3); }
  yo() { return this.juego && (this.inf ? this.inf.has('yo') : this.trae === 'yo'); }
  cercaInf(m) { let k = 1e9, r = null; for (const o of this.inf) { const p = o === 'yo' ? this.J.cab : o.p, d = p.distanceToSquared(m.p); if (d < k) { k = d; r = p; } } return r; }
  pasar(m) { this.trae = m; this.cool = 2.5; m.salto = 1.6; son('tag'); vibra(50); this.J.punto('tag'); this.J.aviso('¡Se la pegaste! Ahora corre', 2); }
  tick(dt, t) {
    const J = this.J; this.cool -= dt; this.tickPartes(dt); if (!J.exp?.on) { this.compas = (this.compas || 0) + dt; if (this.compas > 0.55) { this.compas = 0; this.golpe = 1; } }
    for (const m of [...this.l]) {
      const la = this.juego && (this.inf ? this.inf.has(m) : this.trae === m);
      m.golpe = (m.golpe || 0) - dt; m.mat.emissive.set(m.golpe > 0 ? '#884422' : la ? '#d93a00' : '#000'); if (la && m.golpe <= 0) m.mat.emissiveIntensity = 0.75 + 0.25 * Math.sin(t * 8);
      if (m.ia) { m.tq += dt * 8; const N = m.ia.N, q = N > 1 ? Math.floor(m.tq) % (2 * N - 2) : 0, U = m.cuerpo.material.uniforms; U.k.value = q < N ? q : 2 * N - 2 - q; U.tinte.value.set(m.golpe > 0 ? 0x552211 : la ? 0x7a2400 : 0).multiplyScalar(la ? 0.75 + 0.25 * Math.sin(t * 8) : 1); U.paso.value = m.suelo ? U.paso.value * 0.8 : U.paso.value + dt * 13; }
      m.dice = (m.dice || 0) - dt; if (m.globo) { m.globo.visible = m.dice > 0; m.globo.material.opacity = Math.min(1, m.dice * 4); }
      if (m.mano) { m.o.position.copy(m.mano.pos).y -= 0.35; m.fase += dt * 18; m.br.forEach((x, i) => { x.rotation.set(Math.sin(m.fase + i * 3), 0, (i ? 1 : -1) * 1.9); }); continue; }
      J.cosas.fisica(m, dt, m.ko > 0 ? 2.5 : 5);
      if (m.p.y < -8 || m.p.length() > 60) { m.p.set(azar(-6, 6), 6, azar(-8, 2)); m.v.set(0, 0, 0); }
      if (m.ko > 0) { m.ko -= dt; m.c.rotation.x += ((m.suelo ? -1.45 : m.c.rotation.x - 5) - m.c.rotation.x) * Math.min(1, dt * 7); if (m.ko <= 0) { m.c.rotation.x = 0; m.v.y = 3; } m.br.forEach((x, i) => { x.rotation.set(0, 0, (i ? 1 : -1) * 1.4); }); continue; }
      // ¿a dónde voy?
      m.tm -= dt; m.salto -= dt; m.llamado = (m.llamado || 0) - dt; m.fiesta = (m.fiesta || 0) - dt; const dj = m.p.distanceTo(J.cab); let vel = 2.3;
      if (la) { let q = J.cab, d = this.cool > 0 || this.inf?.has('yo') ? 99 : dj; if (this.inf && (this.cool > 0.9 || d === 99)) q = m.p; for (const o of this.l) if (o !== m && !o.ko && !this.inf?.has(o) && o.p.distanceTo(m.p) * 1.25 < d) { d = o.p.distanceTo(m.p) * 1.25; q = o.p; } m.meta.copy(q); vel = 3.5 * (this.prisa || 1); }
      else {
        const q = this.inf ? this.cercaInf(m) : this.trae === 'yo' ? J.cab : this.trae?.p, d = q && this.juego ? q.distanceTo(m.p) : 99;
        if (d < 7) { m.meta.copy(m.p).sub(q).setY(0).normalize().multiplyScalar(6).add(m.p); if (m.meta.length() > 32) m.meta.multiplyScalar(0.3); vel = 3.4; }
        else if (m.tm < 0) { m.tm = azar(2, 5); const r = azar(6.28); m.meta.set(Math.cos(r), 0, Math.sin(r)).multiplyScalar(azar(2, 6)).add(Math.random() < 0.5 && dj < 25 ? J.cab : m.p); if (m.meta.length() > 34) m.meta.multiplyScalar(0.4); }
      }
      if (!la && !(this.juego && (this.inf ? this.cercaInf(m)?.distanceTo(m.p) < 6 : this.trae === 'yo' ? dj < 5 : this.trae?.p.distanceTo(m.p) < 4)) && !m.falta.cabeza) { const q = this.humor(m, dt, dj, t); if (q !== null) vel = q; }
      if (m.falta.cabeza) { if (m.tm < 1) { m.tm = 1.6; const r = azar(6.28); m.loco = new V(Math.cos(r) * 5, 0, Math.sin(r) * 5); } if (m.loco) m.meta.copy(m.loco).add(m.p); if (m.meta.length() > 32) m.loco.multiplyScalar(-1); vel = 3.6; }
      if (m.falta.b0 && m.falta.b1) vel *= 0.55;
      if (m.llamado > 0 && !la && !m.falta.cabeza) { m.meta.copy(J.cab); vel = 3.4; }
      if (m.fiesta > 0) m.meta.copy(m.p);
      a.copy(m.meta).sub(m.p).setY(0); const lejos = a.length(); if (lejos > 0.01) a.divideScalar(lejos);
      if (m.suelo && m.salto <= 0) {
        if (lejos > (la ? 0.2 : m.meta2 ? 0.3 : m.pers === 'enojon' ? 0.9 : 1.5)) {
          let alto = azar(2.4, 3.2); b.copy(m.p).setY(m.p.y + 0.15);
          if (rayo(b, a, 1.3)) { a.applyAxisAngle(b.set(0, 1, 0), azar(-1.6, 1.6)); alto = 6.5; }
          m.v.x = a.x * vel; m.v.z = a.z * vel; m.v.y = alto; m.salto = azar(0.45, 0.75); m.dir = Math.atan2(-a.x, -a.z);
        } else { m.salto = m.fiesta > 0 ? 0.1 : azar(0.5, 1.4); m.dir = Math.atan2(-(J.cab.x - m.p.x), -(J.cab.z - m.p.z)); if (m.fiesta > 0 || Math.random() < 0.4 && m.pers !== 'flojo') m.v.y = m.fiesta > 0 ? 4 : 2.6; }
      }
      if (m.ia && dj < 14 && m.suelo) m.dir = Math.atan2(-(J.cab.x - m.p.x), -(J.cab.z - m.p.z)); // que se le vea la cara
      const dy = Math.atan2(Math.sin((m.dir || 0) - m.yaw), Math.cos((m.dir || 0) - m.yaw)); m.yaw += dy * Math.min(1, dt * 9); m.o.rotation.y = m.yaw;
      const aire = m.suelo ? 0 : 1; m.anim = (m.anim || 0) + ((aire ? (m.v.y > 0 ? 0.9 : -1.1) : 0.15) - (m.anim || 0)) * Math.min(1, dt * 11);
      m.br.forEach((x, i) => { x.rotation.set(-m.anim, 0, (i ? 1 : -1) * (0.25 + Math.abs(m.anim) * 0.2)); }); m.c.rotation.x = -m.anim * 0.22; m.c.position.y = 0.08;
      const co = !this.juego || !la, baila = co && m.pers === 'bailarin' || m.fiesta > 0; if (baila) m.br.forEach((x, i) => { x.rotation.set(0, 0, (i ? 1 : -1) * (1.7 + Math.sin(t * 8 + i * 2.4) * 0.8)); });
      m.incl = (m.incl || 0) + ((co && m.pers === 'flojo' && m.suelo && !(m.llamado > 0) ? 1.15 : baila ? 0.22 * (m.lado || 1) : 0) - (m.incl || 0)) * Math.min(1, dt * 7); m.c.rotation.z = m.incl; if (m.pers !== 'miedoso') m.c.position.x = 0;
      // pasar "las traes"
      if (this.juego && la && this.cool <= 0 && !(m.falta.b0 && m.falta.b1)) {
        if (this.inf) { if (!this.inf.has('yo') && b.copy(J.cab).setY(J.cab.y - 0.2).distanceTo(m.p) < 0.8) this.contagio(m, 'yo'); else for (const o of this.l) if (!this.inf.has(o) && o.p.distanceTo(m.p) < 0.85) { this.contagio(m, o); break; } }
        else if (b.copy(J.cab).setY(J.cab.y - 0.2).distanceTo(m.p) < 0.8) this.tocarJugador(m);
        else for (const o of this.l) if (o !== m && !o.ko && !o.mano && o.p.distanceTo(m.p) < 0.8) { this.trae = o; this.cool = 1.6; o.salto = 1; break; }
      }
    }
    this.golpe = 0;
    if (this.inf) { if (this.inf.has('yo') && this.cool <= 0) for (const h of J.jug.manos) if (h.act || J.modo === 'tactil') for (const m of this.l) if (!this.inf.has(m) && (m.p.distanceTo(h.pos) < (h.act ? 0.6 : 0.8) || m.p.distanceTo(J.cab) < 0.8)) { this.contagio('yo', m); return; } return; }
    if (this.juego && this.trae === 'yo' && this.cool <= 0) for (const h of J.jug.manos) if (h.act || J.modo === 'tactil') for (const m of this.l) if (m.p.distanceTo(h.pos) < (h.act ? 0.55 : 0.75)) { this.pasar(m); return; }
  }
}
