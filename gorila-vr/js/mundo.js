// El mundo: cada pieza es a la vez un dibujo (geometría fundida en una sola malla)
// y un sólido matemático (función de distancia), que es lo que tocan manos y cuerpos.
import * as T from 'three';
import { rico, RUIDO, SALIDA, LIN, RELOJ } from './brillo.js';

const V = T.Vector3;
const l = new V(), g1 = new V(), paso = new V();

export class Forma {
  constructor(tipo, c, q, a, b, d) {
    Object.assign(this, { tipo, c, q, qi: q ? q.clone().invert() : null, a, b, d });
    this.R = tipo === 'caja' ? Math.hypot(a, b, d) : tipo === 'cil' ? Math.hypot(a, b) : a;
  }
  dist(p) {
    if (this.tipo === 'suelo') return p.y;
    l.copy(p).sub(this.c);
    if (this.tipo === 'esf') return l.length() - this.a;
    if (this.qi) l.applyQuaternion(this.qi);
    let x, y, z;
    if (this.tipo === 'caja') {
      x = Math.abs(l.x) - this.a; y = Math.abs(l.y) - this.b; z = Math.abs(l.z) - this.d;
      return Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(Math.max(x, y, z), 0);
    }
    x = Math.hypot(l.x, l.z) - this.a; y = Math.abs(l.y) - this.b; // cilindro
    return Math.hypot(Math.max(x, 0), Math.max(y, 0)) + Math.min(Math.max(x, y), 0);
  }
  normal(p, out) {
    if (this.tipo === 'suelo') return out.set(0, 1, 0);
    const e = 0.004, d = this.dist(p);
    g1.copy(p); g1.x += e; const x = this.dist(g1) - d;
    g1.copy(p); g1.y += e; const y = this.dist(g1) - d;
    g1.copy(p); g1.z += e; const z = this.dist(g1) - d;
    out.set(x, y, z);
    return out.lengthSq() < 1e-12 ? out.set(0, 1, 0) : out.normalize();
  }
}

export const formas = [];
export const portales = []; // los llena portales.js: cada uno abre un hueco en su pared

const enHueco = (f, p) => {
  for (const o of portales) if (o.act && o.par.act && o.forma === f && o.dentro(p, 0.95) && Math.abs(o.altura(p)) < 1.4) return true;
  return false;
};

export let ultima = null;
export function dist(p) {
  let m = 1e9; ultima = null;
  for (const f of formas) {
    if (f.R !== undefined && f.tipo !== 'suelo') {
      const dx = p.x - f.c.x, dy = p.y - f.c.y, dz = p.z - f.c.z, k = m + f.R;
      if (k > 0 && dx * dx + dy * dy + dz * dz > k * k) continue;
    }
    const d = f.dist(p);
    if (d < m && !enHueco(f, p)) { m = d; ultima = f; }
  }
  return m;
}
export function normal(p, out) { dist(p); return ultima ? ultima.normal(p, out) : out.set(0, 1, 0); }

// Barrido de una esfera de a → b. Devuelve el punto de contacto o null.
const dir = new V(), nn = new V();
export function barrer(a, b, r) {
  dir.copy(b).sub(a); const L = dir.length();
  if (L < 1e-6) return null;
  dir.divideScalar(L);
  let t = 0; paso.copy(a);
  for (let i = 0; i < 48 && t < L; i++) {
    const d = dist(paso) - r;
    if (d < 0.004) {
      ultima.normal(paso, nn);
      if (nn.dot(dir) < -0.001) return { p: paso.clone(), n: nn.clone(), forma: ultima, t };
      t += 0.03; // ya está saliendo de la superficie
    } else t += d;
    paso.copy(a).addScaledVector(dir, Math.min(t, L));
  }
  return null;
}
export const rayo = (o, d, max = 60) => barrer(o, new V().copy(o).addScaledVector(d, max), 0.01);

