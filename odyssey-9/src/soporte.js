// Soporte vital: pilas, tableros de luz, oxígeno, calmantes y altavoces en las paredes. Si te falta aire o cordura, la nave empieza a mentirte.
import * as THREE from 'three';
import * as A from './audio.js';
import { T, grid, idx, cells, open, DOORS, solids, los, path } from './map.js';
import { canvasTex } from './textures.js';
import { glowTex } from './entities.js';
import { clamp, damp, pick } from './util.js';
import { D } from './ai.js';

const PI = Math.PI, box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), cyl = (r, l, x = 0, y = 0, z = 0, a = 'y', s = 18, r2 = r) => { const g = new THREE.CylinderGeometry(r2, r, l, s); if (a === 'x') g.rotateZ(PI / 2); if (a === 'z') g.rotateX(PI / 2); return g.translate(x, y, z); };
const TIPO = { T: ['LUZ', '#e8b020', 5, 1], O: ['OXÍGENO', '#58d8ff', 6, 1], P: ['CALMANTES', '#7dffa0', 4, 0], A: ['ALTAVOZ', '#ffffff', 5, 1], B: ['PILAS', '#ffd23c', 9, 0] };

/** Reparte los aparatos por las paredes libres. Se llama antes de juntar las mallas fijas. */
export function aparatos(W) {
  const S = [], ocupa = [...(W.letras || []), ...W.photos.map((f) => [f.p.x, f.p.z])], U = (W.apar = []);
  for (const [x, y] of cells) { const k = grid[idx(x, y)]; if (k === 2 || k === 7 || DOORS.some((d) => Math.abs(d.x - x) + Math.abs(d.y - y) < 2)) continue; for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { if (open(x + dx, y + dy) || (dy === -1 && (y === 1 || y === 8))) continue; const q = { x: x * T + dx, z: y * T + dy, ry: Math.atan2(-dx, -dy), pas: k === 100 }; if (ocupa.some(([a, b]) => Math.hypot(a - q.x, b - q.z) < 1.5) || solids.some((s) => q.x - dx * 0.5 > s.x0 - 0.75 && q.x - dx * 0.5 < s.x1 + 0.75 && q.z - dy * 0.5 > s.z0 - 0.75 && q.z - dy * 0.5 < s.z1 + 0.75)) continue; S.push(q); } }
  const gt = glowTex();
  for (const k in TIPO) {
    const [txt, col, n, pas] = TIPO[k], mine = [], tex = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#0d1012'; c.fillRect(0, 0, w, h); c.fillStyle = col; c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6); c.font = 'bold 36px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 2, w - 16); }), lm = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.5, roughness: 0.7 }), lg = new THREE.PlaneGeometry(0.52, 0.13);
    for (let i = 0; i < n; i++) {
      let b = null, bs = -1; for (const q of S) { if (!!pas !== q.pas && pas) continue; if (U.some((u) => Math.hypot(u.x - q.x, u.z - q.z) < 2.9)) continue; const s = mine.length ? Math.min(...mine.map((u) => Math.hypot(u.x - q.x, u.z - q.z))) : 99 - Math.hypot(q.x - 40, q.z - 30 - 6 * U.length); if (s > bs) { bs = s; b = q; } } if (!b) break;
      const u = { ...b, k, t: 0, p: new THREE.Vector3(b.x + Math.sin(b.ry) * 0.3, 1.35, b.z + Math.cos(b.ry) * 0.3) }, put = (m, g) => W.put(m, g, b.x, 0, b.z, b.ry), G = (u.g = new THREE.Group()); mine.push(u); U.push(u); G.position.set(b.x, 0, b.z); G.rotation.y = b.ry; W.scene.add(G); const me = (g, m) => { const o = new THREE.Mesh(g, m); G.add(o); return o; };
      me(lg, lm).position.set(0, k === 'O' ? 1.87 : 1.86, k === 'O' ? 0.2 : 0.17); put('dark', box(0.58, 0.18, 0.04, 0, k === 'O' ? 1.87 : 1.86, 0.145)); const s = (u.led = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.4 }))); s.scale.setScalar(0.35); s.position.set(0.22, 1.62, 0.34); G.add(s); W.noReflect.push(s); put('glow', new THREE.SphereGeometry(0.016, 8, 6).translate(0.22, 1.62, 0.29));
      if (k === 'T') { put('grey', box(0.6, 0.86, 0.1, 0, 1.32, 0.17)); put('yellow', box(0.6, 0.05, 0.03, 0, 0.92, 0.225)); put('steel', box(0.5, 0.03, 0.05, 0, 1.68, 0.235)); for (const a of [-0.16, -0.05, 0.06]) { put('dark', box(0.08, 0.24, 0.04, a, 1.5, 0.235)); put('rubber', box(0.035, 0.09, 0.05, a, 1.5, 0.262)); } put('dark', box(0.3, 0.3, 0.05, 0, 1.12, 0.235)); const l = (u.lev = me(box(0.05, 0.24, 0.04, 0, 0.12, 0.03), W.mats.yellow)); l.geometry = box(0.05, 0.24, 0.035, 0, 0.12, 0); l.position.set(0, 1.12, 0.29); l.add(new THREE.Mesh(cyl(0.022, 0.2, 0, 0.25, 0, 'x', 12), W.mats.rubber)); l.rotation.x = 0.3; for (const a of [-0.2, 0.2]) put('rubber', cyl(0.022, 0.9, a, 2.3, 0.16)); }
      else if (k === 'O') { for (const a of [-0.13, 0.13]) { put('white', cyl(0.1, 0.62, a, 1.2, 0.24)); put('white', new THREE.SphereGeometry(0.1, 18, 10).scale(1, 0.7, 1).translate(a, 1.51, 0.24)); put('steel', cyl(0.03, 0.09, a, 1.61, 0.24)); put('blue', cyl(0.102, 0.09, a, 1.36, 0.24)); } put('dark', box(0.52, 0.05, 0.24, 0, 0.88, 0.22)); put('steel', box(0.5, 0.04, 0.03, 0, 1.06, 0.345)); put('steel', cyl(0.05, 0.03, 0, 1.66, 0.26, 'z')); put('rubber', new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 1.62, 0.28], [0.3, 1.55, 0.3], [0.34, 1.0, 0.3], [0.1, 0.82, 0.34], [0, 1.02, 0.38]].map((v) => new THREE.Vector3(...v))), 30, 0.014, 7)); const m = (u.masc = me(new THREE.SphereGeometry(0.08, 18, 12, 0, PI * 2, 0, PI / 2).rotateX(PI / 2).scale(0.85, 1.15, 1), W.mats.yellow)); m.position.set(0, 1.12, 0.36); }
      else if (k === 'P') { put('white', box(0.46, 0.56, 0.16, 0, 1.38, 0.2)); put('steel', box(0.02, 0.14, 0.03, 0.18, 1.38, 0.29)); const g = (W.mats.verde ||= new THREE.MeshStandardMaterial({ color: 0x1f8a4c, emissive: 0x0f5a2c, emissiveIntensity: 0.7, roughness: 0.6 })); me(box(0.06, 0.2, 0.01, -0.03, 1.42, 0.285), g); me(box(0.2, 0.06, 0.01, -0.03, 1.42, 0.285), g); }
      else if (k === 'A') { put('grey', box(0.46, 0.62, 0.16, 0, 1.4, 0.2)); put('rubber', cyl(0.17, 0.03, 0, 1.5, 0.285, 'z', 28)); put('dark', cyl(0.06, 0.05, 0, 1.5, 0.29, 'z', 20)); put('steel', new THREE.TorusGeometry(0.175, 0.012, 8, 32).translate(0, 1.5, 0.295)); put('yellow', cyl(0.035, 0.03, 0.12, 1.2, 0.29, 'z')); for (let j = 0; j < 4; j++) put('dark', box(0.16, 0.012, 0.02, -0.09, 1.15 + j * 0.03, 0.285)); }
      else { put('dark', box(0.34, 0.44, 0.08, 0, 1.36, 0.16)); put('steel', box(0.26, 0.04, 0.16, 0, 1.17, 0.24)); put('steel', box(0.26, 0.03, 0.06, 0, 1.55, 0.2)); const p = (u.pila = new THREE.Group()); for (const a of [-0.065, 0.065]) { const o = new THREE.Mesh(cyl(0.045, 0.24, a, 1.32, 0.25), W.mats.yellow), q = new THREE.Mesh(cyl(0.047, 0.08, a, 1.28, 0.25), W.mats.rubber), c = new THREE.Mesh(cyl(0.018, 0.025, a, 1.45, 0.25), W.mats.steel); p.add(o, q, c); } G.add(p); }
    }
  }
}

