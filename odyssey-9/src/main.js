import * as THREE from 'three';
import { makeTextures } from './textures.js';
import { World, buildGun, buildScanner } from './world.js';
import { buildGolden, buildMonster, buildWalker, buildClone, wave } from './entities.js';
import { Post } from './post.js';
import { Golden, Centipede, Abyssal, Clones, D } from './ai.js';
import * as A from './audio.js';
import { DOORS, doorById, collide, los, solids, roomAt, path } from './map.js';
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
  intro: ['ODYSSEY-9. 03:17 UTC. Órbita estable.', 'Comandante CaseOh en el puente.'],
  signal: ['ATENCIÓN. Frecuencia no identificada.', 'Origen: el interior de Júpiter.'],
  black: ['Falla total de energía. Compuertas selladas.', 'Tripulantes con vida: uno.', 'Corrección. Cinco.'],
};

/* ---------- Render ---------- */
const canvas = $('c'); let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); } catch { $('play').textContent = 'Tu navegador no tiene WebGL'; throw new Error('Sin WebGL'); }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.autoClear = false; renderer.setPixelRatio(1); renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(74, 1, 0.04, 480); cam.rotation.order = 'YXZ'; scene.add(cam);
const post = new Post(renderer); let W, tx, golden, cent, aby, clones, title;
const LV = [[1080, 1, 1, 4], [900, 1, 1, 4], [720, 1, 1, 4], [600, 1, 1, 0], [540, 0, 0, 0]]; let lv = touch ? 2 : 1, ms = 16, lvT = 0;
function resize() {
  const [h, ao, rf, aa] = LV[opt.q === 'auto' ? lv : +opt.q], a = innerWidth / innerHeight, H = Math.min(h, Math.round(innerHeight * devicePixelRatio)) & ~1, w = Math.round(H * a) & ~1;
  renderer.setSize(w, H, false); post.size(w, H, aa); post.q.ao = !!ao; post.q.refl = !!rf; if (W) W.uWet.value = rf ? 1 : 0; cam.aspect = a; cam.fov = a < 1 ? 88 : 74; cam.updateProjectionMatrix(); if (title) { title.cam.aspect = a; title.cam.fov = a < 1 ? 62 : 42; title.cam.updateProjectionMatrix(); }
}
addEventListener('resize', resize);

/* ---------- Estado ---------- */
const g = {
  mode: 'title', t: 0, p: { x: 30, z: 3.95 }, yaw: 0, pitch: 0, eye: 1.62, fwd: V3(0, 0, -1), look: V3(0, 0, -1), cam, act: 0, tapes: new Set(), ammo: 6, wep: 0, hasGun: false, hasScan: false, power: false, steam: true,
  light: true, lightOn: true, bat: 1, flick: 0, san: 1, hurt: 0, st: 1, air: 1, holding: false, hidden: null, crouch: false, noise: { x: 0, z: 0, t: -99, r: 0 }, gl: 0, shake: 0, danger: 0, sec: {}, seenHints: new Set(), finale: 0, seenPro: false,
  hint(k, s) { if (k && this.seenHints.has(k)) return; if (k) this.seenHints.add(k); hintQ.push((touch && TH[k || s]) || s); },
  noiseAt(r, p = this.p) { if (r >= this.noise.r || this.t - this.noise.t > 3) Object.assign(this.noise, { x: p.x, z: p.z, t: this.t, r }); },
  jump() { A.sfx('sting', null, 1.1); A.sfx('keys', null, 1.4); frz = 0.28; this.gl = 0.8; flash = opt.fl ? 0 : 0.35; },
  hitSanity(v, by) { this.san -= v; if (this.san <= 0) this.kill(by); },
  wound(by, e) { this.hurt++; this.shake = 1; this.gl = 1; A.sfx('munch', null, 0.9); this.hitSanity(0.25, by); if (this.hurt >= 2) this.kill(by, e); else this.hint(null, 'ESTÁS HERIDO. OTRO ATAQUE ASÍ Y SE ACABA LA CINTA.'); },
  kill(by, e) { if (this.mode !== 'play') return; die(by, e); },
};
const TH = { hold: 'MANTÉN «AGUANTAR»: NO RESPIRES', hide: 'CUANDO SE ACERQUE, MANTÉN «AGUANTAR». NO RESPIRES.', clone: 'NADIE ES QUIEN DICE SER. APÚNTALE Y MANTÉN «ESCANEAR».', abywarn: 'ALGO ENORME VIENE POR EL PASILLO. ESCÓNDETE EN UNA TAQUILLA O BAJO UNA MESA.',
  'BATERÍA AGOTADA: MANTÉN [R] PARA GIRAR EL DINAMO. HACE RUIDO.': 'BATERÍA AGOTADA: MANTÉN «DINAMO». HACE RUIDO.', 'ESCÁNER [2]: MANTÉN ACCIÓN SOBRE UNA FIGURA. EL PITIDO LOS ATRAE.': 'APUNTA A UNA FIGURA Y MANTÉN «ESCANEAR». EL PITIDO LOS ATRAE.' };
const hintQ = []; let hintT = 0, frz = 0, frozen = 0, flash = 0, subs = [], subT = 0, tc = 862, save = store.get('save', null), logs = ['ODYSSEY-9 SYS 4.1', 'ORBITA: NOMINAL', 'TRIP: 5/5', '03:17:00 UTC'];
const say = (k, o) => { const d = A.voice(k, o) || SCRIPT[k].join(' ').length * 0.065, n = SCRIPT[k].join('').length; subs = SCRIPT[k].map((s) => [s, (s.length / n) * d + 0.15]); subT = 0; return d; };
const sub = (s, d = 3) => { subs = [[s, d]]; subT = 0; };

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
document.addEventListener('pointerlockchange', () => { const w = locked; locked = document.pointerLockElement === canvas; if (w && !locked && ['play', 'prologue'].includes(g.mode) && $('menu').hidden) pause(true); });
let runT = 0; const tm = { x: 0, y: 0 }; { // táctil
  let sid = null, lid = null, lp; const st = $('stick'), kn = st.firstElementChild;
  addEventListener('touchstart', (e) => { for (const t of e.changedTouches) { if (t.target !== canvas) continue; if (t.clientX < innerWidth * 0.42 && sid === null) { sid = t.identifier; st.style.left = clamp(t.clientX - 60, 8, innerWidth * 0.42) + 'px'; st.style.top = clamp(t.clientY - 60, 60, innerHeight - 128) + 'px'; st.style.bottom = 'auto'; mv(t); } else if (lid === null) { lid = t.identifier; lp = [t.clientX, t.clientY]; } } }, { passive: true });
  const mv = (t) => { const r = st.getBoundingClientRect(); let x = (t.clientX - r.left - 60) / 50, y = (t.clientY - r.top - 60) / 50; const l = Math.hypot(x, y); K.run = l > 1.25 || runT ? 1 : 0; if (l > 1) { x /= l; y /= l; } tm.x = x; tm.y = y; kn.style.transform = `translate(${x * 35}px,${y * 35}px)`; };
  addEventListener('touchmove', (e) => { for (const t of e.changedTouches) { if (t.identifier === sid) mv(t); else if (t.identifier === lid) { lookBy(t.clientX - lp[0], t.clientY - lp[1], 2.6); lp = [t.clientX, t.clientY]; } } }, { passive: true });
  const up = (e) => { for (const t of e.changedTouches) { if (t.identifier === sid) { sid = null; tm.x = tm.y = 0; K.run = 0; kn.style.transform = ''; } if (t.identifier === lid) lid = null; } }; addEventListener('touchend', up); addEventListener('touchcancel', up);
}

/* ---------- Menús ---------- */
let from = 'title'; const show = (id) => { for (const s of ['title', 'opt', 'ctl', 'pau', 'arc']) $(s).hidden = s !== id; $('menu').hidden = !id; $('menu').classList.toggle('pz', id !== 'title'); };
function pause(on) { if (!['play', 'prologue'].includes(g.mode)) return; if (on) { from = 'pau'; show('pau'); document.exitPointerLock?.(); A.suspend(true); } else { show(null); A.suspend(false); grab(); } }
for (const [b, s] of [['bOpt', 'opt'], ['bCtl', 'ctl'], ['pOpt', 'opt'], ['pCtl', 'ctl'], ['bArc', 'arc'], ['pArc', 'arc']]) $(b).onclick = () => show(s);
for (const b of document.querySelectorAll('.back')) b.onclick = () => show(from);
$('res').onclick = () => pause(false); $('quit').onclick = () => { A.suspend(false); toTitle(); };
const so = () => { store.set('opt3', opt); A.setVolume(opt.vol); resize(); };
for (const [i, k] of [['oSens', 'sens'], ['oVol', 'vol'], ['oExp', 'exp']]) { $(i).value = opt[k]; $(i).oninput = (e) => { opt[k] = +e.target.value; so(); }; }
$('oQ').value = opt.q; $('oQ').onchange = (e) => { opt.q = e.target.value; so(); }; $('oNav').checked = opt.nav; $('oNav').onchange = (e) => { opt.nav = e.target.checked; so(); }; $('oFl').checked = opt.fl; $('oFl').onchange = (e) => { opt.fl = e.target.checked; so(); };
{ // Archivo: todas las grabaciones y fotos
  const vb = new Board($('vb')); let raf = 0, tail = 0; const close = () => { cancelAnimationFrame(raf); clearTimeout(tail); vb.stop(); $('view').hidden = true; if (from === 'pau') A.suspend(true); else A.musicBox(0.5); };
  const open = (k) => { A.init(); A.setVolume(opt.vol); A.suspend(false); $('view').hidden = false; vb.play(k); A.musicBox(0); const f = () => { if (vb.tick()) raf = requestAnimationFrame(f); else if (vb.outro()) tail = setTimeout(close, 14000); else close(); }; f(); };
  for (const k in TAPE) { const b = document.createElement('button'), s = document.createElement('small'), d = Math.round(TAPE[k].z - TAPE[k].a); b.textContent = '► ' + TAPE[k].t; s.textContent = `${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}`; b.append(s); b.onclick = () => open(k); $('arcL').append(b); }
  for (const k in PHOTO) { const b = document.createElement('button'), i = new Image(); i.src = IMG[k]; i.alt = PHOTO[k][0]; b.append(i); b.onclick = () => { $('view').hidden = false; const f = document.createElement('figure'), c = document.createElement('b'), t = document.createElement('span'); c.textContent = PHOTO[k][0]; t.textContent = PHOTO[k][1]; f.append(i.cloneNode(), c, t); $('vb').hidden = false; $('vb').className = ''; $('vb').replaceChildren(f); }; $('arcP').append(b); }
  $('vx').onclick = close;
}
$('play').onclick = () => { A.init(); A.setVolume(opt.vol); show(null); newGame(); grab(); };
$('cont').onclick = () => { A.init(); A.setVolume(opt.vol); show(null); load(); grab(); };

