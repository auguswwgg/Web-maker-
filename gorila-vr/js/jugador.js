// Locomoción estilo Gorilla Tag: no hay piernas ni joystick. La mano que toca algo
// se queda pegada ahí, y lo que se mueve es tu cuerpo.
import * as T from 'three';
import { barrer, dist, normal, rayo, INICIO, M } from './mundo.js';
import { son, vibra } from './audio.js';
import { COLORES, dedoDe } from './manos.js';
import { rico } from './brillo.js';
const V = T.Vector3, a = new V(), b = new V(), n = new V(), q = new T.Quaternion(), Y = new V(0, 1, 0);
export const RM = 0.085;
const HUESOS = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17], [0, 9]];

// Poses dibujadas para el modo táctil (mano derecha, palma abajo, dedos hacia -z).
const pose = (doblar, indice) => {
  const p = [[0, 0, 0.09], [-0.035, -0.005, 0.07], [-0.058, -0.01, 0.045], [-0.07, -0.014, 0.018], [-0.078, -0.018, -0.006]];
  [-0.027, 0, 0.024, 0.045].forEach((x, i) => {
    const d = i === 0 && indice ? 0 : doblar, L = [0.042, 0.027, 0.022].map(k => k * (i === 3 ? 0.8 : 1)); let z = i === 3 ? 0.012 : i === 1 ? 0 : 0.004, y = 0, an = 0.08; p.push([x, y, z]);
    for (const k of L) { an += d; z -= Math.cos(an) * k; y -= Math.sin(an) * k; p.push([x * 1.12, y, z]); }
  });
  return p.map(v => new V(...v));
};
const ABIERTA = pose(0.12), AGARRE = pose(1.15, true), PUNO = pose(1.3);

class Mano {
  constructor(escena, i) {
    this.i = i; this.lado = i ? 1 : -1; this.pos = new V(); this.off = new V(); this.obj = new V(); this.ancla = new V(); this.vel = new V(); this.n = new V(0, 1, 0); this.mira = new V(0, 0, -1);
    this.act = false; this.toca = false; this.gracia = 0; this.dedos = ABIERTA.map(v => v.clone());
    const mp = rico(new T.MeshLambertMaterial({ color: '#4a3b52' }), { grano: 0.3, escala: 7, borde: 1.1, clave: 'mano' }), mc = new T.MeshBasicMaterial({ color: '#ffffff' }); this.mp = mp;
    this.nudos = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), mc, 21); this.huesos = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 10), mp, HUESOS.length); this.palma = new T.Mesh(new T.IcosahedronGeometry(1, 3), mp); this.brazo = new T.Mesh(new T.CylinderGeometry(0.034, 0.06, 1, 14), mp);
    for (const m of [this.nudos, this.huesos, this.palma, this.brazo]) { m.frustumCulled = false; escena.add(m); }
    this.palma.matrixAutoUpdate = this.brazo.matrixAutoUpdate = false;
    this.sombra = new T.Mesh(new T.CircleGeometry(0.13, 18), new T.MeshBasicMaterial({ color: '#1a1020', transparent: true, opacity: 0.38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); escena.add(this.sombra);
    for (let k = 0; k < 21; k++) this.nudos.setColorAt(k, new T.Color('#b98a6e')); this.mc = mc; this.P = Array.from({ length: 21 }, () => new V()); this.libre = false;
    this.punto = new T.Mesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ color: '#ffffff', fog: false })); this.punto.visible = false; escena.add(this.punto);
  }
}

export class Jugador {
  constructor(escena, J) { this.J = J; this.manos = [new Mano(escena, 0), new Mano(escena, 1)]; this.v = new V(); this.hist = []; this.empujado = 0; this.salto = 1.25; this.quiere = new V(); this.tPiso = 9; }
  brincar(f = 5.2) { if (this.tPiso > 0.18 && !this.muro) return false; this.v.y = Math.max(this.v.y, f * this.salto / 1.25); if (this.muro && !this.piso) this.v.addScaledVector(this.muro, 3); this.tPiso = 9; this.empujado = 0.15; son('palma', 0.8); vibra(25); return true; }
  reiniciar() { this.J.cab.copy(INICIO); this.J.yaw = 0; this.v.set(0, 0, 0); this.hist = []; for (const h of this.manos) { h.toca = false; h.gracia = 0.3; } }

