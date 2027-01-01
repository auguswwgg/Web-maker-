import * as THREE from 'three';
import { makeTextures } from './textures.js';
import { World, buildScanner } from './world.js';
import { buildGolden, buildMonster, buildWalker, buildClone, buildCrew, wave } from './entities.js';
import { Post } from './post.js';
import { Golden, Centipede, Abyssal, Clones, Crew, D } from './ai.js';
import * as A from './audio.js';
import { buildMinigun, buildSMG, Horde, Sparks, Acecho } from './combat.js';
import { buildQuieta, buildColgada, buildAsoma } from './llaves.js';
import { Paranoia, snapshots, near } from './paranoia.js';
import { Crash } from './crash.js';
import { Jupiter } from './jupiter.js';
import { Tierra } from './tierra.js';
import { Soporte } from './soporte.js';
import { Oyente, buildOyente, LINES as OYE } from './oyente.js';
import { Colina } from './colina.js';
import { Susto } from './susto.js';
import { Estudio } from './estudio.js';
import { Story } from './story.js';
import { DOORS, doorById, collide, los, solids, roomAt, path, paso } from './map.js';
import { Board, TAPE, PHOTO, IMG, CREW } from './tapes.js';
import { clamp, lerp, damp, smooth, angDiff, fbm, pick } from './util.js';

const $ = (i) => document.getElementById(i), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('ody9.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('ody9.' + k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } } };
const opt = { sens: 1, vol: 0.9, exp: 1.6, q: 'auto', nav: true, fl: matchMedia('(prefers-reduced-motion: reduce)').matches, ...store.get('opt3', {}) };
const touch = matchMedia('(pointer: coarse)').matches;

const TAPES = { joe: 'JOSEPH BARTOLOZZI', speed: 'DARREN WATKINS JR.', kreek: 'FORREST WALDRON', algo: 'MATEO O ALGO' };
const EXTRA = { case: 'CASE OWEN BAKER (TÚ)', j67: 'JOSEPH BARTOLOZZI, 2167' };
const CLUE = { joe: 'ABRIÓ LA PUERTA. TÚ NO LA ABRAS.', speed: 'EL RUIDO LAS ATRAE. CUIDADO CON EL DINAMO.', kreek: 'LOS CLONES NO TIENEN PULSO: ESCANEA A CUALQUIERA QUE VEAS.', algo: 'SU TRAJE SIGUE CON PULSO. ESCANÉALO Y LEE SU EXPEDIENTE EN EL PUENTE.', case: 'ESA VOZ ES LA TUYA. Y LA CINTA DICE QUE NO SALISTE ILESO.', j67: '¿2167? ESA CINTA TODAVÍA NO SE HA GRABADO.' };
const SCRIPT = {
  intro: ['ODYSSEY-9. 02:40 UTC. Órbita estable.', 'Cinco tripulantes a bordo.'],
  signal: ['ATENCIÓN. Frecuencia no identificada.', 'Origen: el interior de Júpiter.'],
  black: ['Falla total de energía. Compuertas selladas.', 'Tripulantes con vida: uno.', 'Corrección. Cinco.'],
};

/* ---------- Render ---------- */
const canvas = $('c'); let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); } catch { $('play').textContent = 'Tu navegador no tiene WebGL'; throw new Error('Sin WebGL'); }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.autoClear = false; renderer.setPixelRatio(1); renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(74, 1, 0.04, 480); cam.rotation.order = 'YXZ'; scene.add(cam);
const post = new Post(renderer); let W, tx, golden, cent, aby, clones, title, story, horde, acecho, colg, para, fx, crash, jup, tierra, colina, susto, asoma, estudio, oye, sop, negro = 0, esc; // esc: capítulo exterior en curso (Júpiter o la Tierra)
const LV = [[1080, 1, 1, 4], [900, 1, 1, 4], [720, 1, 1, 4], [600, 1, 1, 0], [540, 0, 0, 0], [420, 0, 0, 0]]; let lv = touch ? 2 : 1, ms = 16, lvT = 0;
function resize() {
  const [h, ao, rf, aa] = LV[opt.q === 'auto' ? lv : +opt.q], a = innerWidth / innerHeight, H = Math.min(h, Math.round(innerHeight * devicePixelRatio)) & ~1, w = Math.round(H * a) & ~1;
  renderer.setSize(w, H, false); post.size(w, H, aa); post.q.ao = !!ao; post.q.refl = !!rf; if (W) W.uWet.value = rf ? 1 : 0; cam.aspect = a; cam.fov = a < 1 ? 88 : 74; cam.updateProjectionMatrix(); if (title) { title.cam.aspect = a; title.cam.fov = a < 1 ? 62 : 42; title.cam.updateProjectionMatrix(); }
}
addEventListener('resize', resize);

/* ---------- Estado ---------- */
const g = {
  mode: 'title', t: 0, p: { x: 30, z: 3.95 }, yaw: 0, pitch: 0, eye: 1.62, fwd: V3(0, 0, -1), look: V3(0, 0, -1), cam, act: 0, tapes: new Set(), ammo: 40, hp: 100, wep: 0, hasGun: false, hasScan: false, power: false, steam: false,
  light: true, lightOn: true, bat: 1, flick: 0, san: 1, hurt: 0, st: 1, air: 1, holding: false, hidden: null, crouch: false, noise: { x: 0, z: 0, t: -99, r: 0 }, gl: 0, shake: 0, danger: 0, sec: {}, seenHints: new Set(), finale: 0, seenPro: false,
  hint(k, s) { if (k && this.seenHints.has(k)) return; if (k) this.seenHints.add(k); hintQ.push((touch && TH[k || s]) || s); },
  noiseAt(r, p = this.p) { oye?.oir(r, p); if (r >= this.noise.r || this.t - this.noise.t > 3) Object.assign(this.noise, { x: p.x, z: p.z, t: this.t, r }); },
  jump() { A.sfx('sting', null, 1.1); A.sfx('keys', null, 1.4); frz = 0.28; this.gl = 0.8; flash = opt.fl ? 0 : 0.35; },
  hitSanity(v, by) { this.san -= v; if (this.san <= 0) this.kill(by); },
  wound(by, e) { this.hurt++; this.shake = 1; this.gl = 1; A.sfx('munch', null, 0.9); this.hitSanity(0.25, by); if (this.hurt >= 2) this.kill(by, e); else this.hint(null, 'ESTÁS HERIDO. OTRO ATAQUE ASÍ Y SE ACABA LA CINTA.'); },
  bite(n, by, e) { if (this.mode !== 'play' || this.scene) return; this.hp -= n; this.hpT = 3.5; this.shake = 1; this.gl = 0.7; A.sfx('munch', null, 0.8); if (this.hp <= 0) this.kill(by, e); else if (this.hp < 35) this.hint('hp', 'ALÉJATE Y RESPIRA: TU TRAJE SE REPARA SOLO.'); },
  kill(by, e) { if (this.mode !== 'play') return; die(by, e); },
};
const TH = { hold2: 'NO RESPIRES: MANTÉN «AGUANTAR» HASTA QUE SE VAYA', hold: 'MANTÉN «AGUANTAR»: NO RESPIRES', hide: 'CUANDO SE ACERQUE, MANTÉN «AGUANTAR». NO RESPIRES.', clone: 'NADIE ES QUIEN DICE SER. APÚNTALE Y MANTÉN «ESCANEAR».', abywarn: 'ALGO ENORME VIENE POR EL PASILLO. ESCÓNDETE EN UNA TAQUILLA O BAJO UNA MESA.',
  'SIN LUZ: TOMA PILAS DE LA PARED O GIRA EL DINAMO [R]. HACE RUIDO.': 'SIN LUZ: TOMA PILAS DE LA PARED O MANTÉN «DINAMO». HACE RUIDO.', 'ESCÁNER [2]: MANTÉN ACCIÓN SOBRE UNA FIGURA. EL PITIDO LOS ATRAE.': 'APUNTA A UNA FIGURA Y MANTÉN «ESCANEAR». EL PITIDO LOS ATRAE.' };
const MAG = 40; const hintQ = []; let hintT = 0, frz = 0, frozen = 0, flash = 0, subs = [], subT = 0, tc = 862, save = store.get('save4', null), logs = ['ODYSSEY-9 SYS 4.1', 'ORBITA: NOMINAL', 'TRIP: 5/5', '03:17:00 UTC'];
const say = (k, o) => { const d = A.voice(k, o) || SCRIPT[k].join(' ').length * 0.065, n = SCRIPT[k].join('').length; subs = SCRIPT[k].map((s) => [s, (s.length / n) * d + 0.15]); subT = 0; return d; };
const sub = (s, d = 3, w) => { subs = [[s, d, w]]; subT = 0; };

/* ---------- Entrada ---------- */
const K = {}, press = {}; let locked = false, drag = null, noLock = false;
const MAP = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', ShiftLeft: 'run', ShiftRight: 'run', KeyC: 'crouch', KeyE: 'use', KeyF: 'light', KeyR: 'crank', KeyT: 'tape', Space: 'hold', Digit1: 'w1', Digit2: 'w2', Enter: 'skip' };
addEventListener('keydown', (e) => { if (e.code === 'Escape' && g.mode !== 'title' && noLock) return pause($('menu').hidden); const k = MAP[e.code]; if (!k || !$('menu').hidden) return; e.preventDefault(); if (!e.repeat) press[k] = 1; K[k] = 1; });
addEventListener('keyup', (e) => { const k = MAP[e.code]; if (k) K[k] = 0; });
addEventListener('blur', () => { for (const k in K) K[k] = 0; });
addEventListener('contextmenu', (e) => e.preventDefault());
const lookBy = (dx, dy, s = 1) => { const k = 0.0021 * opt.sens * s; g.yaw -= dx * k; g.pitch = clamp(g.pitch - dy * k, -1.45, 1.4); };
addEventListener('mousemove', (e) => { if (locked) lookBy(e.movementX, e.movementY); else if (drag) { lookBy(e.clientX - drag[0], e.clientY - drag[1], 1.6); drag = [e.clientX, e.clientY]; } });
canvas.addEventListener('mousedown', (e) => { if (touch && e.sourceCapabilities?.firesTouchEvents) return; if (!locked && !noLock) { grab(); return; } if (noLock) drag = [e.clientX, e.clientY]; if (noLock ? e.button === 2 : e.button === 0) { K.fire = 1; press.fire = 1; } });
addEventListener('mouseup', () => { K.fire = 0; drag = null; });
function grab() { if (touch) return; const fail = () => { if (!noLock) { noLock = true; g.hint(null, 'ARRASTRA PARA MIRAR. CLIC DERECHO PARA DISPARAR O ESCANEAR.'); } }; try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(fail); } catch { fail(); } }
document.addEventListener('pointerlockerror', () => { if (!touch && !noLock) { noLock = true; g.hint(null, 'ARRASTRA PARA MIRAR. CLIC DERECHO PARA DISPARAR O ESCANEAR.'); } });
document.addEventListener('pointerlockchange', () => { const w = locked; locked = document.pointerLockElement === canvas; if (w && !locked && ['play', 'prologue', 'jup'].includes(g.mode) && $('menu').hidden) pause(true); });
let runT = 0; const tm = { x: 0, y: 0 }; { // táctil
  let sid = null, lid = null, lp; const st = $('stick'), kn = st.firstElementChild;
  addEventListener('touchstart', (e) => { for (const t of e.changedTouches) { if (t.target !== canvas) continue; if (t.clientX < innerWidth * 0.42 && sid === null) { sid = t.identifier; st.style.left = clamp(t.clientX - 60, 8, innerWidth * 0.42) + 'px'; st.style.top = clamp(t.clientY - 60, 60, innerHeight - 128) + 'px'; st.style.bottom = 'auto'; mv(t); } else if (lid === null) { lid = t.identifier; lp = [t.clientX, t.clientY]; } } }, { passive: true });
  const mv = (t) => { const r = st.getBoundingClientRect(); let x = (t.clientX - r.left - 60) / 50, y = (t.clientY - r.top - 60) / 50; const l = Math.hypot(x, y); K.run = l > 1.08 || runT ? 1 : 0; if (l > 1) { x /= l; y /= l; } tm.x = x; tm.y = y; kn.style.transform = `translate(${x * 35}px,${y * 35}px)`; };
  addEventListener('touchmove', (e) => { for (const t of e.changedTouches) { if (t.identifier === sid) mv(t); else if (t.identifier === lid) { lookBy(t.clientX - lp[0], t.clientY - lp[1], 2.6); lp = [t.clientX, t.clientY]; } } }, { passive: true });
  const up = (e) => { for (const t of e.changedTouches) { if (t.identifier === sid) { sid = null; tm.x = tm.y = 0; K.run = 0; kn.style.transform = ''; } if (t.identifier === lid) lid = null; } }; addEventListener('touchend', up); addEventListener('touchcancel', up);
}