function toTitle() { g.mode = 'title'; A.stopVoice(); subs = []; $('hud').hidden = $('touch').hidden = true; board.stop(); $('pic').hidden = true; $('fed').hidden = true; $('big').textContent = ''; from = 'title'; show('title'); save = store.get('save', null); $('cont').hidden = !save; document.exitPointerLock?.(); A.musicBox(0.5); for (const l of ['rumble', 'air', 'static', 'hum', 'dread', 'whine']) A.level(l, l === 'rumble' ? 0.5 : 0); }

/* ---------- Partida ---------- */
let flashL, flashT, gunV, scanV, view, recoil = 0, cyl = 0, bob = 0, stepD = 0, vel = 0, pro = 0, proF = {}, dead = 0, killer = null, killBy = '', fin = null, cur = null, holdT = 0, scan = null, beepT = 0, musicV = 0, creakT = 8, cabT = 20, crankT = 0, thr = 0, hbT = 0, bodies = [], flV = V3(0, 0, -1), kLight;

function reset() {
  Object.assign(g, { act: 0, tapes: new Set(), ammo: 6, wep: 0, hasGun: false, hasScan: false, power: false, steam: true, light: false, bat: 1, san: 1, hurt: 0, st: 1, air: 1, hidden: null, finale: 0, sec: {}, seenHints: new Set(), yaw: 0, pitch: 0, eye: 1.25, gl: 0 });
  for (const d of DOORS) { d.want = false; d.open = 0; } doorById.bridge.lock = doorById.bridgeW.lock = 'gun'; doorById.comms.lock = 'power'; doorById.capsule.lock = 'tapes'; W.steamWall.on = true; W.steams.wall.material.uniforms.uOn.value = 1; W.lever.rotation.x = 0; W.walker.visible = false; W.items.gun.visible = W.items.scanner.visible = true; for (const k in TAPES) W.items['tape_' + k].visible = k !== 'algo'; for (const k in EXTRA) W.items['tape_' + k].visible = true; board.stop(); $('pic').hidden = true; g.last = null; runT = K.crouch = 0;
  for (const f of W.floats) { f.m.position.copy(f.base); f.m.rotation.set(0, 1, 0); } clearFoes(); W.crtFile = null; hintQ.length = 0; hintT = 0; timers.length = 0; bigT = 0; subs = []; frozen = frz = 0; $('hud').hidden = false; $('touch').hidden = !touch; document.body.classList.toggle('tch', touch); $('big').textContent = ''; $('fed').hidden = true;
}
function clearFoes(cd = 0) { golden.away(38 + cd); cent.away(16 + cd); aby.away(30 + cd); if (clones.state !== 'away') clones.gone(); clones.cd = 12 + cd; }
function newGame() { reset(); g.p.x = 30; g.p.z = 3.95; g.mode = 'prologue'; pro = 0; proF = {}; tc = 862; W.setMode('normal'); logs = ['ODYSSEY-9 SYS 4.1', 'ORBITA: NOMINAL', 'TRIP: 5/5', '03:17:00 UTC']; A.musicBox(0); if (store.get('seen', 0)) g.hint(null, touch ? 'TOCA EL BOTÓN PARA SALTAR EL PRÓLOGO' : '[ENTER] SALTAR EL PRÓLOGO'); }
function checkpoint() { save = { t: [...g.tapes], a: g.ammo, w: g.power, s: g.steam, x: g.p.x, z: g.p.z, sec: g.sec }; store.set('save', save); }
function load() {
  const h = g.seenHints; reset(); if (save) { g.seenHints = h; g.tapes = new Set(save.t); g.ammo = save.a; g.power = save.w; g.steam = save.s; g.p.x = save.x; g.p.z = save.z; g.sec = { ...save.sec }; }
  g.hasGun = g.hasScan = true; g.wep = 1; g.light = true; g.eye = 1.6; W.items.gun.visible = W.items.scanner.visible = false; doorById.bridge.lock = doorById.bridgeW.lock = null; if (g.power) { doorById.comms.lock = null; W.lever.rotation.x = 2.4; } if (!g.steam) { W.steamWall.on = false; W.steams.wall.material.uniforms.uOn.value = 0; } for (const k in TAPES) W.items['tape_' + k].visible = !g.tapes.has(k) && k !== 'algo'; if (g.tapes.size === 4) doorById.capsule.lock = null; for (const k in EXTRA) W.items['tape_' + k].visible = !g.sec['x_' + k]; g.last = [...g.tapes].pop() || null; if (g.sec.file) W.crtFile = FILE; g.act = g.tapes.size ? (g.tapes.size > 1 ? 3 : 2) : 1; g.mode = 'play'; W.setMode('red'); clearFoes(6); bedOn();
}
const bedOn = () => { A.level('rumble', 0.55); A.level('air', 0.12); A.level('hum', 0.02); A.level('static', 0); A.level('hiss', 0.007); A.level('dread', 0.02); };
const FILE = ['EXP. #04  [REDACTED]', 'NOMBRE: MATEO "O.ALGO"', 'MASA CORP: 0.0 KG', 'TRAJE: SELLADO/VACIO', 'PULSO: 72 BPM', '-- NOTA FEDERAL --', 'SUJETO #01 (CDTE)', 'FALLECIDO 03:17 UTC', 'REEMPLAZADO 03:17 UTC'];

function objective() {
  if (g.finale) return 'RESISTE'; if (!g.hasGun) return 'TOMA EL REVÓLVER DE EMERGENCIA'; if (!g.hasScan) return 'TOMA EL ESCÁNER BIOMÉTRICO'; if (g.tapes.size === 4) return g.sec.suit && !g.sec.file ? 'CÁPSULA DE COMUNICACIONES (O EL EXPEDIENTE #04 EN EL PUENTE)' : g.sec.file && !g.sec.self ? 'ESCANÉATE: APUNTA EL ESCÁNER A TUS PIES' : 'LLEVA LAS CINTAS A LA CÁPSULA';
  const r = roomAt(g.p.x, g.p.z)?.id; if (r === 'reactor' && !g.tapes.has('speed')) return g.steam ? 'CIERRA LA VÁLVULA DE VAPOR' : 'RECUPERA LA GRABADORA DE SPEED'; if (r === 'reactor' && !g.power) return 'ACTIVA EL DISYUNTOR AUXILIAR';
  return 'RECUPERA LAS GRABADORAS: ' + [!g.tapes.has('kreek') && 'MÉDICA', !g.tapes.has('speed') && 'REACTOR', !g.tapes.has('algo') && 'ESCLUSA', !g.tapes.has('joe') && (g.power ? 'COMUNICACIONES' : 'COMUNICACIONES (SIN ENERGÍA: REACTOR)')].filter(Boolean).join(' · ');
}
const board = new Board($('tape')); let picT = 0, picAt = null;
function playTape(k) { g.last = k; A.sfx('tape'); subs = []; board.play(k); g.noiseAt(5); clueK = g.sec['c_' + k] ? null : k; g.sec['c_' + k] = 1; }
let clueK = null;
function showPic(k) { const f = $('pic'); f.hidden = false; f.querySelector('img').src = IMG[k]; f.querySelector('b').textContent = PHOTO[k][0]; f.querySelector('span').textContent = PHOTO[k][1]; picT = 7; picAt = { x: g.p.x, z: g.p.z }; A.sfx('suit', null, 2); }
function takeTape(k) {
  g.tapes.add(k); W.items['tape_' + k].visible = false; playTape(k); const n = g.tapes.size; const old = g.act; g.act = n > 1 ? 3 : 2; big(`GRABADORA ${n} DE 4`, TAPES[k]); if (g.act !== old) later(TAPE[k].z - TAPE[k].a + 6, () => big(g.act === 2 ? 'ACTO 2' : 'ACTO 3', g.act === 2 ? 'Las cintas de agonía' : 'La paranoia de los clones'));
  if (n === 2) aby.cd = 24; if (k === 'algo') { aby.cd = Math.min(aby.cd, 20); g.flick = 1; } if (k === 'kreek') clones.cd = 24; if (n === 4) { doorById.capsule.lock = null; later(20, () => g.hint(null, 'LA CÁPSULA DE COMUNICACIONES SE HA ABIERTO.')); } checkpoint();
}
const timers = []; const later = (s, f) => timers.push([s, f]); let bigT = 0; const big = (a, b, d = 3.2) => { const e = $('big'); e.textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; e.append(s); } bigT = d; };