  // Mueve cabeza + torso respetando paredes. Devuelve lo que sí se movió.
  cuerpo(d) {
    const c = this.J.cab, ini = b.copy(c).clone(), pasos = Math.max(1, Math.ceil(d.length() / 0.12)); this.piso = false; this.muro = null;
    for (let i = 0; i < pasos; i++) {
      c.addScaledVector(d, 1 / pasos);
      for (let k = 0; k < 3; k++) {
        let libre = true;
        for (const [baja, r] of [[0.3, 0.26], [0, 0.19]]) {
          a.copy(c); a.y -= baja; const e = dist(a) - r; if (e >= 0) continue;
          normal(a, n); c.addScaledVector(n, -e + 0.0005); libre = false;
          const vn = this.v.dot(n), f = n.y > 0.6 && dist(a) < 1 ? this.ultimaForma(a) : null;
          if (f?.rebote && vn < -0.5) { this.v.addScaledVector(n, -vn + f.rebote); this.empujado = 0.5; son('rebote'); vibra(40); }
          else if (vn < 0) this.v.addScaledVector(n, -vn);
          if (n.y > 0.6) this.piso = true; else if (Math.abs(n.y) < 0.45) this.muro = n.clone();
        }
        if (libre) break;
      }
    }
    return c.clone().sub(ini);
  }
  ultimaForma(p) { let f = null; const h = barrer(a.clone().addScaledVector(n, 0.3), p.clone().addScaledVector(n, -0.4), 0.02); if (h) f = h.forma; return f; }

  mover(dt, yawQ, tactil) {
    const c = this.J.cab, H = this.manos, mov = new V(); let toques = 0; const antes = H.some(h => h.toca), nSuelta = new V();
    for (const h of H) {
      h.gracia -= dt; h.antes = h.toca; h.obj.copy(h.off).applyQuaternion(yawQ).add(c);
      if (h.toca) nSuelta.copy(h.n);
      if (!h.act || h.libre || h.gracia > 0 || this.J.enganchado) { h.toca = false; continue; }
      const g = barrer(h.toca ? h.ancla : h.pos, h.obj, RM), cerca = dist(h.obj) - RM;
      if (g || cerca < (h.toca ? 0.05 : 0.004)) {
        if (g) h.n.copy(g.n); else normal(h.obj, h.n);
        if (!h.toca) { h.ancla.copy(g ? g.p : h.obj); const vis = Math.min(1, h.vel.length() / 5 + 0.15); son('palma', vis); vibra(12 + vis * 18); }
        h.toca = true; mov.add(a.copy(h.ancla).sub(h.obj)); toques++;
      } else h.toca = false;
    }
    if (toques) {
      mov.divideScalar(toques); if (mov.length() > 0.55) mov.setLength(0.55);
      this.v.set(0, 0, 0); const real = this.cuerpo(mov);
      this.hist.push([dt, real]); while (this.hist.length > 7) this.hist.shift();
      if (this.v.lengthSq() > 9) for (const h of H) { h.toca = false; h.gracia = 0.25; } // cayó en trampolín
    } else {
      if (antes && this.hist.length) {
        let t = 0; a.set(0, 0, 0); for (const [d, m] of this.hist) { t += d; a.add(m); } a.divideScalar(Math.max(t, 0.016));
        const s = a.length(); if (s > 0.6) { this.v.copy(a).setLength(Math.min(s * this.salto, 11)); if (tactil) this.v.addScaledVector(nSuelta, Math.min(s * 0.55, 4.2)); } this.hist = [];
      }
      // Caminar (joystick, braceo o pasos reales): acelera hacia la velocidad pedida; contra una pared, trepa
      const w = this.quiere, quiere = w.lengthSq() > 0.02;
      if (quiere) { const k = Math.min(1, dt * (this.piso ? 11 : 3.5)); this.v.x += (w.x - this.v.x) * k; this.v.z += (w.z - this.v.z) * k; }
      this.v.y -= 9.8 * dt; if (quiere && this.muro && w.dot(this.muro) < -0.45 * w.length()) this.v.y = Math.max(this.v.y, 2.7); if (this.v.length() > 24) this.v.setLength(24);
      this.cuerpo(a.copy(this.v).multiplyScalar(dt).clone());
      this.tPiso = this.piso ? 0 : this.tPiso + dt; this.empujado -= dt; if (!quiere && this.piso && this.empujado <= 0) { const k = Math.exp(-(this.J.modo === 'tactil' ? 12 : 5) * dt); this.v.x *= k; this.v.z *= k; }
    }
    // Portales
    a.copy(c); a.y -= 0.22; const P = this.J.portales, vAntes = this.v.clone(); if (toques) vAntes.copy(mov).divideScalar(Math.max(dt, 0.008)).clampLength(0, 8);
    const s = P.cruzar(a, vAntes, 0.27, 0.42);
    if (s) {
      const f = new V(0, 0, -1).applyQuaternion(this.J.qCab), f2 = f.clone().applyQuaternion(s.q); f.y = 0; f2.y = 0; if (f2.length() < 0.35) f2.copy(s.s.n).setY(0);
      if (f2.lengthSq() > 0.01) this.J.yaw += Math.atan2(-f2.x, -f2.z) - Math.atan2(-f.x, -f.z);
      if (s.s.n.y < -0.5) a.y -= 0.35; c.copy(a); c.y += 0.22; this.v.copy(vAntes); this.hist = []; this.empujado = 0.5; for (const h of H) { h.toca = false; h.gracia = 0.18; }
      son('cruzar'); vibra(60);
    }
    // Dónde se ve cada mano
    q.setFromAxisAngle(Y, this.J.yaw);
    for (const h of H) {
      h.obj.copy(h.off).applyQuaternion(q).add(c);
      if (h.toca) { h.pos.copy(h.ancla); if (h.pos.distanceTo(h.obj) > 0.85) { h.toca = false; h.gracia = 0.12; h.pos.copy(h.obj); } }
      else { if (h.act && !h.libre && h.gracia <= 0) { const g = barrer(h.pos, h.obj, RM); h.pos.copy(g ? g.p : h.obj); } else h.pos.copy(h.obj); const e = dist(h.pos) - RM; if (e < 0) { normal(h.pos, n); h.pos.addScaledVector(n, -e + 0.001); } }
    }
  }