// ---------- Geometría ----------
const rng = (s => () => ((s = Math.imul(s ^ (s >>> 15), s | 1), s ^= s + Math.imul(s ^ (s >>> 7), s | 61)), ((s ^ (s >>> 14)) >>> 0) / 4294967296))(20261);
export const azar = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const sem = (a, b) => a + rng() * (b - a);

// Funde una lista de [geometría, color, matriz?] en una sola con color por vértice.
export function fundir(lista, variacion = 0) {
  const pos = [], nor = [], col = [], c = new T.Color();
  for (const [g0, color, m] of lista) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone();
    if (m) g.applyMatrix4(m);
    const q0 = g0.parameters || {}, liso = /Sphere|Tube|Capsule/.test(g0.type) || (g0.type === 'IcosahedronGeometry' && q0.detail > 0) || (/Cylinder|Cone/.test(g0.type) && q0.radialSegments > 6);
    if (!liso) g.computeVertexNormals();
    const P = g.attributes.position.array, N = g.attributes.normal.array;
    for (let i = 0; i < P.length; i += 9) {
      c.set(color); if (variacion && !liso) c.offsetHSL(0, 0, (rng() - 0.5) * variacion);
      for (let k = 0; k < 9; k += 3) { pos.push(P[i + k], P[i + k + 1], P[i + k + 2]); nor.push(N[i + k], N[i + k + 1], N[i + k + 2]); col.push(c.r, c.g, c.b); }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  return g;
}
export const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new T.Matrix4().compose(new V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new V(sx, sy, sz));

export const bananas = [];
export const PEDESTALES = [];
export const BOTONES = [];
export const INICIO = new V(0, 0.6, 7);

export function crearMundo(escena) {
  const piezas = [];
  const caja = (x, y, z, a, b, d, color, rx = 0, ry = 0, rz = 0, extra) => {
    const q = rx || ry || rz ? new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)) : null;
    const f = new Forma('caja', new V(x, y, z), q, a / 2, b / 2, d / 2); f.portal = true; Object.assign(f, extra); formas.push(f);
    piezas.push([new T.BoxGeometry(a, b, d), color, M(x, y, z, rx, ry, rz)]);
    return f;
  };
  const cil = (x, y, z, r, h, color, lados = 9, r2 = r) => {
    formas.push(new Forma('cil', new V(x, y, z), null, r, h / 2));
    piezas.push([new T.CylinderGeometry(r2, r, h, lados), color, M(x, y, z)]);
  };
  const esf = (x, y, z, r, color, det = 1, extra) => {
    const f = new Forma('esf', new V(x, y, z), null, r * (det > 1 ? 0.985 : 0.94)); Object.assign(f, extra); formas.push(f);
    piezas.push([new T.IcosahedronGeometry(r, det), color, M(x, y, z, sem(0, 6), sem(0, 6))]);
  };
  const ban = (x, y, z) => bananas.push({ p: new V(x, y, z), viva: true });

  // Suelo
  formas.push(Object.assign(new Forma('suelo'), { portal: true }));
  // claro de tierra y caminos
  const CAM = [[-10, 0, 1.25, 16], [11, 0, -1.2, 18], [0, -9, 0, 20]];
  const tierra = (x, z) => { let d = Math.hypot(x, z - 5) - 6.2; for (const [cx, cz, a, L] of CAM) { const s = Math.sin(a), c = Math.cos(a), u = (x - cx) * c - (z - cz) * s, v = (x - cx) * s + (z - cz) * c; d = Math.min(d, Math.max(Math.abs(u) - 1.2, Math.abs(v) - L / 2)); } return d; };
  const copas = [];

  // Árboles
  const arbol = (x, z, h, r = 0.42) => {
    cil(x, h / 2, z, r, h, '#7a4526', 8, r * 0.8);
    for (let k = 0; k < 3; k++) piezas.push([new T.ConeGeometry(0.32, 1.3, 5), '#6a3a20', M(x + Math.cos(k * 2.1) * r, 0.35, z + Math.sin(k * 2.1) * r)]);
    const c0 = formas.length, R = sem(1.7, 2.3), v = ['#2f8f4e', '#3fa34a', '#1f7d57'][k3++ % 3];
    esf(x, h + 0.4, z, R, v);
    for (let k = 0; k < 3; k++) { const a = k * 2.09 + h; esf(x + Math.cos(a) * R * 0.85, h - 0.2 + sem(0, 0.7), z + Math.sin(a) * R * 0.85, R * 0.62, v); }
    for (const f of formas.slice(c0)) copas.push([f.c, f.a, v]);
  };
  let k3 = 0;
  for (const [x, z, h] of [[-6, -5, 5], [6.5, -6, 6], [-3.5, -13, 7], [5, -15, 6.5], [-9, -17, 8], [11, -20, 7], [-15, -24, 6], [3, -25, 9], [-8, 14, 6], [8, 15, 7], [0, 19, 8], [-15, 17, 7], [16, 21, 6], [22, -20, 8], [-24, -14, 7], [-27, 16, 7], [27, 12, 8]]) arbol(x, z, h);
  // rama-puente entre dos árboles
  caja(0.75, 4.2, -14, 8.6, 0.28, 0.7, '#8a5530', 0, 0.23, 0);
  ban(0.75, 4.9, -14);

  // Cañón para escalar con las dos manos
  caja(17, 3.5, -2, 1.2, 7, 11, '#c96f42'); caja(20.2, 4.2, -2, 1.4, 8.4, 11, '#b85f38');
  caja(18.6, 5.6, -7.2, 3, 0.5, 1.6, '#e0935a'); ban(18.6, 6.5, -7.2);
  for (let i = 0; i < 9; i++) esf(sem(13.5, 24), sem(0, 0.5), i < 5 ? sem(-10, -7.6) : sem(4.2, 7), sem(0.7, 1.7), '#c0764c');
  for (let i = 0; i < 7; i++) esf(16.35 - (i % 2) * 0.1, 0.9 + i * 0.95, -5 + i * 1.05, 0.34, '#f2b06b');
  ban(17, 7.6, -2);

  // Laboratorio de portales: paneles claros donde caben de sobra
  const B = '#f3eee2', G = '#cfc8ba';
  caja(-17, 0.1, -2, 12, 0.2, 12, G);
  caja(-22.9, 3.2, -2, 0.4, 6.4, 12, B); caja(-17, 3.2, -8, 12, 6.4, 0.4, B);
  caja(-14, 5, 3.2, 3.6, 10, 3.6, '#e9e2d2'); caja(-14, 10.1, 3.2, 4.2, 0.3, 4.2, '#ff7a3d'); ban(-14, 11, 3.2);
  caja(-19.5, 1.2, -4.5, 2, 2, 2, '#58b7c9', 0, 0.4); caja(-18.2, 0.8, -1.2, 1.3, 1.3, 1.3, '#58b7c9', 0, 1);
  caja(-12.2, 1.1, -5.6, 3.2, 0.25, 5.4, B, -0.42);
  for (const [x, y, z, ry] of [[9.5, 2, 8.5, -0.9], [-10.5, 2, 9.5, 0.8], [3.5, 2, -20, 0.1]]) { caja(x, y, z, 3.4, 4, 0.35, B, 0, ry); }

  // Isla flotante
  cil(0, 13.4, -24 + 6, 4.2, 0.8, '#7dbb3f', 14);
  piezas.push([new T.ConeGeometry(4, 5, 9), '#a8653c', M(0, 10.5, -18, Math.PI)]);
  formas.push(new Forma('cil', new V(0, 11.2, -18), null, 2.4, 1.8));
  cil(-1.6, 15, -18.6, 0.25, 2.4, '#7a4526', 7); esf(-1.6, 16.8, -18.6, 1.25, '#ff8fab'); copas.push([new V(-1.6, 16.8, -18.6), 1.2, '#ff8fab']);
  ban(1.2, 14.6, -17.4);
  caja(2.4, 15.6, -20.6, 3.2, 3.6, 0.3, B, 0, -0.35);

  // Hongos trampolín
  for (const [x, z, r] of [[-5, 10.5, 1], [6, 3, 0.9], [3.8, -16.2, 1.2], [-9, -9, 1.1], [13.5, 11, 1.2]]) {
    cil(x, 0.3, z, r * 0.4, 0.6, '#f5e6cf', 8);
    formas.push(Object.assign(new Forma('cil', new V(x, 0.72, z), null, r, 0.2), { rebote: 11.5 }));
    piezas.push([new T.SphereGeometry(r, 26, 9, 0, 7, 0, Math.PI / 2), '#e5383b', M(x, 0.5, z, 0, 0, 0, 1, 0.45 / r, 1)]);
    for (let k = 0; k < 5; k++) piezas.push([new T.CylinderGeometry(0.13, 0.15, 0.06, 7), '#fff3e0', M(x + Math.cos(k * 1.26) * r * 0.55, 0.88, z + Math.sin(k * 1.26) * r * 0.55)]);
  }
  ban(-9, 6.5, -9); ban(-5, 5.5, 10.5);

  // Pedestales en semicírculo, letrero y consola
  for (let i = 0; i < 6; i++) {
    const a = (i - 2.5) * 0.42, x = INICIO.x + Math.sin(a) * 3.1, z = INICIO.z - Math.cos(a) * 3.1;
    cil(x, 0.24, z, 0.3, 0.48, '#8d6b4f', 7, 0.24); piezas.push([new T.CylinderGeometry(0.33, 0.33, 0.07, 7), '#ffd23f', M(x, 0.5, z)]);
    formas.push(new Forma('cil', new V(x, 0.5, z), null, 0.33, 0.035));
    PEDESTALES.push(new V(x, 0.86, z));
  }
  for (const a of [-1.62, -1.36, 1.36, 1.62, 1.88]) {
    const x = INICIO.x + Math.sin(a) * 2.7, z = INICIO.z - Math.cos(a) * 2.7;
    cil(x, 0.3, z, 0.16, 0.6, '#5b4636', 6); BOTONES.push(new V(x, 0.68, z));
  }
  caja(0, 2.5, 0.4, 4.6, 2.3, 0.16, '#7a4526', 0, 0, 0, { portal: false }); cil(-2, 0.7, 0.4, 0.12, 1.4, '#6a3a20', 6); cil(2, 0.7, 0.4, 0.12, 1.4, '#6a3a20', 6);

  // Colinas que cierran el mapa
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * Math.PI * 2, R = sem(12, 17), d = 45 + sem(0, 5);
    esf(Math.cos(a) * d, -R * 0.35, Math.sin(a) * d, R, ['#4f9a43', '#5fa83e', '#3f8a4c'][i % 3], 2);
  }

  // Sombra de contacto: qué tan encerrado queda cada vértice, medido con la función de distancia
  const p0 = new V(), oscurece = (g, r) => { const P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color; for (let i = 0; i < P.count; i++) { p0.fromBufferAttribute(P, i); if (p0.x * p0.x + p0.z * p0.z > 1300 || p0.y > 12) continue; const y = p0.y; p0.x += N.getX(i) * r; p0.y += N.getY(i) * r; p0.z += N.getZ(i) * r; const k = 0.42 + 0.58 * Math.min(1, Math.max(0, dist(p0) / r)), v = k * (y < 0.05 && N.getY(i) < 0.5 ? 0.8 : 1); C.setXYZ(i, C.getX(i) * v, C.getY(i) * v * (0.97 + 0.03 * k), C.getZ(i) * v); } };
  const g0 = fundir(piezas, 0.03); oscurece(g0, 0.5);
  const malla = new T.Mesh(g0, rico(new T.MeshLambertMaterial({ vertexColors: true }), { grano: 0.17, escala: 2.6, borde: 0.3 }));
  malla.castShadow = malla.receiveShadow = true; malla.matrixAutoUpdate = false; malla.frustumCulled = false; escena.add(malla);

  // Piso: pasto y tierra mezclados por pixel
  const gs = new T.PlaneGeometry(130, 130, 130, 130).rotateX(-Math.PI / 2); gs.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(gs.attributes.position.count * 3).fill(1), 3)); oscurece(gs, 0.55);
  const piso = new T.Mesh(gs, rico(new T.MeshLambertMaterial({ vertexColors: true }), { grano: 0, borde: 0, clave: 'piso', cabeza: `float tie(vec2 p){float d=length(p-vec2(0.,5.))-6.2;${CAM.map(([x, z, an, L]) => { const s = Math.sin(an).toFixed(4), c = Math.cos(an).toFixed(4); return `{vec2 q=p-vec2(${x.toFixed(1)},${z.toFixed(1)});d=min(d,max(abs(q.x*(${c})-q.y*(${s}))-1.2,abs(q.x*(${s})+q.y*(${c}))-${(L / 2).toFixed(1)}));}`; }).join('')}return d;}`,
    color: `{float n=fb(vO*.35),m=fb(vO*2.4),f=fb(vO*11.);vec3 pa=mix(vec3(.12,.30,.05),vec3(.30,.46,.09),n*.7+m*.4);pa*=.72+.55*f;vec3 ti=mix(vec3(.50,.29,.12),vec3(.74,.48,.23),m);ti*=.78+.4*f;ti=mix(ti,vec3(.36,.22,.11),smoothstep(.74,.8,ru(vO*9.))*.35);float d=tie(vO.xz)+(m-.5)*1.7+(f-.5)*.5;diffuseColor.rgb*=mix(ti,pa,smoothstep(-.18,.22,d));}` }));
  piso.receiveShadow = true; escena.add(piso);

  // Hojas: racimos recortados alrededor de cada copa
  const lz = document.createElement('canvas'); lz.width = lz.height = 128; const lx = lz.getContext('2d'); for (let i = 0; i < 34; i++) { const an = sem(0, 6.28), d = Math.sqrt(rng()) * 46, t = 150 + sem(0, 105) | 0; lx.save(); lx.translate(64 + Math.cos(an) * d, 64 + Math.sin(an) * d); lx.rotate(an + sem(-0.7, 0.7)); lx.fillStyle = `rgb(${t},${t},${t})`; lx.beginPath(); lx.ellipse(0, 0, 15, 6.5, 0, 0, 7); lx.fill(); lx.strokeStyle = `rgb(${t - 40},${t - 40},${t - 40})`; lx.beginPath(); lx.moveTo(-13, 0); lx.lineTo(13, 0); lx.stroke(); lx.restore(); }
  const th = new T.CanvasTexture(lz); th.colorSpace = T.SRGBColorSpace; const nh = copas.map(c => Math.round(c[1] * c[1] * 17 + 8)), hojas = new T.InstancedMesh(new T.PlaneGeometry(1, 1), rico(new T.MeshLambertMaterial({ map: th, alphaTest: 0.5, side: T.DoubleSide }), { grano: 0, borde: 0.5, unaCara: true, clave: 'hoja', vertice: '{float f=reloj*1.7+instanceMatrix[3].x*.6+instanceMatrix[3].z*.4;transformed.xy+=vec2(sin(f+position.y*3.),cos(f*1.3))*.05;}' }), nh.reduce((x, y) => x + y, 0));
  { const o = new T.Object3D(), c = new T.Color(), orden = []; copas.forEach(([p, r, col], j) => { for (let i = 0; i < nh[j]; i++) orden.push([rng(), p, r, col]); }); orden.sort((x, y) => x[0] - y[0]); orden.forEach(([, p, r, col], i) => { const y = sem(-0.75, 1), an = sem(0, 6.28), q = Math.sqrt(1 - y * y), n = new V(Math.cos(an) * q, y, Math.sin(an) * q); o.position.copy(p).addScaledVector(n, r * sem(0.95, 1.12)); o.lookAt(p0.copy(o.position).add(n)); o.rotateX(sem(-0.6, 0.6)); o.rotateY(sem(-0.6, 0.6)); o.rotateZ(sem(0, 6)); o.scale.setScalar(sem(0.75, 1.25) * Math.min(1, r * 0.75)); o.updateMatrix(); hojas.setMatrixAt(i, o.matrix); c.set(col).offsetHSL(sem(-0.025, 0.035), 0.05, sem(-0.05, 0.1) + y * 0.05); hojas.setColorAt(i, c); }); }
  hojas.frustumCulled = false; escena.add(hojas);

  // Pasto con viento
  const pp = [], pc = []; for (let k = 0; k < 6; k++) { const an = k * 1.05 + 0.3, x = Math.cos(an) * 0.11 * (k % 3) * 0.7, z = Math.sin(an) * 0.11 * (k % 3) * 0.7, w = 0.022, h = 0.2 + (k * 7 % 5) * 0.035, ux = Math.cos(an) * w, uz = Math.sin(an) * w, ix = -Math.sin(an) * 0.07, iz = Math.cos(an) * 0.07; pp.push(x - ux, 0, z - uz, x + ux, 0, z + uz, x + ix, h, z + iz); pc.push(0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 1.25, 1.25, 1); }
  const gp = new T.BufferGeometry(); gp.setAttribute('position', new T.Float32BufferAttribute(pp, 3)); gp.setAttribute('normal', new T.Float32BufferAttribute(pp.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); gp.setAttribute('color', new T.Float32BufferAttribute(pc, 3));
  const lug = []; for (let i = 0; i < 26000 && lug.length < 9000; i++) { const an = sem(0, 6.28), d = Math.pow(rng(), 0.62) * 36, x = Math.cos(an) * d, z = Math.sin(an) * d; if (tierra(x, z) < 0.25 || dist(p0.set(x, 0.3, z)) < 0.24) continue; lug.push([x, z]); }
  const pasto = new T.InstancedMesh(gp, rico(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), { grano: 0, borde: 0, unaCara: true, clave: 'pasto', vertice: '{float f=reloj*2.+instanceMatrix[3].x*.7+instanceMatrix[3].z*.5;transformed.x+=(sin(f)+sin(f*2.3)*.4)*position.y*.28;}' }), lug.length);
  { const o = new T.Object3D(), c = new T.Color(); lug.forEach(([x, z], i) => { const e = sem(0.8, 1.7); o.position.set(x, 0, z); o.rotation.y = sem(0, 6.28); o.scale.set(e, e * sem(0.7, 1.35), e); o.updateMatrix(); pasto.setMatrixAt(i, o.matrix); pasto.setColorAt(i, c.set('#6aa632').offsetHSL(sem(-0.03, 0.04), 0, sem(-0.08, 0.08))); }); }
  pasto.receiveShadow = true; pasto.frustumCulled = false; escena.add(pasto);
  // Flores
  const gf = fundir([[new T.CylinderGeometry(0.008, 0.012, 0.3, 4), '#4f9430', M(0, 0.15, 0)], [new T.IcosahedronGeometry(0.035, 1), '#ffd23f', M(0, 0.32, 0)], ...[0, 1, 2, 3, 4].map(k => [new T.IcosahedronGeometry(0.04, 1), '#ffffff', M(Math.cos(k * 1.257) * 0.055, 0.31, Math.sin(k * 1.257) * 0.055, 0, 0, 0, 1, 0.35, 1)])]);
  const flores = new T.InstancedMesh(gf, rico(new T.MeshLambertMaterial({ vertexColors: true }), { grano: 0, borde: 0.3, clave: 'flor', vertice: '{float f=reloj*2.+instanceMatrix[3].x;transformed.x+=sin(f)*position.y*.18;}' }), 260);
  { const o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < 260; i++) { const [x, z] = lug[(i * 31) % lug.length]; o.position.set(x + sem(-0.2, 0.2), 0, z + sem(-0.2, 0.2)); o.rotation.set(sem(-0.2, 0.2), sem(0, 6), 0); o.scale.setScalar(sem(0.8, 1.5)); o.updateMatrix(); flores.setMatrixAt(i, o.matrix); flores.setColorAt(i, c.set(['#ffffff', '#ff8fc0', '#c9a2ff', '#ffb24d'][i % 4])); } }
  flores.frustumCulled = false; escena.add(flores);

  // Polen que flota con la luz
  const po = []; for (let i = 0; i < 170; i++) po.push(sem(-20, 20), sem(0.3, 7), sem(-18, 20)); const gpo = new T.BufferGeometry(); gpo.setAttribute('position', new T.Float32BufferAttribute(po, 3));
  const polen = new T.Points(gpo, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { reloj: RELOJ, color: { value: new T.Color('#ffe2a0') } }, vertexShader: 'uniform float reloj;varying float b;void main(){vec3 p=position;float f=reloj*.35+position.x*3.;p+=vec3(sin(f),sin(f*1.7)*.5,cos(f*1.2))*.8;vec4 m=modelViewMatrix*vec4(p,1.);b=.5+.5*sin(reloj*1.5+position.z*5.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(46./-m.z,1.5,16.);}', fragmentShader: `uniform vec3 color;varying float b;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(color*1.5,smoothstep(.5,0.,d)*b*.8);${SALIDA}}` }));
  polen.frustumCulled = false; escena.add(polen);

  // Cielo con nubes, sol y luz
  const uc = { reloj: RELOJ, c1: { value: new T.Color(1, 0.80, 0.58) }, c2: { value: new T.Color(0.36, 0.72, 0.84) }, c3: { value: new T.Color(0.10, 0.38, 0.68) }, nube: { value: 1 }, estrella: { value: 0 } };
  const cielo = new T.Mesh(new T.SphereGeometry(180, 32, 16), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: uc,
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 c1,c2,c3;uniform float reloj,nube,estrella;${RUIDO}${LIN}void main(){vec3 n=normalize(d);float h=max(n.y,0.);
      vec3 c=mix(c1,c2,smoothstep(0.,.38,h));c=mix(c,c3,smoothstep(.3,1.,h));c=lin(c);
      float s=dot(n,normalize(vec3(.51,.68,.51)));float so=1.-estrella;c+=vec3(1.,.7,.35)*(pow(max(s,0.),14.)*.35+pow(max(s,0.),90.)*.6)*so;c+=vec3(1.,.9,.7)*smoothstep(.9945,.9965,s)*4.*so;
      if(n.y>.02&&nube>0.){vec2 q=n.xz/(n.y+.16)*1.5;float a=fb(vec3(q+reloj*.012,2.)),b=fb(vec3(q*1.02+vec2(.12,.12),2.));float k=smoothstep(.5,.74,a)*smoothstep(.02,.2,n.y)*nube;vec3 l=mix(vec3(.62,.66,.78),vec3(1.12,1.02,.9),clamp(.55+(a-b)*5.,0.,1.));c=mix(c,l,k*.9);}
      if(estrella>0.){vec3 g=floor(n*95.);float e=az(g);c+=vec3(.9,.95,1.)*step(.9965,e)*estrella*(.6+.4*sin(reloj*3.+e*900.))*1.6;}
      gl_FragColor=vec4(c,1.);${SALIDA}}`
  }));
  escena.add(cielo);
  escena.fog = new T.Fog('#f3cfa2', 34, 125);
  const amb = new T.HemisphereLight('#cfe9ff', '#8d8450', 1.9); escena.add(amb);
  const sol = new T.DirectionalLight('#ffd9a0', 3.3); sol.position.set(30, 40, 30);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0012; sol.shadow.normalBias = 0.06; sol.shadow.radius = 2.5;
  Object.assign(sol.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 120 });
  escena.add(sol);
  return { malla, piso, hojas, pasto, flores, polen, cielo, uc, amb, sol, nh: hojas.count, np: pasto.count };
}
