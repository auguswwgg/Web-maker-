// Capítulo 2, segunda parte: la estación Odyssey-5. Case pide ayuda a Houston y vigila a las llaves por las cámaras. Ese mensaje les da la dirección de la Tierra.
import * as THREE from 'three';
import * as A from './audio.js';
import { clamp, damp, lerp, smooth, rng, angDiff, pick } from './util.js';
import { buildCrew, buildSuit, boxUV, flat } from './entities.js';
import { Crew } from './ai.js';
import { Sparks } from './combat.js';
import { buildQuieta, buildColgada } from './llaves.js';
import { canvasTex } from './textures.js';
import { haz } from './grafica.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const PI = Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z), $ = (i) => document.getElementById(i);
export const LINES = {
  ea: ['algo', 'Espera en la estación, capitán. Yo arreglo el carrito.'], eb: [null, 'Estación Odyssey-5. Energía principal: apagada. Tripulantes: cero.'], ec: [null, 'Energía restablecida. Movimiento detectado: tres.'], ed: [null, 'Llamada de auxilio lista. No se aleje de la consola. Vigile las cámaras.'],
  sos: [null, '«Auxilio. Odyssey nueve. Dos sobrevivientes. Casa: Houston, Texas. Planeta Tierra.»'], ha: [null, '(HOUSTON) ¡Odyssey 9, aquí Houston! ¡Te oímos! ¡No dejes de transmitir!'], hb: [null, '(HOUSTON) Capitán, vemos a dos personas en ese cuarto. ¿Quién está contigo?'], hc: [null, '(HOUSTON) Capitán… el otro no está respirando.'], hd: [null, '(HOUSTON) ¿Mandaste una nave, capitán? Dice que trae a toda tu tripulación.'],
  ee: [null, 'Consola sin energía. Suba el disyuntor.'], ef: [null, 'Mensaje enviado. Transporte uno en camino. Destino: Houston. Pasajeros: cinco.'], eg: ['algo', 'Gracias por la dirección, capitán.'], eh: ['algo', 'El carrito está listo, capitán. Vámonos.'],
};
// Cuartos [x0, z0, x1, z1, alto]. Se camina por dentro; el hangar y el ducto solo se ven por las cámaras.
const Q = { main: [-1.5, -14, 1.5, 2.4, 2.7], oeste: [-10, -9.3, -1.5, -6.7, 2.7], gen: [-17, -12, -10, -4, 3.4], este: [1.5, -9.3, 10, -6.7, 2.7], lab: [10, -12, 17, -4, 3], ctrl: [-4, -21, 4, -14, 2.9], hangar: [17.4, -17, 32, 0, 7], ducto: [39.4, -42, 40.6, -28, 1.15] };
const PISO = [[-1.15, -13.6, 1.15, 2], [-10.6, -8.95, -1, -7.05], [-16.6, -11.6, -10.35, -4.4], [1, -8.95, 10.6, -7.05], [10.35, -11.6, 16.6, -4.4], [-3.65, -20.1, 3.65, -14.4], [-0.7, -14.6, 0.7, -13.4]];
const dentro = (x, z) => PISO.some(([a, b, c, d]) => x >= a && x <= c && z >= b && z <= d);
const CAMS = [null, ['HANGAR', [30.6, 5.4, -1.2], [22.5, 0.9, -10]], ['LABORATORIO', [15.3, 2.6, -4.4], [11.3, 0.5, -8.6]], ['PASILLO', [0.9, 2.45, -13.5], [-0.15, 1.15, -6]], ['GENERADOR', [-10.5, 2.7, -11.5], [-15, 0.5, -7]], ['DUCTO', [40, 0.62, -28.4], [40, 0.2, -40]], ['EXTERIOR', [2.4, 2.7, 3.4], [-0.6, 0.2, 9.5]], ['SALA DE CONTROL', [3.5, 2.6, -14.5], [-0.3, 0.3, -18.6]]];
// Por dónde avanza cada una: [cámara, x, z, hacia dónde mira]
const RUTA = [[[4, -13.6, -6.9, 2.4], [3, -0.6, -7.6, PI], [3, -0.25, -11.9, PI]], [[1, 22.5, -9.5, 1], [2, 12.2, -9.2, 0.8], [3, 0.55, -6.4, PI], [3, 0.35, -11.6, PI]], [[5, 40, -38.5, 0], [5, 40, -34, 0], [5, 40, -30.2, 0]]];
const PISTA = ['En la cámara no se mueven si las estás viendo.', 'Cuando parpadee una cámara, revísala.', 'La DESCARGA las regresa al principio.'];

