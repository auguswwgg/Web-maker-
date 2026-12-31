// Juegos de "Video a experiencia" que dependen de la acción: pelea, haz lo mismo, banda, cocina, tiro, bateo, portero y escalada.
import * as T from 'three';
import { formas, Forma, fundir, M, azar } from './mundo.js';
import { rico, RELOJ } from './brillo.js';
import { Gorila } from './experiencia.js';
import { cuerpoEn } from './gente.js';
import { son, nota, vibra } from './audio.js';
const V = T.Vector3, a = new V(), b = new V(), c = new V(), Y = new V(0, 1, 0), P2 = Math.PI / 2, lam = (o = {}) => rico(new T.MeshLambertMaterial({ vertexColors: true }), { grano: 0.2, ...o }), bola = r => new T.IcosahedronGeometry(r, 4), cil = (r, h, r2 = r) => new T.CylinderGeometry(r2, r, h, 18);

export const juegos = {
  // ---------- Comunes ----------
  mundoDe(p, out) { const J = this.J; out.copy(p).applyAxisAngle(Y, J.modo === 'tactil' ? J.yaw : 0).add(J.cab); return out; },
  manoA(i, w, s = 0.25) { const J = this.J; (this.dest ||= [])[i] = w.clone().sub(J.cab).applyAxisAngle(Y, -J.yaw).clampLength(0, 0.85); this.manoT[i] = s; }, // táctil: la mano va a donde tocas
  manosLibres(dt, L) { this.manoT[0] -= dt; this.manoT[1] -= dt; if (this.J.modo === 'tactil') this.idea = [0, 1].map(i => this.manoT[i] > 0 && this.dest?.[i] || this.reposo?.(i, L) || new V(i ? 0.26 : -0.26, -0.3, -0.45)); },
  cerca(l, x, y, cam, W, H, m = Math.max(58, H * 0.16)) { let r; for (const e of l) { a.copy(e.p).project(cam); const d = Math.hypot((a.x + 1) / 2 * W - x, (1 - a.y) / 2 * H - y); if (a.z < 1 && d < m) { m = d; r = e; } } return r; },
  quitaReto() { this.toqueLibre = this.reposo = this.acierto = this.fallo = null; this.rival = this.arma = this.dia = this.bate = null; this.vidas = null; for (const o of this.sueltos || []) this.escena.remove(o); this.sueltos = null; },
  malla(l, m = lam()) { const o = new T.Mesh(fundir(l), m); this.g.add(o); return o; },

  // ---------- Pelea ----------
  pon_pelea(n) {
    const J = this.J, D = this.datos, C = D.color, l = [[new T.BoxGeometry(6.4, 0.24, 6.4), '#e9e2d2', M(0, 0.12, 3.6)], [new T.BoxGeometry(6.7, 0.2, 6.7), n(C.uno, 0.8, 0.35), M(0, 0.1, 3.6)]]; for (const x of [-3, 3]) for (const z of [0.6, 6.6]) l.push([cil(0.09, 1.5), n(C.dos, 0.9, 0.45), M(x, 0.95, z)]);
    for (const y of [0.75, 1.1, 1.45]) { const c = y === 1.1 ? '#ffffff' : '#e5383b'; for (const s of [-3, 3]) l.push([cil(0.028, 6), c, M(s, y, 3.6, P2)], [cil(0.028, 6), c, M(0, y, 3.6 + s, 0, 0, P2)]); } this.malla(l); formas.push(new Forma('caja', new V(0, 0.12, 3.6), null, 3.3, 0.12, 3.3)); J.cab.set(0, 0.9, 4.7);
    const otro = this.otros()[0] || null; this.rival = new Gorila(this.g, 0, 0.24, 3.05, 0.86, C.dos); this.rival.quien = otro; this.rival.L = []; this.rival.casa.z = 3.05; this.rp = new V(0, 0.24, 3.05); this.rot = 0; this.hit = 0; this.ko = 0; this.vidas = [100, 100]; this.ronda = 1; this.L = [];
    // Tú pegas cuando pega quien elegiste y te cubres cuando pega el otro. Si el video trae pocos golpes, se completan.
    const yo = D.gente[D.yo], ev = [...(yo?.golpes || []).map(q => ({ t: q.t, pie: q.pie })), ...(otro?.golpes || []).map(q => ({ t: q.t, cubre: true }))].sort((p, q) => p.t - q.t), l2 = []; for (const e of ev) if (e.t > 0.45 && (!l2.length || e.t - l2.at(-1).t > 0.45)) l2.push(e);
    this.delVideo = l2.length; const extra = [], cubre = (D.gente.length < 2 ? D.rol === 'recibe' : (otro?.golpes.length || 0) > (yo?.golpes.length || 0)) ? k => k % 3 !== 2 : k => k % 3 === 2; let u = 0, k = 0; for (const q of [...l2.map(e => e.t), D.dur]) { for (let t = u + (u ? 0.85 : 0.9); t < q - 0.7; t += 0.85) extra.push({ t, cubre: cubre(k++), rel: true }); u = q; }
    this.ev = [...l2, ...extra].sort((p, q) => p.t - q.t); this.corto = this.ev.length < 2; if (!this.ev.length) this.ev.push({ t: D.dur * 0.6 }); // videos muy cortos: un golpe por vuelta
    let m = 0; for (const e of this.ev) { e.i = m++ % 2; e.p = e.cubre ? new V(e.i ? 0.12 : -0.12, 0.03, -0.46) : e.pie ? new V(e.i ? 0.12 : -0.12, -0.27, -0.55) : new V((e.i ? 1 : -1) * azar(0.04, 0.17), azar(-0.14, 0.03), -0.56); } this.haceAros();
    this.reposo = i => new V(i ? 0.17 : -0.17, -0.17, -0.42);
    this.acierto = (e, q) => { e.hecho = true; this.total++; if (this.ko > 0) return; if (e.cubre) { this.bueno(e.w, 15, '#ff2d3d'); son('palma', 1); this.J.aviso('¡Cubierto!', 0.6); } else { this.bueno(e.w, q < 0.16 ? 20 : 10, e.i ? '#ff8a1f' : '#2aa7ff'); this.pegale(q < 0.16 ? 9 : 6); } this.barras(); };
    this.fallo = e => { if (e.cubre && this.ko <= 0) { this.vidas[0] -= 9; son('golpe'); vibra(140); this.luz = 1; this.J.aviso('¡Te pegó! Cubre los rojos', 0.9); if (this.vidas[0] <= 0) { this.vidas = [100, 100]; this.puntos = Math.floor(this.puntos / 2); this.J.aviso('Te tumbó. ¡Levántate, va de nuevo!', 2.6); } } this.barras(); };
    this.toqueLibre = (x, y, cam, W, H) => { const r = this.rival, p = new V().copy(r.o.position); p.y += 0.95; if (!this.cerca([{ p }], x, y, cam, W, H, H * 0.3)) return false; this.manoI = 1 - (this.manoI || 0); this.manoA(this.manoI, b.copy(p).sub(J.cab).setLength(0.75).add(J.cab)); this.libre(p, 2); return true; };
    this.barras();
  },
  libre(p, k) { if (this.ko > 0 || (this.tl || 0) > RELOJ.value) return; this.tl = RELOJ.value + 0.3; this.J.cosas.chispas(p, '#fff3dc', 6, 2, 0.03); this.pegale(k); this.barras(); },
  pegale(k) { this.vidas[1] -= k; this.hit = 1; this.hitS = Math.random() < 0.5 ? -1 : 1; son('golpe'); if (this.vidas[1] <= 0) { this.vidas[1] = 0; this.ko = 3; this.puntos += 100; son('banana'); vibra(200); this.J.aviso(`¡Nocaut! Ganaste la ronda ${this.ronda++}`, 2.8); this.J.monos.l.forEach(m => { m.fiesta = 3; }); } },
  barras() {
    const x = this.mx, [t, r] = this.vidas; x.clearRect(0, 0, 1024, 150); x.fillStyle = 'rgba(24,14,30,.82)'; x.beginPath(); x.roundRect(4, 4, 1016, 142, 40); x.fill(); x.font = '44px "Lilita One", Nunito, sans-serif'; x.textBaseline = 'middle'; x.fillStyle = '#fff3dc'; x.textAlign = 'left'; x.fillText('Tú', 40, 44); x.textAlign = 'right'; x.fillText('Rival', 984, 44); x.textAlign = 'center'; x.fillText(`${this.puntos}`, 512, 78);
    for (const [v, x0, c] of [[t, 40, '#5bf07a'], [r, 584, '#ff5d5d']]) { x.fillStyle = '#ffffff30'; x.beginPath(); x.roundRect(x0, 80, 400, 40, 20); x.fill(); if (v > 3) { x.fillStyle = c; const w = Math.max(40, v * 4); x.beginPath(); x.roundRect(x0 === 40 ? x0 : x0 + 400 - w, 80, w, 40, 20); x.fill(); } } this.mt.needsUpdate = true;
  },
  tick_pelea(dt, t) {
    const J = this.J, D = this.datos, r = this.rival, L = (r.quien ? cuerpoEn(r.quien, t, D.dur, r.L) : this.cuerpo(t, r.L)) || (this.quieto ||= guardia());
    // se planta frente a ti; si en el video está de lado, lo giro para que su pecho y sus golpes te apunten
    a.copy(J.cab).sub(this.rp).setY(0); const d = a.length(), an = Math.atan2(a.x, a.z); a.normalize(); this.rp.addScaledVector(a, (d - 1.55) * Math.min(1, dt * 3)); this.rp.x = T.MathUtils.clamp(this.rp.x, -2.6, 2.6); this.rp.z = T.MathUtils.clamp(this.rp.z, 1, 6.2);
    const h = c.copy(L[11]).sub(L[12]), up = b.copy(L[11]).add(L[12]).sub(L[23]).sub(L[24]), fx = h.y * up.z - h.z * up.y, fz = h.x * up.y - h.y * up.x, meta = an - (Math.hypot(fx, fz) > 0.01 ? Math.atan2(fx, fz) : 0); this.rot += Math.atan2(Math.sin(meta - this.rot), Math.cos(meta - this.rot)) * Math.min(1, dt * 7);
    let pega = 0; if (this.ko <= 0) for (const e of this.ev) if (e.cubre) { const q = (t - e.t + 0.32) / 0.6; if (q > 0 && q < 1) { pega = q; r.pegaI = e.i; } } r.pega = pega; r.o.rotation.set(0, this.rot, 0); r.pose(L, dt); this.hit = Math.max(0, this.hit - dt * 3.4); const k = this.hit * this.hit, o = r.o;
    o.position.set(this.rp.x - a.x * k * 0.35, 0.24, this.rp.z - a.z * k * 0.35); if (this.ko > 0) { this.ko -= dt; const c = Math.min(1, (3 - this.ko) * 3, this.ko * 2.5); o.rotation.order = 'YXZ'; o.rotation.set(-c * 1.45, this.rot * (1 - c) + an * c, 0); o.position.y = 0.24 + c * 0.2; if (this.ko <= 0) { this.vidas = [100, 100]; this.barras(); this.J.aviso(`Ronda ${this.ronda}`, 1.4); } } else { o.rotation.order = 'YXZ'; o.rotation.set(-k * 0.35, this.rot, k * 0.2 * (this.hitS || 1)); }
    if (this.corto) { const e = this.ev[0], q = this.vuelta % 3 === 2; if (e.v !== this.vuelta && !!e.cubre !== q) { e.cubre = q; e.p = q ? new V(0.1, 0.03, -0.46) : new V(0.1, -0.05, -0.56); } }
    // golpe libre con las manos de la cámara
    if (J.modo !== 'tactil' && this.ko <= 0) for (const h of J.jug.manos) if (h.act && h.vel.length() > 1.5) { b.copy(o.position); b.y += 0.95; if (h.vel.dot(a.copy(b).sub(h.pos)) > 0 && h.pos.distanceTo(b) < 0.95) this.libre(b, 2); }
    if (this.ko > 0) { for (const A of this.aros) A.g.visible = false; this.viendo = []; for (const e of this.ev) if (e.t < t + 0.4) { e.v = this.vuelta; e.hecho = true; } this.manosLibres(dt); return; } this.ritmica(dt, t, null); this.manosLibres(dt);
  },

  // ---------- Haz lo mismo ----------
  pon_imita() {
    const J = this.J, D = this.datos, C = D.color; this.coro([[0, 0, 1.4, 1.15, C.uno], [-2, 0, 0.6, 0.9, C.dos], [2, 0, 0.6, 0.9, C.dos]].slice(0, 1 + Math.min(2, this.otros().length))); J.cab.z = 5.2; this.ev = []; this.pasosDe(); this.haceAros(); this.marca('Haz lo mismo');
  },
  pasosDe() {
    const D = this.datos, P = D.pasos, N = P.length;
    // momentos en que cada mano termina un movimiento claro
    for (const i of [0, 1]) { const w = i ? 15 : 16; let ini = 0, u = -9; for (let k = 1; k < N - 1; k++) { const v0 = P[k].J[w].distanceTo(P[k - 1].J[w]), v1 = P[k + 1].J[w].distanceTo(P[k].J[w]), rec = P[k].J[w].distanceTo(P[ini].J[w]); if (rec > 0.17 && v1 <= v0 && P[k].t > 0.6 && P[k].t - u > 0.6) { this.ev.push({ t: P[k].t, i, p: this.blanco(P[k].J, i, k) }); u = P[k].t; ini = k; } } }
    if (this.ev.length < D.dur / 2.5) { const s = 0.95; let k = 0; for (let t = 0.8; t < D.dur - 0.1; t += s, k++) if (!this.ev.some(e => Math.abs(e.t - t) < 0.55)) { const L = this.cuerpo(t, []); this.ev.push({ t, i: k % 2, p: this.blanco(L, k % 2, k) }); } } this.ev.sort((p, q) => p.t - q.t);
  },
  tick_imita(dt, t) { const L = this.cuerpo(t, this.L ||= []); this.baila(L, dt, t); this.ritmica(dt, t, L); },

  // ---------- Banda ----------
  pon_musica() {
    const J = this.J, D = this.datos, C = D.color, id = D.accion, q = ['guitarra', 'piano'].includes(id) ? id : 'tambor'; this.voz = q; J.cab.set(0, 0.6, 5.4); this.coro([[0, 0, 1, 1.1, C.uno], [-2.2, 0, 0.3, 0.9, C.dos], [2.2, 0, 0.3, 0.9, C.dos]]);
    const es = q === 'tambor' ? [150, 200, 260, 330, 430] : [262, 294, 330, 392, 440]; this.pads = es.map((f, i) => { const an = (i - 2) * 0.42, o = new T.Group(), col = new T.Color().setHSL((0.56 + i * 0.13) % 1, 0.85, 0.55), mt = new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.15, roughness: 0.4 }); if (q === 'tambor') o.add(new T.Mesh(fundir([[cil(0.13, 0.12), '#8a4b2a', M(0, -0.07, 0)], [cil(0.137, 0.025), '#ffd23f', M(0, -0.015, 0)]]), lam()), new T.Mesh(cil(0.125, 0.02), mt)); else o.add(new T.Mesh(new T.BoxGeometry(0.17, 0.045, 0.24), mt)); this.g.add(o); return { o, mt, f, i, p: o.position, an, luz: 0, cd: 0, z: [0, 0] }; });
    const m = D.T * Math.ceil(0.5 / D.T - 0.05), pat = [0, 2, 1, 3, 2, 4, 3, 1]; this.toc = []; let k = 0; for (let t = D.fase % m + (D.dur > 3 ? m * Math.ceil(0.9 / m) : 0); t < D.dur - 0.1; t += m, k++) this.toc.push({ t, i: pat[k % 8] });
    this.toqueLibre = (x, y, cam, W, H) => { const p = this.cerca(this.pads, x, y, cam, W, H); if (!p) return false; this.manoA(p.i > 2 ? 1 : p.i < 2 ? 0 : (this.manoI = 1 - (this.manoI || 0)), p.p); this.suena(p); return true; }; this.marca('Banda');
  },
  suena(p) { nota(p.f, this.voz); p.luz = 1; p.cd = 0.13; vibra(15); const e = this.toc.find(e => e.i === p.i && !(e.v === this.vuelta && e.hecho) && Math.abs(e.t - this.t) < 0.3); if (e) { e.v = this.vuelta; e.hecho = true; this.total++; this.puntos += 10 * (1 + Math.min(4, this.racha / 5 | 0)); this.racha++; this.bien++; this.J.cosas.chispas(p.p, '#ffd23f', 9, 2, 0.02); this.refresca(); } },
  tick_musica(dt, t) {
    const J = this.J, f = 1 - ((t - this.datos.fase + this.datos.T * 8) % this.datos.T) / this.datos.T; this.up.golpe.value = f * f; this.baila(this.cuerpo(t, this.L ||= []), dt, t);
    for (const p of this.pads) { const y = J.modo === 'tactil' ? J.yaw : 0, an = p.an; p.p.set(Math.sin(an) * 0.68, -0.24, -Math.cos(an) * 0.66).applyAxisAngle(Y, y).add(J.cab); p.o.rotation.set(0.35, y - an, 0, 'YXZ'); p.luz = Math.max(0, p.luz - dt * 4); p.cd -= dt; let av = 0; for (const e of this.toc) { if (e.v !== this.vuelta) { e.v = this.vuelta; e.hecho = false; } if (e.i !== p.i || e.hecho) continue; const q = e.t - t; if (q < -0.3) { e.hecho = true; this.total++; this.racha = 0; } else if (q < 0.6) av = Math.max(av, 1 - Math.abs(q) / 0.6); } p.mt.emissiveIntensity = 0.12 + av * 1.5 + p.luz * 1.6; p.o.scale.setScalar(1 + av * 0.16 - p.luz * 0.08);
      if (J.modo !== 'tactil') J.jug.manos.forEach((h, i) => { if (!h.act) return; const d = Math.min(h.pos.distanceTo(p.p), h.P[8].distanceTo(p.p) + 0.02, h.P[12].distanceTo(p.p) + 0.02), z = d < 0.15; if (z && !p.z[i] && p.cd <= 0) this.suena(p); p.z[i] = z; }); } this.manosLibres(dt);
  },

  // ---------- Cocina ----------
  pon_cocina() {
    const J = this.J; J.cab.set(0, 0.75, 5.2); this.malla([[new T.BoxGeometry(3.4, 0.1, 1), '#c98d4a', M(0, 0.24, 3.4)], [new T.BoxGeometry(3.2, 0.2, 0.8), '#f3eee2', M(0, 0.1, 3.4)], [new T.BoxGeometry(1, 0.04, 0.6), '#8a5530', M(0, 0.31, 3.45)], [cil(0.2, 0.17, 0.23), '#4a4f63', M(-1.15, 0.37, 3.4)], [cil(0.26, 0.04, 0.26), '#e5383b', M(1.15, 0.31, 3.4)]]);
    const G = [[[bola(0.13), '#e5383b'], [cil(0.03, 0.05), '#3a9d3f', M(0, 0.13, 0)]], [[new T.ConeGeometry(0.075, 0.36, 16), '#ff8a1f', M(0, 0, 0, Math.PI)], [new T.ConeGeometry(0.05, 0.13, 8), '#3a9d3f', M(0, 0.23, 0)]], [[bola(0.13), '#8e4ec6', M(0, 0, 0, 0, 0, 0, 0.8, 1.35, 0.8)], [cil(0.04, 0.05), '#3a9d3f', M(0, 0.18, 0)]], [[bola(0.12), '#ffe08a'], [cil(0.02, 0.06), '#8a5530', M(0, 0.12, 0)]], [[bola(0.12), '#5fc24a', M(0, 0, 0, 0, 0, 0, 0.75, 1.5, 0.75)]], [[bola(0.15), '#2f8f3e'], [bola(0.13), '#ff5d5d', M(0, 0, 0.03)]]].map(l => fundir(l)), col = ['#e5383b', '#ff8a1f', '#8e4ec6', '#ffe08a', '#5fc24a', '#ff5d5d'], m = lam({ grano: 0.12 }); m.side = T.DoubleSide;
    this.ing = Array.from({ length: 7 }, () => { const o = new T.Group(), h = [0, 1].map(() => new T.Mesh(G[0], m)); o.add(...h); o.visible = false; this.g.add(o); return { o, h, p: o.position, v: new V(), w: new V(), vivo: false, cor: 0 }; }); this.G = G; this.colI = col; this.sig = 0.6;
    this.toqueLibre = (x, y, cam, W, H) => { const e = this.cerca(this.ing.filter(e => e.vivo && !e.cor), x, y, cam, W, H, Math.max(70, H * 0.2)); if (!e) return false; this.manoI = 1 - (this.manoI || 0); this.manoA(this.manoI, e.p); this.corta(e); return true; }; this.marca('Cortados: 0');
  },
  corta(e) { e.cor = 0.01; this.bueno(e.p.clone(), 10, this.colI[e.k]); son('palma', 1); this.marca(`Cortados: ${this.bien}`, this.racha > 2 ? `   Racha ${this.racha}` : ''); },
  tick_cocina(dt) {
    const J = this.J; this.sig -= dt; if (this.sig <= 0) { const n = Math.random() < 0.3 ? 2 : 1; this.sig = Math.max(0.75, 1.35 - this.bien * 0.012); for (let i = 0; i < n; i++) { const e = this.ing.find(e => !e.vivo); if (!e) break; e.vivo = true; e.cor = 0; e.k = Math.random() * 6 | 0; for (const h of e.h) { h.geometry = this.G[e.k]; h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); h.scale.set(1, 1, 1); } e.h[1].visible = false; const x = azar(-0.45, 0.45), T1 = 0.62; e.p.set(azar(-0.8, 0.8), 0.35, 3.5); const ty = J.cab.y + azar(-0.05, 0.12), tz = J.cab.z - 0.58; e.v.set((J.cab.x + x - e.p.x) / T1, (ty - e.p.y) / T1 + 3 * T1, (tz - e.p.z) / T1); e.w.set(azar(-4, 4), azar(-4, 4), azar(-4, 4)); e.o.visible = true; son('soltar'); } }
    for (const e of this.ing) { if (!e.vivo) continue; e.v.y -= 6 * dt; if (e.p.z > J.cab.z - 0.6) e.v.z *= Math.exp(-9 * dt); e.p.addScaledVector(e.v, dt); if (!e.cor) { e.o.rotation.x += e.w.x * dt; e.o.rotation.y += e.w.y * dt; if (J.modo !== 'tactil' && J.jug.manos.some(h => h.act && h.vel.length() > 0.7 && [0, 8, 12].some(k => h.P[k].distanceTo(e.p) < 0.2))) this.corta(e); } else { e.cor += dt; e.h[1].visible = true; e.h.forEach((h, i) => { h.scale.x = 0.5; h.position.x = (i ? 1 : -1) * (0.05 + e.cor * 0.9); h.rotation.z = (i ? -1 : 1) * e.cor * 5; }); } if (e.p.y < 0.05) { e.vivo = e.o.visible = false; if (!e.cor) { this.racha = 0; this.marca(`Cortados: ${this.bien}`); } } } this.manosLibres(dt);
  },

  // ---------- Tiro al blanco ----------
  pon_tiro() {
    const J = this.J; J.cab.set(0, 0.6, 5); const g = fundir([[cil(0.46, 0.07), '#ffffff', M(0, 0, 0, P2)], [cil(0.36, 0.08), '#e5383b', M(0, 0, 0, P2)], [cil(0.25, 0.09), '#ffffff', M(0, 0, 0, P2)], [cil(0.13, 0.1), '#e5383b', M(0, 0, 0, P2)], [cil(0.03, 1.4), '#8a5530', M(0, -1.1, -0.02)]]), m = lam({ grano: 0.08 });
    this.dia = Array.from({ length: 7 }, (_, i) => { const o = new T.Mesh(g, m); this.g.add(o); return { o, p: o.position, x: (i - 3) * 1.5, y: 1.35 + (i % 3) * 0.55, z: -0.5 - (i * 5 % 4) * 1.4, vel: i % 2 ? 0.7 : -0.5, cae: 0 }; }); const e = this.arma = J.cosas.arma('blaster', 0); e.exhibe = e.lugar = undefined; e.duerme = true; e.p.set(0.35, 0.8, 4.3); J.cosas.balas.length && 0; if (J.modo === 'tactil') J.tomar(J.jug.manos[1], e); this.marca('Dianas: 0');
  },
  tick_tiro(dt) {
    const J = this.J, e = this.arma; if (e.mano) e.suelta = 0; else if (!e.vuela) { e.suelta = (e.suelta || 0) + dt; if (e.suelta > 0.9) { e.duerme = true; e.v.set(0, 0, 0); b.set(0.3, -0.2, -0.6).applyAxisAngle(Y, J.yaw).add(J.cab); e.p.lerp(b, Math.min(1, dt * 6)); e.o.rotation.set(0.1, RELOJ.value * 0.7, 0); } }
    for (const d of this.dia) { if (d.cae > 0) { d.cae -= dt; d.o.rotation.x = Math.max(-P2, -(1.6 - d.cae) * 7); if (d.cae <= 0) { d.o.rotation.x = 0; d.x = azar(-4.5, 4.5); d.z = azar(-6, 0); d.y = azar(1.2, 2.6); } } d.p.set(d.x + Math.sin(RELOJ.value * d.vel + d.z) * 0.9, d.y, d.z); if (d.cae > 0) continue; for (const q of J.cosas.balas) { a.copy(q.v).multiplyScalar(dt * 1.5); b.copy(q.p).sub(a); const L = a.length(), k = T.MathUtils.clamp(b.negate().add(d.p).dot(a) / (L * L || 1), 0, 1), z = b.copy(q.p).sub(a).addScaledVector(a, k).distanceTo(d.p); if (z < 0.52) { d.cae = 1.6; const c = z < 0.2; this.bueno(d.p, c ? 30 : 10); if (c) J.aviso('¡En el centro!', 0.8); this.marca(`Dianas: ${this.bien}`, `   ${this.puntos} puntos`); break; } } }
  },

  // ---------- Bateo y portero ----------
  pon_bateo() { this.lanza('bateo'); }, pon_portero() { this.lanza('portero'); },
  lanza(que) {
    const J = this.J, C = this.datos.color, por = que === 'portero'; J.cab.set(0, 0.9, 5.4); this.coro([[0, 0, por ? -1.2 : -1.6, 1.15, C.uno]]); if (!this.gorilas.length) { this.gorilas = [new Gorila(this.g, 0, 0, -1.4, 1.15, C.uno)]; this.gorilas[0].pose(guardia(), 1); } const g = por ? fundir([[bola(0.17), '#ffffff'], ...[[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].map(q => [bola(0.055), '#23202b', M(q[0] * 0.13, q[1] * 0.13, q[2] * 0.13)])]) : fundir([[bola(0.085), this.datos.accion === 'tenis' ? '#d8ff3e' : '#ffffff'], [new T.TorusGeometry(0.083, 0.007, 6, 24), '#e5383b', M(0, 0, 0, 0.5)]]);
    this.bolas = Array.from({ length: 4 }, () => { const o = new T.Mesh(g, lam({ grano: 0.05 })); o.visible = false; this.g.add(o); return { o, p: o.position, v: new V(), est: 0 }; }); this.sig = 1.4;
    if (por) { this.malla([[cil(0.07, 2.4), '#ffffff', M(-2.4, 1.2, 6.8)], [cil(0.07, 2.4), '#ffffff', M(2.4, 1.2, 6.8)], [cil(0.07, 4.8), '#ffffff', M(0, 2.4, 6.8, 0, 0, P2)]]); } else { this.bate = new T.Mesh(fundir([[cil(0.02, 0.3, 0.022), '#33302b', M(0, 0.1, 0)], [cil(0.025, 0.55, 0.05), '#c98d4a', M(0, 0.5, 0)], [bola(0.05), '#c98d4a', M(0, 0.77, 0)]]), lam()); this.escena.add(this.bate); this.sueltos = [this.bate]; }
    this.toqueLibre = (x, y, cam, W, H) => { const q = this.cerca(this.bolas.filter(e => e.est === 1 && e.t < 0.45), x, y, cam, W, H, H * 0.34); this.manoI = por ? (x > W / 2 ? 1 : 0) : 1; if (q) { this.manoA(this.manoI, q.meta, 0.3); this.bate && (this.swing = 1); this.dale(q); return true; } if (!por) { this.swing = 1; return x > W * 0.4; } return false; }; this.marca(por ? 'Paradas: 0' : 'Batazos: 0');
  },
  dale(e) { const J = this.J, por = this.tipo === 'portero'; e.est = 2; e.t = 2.2; const h = J.jug.manos[this.manoI ?? 1], f = J.modo === 'tactil' ? azar(0.5, 1) : Math.min(1, h.vel.length() / 3.5); if (por) { e.v.set(azar(-3, 3), azar(2, 4), -5); this.bueno(e.p.clone(), 10); son('palma', 1); J.aviso('¡Atajada!', 0.7); this.marca(`Paradas: ${this.bien}`, `   ${this.puntos} puntos`); } else { e.v.set(azar(-4, 4), 5 + f * 5, -10 - f * 12); this.bueno(e.p.clone(), 10 + Math.round(f * 20)); son('escopeta'); J.aviso(f > 0.75 ? '¡Jonrón!' : '¡Buen golpe!', 0.9); this.marca(`Batazos: ${this.bien}`, `   ${this.puntos} puntos`); } },
  tick_lanza(dt, t) {
    const J = this.J, por = this.tipo === 'portero'; const L = this.datos.pasos.length ? this.cuerpo(t, this.L ||= []) : null, g = this.gorilas[0]; this.sig -= dt; g.pega = this.sig < 0.3 && !por ? (0.3 - this.sig) / 0.3 * 0.6 : 0; g.pose(L || (this.quieto ||= guardia()), dt);
    if (this.sig <= 0) { const e = this.bolas.find(e => !e.est); this.sig = Math.max(1.25, 2.2 - this.bien * 0.03); if (e) { const D = Math.max(0.85, 1.25 - this.bien * 0.012); e.est = 1; e.t = D; e.o.visible = true; e.p.copy(g.o.position); e.p.y += por ? 0.2 : 1.1; e.p.z += 0.5; e.meta = this.mundoDe(por ? new V(azar(-0.5, 0.5), azar(-0.3, 0.12), -0.5) : new V(azar(0.02, 0.32), azar(-0.22, -0.02), -0.62), new V()); e.v.copy(e.meta).sub(e.p).divideScalar(D); e.v.y += 4 * D / 2; son(por ? 'golpe' : 'soltar'); } }
    for (const e of this.bolas) { if (!e.est) continue; e.t -= dt; e.v.y -= (e.est === 1 ? 4 : 9) * dt; e.p.addScaledVector(e.v, dt); e.o.rotation.x += dt * 9; if (e.est === 1 && e.t < 0.22 && J.modo !== 'tactil') { J.jug.manos.forEach(h => { if (e.est !== 1 || !h.act) return; let d = Math.min(h.pos.distanceTo(e.p), h.P[12].distanceTo(e.p)); if (!por && h.i && this.bate) for (const k of [0.3, 0.55, 0.75]) d = Math.min(d, a.set(0, k, 0).applyQuaternion(this.bate.quaternion).add(this.bate.position).distanceTo(e.p)); if (d < (por ? 0.3 : 0.2) && (por || h.vel.length() > 0.5)) { this.manoI = h.i; this.dale(e); } }); } if (e.est === 1 && e.t < -0.3) { e.est = 2; e.t = 0.5; this.racha = 0; son('mal'); J.aviso(por ? '¡Gol! Pon la mano donde va el balón' : 'Se te fue. Pégale cuando llegue', 0.9); } if (e.est === 2 && e.t <= 0) { e.est = 0; e.o.visible = false; } }
    if (this.bate) { const h = J.jug.manos[1]; this.bate.visible = h.act || J.modo === 'tactil'; this.bate.position.copy(h.pos); this.swing = Math.max(0, (this.swing || 0) - dt * 3.5); this.bate.rotation.set(-0.6 - Math.sin(this.swing * Math.PI) * 1.1, J.modo === 'tactil' ? J.yaw : 0, -0.35 + Math.sin(this.swing * Math.PI) * 1.1, 'YXZ'); } this.manosLibres(dt);
  },
  tick_bateo(dt, t) { this.tick_lanza(dt, t); }, tick_portero(dt, t) { this.tick_lanza(dt, t); },

  // ---------- Escalada ----------
  pon_escalar(n) {
    const J = this.J, C = this.datos.color, H = 9; formas.push(new Forma('caja', new V(0, H / 2, 0.6), null, 3, H / 2, 1.2)); J.cab.set(0, 0.6, 3.4); const l = [[new T.BoxGeometry(6, H, 2.4, 10, 14, 4), n(C.abajo, 0.9, 0.42), M(0, H / 2, 0.6)], [new T.BoxGeometry(6.2, 0.14, 2.6), '#5fc24a', M(0, H + 0.01, 0.6)]]; for (let i = 0; i < 60; i++) l.push([bola(azar(0.08, 0.17)), ['#ff5d8f', '#2aa7ff', '#ffd23f', '#5bf0c8', '#ff8a1f'][i % 5], M(azar(-2.8, 2.8), 0.4 + i / 60 * (H - 0.7), 1.82, 0, 0, azar(3), 1, 0.75, 0.55)]); this.malla(l);
    this.tro = this.malla([[cil(0.12, 0.05), '#33302b'], [cil(0.03, 0.2), '#ffd23f', M(0, 0.12, 0)], [cil(0.08, 0.24, 0.17), '#ffd23f', M(0, 0.34, 0)], ...[-1, 1].map(s => [new T.TorusGeometry(0.08, 0.018, 8, 20), '#ffd23f', M(s * 0.18, 0.36, 0)])], new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, emissive: '#7a4a00' })); this.tro.position.set(0, H + 0.4, 0.4); this.alto = 0; this.H = H; this.marca('Altura: 0 m');
  },
  tick_escalar(dt) { const J = this.J, y = Math.max(0, J.cab.y - 0.6), m = Math.floor(y); this.tro.rotation.y += dt * 1.6; if (m > this.alto) { this.alto = m; this.bueno(b.copy(J.cab).add(a.set(0, 0.2, -0.6)), 10); this.marca(`Altura: ${m} m de ${this.H}`); } if (y > this.H - 0.5 && Math.hypot(J.cab.x, J.cab.z - 0.4) < 1.6) { son('banana'); J.aviso('¡Llegaste a la cima!', 3); this.puntos += 100; this.J.monos.l.forEach(q => { q.fiesta = 3; }); J.cosas.chispas(this.tro.position, '#ffd23f', 24, 4, 0.04); J.cab.set(0, 0.6, 3.4); J.jug.v.set(0, 0, 0); this.alto = 0; this.marca('¡Cima! Otra vez'); } },
};
// Cuerpo en guardia, para cuando el video no trae a nadie
export function guardia() { const p = { 0: [0, 0.62, 0.12], 7: [0.07, 0.62, 0], 8: [-0.07, 0.62, 0], 11: [0.18, 0.45, 0], 12: [-0.18, 0.45, 0], 13: [0.26, 0.22, 0.12], 14: [-0.26, 0.22, 0.12], 15: [0.14, 0.42, 0.3], 16: [-0.14, 0.42, 0.3], 23: [0.1, 0, 0], 24: [-0.1, 0, 0], 25: [0.16, -0.4, 0.08], 26: [-0.16, -0.4, 0.08], 27: [0.18, -0.8, 0], 28: [-0.18, -0.8, 0] }; const L = Array.from({ length: 33 }, (_, i) => new V(...(p[i] || [0, 0, 0]))); L.cx = 0.5; return L; }