/* ---------- Menús ---------- */
let from = 'title'; const show = (id) => { for (const s of ['title', 'opt', 'ctl', 'pau', 'arc', 'cap', 'est', 'col']) $(s).hidden = s !== id; $('menu').hidden = !id; $('menu').classList.toggle('pz', id !== 'title'); };
let pauT = 0; function pause(on) { if (!['play', 'prologue', 'jup'].includes(g.mode)) return; if (on) { from = 'pau'; show('pau'); document.exitPointerLock?.(); A.suspend(true); const h = $('pau').firstElementChild; h.textContent = '❚❚ PAUSA'; clearTimeout(pauT); if (g.mode === 'play' && g.ch >= 10 && !g.sec.pau) pauT = setTimeout(() => { if ($('pau').hidden) return; g.sec.pau = 1; h.textContent = '❚❚ TE SIGO OYENDO'; }, 7000); } else { clearTimeout(pauT); show(null); A.suspend(false); grab(); } }
for (const [b, s] of [['bOpt', 'opt'], ['bCtl', 'ctl'], ['pOpt', 'opt'], ['pCtl', 'ctl'], ['bArc', 'arc'], ['pArc', 'arc'], ['bCap', 'cap'], ['pCap', 'cap'], ['bEst', 'est'], ['pEst', 'est']]) $(b).onclick = () => { if (s === 'est') A.musicBox(0); show(s); };
for (const b of document.querySelectorAll('.back')) b.onclick = () => { if (!$('est').hidden) { if (estudio.k) estudio.cierra(); if (from === 'pau') A.suspend(true); else A.musicBox(0.5); } show(from); };
// Capítulos: [título, detalle, capítulo interno, x, z, giro, cintas, al empezar, extras]
const PART = { 0: 'Capítulo 1 — La nave', 13: 'Capítulo 2 — Júpiter', 19: 'Capítulo 3 — La Tierra', 24: 'Finales' };
const CAPS = [
  ['La foto del equipo', 'Todos vivos'], ['La señal', 'Joe te lleva a comunicaciones', 3, 31, 9, 0, 0, () => story.say('p1')], ['La llave', 'Mateo metió algo a la nave', 4, 33.8, 9, 1.2, 0, () => story.say('m3')], ['Muere Mateo', 'La llave despierta', 4, 30.6, 8.4, 1, 0, () => story.mateo()],
  ['La metralleta', 'El apagón: ya no estás solo', 6, 32.6, 7, Math.PI, 0, () => big('ACTO 2', '03:17 — El apagón')], ['Muere Joe', 'Alguien toca la puerta', 9, 33.5, 7, -Math.PI / 2, 1], ['Algo en el pasillo', 'Se oyen patas', 10, 35.5, 6, Math.PI / 2, 2, () => story.took('joe')],
  ['Muere Forrest', 'Bahía médica', 10, 9.4, 28, 1.2, 2, 0, { card: 1 }], ['Muere Darren', 'Comedor', 11, 30, 27.6, Math.PI, 3, 0, { fuse: 1 }], ['Te quedas solo', 'La última cinta', 12, 30, 28, Math.PI, 3],
  ['Que vengan todas', 'Resiste en la cápsula', 12, 52.5, 44, Math.PI / 2, 4, () => startFinale()], ['El jefe', 'Abyssal Master Key', 12, 52.5, 44, Math.PI / 2, 4, () => { startFinale(); board.stop(); g.finale.s = 1; const d = doorById.capsule; d.lock = null; d.want = true; }],
  ['La nave cae en Júpiter', 'Cinemática', 12, 52.5, 44, 0, 4, () => startCrash()],
  ...[['Mateo te despierta', 'Toma la radio'], ['¿Quién maneja?', 'En el carrito'], ['El acantilado', 'Hay que saltar'], ['Dos Mateos', 'Solo uno es el verdadero'], ['Mateo se sacrifica', 'Solo cabe uno']].map(([t, d], i) => [t, d, 12, 52.5, 44, 0, 4, () => startJup(i)]),
  ['Joe sale', '17 OCT 2167', 12, 52.5, 44, 0, 4, () => { startCrash(); crash.start(10.9); }],
  ...[['Houston a oscuras', 'Sin arma y con una linterna'], ['Los que esperan', 'Darren y Forrest'], ['Mateo de rodillas', 'No está solo'], ['Joe te busca', 'Corre'], ['Amanecer', 'El final de Houston']].map(([t, d], i) => [t, d, 12, 52.5, 44, 0, 4, () => startTierra(i)]),
  ['Camino al final secreto', 'Juégalo: el expediente #04', 12, 34.4, 7.4, Math.PI, 4, 0, { suit: 1 }], ['Final secreto', 'Verlo directo', 12, 53.5, 44, 0, 4, () => ending(true)],
];
function jump(i) {
  A.init(); A.setVolume(opt.vol); A.suspend(false); A.stopVoice(); A.musicBox(0); show(null); grab(); const [, , ch, x, z, yaw, n, go, sec] = CAPS[i]; if (!ch) return newGame();
  save = { t: ['algo', 'joe', 'kreek', 'speed'].slice(0, n), w: true, s: false, x, z, ch, h: [ch > 6, ch > 6], sec: { t0: 1, hi: 1, pic: 1, ...(ch > 3 && { sig: 1 }), ...(ch > 6 && { arm: 1, fl: 1 }), ...(ch > 10 && { card: 1 }), ...(ch > 11 && { fuse: 1 }), ...(n === 4 && { ant: 1 }), ...sec } }; load(); g.yaw = yaw; g.act = Math.max(g.act, ch > 9 ? 3 : 0); checkpoint(); go && go();
}
$('capL').append(...CAPS.flatMap(([a, b], i) => { const e = document.createElement('button'), t = document.createElement('span'), d = document.createElement('small'); t.textContent = `${i + 1}. ${a}`; d.textContent = b; e.append(t, d); e.onclick = () => jump(i); if (!PART[i]) return e; const h = document.createElement('h3'); h.textContent = PART[i]; const q = document.createElement('button'); q.textContent = PART[i].split(' — ')[0]; q.onclick = () => h.scrollIntoView({ block: 'start' }); $('capQ').append(q); return [h, e]; }));
$('cSkip').onclick = () => (press.use = 1);
$('res').onclick = () => pause(false); $('quit').onclick = () => { A.suspend(false); toTitle(); };
const so = () => { store.set('opt3', opt); A.setVolume(opt.vol); resize(); };
for (const [i, k] of [['oSens', 'sens'], ['oVol', 'vol'], ['oExp', 'exp']]) { $(i).value = opt[k]; $(i).oninput = (e) => { opt[k] = +e.target.value; so(); }; }
$('oQ').value = opt.q; $('oQ').onchange = (e) => { opt.q = e.target.value; so(); }; $('oNav').checked = opt.nav; $('oNav').onchange = (e) => { opt.nav = e.target.checked; so(); }; $('oMic').onchange = async (e) => { const b = e.target; try { await A.micOn(b.checked); $('micS').textContent = b.checked ? 'Listo: si hablas o gritas, te oye. Usa audífonos.' : ''; } catch { b.checked = false; $('micS').textContent = 'Aquí no se pudo usar el micrófono. Si acabas de dar permiso, inténtalo otra vez.'; } if (from === 'pau') A.suspend(true); }; $('oFl').checked = opt.fl; $('oFl').onchange = (e) => { opt.fl = e.target.checked; so(); };
{ // Archivo: todas las grabaciones y fotos
  const vb = new Board($('vb')); let raf = 0, tail = 0; const close = () => { cancelAnimationFrame(raf); clearTimeout(tail); vb.stop(); $('view').hidden = true; if (from === 'pau') A.suspend(true); else A.musicBox(0.5); };
  const open = (k) => { A.init(); A.setVolume(opt.vol); A.suspend(false); $('view').hidden = false; vb.play(k); A.musicBox(0); const f = () => { if (vb.tick()) raf = requestAnimationFrame(f); else if (vb.outro()) tail = setTimeout(close, 14000); else close(); }; f(); };
  for (const k in TAPE) { const b = document.createElement('button'), s = document.createElement('small'), d = Math.round(TAPE[k].z - TAPE[k].a); b.textContent = '► ' + TAPE[k].t; s.textContent = `${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}`; b.append(s); b.onclick = () => open(k); $('arcL').append(b); }
  for (const k in PHOTO) { const b = document.createElement('button'), i = new Image(); i.src = IMG[k]; i.alt = PHOTO[k][0]; b.append(i); b.onclick = () => { $('view').hidden = false; const f = document.createElement('figure'), c = document.createElement('b'), t = document.createElement('span'); c.textContent = PHOTO[k][0]; t.textContent = PHOTO[k][1]; f.append(i.cloneNode(), c, t); $('vb').hidden = false; $('vb').className = ''; $('vb').replaceChildren(f); }; $('arcP').append(b); }
  $('vx').onclick = close;
}
$('play').onclick = () => { A.init(); A.setVolume(opt.vol); show(null); newGame(); grab(); };
$('cont').onclick = () => { A.init(); A.setVolume(opt.vol); show(null); load(); grab(); };

function toTitle() { if (view.parent !== cam) leaveJup(); g.mode = 'title'; susto.stop(); para.reset(); A.place(''); A.level('viento', 0.22); A.level('coro', 0.07); A.stopVoice(); subs = []; $('hud').hidden = $('touch').hidden = true; board.stop(); $('pic').hidden = true; $('fed').hidden = true; $('big').textContent = ''; from = 'title'; show('title'); save = store.get('save4', null); $('cont').hidden = !save; document.exitPointerLock?.(); A.musicBox(0.5); for (const l of ['rumble', 'air', 'static', 'hum', 'dread', 'whine']) A.level(l, l === 'rumble' ? 0.5 : 0); }

/* ---------- Partida ---------- */
let flashL, flashT, gunV, miniV, scanV, view, recoil = 0, cyl = 0, bob = 0, stepD = 0, vel = 0, mvx = 0, mvz = 0, fast = 0, lagX = 0, lagY = 0, pYaw = 0, pPit = 0, pro = 0, proF = {}, dead = 0, killer = null, killBy = '', fin = null, cur = null, holdT = 0, scan = null, beepT = 0, musicV = 0, creakT = 8, cabT = 20, crankT = 0, thr = 0, hbT = 0, flV = V3(0, 0, -1), kLight;

function reset() {
  leaveJup(); susto.stop(); asoma.reset(16); oye.reset(); sop.reset(); W.sana(); Object.assign(g, { act: 0, tapes: new Set(), ammo: MAG, mini: 0, hp: 100, hpT: 0, wep: 0, hasGun: false, hasScan: false, power: true, steam: false, light: false, bat: 1, san: 1, hurt: 0, st: 1, air: 1, hidden: null, finale: 0, sec: {}, seenHints: new Set(), yaw: 0, pitch: 0, eye: 1.25, gl: 0 });
  for (const d of DOORS) { d.want = false; d.open = 0; }  W.steamWall.on = false; W.steams.wall.material.uniforms.uOn.value = 0; W.lever.rotation.x = 2.4; horde.clear(); acecho.away(14); relo = 0; $('boss').hidden = true;  W.walker.visible = false; W.items.gun.visible = W.items.scanner.visible = true; for (const k in TAPES) W.items['tape_' + k].visible = k !== 'algo'; for (const k in EXTRA) W.items['tape_' + k].visible = true; board.stop(); $('pic').hidden = true; g.last = null; runT = K.crouch = 0;
  for (const f of W.floats) { f.m.position.copy(f.base); f.m.rotation.set(0, 1, 0); } clearFoes(); for (const m of clones.ms) m.visible = false; g.roll = g.shake = 0; $('cSkip').hidden = true; W.crtFile = null; hintQ.length = 0; hintT = 0; timers.length = 0; bigT = 0; subs = []; frozen = frz = 0; g.ch = 0; story.reset(); story.music = 0; story.busy = false; $('hud').hidden = false; $('touch').hidden = !touch; document.body.classList.toggle('tch', touch); $('big').textContent = ''; $('fed').hidden = true;
}
function clearFoes(cd = 0) { golden.away(38 + cd); cent.away(16 + cd); aby.away(30 + cd); oye.away(20 + cd); if (clones.state !== 'away') clones.gone(); clones.cd = 12 + cd; }
function newGame() {
  reset(); g.mode = 'play'; g.p.x = 30.2; g.p.z = 9.3; g.eye = 1.6; tc = 862; story.on = null; story.mode('normal'); logs = ['ODYSSEY-9 SYS 4.1', 'ORBITA: NOMINAL', 'TRIP: 5/5', '02:40:00 UTC']; story.stage(0); store.set('save4', null); save = null; A.musicBox(0); calmOn();
  g.hint(null, touch ? 'IZQUIERDA: MOVERTE (ESTIRA PARA CORRER). DERECHA: MIRAR.' : 'WASD: MOVERTE   E: USAR   ESC: PAUSA'); later(0.2, () => big('ACTO 1', '14 AGO 2011 — Todos a bordo', 2.2));
}
const calmOn = () => { A.place('nave'); A.level('rumble', 0.4); A.level('hum', 0.045); A.level('air', 0.15); A.level('static', 0); A.level('hiss', 0.004); A.level('dread', 0); };
function checkpoint() { save = { t: [...g.tapes], a: g.ammo, w: g.power, s: g.steam, x: g.p.x, z: g.p.z, sec: { ...g.sec }, ch: g.ch, h: [g.hasGun, g.hasScan] }; store.set('save4', save); }
function load() {
  const h = g.seenHints; reset(); if (save) { g.seenHints = h; g.tapes = new Set(save.t); g.ammo = MAG; g.power = save.w; g.steam = save.s; g.p.x = save.x; g.p.z = save.z; g.sec = { ...save.sec }; }
  const ch = save?.ch ?? 0; [g.hasGun, g.hasScan] = save?.h || [false, false]; g.wep = g.hasGun ? 1 : g.hasScan ? 2 : 0; g.light = ch >= 6; g.eye = 1.6; W.items.gun.visible = !g.hasGun; W.items.scanner.visible = !g.hasScan; if (g.power) W.lever.rotation.x = 2.4; if (!g.steam) { W.steamWall.on = false; W.steams.wall.material.uniforms.uOn.value = 0; } for (const k in TAPES) W.items['tape_' + k].visible = !g.tapes.has(k) && k !== 'algo';  g.last = [...g.tapes].pop() || null; if (g.sec.file) W.crtFile = FILE; g.mode = 'play'; story.on = null; story.mode(ch < 6 ? 'normal' : 'red'); clearFoes(6); story.stage(ch); ch < 6 ? calmOn() : bedOn(); if (ch === 9) story.enter(9); if (ch === 6 && g.hasGun && !g.sec.arm) story.armed(); if (save?.tie != null) startTierra(save.tie); else if (save?.jup != null) startJup(save.jup);
}
const bedOn = () => { A.place('nave'); A.level('rumble', 0.55); A.level('air', 0.12); A.level('hum', 0.02); A.level('static', 0); A.level('hiss', 0.007); A.level('dread', 0.02); };
const FILE = ['EXP. #04  [REDACTED]', 'NOMBRE: MATEO "O.ALGO"', 'MASA CORP: 0.0 KG', 'TRAJE: SELLADO/VACIO', 'PULSO: 72 BPM', '-- NOTA FEDERAL --', 'SUJETO #01 (CDTE)', 'FALLECIDO 03:17 UTC', 'REEMPLAZADO 03:17 UTC'];