export class Estacion {
  constructor(tx, env, jup) {
    this.tx = tx; const s = (this.s = new THREE.Scene()); s.environment = env; s.environmentIntensity = 0.1; s.background = new THREE.Color(0x020202); s.fog = new THREE.FogExp2(0x020202, 0.035); this.c = new THREE.PerspectiveCamera(74, 1, 0.04, 200); this.c.rotation.order = 'YXZ'; s.add(this.c); this.look = V3(0, 0, -1); this.fx = new Sparks(s, { libre: dentro }); this.p = V3(0, 0, 0); this.v = V3(0, 0, 0); const r = rng(55);
    this.M = { w: new THREE.MeshStandardMaterial({ ...tx.wall, color: 0xa8a396 }), f: new THREE.MeshStandardMaterial({ ...tx.floor, color: 0x8f8c84 }), d: new THREE.MeshStandardMaterial({ ...tx.dark, color: 0xa4a6a8 }), k: new THREE.MeshStandardMaterial({ color: 0x101112, roughness: 0.7 }), t: new THREE.MeshBasicMaterial({ color: 0x0 }), r: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.6, 1.6) }) };
    this.casa(r); this.cosas(r, jup);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 0.3); s.add(this.hemi); this.luces = [[0, 2.4, -3, 9], [0, 2.4, -11, 9], [-13.5, 3, -8, 12], [13.5, 2.7, -8, 11], [0, 2.6, -17.4, 11]].map(([x, y, z, d]) => { const l = new THREE.PointLight(0xfff4e0, 0, d, 1.5); l.position.set(x, y, z); s.add(l); return l; });
    this.ir = new THREE.PointLight(0xffffff, 0, 30, 1.15); this.fuego = new THREE.PointLight(0xffffff, 0, 26, 1.2); s.add(this.ir, this.fuego); const l = (this.lamp = new THREE.SpotLight(0xfff6e8, 0, 30, 0.66, 0.95, 0.75)); l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.002; l.shadow.camera.near = 0.5; l.shadow.camera.far = 24; l.position.set(0.2, -0.15, 0); l.target.position.set(0, -0.15, -8); this.c.add(l, l.target); this.hand = new THREE.PointLight(0xfff0e0, 2.2, 4, 1.4); this.c.add(this.hand);
    const cr = (n, c) => { const m = buildCrew(tx, n, c); s.add(m); return new Crew(m); }; this.mateo = cr('O ALGO', 0x3d7a3a); this.case = cr('BAKER', 0xe0e0e0); this.cinco = [cr('BARTOLOZZI', 0xa52a1c), cr('WATKINS JR.', 0xc8741a), cr('WALDRON', 0x2a56a0)];
    this.qs = [buildQuieta(tx, s), buildQuieta(tx, s), buildQuieta(tx, s)]; for (const q of this.qs) { q.m.children[0].material.color.setScalar(2.6); for (const e of q.sp) { e.scale.setScalar(1.8); e.material.color.setScalar(6); } } this.col = buildColgada(tx, s); this.col.m.scale.setScalar(0.42); this.col.m.children[0].material.color.setScalar(2.4); this.col.eye.material.emissiveIntensity = 0.8;
    this.qw = { p: this.p, look: this.look, half: () => 99, mid: () => 0, zmin: -20, zmax: 2, lit: () => false, seen: (e) => this.ve(e), collide: (e) => { if (!dentro(e.x, e.z)) { e.x = damp(e.x, 0, 20, 0.05); if (!dentro(e.x, e.z)) { e.x = e.lx ?? 0; e.z = e.lz ?? e.z; } } e.lx = e.x; e.lz = e.z; }, bite: () => this.fail(pick(['left', 'right', 'front'])), api: null };
    this.botones(); this.reset();
  }
  /* ---------- Construcción ---------- */
  casa() {
    const W = [], F = [], bx = (L, x0, y0, z0, x1, y1, z1) => { if (x1 - x0 > 0.01 && y1 - y0 > 0.01 && z1 - z0 > 0.01) L.push(flat(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))); }, g = 0.16;
    const hueco = { main: { w: [-8, 2], e: [-8, 2], n: [0, 1.5] }, oeste: { e: [-8, 2.6], w: [-8, 2] }, gen: { e: [-8, 2] }, este: { w: [-8, 2.6], e: [-8, 2] }, lab: { w: [-8, 2] }, ctrl: { s: [0, 1.5] }, hangar: {}, ducto: { s: [40, 1.2] } };
    for (const k in Q) { const [a, b, c, d, h] = Q[k], H = hueco[k], y = k === 'ducto' ? 1.2 : 2.15; bx(F, a, -0.1, b, c, 0, d); bx(k === 'ducto' ? F : W, a, h, b, c, h + 0.1, d);
      for (const [q, x] of [['w', a], ['e', c]]) { const o = H[q], X = q === 'w' ? [x - g, x] : [x, x + g]; if (!o) bx(W, X[0], 0, b, X[1], h, d); else { bx(W, X[0], 0, b, X[1], h, o[0] - o[1] / 2); bx(W, X[0], 0, o[0] + o[1] / 2, X[1], h, d); bx(W, X[0], y, o[0] - o[1] / 2, X[1], h, o[0] + o[1] / 2); } }
      for (const [q, z] of [['n', b], ['s', d]]) { const o = H[q], Z = q === 'n' ? [z - g, z] : [z, z + g]; if (!o) bx(W, a, 0, Z[0], c, h, Z[1]); else { bx(W, a, 0, Z[0], o[0] - o[1] / 2, h, Z[1]); bx(W, o[0] + o[1] / 2, 0, Z[0], c, h, Z[1]); bx(W, o[0] - o[1] / 2, y, Z[0], o[0] + o[1] / 2, h, Z[1]); } } }
    const add = (L, m) => { const o = new THREE.Mesh(boxUV(mergeGeometries(L), 0.3), m); o.castShadow = o.receiveShadow = true; this.s.add(o); }; add(W, this.M.w); add(F, this.M.f);
  }
  cosas(r, jup) {
    const { M, s } = this, D = [], K = [], B = (L, w, h, d, x, y, z, a = 0) => L.push(flat(new THREE.BoxGeometry(w, h, d).rotateY(a).translate(x, y, z))), C = (L, R, l, x, y, z, ax = 'y', n = 12) => { const g = new THREE.CylinderGeometry(R, R, l, n); if (ax === 'z') g.rotateX(PI / 2); if (ax === 'x') g.rotateZ(PI / 2); L.push(flat(g.translate(x, y, z))); };
    // Costillas, tubos y cables de los pasillos
    for (let z = 1.4; z > -13.5; z -= 1.9) { if (z < -6.2 && z > -9.8) continue; for (const q of [-1, 1]) B(D, 0.1, 2.7, 0.22, q * 1.45, 1.35, z); B(D, 3, 0.12, 0.22, 0, 2.64, z); } for (const q of [-1, 1]) for (let x = 2.8; x < 9.9; x += 1.9) { for (const z of [-9.25, -6.75]) B(D, 0.22, 2.7, 0.1, q * x, 1.35, z); B(D, 0.22, 0.12, 2.6, q * x, 2.64, -8); } for (const [x, y] of [[-1.3, 2.3], [-1.33, 2.1], [1.32, 2.36]]) { C(D, 0.05, 7.4, x, y, -2.4, 'z'); C(D, 0.05, 4, x, y, -11.6, 'z'); } for (const q of [-1, 1]) C(D, 0.06, 8, q * 5.8, 2.35, -9.15, 'x');
    for (let i = 0; i < 7; i++) { const x = -1.2 + r() * 2.4, z = 1 - r() * 13, P = [V3(x, 2.66, z), V3(x + (r() - 0.5) * 0.3, 2.1 + r() * 0.3, z + 0.3), V3(x + (r() - 0.5) * 0.5, 1.9 + r() * 0.5, z + 0.5)]; K.push(flat(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 10, 0.012, 5))); }
    // Generador
    C(D, 1.15, 3, -14.6, 1.3, -9.6, 'x', 24); for (const x of [-15.9, -14.9, -13.9]) C(K, 1.22, 0.16, x, 1.3, -9.6, 'x', 24); B(D, 3.6, 0.5, 1.6, -14.6, 0.25, -9.6); B(D, 0.3, 1.5, 1.1, -16.8, 1.2, -6.6); for (let i = 0; i < 4; i++) C(D, 0.09, 3.4, -16.7 + i * 0.28, 1.7, -4.25); B(D, 1, 0.9, 0.8, -11.1, 0.45, -4.6, 0.2);
    // Laboratorio: camillas y vitrinas
    for (const z of [-5.2, -11.2]) { B(D, 4, 0.9, 0.8, 14, 0.45, z); for (let i = 0; i < 6; i++) C(K, 0.05 + r() * 0.05, 0.2 + r() * 0.3, 12.3 + i * 0.65, 1.05, z + (r() - 0.5) * 0.4); } for (let i = 0; i < 3; i++) { C(D, 0.48, 0.25, 16.3, 0.12, -6.4 - i * 1.7, 'y', 24); C(D, 0.48, 0.2, 16.3, 2.5, -6.4 - i * 1.7, 'y', 24); } const vid = new THREE.Mesh(mergeGeometries([0, 1, 2].map((i) => flat(new THREE.CylinderGeometry(0.44, 0.44, 2.2, 24, 1, true).translate(16.3, 1.3, -6.4 - i * 1.7)))), new THREE.MeshStandardMaterial({ color: 0xbfd0d0, transparent: true, opacity: 0.2, roughness: 0.1, depthWrite: false })); s.add(vid);
    // Sala de control
    B(D, 5.4, 0.8, 0.9, 0, 0.4, -20.45); B(D, 5.4, 0.1, 1.1, 0, 0.86, -20.4); for (const x of [-3.5, 3.5]) { B(D, 0.7, 2, 1.6, x + Math.sign(x) * 0.1, 1, -18.8); } for (let i = 0; i < 46; i++) B(K, 0.06, 0.02, 0.06, -2.5 + (i % 23) * 0.226, 0.92, -20.1 - Math.floor(i / 23) * 0.14); B(D, 0.5, 0.1, 0.5, 0.95, 0.5, -19.1, 0.5); B(D, 0.5, 0.7, 0.08, 1.16, 0.85, -18.95, 0.5); C(D, 0.05, 0.5, 0.95, 0.25, -19.1);
    // Hangar y exterior
    for (let i = 0; i < 9; i++) B(D, 0.8 + r() * 0.8, 0.7 + r() * 0.9, 0.8 + r(), i < 5 ? 18.6 + r() : 30.8, 0.5, -2 - r() * 13, r()); for (const x of [20, 25, 30]) { B(D, 0.3, 7, 0.3, x, 3.5, -16.7); B(D, 0.3, 0.3, 17, x, 6.8, -8.5); }
    for (const [L, m] of [[D, M.d], [K, M.k]]) { const o = new THREE.Mesh(boxUV(mergeGeometries(L), 0.8), m); o.castShadow = o.receiveShadow = true; s.add(o); }
    const tub = (x, y, z, w, d) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), M.t); o.position.set(x, y, z); s.add(o); return o; }; tub(0, 2.67, -3, 0.16, 1.5); tub(0, 2.67, -11, 0.16, 1.5); tub(-5.8, 2.67, -8, 1.5, 0.16); tub(5.8, 2.67, -8, 1.5, 0.16); tub(-13.5, 3.36, -8, 1.6, 0.2); tub(13.5, 2.96, -8, 1.6, 0.2); tub(0, 2.86, -17.4, 1.6, 0.2);
    const sig = (t, x, y, z, ry, w = 1.5) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(512, 128, (g, W, H) => { g.fillStyle = '#c9c4b4'; g.fillRect(0, 0, W, H); g.fillStyle = '#16140f'; g.font = 'bold 62px "Courier New",monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W / 2, H / 2 + 4, W - 40); g.globalAlpha = 0.25; for (let i = 0; i < 60; i++) { g.fillRect(r() * W, r() * H, 2 + r() * 20, 1 + r() * 4); } }) })); o.position.set(x, y, z); o.rotation.y = ry; s.add(o); return o; };
    sig('◄ GENERADOR', -1.39, 1.75, -6.2, PI / 2, 1); sig('LABORATORIO ►', 1.39, 1.75, -6.2, -PI / 2, 1); sig('SALA DE CONTROL', 0, 2.38, -13.97, 0, 1.3); this.puerta = new THREE.Mesh(boxUV(new THREE.BoxGeometry(1.5, 2.15, 0.12), 0.7), new THREE.MeshStandardMaterial({ ...this.tx.door, color: 0xb0b0b0 })); this.puerta.position.set(0, 1.075, -14.02); this.puerta.castShadow = true; s.add(this.puerta); const ex = new THREE.Mesh(boxUV(new THREE.BoxGeometry(3.2, 2.9, 0.2), 0.6), this.puerta.material); ex.position.set(0, 1.4, 2.5); s.add(ex);
    this.pal = [[-16.58, -6.6, PI / 2], [3.1, -17.4, -PI / 2]].map(([x, z, a]) => { const G = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.14), M.d), p = new THREE.Group(), q = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.4, 0.07).translate(0, 0.2, 0), M.k), k = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.09).translate(0, 0.42, 0), M.r); p.add(q, k); p.position.z = 0.12; G.add(b, p); G.position.set(x, 1.35, z); G.rotation.y = a; s.add(G); p.rotation.x = 2.3; return p; });
    // El cuerpo con la tarjeta y la hoja del diario
    this.muerto = buildSuit(this.tx, 'ODYSSEY-5', 'sit', 0xc9c6ba); this.muerto.position.set(12.6, 0, -11.05 + 0.5); this.muerto.rotation.y = 0.1; s.add(this.muerto); this.casco = this.muerto.children[2]; this.tar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.012), M.r); this.tar.position.set(12.84, 0.42, -10.2); this.tar.rotation.set(-0.9, 0, 0.2); s.add(this.tar);
    // Monitores de la consola
    this.scr = canvasTex(512, 160, (g, w, h) => { g.fillStyle = '#020403'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { const x = 8 + (i % 3) * 168, y = 6 + Math.floor(i / 3) * 76; g.fillStyle = '#232826'; g.fillRect(x, y, 160, 70); g.fillStyle = '#6a746e'; for (let k = 0; k < 14; k++) g.fillRect(x + r() * 150, y + r() * 64, 4 + r() * 40, 1 + r() * 3); g.fillStyle = '#e8efe9'; g.font = '16px monospace'; g.fillText('CAM 0' + (i + 1), x + 6, y + 18); } }); this.scrM = new THREE.MeshBasicMaterial({ map: this.scr, color: 0x0 }); const sc = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.06), this.scrM); sc.position.set(0, 1.56, -20.55); sc.rotation.x = -0.06; s.add(sc); const sb = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.24, 0.3), M.k); sb.position.set(0, 1.56, -20.74); s.add(sb); this.scrL = new THREE.PointLight(0xe0f0ff, 0, 7, 1.5); this.scrL.position.set(0, 1.6, -19.9); s.add(this.scrL);
    // La nave que se va a la Tierra, y el carrito afuera
    this.nave = jup.pod.clone(); this.nave.scale.setScalar(1.55); this.nave.position.set(24, 0, -11); this.nave.visible = true; s.add(this.nave); this.letrero = sig('TRANSPORTE 1', 20.3, 2.9, -11, PI / 2 - 0.3, 3.2); const car = jup.car.clone(); car.children.filter((o) => o.isLight).forEach((o) => car.remove(o)); car.position.set(-3.4, 0, 12.5); car.rotation.set(0, 0.9, 0); car.visible = true; s.add(car);
    const g = new THREE.PlaneGeometry(50, 40, 60, 48).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z + 10); p.setY(i, -0.05 + smooth(13, 26, d) * (3 + Math.sin(x * 0.7) * 1.4 + Math.cos(z * 0.9) * 1.1) + (Math.sin(x * 2.1) * Math.cos(z * 1.7)) * 0.07); } g.computeVertexNormals(); const su = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x8a8378, roughness: 1, normalMap: jup.nm })); su.position.set(0, 0, 22.8); s.add(su);
  }
  /* ---------- Pantalla de vigilancia ---------- */
  botones() {
    const m = $('camM'); m.textContent = ''; this.bt = CAMS.slice(1).map(([n], i) => { const b = document.createElement('button'); b.innerHTML = `<b>${i + 1}</b><small>${n.replace('LABORATORIO', 'LAB')}</small>`; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.pide = i + 1; }); m.append(b); return b; }); $('camD').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.pide = 'd'; });
  }
  ui() {
    const on = this.mon && !this.dead; $('cams').hidden = !on; document.body.classList.toggle('vig', !!on); if (!on) return; const st = this.est[this.cam] > 0; $('camL').textContent = `CAM 0${this.cam}  ${CAMS[this.cam][0]}${st ? '  — SIN SEÑAL' : ''}`; $('camP').textContent = `ENVIANDO AUXILIO ${Math.floor(this.pr)}%  ${'█'.repeat(Math.floor(this.pr / 8))}${'░'.repeat(13 - Math.floor(this.pr / 8))}`;
    $('cams').classList.toggle('fin', this.ph === 'manda'); this.bt.forEach((b, i) => { b.className = (i + 1 === this.cam ? 'on ' : '') + (this.al[i + 1] > 0 ? 'al' : ''); b.hidden = i === 6 && !this.siete; }); $('camD').classList.toggle('no', this.des > 0); $('camD').lastElementChild.textContent = this.des > 0 ? `CARGANDO ${Math.ceil(this.des)}` : 'DESCARGA';
  }
  ver(n) { if (n === 7 && !this.siete) return; if (n !== this.cam) { this.cam = n; this.wt = 0; this.cu = 0.18; A.sfx('click', null, 1.3); this.api.g.gl = 0.45; } this.al[n] = 0; this.vista(n); }
  /** Lo que solo pasa cuando miras */
  vista(n) {
    if (n === 6 && this.pr > 28) this.once('ext', () => { const M = this.mateo; M.place(0.9, 6.4, 0); M.yaw = Math.atan2(2.4 - M.x, 3.4 - M.z); M.anim(0.016, 0); M.m.userData.head.rotation.z = 0.35; A.hush(4); A.sfx('drone', null, 1); this.exT = this.t; });
    if (n === 7) { this.q3 ||= 1; if (this.visto7) { this.q3 = Math.min(3, this.q3 + 1); this.visto7 = 0; } if (this.q3 > 2) this.once('q37', () => { A.sfx('sting', null, 1.1); this.api.g.gl = 0.8; }); }
  }
  descarga() {
    if (this.des > 0 || this.est[this.cam] > 0) return A.sfx('dry', null, 1); this.des = 4.5; this.api.flash(0.55); A.sfx('crack', null, 1.1); A.sfx('powerdown', null, 0.5); let hit = 0; for (const a of this.am) if (a.on && RUTA[a.k][a.i][0] === this.cam) { a.i = 0; a.t = 10 + Math.random() * 4; hit = 1; }
    if (this.cam === 7 && this.siete && this.q3) { this.siete = 0; this.q3 = 0; this.f.fuera = 1; hit = 1; this.cam = 3; } if (hit) { A.sfx('shriek', null, 0.65); this.api.g.gl = 1; }
  }
  /* ---------- Estado ---------- */
  reset() {
    this.t = 0; this.ph = 'entra'; this.f = {}; this.fade = 1; this.eye = 1.62; this.bob = this.sd = 0; this.dead = 0; this.roll = 0; this.mon = false; this.cam = 1; this.pr = 0; this.cp = 0; this.des = 0; this.est = Array(8).fill(0); this.al = Array(8).fill(0); this.am = [0, 1, 2].map((k) => ({ k, on: 0, i: 0, t: 9 })); this.siete = 0; this.q3 = 0; this.visto7 = 0; this.wt = 0; this.cu = 0; this.luz = 0; this.paso = 0; this.out = 0; this.corte = 0; this.pide = 0; this.pab = 0; this.near = 30; this.sale = 0; this.lb = 0;
    this.p.set(0, 0, 1.4); this.v.set(0, 0, 0); if (!this.qs) return; for (const q of this.qs) { q.off(); q.lx = q.lz = undefined; } this.col.off(); for (const c of [this.mateo, this.case, ...this.cinco]) { c.hide(); c.m.userData.head.rotation.z = 0; c.y = 0; } this.muerto.visible = this.tar.visible = true; this.casco.rotation.set(0.6, 0.2, 0.3); this.pal[0].rotation.x = this.pal[1].rotation.x = 2.3; this.nave.position.y = 0; this.fuego.intensity = 0; $('cams').hidden = true; document.body.classList.remove('vig');
  }
  /** at: 0 llegada, 1 las cámaras, 2 la salida */
  start(at, api) {
    this.reset(); this.api = api; this.qw.api = api; const { g } = api; g.hp = 100; g.yaw = 0; g.pitch = 0; A.level('rumble', 0.5); A.level('air', 0.35); A.level('dread', 0.12, 1); A.level('hum', 0); A.musicBox(0);
    if (at === 0) { this.fade = 0; api.big('ESTACIÓN ODYSSEY-5', 'Júpiter — 14 AGO 2011', 2.6); this.mateo.place(0, 2.05, PI); api.save(0); } else { this.luz = 1; this.pab = 1; this.paso = 3; this.pal[0].rotation.x = 0.8; this.tar.visible = this.muerto.visible = false; A.level('hum', 0.05); } if (at === 1) this.vigila(0); if (at === 2) this.huye();
  }
  say(k, o) { const [w, s] = LINES[k], d = A.voice(k, o) || s.length * 0.065; this.api.sub(s, d + 0.5, w); return d; }
  once(k, f) { if (!this.f[k]) { this.f[k] = 1; f(); } }
  get free() { return !this.dead && !this.mon && (this.ph === 'entra' || this.ph === 'cam' || this.ph === 'huye') && !this.sale && this.t > 0.6; }
  get canSkip() { return this.ph === 'manda' && this.t > 1.5; }
  skip() { this.t = 99; A.stopVoice(); }
  get goal() { return this.ph === 'entra' ? ['ENCIENDE EL GENERADOR', 'BUSCA LA TARJETA EN EL LABORATORIO', 'ABRE LA SALA DE CONTROL', 'PIDE AYUDA DESDE LA CONSOLA'][this.paso] : this.ph === 'cam' ? (this.corte === 1 ? 'SUBE EL DISYUNTOR. ESTÁ A TU DERECHA' : 'VUELVE A LA CONSOLA') : 'SAL AL CARRITO'; }
  cerca(x, z, r = 1.9) { const dx = x - this.p.x, dz = z - this.p.z, d = Math.hypot(dx, dz), n = Math.hypot(this.look.x, this.look.z) || 1; return d < r && (d < 0.8 || (dx * this.look.x + dz * this.look.z) / (d * n) > 0.35); }
  get prompt() {
    if (!this.free) return null; if (this.ph === 'entra') { if (this.paso === 0 && this.cerca(-16.5, -6.6)) return 'ENCENDER EL GENERADOR'; if (this.paso === 1 && this.cerca(12.7, -10.3)) return 'TOMAR LA TARJETA'; if (this.paso === 2 && this.cerca(0, -14)) return 'ABRIR'; if (this.paso === 3 && this.cerca(0, -20.3, 2.2)) return 'USAR LA CONSOLA'; if (this.paso < 2 && this.cerca(0, -14, 1.5)) return this.paso ? 'FALTA LA TARJETA' : 'SIN ENERGÍA'; }
    if (this.ph === 'cam') { if (this.corte === 1 && this.cerca(3.2, -17.4)) return 'SUBIR EL DISYUNTOR'; if (this.corte === 2 && this.cerca(0, -20.3, 2.2)) return 'USAR LA CONSOLA'; } return null;
  }
  get canUse() { return !!this.prompt && !/FALTA|SIN/.test(this.prompt); }
  get useLabel() { return 'USAR'; }
  ve(e) { const dx = e.x - this.p.x, dz = e.z - this.p.z, d = Math.hypot(dx, dz) || 1, n = Math.hypot(this.look.x, this.look.z) || 1; return !this.mon && (this.lb > 0.3 || (this.luz && this.out <= 0)) && (dx * this.look.x + dz * this.look.z) / (d * n) > 0.72; }
  haces() { return this.mon || this.lamp.intensity < 1 ? [] : [haz(this.lamp, 0.28)]; }
  hitscan() { return [this.p, false]; }
  fail(dir) { if (this.dead || this.ph === 'manda' || this.sale) return; const { g } = this.api; this.dead = 0.001; this.mon = false; g.gl = 1; this.ui(); this.api.susto(dir, () => this.api.big('TE ALCANZARON', this.ph === 'huye' ? 'Camina sin quitarles la vista de encima.' : pick(PISTA), 2)); }
  turn(to, dt, k = 4, pitch = 0) { const { g } = this.api; g.yaw += angDiff(to, g.yaw) * Math.min(1, dt * k); g.pitch = damp(g.pitch, pitch, k, dt); }
  /* ---------- Las cámaras ---------- */
  vigila(pr) {
    const { g } = this.api; this.ph = 'cam'; this.t = 0; this.pr = this.cp = pr; this.mon = true; this.corte = pr >= 62 ? 3 : 0; this.cam = 1; this.wt = 0; this.pab = 0; this.des = 0; this.luz = 1; this.out = 0; this.p.set(0, 0, -19.3); g.yaw = 0; g.pitch = 0; this.siete = this.q3 = this.visto7 = 0; this.est.fill(0); this.al.fill(0); if (pr > 40) this.f.hb = 1; this.am.forEach((a, i) => { a.on = 0; a.i = 0; a.t = 7 + i * 3; }); this.mateo.place(-1.9, 10.4, 0.6); this.case.place(0, -19.25, PI); for (const c of this.cinco) c.hide(); this.api.save(1);
    this.say('ed'); this.api.hint(this.api.touch ? 'TOCA LAS CÁMARAS. SI UNA LLAVE SE ACERCA, USA LA DESCARGA.' : '1-7: CÁMARAS   CLIC: DESCARGA. QUE NO LLEGUEN A LA PUERTA.');
  }
  camara(dt, inp) {
    const { g } = this.api, pr = this.press(inp); this.des = Math.max(0, this.des - dt); this.cu = Math.max(0, this.cu - dt); if (pr === 'd') this.descarga(); else if (pr) this.ver(pr); if (this.cam === 7 && !this.siete) this.ver(3);
    this.pr = Math.min(100, this.pr + dt * 1.12); const p = this.pr, n = this.cam; for (let i = 1; i < 8; i++) { this.est[i] = Math.max(0, this.est[i] - dt); this.al[i] = Math.max(0, this.al[i] - dt); }
    if (this.est[n] <= 0 && (this.wt += dt) > 6.5) { this.est[n] = 3.6; this.wt = 0; A.sfx('sw', null, 1); A.sfx('click', null, 1.2); } if (this.est[n] > 0) g.gl = Math.max(g.gl, 0.8);
    if (p > 5) this.once('sos', () => this.say('sos', { g: 0.9 })); if (p > 18) this.once('ha', () => this.say('ha')); if (p > 30) this.cp = Math.max(this.cp, 30); if (p > 29) this.once('av6', () => { this.al[6] = 9; A.sfx('knock', null, 0.9); });
    if (p > 46) this.once('hb', () => { this.say('hb'); this.siete = 1; this.q3 = 1; this.al[7] = 12; this.t7 = 0; });
    if (this.siete) { this.t7 += dt; if (this.t7 > 5.5) this.once('hc', () => this.say('hc')); if (n === 7 && this.est[7] <= 0) this.visto7 = 1; if (this.t7 > 17) { this.siete = 0; this.q3 = 0; this.pr = Math.max(this.pr, 62); this.api.susto('left', () => {}); this.cam = 3; } }
    if (p > 62 && !this.corte && !this.siete) return this.apaga();
    // Las tres avanzan solo mientras nadie las ve
    [6, 20, 40].forEach((q, i) => { const a = this.am[i]; if (!a.on && p > q) { a.on = 1; a.i = 0; a.t = i === 0 ? 6 : 8; } });
    for (const a of this.am) { if (!a.on || this.dead) continue; const R = RUTA[a.k], c = R[a.i][0]; if (c === n && this.est[n] <= 0) continue; a.t -= dt; const ul = a.i === R.length - 1; if (ul && a.t < 3.2 && !a.av) { a.av = 1; if (a.k === 2) A.sfx('duct', { x: this.p.x, y: 2.8, z: this.p.z + 1 }, 2); else for (let k = 0; k < 3; k++) setTimeout(() => this.mon && A.sfx('bang', { x: 0, y: 1.3, z: -14 }, 1.6), k * 420); }
      if (a.t > 0) continue; if (ul) { this.fail(a.k === 2 ? 'up' : pick(['left', 'right', 'front'])); return; } a.i++; a.av = 0; a.t = lerp(10.5, 7, p / 100) + Math.random() * 2.5; const w = R[a.i]; this.al[w[0]] = Math.max(this.al[w[0]], 5); A.sfx(a.k === 2 ? 'skitter' : 'scrape', { x: a.k === 1 ? 5 : a.k ? 0 : -5, y: a.k === 2 ? 2.8 : 1, z: -15 }, 1.1); }
    if (p >= 100) this.manda();
  }
  press({ press }) { let r = this.pide; this.pide = 0; for (let i = 1; i < 8; i++) if (press['w' + i]) r = i; if (press.fire || press.hold || press.use) r = 'd'; press.fire = press.hold = press.use = 0; return r; }
  /** Se va la luz a media transmisión: hay que levantarse */
  apaga() { const { g } = this.api; this.corte = 1; this.mon = false; this.luz = 0; this.out = 0.9; this.cp = 62; this.pr = 62; g.gl = 1; A.sfx('powerdown', null, 1.4); A.level('hum', 0, 0.1); A.hush(2.5); this.pal[1].rotation.x = 2.3; this.pab = 1; for (const a of this.am) a.on = 0; for (const q of this.qs) q.off(); this.case.hide(); this.co = 0; g.yaw = 0; }
  aoscuras(dt, inp) {
    const q = this.qs[2], { g } = this.api; this.co += dt; if (this.corte === 1) { if (this.co > 1.4) this.once('ee', () => this.say('ee')); if (this.co > 3.2) this.once('q3e', () => { q.put(-2.9, -15.2); q.wake = 1; q.lx = q.x; q.lz = q.z; A.sfx('scrape', q, 1.8); this.api.hint('NO ESTÁS SOLO. SI LA MIRAS, NO SE MUEVE.'); }); q.update(dt, this.qw); }
    if (inp.press.use && this.canUse) { inp.press.use = 0; if (this.corte === 1) { this.corte = 2; this.pal[1].rotation.x = 0.8; this.luz = 1; A.sfx('sw', null, 1.6); A.sfx('locker', null, 1.5); A.level('hum', 0.05, 0.2); if (q.on) { q.off(); A.sfx('skitter', { x: 0, y: 1, z: -13 }, 2); } g.gl = 0.6; } else { this.f.hb = this.f.hc = 1; this.vigila(62); this.say('ha'); } }
  }
  /* ---------- El transporte ---------- */
  manda() { this.ph = 'manda'; this.t = 0; this.mon = true; this.cam = 1; this.est.fill(0); this.al.fill(0); this.pr = 100; A.hush(3); for (const q of this.qs) q.off(); this.col.off(); const L = [...this.cinco, this.mateo, this.case]; L.forEach((c, i) => { c.place(26.9 + (i % 5) * 0.95, i > 4 ? -7.6 : -6.6, -PI / 2); c.ph = i; }); this.mc = L; }
  despega(dt) {
    const t = this.t, { g } = this.api, N = this.nave; if (t > 0.6) this.once('ef', () => this.say('ef')); this.mc.forEach((c, i) => { const d = t > 1.2 ? 1.25 : 0, last = i === 4; if (!c.m.visible) return; if (last && t > 5.6) { c.yaw = lerp(c.yaw, Math.atan2(30.6 - c.x, -1.2 - c.z), Math.min(1, dt * 1.6)); c.look = 0; c.m.userData.head.rotation.z = 0.4 * smooth(8.2, 9.4, t); c.anim(dt, 0); return; } const tx = 24.2, tz = -9.2; const dx = tx - c.x, dz = tz - c.z, D = Math.hypot(dx, dz); if (D < 0.9) return c.hide(); c.x += (dx / D) * d * dt; c.z += (dz / D) * d * dt; c.yaw = Math.atan2(dx, dz); c.look = 0; c.anim(dt, d); });
    if (t > 8.4) this.once('eg', () => { this.say('eg'); g.gl = 0.6; }); if (t > 12) { this.once('ig', () => { this.mc[4].hide(); A.sfx('boom', null, 1.7); A.sfx('steam', null, 1.7); g.shake = 0.8; g.gl = 1; }); const q = t - 12; N.position.y = q * q * 1.3; this.fuego.position.set(24, N.position.y + 0.4, -10); this.fuego.intensity = 120 * (1 - smooth(1.6, 2.6, q)); g.shake = 0.35; } if (t > 13.2) this.once('hd', () => this.say('hd')); if (t > 17.2) this.huye();
  }
  huye() {
    const { g } = this.api; this.ph = 'huye'; this.t = 0; this.mon = false; this.pr = 100; this.luz = 1; this.pab = 1; this.out = 0.7; this.fuego.intensity = 0; this.nave.position.y = -40; for (const c of [this.case, ...this.cinco]) c.hide(); this.p.set(0, 0, -19); g.yaw = PI; g.pitch = 0; this.v.set(0, 0, 0); this.mateo.place(0, 1.75, PI); this.f.q0 = this.f.q1 = this.f.q2 = 0; A.sfx('powerdown', null, 1); this.f.eh = 0; for (const q of this.qs) q.off(); this.api.save(2); this.api.hint('LA PUERTA SE ABRIÓ. ELLAS TAMBIÉN VAN A SALIR.');
  }
  salida(dt) { // se apaga un tramo del pasillo cada vez, y ellas aparecen donde ya no hay luz
    const P = this.p, pon = (i, x, z) => { const q = this.qs[i]; q.put(x, z); q.lx = x; q.lz = z; q.wake = 1; q.cd = 1.5; A.sfx('sw', null, 1.3); A.sfx('scrape', q, 1.9); this.out = 0.45; }; if (P.z > -15.5) this.once('q0', () => pon(0, -2, -19.3)); if (P.z > -9.2) this.once('q1', () => pon(1, -5, -8)); if (P.z > -5.8) this.once('q2', () => pon(2, 5, -8)); for (const q of this.qs) q.update(dt * 0.5, this.qw); // que se pueda ganar caminando si volteas a verlas
    const M = this.mateo; M.yaw = Math.atan2(P.x - M.x, P.z - M.z); M.look = 0; M.pose = 'idle'; M.anim(dt, 0); if (P.z > -3) this.once('eh', () => this.say('eh')); if (P.z > -0.3 && !this.sale) { this.sale = 0.001; for (const q of this.qs) q.off(); A.sfx('door', null, 1.5); }
  }
  /* ---------- Exploración ---------- */
  explora(dt, inp) {
    const { g } = this.api, P = this.p, t = this.t, q = this.qs[0]; this.fade = Math.max(this.fade, smooth(0.2, 1.4, t)); if (t > 1) this.once('ea', () => { this.mateo.pose = 'talk'; this.say('ea'); }); if (t > 6) this.once('eb', () => this.say('eb')); { const M = this.mateo; if (M.m.visible) { M.yaw = Math.atan2(P.x - M.x, P.z - M.z); M.look = 0; if (t > 5) M.pose = 'idle'; M.anim(dt, 0); if (P.z < -4 && this.look.z < 0) { M.hide(); A.sfx('door', { x: 0, y: 1, z: 2 }, 1.6); } } }
    // Al fondo del pasillo hay alguien de espaldas. La lámpara falla un momento y ya no está.
    if (P.z < -2.4 && this.paso === 0) this.once('a', () => { q.put(0.2, -12.6, 1); A.sfx('creak', q, 1.2); this.fa = t; }); if (this.fa && t - this.fa > 2.6) { this.fa = 0; this.out = 0.55; A.sfx('sw', null, 1); setTimeout(() => this.ph === 'entra' && q.off(), 200); }
    if (this.luz && this.fb && t - this.fb > 0.7) { this.fb = 0; this.out = 0.5; q.off(); A.sfx('skitter', { x: -8, y: 1, z: -8 }, 1.8); } if (this.fb) this.turn(Math.atan2(P.x - q.x, P.z - q.z), dt, 9, 0.02);
    // El cuerpo del laboratorio: te sigue con el casco, y cuando regresas la vista ya se levantó
    if (this.paso >= 2 && this.muerto.visible) { const H = this.casco.rotation; H.x = damp(H.x, 0, 1.4, dt); H.y = damp(H.y, Math.atan2(P.x - 12.6, P.z + 10.55) - 0.1, 1.4, dt); H.z = damp(H.z, 0, 1.4, dt); if (P.x < 9.3) { this.muerto.visible = false; A.sfx('thud', { x: 12, y: 0, z: -10 }, 2); this.fc = t; } } if (this.fc && t - this.fc > 1.3) { this.fc = 0; for (let i = 0; i < 5; i++) setTimeout(() => this.ph === 'entra' && A.sfx('step', { x: 12 - i * 0.9, y: 0, z: -8 }, 1.8), i * 430); }
    if (!inp.press.use || !this.prompt) return; inp.press.use = 0; if (!this.canUse) return A.sfx('dry', null, 1.2);
    if (this.paso === 0) { this.paso = 1; this.pal[0].rotation.x = 0.8; this.luz = 1; A.sfx('locker', null, 1.7); A.sfx('spin', null, 1); A.level('hum', 0.06, 0.6); g.shake = 0.3; const s = this; setTimeout(() => s.ph === 'entra' && s.say('ec'), 1700); setTimeout(() => { if (s.ph !== 'entra' || s.paso !== 1) return; q.put(P.x + 2.5, lerp(P.z, -8, 0.5)); q.yaw = Math.atan2(P.x - q.x, P.z - q.z); s.fb = s.t; A.sfx('sting', null, 1.3); A.sfx('boom', null, 1); g.shake = 0.7; g.gl = 0.5; }, 900); }
    else if (this.paso === 1) { this.paso = 2; this.tar.visible = false; A.sfx('suit', null, 1.8); A.hush(4); A.sfx('creak', { x: 12.6, y: 1, z: -10.5 }, 1.6); }
    else if (this.paso === 2) { this.paso = 3; this.pab = 1; A.sfx('door', null, 1.5); } else this.vigila(0);
  }
  walk(dt, { K, tm }) {
    const { g } = this.api, P = this.p; let x = (K.r ? 1 : 0) - (K.l ? 1 : 0) + tm.x, z = (K.b ? 1 : 0) - (K.f ? 1 : 0) + tm.y; const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; } const s = Math.sin(g.yaw), c = Math.cos(g.yaw), sp = K.run ? 4.9 : 3.3; this.v.x = damp(this.v.x, (x * c + z * s) * sp, 9, dt); this.v.z = damp(this.v.z, (z * c - x * s) * sp, 9, dt);
    const ok = (X, Z) => dentro(X, Z) && !(this.pab < 0.9 && Z < -13.5) && !(X < -12.6 && Z < -8.1) && !(Z < -19.55 && Math.abs(X) < 3) && !(Math.hypot(X - 12.6, Z + 10.5) < 0.6 && this.muerto.visible) && !(X > 11.8 && X < 16.2 && (Z > -5.3 || Z < -10.9)) && !(X > 15.6 && X < 17 && Z > -10.4 && Z < -5.6) && !(Math.abs(X) > 2.95 && Z < -17.8 && Z > -19.8); const nx = P.x + this.v.x * dt, nz = P.z + this.v.z * dt; if (ok(nx, P.z)) P.x = nx; else this.v.x = 0; if (ok(P.x, nz)) P.z = nz; else this.v.z = 0;
    const q = Math.hypot(this.v.x, this.v.z); this.bob += q * dt * 2.7; this.sd += q * dt; if (this.sd > 1.5) { this.sd = 0; A.sfx('step', null, 0.9); }
  }
  figuras() { // quién se ve en cada cámara
    for (const a of this.am) { const R = RUTA[a.k][a.i], on = this.mon && a.on && R[0] === this.cam; if (a.k === 2) { const c = this.col; c.m.visible = on; if (on) { c.m.position.set(40, 0.56, R[2]); c.m.rotation.set(0, 0, Math.sin(this.t * 1.7) * 0.25); } } else { const q = this.qs[a.k]; if (on) { q.on = true; q.stun = 0; q.x = R[1]; q.z = R[2]; q.yaw = R[3] - (R[3] === PI ? PI : 0) + (R[0] === 3 ? PI : 0); q.m.visible = true; q.set(a.i === RUTA[a.k].length - 1 ? 0.15 : 1); q.m.position.x += (Math.random() < 0.03 ? 0.03 : 0); } else q.off(); } }
    const q = this.qs[2], on = this.cam === 7 && this.siete; if (on) { q.on = true; q.stun = 0; q.x = [0, 2.2, 0.9, 0.25][this.q3]; q.z = [0, -15.4, -17, -18.3][this.q3]; q.yaw = Math.atan2(-q.x, -19.2 - q.z); q.m.visible = true; q.set(this.q3 > 2 ? 0 : 1); } else q.off(); if (this.cam === 7) this.case.anim(0.016, 0); if (this.cam === 6) { const M = this.mateo; if (this.f.ext) { M.y = 0; M.m.userData.head.rotation.z = 0.35; } else M.anim(0.016, 0); }
  }
  /* ---------- Bucle: devuelve true al salir ---------- */
  update(dt, inp) {
    const { g, opt } = this.api, P = this.p; this.t += dt; this.fx.update(dt); g.roll = 0; if (this.out > 0) this.out -= dt;
    if (this.dead) { this.dead += dt; this.v.set(0, 0, 0); this.fade = 1 - smooth(0.9, 1.5, this.dead); if (this.dead > 2.9) { const cp = this.cp, ph = this.ph; this.dead = 0; this.fade = 1; for (const q of this.qs) q.off(); g.hp = 100; if (ph === 'huye') this.huye(); else this.vigila(cp); } }
    else if (this.ph === 'entra') { if (this.free) this.walk(dt, inp); this.explora(dt, inp); } else if (this.ph === 'cam') { if (this.mon) this.camara(dt, inp); else { if (this.free) this.walk(dt, inp); this.aoscuras(dt, inp); } } else if (this.ph === 'manda') this.despega(dt); else if (this.ph === 'huye') { if (this.free) this.walk(dt, inp); else this.v.set(0, 0, 0); this.salida(dt); }
    if (this.ph === 'cam' && this.mon && !this.dead) this.figuras(); if (this.sale) { this.sale += dt; this.fade = 1 - smooth(1.4, 2.3, this.sale); this.turn(Math.atan2(P.x - this.mateo.x, P.z - this.mateo.z), dt, 4, 0.05); if (this.sale > 2.7) return true; }
    // Luz
    const E = this.luz && this.out <= 0 ? 1 : 0, fl = !opt.fl && Math.sin(this.t * 37) * Math.sin(this.t * 3.1) > 0.9 ? 0.45 : 1; this.luces.forEach((l, i) => { const ap = this.ph === 'huye' && !this.mon && (l.position.z < P.z - 5.5 || l.position.x); l.intensity = damp(l.intensity, E && !ap ? (this.mon ? 1.6 : [9, 8, 16, 15, 11][i]) * fl : 0, 18, dt); }); this.M.t.color.setScalar(E * 1.5 * fl); this.lb = this.mon ? 0 : this.out > 0.12 ? 0 : 1; this.lamp.intensity = this.lb * (this.luz ? 11 : 24); this.hand.intensity = this.mon ? 0 : 1.6; this.scrM.color.setScalar(E * (this.paso >= 1 ? 1.1 : 0)); this.scrL.intensity = E * 4; this.ir.intensity = 0; this.hemi.intensity = damp(this.hemi.intensity, this.mon ? [0, 1.6, 2.2, 1.5, 2.4, 1.6, 1.2, 2.2][this.cam] : this.luz ? 1.7 : 1, 30, dt); this.s.environmentIntensity = this.mon ? [0, 0.4, 0.75, 0.5, 0.8, 0.6, 0.2, 0.75][this.cam] : this.luz ? 0.7 : 0.42; this.s.fog.density = this.mon ? 0.012 : 0.035;
    this.puerta.position.y = damp(this.puerta.position.y, 1.075 + 2.1 * (this.pab > 0 ? 1 : 0), 5, dt); if (this.pab && this.pab < 1) this.pab = 1;
    // Lo más cercano, para el corazón
    { let d = 30; if (!this.mon) for (const q of this.qs) if (q.on) d = Math.min(d, Math.hypot(q.x - P.x, q.z - P.z)); if (this.mon && this.ph === 'cam') for (const a of this.am) if (a.on) d = Math.min(d, (RUTA[a.k].length - a.i) * 5); this.near = damp(this.near, d, 4, dt); this.hb = (this.hb || 0) - dt; if (this.hb <= 0 && this.near < 12 && !this.dead) { this.hb = lerp(0.45, 1.2, clamp(this.near / 12)); A.sfx('hb', null, 0.9, lerp(1.1, 0.4, clamp(this.near / 12))); } }
    // Cámara
    g.shake = damp(g.shake, 0, 3.2, dt); const s = g.shake * (opt.fl ? 0.35 : 1), rn = () => (Math.random() - 0.5) * s, a = innerWidth / innerHeight, c = this.c; c.aspect = a;
    if (this.mon && !this.dead) { const [, p, q] = CAMS[this.cam], w = Math.sin(this.t * 0.35) * 0.13; c.position.set(...p); c.up.set(0, 1, 0); c.lookAt(q[0], q[1], q[2]); c.rotation.y += this.cam === 5 ? 0 : w; if (this.ph === 'manda' && this.t > 8.3) { const z = smooth(8.3, 11.4, this.t) * (1 - smooth(11.8, 12.2, this.t)), e = this.mc[4]; if (z > 0) { c.position.lerp(V3(e.x + (30.6 - e.x) * 0.32, 2.1, e.z + (-1.2 - e.z) * 0.32), z); c.lookAt(lerp(q[0], e.x, z), lerp(q[1], 1.6, z), lerp(q[2], e.z, z)); } } c.fov = a < 1 ? 88 : this.cam === 5 ? 58 : 66; this.ir.position.copy(c.position); this.ir.intensity = [0, 70, 15, 8, 16, 2.6, 22, 11][this.cam]; c.position.x += rn() * 0.05; if (this.cu > 0 || this.est[this.cam] > 0) { this.ir.intensity = 0; this.luces.forEach((l) => (l.intensity = 0)); } }
    else { const b = clamp(Math.hypot(this.v.x, this.v.z) / 4); c.fov = a < 1 ? 84 : 72; c.position.set(P.x + Math.cos(this.bob / 2) * 0.03 * b, this.eye + Math.sin(this.bob) * 0.045 * b + rn() * 0.05, P.z); c.rotation.set(g.pitch + rn() * 0.05, g.yaw + rn() * 0.05, Math.cos(this.bob / 2) * 0.007 * b); }
    c.updateProjectionMatrix(); c.updateMatrixWorld(); c.getWorldDirection(this.look); A.listener(this.mon ? V3(P.x, 1.6, P.z) : c.position, this.mon ? V3(0, 0, -1) : this.look); this.ui(); return false;
  }
}