/* Interacciones */
const I = []; function setup() {
  const it = (o) => I.push({ r: 2, hold: 0, ...o }), at = (o) => o.position;
  it({ p: at(W.items.gun), s: 'TOMAR REVÓLVER .38', on: () => !g.hasGun, fn() { g.hasGun = true; g.wep = 1; g.light = true; W.items.gun.visible = false; A.sfx('locker'); doorById.bridge.lock = doorById.bridgeW.lock = null; sub('«Reload your gun and fire till it’s clear.» Seis balas. No hay más.', 5); g.hint(null, 'LAS BALAS SOLO LAS ATURDEN 3 SEGUNDOS.'); g.act = 1; big('ACTO 1', 'El silencio de la Odyssey-9'); clearFoes(); } });
  it({ p: at(W.items.scanner), s: 'TOMAR ESCÁNER BIOMÉTRICO', on: () => !g.hasScan, fn() { g.hasScan = true; W.items.scanner.visible = false; A.sfx('good'); g.hint(null, 'ESCÁNER [2]: MANTÉN ACCIÓN SOBRE UNA FIGURA. EL PITIDO LOS ATRAE.'); } });
  for (const k in TAPES) if (k !== 'algo') it({ p: at(W.items['tape_' + k]), s: 'RECUPERAR GRABADORA — ' + TAPES[k], on: () => !g.tapes.has(k), fn: () => takeTape(k), r: 2.2 });
  it({ p: V3(30, 1.5, 53.3), s: 'ABRIR EL TRAJE SELLADO', hold: 3, r: 2.2, on: () => !g.tapes.has('algo'), fn() { sub('Está vacío. Sellado por dentro.', 3); later(1.2, () => takeTape('algo')); W.items.tape_algo.visible = true; } });
  it({ p: at(W.items.valve), s: 'CERRAR VÁLVULA', hold: 3.5, on: () => g.steam, tick(dt) { W.items.valve.rotation.z += dt * 2.5; if (Math.random() < dt * 5) A.sfx('creak', W.items.valve.position, 0.5); g.noiseAt(13); }, fn() { g.steam = false; W.steamWall.on = false; A.sfx('steam', V3(55, 1, 31), 2); checkpoint(); } });
  it({ p: at(W.items.breaker), s: 'SUBIR DISYUNTOR', hold: 1.2, on: () => !g.power, fn() { g.power = true; W.lever.rotation.x = 2.4; doorById.comms.lock = null; A.sfx('bang', W.items.breaker.position, 0.8); g.flick = 0.6; g.noiseAt(20); checkpoint(); logs.push('AUX: EN LINEA', 'NICHO COM: ABIERTO'); g.hint(null, 'ENERGÍA AUXILIAR: NICHO DE COMUNICACIONES ABIERTO, JUNTO AL PUENTE.'); } });
  it({ p: V3(35.3, 1.1, 9.7), s: 'LEER EXPEDIENTE #04', hold: 1.5, on: () => g.tapes.has('algo') && !g.sec.file, fn() { if (!g.sec.suit) { A.sfx('locked'); sub('ACCESO DENEGADO. FALTA PULSO DEL ESPECIALISTA #04.', 4); return; } g.sec.file = 1; W.crtFile = FILE; A.sfx('bad'); subs = [['«Sujeto #01, comandante. Fallecido a las 03:17 UTC.»', 4], ['«Reemplazado a las 03:17 UTC.»', 4]]; subT = 0; checkpoint(); } });
  it({ p: V3(56, 1.1, 44), s: 'INSERTAR LAS 4 CINTAS Y TRANSMITIR', hold: 3, r: 2.4, on: () => g.tapes.size === 4 && !g.finale, fn: startFinale });
  it({ p: V3(53.5, 1.3, 41.2), s: 'SOLTAR LOS ANCLAJES: CAER A JÚPITER', hold: 5, r: 2.4, on: () => g.sec.self && !g.finale && g.tapes.size === 4, tick() { g.shake = 0.3; }, fn: () => ending(true) });
  for (const k in EXTRA) it({ p: at(W.items['tape_' + k]), s: 'TOMAR CINTA — ' + EXTRA[k], r: 2.2, on: () => !g.sec['x_' + k], fn() { g.sec['x_' + k] = 1; W.items['tape_' + k].visible = false; big('CINTA EXTRA', EXTRA[k]); playTape(k); checkpoint(); } });
  for (const f of W.photos) it({ p: f.p, s: 'VER FOTO', r: 2, w: -0.12, on: () => $('pic').hidden, fn: () => showPic(f.k) });
  for (const d of DOORS) it({ p: V3(d.wx, 1.3, d.wz), r: 2.3, door: d, get s() { return d.lock ? { gun: 'SELLADA: BUSCA EL REVÓLVER DE EMERGENCIA', power: 'SIN ENERGÍA AUXILIAR', tapes: `BLOQUEADA: ${g.tapes.size}/4 CINTAS`, fin: 'BLOQUEADA' }[d.lock] : d.want ? 'CERRAR' : 'ABRIR'; }, on: () => !(d.want && Math.abs(d.ns ? g.p.z - d.wz : g.p.x - d.wx) < 0.45), fn() { if (d.lock) { A.sfx('locked', { x: d.wx, z: d.wz }); return; } d.want = !d.want; A.sfx('door', { x: d.wx, z: d.wz }, 1); g.noiseAt(5); } });
  for (const h of W.hides) it({ p: V3(h.x, h.kind === 'locker' ? 1.3 : 0.7, h.z), r: h.kind === 'locker' ? 1.7 : 2, w: -0.15, s: h.kind === 'locker' ? 'ESCONDERTE EN LA TAQUILLA' : 'METERTE DEBAJO', on: () => g.act > 0, fn() { g.hidden = h; g.wasLight = g.light; g.light = false; g.back = { x: g.p.x, z: g.p.z }; g.p.x = h.x; g.p.z = h.z; g.yaw = h.ry + Math.PI; g.pitch = 0; A.sfx('locker', null, 0.7); g.hint('hide', 'LINTERNA APAGADA. MANTÉN [ESPACIO] CUANDO ESTÉ CERCA.'); } });
}
function findI() { let b = null, bs = 0.74; for (const i of I) { const dx = i.p.x - cam.position.x, dy = i.p.y - cam.position.y, dz = i.p.z - cam.position.z, d = Math.hypot(dx, dy, dz); if (Math.hypot(dx, dz) > i.r || !i.on()) continue; const dot = (dx * g.look.x + dy * g.look.y + dz * g.look.z) / d + (i.w || 0) + (i.door ? 0.02 : 0); if (dot > bs) { bs = dot; b = i; } } return b; }