const objective = () => (g.finale ? (g.finale.s === 2 ? 'ACABA CON ELLA' : 'RESISTE') : sop.lie ? 'YA ESTÁS MUERTO' : horde.busy ? 'HAY ALGO CONTIGO' : oye.on ? (g.hidden ? 'NO HAGAS RUIDO' : 'TE OYÓ. ESCÓNDETE') : sop.texto || story.goal());
const board = new Board($('tape')); let picT = 0, picAt = null;
function playTape(k, from) { g.last = k; A.sfx('tape'); subs = []; board.play(k, from); g.noiseAt(5); clueK = g.sec['c_' + k] ? null : k; g.sec['c_' + k] = 1; }
let clueK = null;
function showPic(k) { subs = []; const f = $('pic'), cap = CREW[k] && k !== 'case' && !g.dead?.[k] ? `${CREW[k].r} — status: ACTIVE` : PHOTO[k][1]; f.hidden = false; f.querySelector('img').src = IMG[k]; f.querySelector('b').textContent = PHOTO[k][0]; f.querySelector('span').textContent = cap; picT = 7; picAt = { x: g.p.x, z: g.p.z }; A.sfx('suit', null, 2); }
function takeTape(k) { // la muerte ya se vivió en directo; la cinta queda para repetirla
  g.tapes.add(k); g.last = k; W.items['tape_' + k].visible = false; A.sfx('tape', null, 1.4); const n = g.tapes.size; big(`GRABADORA ${n} DE 4`, TAPES[k]); g.hint(null, touch ? 'TOCA EL BOTÓN DE CASETE PARA VOLVER A OÍRLA' : '[T] VOLVER A OÍRLA');
  if (n === 2) aby.cd = 40; if (k === 'joe') clones.cd = 22; story.took(k); checkpoint();
}
const timers = []; const later = (s, f) => timers.push([s, f]); let bigT = 0; const big = (a, b, d = 3.2) => { const e = $('big'); e.textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; e.append(s); } bigT = d; };

/* Interacciones */
const I = []; function setup() {
  const it = (o) => I.push(Object.assign(Object.create(o), { r: o.r ?? 2, hold: o.hold ?? 0 })), at = (o) => o.position;
  it({ p: at(W.items.gun), s: 'TOMAR METRALLETA', r: 2.6, w: 0.06, on: () => g.ch >= 6 && !g.hasGun, fn() { g.hasGun = g.hasScan = true; g.wep = 1; g.ammo = MAG; g.light = true; W.items.gun.visible = W.items.scanner.visible = false; A.sfx('locker', null, 1.5); g.act = 2; clearFoes(); g.hint(null, touch ? 'MANTÉN «DISPARAR». RECARGA SOLA.' : 'MANTÉN CLIC PARA DISPARAR. RECARGA SOLA.'); story.armed(); } });
  for (const k in TAPES) if (k !== 'algo') it({ p: at(W.items['tape_' + k]), s: 'RECUPERAR GRABADORA — ' + TAPES[k], on: () => !g.tapes.has(k) && g.dead?.[k], fn: () => takeTape(k), r: 2.2 });
  it({ p: V3(32.1, 1.5, 10.0), s: 'REVISAR EL TRAJE DE MATEO', hold: 0.6, r: 2.2, on: () => g.ch >= 6 && !g.tapes.has('algo'), fn() { sub('Está vacío. Sellado por dentro.', 3); later(0.2, () => takeTape('algo')); W.items.tape_algo.visible = true; } });
  it({ p: at(W.items.valve), s: 'CERRAR VÁLVULA', hold: 3.5, on: () => g.steam && g.ch === 7, tick(dt) { W.items.valve.rotation.z += dt * 2.5; if (Math.random() < dt * 5) A.sfx('creak', W.items.valve.position, 0.5); g.noiseAt(13); }, fn() { g.steam = false; W.steamWall.on = false; A.sfx('steam', V3(55, 1, 31), 2); story.go(8); } });
  it({ p: at(W.items.breaker), s: 'SUBIR DISYUNTOR', hold: 1.2, on: () => !g.power && g.ch === 8, fn() { g.power = true; W.lever.rotation.x = 2.4; A.sfx('bang', W.items.breaker.position, 0.8); g.flick = 0.6; g.noiseAt(20); story.go(9); logs.push('AUX: EN LINEA', 'NICHO COM: ABIERTO'); g.hint(null, 'ENERGÍA AUXILIAR: NICHO DE COMUNICACIONES ABIERTO, JUNTO AL PUENTE.'); } });
  it({ p: V3(35.3, 1.1, 9.7), s: 'LEER EXPEDIENTE #04', hold: 1.5, on: () => g.tapes.has('algo') && !g.sec.file, fn() { if (!g.sec.suit) { A.sfx('locked'); sub('ACCESO DENEGADO. FALTA PULSO DEL ESPECIALISTA #04.', 4); return; } g.sec.file = 1; W.crtFile = FILE; A.sfx('bad'); subs = [['«Sujeto #01, comandante. Fallecido a las 03:17 UTC.»', 4], ['«Reemplazado a las 03:17 UTC.»', 4]]; subT = 0; checkpoint(); } });
  it({ p: V3(56, 1.1, 44), s: 'INSERTAR LAS 4 CINTAS Y TRANSMITIR', hold: 0.8, r: 2.4, on: () => g.tapes.size === 4 && !g.finale, fn: startFinale });
  it({ p: V3(53.5, 1.3, 41.2), s: 'SOLTAR LOS ANCLAJES: CAER A JÚPITER', hold: 5, r: 2.4, on: () => g.sec.self && !g.finale && g.tapes.size === 4, tick() { g.shake = 0.3; }, fn: () => ending(true) });
  for (const o of sop.its) it(o);
  for (const k in EXTRA) it({ p: at(W.items['tape_' + k]), s: 'TOMAR CINTA — ' + EXTRA[k], r: 2.2, on: () => W.items['tape_' + k].visible, fn() { g.sec['x_' + k] = 1; W.items['tape_' + k].visible = false; big('CINTA EXTRA', EXTRA[k]); playTape(k); checkpoint(); } });
  for (const f of W.photos) it({ p: f.p, s: 'VER FOTO', r: 2, w: -0.12, on: () => $('pic').hidden, fn: () => showPic(f.k) });
  for (const d of DOORS) it({ p: V3(d.wx, 1.3, d.wz), r: 2.3, door: d, get s() { return d.lock ? { gun: 'SELLADA: TOMA LA METRALLETA', power: 'SIN ENERGÍA AUXILIAR', joe: 'JOE SE ENCERRÓ POR DENTRO', kreek: 'FORREST ESTÁ ADENTRO. NO ABRE.', card: 'FALTA LA TARJETA MÉDICA', fuse: 'SIN ENERGÍA: FALTA UN FUSIBLE', ant: 'ENCIENDE LA ANTENA PRIMERO', scene: 'NO ABRE', tapes: `BLOQUEADA: ${g.tapes.size}/4 CINTAS`, fin: 'BLOQUEADA' }[d.lock] : d.want ? 'CERRAR' : 'ABRIR'; }, on: () => !(d.want && Math.abs(d.ns ? g.p.z - d.wz : g.p.x - d.wx) < 0.45), fn() { if (d.lock) { A.sfx('locked', { x: d.wx, z: d.wz }); return; } d.want = !d.want; A.sfx('door', { x: d.wx, z: d.wz }, 1); g.noiseAt(5); } });
  for (const h of W.hides) it({ p: V3(h.x, h.kind === 'locker' ? 1.3 : 0.7, h.z), r: h.kind === 'locker' ? 1.7 : 2, w: -0.15, s: h.kind === 'locker' ? 'ESCONDERTE EN LA TAQUILLA' : 'METERTE DEBAJO', on: () => g.act > 0 && !h.roto, fn() { g.hidden = h; g.wasLight = g.light; g.light = false; g.back = { x: g.p.x, z: g.p.z }; g.p.x = h.x; g.p.z = h.z; g.yaw = h.ry + Math.PI; g.pitch = 0; A.sfx('locker', null, 0.7); g.hint('hide', 'LINTERNA APAGADA. MANTÉN [ESPACIO] CUANDO ESTÉ CERCA.'); } });
}
function setup2() { story.setup((o) => I.push({ r: 2, hold: 0, ...o })); }
function findI() { let b = null, bs = 0.74; for (const i of I) { const dx = i.p.x - cam.position.x, dy = i.p.y - cam.position.y, dz = i.p.z - cam.position.z, d = Math.hypot(dx, dy, dz); if (Math.hypot(dx, dz) > i.r || !i.on()) continue; const dot = (dx * g.look.x + dy * g.look.y + dz * g.look.z) / d + (i.w || 0) + (i.door ? 0.02 + Math.max(0, 1.4 - Math.hypot(dx, dz)) * 0.35 : 0); if (dot > bs) { bs = dot; b = i; } } return b; }

