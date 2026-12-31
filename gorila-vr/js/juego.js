import * as T from 'three';
import { Gorilla, MODOS, box } from './modos.js';
import { listo } from './director.js';
import { medida as aMedida } from './medida.js';
import { formas, crearMundo, rayo, bananas, BOTONES, INICIO, fundir, M, dist } from './mundo.js';
import { Portales } from './portales.js';
import { Cosas } from './cosas.js';
import { Monos, PERS } from './monos.js';
import { Experiencia, TIPOS } from './experiencia.js';
import { elegirParte } from './recorte.js';
import { Jugador, RM } from './jugador.js';
import { Rastreo, Giro, SENAS } from './manos.js';
import { Cine } from './video3d.js';
import { abrir as abrirNPC } from './npcia.js';
import { encender, son, vibra } from './audio.js';
import { Final, RELOJ, rico } from './brillo.js';

const V = T.Vector3, Y = new V(0, 1, 0), $ = i => document.getElementById(i), a = new V(), b = new V();
const LEJOS = 1e6;

// ---------- Ajustes ----------
const aj = { brazos: 1.6, salto: 1.25, lentes: 0, calidad: 1, frontal: false, puntos: true, giro: 1, camina: true, bonito: true };
try { Object.assign(aj, JSON.parse(localStorage.getItem('gorila-lab') || '{}')); } catch {}
for (const k of Object.keys(aj)) { const e = $('aj-' + k); if (!e) continue; e.type === 'checkbox' ? e.checked = aj[k] : e.value = aj[k]; e.oninput = () => { aj[k] = e.type === 'checkbox' ? e.checked : +e.value; J.jug.salto = aj.salto; J.jug.colorear(aj.puntos); medida(); try { localStorage.setItem('gorila-lab', JSON.stringify(aj)); } catch {} }; }

// ---------- Escena ----------
const ren = new T.WebGLRenderer({ canvas: $('lienzo'), antialias: true, powerPreference: 'high-performance' });
ren.toneMapping = T.NeutralToneMapping; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap; ren.shadowMap.autoUpdate = false; ren.shadowMap.needsUpdate = true; ren.autoClear = false;
const plano = new T.Plane(new V(0, 1, 0), LEJOS); ren.clippingPlanes = [plano];
const escena = new T.Scene(), cam = new T.PerspectiveCamera(75, 1, 0.03, 400), ojo = new T.PerspectiveCamera(85, 1, 0.03, 400);
const mundo = crearMundo(escena), final = new Final(ren);
{ const e = new T.Scene(), pm = new T.PMREMGenerator(ren), pl = ren.clippingPlanes; ren.clippingPlanes = []; e.add(new T.Mesh(mundo.cielo.geometry, mundo.cielo.material)); const s = new T.Mesh(new T.CircleGeometry(150, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#6b8a3a' })); s.position.y = -12; e.add(s); escena.environment = pm.fromScene(e, 0.03, 0.1, 400).texture; pm.dispose(); ren.clippingPlanes = pl; }

const J = { cab: INICIO.clone(), yaw: 0, pitch: 0, mirada: 0, qCab: new T.Quaternion(), qLoc: new T.Quaternion(), modo: null, enganchado: false, puntos: { derribos: 0, tags: 0 }, comidas: 0 };
window.J = J; J.escena = escena; J.aj = aj;
J.portales = new Portales(escena); J.jug = new Jugador(escena, J); J.jug.salto = aj.salto; J.jug.colorear(aj.puntos);
const cine = J.cine = new Cine(escena, J);
J.monos = new Monos(escena, J, 5); J.cosas = new Cosas(escena, J);
const exp = J.exp = new Experiencia(escena, J); const giro = new Giro(), rastreo = new Rastreo(); J.rastreo = rastreo;
const manos = J.jug.manos;

// Bananas
const gBan = (() => { const c = new T.CatmullRomCurve3([new V(-0.2, 0.12, 0), new V(-0.1, -0.03, 0), new V(0.06, -0.05, 0), new V(0.2, 0.08, 0)]); return fundir([[new T.TubeGeometry(c, 9, 0.065, 6), '#ffd23f'], [new T.IcosahedronGeometry(0.062, 1), '#6b4a1e', M(-0.2, 0.12, 0)], [new T.IcosahedronGeometry(0.062, 1), '#ffd23f', M(0.2, 0.08, 0)]]); })();
J.gBan = gBan; const letras = []; J.adornos = () => [...bananas.map(x => x.o), ...letras, ...BOT.flatMap(x => [x.o, x.s])];
for (const x of bananas) { x.o = new T.Mesh(gBan, rico(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, emissive: '#6a4800' }), { grano: 0.12, escala: 9, borde: 0.6 })); x.o.position.copy(x.p); x.o.scale.setScalar(1.5); escena.add(x.o); }

// Sombras redondas de los monos, cuerdas de gancho
const gSom = new T.CircleGeometry(0.3, 16), mSom = new T.MeshBasicMaterial({ color: '#1a1020', transparent: true, opacity: 0.32, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
for (const h of manos) { h.aro = new T.Mesh(new T.RingGeometry(0.88, 1, 30), new T.MeshBasicMaterial({ color: '#fff36b', transparent: true, opacity: 0.95, depthTest: false, side: T.DoubleSide, fog: false })); h.aro.renderOrder = 97; h.aro.visible = false; escena.add(h.aro); }
const cuerda = manos.map(() => { const m = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1, 5), new T.MeshBasicMaterial({ color: '#ffe9d6' })); m.visible = false; escena.add(m); return m; });

// ---------- Textos dentro del mundo ----------
function lona(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const f = (...k) => { x.clearRect(0, 0, w, h); pinta(x, ...k); t.needsUpdate = true; }; return { t, f }; }
const F = (p, t) => `${p} ${t}px Nunito, system-ui, sans-serif`, FT = t => `${t}px "Lilita One", Nunito, sans-serif`;
const AYUDA = {
  cam: [['Moverte', 'Jala el aire con las palmas, o camina de verdad.'], ['Saltar', 'Manotazo fuerte hacia abajo.'], ['Girar', 'Cierra el puño (sin arma) y muévelo a los lados.'], ['Agarrar', 'Cierra la mano en lo que tenga el aro amarillo.'], ['Disparar', 'Con el arma: estira el índice y dóblalo, como gatillo.'], ['Señalar', 'Sólo el índice: el mono viene. Si sigues, cambia de carácter.'], ['Telaraña', 'Índice y meñique arriba: te cuelgas y te jala.'], ['Monos', 'Jálales la cabeza o los brazos y pónselos a otro.'], ['Video', 'Tócalo, dispárale o pellizca algo para sacarlo.']],
  tac: [['Moverte', 'Joystick a la izquierda. Botón Saltar para brincar.'], ['Escalar', 'Empuja el joystick contra una pared o un árbol y trepas.'], ['Girar', 'Arrastra en cualquier parte del lado derecho.'], ['Agarrar', 'Mira algo: con el aro amarillo, toca Agarrar. A los monos les quitas piezas.'], ['Carácter', 'Apunta a un mono y toca Carácter: miedoso, enojón, flojo…']],
};
const letrero = lona(1380, 690, (x, tipo) => {
  x.fillStyle = '#fff3dc'; x.beginPath(); x.roundRect(0, 0, 1380, 690, 34); x.fill();
  x.fillStyle = '#e8551f'; x.beginPath(); x.roundRect(0, 0, 1380, 118, [34, 34, 0, 0]); x.fill();
  x.fillStyle = '#fff3dc'; x.font = FT(72); x.fillText('Gorila Lab', 44, 84); x.font = F(800, 38); x.textAlign = 'right';
  x.fillText(`Bananas ${J.comidas}/${bananas.length}   Derribos ${J.puntos.derribos}   Pasadas ${J.puntos.tags}`, 1336, 75); x.textAlign = 'left';
  if (AYUDA[tipo].length > 6) return AYUDA[tipo].forEach(([t, d], i) => { const y = 176 + i * 59; x.fillStyle = '#c23f12'; x.font = FT(46); x.fillText(t, 44, y); x.fillStyle = '#35220f'; x.font = F(700, 36); x.fillText(d, 290, y - 3); });
  AYUDA[tipo].forEach(([t, d], i) => {
    const y = 190 + i * 104; x.fillStyle = '#c23f12'; x.font = FT(50); x.fillText(t, 44, y); x.fillStyle = '#35220f'; x.font = F(700, 37);
    let li = '', yy = y - 6; for (const p of d.split(' ')) { if (x.measureText(li + p).width > 1030) { x.fillText(li, 300, yy); yy += 42; li = ''; } li += p + ' '; } x.fillText(li, 300, yy);
  });
});
{ const m = new T.Mesh(new T.PlaneGeometry(4.4, 2.2), new T.MeshBasicMaterial({ map: letrero.t, transparent: true })); m.position.set(0, 2.5, 0.49); escena.add(m); letras.push(m); }
const ayuda = () => letrero.f(J.modo === 'tactil' || !J.modo ? 'tac' : 'cam');

const avisoL = lona(1024, 150, (x, s) => { let t = 58; x.font = FT(t); while (x.measureText(s).width > 940) x.font = FT(--t); const w = x.measureText(s).width + 80; x.fillStyle = 'rgba(38,20,8,.86)'; x.beginPath(); x.roundRect(512 - w / 2, 20, w, 110, 55); x.fill(); x.fillStyle = '#ffe8c2'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 512, 78); });
const avisoM = new T.Mesh(new T.PlaneGeometry(1.15, 0.169), new T.MeshBasicMaterial({ map: avisoL.t, transparent: true, depthTest: false, depthWrite: false, fog: false })); avisoM.renderOrder = 99; avisoM.visible = false; escena.add(avisoM);
const hudM = avisoM.clone(), hudL = lona(1024, 150, (x, s) => { let t = 46; x.font = FT(t); while (x.measureText(s).width > 960) x.font = FT(--t); x.lineWidth = 9; x.strokeStyle = '#24130a'; x.lineJoin = 'round'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText(s, 512, 78); x.fillStyle = '#ffd23f'; x.fillText(s, 512, 78); }); hudM.material = avisoM.material.clone(); hudM.material.map = hudL.t; escena.add(hudM); let hudT = ''; J.hud = s => { hudM.visible = !!s; if (s && s !== hudT) hudL.f(hudT = s); };
let avisoT = 0; J.aviso = (s, t = 2.2) => { avisoL.f(s); avisoT = t; };
J.punto = q => { if (q === 'tag') J.puntos.tags++; else J.puntos.derribos++; ayuda(); };