/* ---------- Bucle principal de juego ---------- */
function prologue(dt) {
  pro += dt; const once = (t, k, f) => { if (pro >= t && !proF[k]) { proF[k] = 1; f(); } }, B = 27;
  g.p.x = 30; g.p.z = 3.95; g.eye = 1.25; g.yaw = clamp(angDiff(g.yaw, 0), -1.5, 1.5); g.pitch = clamp(g.pitch, -0.7, 0.6);
  once(0.2, 'a', () => { A.level('rumble', 0.4, 1); A.level('hum', 0.05, 1); A.level('air', 0.16, 1); A.level('static', 0); A.level('dread', 0); big('14 AGO 2011', '03:17 UTC — ÓRBITA DE JÚPITER', 4); }); once(2.5, 'b', () => say('intro'));
  once(9, 'c', () => { say('signal'); logs.push('!! FREC DESCONOCIDA', 'ORIGEN: INTERIOR'); }); if (pro > 11 && pro < B) { const k = smooth(12, B, pro); g.sig = 0.25 + k; A.musicBox(0.35 + k * 1.1, { x: 28.7, y: 1.2, z: 2 }); if ((proF.k = (proF.k || 0) - dt) <= 0) { proF.k = lerp(1.15, 0.42, k); A.sfx('keys', { x: 28.7, y: 1.2, z: 2 }, 0.7 + k); } A.level('static', k * k * 0.16, 0.2); A.level('whine', k * k * 0.02, 0.2); g.gl = Math.max(g.gl, k * k * 0.55); if (pro > 20 && Math.random() < dt * 5 * k) W.setMode(Math.random() < 0.5 ? 'normal' : 'off'); } once(17, 'l', () => logs.push('ES UNA CANCION', '"CASEOH MY DEAR"'));
  once(B, 'x', () => { W.setMode('off'); A.sfx('powerdown', null, 1.2); A.level('static', 0, 0.02); A.level('whine', 0, 0.02); A.level('hum', 0, 0.02); A.level('air', 0.02, 0.1); A.musicBox(0); g.sig = 0; for (const f of W.floats) { f.y = f.v.clone(); } });
  if (pro > B + 0.5 && pro < B + 7) for (const f of W.floats) { f.m.position.addScaledVector(f.y, dt); f.y.multiplyScalar(1 - dt * 0.12); if (f.m.position.y > 2.5) f.y.y = -0.02; f.m.rotation.x += f.w.x * dt; f.m.rotation.y += f.w.y * dt; f.m.rotation.z += f.w.z * dt; }
  once(B + 1.2, 'e', () => { for (const k of ['cam', 'log']) W.crtMat[k].color.set(0xffffff); g.shapes = true; logs.push('GRAVEDAD: 0.00', 'CAM DUCTOS: ???'); sub('…', 1); }); for (const [i, t] of [2, 2.6, 3.4].entries()) once(B + t, 'd' + i, () => A.sfx('bang', { x: [30, 22, 38][i], z: [12, 6, 6][i] }, 1.5)); once(B + 4.4, 'du', () => A.sfx('duct', { x: 27, y: 2.8, z: 6 }, 1.4));
  if (pro > B + 7) for (const f of W.floats) if (f.m.position.y > f.base.y || f.m.position.z > 2.6) { f.y.y -= 9 * dt; f.m.position.addScaledVector(f.y, dt); const fl = f.m.position.z > 2.55 ? 0.03 : f.base.y; if (f.m.position.y < fl) { f.m.position.y = fl; f.y.set(0, 0, 0); f.m.rotation.x = f.m.rotation.z = 0; if (fl < 0.1) f.base.y = -9; } }
  once(B + 7.5, 'cl', () => A.sfx('clatter', { x: 30, y: 0.9, z: 2.6 }, 1.4)); once(B + 8.4, 'r', () => { W.setMode('red'); bedOn(); say('black'); });
  if ((store.get('seen', 0) && (press.skip || press.use)) || pro > B + 12) { if (pro < B + 8) { W.setMode('red'); bedOn(); A.stopVoice(); subs = []; for (const f of W.floats) { f.m.position.copy(f.base); } A.level('whine', 0); A.musicBox(0); g.shapes = true; g.sig = 0; } store.set('seen', 1); g.mode = 'play'; g.p.z = 5.4; g.light = true; hintQ.length = 0; hintT = 0; g.hint(null, touch ? 'IZQUIERDA: MOVERTE (ESTIRA PARA CORRER). DERECHA: MIRAR.' : 'WASD: MOVERTE   E: USAR   F: LINTERNA   ESC: PAUSA'); $('big').textContent = ''; }
}
function move(dt) {
  if (g.hidden) {
    const h = g.hidden; vel = 0; g.yaw = h.ry + Math.PI + clamp(angDiff(g.yaw, h.ry + Math.PI), -0.75, 0.75); g.pitch = clamp(g.pitch, -0.35, 0.35); g.eye = damp(g.eye, h.y, 8, dt); const o = h.kind === 'locker' ? 0.4 : 0.45; g.p.x = h.x + Math.sin(h.ry) * o; g.p.z = h.z + Math.cos(h.ry) * o; if (press.use) { g.p.x = g.back.x; g.p.z = g.back.z; g.hidden = null; g.light = g.wasLight && g.bat > 0; A.sfx('locker', null, 0.6); press.use = 0; } return; }
  let x = (K.r ? 1 : 0) - (K.l ? 1 : 0) + tm.x, z = (K.b ? 1 : 0) - (K.f ? 1 : 0) + tm.y; const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; }
  g.crouch = !!K.crouch; const run = K.run && l > 0.1 && !g.crouch && g.st > 0.02 && !K.crank; g.st = clamp(g.st + (run ? -dt / 6.5 : dt / 9)); const sp = (g.crouch ? 1.05 : run ? 3.75 : 2.05) * (g.hurt ? 0.93 : 1) * (K.crank ? 0.6 : 1); vel = damp(vel, l > 0.05 ? sp * Math.min(1, l) : 0, 9, dt);
  if (l > 0.05) { const s = Math.sin(g.yaw), c = Math.cos(g.yaw), q = (vel * dt) / Math.min(1, l), ox = g.p.x, oz = g.p.z; g.p.x += (x * c + z * s) * q; g.p.z += (z * c - x * s) * q; collide(g.p); const d = Math.hypot(g.p.x - ox, g.p.z - oz); bob += d * 3.4; stepD += d; if (stepD > (run ? 1.05 : 0.78)) { stepD = 0; A.sfx('step', null, g.crouch ? 0.12 : run ? 0.8 : 0.38); if (Math.random() < 0.4) A.sfx('suit', null, 0.8); g.noiseAt(run ? 11 : g.crouch ? 1 : 4); } }
  else collide(g.p); g.eye = damp(g.eye, g.crouch ? 0.95 : 1.62, 9, dt);
}
function tools(dt) {
  if (press.light && g.act > 0) { if (g.bat > 0 || g.light) { g.light = !g.light; A.sfx('sw', null, 0.7); } else { A.sfx('dry', null, 0.4); g.hint(null, 'BATERÍA AGOTADA: MANTÉN [R] PARA GIRAR EL DINAMO.'); } }
  if (g.light) { g.bat -= dt / 165; if (g.bat <= 0) { g.bat = 0; g.light = false; A.sfx('sw'); g.hint(null, 'BATERÍA AGOTADA: MANTÉN [R] PARA GIRAR EL DINAMO. HACE RUIDO.'); } }
  if (K.crank && g.act > 0) { g.bat = Math.min(1, g.bat + dt * 0.13); crankT -= dt; if (crankT <= 0) { crankT = 0.24; A.sfx('crank', null, 0.75); g.noiseAt(15); } }
  g.flick = Math.max(0, g.flick - dt); const nr = Math.max(0, thr - 0.35), bl = g.flick > 0 ? (Math.random() < 0.5 ? 0 : 0.35) : Math.random() < nr * 0.35 ? 0.2 : g.bat < 0.15 && Math.random() < 0.12 ? 0.3 : 1; g.lightOn = g.light; flashL.userData.k = g.light ? bl : 0;
  const want = K.hold && g.air > 0 && !g.spent; if (want && !g.holding) A.sfx('gasp', null, 0.5); if (!want && g.holding) A.sfx('gasp', null, g.air < 0.1 ? 1.2 : 0.7); if (K.hold && g.air <= 0 && !g.spent) { g.spent = true; g.noiseAt(5); } if (!K.hold) g.spent = false; g.holding = !!want; g.air = clamp(g.air + (g.holding ? -dt / 14 : dt / 5));
  if (press.w1 && g.hasGun) { g.wep = 1; A.sfx('sw', null, 0.5); } if (press.w2 && g.hasScan) { g.wep = 2; A.sfx('sw', null, 0.5); }
  if (press.fire && g.wep === 1 && !g.hidden && recoil < 0.25) { if (g.ammo > 0) { g.ammo--; recoil = 1; cyl += Math.PI / 3; A.sfx('shot', null, 1.1); A.level('whine', 0.035, 0.02); later(0.5, () => A.level('whine', 0, 1.2)); flash = opt.fl ? 0.12 : 0.9; g.shake = 1; g.gl = 0.7; g.noiseAt(30); g.pitch = Math.min(1.3, g.pitch + 0.13); g.yaw += (Math.random() - 0.5) * 0.07; let hit = false; for (const e of [aby, cent, golden, clones]) { if (hit || e.state === 'away') continue; const d = D(e, g.p), dot = ((e.x - g.p.x) * g.fwd.x + (e.z - g.p.z) * g.fwd.z) / d; if (dot > (d < 3 ? 0.8 : 0.955) && los(g.p.x, g.p.z, e.x, e.z)) hit = e.shot(g); } if (hit && hit !== true) hit = true; if (g.finale) g.finale.stun = 3; if (g.ammo === 0) g.hint(null, 'SIN BALAS. YA NO QUEDA NADA QUE LAS DETENGA.'); } else { A.sfx('dry'); cyl += Math.PI / 3; } }
  recoil = Math.max(0, recoil - dt * 2.2); scanner(dt);
}
// Botones táctiles
const setT = (b, t) => { const e = b.lastElementChild; if (e.textContent !== t) e.textContent = t; };
{
  const hold = (id, f) => { const b = $(id); let k = null; const up = () => { if (k) K[k] = 0; k = null; b.classList.remove('on'); };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* sin captura */ } b.classList.add('on'); k = f(); if (k) { K[k] = 1; press[k] = 1; } }); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, up); };
  hold('act', () => 'use'); hold('bFire', () => (g.hidden ? 'hold' : 'fire')); hold('bLight', () => 'light'); hold('bCrank', () => 'crank'); hold('bTapes', () => 'tape'); hold('bSwap', () => (g.wep === 1 ? 'w2' : 'w1'));
  const tog = (id, f) => $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); f(); });
  tog('bRun', () => { runT = runT ? 0 : 1; K.run = runT; if (runT) K.crouch = 0; }); tog('bCrouch', () => { K.crouch = K.crouch ? 0 : 1; if (K.crouch) runT = K.run = 0; });
  $('tp').addEventListener('pointerdown', (e) => { e.preventDefault(); pause(true); });
}
function pads() {
  const p = g.mode === 'play', c = (id, k, v) => $(id).classList.toggle(k, !!v), h = p && g.hidden, scan = g.wep === 2, seen = p && !h && clones.state === 'stand' && D(clones, g.p) < 8 && los(g.p.x, g.p.z, clones.x, clones.z);
  c('bFire', 'off', !p || !(g.hasGun || g.hasScan)); c('bFire', 'scan', scan && !h); c('bFire', 'hold', h); setT($('bFire'), h ? 'AGUANTAR' : scan ? 'ESCANEAR' : 'DISPARAR'); c('bFire', 'dim', p && !h && !scan && !g.ammo);
  c('bSwap', 'off', !p || h || !(g.hasGun && g.hasScan)); setT($('bSwap'), scan ? 'REVÓLVER' : 'ESCÁNER'); c('bSwap', 'hot', seen && !scan);
  c('bLight', 'off', !p || !g.act); c('bLight', 'on', g.light); c('bCrank', 'off', !p || !g.act); c('bCrank', 'hot', g.bat < 0.3); c('bRun', 'off', !p || h); c('bCrouch', 'off', !p || h); c('bRun', 'on', K.run); c('bCrouch', 'on', K.crouch); c('bTapes', 'off', !p || !g.last); c('bTapes', 'on', board.k);
  const sk = g.mode === 'prologue' && store.get('seen', 0); c('act', 'off', !p && !sk); c('act', 'go', p && (h || cur)); c('act', 'dim', p && !h && !cur); setT($('act'), sk ? 'SALTAR' : h ? 'SALIR' : cur?.door && !cur.door.lock ? (cur.door.want ? 'CERRAR' : 'ABRIR') : 'USAR');
}
function scanner(dt) {
  const on = g.wep === 2 && K.fire && !g.hidden; let tgt = null;
  if (on) { const c = (o, n) => ({ x: o.x, z: o.z, n }); const L = [...(clones.state === 'stand' ? [c(clones, 'clone')] : []), ...bodies]; let bd = 9; for (const o of L) { const dx = o.x - g.p.x, dz = o.z - g.p.z, d = Math.hypot(dx, dz); if (d < bd && (dx * g.fwd.x + dz * g.fwd.z) / d > (d < 2.5 ? 0.85 : 0.955) && los(g.p.x, g.p.z, o.x, o.z)) { tgt = o; bd = d; } } if (g.sec.file && g.pitch < -0.95) tgt = { x: g.p.x, z: g.p.z, n: 'self' };
    beepT -= dt; if (beepT <= 0) { beepT = tgt ? lerp(0.5, 0.12, scan?.k || 0) : 0.8; A.sfx('beep', null, 0.8); g.noiseAt(9); } }
  if (!on || !tgt) { if (scan && !scan.done) scan = null; if (!on && scan?.done && (scan.done -= dt) <= 0) scan = null; } else if (!scan || (scan.n !== tgt.n && !scan.done)) scan = { n: tgt.n, k: 0 };
  if (on && tgt && scan && !scan.done) { scan.k += dt / 1.7; if (scan.k >= 1) { scan.done = 3.5; const r = { clone: ['00 BPM', 'ADN HUMANO: COPIA', '¡CLON!', 'bad'], cad: ['00 BPM', 'TEJIDO FRÍO', 'CADÁVER', 'bad'], suit: ['72 BPM', 'MASA: 0.0 KG', 'HUMANO', 'good'], self: ['00 BPM', 'CDTE. CASEOH', '¡CLON!', 'bad'] }[scan.n]; scan.r = r; A.sfx(r[3]);
    if (scan.n === 'clone') { clones.expose(); g.san = Math.min(1, g.san + 0.08); } if (scan.n === 'suit' && !g.sec.suit) { g.sec.suit = 1; sub('El traje está vacío. Y tiene pulso.', 4); if (g.tapes.has('algo')) checkpoint(); } if (scan.n === 'self' && !g.sec.self) { g.sec.self = 1; subs = [['Cero pulsaciones.', 3], ['Llevas sin respirar desde las 03:17.', 4], ['En la cápsula hay otra palanca.', 4]]; subT = 0; g.gl = 1; A.sfx('drone', null, 1.5); checkpoint(); } } }
  if (g.wep === 2 && (g.frame & 3) === 0) { const { g: c, w, h } = scanV.tex.userData; c.fillStyle = 'rgba(2,20,9,.7)'; c.fillRect(0, 0, w, h); c.fillStyle = c.strokeStyle = scan?.r?.[3] === 'bad' ? '#ff5a3c' : '#66ffa0'; c.lineWidth = 3; c.font = 'bold 26px monospace'; c.fillText('BIO-SCAN', 12, 32); if (scan?.done) { c.font = 'bold 56px monospace'; c.fillText(scan.r[0], 12, 104); c.font = '21px monospace'; c.fillText(scan.r[1], 12, 146); c.font = 'bold 42px monospace'; c.fillText(scan.r[2], 12, 210); } else { c.beginPath(); for (let x = 0; x < w; x += 4) { const q = ((x / w) * 3 + g.t * 1.3) % 1; c.lineTo(x, 130 + (scan ? (q > 0.45 && q < 0.55 ? Math.sin(q * 62) * 34 : 0) * (scan.n === 'suit' ? 1 : 0.18) : 0) + (Math.random() - 0.5) * 5); } c.stroke(); c.font = '22px monospace'; c.fillText(on ? (tgt ? 'LEYENDO ' + Math.floor((scan?.k || 0) * 100) + '%' : 'SIN OBJETIVO') : 'EN ESPERA', 12, 226); } scanV.tex.needsUpdate = true; }
}
/* Flecha guía: primer tramo del camino al objetivo */
let navT = 0, navP = null, navD = 0;
function target() {
  const P = (o) => ({ x: o.position.x, z: o.position.z }), i = W.items; if (g.finale || g.hidden) return null; if (!g.hasGun) return P(i.gun); if (!g.hasScan) return P(i.scanner);
  if (g.tapes.size === 4) return g.sec.suit && !g.sec.file ? { x: 35.3, z: 8.6 } : { x: 54.6, z: 44 };
  const L = []; if (!g.tapes.has('kreek')) L.push(P(i.tape_kreek)); if (!g.tapes.has('speed')) L.push(g.steam ? { x: 51.5, z: 30.2 } : P(i.tape_speed)); if (!g.tapes.has('algo')) L.push({ x: 30, z: 52.6 }); if (!g.tapes.has('joe')) L.push(g.power ? P(i.tape_joe) : { x: 51.5, z: g.steam ? 30.2 : 35.8 });
  let b = null, bd = 1e9; for (const t of L) { const d = path(g.p.x, g.p.z, t.x, t.z).length || 90; if (d < bd) { bd = d; b = t; } } return b;
}
function guide(dt) {
  navT -= dt; if (navT <= 0) { navT = 0.4; const t = opt.nav && target(); navP = null; if (t) { const l = path(g.p.x, g.p.z, t.x, t.z); navD = l.length * 2; if (l.length < 3) { navP = t; navD = Math.hypot(t.x - g.p.x, t.z - g.p.z); } else for (const q of l.slice(0, 7)) if (!navP || los(g.p.x, g.p.z, q[0], q[1])) navP = { x: q[0], z: q[1] }; } $('nav').style.opacity = navP && $('tape').hidden ? 1 : 0; if (navP) set($('nav').lastElementChild, Math.round(navD) + ' m'); }
  if (navP) $('nav').firstElementChild.style.transform = `rotate(${angDiff(g.yaw, Math.atan2(-(navP.x - g.p.x), -(navP.z - g.p.z)))}rad)`;
}
function play(dt) {
  guide(dt); if (press.tape) { if (board.k) board.stop(); else if (g.last) playTape(g.last); else g.hint(null, 'AÚN NO TIENES NINGUNA GRABACIÓN.'); }
  if (picT > 0) { picT -= dt; if (picT <= 0 || (picT < 6.4 && press.use) || D(picAt, g.p) > 0.8) { picT = 0; $('pic').hidden = true; press.use = 0; } }
  move(dt); tools(dt);
  cur = g.hidden ? null : findI(); if (cur) { if (cur.hold) { if (K.use) { holdT += dt; cur.tick?.(dt); if (holdT >= cur.hold) { holdT = 0; K.use = 0; cur.fn(); } } else holdT = 0; } else if (press.use) cur.fn(); } else holdT = 0;
  // Amenazas
  golden.update(dt, g); cent.update(dt, g); aby.update(dt, g); clones.update(dt, g); if (g.mode !== 'play') return; if (golden.state === 'face' && !frozen && frz > 0) { frz -= dt; if (frz <= 0) frozen = 1.05; }
  const prox = (e, r) => (e.state === 'away' ? 0 : clamp(1 - D(e, g.p) / r)); thr = Math.max(prox(golden, 12) * 0.7, prox(cent, 9), prox(aby, 13), prox(clones, 7) * 0.5, g.finale ? 0.7 : 0); g.danger = Math.max(prox(aby, 24) > 0 && aby.state === 'chase' ? 1 : 0, prox(aby, 12), prox(cent, 7));
  g.san = clamp(g.san + (g.lightOn ? (thr > 0.4 ? -0.004 : 0.0045) : g.hidden ? -0.003 : -0.011) * dt, 0, 1); if (g.san <= 0.001) return die('golden', null);
  // Vapor ardiente
  if (g.steam && Math.abs(g.p.z - 31.4) < 1.15 && Math.abs(g.p.x - 55) < 1.4) { g.hint('steam', 'VAPOR A 400°. BUSCA LA VÁLVULA.'); g.gl = Math.max(g.gl, 0.3); } W.steams.wall.material.uniforms.uOn.value = damp(W.steams.wall.material.uniforms.uOn.value, g.steam ? 1 : 0, 1.5, dt);
  // Ambiente
  creakT -= dt; if (creakT <= 0) { creakT = 9 + Math.random() * 20; const a = Math.random() * 6.28, q = { x: g.p.x + Math.cos(a) * 9, y: 2.6, z: g.p.z + Math.sin(a) * 9 }; A.sfx(pick(['creak', 'creak', 'duct', 'thud']), q, 0.7); }
  if (g.act >= 2 && !g.finale) { cabT -= dt; if (cabT <= 0) { const i = W.cabins.findIndex((c) => D(c, g.p) < 7.5); cabT = 5; if (i >= 0) { cabT = 45; A.sfx('bang', W.cabins[i], 0.5); A.voice('knock', { pos: W.cabins[i], g: 2, main: false }); setTimeout(() => A.voice(['m_joe', 'm_speed', 'm_kreek'][i], { pos: W.cabins[i], g: 1.8, main: false }), 700); g.hint('cab', 'TÚ YA VISTE SU CUERPO. NO ABRAS.'); } } }
  if (!g.sec.walk && g.act >= 1 && g.p.z > 15 && g.p.z < 17 && g.p.x > 41) { g.sec.walk = 1; W.walker.visible = true; A.sfx('drone', null, 1.2); g.gl = 0.6; later(13, () => { g.flick = 0.5; W.walker.visible = false; }); } if (W.walker.visible) { W.walker.rotation.y = damp(W.walker.rotation.y, Math.atan2(g.p.x - 48, g.p.z - 6), 1, dt); }
  if (g.finale) finale(dt);
}
function die(by, e) {
  g.mode = 'dead'; dead = 0; killBy = by; killer = e?.m || (by === 'golden' ? golden.m : null); g.hidden = null; board.stop(); $('pic').hidden = true; subs = []; A.sfx('sting', null, 1.2); A.sfx('munch', null, 1.5); A.level('rumble', 0.2); A.musicBox(0); flash = opt.fl ? 0 : 0.4; g.gl = 1; hintQ.length = 0;
}
function dying(dt) {
  dead += dt; const c = cam.position, k = smooth(0.1, 0.9, dead); g.eye = lerp(g.eye, 0.13, k * 0.25); g.roll = 1.25 * k + Math.sin(dead * 16) * 0.05 * (1 - k); g.pitch = lerp(g.pitch, 0.22, k * 0.1);
  if (killer && dead < 3.4) { killer.visible = true; const q = lerp(1.7, 0.72, smooth(0.7, 3, dead)); killer.position.set(c.x + g.fwd.x * q, Math.max(0.42, c.y + 0.4), c.z + g.fwd.z * q); killer.rotation.set(0.15, g.yaw, 0.3 + Math.sin(dead * 12) * 0.08); killer.scale.setScalar(0.85); } if (dead > 1.3 && !proF.m) { proF.m = 1; A.sfx('munch', null, 2); A.sfx('click', null, 1.6); }
  g.gl = Math.max(g.gl, 0.25 + dead * 0.12); if (dead > 3.4 && !proF.r) { proF.r = 1; if (killer) killer.visible = false; A.sfx('rew', null, 1); big('◄◄ REW', { golden: 'La miraste demasiado tiempo.', centipede: 'Odian la luz. Aman el ruido.', abyssal: 'No se puede matar. Escóndete y no respires.', clone: 'No tenía pulso.' }[killBy], 4); }
  if (dead > 6.6) { proF.m = proF.r = 0; g.roll = 0; $('big').textContent = ''; killer = null; const a = g.ammo; load(); g.ammo = Math.max(a, 0); if (save) save.a = g.ammo; else { g.p.x = 30; g.p.z = 6; g.hint(null, 'LA CINTA NO GUARDA BALAS NUEVAS.'); } g.gl = 1; }
}
/* ---------- Final ---------- */
function startFinale() { g.finale = { t: 0, b: 2, stun: 0, k: 0 }; const d = doorById.capsule; d.want = false; d.lock = 'fin'; A.sfx('door', { x: d.wx, z: d.wz }, 1.4); for (const e of [golden, cent, aby]) e.away(999); clones.gone(); clones.cd = 999; big('ACTO 4', 'Encubrimiento federal'); logs.push('TX A LA TIERRA...', 'NO ABRAS LA PUERTA'); g.hint(null, 'TRANSMITIENDO. ALGO GOLPEA LA PUERTA.'); aby.put({ x: 46.4, z: 44 }); aby.state = 'door'; aby.stun = 99; }
function finale(dt) {
  const f = g.finale, d = doorById.capsule; f.t += dt; f.stun = Math.max(0, f.stun - dt); if (!f.stun) f.b -= dt; const T = 34; f.k = clamp(f.t / T); aby.stun = 99; aby.m.visible = true; aby.x = 46.6; aby.z = 44; aby.m.position.set(46.7, 1.4, 44); aby.m.rotation.set(0, Math.PI / 2, 0);
  if (f.b <= 0) { f.b = lerp(4.2, 0.9, f.k) * (0.7 + Math.random() * 0.5); A.sfx('bang', { x: 48, z: 44 }, 2.2 + f.k * 1.6); g.shake = 0.7 + f.k * 0.5; g.flick = 0.35; g.gl = Math.max(g.gl, 0.4 + f.k * 0.4); d.open = Math.min(0.42, 0.06 + f.k * 0.36); if (Math.random() < 0.4) A.sfx('growl', { x: 47, z: 44 }, 1.5); } g.sig = f.k * 1.2; A.level('static', f.k * f.k * 0.13, 0.2); A.musicBox(0.3 + f.k, { x: 47, y: 1.4, z: 44 }); if (f.t > T * 0.5 && !f.v) { f.v = 1; A.voice('m_dear', { pos: { x: 47, z: 44 }, g: 2.6, main: false }); sub('«CaseOh, my dear. Mírame.»', 3); } if (f.t > T) ending(false);
}
const typed = []; let fedT = 0, fedI = 0, fedB = 0;
function ending(secret) {
  if (g.mode === 'end') return; g.mode = 'end'; fin = secret; board.stop(); $('pic').hidden = true; A.level('static', 0, 0.02); A.level('rumble', 0.25); A.musicBox(secret ? 0.7 : 0.25); A.sfx('powerdown', null, 0.7); $('hud').hidden = $('touch').hidden = true; $('big').textContent = ''; subs = []; hintQ.length = 0; const f = $('fed'); f.hidden = false; f.textContent = ''; fedI = 0; fedT = -1.5; fedB = 3; typed.length = 0; W.setMode('off'); aby.away(999); g.finale = 0; if (!store.get('ends')) store.set('ends', {}); store.set('ends', { ...store.get('ends', {}), [secret ? 'b' : 'a']: 1 }); store.set('save', null); save = null; document.exitPointerLock?.();
  typed.push(...(secret ? [['b', 'TAPE NOT RECOVERED'], ['b', '15 YEARS LATER'], ['p', '14 AGO 2026 — ARCHIVO DE INCIDENTES // ODYSSEY-9\n'], ['p', 'La cápsula se soltó a las 04:02 UTC y cayó a Júpiter con las cuatro cintas, las llaves y el comandante.\n'], ['p', 'Tripulantes que regresaron a la Tierra: 0.'], ['p', 'Clones que regresaron a la Tierra: 0.\n'], ['v', 'secret'], ['p', 'Especialista #04, '], ['u', 'MATEO █████ █████'], ['p', ', presenta 72 pulsaciones por minuto desde 2011. Nadie sabe dónde.\n'], ['e', 'FINAL SECRETO: O. ALGO']]
    : [['b', 'COVERED UP BY FEDS'], ['b', '15 YEARS LATER'], ['p', '14 AGO 2026 — TRANSMISIÓN INTERCEPTADA // CLASIFICADO\n'], ['p', '"Out of the 5 crew members on the ship, only 1 made it back alive. Captain Case Owen Baker managed to get into an escape pod and launched back toward Earth."\n'], ['v', 'feds'], ['p', 'Esta cinta fue recuperada en 2011. Se ordenó su encubrimiento. Las familias recibieron cartas.\n'], ['p', 'Quince años después, la tripulación de la Odyssey-9 volvió a casa:\n'], ['p', '   J. BARTOLOZZI ..... en su casa. Sin pulso.'], ['p', '   D. WATKINS JR. .... en su casa. Sin pulso.'], ['p', '   F. WALDRON ........ en su casa. Sin pulso.'], ['p', '   CPT. C. O. BAKER .. en su casa. Sin pulso.'], ['p', '   M. O ALGO ......... '], ['u', 'REDACTED REDACTED'], ['p', '\nSi alguien que conoces estuvo ahí, no lo mires a la cara. No abras la puerta.\n'], ['e', '>> LA PUERTA DE TU CABINA ACABA DE CEDER <<']]));
}
function ended(dt) {
  fedT += dt; fedB -= dt; if (!fin && fedB <= 0 && fedI < typed.length) { fedB = 1.4 + Math.random() * 2.4; A.sfx('bang', { x: g.p.x - 3, z: g.p.z }, 1 + fedI * 0.13); }
  const f = $('fed'); while (fedI < typed.length) { const [k, s] = typed[fedI]; if (k === 'v') { A.voice(s); fedI++; continue; } let e = f.children[fedI]; while (f.children.length <= fedI) { e = document.createElement({ b: 'b', u: 'u', e: 'em' }[typed[f.children.length][0]] || 'span'); f.append(e); } const n = Math.floor(fedT * (k === 'b' ? 16 : 34)); if (n < 0) return; if (n < s.length) { e.textContent = s.slice(0, n); return; } e.textContent = s + (k === 'p' && !s.endsWith(', ') && !s.endsWith('.. ') ? '\n' : k === 'u' ? '' : ''); fedI++; fedT = -0.35; }
  if (fedI === typed.length && fedT > 1.5) { fedI++; A.sfx(fin ? 'drone' : 'sting', null, 1.2); if (!fin) { A.sfx('crack', null, 1.6); A.sfx('munch', null, 1.4); } const e = store.get('ends', {}), d = document.createElement('div'); d.textContent = `\nFIN DE LA CINTA — finales vistos: ${(e.a ? 1 : 0) + (e.b ? 1 : 0)}/2${e.b ? '' : '\nPista: el traje #04 está vacío, pero nadie lo ha escaneado.'}`; f.append(d); const b = document.createElement('button'); b.textContent = '◄◄ Rebobinar'; b.onclick = toTitle; f.append(b); f.scrollTop = 1e5; }
}