/* ---------- Bucle principal de juego ---------- */
function move(dt) {
  if (g.hidden) {
    const h = g.hidden; vel = mvx = mvz = 0; g.yaw = h.ry + Math.PI + clamp(angDiff(g.yaw, h.ry + Math.PI), -0.75, 0.75); g.pitch = clamp(g.pitch, -0.35, 0.35); g.eye = damp(g.eye, h.y, 8, dt); const o = h.kind === 'locker' ? 0.4 : 0.45; g.p.x = h.x + Math.sin(h.ry) * o; g.p.z = h.z + Math.cos(h.ry) * o; if (oye.lock) press.use = 0; if (press.use) { g.p.x = g.back.x; g.p.z = g.back.z; g.hidden = null; g.light = g.wasLight && g.bat > 0; A.sfx('locker', null, 0.6); press.use = 0; } return; }
  if (oye.lock) { vel = mvx = mvz = 0; g.eye = damp(g.eye, 1.62, 9, dt); const q = oye.mira; if (q) { g.yaw += angDiff(Math.atan2(g.p.x - q[0], g.p.z - q[1]), g.yaw) * Math.min(1, dt * 9); g.pitch = damp(g.pitch, q[2], 7, dt); } return; }
  let x = (K.r ? 1 : 0) - (K.l ? 1 : 0) + tm.x, z = (K.b ? 1 : 0) - (K.f ? 1 : 0) + tm.y; const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; }
  g.crouch = !!K.crouch; const run = K.run && l > 0.1 && !g.crouch && g.st > 0.02 && !K.crank; g.st = clamp(g.st + (run ? -dt / 14 : dt / 5)); const sp = (g.scene ? 0.35 : 1) * (g.crouch ? 1.4 : run ? 5.1 : 3.1) * (g.hurt ? 0.93 : 1) * (K.crank ? 0.6 : 1); { const s = Math.sin(g.yaw), c = Math.cos(g.yaw), k = l > 0.05 ? 11 : 14; mvx = damp(mvx, (x * c + z * s) * sp, k, dt); mvz = damp(mvz, (z * c - x * s) * sp, k, dt); } fast = damp(fast, run ? 1 : 0, 6, dt);
  if (Math.hypot(mvx, mvz) > 0.05) { const ox = g.p.x, oz = g.p.z; g.p.x += mvx * dt; g.p.z += mvz * dt; collide(g.p); const d = Math.hypot(g.p.x - ox, g.p.z - oz); vel = damp(vel, d / dt, 14, dt); if (d / dt < 0.3) mvx = mvz = 0; bob += d * 3.4; stepD += d; if (stepD > (run ? 1.05 : 0.78)) { stepD = 0; A.sfx('step', null, g.crouch ? 0.12 : run ? 0.8 : 0.38); if (Math.random() < 0.4) A.sfx('suit', null, 0.8); g.noiseAt(run ? 11 : g.crouch ? 1 : 4); if (!g.crouch && W.vidM.visible && W.vid.some((v) => D(v, g.p) < 0.62)) { A.sfx('clatter', null, 0.7); A.sfx('crack', null, 0.5); oye.oir(13, g.p, 0.3); g.hint('vidrio', touch ? 'VIDRIO ROTO: PASA AGACHADO O RODÉALO.' : 'VIDRIO ROTO: PASA AGACHADO [C] O RODÉALO.'); } } }
  else { vel = damp(vel, 0, 14, dt); collide(g.p); } g.eye = damp(g.eye, g.crouch ? 0.95 : 1.62, 9, dt);
}
function tools(dt) {
  if (press.light && g.act > 0) { if (g.bat > 0 || g.light) { g.light = !g.light; A.sfx('sw', null, 0.7); } else { A.sfx('dry', null, 0.4); g.hint(null, 'SIN LUZ: TOMA PILAS DE LA PARED O GIRA EL DINAMO [R].'); } }
  if (g.light) { g.bat -= dt / 150; if (g.bat <= 0) { g.bat = 0; g.light = false; A.sfx('sw'); g.hint(null, 'SIN LUZ: TOMA PILAS DE LA PARED O GIRA EL DINAMO [R]. HACE RUIDO.'); } }
  if (K.crank && g.act > 0) { g.bat = Math.min(1, g.bat + dt * 0.13); crankT -= dt; if (crankT <= 0) { crankT = 0.24; A.sfx('crank', null, 0.75); g.noiseAt(15); } }
  g.flick = Math.max(0, g.flick - dt); const nr = Math.max(0, thr - 0.35), bl = g.flick > 0 ? (Math.random() < 0.5 ? 0 : 0.35) : Math.random() < nr * 0.35 ? 0.2 : g.bat < 0.15 && Math.random() < 0.12 ? 0.3 : 1; g.lightOn = g.light || g.ch < 6; { let d = g.mode === 'dead' ? 0.6 : 9; for (const e of [...horde.list, acecho, clones, oye]) if (e.state !== 'away') d = Math.min(d, D(e, g.p)); if (acecho.m.visible) d = Math.min(d, Math.hypot(acecho.m.position.x - g.p.x, acecho.m.position.z - g.p.z)); if (colg.m.visible) d = 0.9; g.agc = damp(g.agc ?? 1, d < 0.75 ? 0.17 : d < 1.6 ? 0.2 : clamp(0.2 + (d - 1.6) * 0.28), 18, dt); } flashL.userData.k = g.light ? bl * g.agc : 0; // la cámara baja la ganancia si tienes algo encima
 
  const want = K.hold && g.air > 0 && !g.spent; if (want && !g.holding) A.sfx('gasp', null, 0.5); if (!want && g.holding) A.sfx('gasp', null, g.air < 0.1 ? 1.2 : 0.7); if (K.hold && g.air <= 0 && !g.spent) { g.spent = true; g.noiseAt(5); } if (!K.hold) g.spent = false; g.holding = !!want; g.air = clamp(g.air + (g.holding ? -dt / 14 : dt / 5));
  if (press.w1 && g.hasGun) { g.wep = 1; A.sfx('sw', null, 0.5); } if (press.w2 && g.hasScan) { g.wep = 2; A.sfx('sw', null, 0.5); }
  relo = Math.max(0, relo - dt); fireT -= dt; if (relo > 0 && relo < 0.35 && g.ammo < MAG) { g.ammo = MAG; A.sfx('locker', null, 0.9); }
  if (g.wep === 1 && g.hasGun && !g.hidden && !g.scene && !oye.lock) { if (g.ammo <= 0 && !relo) { relo = 1; A.sfx('dry', null, 1); } if (g.mini) { relo = 0; g.ammo = MAG; } else if (K.fire && !relo && fireT <= 0) shoot(); }
  gunFx(dt, g.mini && K.fire && g.wep === 1 && !g.hidden && g.mode === 'play'); scanner(dt);
}
function gunFx(dt, on) {
  { const w = spin > 0.12; if (on && !spun) A.sfx('spin', null, 0.9); if (!on && spun && w) A.sfx('spinoff', null, 0.8); spun = on; spin = clamp(spin + (on ? dt * 3.6 : -dt * 1.3)); miniV.userData.rotor.rotation.z += spin * dt * 34; if (on && spin > 0.75) { fireT = Math.max(fireT, -dt); while (fireT <= 0) shoot(); } }
  lit -= dt; gunV.userData.muzzle.visible = !g.mini && fireT > 0.05 && recoil > 0.5; miniV.userData.muzzle.visible = !!g.mini && lit > 0; if (g.mini) { miniV.userData.muzzle.scale.setScalar(0.3 + Math.random() * 0.1); miniV.userData.belt.position.x = lit > 0 ? Math.sin(g.t * 60) * 0.002 : 0; }
  recoil = Math.max(0, recoil - dt * 2.2);
}
// Botones táctiles
const setT = (b, t) => { const e = b.lastElementChild; if (e.textContent !== t) e.textContent = t; };
{
  const hold = (id, f) => { const b = $(id); let k = null; const up = () => { if (k) K[k] = 0; k = null; b.classList.remove('on'); };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* sin captura */ } b.classList.add('on'); k = f(); if (k) { K[k] = 1; press[k] = 1; } }); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, up); };
  hold('act', () => 'use'); hold('bFire', () => (g.hidden ? 'hold' : 'fire')); hold('bLight', () => 'light'); hold('bCrank', () => 'crank'); hold('bTapes', () => 'tape'); hold('bSwap', () => (g.wep === 1 ? 'w2' : 'w1'));
  { const b = $('bFire'); let q = null; b.addEventListener('pointerdown', (e) => (q = [e.clientX, e.clientY])); b.addEventListener('pointermove', (e) => { if (!q) return; lookBy(e.clientX - q[0], e.clientY - q[1], 2.2); q = [e.clientX, e.clientY]; }); for (const v of ['pointerup', 'pointercancel']) b.addEventListener(v, () => (q = null)); }
  const tog = (id, f) => $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); f(); });
  tog('bRun', () => { runT = runT ? 0 : 1; K.run = runT; if (runT) K.crouch = 0; }); tog('bCrouch', () => { K.crouch = K.crouch ? 0 : 1; if (K.crouch) runT = K.run = 0; });
  $('tp').addEventListener('pointerdown', (e) => { e.preventDefault(); pause(true); });
}
function pads() {
  const J = g.mode === 'jup'; $('bFire').classList.toggle('jp', J); if (J) { for (const i of ['bSwap', 'bLight', 'bCrank', 'bRun', 'bCrouch', 'bTapes']) $(i).classList.add('off'); for (const k of ['off', 'scan', 'hold', 'dim']) $('bFire').classList.remove(k); setT($('bFire'), 'DISPARAR'); const a = $('act').classList, u = esc.canUse; a.remove('off', 'dim'); a.toggle('go', !!esc.prompt); setT($('act'), u ? esc.useLabel || 'SUBIR' : 'SALTAR'); if (E4()) { a.add('off'); $('bFire').classList.toggle('off', !esc.armed); $('bFire').classList.toggle('dim', !!esc.jam); $('bRun').classList.remove('off'); $('bRun').classList.toggle('on', !!K.run); } return; }
  const p = g.mode === 'play', c = (id, k, v) => $(id).classList.toggle(k, !!v), h = p && g.hidden, scan = g.wep === 2, seen = p && !h && clones.state === 'stand' && D(clones, g.p) < 8 && los(g.p.x, g.p.z, clones.x, clones.z);
  c('bFire', 'off', !p || !(g.hasGun || g.hasScan)); c('bFire', 'scan', scan && !h); c('bFire', 'hold', h); setT($('bFire'), h ? 'AGUANTAR' : scan ? 'ESCANEAR' : 'DISPARAR'); c('bFire', 'dim', p && !h && !scan && relo > 0);
  c('bSwap', 'off', !p || h || !(g.hasGun && g.hasScan)); setT($('bSwap'), scan ? 'ARMA' : 'ESCÁNER'); c('bSwap', 'hot', seen && !scan);
  c('bLight', 'off', !p || !g.act); c('bLight', 'on', g.light); c('bCrank', 'off', !p || !g.act); c('bCrank', 'hot', g.bat < 0.3); c('bRun', 'off', !p || h); c('bCrouch', 'off', !p || h); c('bRun', 'on', K.run); c('bCrouch', 'on', K.crouch); c('bTapes', 'off', !p || !g.last); c('bTapes', 'on', board.k);
  const sk = false; c('act', 'off', !p && !sk); c('act', 'go', p && (h || cur)); c('act', 'dim', p && !h && !cur); setT($('act'), sk ? 'SALTAR' : h ? 'SALIR' : cur?.door && !cur.door.lock ? (cur.door.want ? 'CERRAR' : 'ABRIR') : 'USAR');
}
const RATE = 0.088; let fireT = 0, relo = 0, spin = 0, spun = false, lit = 0, shots = 0; const mz = V3(), hz = V3();
function shoot() { // ráfaga con ayuda de puntería: gana la figura más cercana al centro
  const M = g.mini; fireT = M ? fireT + 0.045 : RATE; shots++; lit = 0.13; if (!M) g.ammo--; recoil = 1; A.sfx(M ? 'mini' : 'smg', null, M ? 0.75 : 0.8); g.shake = Math.max(g.shake, M ? 0.07 : 0.12); if (!M) g.pitch = clamp(g.pitch + 0.0035, -1.4, 1.3); if (g.mode === 'jup') { const [q, h] = esc.hitscan(1); (M ? miniV : gunV).userData.muzzle.getWorldPosition(mz); if (h) hitT = 0.1; if (shots % 2) esc.fx.tracer(mz, q); return; } g.noiseAt(14); const R = touch ? 0.95 : 0.6; let b = null, bd = 26;
  for (const e of [...horde.list, acecho, oye, aby, cent, golden, clones]) { if (e.state === 'away') continue; const dx = e.x - g.p.x, dz = e.z - g.p.z, f = dx * g.fwd.x + dz * g.fwd.z, l = Math.abs(dx * g.fwd.z - dz * g.fwd.x); if (f > 0.2 && f < bd && l < R + f * 0.03 && los(g.p.x, g.p.z, e.x, e.z)) { b = e; bd = f; } }
  let d = bd; if (!b) { d = 0.6; while (d < 24 && los(g.p.x, g.p.z, g.p.x + g.look.x * d, g.p.z + g.look.z * d) && cam.position.y + g.look.y * d > 0.05 && cam.position.y + g.look.y * d < 2.75) d += 0.3; }
  (M ? miniV : gunV).userData.muzzle.getWorldPosition(mz); if (M && shots % 2) { const e = miniV.getWorldPosition(new THREE.Vector3()); fx.burst(e.x, e.y, e.z, 1, 1.6, [1.1, 0.7, 0.2]); } hz.copy(cam.position).addScaledVector(g.look, d); if (b) { hz.set(b.x, 1.5, b.z); hitT = 0.1; b.shot(g, 1); if (touch) g.yaw += clamp(angDiff(Math.atan2(g.p.x - b.x, g.p.z - b.z), g.yaw), -0.05, 0.05) * 0.22; } else fx.burst(hz.x, hz.y, hz.z, 3, 2); if (shots % 2) fx.tracer(mz, hz);
}
let hitT = 0;
function scanner(dt) {
  const on = g.wep === 2 && K.fire && !g.hidden; let tgt = null;
  if (on) { const c = (o, n) => ({ x: o.x, z: o.z, n }); const L = [...(clones.state === 'stand' ? [c(clones, 'clone')] : []), ...Object.values(W.bodies).filter((b) => b.m.visible).map((b) => c(b, 'cad')), ...(g.ch >= 6 ? [{ x: 32.1, z: 10.2, n: 'suit' }] : []), ...Object.values(story.c.crew).filter((b) => b.m.visible).map((b) => c(b, 'vivo'))]; let bd = 9; for (const o of L) { const dx = o.x - g.p.x, dz = o.z - g.p.z, d = Math.hypot(dx, dz); if (d < bd && (dx * g.fwd.x + dz * g.fwd.z) / d > (d < 2.5 ? 0.85 : 0.955) && los(g.p.x, g.p.z, o.x, o.z)) { tgt = o; bd = d; } } if (g.sec.file && g.pitch < -0.95) tgt = { x: g.p.x, z: g.p.z, n: 'self' };
    beepT -= dt; if (beepT <= 0) { beepT = tgt ? lerp(0.5, 0.12, scan?.k || 0) : 0.8; A.sfx('beep', null, 0.8); g.noiseAt(9); } }
  if (!on || !tgt) { if (scan && !scan.done) scan = null; if (!on && scan?.done && (scan.done -= dt) <= 0) scan = null; } else if (!scan || (scan.n !== tgt.n && !scan.done)) scan = { n: tgt.n, k: 0 };
  if (on && tgt && scan && !scan.done) { scan.k += dt / 1.7; if (scan.k >= 1) { scan.done = 3.5; const r = { clone: ['00 BPM', 'ADN HUMANO: COPIA', '¡CLON!', 'bad'], cad: ['00 BPM', 'TEJIDO FRÍO', 'CADÁVER', 'bad'], vivo: ['88 BPM', 'ADN: COINCIDE', 'HUMANO', 'good'], suit: ['72 BPM', 'MASA: 0.0 KG', 'HUMANO', 'good'], self: ['00 BPM', 'CDTE. CASEOH', '¡CLON!', 'bad'] }[scan.n]; scan.r = r; A.sfx(r[3]);
    if (scan.n === 'clone') { clones.expose(); g.san = Math.min(1, g.san + 0.08); } if (scan.n === 'suit' && !g.sec.suit) { g.sec.suit = 1; sub('El traje está vacío. Y tiene pulso.', 4); if (g.tapes.has('algo')) checkpoint(); } if (scan.n === 'self' && !g.sec.self) { g.sec.self = 1; subs = [['Cero pulsaciones.', 3], ['Llevas sin respirar desde las 03:17.', 4], ['En la cápsula hay otra palanca.', 4]]; subT = 0; g.gl = 1; A.sfx('drone', null, 1.5); checkpoint(); } } }
  if (g.wep === 2 && (g.frame & 3) === 0) { const { g: c, w, h } = scanV.tex.userData; c.fillStyle = 'rgba(2,20,9,.7)'; c.fillRect(0, 0, w, h); c.fillStyle = c.strokeStyle = scan?.r?.[3] === 'bad' ? '#ff5a3c' : '#66ffa0'; c.lineWidth = 3; c.font = 'bold 26px monospace'; c.fillText('BIO-SCAN', 12, 32); if (scan?.done) { c.font = 'bold 56px monospace'; c.fillText(scan.r[0], 12, 104); c.font = '21px monospace'; c.fillText(scan.r[1], 12, 146); c.font = 'bold 42px monospace'; c.fillText(scan.r[2], 12, 210); } else { c.beginPath(); for (let x = 0; x < w; x += 4) { const q = ((x / w) * 3 + g.t * 1.3) % 1; c.lineTo(x, 130 + (scan ? (q > 0.45 && q < 0.55 ? Math.sin(q * 62) * 34 : 0) * (scan.n === 'suit' ? 1 : 0.18) : 0) + (Math.random() - 0.5) * 5); } c.stroke(); c.font = '22px monospace'; c.fillText(on ? (tgt ? 'LEYENDO ' + Math.floor((scan?.k || 0) * 100) + '%' : 'SIN OBJETIVO') : 'EN ESPERA', 12, 226); } scanV.tex.needsUpdate = true; }
}
/* Flecha guía: primer tramo del camino al objetivo */
let navT = 0, navP = null, navD = 0;
const target = () => (g.finale || g.hidden ? null : sop.meta || story.target());
function guide(dt) {
  navT -= dt; if (navT <= 0) { navT = 0.4; const t = opt.nav && target(); navP = null; if (t) { const l = path(g.p.x, g.p.z, t.x, t.z); navD = l.length * 2; if (l.length < 3) { navP = t; navD = Math.hypot(t.x - g.p.x, t.z - g.p.z); } else for (const q of l.slice(0, 7)) if (!navP || paso(g.p.x, g.p.z, q[0], q[1])) navP = { x: q[0], z: q[1] }; } $('nav').style.opacity = navP && $('tape').hidden ? 1 : 0; if (navP) set($('nav').lastElementChild, Math.round(navD) + ' m'); }
  if (navP) $('nav').firstElementChild.style.transform = `rotate(${angDiff(g.yaw, Math.atan2(-(navP.x - g.p.x), -(navP.z - g.p.z)))}rad)`;
}
function play(dt) {
  guide(dt); if (press.tape) { if (board.k) board.stop(); else if (g.last) playTape(g.last); else g.hint(null, 'AÚN NO TIENES NINGUNA GRABACIÓN.'); }
  if (picT > 0) { picT -= dt; if (picT <= 0 || (picT < 6.4 && press.use) || D(picAt, g.p) > 0.8) { picT = 0; $('pic').hidden = true; press.use = 0; } }
  move(dt); tools(dt);
  cur = g.hidden ? null : findI(); if (cur) { if (cur.hold) { if (K.use) { holdT += dt; cur.tick?.(dt); if (holdT >= cur.hold) { holdT = 0; K.use = 0; cur.fn(); } } else holdT = 0; } else if (press.use) cur.fn(); } else holdT = 0;
  // Amenazas
  if (g.mode !== 'play') return; story.update(dt); if (g.ch >= 6 && !g.scene) { for (const [k, e] of [['golden', golden], ['cent', cent], ['aby', aby], ['clones', clones]]) if ((e.state !== 'away' || story.turn === k) && !(g.finale && e === aby)) e.update(dt, g); oye.update(dt, g, { ok: !horde.busy && sop.ev !== 'aire' && !sop.al && !story.fx && !story.busy && !board.k && !asoma.on && [golden, aby, cent, clones, acecho].every((e) => e.state === 'away') && (!story.turn || story.turn === 'oye'), pelea: horde.busy, aire: sop.ev === 'aire', fuerza: story.turn === 'oye', vel, mic: A.micNivel(dt) }); if (g.mode !== 'play') return; sop.update(dt, { calma: !horde.busy && !story.fx && !story.busy && !story.turn && !board.k && !asoma.on && !g.hidden && g.danger < 0.3 && [golden, aby, cent, clones, acecho].every((e) => e.state === 'away'), pelea: horde.busy, vel }); if (g.mode !== 'play') return; W.vuela(dt); W.vidM.visible = g.ch >= 10; if (g.ch >= 10) g.hint('ruido', 'ALGO TE OYE. SI LLENAS EL MEDIDOR DE RUIDO, VIENE POR TI.'); } if (!g.scene) horde.update(dt, g); else fx.update(dt); if ((g.hpT -= dt) < 0) g.hp = Math.min(100, g.hp + dt * 14); hitT -= dt; if (g.mode !== 'play') return; if (golden.state === 'face' && !frozen && frz > 0) { frz -= dt; if (frz <= 0) frozen = 1.05; }
  const prox = (e, r) => (e.state === 'away' ? 0 : clamp(1 - D(e, g.p) / r)); thr = Math.max(prox(golden, 12) * 0.7, prox(cent, 9), prox(aby, 13), prox(clones, 7) * 0.5, prox(oye, 15), g.finale ? 0.7 : 0, g.scare || 0); g.danger = Math.max(prox(aby, 24) > 0 && aby.state === 'chase' ? 1 : 0, prox(aby, 12), prox(cent, 7), oye.on ? 0.7 : 0);
  g.san = clamp(g.san + (g.lightOn ? (thr > 0.4 ? -0.004 : 0.0045) : g.hidden ? -0.003 : -0.011) * dt, 0, 1); if (g.san <= 0.001) return die('golden', null);
  // Vapor ardiente
  if (g.steam && Math.abs(g.p.z - 31.4) < 1.15 && Math.abs(g.p.x - 55) < 1.4) { g.hint('steam', 'VAPOR A 400°. BUSCA LA VÁLVULA.'); g.gl = Math.max(g.gl, 0.3); } W.steams.wall.material.uniforms.uOn.value = damp(W.steams.wall.material.uniforms.uOn.value, g.steam ? 1 : 0, 1.5, dt);
  // Ambiente
  creakT -= dt; if (creakT <= 0) { creakT = 24 + Math.random() * 30; const a = Math.random() * 6.28, q = { x: g.p.x + Math.cos(a) * 9, y: 2.6, z: g.p.z + Math.sin(a) * 9 }; A.sfx(pick(['creak', 'creak', 'duct', 'thud']), q, 0.7); }
  if (g.act >= 2 && !g.finale) { cabT -= dt; if (cabT <= 0) { const i = W.cabins.findIndex((c) => D(c, g.p) < 7.5); cabT = 5; if (i >= 0 && !g.sec['cab' + i] && g.dead[['joe', 'speed', 'kreek'][i]]) { g.sec['cab' + i] = 1; cabT = 60; A.sfx('knock', W.cabins[i], 0.7); A.voice('knock', { pos: W.cabins[i], g: 2, main: false }); setTimeout(() => A.voice(['m_joe', 'm_speed', 'm_kreek'][i], { pos: W.cabins[i], g: 1.8, main: false }), 700); g.hint('cab', 'TÚ YA VISTE SU CUERPO. NO ABRAS.'); } } }
  if (!g.sec.walk && g.act >= 1 && g.p.z > 15 && g.p.z < 17 && g.p.x > 41) { g.sec.walk = 1; W.walker.visible = true; A.sfx('drone', null, 1.2); g.gl = 0.6; later(13, () => { g.flick = 0.5; W.walker.visible = false; }); } if (W.walker.visible) { W.walker.userData.tick(g.t); W.walker.rotation.y = damp(W.walker.rotation.y, Math.atan2(g.p.x - 48, g.p.z - 6), 1, dt); }
  if (g.finale) finale(dt);
}
function die(by, e) {
  g.mode = 'dead'; dead = 0; killBy = by; killer = e?.m || (by === 'golden' ? golden.m : null); g.hidden = null; board.stop(); $('pic').hidden = true; subs = []; flashL.userData.k = killer?.userData.hy ? 0.1 : 0.15; asoma.hide(); if (by === 'golden') A.scare(1.2); else susto.go({ centipede: 'down', abyssal: 'up', clone: 'left', horda: 'right' }[by] || 'front', cam); A.sfx('munch', null, 1.5); para.reset(); para.flash(); A.level('rumble', 0.2); A.musicBox(0); flash = opt.fl ? 0 : 0.4; g.gl = 1; hintQ.length = 0;
}
const by0 = () => susto.on;
function dying(dt) {
  dead += dt; const c = cam.position, k = smooth(0.1, 0.9, dead); g.eye = lerp(g.eye, 0.13, k * 0.25); g.roll = 1.25 * k + Math.sin(dead * 16) * 0.05 * (1 - k); g.pitch = lerp(g.pitch, 0.22, k * 0.1);
  if (killer && by0()) killer.visible = false; else if (killer && dead < 0.85) { killer.visible = true; const q = lerp(1.1, 0.42, smooth(0, 0.22, dead)), j = () => (Math.random() - 0.5) * 0.07; killer.position.set(c.x + g.look.x * q + j(), c.y + g.look.y * q - 0.02 + j(), c.z + g.look.z * q + j()); killer.rotation.set(g.pitch, g.yaw, Math.sin(dead * 40) * 0.12); killer.scale.setScalar(1); g.shake = 1; if (killer.userData.hy) { killer.position.y -= killer.userData.hy; killer.rotation.set(0, g.yaw, Math.sin(dead * 40) * 0.03); } } else if (killer && dead < 2.4) { killer.visible = true; const q = lerp(1.7, 0.72, smooth(0.7, 3, dead)); killer.position.set(c.x + g.fwd.x * q, Math.max(0.42, c.y + 0.4), c.z + g.fwd.z * q); killer.rotation.set(0.15, g.yaw, 0.3 + Math.sin(dead * 12) * 0.08); killer.scale.setScalar(0.85); if (killer.userData.hy) { killer.position.y = c.y - killer.userData.hy * 0.85 + 0.25; killer.rotation.set(0, g.yaw, 0.05 + Math.sin(dead * 12) * 0.03); } } if (dead > 1.3 && !proF.m) { proF.m = 1; A.sfx('munch', null, 2); A.sfx('click', null, 1.6); }
  g.gl = Math.max(g.gl, 0.25 + dead * 0.12); if (dead > 1.9 && !proF.r) { proF.r = 1; if (killer) killer.visible = false; A.sfx('rew', null, 1); big('◄◄ REW', { golden: 'La miraste demasiado tiempo.', centipede: 'Odian la luz. Aman el ruido.', abyssal: 'Dispárale sin parar… o escóndete.', clone: 'No tenía pulso.', horda: 'Se agachan antes de saltar. Dispara ahí.', quieta: 'No le des la espalda.', oyente: 'Te oyó respirar.', aire: 'Se acabó el aire.' }[killBy], 4); }
  if (dead > 3.8) { proF.m = proF.r = 0; g.roll = 0; $('big').textContent = ''; killer = null; const fin = g.finale; load(); if (fin) { g.p.x = 52; g.p.z = 44; g.yaw = -Math.PI / 2; } g.gl = 1; }
}
/* ---------- Final ---------- */
/** «I GOT A GUN!»: la metralleta se vuelve minigun al ritmo de la grabación de CaseOh */
const GOT = 91.2, LEAD = 3.6;
function giveMini() { if (g.mini) return; g.mini = 1; g.miniT = 0; g.wep = 1; relo = 0; spin = 0.5; A.sfx('spin', null, 1.4); A.sfx('locker', null, 1.8); big('¡MINIGUN!', '"I GOT A GUN!"', 2.4); }
const GATE = [{ x: 46, z: 36 }, { x: 46, z: 34 }, { x: 46, z: 40 }];
function startFinale() { // resistir, abrir paso al jefe, caer
  board.stop();  g.finale = { t: 0, s: 0, b: 0.6, k: 0 }; const d = doorById.capsule; d.want = false; d.lock = 'fin'; A.sfx('door', { x: d.wx, z: d.wz }, 1.4); for (const e of [golden, cent, aby, acecho]) e.away(999); if (clones.state !== 'away') clones.gone(); clones.cd = 999; horde.clear(); board.play('case', GOT - LEAD); big('ACTO 4', 'Que vengan todas', 2.2); logs.push('TX A LA TIERRA...', 'REACTOR: CRITICO'); }