// Botones que se aprietan con la mano
const BOT = [];
const boton = (p, t, col, fn, mira) => {
  const o = new T.Mesh(new T.SphereGeometry(0.2, 26, 10, 0, 7, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: col, roughness: 0.25 })); o.position.copy(p).y -= 0.07; escena.add(o);
  const L = lona(512, 120, x => { x.fillStyle = '#fff3dc'; x.beginPath(); x.roundRect(6, 6, 500, 108, 26); x.fill(); x.fillStyle = '#35220f'; x.font = FT(60); x.textAlign = 'center'; x.fillText(t, 256, 82); });
  L.f(); const s = new T.Mesh(new T.PlaneGeometry(0.8, 0.19), new T.MeshBasicMaterial({ map: L.t, transparent: true, side: T.DoubleSide })); s.position.copy(p).y += 0.42; s.lookAt(mira.x, 1, mira.z); escena.add(s);
  const b = { p, o, s, fn, cd: 0, L, ver: true }; BOT.push(b); return b;
};
[
  ['Más monos', '#7b5cd6', () => { J.monos.nuevo(); J.aviso(`Monos: ${J.monos.l.length}`); }],
  ['Las traes', '#e8551f', () => { J.monos.juego = !J.monos.juego; if (J.monos.juego && J.monos.trae === 'yo') J.monos.trae = J.monos.l[0]; J.aviso(J.monos.juego ? 'Las traes: encendido' : 'Las traes: apagado'); }],
  ['Reponer armas', '#2f7fc1', () => { J.cosas.reponer(); J.aviso('Armas y cajas en su lugar'); }],
  ['Borrar portales', '#3a9d6b', () => { J.portales.quitar(); J.aviso('Portales borrados'); }],
  ['Carácter', '#d64f7f', () => { for (const m of J.monos.l) J.monos.cambiar(m); J.aviso('Todos cambiaron de carácter'); }],
].forEach(([t, col, fn], i) => boton(BOTONES[i], t, col, fn, INICIO));
const botCine = [boton(new V(-2.1, 0.6, 9), 'Pausa', '#e8551f', () => J.aviso(cine.pausa() ? 'Video en pausa' : 'Reproduciendo'), INICIO), boton(new V(2.1, 0.6, 9), 'Relieve', '#3a9d6b', () => J.aviso(cine.relieve()), INICIO)];
const verCine = v => { for (const b of botCine) b.ver = b.o.visible = b.s.visible = v; }; verCine(false);
document.fonts?.ready.then(() => { ayuda(); BOT.forEach(x => x.L.f()); }); Promise.all(['58px "Lilita One"', '700 37px Nunito'].map(f => document.fonts?.load(f))).then(() => { ayuda(); BOT.forEach(x => x.L.f()); }).catch(() => {});

// ---------- Agarrar, disparar, soltar ----------
function buscar(h) {
  const tac = !h.rastro, de = tac ? J.cab : h.pos, cerca = tac ? 1.9 : 0.6, d = tac ? new V(0, 0, -1).applyQuaternion(J.qCab) : h.mira; let mejor = null, m = 1e9;
  for (const e of [...J.cosas.l, ...J.monos.l]) {
    if (!e.agarrable || e.mano || e.vuela) continue;
    a.copy(e.p).sub(de); const L = a.length(); let k = 1e9;
    if (L < cerca + e.r) k = L * (tac ? 1 - 0.5 * a.dot(d) / L : 1);
    else if (L < (e.tipo === 'mono' ? 8 : 12)) { const ang = a.angleTo(d); if (ang < (e.tipo === 'mono' ? 0.09 + 0.4 / L : tac ? 0.3 : 0.36)) k = 10 + ang * 20 + L * 0.2; }
    if (k === 1e9) continue; if (e.arma) k *= 0.8; if (k < m) { m = k; mejor = e; }
  }
  return [mejor, m];
}
// ¿Qué parte del mono estoy tocando o señalando? null = el mono completo
function parteDe(h, m) {
  const cerca = h.rastro && h.pos.distanceTo(m.p) < 1, o = h.rastro ? h.pos : J.cab, d = h.rastro ? h.mira : new V(0, 0, -1).applyQuaternion(J.qCab); let mejor = null, k = cerca ? h.pos.distanceTo(m.p) * 0.9 : a.copy(m.p).sub(o).angleTo(d);
  m.o.updateMatrixWorld(true); for (const q of m.ia ? [] : ['cabeza', 'b0', 'b1']) { if (m.falta[q]) continue; J.monos.donde(m, q, a); const x = cerca ? h.pos.distanceTo(a) : a.sub(o).angleTo(d); if (x < k) { k = x; mejor = q; } }
  return mejor;
}
J.agarrar = (h, puno, repite) => {
  if (h.tiene || gor.on || exp.tipo === 'box' && exp.on) return; let [e, m] = buscar(h), soloCerca = puno && m > 13.5;
  if (!repite && !(e && m <= 6) && cine.listo) { // sacar algo del video
    const o = h.rastro ? h.pos : J.cab, d = h.rastro ? h.mira : new V(0, 0, -1).applyQuaternion(J.qCab), g = rayo(o, d, 18);
    if (g?.forma.relieve && (!soloCerca || g.t < 0.5) && (!e || g.t < e.p.distanceTo(o))) { const t = cine.sacar(g.p); if (t) { e = t; m = 9; soloCerca = false; J.aviso('¡Lo sacaste del video!', 1.8); } }
  }
  if (!e || (soloCerca && m > 6)) return false;
  if (e.tipo === 'mono') { const q = parteDe(h, e), x = q && J.monos.arrancar(e, q); if (x) { if (J.monos.juego && J.monos.trae === 'yo') J.monos.pasar(e); e = x; J.aviso(q === 'cabeza' ? '¡Le quitaste la cabeza! Devuélvesela o pónsela a otro' : '¡Le quitaste un brazo! Devuélveselo o pónselo a otro', 2.6); } }
  if (m > 6 || (!h.rastro && e.p.distanceTo(h.pos) > 0.6)) { e.vuela = h; e.tv = 0; e.exhibe = undefined; e.duerme = false; h.viene = e; son('gancho'); } else J.tomar(h, e);
  return true;
};
J.tomar = (h, e) => {
  h.viene = null; if (h.tiene || e.fuera) return; h.tTiene = 0; if (e.tipo === 'parte') e.o.scale.setScalar(0.55); h.tiene = e; e.mano = h; e.exhibe = undefined; e.duerme = false; e.libre = 0; h.listo = false; h.tAbre = 0; h.cad = 0.15; son('agarrar'); vibra(25);
  if (e.arma) J.aviso(`${e.arma.nombre}. ${e.arma.uso}`, 3.2);
  if (e.tipo === 'bomba' && e.lugar !== undefined) { const i = e.lugar; e.lugar = undefined; setTimeout(() => { if (!J.cosas.l.some(x => x.lugar === i)) J.cosas.arma('bomba', i); }, 1200); }
  if (e.tipo === 'mono') { e.ko = 0; if (J.monos.juego && J.monos.trae === 'yo') J.monos.pasar(e); }
};
J.soltar = (h, mudo) => {
  const e = h.tiene; if (!e) return; h.tiene = null; e.mano = null; if (e.tipo === 'parte') e.o.scale.setScalar(1); h.gancho = null; e.duerme = false; e.libre = 0;
  if (mudo) return;
  if (h.rastro) { const pico = h.pico || h.vel; e.v.copy(pico).multiplyScalar(1.7).add(J.jug.v); if (pico.length() > 1.2) e.v.y += 1.6; e.v.clampLength(0, 17); }
  else { e.v.set(0, 0, -1).applyQuaternion(J.qCab).multiplyScalar(e.arma && e.tipo !== 'bomba' ? 2 : 10.5).add(J.jug.v); e.v.y += 2.6; }
  if (e.v.length() > 3) e.lanzo = true; if (e.tipo === 'mono') { e.p.y += 0.2; if (e.v.length() > 5) J.monos.noquear(e); }
  if (e.tipo === 'bomba') { e.viva = true; e.mecha ??= 2.4; }
  e.w.set(3, 1, 2); son('soltar');
};
function usar(h, nuevo) {
  const e = h.tiene; if (!e?.arma || e.tipo === 'bomba' || h.cad > 0) return; const k = e.tipo; if (!nuevo && k !== 'blaster') return;
  h.cad = e.arma.cad; const d = h.mira, boca = h.pos.clone().addScaledVector(d, 0.42); boca.y += 0.05; if (dist(boca) < 0.05) boca.copy(h.pos);
  h.culata = 1; vibra(k === 'blaster' ? 10 : 35);
  if (k === 'portal') { const i = J.sigPortal = (J.sigPortal ?? 1) ^ 1; if (J.portales.disparar(i, h.pos, d)) { son('portal'); J.cosas.chispas(J.portales.l[i].p, i ? '#ff8a1f' : '#2aa7ff', 14, 3); } else { J.sigPortal ^= 1; son('mal'); J.aviso('Ahí no cabe un portal', 1.2); } }
  if (k === 'blaster') { J.cosas.bala('laser', boca, d, 32); son('laser'); }
  if (k === 'escopeta') { for (let i = 0; i < 9; i++) J.cosas.bala('perdigon', boca, b.copy(d).add(a.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.2)).normalize().clone(), 30, 0.5); J.jug.v.addScaledVector(d, -6.5); J.jug.empujado = 0.4; suelta(); son('escopeta'); }
  if (k === 'cohetes') { J.cosas.bala('cohete', boca, d, 19, 4); son('cohete'); }
  if (k === 'gancho') { const g = rayo(h.pos, d, 38); if (g) { h.gancho = g.p; son('gancho'); suelta(); } else son('mal'); }
}
const suelta = () => { for (const h of manos) { h.toca = false; h.gracia = 0.22; } J.jug.hist = []; };

