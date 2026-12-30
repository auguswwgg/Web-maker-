// Historia dirigida: primero la tripulación está viva; luego muere, uno por uno, al ritmo de las grabaciones originales.
import * as THREE from 'three';
import * as A from './audio.js';
import { DOORS, doorById, los, cells, T } from './map.js';
import { clamp, damp, lerp, smooth, angDiff, pick } from './util.js';
import { D } from './ai.js';
import { TAPE } from './tapes.js';

// Diálogos (voz en inglés, subtítulo en español)
const LINES = {
  f1: ['kreek', 'Buenos días, capitán. Júpiter anda de malas hoy.'], f2: ['kreek', 'Todos están en el comedor. No quieren tomarse la foto sin ti.'],
  d1: ['speed', '¡Capitán, ven! ¡Los primeros humanos en ver Júpiter así de cerca, bro!'], m1: ['algo', 'Ya practiqué mi sonrisa. O Algo.'], j1: ['joe', 'Apúrense, dejé la radio prendida. Se sigue oyendo algo ahí.'],
  p1: ['joe', 'Capitán, acompáñame a comunicaciones. Tienes que oír esto.'], j2: ['joe', 'Escucha. Viene de adentro del planeta. Es una canción.'], j3: ['joe', 'Y se sabe tu nombre.'],
  m2: ['algo', '¿Capitán? Estoy en la esclusa. Había algo flotando afuera y lo metí.'], m3: ['algo', 'Es solo una llave. Una llave enorme.'], m4: ['algo', 'Capitán… hace un segundo no te estaba mirando.'],
  k3: ['kreek', 'Capitán, se murieron todos los instrumentos. Vuelve al puente. Ya.'], k4: ['kreek', 'Me voy a la bahía médica. No te quedes a oscuras, capitán. Hay algo en la nave.'],
  s1: ['speed', '¡Capitán, soy Darren! ¡Se llevaron a Mateo! ¡Estoy atrapado en el reactor, cierra la válvula!'], s2: ['speed', 'Gracias, bro. Hay algo en los tubos. Susurraba con la voz de Mateo.'], s3: ['speed', 'Sube el disyuntor. Joe está solo en comunicaciones.'],
  k5: ['kreek', 'Capitán… Joe me está llamando desde el pasillo. Pero tú dijiste que Joe está muerto.'], s4: ['speed', 'Capitán, ya solo quedamos tú y yo. Estoy en el comedor. Apúrate.'], s5: ['speed', '¿Capitán? ¿De verdad eres tú?'],
  w1: [null, '«Capitán. Aquí estamos todos.»'], w2: [null, '«Te estamos esperando.»'], w3: [null, '«¿Por qué nos dejaste?»'],
};
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
/** Interpola posiciones clave [t, x, z] */
const kf = (t, P) => { let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++; const a = P[i], b = P[i + 1], k = clamp((t - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; };
const KEY = { x: 30, z: 51.4 };

export class Story {
  constructor(c) { this.c = c; this.sc = null; this.q = 0; this.reset(); }
  reset() { this.busy = false; this.sc = null; this.on = null; this.dt = 14; this.lastS = ''; this.fx = null; this.t = 0; this.fl = -1; this.alarm = 0; this.c.g.scene = false; this.c.g.scare = 0; }
  /* ---- Utilidades ---- */
  say(k) { const [w, s] = LINES[k], d = A.voice(k) || s.length * 0.07; this.c.sub(s, d + 0.4, w); if (this.c.g.ch < 6 || w === null) return d; return d; }
  seq(ks, end) { let t = 0; const go = (i) => { if (i === ks.length) return end?.(); const d = this.say(ks[i]); this.c.later(d + 0.35, () => go(i + 1)); }; go(0); return t; }
  mode(m) { if (m !== this.on) { this.on = m; this.c.W.setMode(m); } }
  strobe(t, rate, duty) { this.mode(this.c.opt.fl || (t * rate) % 1 < duty ? 'red' : 'off'); } // como máximo 2.5 destellos por segundo
  get dead() { const c = this.c.g.ch; return { algo: c >= 6, joe: c >= 10, kreek: c >= 11, speed: c >= 12 }; }
  /* ---- Estado de la nave en cada capítulo ---- */
  doors() {
    const { g } = this.c, L = (d, l) => { doorById[d].lock = l; if (l) doorById[d].want = false; }, ch = g.ch; L('bridge', null); L('bridgeW', null); L('cargo', null); L('cargoW', null); L('messN', null); L('messS', null);
    L('comms', ch < 6 ? null : ch < 9 ? 'power' : ch === 9 ? 'joe' : null); const m = ch >= 6 && (ch < 10 || !g.tapes.has('joe')) ? 'kreek' : null; L('med', m); L('medS', m); L('capsule', g.tapes.size === 4 ? null : 'tapes');
  }
  stage(ch) {
    const { g, W, crew: C } = this.c; g.ch = ch; const dd = this.dead; g.dead = dd; g.act = ch < 6 ? 0 : !g.hasGun ? 1 : ch < 10 ? 2 : 3; this.doors();
    W.items.suit.visible = W.items.suit2.visible = dd.algo; for (const [k, a] of [['joe', 10], ['kreek', 11], ['speed', 12]]) { const b = W.bodies[k]; b.m.visible = b.s.on = ch === a; }
    for (const b of W.gore) b.m.visible = b.who ? dd[b.who] : ch >= 6; W.gubby.visible = ch === 10; W.gubby.scale.setScalar(1); for (const k in C) C[k].hide();
    for (const k of ['joe', 'kreek', 'speed', 'algo']) { const T = W.items['tape_' + k]; if (k !== 'algo') T.visible = dd[k] && !g.tapes.has(k); T.userData.ph.visible = k !== 'algo' && dd[k]; } W.items.tape_case.visible = ch >= 10 && !g.sec.x_case; W.items.tape_j67.visible = ch >= 6 && !g.sec.x_j67;
    const { golden } = this.c.foes; if (ch < 6) { golden.m.visible = false; g.sig = ch === 3 ? 0.3 : 0; }
    const mess = () => { C.joe.place(31.5, 29.4, 2.6); C.speed.place(30.1, 31.2, Math.PI); C.algo.place(28.6, 29.8, 2.2); };
    if (ch === 0) { mess(); C.kreek.place(32.7, 5.9, -2.2); } else if (ch === 1) { mess(); if (!C.kreek.x || D(C.kreek, g.p) > 9) C.kreek.place(32.7, 5.9, 0); C.kreek.m.visible = true; C.kreek.walk({ x: 28.3, z: 28 }); }
    else if (ch === 2 || ch === 3) { ['algo', 'speed', 'joe', 'kreek'].forEach((k, i) => C[k].place(28.5 + i, 32.4 - (i % 3 ? 0 : 0.25), Math.PI)); if (ch === 3) { C.joe.lead = true; C.joe.walk({ x: 41, z: 6 }); } }
    else if (ch === 4) { C.joe.place(41, 5, 2); C.algo.place(31.4, 50.2, -2.4); C.kreek.place(32.7, 5.9, 0); C.speed.place(57.4, 34, Math.PI); golden.m.visible = true; golden.m.position.set(KEY.x, 1.45, KEY.z); golden.m.rotation.set(0, 0.5, 0); golden.m.scale.setScalar(1.05); }
    else if (ch < 9) C.speed.place(57.4, 34, Math.PI); else if (ch === 9) C.joe.place(40.8, 6.4, 0.4); else if (ch === 10) C.kreek.place(5.8, 29.5, -1.0); else if (ch === 11) C.speed.place(30, 31.6, 0.8);
  }
  go(ch) { this.stage(ch); this.enter(ch); this.c.checkpoint(); }
  enter(ch) {
    const { g, later, big, hint } = this.c;
    if (ch === 3) this.say('p1'); if (ch === 7) later(3.5, () => this.say('s1')); if (ch === 9) hint('JOE SE ENCERRÓ EN COMUNICACIONES, JUNTO AL PUENTE. VE POR ÉL.');
  }
  /** Avisos del juego principal */
  took(k) {
    const { later, big, g } = this.c; this.doors(); if (k === 'algo') later(1.5, () => this.say('k3')); if (k === 'joe') { later(3, () => this.say('k5')); } if (k === 'kreek') { later(3, () => this.say('s4')); this.c.W.bodies.joe.m.visible = false; }
    if (k === 'speed') { later(6, () => { this.say('w1'); this.c.W.bodies.kreek.m.visible = false; g.flick = 1; }); later(16, () => { const b = this.c.W.bodies.speed; if (D(b, g.p) > 5) b.m.visible = b.s.on = false; }); } this.check();
  }
  check() { const { g } = this.c; if (g.ch === 6 && g.tapes.has('algo') && g.hasGun && g.hasScan) this.go(7); }
  /* ---- Interacciones propias ---- */
  setup(it) {
    const { g, crew: C, later, W } = this.c, S = g; const talk = { kreek: () => g.ch === 0 && !g.sec.t0, speed: () => (g.ch === 1 && !g.sec.t_speed) || (g.ch === 8 && !g.sec.sp), algo: () => g.ch === 1 && !g.sec.t_algo, joe: () => g.ch === 1 && !g.sec.t_joe }, N = { kreek: 'FORREST', speed: 'DARREN', algo: 'MATEO', joe: 'JOE' };
    for (const k in talk) it({ p: C[k].head, s: 'HABLAR CON ' + N[k], r: 2.6, w: 0.06, on: () => C[k].m.visible && !this.busy && talk[k](), fn: () => this.talk(k) });
    it({ p: V3(30.3, 1.4, 31.2), s: 'TOMAR LA FOTO', r: 3.4, w: 0.05, on: () => g.ch === 2 && !g.sec.pic, fn: () => this.photo() });
    it({ p: V3(42.2, 1.1, 6), s: 'ESCUCHAR LA SEÑAL', r: 2.3, on: () => g.ch === 3 && !g.sec.sig && D(C.joe, { x: 41, z: 6 }) < 1.8, fn: () => this.signal() });
    it({ p: V3(KEY.x, 1.45, KEY.z), s: 'MIRAR LA LLAVE', r: 2.8, on: () => g.ch === 4 && g.sec.m3 && !this.busy, fn: () => this.key() });
  }
  talk(k) {
    const { g } = this.c; this.busy = true; const end = (f) => () => { this.busy = false; f?.(); }; this.c.crew[k].pose = 'talk'; const rest = () => { this.c.crew[k].pose = 'idle'; };
    if (g.ch === 0) { g.sec.t0 = 1; this.seq(['f1', 'f2'], end(() => { rest(); this.go(1); })); } else if (g.ch === 8) this.seq(['s2', 's3'], end(() => { rest(); g.sec.sp = 1; }));
    else { g.sec['t_' + k] = 1; this.seq([{ speed: 'd1', algo: 'm1', joe: 'j1' }[k]], end(() => { rest(); if (g.sec.t_speed && g.sec.t_algo && g.sec.t_joe) this.go(2); })); }
  }
  photo() {
    const { g, later, W, crew: C } = this.c, G = this.c.foes.golden.m; g.sec.pic = 1; for (const k in C) C[k].pose = 'wave'; A.sfx('beep'); later(0.7, () => A.sfx('beep')); later(1.4, () => A.sfx('beep'));
    later(2, () => { this.c.flash(0.9); A.sfx('sw', null, 1.5); this.mode('off'); G.visible = true; G.position.set(30, 1.7, 33.9); G.rotation.set(0, Math.PI, 0); G.scale.setScalar(1.3); }); // subliminal: algo sale en la foto
    later(2.35, () => { G.visible = false; this.mode('normal'); for (const k in C) C[k].pose = 'idle'; this.c.showPic('crew'); }); later(6, () => { g.flick = 0.4; A.sfx('creak', { x: 30, z: 36 }, 1); this.c.hint('CONTADOR DE ROSTROS DE LA CÁMARA: 6'); }); later(9.5, () => this.go(3));
  }
  signal() {
    const { g, later } = this.c; g.sec.sig = 1; g.sig = 1; A.sfx('sw'); this.say('j2'); later(3.2, () => { this.music = 1.5; }); later(8.5, () => { this.say('j3'); g.gl = 0.5; }); later(11, () => { this.mode('off'); A.sfx('drone', null, 1.6); this.music = 2.6; g.gl = 1; g.shake = 0.6; });
    later(13, () => { this.mode('normal'); this.music = 0; g.sig = 0.3; }); later(15.5, () => { this.go(4); this.say('m2'); });
  }
  key() {
    const { g, later, foes } = this.c, G = foes.golden.m; this.busy = true; g.sec.m3 = 0; this.mode('off'); A.sfx('keys', KEY, 1.2); later(1.1, () => { G.position.set(30, 1.5, 51); this.mode('normal'); G.rotation.set(0, Math.atan2(g.p.x - 30, g.p.z - 51), 0.12); A.sfx('crack', KEY, 1.2); g.gl = 0.6; });
    later(2, () => this.say('m4')); later(5, () => { this.busy = false; this.mateo(); });
  }
  /* ---- Muertes: escenas sincronizadas con la grabación ---- */
  run(k, o) { const { g } = this.c; g.scene = true; A.level('dread', 0.12, 0.3); this.sc = { k, t: TAPE[k].a, z: TAPE[k].z, i: 0, ...o }; for (const e of Object.values(this.c.foes)) e.gone ? (e.state !== 'away' && e.gone()) : e.away(60); for (const d of o.lock || []) { doorById[d].lock = 'scene'; doorById[d].want = false; } this.c.board(k); }
  scene(dt) {
    const s = this.sc, { g } = this.c, e = this.c.boardTime(); s.t += dt; if (e !== null) s.t = Math.max(s.t, TAPE[s.k].a + e);
    while (s.i < s.steps.length && s.t >= s.steps[s.i][0]) s.steps[s.i++][1](); if (this.sc !== s) return; s.tick(s.t, dt); g.scare = s.scare ?? 0.6; g.san = Math.max(g.san, 0.45); g.bat = Math.max(g.bat, 0.25);
    const L = s.look?.(s.t); if (L) { g.yaw += angDiff(Math.atan2(-(L[0] - g.p.x), -(L[1] - g.p.z)), g.yaw) * Math.min(1, dt * 4.2); g.pitch = damp(g.pitch, L[2] || 0, 2, dt); }
    const c = s.keep, dx = g.p.x - c[0], dz = g.p.z - c[1], q = Math.hypot(dx, dz) || 0.01; if (q < c[2]) { g.p.x += (dx / q) * dt * 3; g.p.z += (dz / q) * dt * 3; }
    if (s.t >= s.z) { this.sc = null; g.scene = false; g.scare = 0; s.end(); }
  }
  dark(s, f) { this.busy = true; this.mode('off'); this.c.g.flick = s; A.level('air', 0, 0.05); A.level('rumble', 0.1, 0.05); A.level('dread', 0, 0.05); this.c.later(s, () => { this.busy = false; this.mode('red'); this.c.bed(); f?.(); }); } // el silencio también asusta
  hit(p) { const { g } = this.c; A.sfx('boom', p, 1.4); A.sfx('sting', null, 1.3); A.sfx('munch', p, 1.6); g.shake = 1; g.gl = 1; }
  put(m, x, y, z, yaw, rx = 0, rz = 0) { m.visible = true; m.position.set(x, y, z); m.rotation.set(rx, yaw, rz); }
  mateo() {
    const { g, crew: { algo: M }, foes: { cent: E, golden } } = this.c; g.ch = 5; M.pose = 'panic'; const P = [[3.4, 31.4, 50.2], [5.2, 32.2, 48.4], [7, 31.5, 46.2], [8.6, 29.6, 45], [10.2, 30.4, 45.7], [13, 30.4, 45.7]];
    this.run('algo', { keep: [30.4, 45.7, 2.4], lock: ['cargo', 'cargoW'], scare: 0.9, look: (t) => t < 12 && [M.x, M.z, t > 10.6 ? 0.25 : 0],
      steps: [[2.9, () => { golden.m.visible = false; this.mode('off'); A.sfx('powerdown', null, 1.2); A.level('hum', 0, 0.02); }], [6.2, () => { A.sfx('shriek', E, 1.6); }], [10.6, () => this.hit(M)], [12, () => { M.hide(); E.m.visible = false; A.sfx('duct', { x: 30.4, y: 2.8, z: 45.7 }, 2); }]],
      tick: (t, dt) => { if (t > 12) { this.mode('off'); return; } this.strobe(t, 2.3, 0.5); const [x, z] = kf(t, P), [ex, ez] = kf(t - lerp(1.1, 0, smooth(8, 10.6, t)), P), up = smooth(10.6, 11.7, t); if (up < 0.01) M.yaw = Math.atan2(x - M.x, z - M.z) || M.yaw; M.x = x; M.z = z; M.y = up * 1.5; M.anim(dt, t < 10.6 ? 4.4 : 0);
        if (t > 5.6) { E.x = ex; E.z = ez - up * 0.5; E.yaw = Math.atan2(x - ex, z - ez) || E.yaw; E.state = 'lunge'; E.m.visible = true; E.pose(dt, g); E.m.position.y += up * 0.9; } },
      end: () => { E.away(30); this.dark(2.4, () => { this.c.seen(); this.c.sayShip('black'); this.go(6); this.c.big('ACTO 2', '03:17 — El apagón'); g.light = true; A.sfx('sw'); this.c.hint('YA TIENES LINTERNA. EL TRAJE DE MATEO SIGUE AHÍ…'); }); } });
  }
  joe() {
    const { g, crew: { joe: J }, foes: { aby: E } } = this.c, d = doorById.comms, bang = (k) => () => { A.sfx('bang', { x: 38, z: 6 }, k); g.shake = 0.25; };
    this.run('joe', { keep: [38, 6, 2.9], lock: ['bridge', 'bridgeW'], look: (t) => ((t > 15 && t < 17) || t > 26) && t < 37 && [39, 6],
      steps: [[15.3, bang(0.9)], [15.9, bang(1)], [16.4, bang(1.2)], [19.6, () => (g.flick = 0.6)], [22, () => A.sfx('growl', { x: 42, z: 6 }, 1.4)], [26.6, () => { d.lock = null; d.want = true; A.sfx('door', { x: 38, z: 6 }, 1.3); }], [31.6, () => { this.mode('off'); g.flick = 0.8; A.level('rumble', 0.05, 0.05); }], [32.6, () => { this.hit(J); J.pose = 'panic'; }], [36.9, () => { d.want = false; A.sfx('bang', { x: 38, z: 6 }, 2.2); g.shake = 0.8; }], [37.6, () => { J.hide(); E.m.visible = false; }]],
      tick: (t, dt) => { const [x, z] = kf(t, [[26.8, 40.8, 6.4], [28, 39.5, 6], [32.8, 39.5, 6], [34.6, 39.7, 6], [36.9, 42, 6.2]]), up = smooth(32.6, 33.1, t); J.x = x; J.z = z; J.y = up * 0.55; J.yaw = -Math.PI / 2 + Math.sin(t * 0.9) * 0.35 * (1 - up); J.tilt = -up * 0.35; if (J.m.visible) J.anim(dt, t > 26.8 && t < 28 ? 1.4 : 0);
        if (t > 31.8 && t < 37.6) this.put(E.m, lerp(41.6, 40.35, smooth(31.8, 32.7, t)) + (t > 34.6 ? x - 39.7 : 0), 1.5, z, -Math.PI / 2, 0.1, Math.sin(t * 7) * 0.08 * up); if (t > 32.6 && t < 37) { this.strobe(t, 2.2, 0.55); g.shake = Math.max(g.shake, 0.18); } },
      end: () => { E.away(40); this.dark(2.2, () => { this.go(10); d.want = false; this.c.big('ACTO 3', 'Uno por uno'); this.c.later(2.5, () => { d.want = true; A.sfx('door', { x: 38, z: 6 }, 1.4); }); }); } });
  }
  forrest() {
    const { g, W, crew: { kreek: K }, foes: { cent: E } } = this.c, B = W.gubby; K.yaw = Math.atan2(B.position.x - K.x, B.position.z - K.z); E.x = 6.4; E.z = 28.6; E.yaw = -0.5; E.h = 1;
    this.run('kreek', { keep: [5.2, 29.8, 2.7], lock: ['med', 'medS'], look: (t) => t > 43 && t < 53 && (t < 46.4 ? [B.position.x, B.position.z, -0.25] : [K.x, K.z, t > 47.5 && t < 49.4 ? 0.3 : 0]),
      steps: [[47.1, () => { K.pose = 'panic'; this.alarm = 1; }], [47.8, () => { A.sfx('duct', { x: 6.4, y: 2.8, z: 28.6 }, 2); A.sfx('click', E, 2); }], [49.6, () => { this.hit(K); A.sfx('shriek', E, 1.6); E.state = 'lunge'; B.visible = false; }], [52.3, () => { A.voice('chant', { pos: { x: 6, z: 28 }, g: 2, main: false }); }], [54, () => { this.alarm = 0; K.hide(); E.m.visible = false; }]],
      tick: (t, dt) => { const f = smooth(49.6, 50.1, t); if (t < 47.1) B.position.y = 0.16 + Math.abs(Math.sin(t * 4)) * 0.06; else if (t < 49.6) { const s = 1 + smooth(47.1, 49.5, t) * 2.6; B.scale.set(s, s * 1.2, s); }
        K.tilt = -f * 1.45; K.y = f * 0.16; if (K.m.visible) K.anim(dt, 0); if (t > 47.6 && t < 54) { E.m.visible = true; if (t < 49.6) E.state = 'crawl'; else { E.x = damp(E.x, 5.9, 6, dt); E.z = damp(E.z, 29.1, 6, dt); } E.yaw = Math.atan2(K.x - E.x, K.z - E.z); E.pose(dt, g); if (t > 50.2) E.m.position.y = 1.0 + Math.sin(t * 15) * 0.1; }
        if (t > 47.1 && t < 54) this.strobe(t, 2, 0.6); if (t >= 54) this.mode('off'); },
      end: () => { E.away(34); this.dark(2, () => this.go(11)); } });
  }
  darren() {
    const { g, crew: { speed: S }, foes: { aby: E, clones } } = this.c, C = clones.ms, st = (i, x, z) => { const m = C[i]; m.visible = true; m.position.set(x, 0, z); m.rotation.y = Math.atan2(g.p.x - x, g.p.z - z); m.userData.head.rotation.set(0, 0, 0.35); };
    this.run('speed', { keep: [30, 31.6, 1.9], lock: ['messN', 'messS'], look: (t) => t > 114 && t < 127 && [S.x, S.z, t > 121 ? 0.12 : 0],
      steps: [[112.6, () => { g.flick = 0.5; A.sfx('thud', { x: 34, z: 26 }, 1.5); }], [115.8, () => { S.pose = 'point'; }], [117.1, () => { this.mode('off'); g.flick = 0.9; A.level('rumble', 0.05, 0.05); st(0, 27.6, 30); st(2, 32.5, 30); }], [119, () => { S.pose = 'panic'; A.sfx('shriek', S, 1.3); st(0, 28.6, 30.6); st(2, 31.6, 30.6); }], [121, () => this.hit(S)], [127.8, () => { S.hide(); E.m.visible = false; C[0].visible = C[2].visible = false; }]],
      tick: (t, dt) => { const up = smooth(121, 121.5, t) * (1 - smooth(123.6, 124.4, t) * 0.8), [x, z] = kf(t, [[123.6, 30, 31.6], [127, 28.7, 33.6], [129, 28.7, 33.6]]); S.x = x; S.z = z; S.y = up * 1.0; S.tilt = -up * 0.4 - smooth(123.8, 124.6, t) * 1.0; const a = t < 112.6 ? 0.8 : Math.atan2(g.p.x - x, g.p.z - z); S.yaw += angDiff(a, S.yaw) * Math.min(1, dt * 5); if (S.m.visible) S.anim(dt, 0);
        if (t > 119.4 && t < 127.8) { const q = S.yaw; this.put(E.m, x - Math.sin(q) * lerp(1.6, 0.8, smooth(119.4, 121, t)), 1.5 + up * 0.15, z - Math.cos(q) * lerp(1.6, 0.8, smooth(119.4, 121, t)), q, 0.1, Math.sin(t * 9) * 0.1); } if (t > 118 && t < 127.8) { this.strobe(t, 2.2, 0.5); g.shake = Math.max(g.shake, t > 121 ? 0.25 : 0); } else if (t > 127.8) this.mode('off'); },
      end: () => { E.away(45); this.dark(2.6, () => { this.go(12); this.behind(1); }); } });
  }
  /* ---- Bucle ---- */
  update(dt) {
    const { g, W, crew: C } = this.c; this.t += dt; for (const k in C) if (!this.sc || !this.sc.tick || !['algo', 'joe', 'kreek', 'speed'].includes(this.sc.k)) C[k].update(dt, g);
    if (this.alarm > 0) { this.alarm -= dt; if (this.alarm < 0.3) { this.alarm = 0.9; A.sfx('bad', null, 0.6); } }
    if (g.ch < 6) A.musicBox(this.music || 0, { x: 42, y: 1.2, z: 6 }); this.float(dt); if (this.sc) return this.scene(dt);
    if (g.ch === 4) { if (!g.sec.m3 && !this.busy && D(C.algo, g.p) < 5.5 && los(C.algo.x, C.algo.z, g.p.x, g.p.z)) { this.busy = true; this.seq(['m3'], () => { this.busy = false; g.sec.m3 = 1; }); } const m = this.c.foes.golden.m; if (!this.busy) m.position.y = 1.45 + Math.sin(g.t * 0.9) * 0.05; }
    if (g.ch === 6 && !g.sec.fl && g.tapes.has('algo') && g.p.z < 10 && g.p.x > 23) { g.sec.fl = 1; this.fl = 0; A.sfx('powerdown', null, 0.8); g.shake = 0.5; this.say('k4'); this.c.hint('GRAVEDAD ARTIFICIAL: FALLA'); }
    if (g.ch === 9 && !this.busy && g.p.x > 32 && g.p.x < 37 && g.p.z < 11) this.joe(); if (g.ch === 10 && !this.busy && g.tapes.has('joe') && g.p.x < 10.6 && g.p.z > 24 && g.p.z < 35 && D(g.p, C.kreek) < 6.5) this.forrest();
    if (g.ch === 11 && g.tapes.has('kreek') && !this.busy && g.p.x > 23 && g.p.x < 37 && g.p.z > 25 && g.p.z < 35 && D(g.p, C.speed) < 5.5) { this.busy = true; this.seq(['s5'], () => { this.busy = false; this.darren(); }); }
    this.director(dt);
  }
  float(dt) { // la gravedad falla al volver al puente
    if (this.fl < 0) return; const a = this.fl; this.fl += dt; const { W } = this.c; for (const f of W.floats) { if (!a) f.y = f.v.clone(); if (this.fl < 7) { f.m.position.addScaledVector(f.y, dt); f.y.multiplyScalar(1 - dt * 0.12); f.m.rotation.x += f.w.x * dt; f.m.rotation.y += f.w.y * dt; if (f.m.position.y > 2.5) f.y.y = -0.02; } else { f.y.y -= 9 * dt; f.m.position.addScaledVector(f.y, dt); const fl = f.m.position.z > 2.55 ? 0.03 : f.base.y; if (f.m.position.y < fl) { f.m.position.y = fl; f.y.set(0, 0, 0); f.m.rotation.x = f.m.rotation.z = 0; } } }
    if (a < 7.6 && this.fl >= 7.6) A.sfx('clatter', { x: 30, y: 0.9, z: 2.6 }, 1.6); if (this.fl > 9.5) this.fl = -1;
  }
  /* ---- Director de sustos: cuando nada te persigue, algo pasa ---- */
  back(d) { const { g } = this.c; return { x: g.p.x - g.fwd.x * d, y: 1.4, z: g.p.z - g.fwd.z * d }; }
  figure(i) { const { clones } = this.c.foes; if (clones.state !== 'away') return null; const L = [0, 1, 2].filter((k) => this.dead[['joe', 'speed', 'kreek'][k]]); const k = i ?? pick(L.length ? L : [0]); clones.cd = Math.max(clones.cd, 12); const m = clones.ms[k], u = m.userData; u.inner.visible = false; u.halves.forEach((h) => (h.rotation.y = 0)); u.head.rotation.set(0, 0, 0); return m; }
  behind(i) { const m = this.figure(i); if (m) this.fx = { k: 'behind', m, t: 0, s: 0 }; }
  director(dt) {
    const { g, foes, later } = this.c; if (this.fx) return this.effect(dt); if (g.ch < 6 || g.finale || g.mode !== 'play') return; const calm = g.danger < 0.25 && foes.golden.state === 'away' && foes.aby.state === 'away' && foes.cent.state === 'away' && clear(foes.clones, g);
    if (!calm || g.hidden || this.c.boardOn()) return; this.dt -= dt; if (this.dt > 0) return; this.dt = lerp(24, 12, clamp((g.ch - 6) / 6)) * (0.7 + Math.random() * 0.7);
    const O = ['steps', 'black', 'door', 'peek', 'bangs', ...(g.ch >= 7 ? ['radio', 'behind'] : [])].filter((k) => k !== this.lastS), k = pick(O); this.scare(k);
  }
  scare(k) {
    const { g, later } = this.c; this.lastS = k; A.sfx('riser', null, 0.7);
    if (k === 'steps') { for (let i = 0; i < 7; i++) later(1.6 + i * 0.42, () => A.sfx('step', this.back(6 - i * 0.8), 1.5 + i * 0.5, 1.6)); later(5, () => { A.voice(pick(['w2', 'w3', 'm_dear']), { pos: this.back(0.7), g: 1.5, main: false }); g.gl = 0.4; }); }
    else if (k === 'bangs') { const s = Math.random() < 0.5 ? 1 : -1, rx = Math.cos(g.yaw) * 2 * s, rz = -Math.sin(g.yaw) * 2 * s; for (let i = 0; i < 5; i++) later(1 + i * 0.5, () => { const b = this.back(5 - i * 2.4); A.sfx('bang', { x: b.x + rx, z: b.z + rz }, 1 + i * 0.3); g.shake = 0.15 + i * 0.08; }); }
    else if (k === 'door') { const d = DOORS.filter((q) => !q.lock && Math.hypot(q.wx - g.p.x, q.wz - g.p.z) < 14 && Math.hypot(q.wx - g.p.x, q.wz - g.p.z) > 2).sort(() => Math.random() - 0.5)[0]; if (!d) return this.scare('steps'); later(1.5, () => { d.want = !d.want; A.sfx('door', { x: d.wx, z: d.wz }, 1.8); }); later(2.4, () => { d.want = !d.want; A.sfx('bang', { x: d.wx, z: d.wz }, 2); g.shake = 0.3; }); }
    else if (k === 'radio') { A.level('static', 0.05, 0.05); later(1.2, () => this.say(pick(['w1', 'w2', 'w3']))); later(4.5, () => A.level('static', 0, 0.05)); }
    else if (k === 'black') { const m = this.figure(); this.fx = { k, m, t: 0, s: 0 }; this.mode('off'); g.flick = 3.4; A.sfx('powerdown', null, 0.6); A.level('air', 0, 0.05); }
    else if (k === 'behind') this.behind(); else if (k === 'peek') { const c = cells.map(([x, y]) => ({ x: x * T, z: y * T })).filter((c) => { const d = D(c, g.p); return d > 7 && d < 17 && ((c.x - g.p.x) * g.fwd.x + (c.z - g.p.z) * g.fwd.z) / d > 0.9 && los(g.p.x, g.p.z, c.x, c.z); }).sort((a, b) => D(b, g.p) - D(a, g.p))[0], m = c && this.figure(); if (!m) return this.scare('steps'); this.at(m, c.x, c.z); this.fx = { k, m, c, t: 0 }; A.sfx('drone', c, 1.2); g.flick = 0.3; }
  }
  at(m, x, z) { const { g } = this.c; m.visible = true; m.position.set(x, 0, z); m.rotation.y = Math.atan2(g.p.x - x, g.p.z - z); }
  effect(dt) {
    const f = this.fx, { g } = this.c, m = f.m, end = () => { if (m) m.visible = false; this.fx = null; }; f.t += dt; g.scare = 0;
    if (f.k === 'peek') { const d = D(f.c, g.p); m.rotation.y = Math.atan2(g.p.x - f.c.x, g.p.z - f.c.z); if (f.t > 1.2) m.userData.head.rotation.z = Math.min(1.3, (f.t - 1.2) * 0.9); g.scare = 0.3; if (d < 6 || f.t > 5) { g.flick = 0.5; A.sfx('crack', f.c, 1.6); end(); } }
    else if (f.k === 'black') { g.flick = Math.max(g.flick, 0.1); if (f.t > 1 && f.s < 1) { f.s = 1; A.sfx('click', this.back(2), 1.5); } const on = f.t > 2.3 && f.t < 2.65; if (on && f.s < 2) { f.s = 2; let d = 2.6; while (d > 1 && !los(g.p.x, g.p.z, g.p.x + g.fwd.x * d, g.p.z + g.fwd.z * d)) d -= 0.4; if (m) { this.at(m, g.p.x + g.fwd.x * d, g.p.z + g.fwd.z * d); m.userData.inner.visible = true; m.userData.halves[0].rotation.y = -1; m.userData.halves[1].rotation.y = 1; } this.mode('red'); g.flick = 0; A.sfx('boom', null, 1.1); A.sfx('shriek', null, 1.1); g.gl = 0.8; g.shake = 0.6; g.san -= 0.05; } if (f.t > 2.65 && f.s < 3) { f.s = 3; if (m) m.visible = false; this.mode('off'); g.flick = 0.9; } if (f.t > 3.5) { this.mode('red'); this.c.bed(); end(); } }
    else if (f.k === 'behind') { // está detrás de ti; solo se mueve cuando volteas
      if (!f.s) { const b = this.back(1.25); if (los(g.p.x, g.p.z, b.x, b.z)) { f.a = f.a ?? g.yaw; if (Math.abs(angDiff(g.yaw, f.a)) < 0.9) { this.at(m, b.x, b.z); f.b = b; if (((f.br = (f.br || 0) - dt) <= 0)) { f.br = 2.2; A.sfx('gasp', b, 1.4); } } } if (f.b) { const dx = f.b.x - g.p.x, dz = f.b.z - g.p.z, q = Math.hypot(dx, dz); if ((dx * g.fwd.x + dz * g.fwd.z) / q > 0.55) { f.s = 1; f.t = 0; A.sfx('boom', null, 1.3); A.sfx('sting', null, 1.2); A.sfx('shriek', f.b, 1.7); g.shake = 1; g.gl = 0.9; g.san -= 0.08; m.userData.inner.visible = true; } } if (f.t > 14) end(); }
      else { g.flick = 0.2; const o = Math.min(1, f.t * 7); m.userData.halves[0].rotation.y = -o; m.userData.halves[1].rotation.y = o; const q = this.back(-lerp(1.1, 0.62, o)); this.at(m, q.x, q.z); if (f.t > 0.55) { g.flick = 0.7; end(); } } }
  }
  target() {
    const { g, W, crew: C } = this.c, P = (o) => ({ x: o.position.x, z: o.position.z }), i = W.items; if (this.sc) return null;
    switch (g.ch) {
      case 0: return P(C.kreek.m); case 1: return ['speed', 'algo', 'joe'].filter((k) => !g.sec['t_' + k]).map((k) => P(C[k].m))[0] || null; case 2: return { x: 30, z: 30 }; case 3: return P(C.joe.m); case 4: return { x: 30, z: 50 };
      case 6: return !g.tapes.has('algo') ? { x: 30, z: 52.6 } : !g.hasGun ? P(i.gun) : P(i.scanner); case 7: return { x: 51.5, z: 30.2 }; case 8: return g.sec.sp ? { x: 51.5, z: 35.8 } : P(C.speed.m); case 9: return { x: 36, z: 6 };
      case 10: return g.tapes.has('joe') ? { x: 8, z: 29 } : P(i.tape_joe); case 11: return g.tapes.has('kreek') ? { x: 30, z: 30 } : P(i.tape_kreek); case 12: return !g.tapes.has('speed') ? P(i.tape_speed) : g.sec.suit && !g.sec.file ? { x: 35.3, z: 8.6 } : { x: 54.6, z: 44 };
    } return null;
  }
  goal() {
    const { g } = this.c, t = g.tapes; if (this.sc) return '';
    switch (g.ch) {
      case 0: return 'HABLA CON FORREST EN EL PUENTE'; case 1: return 'SALUDA A TODOS EN EL COMEDOR'; case 2: return 'TOMA LA FOTO DEL EQUIPO'; case 3: return g.sec.sig ? 'ESCUCHA' : 'SIGUE A JOE A COMUNICACIONES'; case 4: return 'VE CON MATEO A LA ESCLUSA DE CARGA';
      case 6: return !t.has('algo') ? 'REVISA EL TRAJE DE MATEO' : !g.hasGun ? 'VUELVE AL PUENTE: TOMA EL REVÓLVER' : 'TOMA EL ESCÁNER BIOMÉTRICO'; case 7: return 'SALVA A DARREN: CIERRA EL VAPOR DEL REACTOR'; case 8: return g.sec.sp ? 'SUBE EL DISYUNTOR AUXILIAR' : 'HABLA CON DARREN'; case 9: return 'JOE ESTÁ SOLO. CORRE A COMUNICACIONES';
      case 10: return t.has('joe') ? 'FORREST NO RESPONDE. VE A LA BAHÍA MÉDICA' : 'RECUPERA LA GRABADORA DE JOE'; case 11: return t.has('kreek') ? 'DARREN TE ESPERA EN EL COMEDOR' : 'RECUPERA LA GRABADORA DE FORREST';
      case 12: return !t.has('speed') ? 'RECUPERA LA GRABADORA DE DARREN' : g.sec.suit && !g.sec.file ? 'CÁPSULA DE COMUNICACIONES (O EL EXPEDIENTE #04 EN EL PUENTE)' : g.sec.file && !g.sec.self ? 'ESCANÉATE: APUNTA EL ESCÁNER A TUS PIES' : 'YA NO QUEDA NADIE. LLEVA LAS CINTAS A LA CÁPSULA';
    } return '';
  }
}
const clear = (c, g) => c.state === 'away' || D(c, g.p) > 9;