export class Soporte {
  /** c: { g, W, oye, crew, opt, story(), big, sub, hint, touch } */
  constructor(c) { this.c = c; this.U = c.W.apar; this.reset(); const { g, W, oye } = c, me = this, its = (this.its = []), add = (u, o) => its.push(Object.defineProperties({ p: u.p, r: 1.9, u }, Object.getOwnPropertyDescriptors(o)));
    for (const u of this.U) {
      if (u.k === 'B') add(u, { s: 'TOMAR PILAS', on: () => g.ch >= 6 && u.t <= 0 && g.bat < 0.97, fn() { u.t = 140; g.bat = Math.min(1, g.bat + 0.65); g.light = true; A.sfx('click', null, 1.2); A.sfx('sw', null, 0.8); } });
      else if (u.k === 'P') add(u, { s: 'TOMAR CALMANTES', hold: 0.7, on: () => g.ch >= 6 && u.t <= 0 && g.san < 0.9, fn() { u.t = 120; g.san = 1; me.fin(); me.at = 30; A.sfx('rattle', null, 0.5); A.sfx('gasp', null, 0.8); } });
      else if (u.k === 'T') add(u, { s: 'SUBIR LA PALANCA', hold: 1.4, on: () => me.ev === 'luz', tick: (dt) => { u.lev.rotation.x = Math.max(0.3, u.lev.rotation.x - dt * 1.5); }, fn: () => me.luz(u) });
      else if (u.k === 'O') add(u, { get s() { return me.ev === 'aire' ? 'ABRIR EL OXÍGENO' : 'RESPIRAR'; }, hold: 1.6, on: () => me.ev === 'aire' || me.o2 < 0.9, tick: (dt) => { me.o2 = Math.min(1, me.o2 + dt * 0.35); if (Math.random() < dt * 2) A.sfx('gasp', null, 0.7); }, fn: () => me.aire(u) });
      else add(u, { s: 'PONER RUIDO EN OTRO LADO', hold: 0.5, on: () => g.ch >= 10 && me.ac <= 0 && !g.finale, fn: () => me.altavoz(u) });
    }
  }
  reset() { this.ev = null; this.ct = 42; this.n = 0; this.o2 = 1; this.at = 22; this.al = null; this.ac = 0; this.lie = 0; this.q = []; this.ult = ''; this.pit = 0; this.mal = 0; this.suena = null; for (const u of this.U) { u.t = 0; if (u.pila) u.pila.visible = true; if (u.lev) u.lev.rotation.x = 0.3; } this.fin(); const { g } = this.c; g.mareo = g.olas = 0; }
  luego(t, f) { this.q.push([t, f]); }
  cerca(k) { const { g } = this.c; let b = null, bd = 1e9; for (const u of this.U) if (u.k === k) { const d = path(g.p.x, g.p.z, u.p.x, u.p.z).length * 2 + D(u.p, g.p) * 0.1; if (d < bd) { bd = d; b = u; } } return b; }
  get meta() { return this.ev && this.cu ? { x: this.cu.p.x + Math.sin(this.cu.ry) * 0.4, z: this.cu.p.z + Math.cos(this.cu.ry) * 0.4 } : null; }
  get texto() { return this.ev === 'luz' ? 'SUBE LA PALANCA DE LA LUZ' : this.ev === 'aire' ? 'LLEGA A UNA RESERVA DE OXÍGENO' : ''; }