// ---------- Mirar y manos: cámara ----------
const yawQ = new T.Quaternion(), qT = new T.Quaternion(), eul = new T.Euler(0, 0, 0, 'YXZ');
function orientar() {
  if (giro.activo && !(rastreo.frontal && J.modo !== 'tactil')) J.qLoc.setFromAxisAngle(Y, -giro.cero).multiply(giro.q); else J.qLoc.setFromEuler(eul.set(J.pitch, 0, 0));
  yawQ.setFromAxisAngle(Y, J.yaw); J.qCab.copy(yawQ).multiply(J.qLoc);
  a.set(0, 0, -1).applyQuaternion(J.qLoc); if (Math.hypot(a.x, a.z) > 0.2) J.mirada = Math.atan2(-a.x, -a.z);
}
let sinManos = 0;
function manosCamara(dt, ahora) {
  rastreo.tick(J.qLoc); let vistas = 0;
  manos.forEach((h, i) => {
    const m = rastreo.manos[i], ve = ahora - m.visto < Math.max(280, 2600 / Math.max(rastreo.fps, 1.5));
    if (ve) {
      vistas++; h.rastro = m; const g = aj.brazos;
      a.set(m.pos.x * g, m.pos.y * g - 0.17, m.pos.z * g * 0.95).addScaledVector(m.velp, g * 0.7 * Math.min(0.07, (ahora - m.tCap) / 1000)).applyQuaternion(m.q);
      if (m.nueva || !h.act) { h.off.copy(a); h.vel.set(0, 0, 0); h.gracia = 0.06; m.nueva = false; h.act = true; }
      else { b.copy(h.off); h.off.lerp(a, 1 - Math.exp(-dt * 26)); h.vel.lerp(a.copy(h.off).sub(b).divideScalar(dt).applyQuaternion(yawQ), Math.min(1, dt * 18)); }
      h.pico ||= new V(); if (h.vel.lengthSq() > h.pico.lengthSq()) h.pico.copy(h.vel); else h.pico.multiplyScalar(Math.exp(-5 * dt)); h.tTiene = (h.tTiene || 0) + dt;
      const cierra = m.pellizco || m.puno; h.abre = cierra ? 0 : (h.abre || 0) + dt; h.tCierra = cierra ? (h.tCierra || 0) + dt : 0;
      if (cierra && !h.cerr) { h.cerr = true; if (!h.tiene && !h.viene) J.agarrar(h, m.puno); else if (h.listo) usar(h, true); }
      else if (cierra && h.listo) usar(h, false);
      else if (cierra && !h.tiene && !h.viene && !h.gira && h.tCierra < 0.7) J.agarrar(h, m.puno, true); // sigue intentando mientras aprietas
      senas(h, m, dt, ahora);
      if (h.abre > 0.09) { h.cerr = false; h.listo = true; if (!m.gatillo && m.sena !== 'rock') h.gancho = null; if (h.abre > 0.17 && h.tTiene > 0.35 && h.tiene && (!h.tiene.arma || h.tiene.tipo === 'bomba')) J.soltar(h); }
      // El arma sólo se queda mientras la mano aprieta: al abrir los dedos se cae
      h.tAbre = !cierra && m.ext?.filter(Boolean).length >= 3 && m.pz > 0.75 ? (h.tAbre || 0) + dt : 0;
      if (h.tAbre > 0.22 && h.tTiene > 0.6 && h.tiene) { J.soltar(h); h.gancho = null; }
    } else if (h.act) { h.act = false; h.libre = false; h.gira = null; h.cartel.visible = false; h.gancho = null; if (h.tiene && (!h.tiene.arma || h.tiene.tipo === 'bomba') && h.vel.length() > 1.6) J.soltar(h); }
    else { a.set(h.lado * 0.3, -0.42, -0.28).applyAxisAngle(Y, J.mirada); h.off.lerp(a, Math.min(1, dt * 5)); }
  });
  sinManos = vistas ? 0 : sinManos + dt; if (sinManos > 5) { J.aviso('No veo tus manos: ponlas frente a la cámara, con luz', 2.5); sinManos = -4; }
  if (rastreo.tAnt !== tPinta) { tPinta = rastreo.tAnt; if (J.modo !== 'vr') rastreo.pintar($('puntos')); }
  $('estado').textContent = vistas ? (J.jug.quiere.lengthSq() > 0.1 ? 'Avanzando  ·  ' : '') + manos.map((h, i) => h.act ? `${i ? 'Der' : 'Izq'}: ${SENAS[rastreo.manos[i].sena]}` : '').filter(Boolean).join('  ·  ') : `Sin manos  ·  ${Math.round(rastreo.fps)} lecturas/s`;
}
let tPinta = 0;

