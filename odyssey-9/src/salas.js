// Salas añadidas a la nave: dormitorios, bodega, criogenia, hidroponía y observatorio.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from './util.js';
import { buildSuit, flat, boxUV } from './entities.js';
import { H } from './map.js';

const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), cyl = (r, l, x = 0, y = 0, z = 0, a = 'y', s = 16) => { const g = new THREE.CylinderGeometry(r, r, l, s); if (a === 'x') g.rotateZ(Math.PI / 2); if (a === 'z') g.rotateX(Math.PI / 2); return g.translate(x, y, z); };
const M = (l) => mergeGeometries(l.map(flat)), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const glass = (c, o, e) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.08, emissive: e, emissiveIntensity: 0.7, depthWrite: false });

export function salas(W) {
  const r = rng(77), { tx, scene } = W, add = (g, m, x = 0, y = 0, z = 0, ry = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry; scene.add(o); return o; };
  /* ---- Dormitorios (x 2–14, z 60–70) ---- */
  const lit = (x, z, ry) => { // litera: dos camas, escalera, cortina
    W.put('dark', M([box(0.95, 0.08, 2.05, 0, 0.42, 0), box(0.95, 0.08, 2.05, 0, 1.5, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => box(0.07, 2.2, 0.07, a * 0.47, 1.1, b * 1.0)), box(0.04, 0.2, 1.9, 0.47, 1.68, 0), ...[0, 1, 2, 3].map((i) => box(0.04, 0.03, 0.34, 0.5, 0.6 + i * 0.26, 0.72))]), x, 0, z, ry);
    W.put('white', M([box(0.86, 0.16, 1.96, 0, 0.54, 0), box(0.86, 0.16, 1.96, 0, 1.62, 0), box(0.56, 0.12, 0.34, 0, 0.67, -0.76), box(0.56, 0.12, 0.34, 0, 1.75, -0.76)]), x, 0, z, ry); W.put('blue', box(0.88, 0.05, 1.15, 0, 0.64, 0.38), x, 0, z, ry); W.solid(x, z, ry ? 2.1 : 1, ry ? 1 : 2.1);
  };
  for (const [x, z] of [[1.75, 62], [1.75, 65], [1.75, 68.4], [14.25, 62], [14.25, 69]]) lit(x, z, x < 5 ? 0 : Math.PI);
  { // alguien duerme tapado en la litera de Mateo
    const g = new THREE.SphereGeometry(1, 24, 16).scale(0.33, 0.2, 0.82); W.put('blue', g, 1.75, 0.74, 65.1); W.put('blue', new THREE.SphereGeometry(0.17, 18, 12), 1.75, 0.78, 64.2); }
  W.table(7.6, 65, 1.8, 0.9); W.chair(7.6, 66.2, 0.3, false); W.chair(8.9, 64.6, 1.9, false); W.locker(4.4, 70.5, Math.PI); W.locker(5.3, 70.5, Math.PI); W.locker(10.8, 70.5, Math.PI); W.locker(10.6, 59.45, 0); W.hides.push({ kind: 'cama', x: 14.2, z: 62, ry: -Math.PI / 2, y: 0.4 });
  ['case', 'algo', 'speed', 'joe', 'kreek'].forEach((k, i) => W.photo(k, [1.12, 1.12, 1.12, 14.88, 14.88][i], 1.25, [62, 65, 68.4, 62, 69][i], i < 3 ? Math.PI / 2 : -Math.PI / 2, 0.24)); W.photo('crew', 8, 1.55, 70.75, Math.PI, 0.9);
  W.sign('DORMITORIOS', '', 8.6, 59, 0, 2.3); W.blood(9.6, 68, 1.6, 31); W.blood(3.4, 65.2, 1.1, 32); W.gore.push({ m: W.sign('CINCO CAMAS. SEIS DUERMEN.', '', 12.6, 71, Math.PI, 2.05, 'rayado con una llave') });
  { // tarjeta médica
    const G = new THREE.Group(); G.add(new THREE.Mesh(box(0.17, 0.012, 0.11), new THREE.MeshStandardMaterial({ color: 0xd8e4e0, roughness: 0.4, emissive: 0x4a8a78, emissiveIntensity: 0.5 })), new THREE.Mesh(box(0.17, 0.014, 0.03, 0, 0.001, -0.03), new THREE.MeshBasicMaterial({ color: 0xb01c14 }))); G.position.set(7.4, 0.84, 65.05); G.rotation.y = 0.5; scene.add(G); W.items.card = G; const s = W.glint(7.4, 0.95, 65.05); s.userData.of = G; scene.add(s); }
  /* ---- Bodega (x 24–44, z 62–74): laberinto de cajas ---- */
  { const cg = M([box(1, 1, 1), ...[-0.47, 0.47].flatMap((a) => [box(1.04, 0.1, 0.1, 0, a, 0.47), box(1.04, 0.1, 0.1, 0, a, -0.47), box(0.1, 1.02, 0.1, a, 0, 0.47), box(0.1, 1.02, 0.1, a, 0, -0.47)])]), C = [];
    const wall = (x0, z0, n, dx, dz) => { for (let i = 0; i < n; i++) { const x = x0 + dx * i * 1.25, z = z0 + dz * i * 1.25; C.push([x, 0.6, z, 1.2]); if (r() < 0.8) C.push([x + (r() - 0.5) * 0.1, 1.72, z + (r() - 0.5) * 0.1, 1.04]); W.solid(x, z, 1.27, 1.27); } };
    wall(27.5, 61.8, 6, 0, 1); wall(31.8, 74.2, 7, 0, -1); wall(36.2, 61.8, 6, 0, 1); wall(40.4, 74.2, 6, 0, -1); C.push([24.0, 0.5, 74.2, 1], [44.2, 0.5, 61.9, 1]); W.solid(24, 74.2, 1.05, 1.05); W.solid(44.2, 61.9, 1.05, 1.05);
    const im = new THREE.InstancedMesh(cg, W.mats.crate, C.length), q = new THREE.Quaternion(), up = V3(0, 1, 0); C.forEach(([x, y, z, s], i) => im.setMatrixAt(i, new THREE.Matrix4().compose(V3(x, y, z), q.setFromAxisAngle(up, (r() - 0.5) * 0.12), V3(s, s, s)))); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im); }
  W.sign('BODEGA', '', 34, 61, 0, 2.3); W.sign('NO CUENTES LAS CAJAS', '', 42, 75, Math.PI, 2.05); W.blood(34, 71, 1.7, 33); W.blood(38.4, 65, 1.4, 34); W.locker(38.3, 74.5, Math.PI);
  { // caja de fusibles, al fondo
    W.put('grey', M([box(0.7, 1.0, 0.18), box(0.62, 0.05, 0.24, 0, -0.3, 0.02)]), 34, 1.35, 74.82); const G = new THREE.Group(); G.add(new THREE.Mesh(cyl(0.05, 0.26, 0, 0, 0), glass(0xffc070, 0.75, 0xff8a20)), new THREE.Mesh(M([cyl(0.058, 0.06, 0, 0.12, 0), cyl(0.058, 0.06, 0, -0.12, 0)]), W.mats.steel)); G.position.set(34, 1.3, 74.62); scene.add(G); W.items.fuse = G; const s = W.glint(34, 1.42, 74.5); s.userData.of = G; scene.add(s); }
  /* ---- Criogenia (x 58–72, z 60–70): cinco tubos ---- */
  const cryo = new THREE.Group(); scene.add(cryo); W.cryo = cryo; const ice = glass(0x7fb0c4, 0.3, 0x12323e);
  ['BAKER', 'BARTOLOZZI', 'WALDRON', 'WATKINS JR.', 'O ALGO'].forEach((n, i) => { const x = 60 + i * 2.6, z = 69.6; W.put('dark', M([cyl(0.62, 0.3, 0, 0.15, 0, 'y', 28), cyl(0.62, 0.35, 0, 2.5, 0, 'y', 28), box(0.5, H, 0.14, 0, H / 2, 0.68), cyl(0.05, 2, 0.5, 1.2, 0.45), cyl(0.05, 2, -0.5, 1.2, 0.45)]), x, 0, z); W.solid(x, z, 1.25, 1.35); const t = add(new THREE.CylinderGeometry(0.55, 0.55, 2.05, 28, 1, true), ice, x, 1.32, z); t.renderOrder = 3;
    if (i !== 4) { const s = buildSuit(tx, n, 'hang', 0xb9c2c4); s.position.set(x, 0.12, z); s.rotation.y = Math.PI; cryo.add(s); } W.sign(['01 BAKER', '02 BARTOLOZZI', '03 WALDRON', '04 —', '05 WATKINS JR.'][i === 3 ? 4 : i === 4 ? 3 : i], '', x, 68.92, Math.PI, 0.62); });
  W.console_(59.2, 62.4, 2.2, Math.PI / 2); W.monitor('crew', 59.1, 1.2, 62, Math.PI / 2, 0.95); W.monitor('file', 59.1, 1.2, 62.9, Math.PI / 2, 0.95); W.sign('CRIOGENIA', '', 67.4, 59, 0, 2.3); W.blood(60, 67.6, 1.6, 35); W.locker(71.5, 59.45, 0);
  /* ---- Hidroponía (x 68–82, z 22–34): plantas y… fruta ---- */
  { const leaf = new THREE.InstancedMesh(new THREE.ConeGeometry(0.09, 0.5, 4).translate(0, 0.22, 0), new THREE.MeshStandardMaterial({ color: 0x24381a, roughness: 0.9, side: THREE.DoubleSide }), 620), key = new THREE.InstancedMesh(M([new THREE.TorusGeometry(0.06, 0.017, 8, 18), box(0.022, 0.2, 0.018, 0, -0.16, 0), box(0.06, 0.02, 0.018, 0.03, -0.22, 0), box(0.05, 0.02, 0.018, 0.025, -0.18, 0)]), W.mats.rust, 70), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let a = 0, b = 0; const lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.35, 1.5) }), R = [70.6, 74.2, 77.8, 81.2];
    for (const x of R) { W.put('grey', M([box(0.9, 0.12, 7.2, 0, 0.78, 0), box(0.9, 0.3, 0.05, 0, 0.92, 3.58), box(0.9, 0.3, 0.05, 0, 0.92, -3.58), box(0.05, 0.3, 7.2, 0.45, 0.92, 0), box(0.05, 0.3, 7.2, -0.45, 0.92, 0), ...[-3.2, 0, 3.2].map((z) => box(0.7, 0.75, 0.1, 0, 0.38, z)), box(0.3, 0.07, 7, 0, 2.32, 0), ...[-3.3, 3.3].map((z) => box(0.05, 1.5, 0.05, 0, 1.6, z))]), x, 0, 28); W.put('rubber', box(0.82, 0.04, 7.1), x, 1.0, 28); W.solid(x, 28, 0.95, 7.3); add(box(0.12, 0.03, 6.6), lamp, x, 2.27, 28);
      for (let i = 0; i < 155; i++) { const s = 0.6 + r() * 1.1; leaf.setMatrixAt(a++, m.compose(V3(x + (r() - 0.5) * 0.7, 1.0, 28 + (r() - 0.5) * 6.9), q.setFromEuler(e.set((r() - 0.5) * 1.3, r() * 6, (r() - 0.5) * 1.3)), V3(s, s, s))); } for (let i = 0; i < 17; i++) key.setMatrixAt(b++, m.compose(V3(x + (r() - 0.5) * 0.75, 1.55 + r() * 0.35, 28 + (r() - 0.5) * 6.4), q.setFromEuler(e.set(0, r() * 6, (r() - 0.5) * 0.3)), V3(1, 1, 1).multiplyScalar(0.8 + r() * 0.7))); }
    leaf.count = a; key.count = b; for (const o of [leaf, key]) { o.computeBoundingSphere(); scene.add(o); } }
  W.sign('HIDROPONÍA', '', 67, 30.6, Math.PI / 2, 2.3); W.gore.push({ m: W.sign('YA DIERON FRUTO', '', 75.9, 35, Math.PI, 2.05) }); W.blood(72.4, 26, 1.5, 36);
  /* ---- Observatorio (x 68–82, z 2–12) ---- */
  W.console_(75, 2.05, 5.2, 0); W.monitor('sig', 74, 1.17, 1.95, 0.25, 1); W.monitor('log', 76, 1.17, 1.95, -0.25, 1); W.put('steel', M([cyl(0.2, 1.7, 0, 0, 0, 'z', 24), cyl(0.27, 0.3, 0, 0, -0.9, 'z', 24), cyl(0.09, 0.3, 0, 0, 0.95, 'z', 16)]), 70.4, 1.62, 3.6, 0.25); W.put('dark', M([cyl(0.05, 1.5, 0, 0.75, 0), cyl(0.4, 0.06, 0, 0.03, 0)]), 70.4, 0, 3.6); W.solid(70.4, 3.6, 0.7, 1.4); W.chair(75, 4.3, Math.PI * 0.9); W.locker(82.4, 9, -Math.PI / 2); W.photo('j67', 78, 1.5, 12.75, Math.PI, 0.6); W.sign('OBSERVATORIO', '', 67, 7.8, Math.PI / 2, 2.3); W.blood(77.4, 7, 1.5, 37); W.items.antena = { position: V3(75, 1.1, 2.3) };
  /* ---- Letreros para no perderse ---- */
  W.sign('OBSERVATORIO', '→', 58, 17, Math.PI); W.sign('DORMITORIOS', '', 5, 53, Math.PI / 2); W.sign('BODEGA', '', 17, 58, Math.PI / 2); W.sign('CRIOGENIA', '', 65, 48, -Math.PI / 2); W.sign('REACTOR', '', 63, 22, Math.PI / 2);
  for (const [x, z] of [[64, 20], [64, 36], [64, 44], [54, 54], [18, 54], [6, 54], [50, 66]]) W.put('rubber', new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.6, 2.6, 0), V3(-0.2, 2.2, 0.1), V3(0.3, 2.3, 0), V3(0.6, 2.6, 0)]), 16, 0.018, 6), x, 0, z, r() * 3);
}