  /* ---- Averías ---- */
  falla(k) { const { c } = this, s = c.story(); this.ev = k; this.et = 0; this.cu = this.cerca(k === 'luz' ? 'T' : 'O'); this.n++;
    if (k === 'luz') { this.cu.lev.rotation.x = 2.5; for (const u of this.U) if (u.lev) u.lev.rotation.x = 2.5; c.g.flick = 1; A.sfx('powerdown', null, 1.2); A.hush(1.2); s.mode('off'); A.level('hum', 0, 0.05); c.big('SE FUE LA LUZ', 'Busca un tablero', 2); this.luego(1.4, () => A.voice('oe', { g: 0.9 }) && c.sub('Energía principal fuera de línea.', 2.6)); }
    else { A.sfx('boom', null, 0.5); A.sfx('duct', null, 1.2); A.level('hiss', 0.06); c.g.shake = 0.5; c.big('SE ESCAPA EL AIRE', 'Busca una reserva de oxígeno', 2); this.luego(0.9, () => A.voice('od', { g: 0.9 }) && c.sub('Advertencia. Fuga de oxígeno.', 2.6)); this.pit = 2; } }
  cierra() { const { c } = this, e = this.ev; this.ev = null; this.cu = null; this.ct = 80 + Math.random() * 35; if (e === 'aire') A.level('hiss', 0.007); for (const u of this.U) if (u.lev) u.lev.rotation.x = 0.3; return c; }
  luz(u) { const { g, story } = this.c; this.cierra(); u.lev.rotation.x = 0.3; A.sfx('bang', u.p, 1); A.sfx('crack', u.p, 0.8); g.flick = 0.5; g.noiseAt(14); story().mode('red'); this.c.bed(); if (this.n === 1 || Math.random() < 0.4) this.luego(0.5, () => this.alucina('vivo', 1)); }
  aire() { this.o2 = 1; if (this.ev === 'aire') { this.cierra(); A.sfx('steam', null, 0.5); } A.sfx('gasp', null, 1.2); }
  altavoz(u) { const { g, oye, hint } = this.c; let b = null, bd = 1e9; for (const o of this.U) if (o.k === 'A' && o !== u) { const d = D(o, g.p); if (d > 15 && d < bd) { bd = d; b = o; } } if (!b) return; this.ac = 75; A.sfx('click', null, 1); this.suena = { u: b, t: 0, n: 0 }; oye.n = 0; oye.distrae(b.p, b); hint('altavoz', 'SUENA LEJOS DE TI. LO QUE TE OYE IRÁ PARA ALLÁ.'); }