// ---------- Señas ----------
const LIBRES = new Set(['pistola', 'senalar', 'paz', 'rock', 'pulgar']);
for (const h of manos) { h.lona = lona(420, 84, (x, s) => { x.font = FT(50); const w = x.measureText(s).width + 50; x.fillStyle = 'rgba(38,20,8,.85)'; x.beginPath(); x.roundRect(210 - w / 2, 4, w, 76, 38); x.fill(); x.fillStyle = '#ffd23f'; x.textAlign = 'center'; x.fillText(s, 210, 59); }); h.cartel = new T.Mesh(new T.PlaneGeometry(0.36, 0.072), new T.MeshBasicMaterial({ map: h.lona.t, transparent: true, depthTest: false, fog: false })); h.cartel.visible = false; h.cartel.renderOrder = 98; escena.add(h.cartel); }
function senas(h, m, dt, ahora) {
  const s = m.sena, nueva = s !== h.sena; h.sena = s; h.tSena = nueva ? 0 : (h.tSena || 0) + dt;
  if (nueva && SENAS[s] && s !== 'suelta' && s !== 'abierta') { h.lona.f(SENAS[s]); h.tCartel = 1.1; }
  h.tCartel = (h.tCartel || 0) - dt; h.cartel.visible = h.tCartel > 0; h.cartel.position.copy(h.pos); h.cartel.position.y += 0.2; h.cartel.quaternion.copy(J.qCab);
  // Puño vacío: agarra la vista y la gira
  if (s === 'puno' && !h.tiene && !h.viene) {
    const an = Math.atan2(m.pos.x, -m.pos.z), al = Math.atan2(m.pos.y, -m.pos.z);
    if (h.gira && h.tSena > 0.12) { J.yaw -= (an - h.gira[0]) * 3.2 * aj.giro; if (!giro.activo || rastreo.frontal) J.pitch = T.MathUtils.clamp(J.pitch + (al - h.gira[1]) * 2 * aj.giro, -1.45, 1.45); }
    h.gira = [an, al];
  } else h.gira = null;
  h.libre = LIBRES.has(s) || !!h.gira || !!h.viene || (s === 'pellizco' && !h.toca);
  // Pistola: bajar el pulgar dispara, con arma o con el puro dedo
  if (m.disparo) { m.disparo = false; h.culata = 1; if (h.tiene?.arma) { if (h.tiene.tipo !== 'bomba') { h.cad = Math.min(h.cad, 0); usar(h, true); } } else if (!h.tiene && !gor.on && !(exp.on && exp.tipo === 'box')) { J.cosas.bala('laser', h.P[8].clone().addScaledVector(h.mira, 0.05), h.mira, 34); son('laser'); vibra(20); } }
  else if (m.gatillo && h.tiene?.arma) usar(h, false);
  // Telaraña
  if (nueva) h.telaLista = true;
  if (s === 'rock' && h.telaLista && h.tSena > 0.14 && !h.gancho) { h.telaLista = false; const lejos = d => { const q = rayo(h.pos, d, 40); return q && q.t > 1.3 ? q : null; }; let g = lejos(h.mira); for (let k = 1; k <= 24 && !g; k++) g = lejos(b.set(Math.sin(k * 2.4), Math.cos(k * 2.4), 0).multiplyScalar(k * 0.02).applyQuaternion(J.qCab).add(h.mira).normalize().clone()); if (g) { h.gancho = g.p; son('gancho'); vibra(25); suelta(); } else son('mal'); }
  // Señalar: los monos hacen caso
  if (s === 'senalar') { let mejor = null, k = 0.2; for (const o of J.monos.l) { a.copy(o.p).sub(h.pos); const q = a.angleTo(h.mira); if (a.length() < 30 && q < k) { k = q; mejor = o; } } if (mejor && mejor === h.vio) { h.tVio += dt; if (h.tVio > 0.55 && !(mejor.llamado > 0)) { mejor.llamado = 6; mejor.v.y = 3; son('boton'); J.aviso('¡Te vio! Ahí viene', 1.6); } if (h.tVio > 2.4) { h.tVio = 0.6; J.monos.cambiar(mejor); } } else { h.vio = mejor; h.tVio = 0; } }
  if (h.tSena > 0.45 && !(h.cdSena > ahora)) {
    if (s === 'paz') { h.cdSena = ahora + 2500; J.lento = J.lento > 0 ? 0 : 6; son('cruzar'); J.aviso(J.lento ? 'Cámara lenta' : 'Velocidad normal', 1.4); }
    if (s === 'pulgar') { h.cdSena = ahora + 3500; for (const o of J.monos.l) { o.fiesta = 3; J.cosas.chispas(b.copy(o.p).setY(o.p.y + 0.7), ['#ffd23f', '#ff8fab', '#5bf0c8'][o.fase * 9 % 3 | 0], 7, 3, 0.06); } son('banana'); J.aviso('¡Fiesta de monos!', 1.6); }
  }
}

// ---------- Táctil: joystick a la izquierda, mirar en el resto ----------
const dedos = new Map(), joy = { x: 0, y: 0, d: null }, frente = new V(), lado = new V();
const lz = $('lienzo'); lz.oncontextmenu = e => e.preventDefault();
lz.onpointerdown = e => {
  if (!J.modo) return; if (J.modo === 'tactil' && exp.toque(e.clientX, e.clientY, cam, W, H)) return; try { lz.setPointerCapture(e.pointerId); } catch {}
  const d = { x: e.clientX, y: e.clientY, ux: e.clientX, uy: e.clientY }; dedos.set(e.pointerId, d);
  if (J.modo === 'tactil' && !joy.d && e.button !== 2 && e.clientX < innerWidth * 0.42 && e.clientY > innerHeight * 0.4) { joy.d = d; d.joy = true; const b = $('joy'); b.style.left = e.clientX + 'px'; b.style.top = e.clientY + 'px'; b.classList.add('on'); }
};
lz.onpointermove = e => {
  const d = dedos.get(e.pointerId); if (!d) return; const dx = e.clientX - d.ux, dy = e.clientY - d.uy; d.ux = e.clientX; d.uy = e.clientY; if (!d.joy) return girar(dx, dy);
  const R = 52, x = e.clientX - d.x, y = e.clientY - d.y, L = Math.hypot(x, y), k = L > R ? R / L : 1; joy.x = x * k / R; joy.y = y * k / R; $('joy-p').style.transform = `translate(${x * k}px,${y * k}px)`;
};
lz.onpointerup = lz.onpointercancel = e => {
  const d = dedos.get(e.pointerId); dedos.delete(e.pointerId); if (!d) return;
  if (d.joy) { joy.d = null; joy.x = joy.y = 0; soltarJoy(); }
  if (J.modo === 'vr' && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 9) $('barra').classList.toggle('ver');
};
const soltarJoy = () => { const b = $('joy'); b.classList.remove('on'); b.style.left = b.style.top = ''; $('joy-p').style.transform = ''; };
function girar(dx, dy) { const k = 2.6 * aj.giro / Math.max(innerHeight, 400); J.yaw -= dx * k; if (!giro.activo) J.pitch = T.MathUtils.clamp(J.pitch - dy * k, -1.45, 1.45); }
const ejes = () => { const y = J.yaw + J.mirada; frente.set(-Math.sin(y), 0, -Math.cos(y)); lado.set(-frente.z, 0, frente.x); };
let faseP = 0;
function manosTactil(dt) {
  ejes(); const t = (a, b) => (teclas.has(a) ? 1 : 0) - (teclas.has(b) ? 1 : 0), x = joy.x + t('KeyD', 'KeyA'), y = joy.y + t('KeyS', 'KeyW'), L = Math.hypot(x, y), q = J.jug.quiere;
  q.set(0, 0, 0); if (L > 0.12) q.addScaledVector(lado, x).addScaledVector(frente, -y).multiplyScalar(4.4 / Math.max(1, L));
  // las manos caminan solas, estilo gorila
  const anda = L > 0.12 && (J.jug.tPiso < 0.2 || J.jug.muro), an = faseP; if (anda) { faseP += dt * (4 + 6 * Math.min(L, 1)); if (Math.floor(an / Math.PI) !== Math.floor(faseP / Math.PI)) son('palma', 0.25); }
  for (const h of manos) {
    h.rastro = null; h.libre = false; h.act = false; const f = faseP + h.i * Math.PI;
    if (h.tiene || !anda) a.set(h.lado * (h.tiene ? 0.3 : 0.27), -0.3, h.tiene ? -0.48 : -0.42).applyQuaternion(J.qLoc);
    else a.set(h.lado * 0.27, -0.36 + Math.max(0, Math.cos(f)) * 0.17 + (J.jug.muro ? 0.3 : 0), -0.45 + Math.sin(f) * 0.27).applyAxisAngle(Y, J.mirada);
    if (exp.on && exp.idea && !h.tiene) { b.copy(exp.idea[h.i]); a.copy(b); h.off.lerp(a, Math.min(1, dt * (exp.manoT[h.i] > 0 ? 30 : 9))); continue; }
    h.off.lerp(a, Math.min(1, dt * 14));
  }
}