function finale(dt) {
  const f = g.finale, d = doorById.capsule; f.t += dt; f.b -= dt; g.sig = 1; const bang = (k) => { A.sfx('bang', { x: 48, z: 44 }, 2 + k); g.shake = 0.6 + k * 0.4; g.flick = 0.25; g.gl = Math.max(g.gl, 0.35); };
  if (f.s === 0) { if (f.b <= 0) { f.b = 0.9; bang(f.t / 4); } if ((A.tapeTime(board.h) ?? f.t) > LEAD || f.t > 6) { f.s = 1; giveMini(); d.lock = null; d.want = true; bang(1.5); horde.spawn(12, { pts: GATE, max: 3, delay: 0.1, hp: 9 }); } }
  else if (f.s === 1) { d.want = true; if (!board.k && Math.random() < dt * 0.25) A.voice(['w1', 'w2', 'w3', 'm_joe', 'm_kreek'][Math.floor(Math.random() * 5)], { pos: { x: 47, z: 44 }, g: 2, main: false }); if (!horde.busy) { f.s = 2; f.t = 0; giveMini(); board.stop(); aby.max = 210; aby.put(GATE[0]); aby.state = 'boss'; aby.hp = 210; aby.dead = 0; aby.bt = 0; f.w = 140; big('ABYSSAL MASTER KEY', 'Júpiter la mandó por ti'); A.sfx('growl', aby, 2.4); A.voice('chant', { pos: aby, g: 2.6, rate: 0.8, main: false }); } }
  else if (f.s === 2) {
    const e = aby, D0 = D(e, g.p), m = e.m; e.slow = Math.max(0, (e.slow || 0) - dt); e.bt -= dt; $('boss').hidden = false; $('boss').firstElementChild.style.width = Math.max(0, (e.hp ?? 0) / 2.1) + '%'; g.gl = Math.max(g.gl, 0.12);
    if (e.dead) { f.s = 3; f.t = 0; $('boss').hidden = true; horde.clear(); A.sfx('shriek', null, 1.8); A.sfx('boom', null, 1.6); big('LA NAVE CAE', 'Júpiter nos traga'); logs.push('ORBITA: PERDIDA'); A.level('rumble', 1.1); }
    else { { const sp = e.bt > 0 ? -2.4 : e.slow ? 1 : 2.7; if (los(e.x, e.z, g.p.x, g.p.z)) { const a = Math.atan2(g.p.x - e.x, g.p.z - e.z); if (D0 > 1 || sp < 0) { e.x += Math.sin(a) * sp * dt; e.z += Math.cos(a) * sp * dt; } e.yaw = a; collide(e, 0.35); } else e.go(dt, g.p, Math.max(1, sp)); } if (D0 < 1.4 && e.bt <= 0) { e.bt = 1.7; g.bite(22, 'abyssal', e); } if (e.hp < f.w) { f.w -= 70; horde.spawn(2, { pts: GATE, max: 2, hp: 7 }); }
      if ((f.st = (f.st || 0) - dt) <= 0) { f.st = 0.6; A.sfx('thud', e, 1.4); g.shake = Math.max(g.shake, 0.2); } m.visible = true; m.position.set(e.x + (e.slow ? (Math.random() - 0.5) * 0.06 : 0), 1.42 + Math.sin(g.t * 5) * 0.05, e.z); m.rotation.set(0.1, e.yaw, Math.sin(g.t * 3) * 0.08); m.scale.set(1.05, 1.15, 1.1); }
  } else { f.k = clamp(f.t / 3.4); g.shake = 0.3 + f.k * 0.8; g.roll = Math.sin(f.t * 2.2) * 0.16 * f.k; g.hp = 100; if (f.b <= 0) { f.b = 0.55; bang(1); W.setMode(Math.random() < 0.5 || opt.fl ? 'red' : 'off'); } if (f.t > 3.4) startCrash(); }
}
function startCrash() { g.mode = 'crash'; g.finale = 0; g.roll = 0; board.stop(); $('pic').hidden = $('hud').hidden = $('touch').hidden = true; subs = []; hintQ.length = 0; $('big').textContent = ''; for (const l of ['hum', 'whine', 'dread', 'static']) A.level(l, 0, 0.1); para.reset(); A.place(''); crash.start(); $('cSkip').hidden = false; renderer.compileAsync?.(jup.s, jup.c).catch(() => {}); }
/* ---------- Capítulo 2: Júpiter ---------- */
const japi = { g, opt, touch, big: (a, b, d) => big(a, b, d), sub: (t, d, w) => sub(t, d, w), hint: (t) => g.hint(null, t), flash: (v) => (flash = opt.fl ? 0 : v), lit: () => lit, susto: (d, f) => susto.go(d, esc.c, { fin: f }), save: (n) => { checkpoint(); save.jup = n; store.set('save4', save); } };
const dateTag = (d) => { $('tc').nextSibling.textContent = ` // ${d} // ODYSSEY-9`; };
function outside(at) { // prepara al jugador para un capítulo al aire libre
  Object.assign(g, { mode: 'jup', finale: 0, roll: 0, gl: 0, hidden: null, scene: null, hasGun: true, wep: 1, mini: 1, miniT: at ? 1 : 0, air: 1, holding: false, hurt: 0, san: 1 }); board.stop(); A.stopVoice(); timers.length = hintQ.length = 0; hintT = 0; subs = []; flash = 0; K.crouch = 0; spin = 0; lit = 0; bigT = 0; $('big').textContent = ''; $('pic').hidden = $('boss').hidden = true; $('hud').hidden = false; $('nav').style.opacity = 0; document.body.classList.toggle('tch', touch); for (const l of ['hum', 'whine', 'static', 'hiss']) A.level(l, 0, 0.1);
}
function startJup(at) { leaveJup(); outside(at); esc = jup; document.body.classList.add('bn'); para.reset(); A.place('canon'); jup.c.add(view); jup.start(at, japi); japi.save(at); }
/* ---------- Capítulo 3: la Tierra ---------- */
const buildTierra = () => tierra || (tierra = new Tierra(tx, scene.environment, jup.pod)); // se construye la primera vez que hace falta
const E4 = () => esc !== jup, capiC = { ...japi, save: (n, k) => { const r = store.get('colina', { n: 0, k: 0 }); if (n > r.n || (n === r.n && k > r.k)) store.set('colina', { n, k }); } };
const tapi = { ...japi, save: (n) => { checkpoint(); save.tie = n; store.set('save4', save); }, };
function startTierra(at) { buildTierra(); leaveJup(); outside(at); esc = tierra; dateTag('2167-10-18'); para.reset(); A.place('ciudad'); tierra.c.add(view); tierra.start(at, tapi); tapi.save(at); }
/* ---------- Supervivencia ---------- */
function startColina() {
  A.init(); A.setVolume(opt.vol); A.suspend(false); show(null); grab(); reset(); $('touch').hidden = !touch; outside(1); colina ||= new Colina(tx, scene.environment, jup.pod); esc = colina; g.ch = 12; para.reset(); A.place('canon'); colina.c.add(view); colina.start(0, capiC);
}
function finColina(r) { // la mejor marca se guarda aunque caigas a media oleada
  const b = store.get('colina', { n: 0, k: 0 }), rec = r.n > b.n || (r.n === b.n && r.k > b.k); capiC.save(r.n, r.k); const m = rec ? r : b, s = (n, a) => `${n} ${a}${n === 1 ? '' : 's'}`; $('colR').textContent = `Aguantaste ${s(r.n, 'oleada')} y destruiste ${s(r.k, 'llave')}.`; $('colB').textContent = rec && r.n ? '¡Nuevo récord!' : `Tu récord: ${s(m.n, 'oleada')}, ${s(m.k, 'llave')}.`; $('big').textContent = ''; $('touch').hidden = true; from = 'col'; show('col'); document.exitPointerLock?.();
}
$('bCol').onclick = $('cOtra').onclick = () => startColina(); $('cMenu').onclick = () => toTitle();
function leaveJup() { susto.stop(); $('cSkip').hidden = true; dateTag('2011-08-14'); document.body.classList.remove('bn'); $('boss').hidden = true; $('boss').lastElementChild.textContent = 'ABYSSAL MASTER KEY'; if (view.parent !== cam) { cam.add(view); jup.reset(); tierra?.reset(); colina?.reset(); } g.roll = 0; }
function jupTick(dt) {
  const J = esc, E3 = E4(), T3 = J === tierra, fr = J.free; if (E3) { if ((press.use || press.skip) && J.canSkip) { J.skip(); press.use = press.skip = 0; subs = []; } } else if ((press.use || press.skip) && J.ph === 'launch' && J.t > 1.4) { J.t = 99; press.use = press.skip = 0; A.stopVoice(); subs = []; } if (press.skip) press.use = 1; if (press.crouch) K.crouch = 0;
  if (susto.on) g.shake = Math.max(g.shake, susto.up(dt)); if (J === colina && J.res && !susto.on) { const r = J.res; J.res = null; J.ph = 'fin'; J.dead = 0; finColina(r); }
  if (J.update(dt, { K, tm, press })) { leaveJup(); if (E3) return ending(false); startCrash(); crash.start(10.9); return; }
  hitT -= dt; fireT -= dt; gunFx(dt, fr && K.fire && (E3 ? J.armed && !J.jam : J.arma)); vel = Math.hypot(J.v.x, J.v.z); bob = J.bob; holdGun(dt, fr && !susto.on && (E3 ? !!J.armed : J.arma)); $('touch').hidden = !touch || !(fr || J.dead); $('cSkip').classList.toggle('ola', J === colina); set($('cSkip'), J === colina ? 'Que vengan ▸▸' : 'Saltar ▸▸'); $('cSkip').hidden = E3 ? !J.canSkip : !((J.ph === 'wake' && J.t < 5) || (J.ph === 'launch' && J.t > 1.4)); J.c.updateMatrixWorld(); flash = damp(flash, 0, 5, dt); g.gl = damp(g.gl, 0, 2.4, dt); hud(dt); A.tickMusic(dt); { const f = !fr ? 0.25 : E3 ? clamp(0.2 + near(J.near ?? 30, 15)) : J.ph === 'camp' ? 0.3 : J.ph === 'run' ? (J.quiet ? 0.25 + J.qi * 0.06 : clamp(0.35 + near(J.wz - J.p.z, 17))) : 0.7; para.update(dt, { on: fr && !susto.on, where: T3 ? 'ciudad' : 'canon', p: J.p, fear: f, calm: T3 && !J.duel && f < 0.75 && !J.as.on }); } A.breath(dt, E3 && fr ? clamp(1.05 - (J.near ?? 30) / 16, 0.3, 0.95) : fr ? 0.7 : 0.4, false);
  const u = post.u; u.uGl.value = clamp(g.gl) * (opt.fl ? 0.25 : 1); u.uFlashW.value = flash; u.uFade.value = J.fade * (1 - negro); u.uSt.value = 0; u.uRew.value = 0; u.uBW.value = E3 ? 0 : 1; u.uHide.value = 0; u.uSan.value = fr ? (1 - g.hp / 100) * 0.6 : 0; u.uExp.value = opt.exp * 0.95; u.uBlur.value = 0.4; u.uTint.value.setRGB(1, 1, 1); post.mAO.uniforms.uFog.value = 0; const ao = post.q.ao; post.q.ao = false; if (E3) u.uExp.value *= 1.18; post.render(J.s, J.c, dt); post.q.ao = ao; post.mAO.uniforms.uFog.value = 1; for (const k in press) press[k] = 0;
}
const capi = { big: (a, b, d) => big(a, b, d), board: (k) => { board.play(k); }, flash: (v) => (flash = opt.fl ? 0 : v) };
function crashTick(dt) {
  if (crash.t > 10.7 && crash.t < 10.9 || ((press.skip || press.use) && crash.t < 10.7)) { press.skip = press.use = 0; return startJup(0); } if (press.skip || press.use) { if (crash.t < 13.3) crash.t = 13.3; else if (crash.t > 14.5) crash.t = 99; press.skip = press.use = 0; } const r = crash.update(dt, capi, opt.fl); flash = damp(flash, 0, 5, dt); hud(dt); A.tickMusic(dt); if (crash.t > 11.4 && !tierra) { buildTierra(); renderer.compileAsync?.(tierra.s, tierra.c).catch(() => {}); } if (!r) { board.stop(); $('cSkip').hidden = true; startTierra(0); return; }
  const u = post.u; u.uGl.value = r.glitch * (opt.fl ? 0.3 : 1); u.uFlashW.value = flash; u.uFade.value = r.fade; u.uSt.value = 0; u.uRew.value = 0; u.uBW.value = 0; u.uHide.value = 0; u.uSan.value = 0; u.uExp.value = opt.exp * 0.8; u.uBlur.value = 0.3; u.uTint.value.setRGB(1.05, 1, 0.94); post.mAO.uniforms.uFog.value = 0; const ao = post.q.ao; post.q.ao = false; post.render(crash.s, crash.c, dt); post.q.ao = ao; post.mAO.uniforms.uFog.value = 1; for (const k in press) press[k] = 0;
}
const typed = []; let fedT = 0, fedI = 0, fedB = 0;
function ending(secret) {
  if (g.mode === 'end') return; leaveJup(); g.mode = 'end'; fin = secret; para.reset(); A.place(''); A.level('coro', 0.09); board.stop(); $('pic').hidden = true; A.level('static', 0, 0.02); A.level('rumble', 0.25); A.musicBox(secret ? 0.7 : 0.25); A.sfx('powerdown', null, 0.7); $('hud').hidden = $('touch').hidden = true; $('big').textContent = ''; subs = []; hintQ.length = 0; const f = $('fed'); f.hidden = false; f.textContent = ''; fedI = 0; fedT = -1.5; fedB = 3; typed.length = 0; W.setMode('off'); aby.away(999); g.finale = 0; if (!store.get('ends')) store.set('ends', {}); store.set('ends', { ...store.get('ends', {}), [secret ? 'b' : 'a']: 1 }); store.set('save4', null); save = null; document.exitPointerLock?.();
  typed.push(...(secret ? [['b', 'TAPE NOT RECOVERED'], ['b', '15 YEARS LATER'], ['p', '14 AGO 2026 — ARCHIVO DE INCIDENTES // ODYSSEY-9\n'], ['p', 'La cápsula se soltó a las 04:02 UTC y cayó a Júpiter con las cuatro cintas, las llaves y el comandante.\n'], ['p', 'Tripulantes que regresaron a la Tierra: 0.'], ['p', 'Clones que regresaron a la Tierra: 0.\n'], ['v', 'secret'], ['p', 'Especialista #04, '], ['u', 'MATEO █████ █████'], ['p', ', presenta 72 pulsaciones por minuto desde 2011. Nadie sabe dónde.\n'], ['e', 'FINAL SECRETO: O. ALGO']]
    : [['b', 'SEÑAL RECUPERADA'], ['p', 'HOUSTON — 18 OCT 2167\n'], ['p', 'Joe Bartolozzi murió en 2011. Darren Watkins Jr. murió en 2011. Forrest Waldron murió en 2011.\n'], ['p', 'Lo que esperaba en Houston tenía sus trajes y sus voces.\n'], ['p', 'Mateo «O Algo» nunca salió de Júpiter.\n'], ['p', 'La última transmisión de Joe fue: "I murdered them all."\nLa de Mateo fue: "O algo."\n'], ['p', 'Humanos encontrados en Houston: uno.'], ['p', 'Corrección: ninguno.'], ['e', '\n>> UNA LLAVE TODAVÍA PARPADEA <<']]));
}
function ended(dt) {
  fedT += dt; fedB -= dt; if (!fin && fedB <= 0 && fedI < typed.length) { fedB = 1.4 + Math.random() * 2.4; A.sfx('bang', { x: g.p.x - 3, z: g.p.z }, 1 + fedI * 0.13); }
  const f = $('fed'); while (fedI < typed.length) { const [k, s] = typed[fedI]; if (k === 'v') { A.voice(s); fedI++; continue; } let e = f.children[fedI]; while (f.children.length <= fedI) { e = document.createElement({ b: 'b', u: 'u', e: 'em' }[typed[f.children.length][0]] || 'span'); f.append(e); } const n = Math.floor(fedT * (k === 'b' ? 16 : 34)); if (n < 0) return; if (n < s.length) { e.textContent = s.slice(0, n); return; } e.textContent = s + (k === 'p' && !s.endsWith(', ') && !s.endsWith('.. ') ? '\n' : k === 'u' ? '' : ''); fedI++; fedT = -0.35; }
  if (fedI === typed.length && fedT > 1.5) { fedI++; A.sfx(fin ? 'drone' : 'sting', null, 1.2); if (!fin) { A.sfx('crack', null, 1.6); A.sfx('munch', null, 1.4); } const e = store.get('ends', {}), d = document.createElement('div'); d.textContent = `\nFIN DE LA CINTA — finales vistos: ${(e.a ? 1 : 0) + (e.b ? 1 : 0)}/2${e.b ? '' : '\nPista: el traje #04 está vacío, pero nadie lo ha escaneado.'}`; f.append(d); const b = document.createElement('button'); b.textContent = '◄◄ Rebobinar'; b.onclick = toTitle; f.append(b); f.scrollTop = 1e5; }
}