/* ---------- Cámara, luces de jugador y HUD ---------- */
const uv3 = V3(), uq = new THREE.Quaternion();
let agc = 1, night = 1; const aim = () => { let d = 0.6; const x = g.p.x, z = g.p.z; while (d < 10 && los(x, z, x + g.fwd.x * d, z + g.fwd.z * d)) d += 0.5; for (const e of [golden, cent, aby, clones]) if (e.m?.visible) { const q = Math.hypot(e.m.position.x - x, e.m.position.z - z); if (q < d && (e.m.position.x - x) * g.fwd.x + (e.m.position.z - z) * g.fwd.z > q * 0.9) d = q; } return Math.min(d, g.eye / Math.max(0.05, -Math.sin(g.pitch))); }; // ganancia automática de videocámara
function rig(dt) {
  agc = damp(agc, lerp(0.24, 1.7, smooth(0.4, 8, aim())), 5, dt);
  g.shake = damp(g.shake, 0, 3.2, dt); const s = g.shake * (opt.fl ? 0.35 : 1), br = Math.sin(g.t * 1.15) * 0.006 * (g.holding ? 0 : 1), by = Math.sin(bob) * 0.028 * clamp(vel / 2);
  cam.position.set(g.p.x + Math.cos(g.yaw) * Math.cos(bob / 2) * 0.018 * clamp(vel / 2), g.eye + by + br + (Math.random() - 0.5) * s * 0.05, g.p.z); cam.rotation.set(g.pitch + (Math.random() - 0.5) * s * 0.05 + (g.act >= 3 && g.san < 0.5 ? Math.sin(g.t * 0.8) * 0.02 : 0), g.yaw + (Math.random() - 0.5) * s * 0.05, (g.roll || 0) + Math.cos(bob / 2) * 0.005 + (g.mode === 'prologue' && pro > 27.5 && pro < 34 ? Math.sin((pro - 27.5) * 0.48) * 0.13 : 0)); cam.updateMatrixWorld();
  cam.getWorldDirection(g.look); g.fwd.set(-Math.sin(g.yaw), 0, -Math.cos(g.yaw));
  flV.lerp(g.look, 1 - Math.exp(-dt * 13)).normalize(); flashL.position.set(0.16, -0.05, 0.7).applyMatrix4(cam.matrixWorld); flashL.target.position.copy(flashL.position).addScaledVector(flV, 6); flashL.target.updateMatrixWorld(); const k = flashL.userData.k ?? 0; flashL.intensity = 40 * agc * k * lerp(0.65, 1, smooth(0, 0.3, g.bat)); flashL.visible = true; kLight.intensity = recoil > 0.86 ? 90 : golden.state === 'face' || (g.mode === 'dead' && dead < 3.4) ? 2.4 : g.mode === 'play' ? (g.light ? 2.6 : 1.5) : 0; kLight.position.copy(cam.position).addScaledVector(g.look, recoil > 0.86 ? 0.8 : g.mode === 'play' && golden.state !== 'face' ? -0.7 : 0.12); kLight.position.y += recoil > 0.86 ? 0 : g.mode === 'play' && golden.state !== 'face' ? 0.75 : -0.2;
  const v = view, sw = Math.sin(bob / 2) * 0.009 * clamp(vel / 2), sb = Math.abs(Math.cos(bob / 2)) * 0.009 * clamp(vel / 2); v.visible = g.mode === 'play' && !g.hidden; gunV.visible = g.wep === 1; scanV.g.visible = g.wep === 2; const rc = recoil ** 2; gunV.position.set(0.17 + sw, -0.175 - sb + rc * 0.05, -0.4 + rc * 0.13); gunV.rotation.set(rc * 0.85, 0.045, rc * 0.12); gunV.userData.cyl.rotation.z = damp(gunV.userData.cyl.rotation.z, cyl, 18, dt); const sc = K.fire ? 1 : 0; view.userData.s = damp(view.userData.s || 0, sc, 9, dt); const q = view.userData.s; scanV.g.position.set(lerp(0.17, 0.1, q) + sw, lerp(-0.17, -0.105, q) - sb, lerp(-0.4, -0.33, q)); scanV.g.rotation.set(-0.25, -0.22, 0.03);
  const u = post.mAO.uniforms; u.uFlash.value = k; uv3.copy(flV).transformDirection(cam.matrixWorldInverse); u.uFD.value.copy(uv3); W.pool.forEach((l, i) => { uv3.copy(l.position).applyMatrix4(cam.matrixWorldInverse); u.uL.value[i].set(uv3.x, uv3.y, uv3.z, l.intensity); u.uLC.value[i].copy(l.color); }); W.uDu.uF.value.copy(flV); W.uDu.uL.value = k; A.listener(cam.position, g.look);
}
const mm = (s) => String(Math.floor(s)).padStart(2, '0'); let hudT = 0; const set = (e, s) => { if (e.textContent !== s) e.textContent = s; };
function hud(dt) {
  if (g.mode === 'dead' && dead > 3.4) tc = Math.max(862, tc - dt * 60); else tc += dt; subT += dt; if (subs.length && subT > subs[0][1]) { subs.shift(); subT = 0; } set($('sub'), subs[0]?.[0] || ''); if (bigT > 0 && (bigT -= dt) <= 0) $('big').textContent = '';
  hintT -= dt; if (hintT <= 0) { if (hintQ.length) { set($('hint'), hintQ.shift()); $('hint').style.opacity = 1; hintT = 5.2; } else $('hint').style.opacity = 0; }
  if (board.k && !board.tick()) { $('tape').hidden = true; if (clueK && g.mode === 'play') g.hint(null, CLUE[clueK]); clueK = null; }
  if (touch) pads();
  hudT -= dt; $('ring').style.opacity = holdT > 0 || g.holding || g.air < 0.98 ? 1 : 0; $('ring').firstElementChild.style.width = (holdT > 0 && cur ? holdT / cur.hold : g.air) * 100 + '%'; $('hud').style.transform = g.gl > 0.45 ? `translateX(${(Math.random() - 0.5) * g.gl * 26}px)` : ''; if (hudT > 0) return; hudT = 0.1;
  const p = g.mode === 'play'; set($('tc'), `[${mm(tc / 3600)}:${mm((tc / 60) % 60)}:${mm(tc % 60)}]`); set($('prompt'), picT > 0 ? '' : p && g.hidden ? (touch ? '' : '[E] SALIR') : p && cur ? (cur.door?.lock ? '' : cur.hold ? (touch ? 'MANTÉN: ' : '[E] MANTÉN: ') : touch ? '' : '[E] ') + cur.s : ''); set($('tapes'), p && g.act ? `${board.k ? 'PLAY ►' : 'SP ■'}  CINTAS ${g.tapes.size}/4` : ''); const bar = (v, n = 8) => '█'.repeat(Math.ceil(v * n)) + '░'.repeat(n - Math.ceil(v * n));
  set($('bat'), p && g.act ? `BATT ${bar(g.bat)}` : ''); set($('trk'), p && g.act ? `TRACKING ${bar(g.san)}${g.hurt ? '  HERIDO' : ''}` : ''); set($('amm'), p && g.wep === 1 ? `.38 ${'●'.repeat(g.ammo)}${'○'.repeat(6 - g.ammo)}` : p && g.wep === 2 ? 'BIO-SCAN' : ''); set($('obj'), p ? objective() : ''); $('cross').hidden = !p;
}
const CR = Array.from({ length: 60 }, (_, i) => [((i * 7.31) % 1.0 + (i * 0.618) % 1) * 22 - 20, ((i * 0.377) % 1) * 22 - 14, 0.25 + ((i * 0.733) % 1) ** 3 * 1.7]);
function buildTitle() {
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(42, 1, 0.1, 400), gr = new THREE.PlaneGeometry(44, 30, 330, 225).rotateX(-Math.PI / 2), p = gr.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let cr = 0; for (const [a, b, q] of CR) { const d = Math.hypot(x - a, z - b) / q; if (d < 1.5) cr += q * (d < 1 ? (d * d - 1) * 0.28 + 0.07 : 0.07 * (1.5 - d) * 2); } p.setY(i, cr + (fbm(x / 44 + 1, z / 44 + 1, 26, 3, 3) - 0.5) * 0.55 + (fbm(x / 44 + 1, z / 44 + 1, 130, 3, 9) - 0.5) * 0.34 - (x * 0.13) - Math.max(0, -z - 4) * 0.09); } gr.computeVertexNormals();
  s.add(new THREE.Mesh(gr, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, normalMap: tx.fabric.normalMap }))); s.children[0].receiveShadow = true; const w = buildWalker(); w.position.set(2.2, -0.62, 0); s.add(w); const l = new THREE.DirectionalLight(0xffffff, 1.5); l.position.set(-4, 8, 6); l.castShadow = true; Object.assign(l.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); l.shadow.mapSize.set(1024, 1024); s.add(l, new THREE.HemisphereLight(0xffffff, 0x222222, 0.12)); const st = W.stars.clone(); st.material = W.stars.material.clone(); st.material.size = 2.4; s.add(st); title = { s, c, cam: c, w };
}
function titleTick(dt) { const t = g.t, w = title.w, a = innerWidth / innerHeight; title.c.position.set(-1.3 + Math.sin(t * 0.13) * 0.25, 1.05 + Math.sin(t * 0.21) * 0.06, a < 1 ? 11.5 : 7.9); title.c.lookAt(a < 1 ? 2 : -0.3, a < 1 ? 0.6 : 1.45, 0); w.userData.head.rotation.y = Math.sin(t * 0.17) * 0.35 - 0.2; w.userData.head.position.y = 2.6 + Math.sin(t * 0.9) * 0.02; w.rotation.y = Math.sin(t * 0.07) * 0.12; post.u.uBW.value = 1; post.u.uGl.value = opt.fl ? 0 : Math.max(0, Math.sin(t * 0.7) * Math.sin(t * 2.9) - 0.75) * 0.9; post.mAO.uniforms.uFog.value = 0; post.render(title.s, title.c, dt); post.mAO.uniforms.uFog.value = 1; }