// ---------- Cámara: braceo y pasos reales ----------
const pasos = { g: 9.8, alto: false, t: 0, hasta: 0, n: 0 };
addEventListener('devicemotion', e => {
  const c = e.accelerationIncludingGravity; if (!c || c.x === null || !J.modo || J.modo === 'tactil') return;
  const m = Math.hypot(c.x, c.y, c.z), t = performance.now(); pasos.g += (m - pasos.g) * 0.04; pasos.s = (pasos.s || 0) + (m - pasos.g - (pasos.s || 0)) * 0.35;
  if (!pasos.alto && pasos.s > 1.15) { pasos.alto = true; const d = t - pasos.t; pasos.t = t; pasos.n = d > 260 && d < 1100 ? pasos.n + 1 : 0; if (pasos.n >= 2) pasos.hasta = t + 700; } // tres sacudidas con ritmo = caminar
  else if (pasos.alto && pasos.s < 0.2) pasos.alto = false;
});
J.pasos = pasos; let braceo = 0, cdSalto = 0;
function andarCamara(dt, ahora) {
  ejes(); const q = J.jug.quiere; q.set(0, 0, 0); cdSalto -= dt; if (!aj.camina || exp.on && !exp.camina && !['deporte', 'mascota', 'paisaje', 'escalar'].includes(exp.tipo)) return; // ahí los brazos juegan, no caminan
  const ok = manos.filter(h => h.act && !h.libre && !h.toca && !h.gancho), P = J.jug; let empuje = 0; a.set(0, 0, 0);
  for (const h of ok) { const atras = -h.vel.dot(frente); if (atras > 0.55) { empuje = Math.max(empuje, atras); a.addScaledVector(frente, atras).addScaledVector(lado, -h.vel.dot(lado) * 0.5); } }
  // brazada: jalar el aire hacia ti empuja como si tocaras el piso
  if (empuje) { a.setLength(Math.min(empuje * 1.7, 5.5)); braceo = 0.4; J.dirB = (J.dirB || new V()).lerp(a, Math.min(1, dt * 14)); }
  else if (ok.length === 2 && ok[0].vel.y * ok[1].vel.y < -0.16) { braceo = 0.4; J.dirB = (J.dirB || new V()).lerp(a.copy(frente).multiplyScalar(3.4), Math.min(1, dt * 9)); } // correr en el lugar
  braceo -= dt; if (braceo > 0 && J.dirB) q.copy(J.dirB); else J.dirB?.multiplyScalar(0.9);
  if (ahora < pasos.hasta && q.length() < 2.6) q.copy(frente).multiplyScalar(2.8);
  // manotazo hacia abajo = salto
  if (cdSalto <= 0 && ok.length && P.tPiso < 0.15) { const y = Math.min(...ok.map(h => h.vel.y)), otra = Math.max(...ok.map(h => h.vel.y)); if (y < -2.3 && otra < 0.6) { P.brincar(Math.min(-y * 1.8, 7)); suelta(); cdSalto = 0.55; } }
}
const teclas = new Set(); for (const [id, k] of [['b-izq', 'ArrowLeft'], ['b-der', 'ArrowRight']]) { const e = $(id); e.onpointerdown = q => { q.preventDefault(); e.setPointerCapture?.(q.pointerId); teclas.add(k); }; e.onpointerup = e.onpointercancel = () => teclas.delete(k); } let fuego = false;
const disparar = v => { fuego = v; if (v) { let algo = false; for (const h of manos) if (h.tiene) { algo = true; if (!h.tiene.arma || h.tiene.tipo === 'bomba') J.soltar(h); else usar(h, true); } if (!algo) J.aviso('Primero agarra un arma', 1.5); } else for (const h of manos) h.gancho = null; };
const tomarBtn = () => { const h = [manos[1], manos[0]].find(x => !x.tiene && !x.viene); if (!h) return J.aviso('Manos llenas: suelta algo', 1.5); if (!J.agarrar(h)) J.aviso('Acércate o mira algo para agarrarlo', 1.6); };
const soltarBtn = () => { J.soltar(manos[1].tiene ? manos[1] : manos[0]); };
const enBox = () => exp.on && exp.tipo === 'box';
const mant = (id, f) => { const e = $(id); e.onpointerdown = k => { k.preventDefault(); e.setPointerCapture?.(k.pointerId); f(true); }; e.onpointerup = e.onpointercancel = () => f(false); };
mant('b-fuego', v => enBox() ? exp.boton('pega', v) : disparar(v)); mant('b-tomar', v => enBox() ? exp.boton('cubre', v) : v && tomarBtn()); mant('b-salto', v => { if (v) J.jug.brincar(); }); for (const id of ['b-fuego', 'b-salto', 'b-tomar', 'b-soltar']) { // arrastrar desde un botón también mueve la cámara
  let u = null; const b = $(id);
  b.addEventListener('pointerdown', e => { u = [e.pointerId, e.clientX, e.clientY]; try { b.setPointerCapture(e.pointerId); } catch {} });
  b.addEventListener('pointermove', e => { if (!u || u[0] !== e.pointerId || J.modo !== 'tactil') return; girar(e.clientX - u[1], e.clientY - u[2]); u[1] = e.clientX; u[2] = e.clientY; });
  for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => { u = null; });
}
$('b-car').onclick = () => { if (exp.on && exp.tipo === 'mascota' && J.cab.distanceTo(exp.mascota.p) < 1.6) { J.acaricia = 0.5; exp.mascota.mimo = -1; return; } const m = manos.map(h => h.blanco).find(e => e?.tipo === 'mono'); if (m) J.monos.cambiar(m); };
$('b-soltar').onclick = soltarBtn;
onkeydown = e => { if (!J.modo || e.repeat) return; teclas.add(e.code); if (e.code === 'Space') { e.preventDefault(); J.jug.brincar(); } if (e.code === 'KeyF') disparar(true); if (e.code === 'KeyE') tomarBtn(); if (e.code === 'KeyQ') soltarBtn(); if (e.code === 'KeyR') centrar(); };
onkeyup = e => { teclas.delete(e.code); if (e.code === 'KeyF') disparar(false); };