  /* ---- Alucinaciones ---- */
  /** Un lugar a la vista, delante de ti */
  delante(a, b) { const { g } = this.c, L = cells.map(([x, y]) => ({ x: x * T, z: y * T })).filter((c) => { const d = D(c, g.p); return d > a && d < b && ((c.x - g.p.x) * g.fwd.x + (c.z - g.p.z) * g.fwd.z) / d > 0.88 && los(g.p.x, g.p.z, c.x, c.z); }); return L.length ? pick(L) : null; }
  alucina(k, corto) {
    const { g, oye, crew } = this.c; if (this.al) return; if (!k) { const O = ['falso', 'vivo', 'mentira', 'gira', 'pasos', 'puertas'].filter((q) => q !== this.ult); k = pick(O); } let e = { k, t: 0, s: 0 };
    if (k === 'falso') { const c = !oye.on && this.delante(7, 18); if (!c) k = e.k = 'pasos'; else { e.sp = 0; oye.x = oye.px = c.x; oye.z = oye.pz = c.z; oye.yaw = Math.atan2(g.p.x - c.x, g.p.z - c.z); oye.m.visible = true; oye.baja = 0; oye.hc = 0; oye.pose(0.016, g); A.hush(1); } }
    if (k === 'vivo') { const c = this.delante(corto ? 3.5 : 5, 11), q = ['kreek', 'joe', 'speed', 'algo'].filter((n) => (n === 'algo' || g.dead?.[n]) && !crew[n].m.visible); if (!c || !q.length) { if (corto) return; k = e.k = 'gira'; } else { e.q = pick(q); e.c = crew[e.q]; e.corto = corto; e.c.place(c.x, c.z, Math.atan2(g.p.x - c.x, g.p.z - c.z) + (corto ? 0 : PI)); } }
    this.ult = k; this.al = e;
  }
  fin() { const e = this.al; if (!e) return; this.al = null; this.lie = 0; if (e.k === 'falso' && !this.c.oye.on) this.c.oye.m.visible = false; if (e.c) e.c.hide(); }
  ve(dt) {
    const e = this.al, { g, oye, opt, sub } = this.c; e.t += dt; const una = (n, f) => { if (e.s < n) { e.s = n; f(); } }, tras = (d) => ({ x: g.p.x - g.fwd.x * d, y: 1.5, z: g.p.z - g.fwd.z * d });
    if (e.k === 'falso') { if (oye.on) { this.al = null; return; } const d = D(oye, g.p); oye.yaw = Math.atan2(g.p.x - oye.x, g.p.z - oye.z); if (e.t > 1.1) { una(1, () => { A.sfx('shriek', oye, 1.5); g.shake = 0.6; }); e.sp = Math.min(8, e.sp + dt * 12); oye.x += Math.sin(oye.yaw) * e.sp * dt; oye.z += Math.cos(oye.yaw) * e.sp * dt; if ((e.st = (e.st || 0) - dt) <= 0) { e.st = 0.2; A.sfx('thud', oye, 1.2); } } oye.pose(dt, g); if (d < 0.9 || e.t > 5) { oye.m.visible = false; g.gl = 0.9; g.san = Math.min(1, g.san + 0.12); A.hush(2.4); this.fin(); } }
    else if (e.k === 'vivo') { const d = D(e.c, g.p); if (e.corto) { if (e.t > 0.9) { g.flick = 0.35; A.sfx('sting', null, 0.5); this.fin(); } return; } una(1, () => { const n = e.q; if (n === 'kreek') { A.voice('oc', { pos: e.c, g: 2, main: false }); sub('Capitán… ¿por qué cerraste la puerta?', 3.4, 'kreek'); } else if (n !== 'algo') A.voice('m_' + n, { pos: e.c, g: 2, main: false }); else A.sfx('sob', e.c, 1.4); }); if (d < 3 || e.t > 9) { g.flick = 0.6; g.gl = 0.5; A.sfx('crack', e.c, 1); this.fin(); this.luego(0.9, () => A.whisper('wh1', pick([-1, 1]), 1)); } }
    else if (e.k === 'mentira') { una(1, () => { this.lie = 1; g.gl = 0.5; A.sfx('bad', null, 0.6); }); if (e.t > 3.2) { g.gl = 0.3; this.fin(); } }
    else if (e.k === 'gira') { una(1, () => A.sfx('drone', null, 1)); this.giro = Math.sin(clamp(e.t / 6) * PI) * (opt.fl ? 0.12 : 0.42); if (e.t > 6) { this.giro = 0; this.fin(); } }
    else if (e.k === 'pasos') { if ((e.st = (e.st ?? 0) - dt) <= 0 && e.t < 3.6) { e.st = 0.46; A.sfx('paso', tras(4.4 - e.t), 0.7 + e.t * 0.3); } if (e.t > 4.1) una(2, () => A.sfx('gasp', tras(0.6), 1.5)); if (e.t > 5) this.fin(); }
    else { una(1, () => { for (const d of DOORS) if (!d.lock && Math.hypot(d.wx - g.p.x, d.wz - g.p.z) < 15) { d.want = !d.want; A.sfx('door', { x: d.wx, y: 1.3, z: d.wz }, 1.2); } }); if (e.t > 1.6) this.fin(); }
  }