let last = 0;
function frame(T) {
  requestAnimationFrame(frame); const raw = (T - last) / 1000; last = T; step(clamp(raw, 0.001, 0.05)); if (document.hidden || raw > 0.3) return; ms = lerp(ms, raw * 1000, 0.05); lvT += raw; if (opt.q === 'auto' && lvT > 2.5 && $('menu').hidden) { if (ms > 21 && lv < LV.length - 1) { lv++; lvT = 0; resize(); } else if (ms < 11 && lv > 0 && lvT > 14) { lv--; lvT = 0; resize(); } }
}
function step(dt) {
  if (g.mode === 'title') { g.t += dt; titleTick(dt); A.tickMusic(dt); return; } if (!$('menu').hidden) return; g.t += dt; g.frame = (g.frame | 0) + 1;
  if (frozen > 0) { frozen -= dt; } else { for (let i = timers.length; i--;) if ((timers[i][0] -= dt) <= 0) { const [, f] = timers.splice(i, 1)[0]; if (g.mode === 'play') f(); } if (g.mode === 'prologue') { prologue(dt); flashL.userData.k = 0; } else if (g.mode === 'play') play(dt); else if (g.mode === 'dead') dying(dt); else if (g.mode === 'end') ended(dt); }
  if (g.mode === 'end') { hud(dt); for (const k in press) press[k] = 0; A.tickMusic(dt); return; }
  if (g.mode !== 'play') thr = 0; rig(dt); W.update(dt, g.t, g.p, Math.max(thr, g.flick > 0 ? 1 : 0)); if ((g.frame % 5) === 0) W.drawCRT(g.t, { signal: g.sig || 0, shapes: g.shapes, log: logs, file: W.crtFile });
  hud(dt); const fear = clamp((1 - g.san) * 0.7 + thr * 0.6 + (g.mode === 'play' && vel > 3 ? 0.25 : 0)); A.breath(dt, g.mode === 'dead' ? 1 : fear, g.holding || g.mode === 'dead'); hbT -= dt; if (g.mode === 'play' && (fear > 0.45 || g.holding) && hbT <= 0) { hbT = lerp(1.1, 0.5, fear); A.sfx('hb', null, 0.5, 0.4 + fear); }
  if (g.mode === 'play' && !g.finale) { musicV = damp(musicV, g.san < 0.5 ? (0.5 - g.san) * 2.6 : 0, 0.4, dt); A.musicBox(musicV, { x: g.p.x + Math.sin(g.t * 0.05) * 11, y: 1.5, z: g.p.z + Math.cos(g.t * 0.05) * 11 }); A.level('dread', 0.015 + thr * 0.2 + (1 - g.san) * 0.05, 0.5); } A.tickMusic(dt);
  const u = post.u, fk = opt.fl ? 0.25 : 1; g.gl = damp(g.gl, 0, 2.4, dt); flash = damp(flash, 0, 11, dt); u.uGl.value = clamp(g.gl + (1 - g.san) * 0.07 * (Math.random() < 0.06 ? 5 : 1)) * fk; u.uSt.value = clamp((g.mode === 'prologue' && pro < 27 ? smooth(18, 27, pro) * 0.42 : 0) + (g.finale ? g.finale.k ** 2 * 0.24 : 0) + (frozen > 0 && frozen < 0.12 ? 0.8 : 0) + (g.mode === 'play' && g.san < 0.25 ? 0.12 : 0)) * (opt.fl ? 0.5 : 1); u.uRew.value = damp(u.uRew.value, g.mode === 'dead' && dead > 3.4 ? 1 : 0, 9, dt); u.uFlashW.value = flash; u.uHide.value = g.hidden?.kind === 'locker' ? 1 : 0; night = damp(night, g.mode === 'play' && !g.light ? 1.9 : 1, 0.9, dt); u.uExp.value = opt.exp * night; u.uBW.value = 0; u.uSan.value = (1 - g.san) * 0.75; u.uBlur.value = 0.55; u.uFade.value = g.mode === 'prologue' ? smooth(0, 2.5, pro) : 1; if (W.mode !== 'normal') u.uTint.value.setRGB(0.84, 0.96, 1.12); else u.uTint.value.setRGB(0.97, 1, 1.03);
  if (frozen <= 0 && post.q.refl) post.reflect(scene, cam, [...W.noReflect, W.stars, view]); post.render(scene, cam, dt, frozen > 0); for (const k in press) press[k] = 0;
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
  view = new THREE.Group(); gunV = buildGun(tx); scanV = buildScanner(tx); const gl = new THREE.MeshStandardMaterial({ ...tx.fabric, color: 0x8d8a80 }), gd = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.75 }), gr = new THREE.MeshStandardMaterial({ color: 0x8c9196, roughness: 0.35, metalness: 0.9 });
  const cap = (a, b, r, m) => { const A1 = V3(...a), B = V3(...b), o = new THREE.Mesh(new THREE.CapsuleGeometry(r, A1.distanceTo(B), 6, 14), m); o.position.copy(A1).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(V3(0, 1, 0), B.sub(A1).normalize()); return o; };
  const hand = (y, z) => { // guante de astronauta: dorso, dedos articulados, pulgar, aro metálico y manga
    const h = new THREE.Group(), P = new THREE.Mesh(new THREE.SphereGeometry(0.04, 20, 16), gl); P.scale.set(0.72, 1.18, 0.95); P.position.set(0.028, y + 0.002, z + 0.022); h.add(P);
    for (let i = 0; i < 4; i++) { const Y = y + 0.032 - i * 0.021, Z = z + i * 0.006, r = 0.0118 - (i === 3 ? 0.0015 : 0); h.add(cap([0.036, Y, Z + 0.004], [0.03, Y, Z - 0.03], r, gl), cap([0.03, Y, Z - 0.03], [0.002, Y - 0.001, Z - 0.036], r, gl), cap([0.002, Y - 0.001, Z - 0.036], [-0.02, Y - 0.002, Z - 0.022], r * 0.94, gd)); }
    h.add(cap([0.01, y + 0.036, z + 0.03], [-0.017, y + 0.046, z + 0.006], 0.0125, gl), cap([-0.017, y + 0.046, z + 0.006], [-0.022, y + 0.044, z - 0.018], 0.0115, gd));
    const w0 = [0.036, y - 0.03, z + 0.055], w1 = [0.075, y - 0.13, z + 0.2], w2 = [0.13, y - 0.27, z + 0.42], ring = (p, r, t, m) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 28), m); o.position.set(...p); o.quaternion.setFromUnitVectors(V3(0, 0, 1), V3(w1[0] - w0[0], w1[1] - w0[1], w1[2] - w0[2]).normalize()); return o; };
    h.add(cap(w0, w1, 0.037, gl), cap(w1, w2, 0.056, gl), ring(w0, 0.037, 0.006, gd), ring([0.054, y - 0.077, z + 0.123], 0.043, 0.0085, gr), ring([0.06, y - 0.092, z + 0.146], 0.045, 0.0055, gr), ring(w1, 0.054, 0.006, gd)); return h; };
  gunV.add(hand(-0.06, 0.08)); scanV.g.add(hand(-0.13, 0.0)); view.add(gunV, scanV.g); view.traverse((o) => { o.castShadow = false; o.receiveShadow = false; if (o.isMesh && o.material.isMeshStandardMaterial) o.receiveShadow = true; o.frustumCulled = false; if (o.isMesh && o.material.isMeshStandardMaterial && !o.material.userData.v) { const m = o.material; m.userData.v = 1; m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight*=.34; outgoingLight/=1.+max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b))*1.7;\n#include <opaque_fragment>'); }; } }); cam.add(view); // comprime la luz: la linterna está pegada a la mano
  bodies = [{ x: 41, z: 8.4, n: 'cad' }, { x: 58.2, z: 36.2, n: 'cad' }, { x: 6.2, z: 30.2, n: 'cad' }, { x: 30, z: 53.6, n: 'suit' }]; setup(); buildTitle(); resize(); W.setMode('normal');
  for (const o of [golden.m, cent.m, aby.m, ...clones.ms, W.walker]) o.visible = true; post.reflect(scene, cam, []); renderer.setRenderTarget(post.main); renderer.render(scene, cam); for (const o of [golden.m, cent.m, aby.m, ...clones.ms, W.walker]) o.visible = false; W.sun.shadow.needsUpdate = true;
  $('play').disabled = false; $('play').textContent = 'Reproducir cinta'; $('cont').hidden = !save; window.__ody = { g, W, golden, cent, aby, clones, step, cam, scene, renderer, post, load, ending, K, press, board, playTape, showPic, pads, opt, A, startFinale, setPro: (v) => (pro = v), show, lv: () => lv }; requestAnimationFrame((t) => { last = t; frame(t); });
}, 30);