// ---------- Bucle ----------
let ant = 0, tj = 0, tl = 0, lento = 0;
function tick(ahora) {
  requestAnimationFrame(tick); const real = Math.min((ahora - ant) / 1000, 0.25); ant = ahora; const dt = Math.min(Math.max(real, 0.004), 0.034); tj += dt; RELOJ.value = tj;
  if (!J.modo) { portada(dt); return; }
  const gx = (teclas.has('ArrowLeft') ? 1 : 0) - (teclas.has('ArrowRight') ? 1 : 0), gy = (teclas.has('ArrowUp') ? 1 : 0) - (teclas.has('ArrowDown') ? 1 : 0); J.yaw += gx * dt * 2 * aj.giro; J.pitch = T.MathUtils.clamp(J.pitch + gy * dt * 1.4, -1.45, 1.45);
  orientar(); J.modo === 'tactil' ? manosTactil(dt) : (manosCamara(dt, performance.now()), andarCamara(dt, performance.now()));
  J.enganchado = manos.some(h => h.gancho);
  for (const h of manos) if (h.gancho) { a.copy(h.gancho).sub(h.pos); const L = a.length(); if (L < 0.9) { h.gancho = null; continue; } J.jug.v.addScaledVector(a.divideScalar(L), 34 * dt).multiplyScalar(Math.exp(-1.5 * dt)); J.jug.v.y += 7 * dt; }
  const pre = J.yaw; J.jug.mover(dt, yawQ, false); if (J.yaw !== pre) orientar();
  if (J.cab.y < -6 || Math.hypot(J.cab.x, J.cab.z) > 62) { J.jug.reiniciar(); J.aviso('De vuelta al claro'); }
  for (const h of manos) apuntar(h, dt);
  if (J.modo === 'tactil' && fuego) for (const h of manos) usar(h, false);
  J.lento = Math.max(0, (J.lento || 0) - dt); const dl = J.lento > 0 ? dt * 0.28 : dt; tl += dl; J.cosas.tick(dl, tl); exp.tick(dt); gor.tick(dt); J.monos.tick(dl, tl); J.acaricia = (J.acaricia || 0) - dt; if (!exp.on) cine.tick(dt);
  for (const x of bananas) if (x.viva) { x.o.rotation.y += dt * 2; if (x.p.distanceTo(J.cab) < 1.1 || manos.some(h => h.act && h.pos.distanceTo(x.p) < 0.5)) { x.viva = false; x.o.visible = false; J.comidas++; son('banana'); vibra(80); J.cosas.chispas(x.p, '#ffd23f', 16, 4); J.aviso(J.comidas === bananas.length ? '¡Todas las bananas! Eres leyenda' : `Banana ${J.comidas} de ${bananas.length}`, 2.5); ayuda(); } }
  if (!exp.on && !gor.on) for (const x of BOT) { x.cd -= dt; x.o.scale.y += ((x.cd > 0.7 ? 0.35 : 1) - x.o.scale.y) * Math.min(1, dt * 14); if (x.ver && x.cd <= 0 && manos.some(h => h.act && (h.pos.distanceTo(x.p) < 0.28 || [4, 8, 12, 16, 20].some(k => h.P[k].distanceTo(x.p) < 0.21)) || J.modo === 'tactil' && Math.hypot(x.p.x - J.cab.x, x.p.z - J.cab.z) < 0.55 && Math.abs(x.p.y - J.cab.y) < 1)) { x.cd = 1.1; son('boton'); vibra(40); x.fn(); } }
  J.jug.dibujar(dt, h => h.rastro ? qT.copy(yawQ).multiply(h.rastro.q) : posar(h), J.monos.yo());
  sombras(); avisoT -= dt; avisoM.visible = avisoT > 0; avisoM.position.set(0, J.modo === 'vr' ? -0.2 : 0.3, -1.25).applyQuaternion(J.qCab).add(J.cab); avisoM.quaternion.copy(J.qCab); avisoM.material.opacity = Math.min(1, avisoT * 4); if (hudM.visible) { hudM.position.set(0, J.modo === 'vr' ? 0.36 : 0.62, -1.3).applyQuaternion(J.qCab).add(J.cab); hudM.quaternion.copy(J.qCab); }
  dibujar(dt);
  if (real > 0.03) lento += real > 0.055 ? 3 : 1; else lento = Math.max(0, lento - 0.5); if (lento > 60 && !J.liviano) { J.liviano = true; lento = 0; medida(); } else if (lento > 90 && bajada > 0.6) { bajada -= 0.15; lento = 0; medida(); } // primero quita adornos, luego nitidez
}
const mB = new T.Matrix4();
function posar(h) { // táctil: la palma se acomoda contra la superficie
  if (!h.toca) return qT.copy(J.qCab);
  const f = a.set(0, 0.6, -1).applyQuaternion(J.qCab).addScaledVector(h.n, -a.dot(h.n)).normalize().clone(), x = new V().crossVectors(f, h.n).normalize(); return qT.setFromRotationMatrix(mB.makeBasis(x, h.n, f.negate()));
}
function apuntar(h, dt) {
  h.cad = (h.cad || 0) - dt; h.culata = (h.culata || 0) * Math.exp(-dt * 12);
  const d = new V(); let suave = 14;
  if (h.rastro) d.copy(h.pos).sub(a.set(h.lado * 0.13, -0.14, 0.12).applyQuaternion(J.qCab).add(J.cab)).normalize();
  else { d.set(0, 0, -1).applyQuaternion(J.qCab); const g = rayo(J.cab, d, 60); d.multiplyScalar(g ? Math.max(g.t, 1) : 60).add(J.cab).sub(h.pos).normalize(); suave = 40; }
  // ayuda ligera de puntería
  const dedo = h.rastro && !h.tiene && (h.sena === 'pistola' || h.sena === 'senalar' || h.sena === 'rock');
  if (h.tiene ? ['blaster', 'escopeta', 'cohetes'].includes(h.tiene.tipo) : dedo && h.sena !== 'rock') { let m = 0.11, mejor; for (const p of [...(exp.dia || []).filter(x => x.cae <= 0).map(x => x.p), ...J.monos.l.filter(x => !x.mano && !exp.dia).map(x => x.p), ...J.cosas.dron.filter(x => !x.muerto).map(x => x.p), ...J.cosas.l.filter(x => x.tipo === 'barril' && !x.mano).map(x => x.p)]) { a.copy(p).sub(h.pos); if (a.length() > 28) continue; const k = a.angleTo(d); if (k < m) { m = k; mejor = a.clone(); } } if (mejor) d.copy(mejor.normalize()); }
  h.mira.lerp(d, Math.min(1, dt * suave)).normalize();
  const e = h.tiene; h.punto.visible = false; const i = h.i; if (e?.tipo === 'mono') h.aro.visible = false;
  if (e && e.tipo !== 'mono') {
    e.p.copy(h.pos); if (e.arma && e.tipo !== 'bomba') { e.p.addScaledVector(h.mira, -0.06 * h.culata); e.o.quaternion.setFromRotationMatrix(mB.lookAt(a.set(0, 0, 0), h.mira, Y)); e.o.rotateX(h.culata * 0.35); const g = rayo(h.pos, h.mira, 60); if (g) { h.punto.visible = true; h.punto.position.copy(g.p); h.punto.scale.setScalar(0.012 + g.t * 0.0055); h.punto.material.color.set(e.tipo === 'portal' ? ((J.sigPortal ?? 1) ? '#2aa7ff' : '#ff8a1f') : '#ffffff'); } }
    else { e.p.y += 0.06; e.o.quaternion.copy(J.qCab); }
  }
  if (dedo) { const g = rayo(h.pos, h.mira, 60); if (g) { h.punto.visible = true; h.punto.position.copy(g.p); h.punto.scale.setScalar(0.014 + g.t * 0.006); h.punto.material.color.set(h.sena === 'pistola' ? '#ff5d3a' : h.sena === 'rock' ? '#ffffff' : '#ffd23f'); } }
  // Anillo sobre lo que agarrarías si cierras la mano ahora
  h.tAro = (h.tAro || 0) - dt; if (h.tAro <= 0) { h.tAro = 0.08; h.blanco = !h.tiene && !h.viene && (h.act || J.modo === 'tactil' && h.i === (manos[1].tiene ? 0 : 1)) ? buscar(h)[0] : null; }
  if (h.i && J.modo === 'tactil') { const q = manos.some(h => h.blanco?.tipo === 'mono'), pet = exp.on && exp.tipo === 'mascota' && exp.mascota && J.cab.distanceTo(exp.mascota.p) < 1.6, s = pet ? 'Acariciar' : 'Carácter'; $('b-car').hidden = !(q || pet); if ($('b-car').textContent !== s) $('b-car').textContent = s; }
  const bl = h.blanco && !h.blanco.fuera && !h.blanco.mano ? h.blanco : null; h.aro.visible = !!bl; if (bl) { h.aro.position.copy(bl.p); if (bl.tipo === 'mono') { const q = parteDe(h, bl); if (q) J.monos.donde(bl, q, h.aro.position); } h.aro.quaternion.copy(J.qCab); h.aro.scale.setScalar(Math.max(0.2, bl.tipo === 'mono' ? 0.24 : bl.r * 1.3) + 0.02 * Math.sin(tj * 8)); }
  const c = cuerda[i]; c.visible = !!h.gancho; if (h.gancho) { a.copy(h.gancho).sub(h.pos); const L = a.length(); c.position.copy(h.pos).addScaledVector(a, 0.5); c.scale.set(1, L, 1); c.quaternion.setFromUnitVectors(Y, a.divideScalar(L)); }
}
const som = [];
function sombras() { J.monos.l.forEach((m, i) => { const s = som[i] ||= escena.add(new T.Mesh(gSom, mSom)).children.at(-1); const g = rayo(m.p, b.set(0, -1, 0).clone(), 8); s.visible = !!g; if (g) { s.position.copy(g.p).addScaledVector(g.n, 0.012); s.quaternion.setFromUnitVectors(a.set(0, 0, 1), g.n); s.scale.setScalar(1 / (1 + g.t * 0.2)); } }); for (let i = J.monos.l.length; i < som.length; i++) som[i].visible = false; }

// ---------- Dibujo ----------
let W = 1, H = 1, bajada = 1; J.mundo = mundo; J.final = final; J.camara = cam;
function medida() { W = innerWidth; H = innerHeight; ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75) * aj.calidad * bajada); ren.setSize(W, H, false); const db = ren.getDrawingBufferSize(new T.Vector2()); final.medida(db.x, db.y); const f = J.liviano || !aj.bonito; mundo.hojas.count = f ? mundo.nh * 0.55 | 0 : mundo.nh; mundo.pasto.count = f ? mundo.np * 0.35 | 0 : mundo.np; $('gira').hidden = !(J.modo === 'vr' && H > W); }
addEventListener('resize', medida); medida();
function dibujar(dt) {
  const vr = J.modo === 'vr'; cam.position.copy(J.cab); cam.quaternion.copy(J.qCab); cam.fov = vr ? 92 : W > H ? 72 : 88; cam.aspect = vr ? W / 2 / H : W / H; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  ren.setScissorTest(false); J.portales.dibujar(ren, escena, cam, dt, plano, LEJOS);
  const lindo = aj.bonito && !J.liviano; if (!vr) { if (lindo) return final.dibujar(() => ren.render(escena, cam), 1); ren.setViewport(0, 0, W, H); ren.clear(); ren.render(escena, cam); return; }
  ojo.fov = 88; ojo.aspect = W / 2 / H; ojo.updateProjectionMatrix(); const base = ojo.projectionMatrix.elements[8];
  const prepara = s => { ojo.position.set(s * 0.032, 0, 0).applyQuaternion(J.qCab).add(J.cab); ojo.quaternion.copy(J.qCab); ojo.projectionMatrix.elements[8] = base + s * aj.lentes; ojo.projectionMatrixInverse.copy(ojo.projectionMatrix).invert(); };
  if (lindo) final.dibujar(i => { prepara(i ? 1 : -1); ren.render(escena, ojo); }, 2);
  else { ren.setViewport(0, 0, W, H); ren.clear(); ren.setScissorTest(true); for (const s of [-1, 1]) { prepara(s); const x = s < 0 ? 0 : W / 2; ren.setViewport(x, 0, W / 2, H); ren.setScissor(x, 0, W / 2, H); ren.render(escena, ojo); } }
  ojo.projectionMatrix.elements[8] = base; ren.setScissorTest(false);
}
function portada(dt) {
  const t = tj * 0.07 + 0.35; cam.position.set(Math.sin(t) * 9, 3 + Math.sin(tj * 0.2) * 0.5, 4 + Math.cos(t) * 9); cam.lookAt(0, 1.4, 1); cam.fov = W > H ? 58 : 75; cam.aspect = W / H; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  J.cab.set(0, 0.6, 40); J.jug.v.set(0, 0, 0); J.cosas.tick(dt, tj); const g = J.monos.juego; J.monos.tick(dt, tj); J.monos.juego = g; J.cab.copy(INICIO); sombras(); for (const h of manos) for (const m of [h.nudos, h.huesos, h.palma, h.brazo, h.sombra]) m.visible = false;
  J.portales.dibujar(ren, escena, cam, dt, plano, LEJOS); if (aj.bonito && !J.liviano) return final.dibujar(() => ren.render(escena, cam), 1); ren.setViewport(0, 0, W, H); ren.clear(); ren.render(escena, cam);
}