/* ---------- Cámara, luces de jugador y HUD ---------- */
let fastP = 0, kickM = 0;
/** Arma en mano: balanceo al andar, retraso al girar, retroceso y recarga */
function holdGun(dt, vis) {
  const v = view, sw = Math.sin(bob / 2) * 0.009 * clamp(vel / 3), sb = Math.abs(Math.cos(bob / 2)) * 0.009 * clamp(vel / 2); v.visible = vis; const tY = clamp((angDiff(g.yaw, pYaw) / dt) * 0.013, -0.06, 0.06), tP = clamp(((g.pitch - pPit) / dt) * 0.011, -0.04, 0.04); pYaw = g.yaw; pPit = g.pitch; lagX = damp(lagX, tY, 9, dt); lagY = damp(lagY, tP, 9, dt); v.position.set(lagX * 0.6, Math.sin(g.t * 1.6) * 0.0018 - lagY * 0.6, 0); v.rotation.set(-lagY * 0.7, -lagX * 0.9, -lagX * 0.8); gunV.visible = g.wep === 1 && !g.mini; miniV.visible = g.wep === 1 && !!g.mini; scanV.g.visible = g.wep === 2; const rc = recoil ** 2 * 0.22, rl = relo > 0 ? Math.sin(clamp(relo) * Math.PI) : 0; gunV.position.set(0.15 + sw, -0.155 - sb + rc * 0.05 - rl * 0.12, -0.36 + rc * 0.16); gunV.rotation.set(rc * 0.25 - rl * 0.5, 0.05, rc * 0.12 + rl * 0.5); gunV.userData.mag.position.y = -rl * 0.16; if (g.mini) { g.miniT = Math.min(1, g.miniT + dt * 2.6); const u = (1 - g.miniT) ** 2, f = clamp(lit * 9) * clamp(spin), j = Math.sin(g.t * 95) * 0.0016 * f; kickM = damp(kickM, f, 16, dt); miniV.position.set(0.17 + sw + j, -0.22 - sb - u * 0.5 + j, -0.42 + kickM * 0.035 + j * 1.5); miniV.rotation.set(-u * 0.9 + 0.03 + kickM * 0.022, 0.09, 0.05 + u * 0.4); } const sc = K.fire ? 1 : 0; view.userData.s = damp(view.userData.s || 0, sc, 9, dt); const q = view.userData.s; scanV.g.position.set(lerp(0.17, 0.1, q) + sw, lerp(-0.17, -0.105, q) - sb, lerp(-0.4, -0.33, q)); scanV.g.rotation.set(-0.25, -0.22, 0.03);
}
const uv3 = V3(), uq = new THREE.Quaternion();
let agc = 1, night = 1; const aim = () => { let d = 0.6; const x = g.p.x, z = g.p.z; while (d < 10 && los(x, z, x + g.fwd.x * d, z + g.fwd.z * d)) d += 0.5; for (const e of [golden, cent, aby, clones]) if (e.m?.visible) { const q = Math.hypot(e.m.position.x - x, e.m.position.z - z); if (q < d && (e.m.position.x - x) * g.fwd.x + (e.m.position.z - z) * g.fwd.z > q * 0.9) d = q; } return Math.min(d, g.eye / Math.max(0.05, -Math.sin(g.pitch))); }; // ganancia automática de videocámara
function rig(dt) {
  agc = damp(agc, lerp(0.24, 1.7, smooth(0.4, 8, aim())), 5, dt);
  g.shake = damp(g.shake, 0, 3.2, dt); const s = g.shake * (opt.fl ? 0.35 : 1), br = Math.sin(g.t * 1.15) * 0.006 * (g.holding ? 0 : 1), by = Math.sin(bob) * 0.028 * clamp(vel / 2);
  cam.position.set(g.p.x + Math.cos(g.yaw) * Math.cos(bob / 2) * 0.018 * clamp(vel / 2), g.eye + by + br + (Math.random() - 0.5) * s * 0.05, g.p.z); cam.rotation.set(g.pitch + (Math.random() - 0.5) * s * 0.05 + (g.act >= 3 && g.san < 0.5 ? Math.sin(g.t * 0.8) * 0.02 : 0), g.yaw + (Math.random() - 0.5) * s * 0.05, (g.roll || 0) + (g.mode === 'play' ? g.mareo || 0 : 0) + Math.cos(bob / 2) * 0.005 + (g.mode === 'prologue' && pro > 27.5 && pro < 34 ? Math.sin((pro - 27.5) * 0.48) * 0.13 : 0)); cam.updateMatrixWorld();
  cam.getWorldDirection(g.look); g.fwd.set(-Math.sin(g.yaw), 0, -Math.cos(g.yaw));
  flV.lerp(g.look, 1 - Math.exp(-dt * 13)).normalize(); flashL.position.set(0.16, -0.05, 0.7).applyMatrix4(cam.matrixWorld); flashL.target.position.copy(flashL.position).addScaledVector(flV, 6); flashL.target.updateMatrixWorld(); const k = flashL.userData.k ?? 0; flashL.intensity = 40 * agc * k * lerp(0.65, 1, smooth(0, 0.3, g.bat)); flashL.visible = true; kLight.intensity = lit > 0 ? 26 : golden.state === 'face' || (g.mode === 'dead' && dead < 3.4) ? (killer?.userData.hy ? 0.3 : 1.3) : g.mode === 'play' ? (g.light ? 2.6 : 1.5) : 0; kLight.position.copy(cam.position).addScaledVector(g.look, lit > 0 ? 0.8 : g.mode === 'play' && golden.state !== 'face' ? -0.7 : 0.12); kLight.position.y += lit > 0 ? 0 : g.mode === 'play' && golden.state !== 'face' ? 0.75 : -0.2;
  const fq = fast + (g.mode === 'play' ? g.olas || 0 : 0); if (Math.abs(fq - fastP) > 0.004) { fastP = fq; cam.fov = (cam.aspect < 1 ? 88 : 74) + fq * 5; cam.updateProjectionMatrix(); }
  holdGun(dt, g.mode === 'play' && !g.hidden && !susto.on);
  const u = post.mAO.uniforms; u.uFlash.value = k; uv3.copy(flV).transformDirection(cam.matrixWorldInverse); u.uFD.value.copy(uv3); W.pool.forEach((l, i) => { uv3.copy(l.position).applyMatrix4(cam.matrixWorldInverse); u.uL.value[i].set(uv3.x, uv3.y, uv3.z, l.intensity); u.uLC.value[i].copy(l.color); }); W.uDu.uF.value.copy(flV); W.uDu.uL.value = k; A.listener(cam.position, g.look);
}
const mm = (s) => String(Math.floor(s)).padStart(2, '0'); let hudT = 0; const set = (e, s) => { if (e.textContent !== s) e.textContent = s; };
function hud(dt) {
  if (g.mode === 'dead' && dead > 1.9) tc = Math.max(862, tc - dt * 60); else tc += dt; subT += dt; if (subs.length && subT > subs[0][1]) { subs.shift(); subT = 0; } { const s0 = subs[0], im = $('sub').firstElementChild, w = s0?.[2]; set($('sub').lastElementChild, s0?.[0] || ''); im.hidden = !w; if (w && im.dataset.w !== w) { im.dataset.w = w; im.src = IMG[w]; } } if (bigT > 0 && (bigT -= dt) <= 0) $('big').textContent = '';
  hintT -= dt; if (hintT <= 0) { if (hintQ.length) { set($('hint'), hintQ.shift()); $('hint').style.opacity = 1; hintT = 5.2; } else $('hint').style.opacity = 0; }
  if (board.k && !board.tick()) { $('tape').hidden = true; if (clueK && g.mode === 'play') g.hint(null, CLUE[clueK]); clueK = null; }
  if (touch) pads();
  hudT -= dt; $('ring').style.opacity = holdT > 0 || g.holding || g.air < 0.98 ? 1 : 0; $('ring').firstElementChild.style.width = (holdT > 0 && cur ? holdT / cur.hold : g.air) * 100 + '%'; $('hud').style.transform = g.gl > 0.45 ? `translateX(${(Math.random() - 0.5) * g.gl * 26}px)` : ''; if (hudT > 0) return; hudT = 0.1;
  const J = g.mode === 'jup' && esc.free, p = g.mode === 'play'; set($('tc'), `[${mm(tc / 3600)}:${mm((tc / 60) % 60)}:${mm(tc % 60)}]`); set($('prompt'), picT > 0 ? '' : p && g.hidden ? (touch ? '' : '[E] SALIR') : p && cur ? (cur.door?.lock ? '' : cur.hold ? (touch ? 'MANTÉN: ' : '[E] MANTÉN: ') : touch ? '' : '[E] ') + cur.s : J && esc.prompt && !touch ? (E4() ? '' : esc.canUse ? '[E] ' : '[ESPACIO] ') + esc.prompt : ''); set($('tapes'), p && g.act ? `${board.k ? 'PLAY ►' : 'SP ■'}  CINTAS ${g.tapes.size}/4` : ''); const bar = (v, n = 8) => '█'.repeat(Math.ceil(v * n)) + '░'.repeat(n - Math.ceil(v * n));
  set($('bat'), p && g.act ? `LUZ ${bar(sop.lie ? 0 : g.bat)}` : ''); $('bat').className = p && g.act && g.bat < 0.15 ? 'rojo' : ''; { const r = $('oxi'), on = p && g.ch >= 10 && !g.finale && (sop.ev === 'aire' || sop.o2 < 0.99 || sop.lie); set(r, on ? `AIRE ${bar(sop.lie ? 0 : sop.o2)}` : ''); r.className = sop.o2 < 0.35 || sop.lie ? 'rojo' : 'ambar'; } { const r = $('rui'), v = clamp(oye?.n || 0), on = p && g.ch >= 10 && !g.finale; set(r, on ? `RUIDO ${bar(v)}` : ''); r.className = v > 0.8 || oye?.on ? 'rojo' : v > 0.5 ? 'ambar' : ''; } set($('trk'), (p && g.act) || J ? `VIDA ${bar(sop?.lie ? 0 : g.hp / 100)}` : ''); set($('amm'), (p || J) && g.wep === 1 ? J && E4() ? esc.gauge : g.mini ? 'MINIGUN ∞' : relo > 0 ? 'RECARGANDO…' : `BALAS ${g.ammo}/${MAG}` : p && g.wep === 2 ? 'BIO-SCAN' : ''); set($('obj'), (p || J) && para.lie ? para.lie : p ? objective() : J ? esc.goal : ''); $('obj').classList.toggle('lie', !!para.lie); $('cross').hidden = !p && !J; $('cross').classList.toggle('hit', hitT > 0);
}
const CR = Array.from({ length: 60 }, (_, i) => [((i * 7.31) % 1.0 + (i * 0.618) % 1) * 22 - 20, ((i * 0.377) % 1) * 22 - 14, 0.25 + ((i * 0.733) % 1) ** 3 * 1.7]);
function buildTitle() {
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(42, 1, 0.1, 400), gr = new THREE.PlaneGeometry(44, 30, 330, 225).rotateX(-Math.PI / 2), p = gr.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let cr = 0; for (const [a, b, q] of CR) { const d = Math.hypot(x - a, z - b) / q; if (d < 1.5) cr += q * (d < 1 ? (d * d - 1) * 0.28 + 0.07 : 0.07 * (1.5 - d) * 2); } p.setY(i, cr + (fbm(x / 44 + 1, z / 44 + 1, 26, 3, 3) - 0.5) * 0.55 + (fbm(x / 44 + 1, z / 44 + 1, 130, 3, 9) - 0.5) * 0.34 - (x * 0.13) - Math.max(0, -z - 4) * 0.09); } gr.computeVertexNormals();
  s.add(new THREE.Mesh(gr, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, normalMap: tx.fabric.normalMap }))); s.children[0].receiveShadow = true; const w = buildWalker(tx); w.position.set(2.3, -0.72, 0); w.scale.setScalar(1.2); s.add(w); const el = new THREE.SpotLight(0xffffff, 42, 9, 0.36, 0.9, 1.6); el.position.set(0.2, 3.1, 4.6); el.target.position.set(2.3, 2.0, 0); s.add(el, el.target); const l = new THREE.DirectionalLight(0xffffff, 1.5); l.position.set(-4, 8, 6); l.castShadow = true; Object.assign(l.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); l.shadow.mapSize.set(1024, 1024); s.add(l, new THREE.HemisphereLight(0xffffff, 0x222222, 0.12)); const st = W.stars.clone(); st.material = W.stars.material.clone(); st.material.size = 2.4; s.add(st); title = { s, c, cam: c, w };
}
function titleTick(dt) { const t = g.t, w = title.w, a = innerWidth / innerHeight; title.c.position.set(-1.3 + Math.sin(t * 0.13) * 0.25, 1.05 + Math.sin(t * 0.21) * 0.06, a < 1 ? 11.5 : 7.9); title.c.lookAt(a < 1 ? 2 : -0.3, a < 1 ? -1.15 : 1.45, 0); w.userData.tick(t); w.userData.head.rotation.y = Math.sin(t * 0.17) * 0.3 - 0.3; w.userData.head.position.y = 2.6 + Math.sin(t * 0.9) * 0.02; w.rotation.y = Math.sin(t * 0.07) * 0.12; post.u.uBW.value = 1; post.u.uGl.value = opt.fl ? 0 : Math.max(0, Math.sin(t * 0.7) * Math.sin(t * 2.9) - 0.75) * 0.9; post.mAO.uniforms.uFog.value = 0; post.render(title.s, title.c, dt); post.mAO.uniforms.uFog.value = 1; }