  colorear(puntos) { this.puntos = puntos; const c = new T.Color(); for (const h of this.manos) { for (let k = 0; k < 21; k++) h.nudos.setColorAt(k, c.set(puntos ? COLORES[dedoDe(k)] : '#8f6650')); h.nudos.instanceColor.needsUpdate = true; } }
  dibujar(dt, qMano, traes) {
    const esc = 1.3, o = new T.Object3D(), gordo = this.puntos ? 1.02 : 1, flaco = this.puntos ? 0.74 : 1;
    for (const h of this.manos) {
      const Q = qMano(h), sinCam = !h.rastro, meta = h.tiene ? (h.tiene.arma && h.tiene.tipo !== 'bomba' ? AGARRE : PUNO) : ABIERTA;
      h.mp.color.set(traes ? '#e8551f' : '#4a3b52'); h.mp.emissive.set(traes ? '#6a1c00' : '#000');
      const P = [];
      for (let k = 0; k < 21; k++) {
        const d = h.dedos[k]; if (sinCam) d.lerp(a.copy(meta[k]).setX(meta[k].x * h.lado), Math.min(1, dt * 16)); else d.lerp(h.rastro.dedos[k], Math.min(1, dt * 32));
        const p = h.P[k].copy(d).multiplyScalar(esc).applyQuaternion(Q).add(h.pos); P.push(p);
        o.position.copy(p); o.quaternion.identity(); o.scale.setScalar([4, 8, 12, 16, 20].includes(k) ? 0.0165 * gordo : 0.0175 * gordo); o.updateMatrix(); h.nudos.setMatrixAt(k, o.matrix);
      }
      const hueso = (i, j, r) => { a.copy(P[j]).sub(P[i]); const L = a.length() || 0.001; o.position.copy(P[i]).addScaledVector(a, 0.5); o.quaternion.setFromUnitVectors(Y, a.divideScalar(L)); o.scale.set(r, L, r); o.updateMatrix(); return o.matrix; };
      HUESOS.forEach(([i, j], k) => h.huesos.setMatrixAt(k, hueso(i, j, (i === 0 ? 0.021 : 0.0165) * flaco)));
      h.nudos.instanceMatrix.needsUpdate = h.huesos.instanceMatrix.needsUpdate = true;
      const centro = P[0].clone().add(P[5]).add(P[17]).divideScalar(3), y = b.copy(P[9]).sub(P[0]).normalize().clone(), x = P[5].clone().sub(P[17]).normalize(), z = new V().crossVectors(x, y).normalize(); x.crossVectors(y, z);
      h.palma.matrix.makeBasis(x.multiplyScalar(0.052), y.multiplyScalar(0.066), z.multiplyScalar(0.026)).setPosition(centro); h.palma.matrixWorldNeedsUpdate = true;
      const hom = new V(h.lado * 0.2, -0.24, 0.02).applyAxisAngle(Y, this.J.yaw + this.J.mirada).add(this.J.cab); a.copy(P[0]).sub(hom); const L = a.length() || 0.01; o.position.copy(hom).addScaledVector(a, 0.5); o.quaternion.setFromUnitVectors(Y, a.divideScalar(L)); o.scale.set(1, L, 1); o.updateMatrix(); h.brazo.matrix.copy(o.matrix); h.brazo.matrixWorldNeedsUpdate = true;
      const g = rayo(h.pos, new V(0, -1, 0), 4); h.sombra.visible = !!g; if (g) { h.sombra.position.copy(g.p).addScaledVector(g.n, 0.012); h.sombra.quaternion.setFromUnitVectors(new V(0, 0, 1), g.n); h.sombra.scale.setScalar(1 + g.t * 0.35); h.sombra.material.opacity = 0.42 / (1 + g.t); }
    }
  }
}