  /** w: { calma, pelea, vel } */
  update(dt, w) {
    const { g, oye, hint, story, touch } = this.c, on = g.ch >= 10 && !g.finale && !g.scene, t = g.t; for (const u of this.U) { if (u.t > 0 && (u.t -= dt) <= 0) u.t = 0; if (u.pila) u.pila.visible = u.t <= 0; const need = this.ev && u === this.cu; u.led.visible = D(u, g.p) < 26 && (u.t <= 0 || need); u.led.scale.setScalar(need ? 0.9 + Math.sin(t * 7) * 0.25 : 0.3); u.led.material.opacity = need ? 0.95 : 0.32; }
    for (let i = this.q.length; i--;) if ((this.q[i][0] -= dt) <= 0) this.q.splice(i, 1)[0][1](); this.ac = Math.max(0, this.ac - dt); { const s = this.suena; if (s && (s.t -= dt) <= 0) { s.t = 1.15; A.sfx(pick(['laugh', 'rattle', 'clatter', 'bad']), s.u.p, 2.2); if (++s.n > 6) this.suena = null; } }
    if (g.ch < 6 || g.finale) { if (this.ev) this.cierra(); this.o2 = 1; if (this.al) this.fin(); g.mareo = g.olas = 0; return; }
    /* Averías, de una en una y con aire entre ellas */
    if (on && !this.ev && w.calma && !oye.on && !this.al && (this.ct -= dt) <= 0) this.falla(this.n % 2 ? 'aire' : 'luz');
    if (this.ev === 'luz') { const s = story(); this.et += dt; if (!on || w.pelea || s.busy || s.on !== 'off') { this.cierra(); if (!s.busy && !g.scene && !w.pelea && s.on === 'off') s.mode('red'); } else { if (g.light) g.bat = Math.max(0, g.bat - dt / 190); g.san -= dt * 0.008; hint('pilas', touch ? 'LAS PILAS DE LAS PAREDES NO HACEN RUIDO. CARGAR A MANO SÍ.' : 'LAS PILAS DE LAS PAREDES NO HACEN RUIDO. EL DINAMO [R] SÍ.'); } }
    if (this.ev === 'aire') { this.et += dt; if (!on && g.ch < 10) this.cierra(); else if (on && !w.pelea) { this.o2 = Math.max(0, this.o2 - (dt / 78) * (oye.on ? 0.35 : w.vel > 3 ? 1.35 : 1)); if ((this.pit -= dt) <= 0) { this.pit = this.o2 < 0.3 ? 1.1 : 3; A.sfx('beep', null, 0.5); } } } else this.o2 = Math.min(1, this.o2 + dt / 60);
    if (this.ev && (this.rt = (this.rt || 0) - dt) <= 0) { this.rt = 2; this.cu = this.cerca(this.ev === 'luz' ? 'T' : 'O'); }
    if (this.o2 < 0.35) { hint('aire', 'TE FALTA EL AIRE. LO QUE VES PUEDE NO SER REAL.'); g.san = Math.max(0.05, g.san - dt * 0.012); if ((this.jt = (this.jt || 0) - dt) <= 0) { this.jt = 1.5 + this.o2 * 3; A.sfx('gasp', null, 1); } } if (this.o2 <= 0 && on && !w.pelea && !oye.on) { g.hp -= dt * 9; g.hpT = 0.5; g.gl = Math.max(g.gl, 0.25); if (g.hp <= 0) return g.kill('aire', null); }
    /* Cuánto te miente la cabeza */
    const m = clamp(Math.max((0.62 - g.san) / 0.55, (0.6 - this.o2) / 0.5)); this.mal = damp(this.mal, m, 1, dt); if (this.al?.k !== 'gira') this.giro = 0; g.mareo = damp(g.mareo || 0, Math.sin(t * 0.7) * 0.05 * this.mal + (this.giro || 0), 2, dt); g.olas = Math.sin(t * 0.9) * 1.6 * this.mal; if (this.mal > 0.3) hint('calma', 'BUSCA CALMANTES (LUZ VERDE) PARA DEJAR DE ALUCINAR.');
    if (this.al) { if (w.pelea || g.scene || (oye.on && this.al.k !== 'falso')) this.fin(); else this.ve(dt); } else if (on && this.mal > 0.12 && w.calma && !oye.on && !g.hidden && (this.at -= dt * (0.5 + this.mal)) <= 0) { this.at = 17 + Math.random() * 12; this.alucina(); }
  }
}