let last = 0;
function frame(T) {
  requestAnimationFrame(frame); const raw = (T - last) / 1000; last = T; step(clamp(raw, 0.001, 0.05)); if (document.hidden || raw > 0.3) return; ms = lerp(ms, raw * 1000, 0.05); lvT += raw; if (opt.q === 'auto' && lvT > 1.4 && $('menu').hidden) { if (ms > 21 && lv < LV.length - 1) { lv++; lvT = 0; resize(); } else if (ms < 11 && lv > 0 && lvT > 14) { lv--; lvT = 0; resize(); } }
}
function step(dt) {
  if (g.mode === 'jup') { if ($('menu').hidden) { g.t += dt; jupTick(dt); } return; } if (g.mode === 'crash') { if ($('menu').hidden) { g.t += dt; crashTick(dt); } return; } if (g.mode === 'title') { g.t += dt; titleTick(dt); A.tickMusic(dt); return; } if (!$('menu').hidden) return; g.t += dt; g.frame = (g.frame | 0) + 1;
  if (frozen > 0) { frozen -= dt; } else { for (let i = timers.length; i--;) if ((timers[i][0] -= dt) <= 0) { const [, f] = timers.splice(i, 1)[0]; if (g.mode === 'play') f(); } if (g.mode === 'play') play(dt); else if (g.mode === 'dead') dying(dt); else if (g.mode === 'end') ended(dt); }
  if (g.mode === 'end') { hud(dt); for (const k in press) press[k] = 0; A.tickMusic(dt); return; }
  if (susto.on) g.shake = Math.max(g.shake, susto.up(dt)); if (g.mode !== 'play') thr = 0; rig(dt); W.update(dt, g.t, g.p, Math.max(thr, g.flick > 0 ? 1 : 0)); if ((g.frame % 5) === 0) W.drawCRT(g.t, { signal: g.sig || 0, shapes: g.shapes, log: logs, file: W.crtFile, dead: g.dead });
  hud(dt); const fear = clamp((1 - g.san) * 0.7 + thr * 0.6 + (g.mode === 'play' && vel > 3 ? 0.25 : 0)); para.update(dt, { on: g.mode === 'play' && !g.scene && !g.finale && !story.fx && !susto.on && !asoma.on && !oye.on && !sop.al && !sop.ev, where: 'nave', p: g.p, fear: g.scene || g.finale ? 0.75 : g.mode === 'dead' ? 0 : clamp(fear * 0.9 + (horde.busy ? 0.35 : 0) + (acecho.state !== 'away' ? 0.3 : 0) + story.dread + (g.ch >= 6 ? 0.08 : 0)), calm: !horde.busy && !g.hidden && acecho.state === 'away' && !board.k, rate: g.ch < 6 ? 0.5 : 1 }); A.breath(dt, g.mode === 'dead' ? 1 : fear, g.holding || g.mode === 'dead'); hbT -= dt; if (g.mode === 'play' && (fear > 0.45 || g.holding) && hbT <= 0) { hbT = lerp(1.1, 0.5, fear); A.sfx('hb', null, 0.5, 0.4 + fear); }
  if (g.mode === 'play' && !g.finale && g.ch >= 6) { musicV = damp(musicV, g.san < 0.5 ? (0.5 - g.san) * 2.6 : 0, 0.4, dt); A.musicBox(musicV, { x: g.p.x + Math.sin(g.t * 0.05) * 11, y: 1.5, z: g.p.z + Math.cos(g.t * 0.05) * 11 }); if (!g.scene) A.level('dread', 0.015 + thr * 0.2 + (1 - g.san) * 0.05, 0.5); } A.tickMusic(dt);
  const u = post.u, fk = opt.fl ? 0.25 : 1; g.gl = damp(g.gl, 0, 2.4, dt); flash = damp(flash, 0, 11, dt); u.uGl.value = clamp(g.gl + (1 - g.san) * 0.07 * (Math.random() < 0.06 ? 5 : 1)) * fk; u.uSt.value = clamp((g.mode === 'prologue' && pro < 27 ? smooth(18, 27, pro) * 0.42 : 0) + (g.finale ? g.finale.k ** 2 * 0.24 : 0) + (frozen > 0 && frozen < 0.12 ? 0.8 : 0) + (g.mode === 'play' && g.san < 0.25 ? 0.12 : 0)) * (opt.fl ? 0.5 : 1); u.uRew.value = damp(u.uRew.value, g.mode === 'dead' && dead > 1.9 ? 1 : 0, 9, dt); u.uFlashW.value = flash; u.uHide.value = g.hidden?.kind === 'locker' ? 1 : 0; night = damp(night, g.mode === 'play' && !g.light && W.mode !== 'normal' ? 1.9 : 1, 0.9, dt); u.uExp.value = opt.exp * night; u.uBW.value = 0; u.uSan.value = (1 - g.san) * 0.75; u.uBlur.value = 0.55; u.uFade.value = (g.mode === 'prologue' ? smooth(0, 2.5, pro) : 1) * (1 - negro); if (W.mode !== 'normal') u.uTint.value.setRGB(0.84, 0.96, 1.12); else u.uTint.value.setRGB(0.97, 1, 1.03);
  if (frozen <= 0 && post.q.refl && (lv < 2 || g.frame & 1)) post.reflect(scene, cam, [...W.noReflect, W.stars, view]); post.render(scene, cam, dt, frozen > 0); for (const k in press) press[k] = 0;
}