// ---------- Arranque ----------
const centrar = () => { giro.centrar(); J.pitch = 0; J.jug.reiniciar(); J.aviso('Recentrado', 1); };
$('b-centrar').onclick = centrar; $('b-salir').onclick = () => salir();
let candado;
function salir() { cine.v?.pause(); J.modo = null; turno++; J.lento = 0; giro.parar(); rastreo.parar(); candado?.release?.(); for (const h of manos) { J.soltar(h, true); h.act = false; h.rastro = null; h.gancho = null; h.cerr = false; h.libre = false; h.cartel.visible = false; h.aro.visible = false; h.viene = null; } J.jug.quiere.set(0, 0, 0); joy.d = null; joy.x = joy.y = 0; soltarJoy(); dedos.clear(); exp.desmontar(); gor.quitar(); $('b-fuego').textContent = 'Disparar'; $('b-tomar').textContent = 'Agarrar'; if (cine.o) cine.o.visible = true; J.cosas.reponer(); document.body.className = ''; $('inicio').hidden = false; $('carga').hidden = true; if (document.fullscreenElement) document.exitFullscreen(); medida(); }
const estadoP = {};
const permisos = window.claude?.use ? Promise.race([window.claude.use('permissions'), new Promise(r => setTimeout(r, 4000, null))]).catch(() => null) : null; let permisosYa = null; permisos?.then(async p => { permisosYa = p; if (p) for (const k of ['camera', 'motion']) try { estadoP[k] = await p.state(k); } catch {} });
const paso = t => { $('carga').hidden = false; $('falla').hidden = true; $('girando').hidden = false; $('carga-t').textContent = t; };
function falla(t) { $('carga').hidden = false; $('girando').hidden = true; $('falla').hidden = false; $('carga-t').textContent = t; }
$('b-tactil2').onclick = () => empezar('tactil', quiereExp, quiereJ); $('b-volver').onclick = salir;
let turno = 0;
let quiereExp = false, quiereJ = null; const gor = new Gorilla(J);
async function empezar(modo, conExp = false, juego = null) {
  quiereExp = conExp; quiereJ = juego;   const yo = ++turno; encender(); const raiz = document.documentElement; try { (raiz.requestFullscreen?.({ navigationUI: 'hide' }))?.then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {}); } catch {}
  if (modo !== 'tactil' && permisosYa) {
    const faltan = ['camera', 'motion'].filter(k => estadoP[k] !== 'granted' && estadoP[k] !== 'denied' && estadoP[k] !== 'unavailable'); // sin esperas si ya hay permiso: iOS exige pedir el giroscopio en el toque
    if (faltan.length) try { paso('Pidiendo permiso para la cámara y el movimiento…'); await permisosYa.request(faltan); for (const k of faltan) estadoP[k] = await permisosYa.state(k); } catch {}
  }
  const g = modo === 'tactil' ? Promise.resolve(false) : giro.pedir().catch(() => false); // en táctil la cámara es sólo del dedo
  try {
    if (modo !== 'tactil') {
      paso('Abriendo la cámara…'); await g; await rastreo.abrirCamara(modo !== 'vr' && aj.frontal, modo === 'vr');
      if (yo !== turno) return; paso('Cargando el detector de manos (unos 17 MB la primera vez)…'); await rastreo.cargar();
    } else { rastreo.parar(); await Promise.race([g, new Promise(r => setTimeout(r, 900))]); }
  } catch (e) {
    console.error(e); rastreo.parar(); if (yo !== turno) return; const n = e.name;
    return falla(n === 'NotAllowedError' ? 'No hay permiso para usar la cámara. Actívalo para esta página en tu navegador (Chrome o Safari; dentro de otras apps no funciona) y vuelve a intentar.' : n === 'NotFoundError' ? 'No encontré ninguna cámara en este dispositivo.' : `No se pudo iniciar el detector de manos (${e.message}).`);
  }
  if (yo !== turno) return;
  J.modo = modo; J.jug.reiniciar(); const video = cine.listo && !conExp && !juego; if (cine.o) cine.o.visible = video; if (cine.forma) { const i = formas.indexOf(cine.forma); if (video && i < 0) formas.push(cine.forma); if (!video && i >= 0) formas.splice(i, 1); } verCine(video); if (video) { J.yaw = Math.PI; cine.play(); } J.pitch = video ? 0.2 : conExp ? 0.02 : modo === 'tactil' ? -0.12 : 0; J.comidas = 0; for (const x of bananas) { x.viva = true; x.o.visible = true; } J.puntos = { derribos: 0, tags: 0 };
  for (const h of manos) for (const m of [h.nudos, h.huesos, h.palma, h.brazo]) m.visible = true;
  if (conExp) { for (const x of bananas) x.viva = false; exp.montar(tipoExp); }
  if (juego === 'box') { for (const x of bananas) x.viva = false; exp.montarBox(); $('b-fuego').textContent = 'Pegar'; $('b-tomar').textContent = 'Cubrir'; J.pitch = 0.05; }
  document.body.className = 'jugando ' + modo + (conExp ? ' exp-' + tipoExp : juego ? ' exp-' + juego : '') + (rastreo.frontal ? ' espejo' : ''); $('inicio').hidden = true; $('carga').hidden = true; medida(); ayuda();
  if (conExp) { if (tipoExp !== 'medida') J.aviso(TIPOS[tipoExp][1], 5); if (tipoExp === 'mascota' && modo === 'tactil') setTimeout(() => J.aviso('Acércate y toca Acariciar. Lánzale la pelota', 4), 5200); if (tipoExp === 'viaje' && modo !== 'tactil') setTimeout(() => J.aviso('Gira la cabeza para moverte de lado', 4), 5200); try { candado = await navigator.wakeLock?.request('screen'); } catch {} return; }
  if (juego) { if (juego === 'gorilla') gor.empezar(); else setTimeout(() => { if (exp.tipo === 'box' && exp.on) J.aviso(modo === 'tactil' ? 'Toca al rival para pegarle. Deja apretado Cubrir' : 'Puñetazos al frente. Manos a la cara para cubrirte', 3); }, 2700); try { candado = await navigator.wakeLock?.request('screen'); } catch {} return; }
  J.aviso(modo === 'tactil' ? 'Joystick para moverte, arrastra a la derecha para mirar' : 'Pon las manos frente a la cámara', 4);
  setTimeout(() => { if (J.modo === modo && yo === turno) J.aviso(cine.listo ? (modo === 'tactil' ? 'Apunta a algo del video y toca Agarrar' : 'Señala algo del video y pellizca para sacarlo') : modo === 'tactil' ? 'Apunta a algo: con el aro amarillo, toca Agarrar' : giro.activo && !rastreo.frontal ? 'Jala el aire con las palmas para avanzar, o camina' : 'Sin giroscopio: gira con el puño cerrado o arrastrando la pantalla', 4.5); }, 4600);
  try { candado = await navigator.wakeLock?.request('screen'); } catch {}
}
for (const m of ['vr', 'camara', 'tactil']) $('m-' + m).onclick = () => empezar(m);
// ---------- Video a 3D ----------
$('m-video').onclick = () => $('archivo').click();
$('archivo').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; encender(); const parte = await elegirParte(f, 20); if (!parte) return; $('b-cancelar').onclick = () => { cine.cancelar(); cine.quitar(); }; $('b-cancelar').hidden = false; $('avance').hidden = false; verCine(false);
  try { await cine.convertir(f, (t, q) => { paso(t); $('avance').value = q; }, parte); $('carga').hidden = true; $('m-video').querySelector('b').textContent = 'Video listo'; $('m-video').querySelector('span').textContent = 'Elige un modo para entrar: puedes tocarlo, dispararle y sacar cosas de él. Toca aquí para cambiarlo.'; }
  catch (err) { cine.quitar(); if (err.message === 'cancelado') $('carga').hidden = true; else { console.error(err); falla(`No se pudo convertir: ${err.message}.`); } }
  $('b-cancelar').hidden = true; $('avance').hidden = true;
};
// ---------- Experiencia según el video ----------
Object.assign(Experiencia.prototype, aMedida, box); let tipoExp = 'baile';
const eligeTipo = k => { tipoExp = k; for (const b of $('exp-tipos').children) { if (b.dataset.k) b.setAttribute('aria-pressed', b.dataset.k === k); } $('exp-d').textContent = TIPOS[k][1]; if (exp.datos) quienes(); };
const misiones = () => { const G = exp.datos.guion; $('exp-d').textContent = 'Tus misiones: ' + G.personas[G.yo].misiones.map((m, i) => `${i + 1}. ${m.texto}`).join('   '); };
for (const k in TIPOS) { const b = document.createElement('button'); b.dataset.k = k; b.textContent = TIPOS[k][0]; b.onclick = () => eligeTipo(k); $('exp-tipos').append(b); }
const panelExp = () => { const D = exp.datos; $('exp-t').textContent = D.guion ? D.guion.resumen : D.vio; $('exp-ia').hidden = !D.hojas; $('exp-por').textContent = D.guion ? '¿No es eso? Dile a Claude qué pasa en el video y lo corrige.' : `${D.porque} Usé la IA del teléfono, que sólo conoce algunas actividades.${D.nunca ? '' : ' Puedes contarle a Claude de qué trata y volver a intentar.'}`.trim(); $('exp-hazlo').parentNode.hidden = !!D.nunca; $('exp-hazlo').textContent = D.guion ? 'Corregir' : 'Intentar con Claude'; eligeTipo(D.tipo); for (const b of $('exp-tipos').children) { b.classList.toggle('sug', b.dataset.k === D.tipo); b.hidden = !!b.dataset.k && !D.orden.slice(0, D.guion ? 3 : 4).includes(b.dataset.k); if (!b.dataset.k) b.hidden = false; } D.orden.forEach(k => $('exp-tipos').append(document.querySelector(`[data-k=${k}]`))); $('exp-tipos').append(todas); quienes(); $('exp').hidden = false; };
const todas = document.createElement('button'); todas.textContent = 'Ver todas'; todas.onclick = () => { for (const b of $('exp-tipos').children) b.hidden = b === todas || b.dataset.k === 'medida' && !exp.datos.guion; }; $('exp-tipos').append(todas);
// ¿Quién quieres ser? Una tarjeta por cada persona del video
const quienes = () => {
  const D = exp.datos, q = $('exp-quien'), n = D.gente.length; if (tipoExp === 'medida') {
    const P = D.guion.personas; misiones(); q.hidden = P.length < 2; q.replaceChildren(); const p = document.createElement('p'); p.textContent = '¿Quién quieres ser?'; q.append(p);
    P.forEach((g, i) => { const b = document.createElement('button'), s = document.createElement('span'), m = document.createElement('small'); s.textContent = g.quien[0].toUpperCase() + g.quien.slice(1); m.textContent = g.hace; s.append(m); if (g.foto) b.append(g.foto); b.append(s); b.setAttribute('aria-pressed', i === D.guion.yo); b.onclick = () => { exp.papel(D, i); quienes(); }; q.append(b); }); return;
  } q.hidden = n < 2 && tipoExp !== 'pelea' || !['pelea', 'baile', 'imita'].includes(tipoExp); q.replaceChildren(); if (q.hidden) return; const p = document.createElement('p'); p.textContent = '¿Quién quieres ser?'; q.append(p);
  if (n < 2) { D.rol ||= 'pega'; for (const [k, t, d] of [['pega', 'Quien pega', 'Más golpes que lanzar'], ['recibe', 'Quien se defiende', 'Más golpes que cubrir']]) { const b = document.createElement('button'), s = document.createElement('span'), m = document.createElement('small'); s.textContent = t; m.textContent = d; s.append(m); b.append(s); b.className = 'solo'; b.setAttribute('aria-pressed', D.rol === k); b.onclick = () => { D.rol = k; quienes(); }; q.append(b); } return; }
  D.gente.forEach((g, i) => { const b = document.createElement('button'), s = document.createElement('span'), m = document.createElement('small'); s.textContent = n === 2 ? ['La de la izquierda', 'La de la derecha'][i] : ['La de la izquierda', 'La de en medio', 'La de la derecha'][i]; m.textContent = tipoExp === 'pelea' ? (g.golpes.length ? `Lanza ${g.golpes.length} ${g.golpes.length === 1 ? 'golpe' : 'golpes'}` : 'Se defiende') : g.mov > 0.6 ? 'Se mueve mucho' : 'Se mueve poco'; s.append(m); b.append(g.foto, s); b.setAttribute('aria-pressed', i === D.yo); b.onclick = () => { exp.elige(D, i); quienes(); }; q.append(b); });
};
$('m-exp').onclick = () => exp.datos ? panelExp() : $('archivo-exp').click(); $('exp-otro').onclick = () => $('archivo-exp').click(); $('exp-no').onclick = () => { $('exp').hidden = true; };
for (const m of ['vr', 'camara', 'tactil']) $('exp-' + m).onclick = () => { $('exp').hidden = true; const v = exp.datos.v; v.muted = false; v.play().then(() => { if (!exp.on) v.pause(); }).catch(() => {}); empezar(m, true); };
$('archivo-exp').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; encender(); $('exp').hidden = true; $('parte-que').value = ''; listo.then(si => { $('parte-ia').hidden = !si || $('parte').hidden; }); const parte = await elegirParte(f, 30); $('parte-ia').hidden = true; if (!parte) return; $('b-cancelar').onclick = () => { exp.cancelar(); }; exp.pide = { usa: $('parte-usa').checked, texto: $('parte-que').value.trim().slice(0, 300) }; $('b-cancelar').hidden = false; $('avance').hidden = false;
  try { await exp.analizar(f, parte.ini, parte.fin, (t, q) => { paso(t); $('avance').value = q; }); $('carga').hidden = true; $('carga-d').textContent = ''; panelExp(); $('m-exp').querySelector('b').textContent = 'Experiencia lista'; $('m-exp').querySelector('span').textContent = 'Toca para entrar, cambiarla o usar otro video.'; }
  catch (err) { if (err.message === 'cancelado') $('carga').hidden = true; else { console.error(err); $('carga-d').textContent = ''; falla(`No se pudo crear la experiencia: ${err.message}.`); } }
  $('b-cancelar').hidden = true; $('avance').hidden = true;
};
exp.dice = t => { $('carga-d').textContent = 'Claude: ' + t; };
$('exp-hazlo').onclick = async () => {
  const D = exp.datos, t = $('exp-di').value.trim().slice(0, 300); $('exp').hidden = true; paso('Claude está viendo otra vez tu video…'); $('carga-d').textContent = ''; $('b-cancelar').hidden = false; $('b-cancelar').onclick = () => exp.corta?.abort();
  const ok = await exp.corregir(t); $('b-cancelar').hidden = true; $('carga').hidden = true; $('carga-d').textContent = ''; if (exp.datos !== D) return; if (ok) $('exp-di').value = ''; panelExp(); if (!ok && D.guion && D.porque) $('exp-por').textContent = D.porque + ' Sigue listo el juego anterior.';
};
for (const k in PERS) $('npc-p').append(new Option(PERS[k][0], k));
// ---------- NPC con IA ----------
const npcs = [];
$('m-npc').onclick = () => $('archivo-npc').click();
$('archivo-npc').onchange = e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; encender();
  abrirNPC(f, (at, pers) => { const n = npcs.length; J.monos.nuevoIA(at, (n % 3 - 1) * 1.3, 4.9 - (n / 3 | 0) * 0.4 - 1.7, pers); npcs.push(at); son('banana'); $('m-npc').querySelector('span').textContent = `${npcs.length === 1 ? 'Ya hay 1 en el mundo' : `Ya hay ${npcs.length} en el mundo`}. Elige un modo para verlo, o crea otro.`; });
};
let modoSel = 'gorilla'; for (const k in MODOS) $('m-' + k).onclick = () => { modoSel = k; $('modo-t').textContent = MODOS[k][0]; $('modo-d').textContent = MODOS[k][1]; $('modo').dataset.k = k; $('modo').hidden = false; };
for (const m of ['vr', 'camara', 'tactil']) $('modo-' + m).onclick = () => { $('modo').hidden = true; empezar(m, false, modoSel); }; $('modo-no').onclick = () => { $('modo').hidden = true; };
J.gor = gor; J.empezar = empezar; ayuda(); requestAnimationFrame(tick);