/* ---------- Arranque ---------- */
setTimeout(() => {
  tx = makeTextures();
  { // entorno para reflejos especulares
    const s = new THREE.Scene(), b = (c, i, x, y, z, w, h, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); s.add(m); }; const rm = new THREE.Mesh(new THREE.BoxGeometry(12, 8, 12), new THREE.MeshBasicMaterial({ color: 0x0c1014, side: THREE.BackSide })); s.add(rm); b(0x9fc4e0, 9, 0, 3.8, 0, 1, 0.1, 5); b(0xe0a050, 7, 0, 0.5, -5.8, 4, 1.6, 0.1); b(0xff3010, 4, 5.8, 1, 2, 0.1, 1, 2); b(0x6f8fa0, 4, -5.8, 1.6, 0, 0.1, 0.5, 5); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(s, 0.03).texture; pm.dispose(); }
  W = new World(scene, tx, post); const add = (m) => { m.rotation.order = 'YXZ'; scene.add(m); return m; };
  golden = new Golden(add(buildGolden(tx))); golden.m.userData.mat.emissive = new THREE.Color(0x120b03); cent = new Centipede(add(buildMonster(tx, false))); aby = new Abyssal(add(buildMonster(tx, true))); clones = new Clones([['BARTOLOZZI', 0x8a6a3c, 0xa9a596], ['WATKINS JR.', 0x070605, 0xa9a596], ['WALDRON', 0x7a5426, 0xa9a596]].map((a) => add(buildClone(tx, ...a))));
  flashL = new THREE.SpotLight(0xdcecff, 0, 30, 0.56, 0.85, 0.75); flashL.castShadow = true; flashL.shadow.mapSize.set(1024, 1024); flashL.shadow.camera.near = 1.0; flashL.shadow.bias = -0.0015; flashL.shadow.normalBias = 0.02; flashL.shadow.radius = 3; scene.add(flashL, flashL.target); kLight = new THREE.PointLight(0xffd9a0, 0, 9, 1.6); scene.add(kLight);
  scene.traverse((o) => { if (o.isMesh && o.material.isMeshStandardMaterial) o.receiveShadow = true; }); // sin esto el sol atraviesa el casco
  view = new THREE.Group(); gunV = buildSMG(tx); miniV = buildMinigun(tx); scanV = buildScanner(tx); const gl = new THREE.MeshStandardMaterial({ ...tx.fabric, color: 0x8d8a80 }), gd = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.75 }), gr = new THREE.MeshStandardMaterial({ color: 0x8c9196, roughness: 0.35, metalness: 0.9 });
  const cap = (a, b, r, m) => { const A1 = V3(...a), B = V3(...b), o = new THREE.Mesh(new THREE.CapsuleGeometry(r, A1.distanceTo(B), 6, 14), m); o.position.copy(A1).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(V3(0, 1, 0), B.sub(A1).normalize()); return o; };
  const hand = (y, z) => { // guante de astronauta: dorso, dedos articulados, pulgar, aro metálico y manga
    const h = new THREE.Group(), P = new THREE.Mesh(new THREE.SphereGeometry(0.04, 20, 16), gl); P.scale.set(0.72, 1.18, 0.95); P.position.set(0.028, y + 0.002, z + 0.022); h.add(P);
    for (let i = 0; i < 4; i++) { const Y = y + 0.032 - i * 0.021, Z = z + i * 0.006, r = 0.0118 - (i === 3 ? 0.0015 : 0); h.add(cap([0.036, Y, Z + 0.004], [0.03, Y, Z - 0.03], r, gl), cap([0.03, Y, Z - 0.03], [0.002, Y - 0.001, Z - 0.036], r, gl), cap([0.002, Y - 0.001, Z - 0.036], [-0.02, Y - 0.002, Z - 0.022], r * 0.94, gd)); }
    h.add(cap([0.01, y + 0.036, z + 0.03], [-0.017, y + 0.046, z + 0.006], 0.0125, gl), cap([-0.017, y + 0.046, z + 0.006], [-0.022, y + 0.044, z - 0.018], 0.0115, gd));
    const w0 = [0.036, y - 0.03, z + 0.055], w1 = [0.075, y - 0.13, z + 0.2], w2 = [0.13, y - 0.27, z + 0.42], ring = (p, r, t, m) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 28), m); o.position.set(...p); o.quaternion.setFromUnitVectors(V3(0, 0, 1), V3(w1[0] - w0[0], w1[1] - w0[1], w1[2] - w0[2]).normalize()); return o; };
    h.add(cap(w0, w1, 0.037, gl), cap(w1, w2, 0.056, gl), ring(w0, 0.037, 0.006, gd), ring([0.054, y - 0.077, z + 0.123], 0.043, 0.0085, gr), ring([0.06, y - 0.092, z + 0.146], 0.045, 0.0055, gr), ring(w1, 0.054, 0.006, gd)); return h; };
  gunV.add(hand(-0.052, 0.075)); { const l = hand(-0.045, 0); l.scale.x = -1; l.position.set(0, 0, -0.16); gunV.add(l); } miniV.add(hand(-0.1, 0.15)); scanV.g.add(hand(-0.13, 0.0)); view.add(gunV, miniV, scanV.g); view.traverse((o) => { o.castShadow = false; o.receiveShadow = false; if (o.isMesh && o.material.isMeshStandardMaterial) o.receiveShadow = true; o.frustumCulled = false; if (o.isMesh && o.material.isMeshStandardMaterial && !o.material.userData.v) { const m = o.material; m.userData.v = 1; m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight*=.34; outgoingLight/=1.+max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b))*1.7;\n#include <opaque_fragment>'); }; } }); cam.add(view); // comprime la luz: la linterna está pegada a la mano
  fx = new Sparks(scene); g.fx = fx; W.noReflect.push(fx.o, fx.tr); horde = new Horde(tx, scene, fx, W.noReflect); acecho = new Acecho(buildQuieta(tx, scene)); W.noReflect.push(acecho.m); acecho.m.userData.hy = 2.28; colg = buildColgada(tx, scene); W.noReflect.push(colg.m, colg.ch); para = new Paranoia(g, opt, $('sus'), snapshots(renderer, acecho.m, scene.environment), () => !subs.length && !board.k, sub); crash = new Crash(tx, scene.environment); jup = new Jupiter(tx, scene.environment); const crew = Object.fromEntries([['joe', 'BARTOLOZZI', 0xa52a1c], ['speed', 'WATKINS JR.', 0xc8741a], ['kreek', 'WALDRON', 0x2a56a0], ['algo', 'O ALGO', 0x3d7a3a]].map(([k, n, c]) => [k, new Crew(add(buildCrew(tx, n, c)))]));
  asoma = buildAsoma(tx, scene); for (const m of asoma.ms) W.noReflect.push(m); susto = new Susto({ opt, black: (v) => (negro = v), video: () => estudio.grito(), novideo: () => estudio.fin() }); estudio = new Estudio({}); estudio.carga();
  oye = new Oyente(add(buildOyente(tx)), { W, big, hint: (k, s) => g.hint(k, s), vel: () => vel, fin: () => { if (story) story.dt = Math.max(story.dt, 20); }, get g() { return g; }, say: (k) => { const [w, s] = OYE[k], d = A.voice(k, k === 'o1' ? { pos: oye, g: 2.6 } : {}) || s.length * 0.07; sub(s, d + 0.5, w); return d; } }); W.noReflect.push(oye.m);
  sop = new Soporte({ g, W, oye, crew, opt, story: () => story, big, sub, hint: (k, s) => g.hint(k, s), touch, bed: () => bedOn() });
  story = new Story({ ev: () => sop.ev || sop.al, asoma, susto: (d, fin) => susto.go(d, cam, { fin }), boardStop: () => board.stop(), horde, g, W, crew, opt, foes: { golden, cent, aby, clones, acecho, oye }, big, later, sub, checkpoint, showPic, hint: (s) => g.hint(null, s), sayShip: say, bed: bedOn, board: playTape, boardOn: () => !!board.k, boardTime: () => (board.k ? A.tapeTime(board.h) : null), flash: (v) => (flash = opt.fl ? 0 : v), seen: () => store.set('seen', 1) });
  setup(); setup2(); buildTitle(); resize(); W.setMode('normal');
  for (const o of [golden.m, cent.m, aby.m, ...clones.ms, W.walker, ...Object.values(story.c.crew).map((q) => q.m)]) o.visible = true; post.reflect(scene, cam, []); renderer.setRenderTarget(post.main); renderer.render(scene, cam); for (const o of [golden.m, cent.m, aby.m, ...clones.ms, W.walker, ...Object.values(story.c.crew).map((q) => q.m)]) o.visible = false; W.sun.shadow.needsUpdate = true;
  $('play').disabled = false; $('play').textContent = 'Reproducir cinta'; $('cont').hidden = !save; window.__ody = { oye, sop, die, A, para, colg, acecho, giveMini, tw: () => { const t = performance.now(); buildWalker(tx); return performance.now() - t; }, los, title, story, horde, crash, jup, tierra: () => tierra, startTierra, buildTierra, startColina, colina: () => colina, susto, asoma, estudio, negro: () => negro, startCrash, startJup, jump, CAPS, mv: () => [vel, lagX, kickM], pathTo: (q) => path(g.p.x, g.p.z, q.x, q.z), near: () => I.filter((i) => !i.door && !W.hides.some((h) => h.x === i.p.x && h.z === i.p.z) && !/VER FOTO|EXPEDIENTE/.test(i.s) && i.on() && Math.hypot(i.p.x - g.p.x, i.p.z - g.p.z) < i.r * 0.9)[0], g, W, tm, golden, cent, aby, clones, step, cam, scene, renderer, post, load, ending, K, press, board, playTape, showPic, pads, opt, A, startFinale, show, lv: () => lv }; requestAnimationFrame((t) => { last = t; frame(t); });
}, 30);
