// Constructores de geometría: lotes estáticos por material y piezas para modelos.
import { THREE, COL, G } from './core.js';
import { MAT, TILE } from './textures.js';
const V = new THREE.Vector3(), C = new THREE.Color();
const lin = c => { C.set(c); return [C.r, C.g, C.b]; };

export class Batch {
  constructor(size = 200) { this.m = new Map(); this.size = size; }
  b(mat, x, z) { const k = mat + '|' + Math.floor(x / this.size) + '|' + Math.floor(z / this.size); let b = this.m.get(k); if (!b) this.m.set(k, b = { mat, p: [], n: [], u: [], c: [], i: [] }); return b; }
  quad(b, v, n, uv, c) { const o = b.p.length / 3; for (let k = 0; k < 4; k++) { b.p.push(...v[k]); b.n.push(...n); b.u.push(...uv[k]); b.c.push(...c); } b.i.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  // Caja apoyada en y0. o: {ry, col (colisión), local (uv relativo), bottom, tag}
  box(mat, x, y0, z, w, h, d, color = 0xffffff, o = {}) {
    const b = this.b(mat, x, z), t = TILE[mat] || 1, c = lin(color), a = w / 2, e = d / 2, y1 = y0 + h, s = Math.sin(o.ry || 0), k = Math.cos(o.ry || 0);
    const P = (px, py, pz) => [x + px * k + pz * s, py, z - px * s + pz * k], N = (nx, nz) => [nx * k + nz * s, 0, -nx * s + nz * k];
    const L = o.local, ux = L ? a : x, uz = L ? e : z, uy = L ? -y0 : 0;
    const U = (p, q) => [p / t, q / t];
    const f = (v, n, us) => this.quad(b, v, n, us, c);
    f([P(-a, y0, e), P(a, y0, e), P(a, y1, e), P(-a, y1, e)], N(0, 1), [U(ux - a, y0 + uy), U(ux + a, y0 + uy), U(ux + a, y1 + uy), U(ux - a, y1 + uy)]);
    f([P(a, y0, -e), P(-a, y0, -e), P(-a, y1, -e), P(a, y1, -e)], N(0, -1), [U(ux - a, y0 + uy), U(ux + a, y0 + uy), U(ux + a, y1 + uy), U(ux - a, y1 + uy)]);
    f([P(a, y0, e), P(a, y0, -e), P(a, y1, -e), P(a, y1, e)], N(1, 0), [U(uz - e, y0 + uy), U(uz + e, y0 + uy), U(uz + e, y1 + uy), U(uz - e, y1 + uy)]);
    f([P(-a, y0, -e), P(-a, y0, e), P(-a, y1, e), P(-a, y1, -e)], N(-1, 0), [U(uz - e, y0 + uy), U(uz + e, y0 + uy), U(uz + e, y1 + uy), U(uz - e, y1 + uy)]);
    f([P(-a, y1, e), P(a, y1, e), P(a, y1, -e), P(-a, y1, -e)], [0, 1, 0], [U(ux - a, uz + e), U(ux + a, uz + e), U(ux + a, uz - e), U(ux - a, uz - e)]);
    if (o.bottom) f([P(-a, y0, -e), P(a, y0, -e), P(a, y0, e), P(-a, y0, e)], [0, -1, 0], [U(ux - a, uz - e), U(ux + a, uz - e), U(ux + a, uz + e), U(ux - a, uz + e)]);
    if (o.col !== false) { const r = Math.abs(a * k) + Math.abs(e * s), q = Math.abs(a * s) + Math.abs(e * k); return COL.add(x - r, y0, z - q, x + r, y1, z + q, o.tag); }
  }
  slab(mat, x0, z0, x1, z1, y, color = 0xffffff) {
    // losas grandes troceadas para que el corte por lotes funcione
    const S = this.size, t = TILE[mat] || 1, c = lin(color);
    for (let a = x0; a < x1; a = Math.min(x1, (Math.floor(a / S) + 1) * S)) for (let e = z0; e < z1; e = Math.min(z1, (Math.floor(e / S) + 1) * S)) {
      const X = Math.min(x1, (Math.floor(a / S) + 1) * S), Z = Math.min(z1, (Math.floor(e / S) + 1) * S);
      this.quad(this.b(mat, (a + X) / 2, (e + Z) / 2), [[a, y, Z], [X, y, Z], [X, y, e], [a, y, e]], [0, 1, 0], [[a / t, -Z / t], [X / t, -Z / t], [X / t, -e / t], [a / t, -e / t]], c);
    }
  }
  geo(mat, g, x, y, z, color = 0xffffff, ry = 0, s = 1) {
    const b = this.b(mat, x, z), o = b.p.length / 3, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, c = lin(color), M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), typeof s === 'number' ? new THREE.Vector3(s, s, s) : s), Q = new THREE.Matrix3().getNormalMatrix(M);
    for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i).applyMatrix4(M); b.p.push(V.x, V.y, V.z); V.fromBufferAttribute(n, i).applyMatrix3(Q).normalize(); b.n.push(V.x, V.y, V.z); b.u.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); b.c.push(...c); }
    if (g.index) for (let i = 0; i < g.index.count; i++) b.i.push(o + g.index.getX(i)); else for (let i = 0; i < p.count; i++) b.i.push(o + i);
  }
  cyl(mat, x, y0, z, r, h, color, o = {}) {
    const g = new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg || 14, 1, false); if (o.rx) g.rotateX(o.rx); if (o.rz) g.rotateZ(o.rz);
    this.geo(mat, g, x, y0 + (o.rx || o.rz ? 0 : h / 2), z, color, o.ry || 0);
    if (o.col !== false && !o.rx && !o.rz) return COL.add(x - r * .85, y0, z - r * .85, x + r * .85, y0 + h, z + r * .85, o.tag);
  }
  flush(parent, shadows = true) {
    for (const b of this.m.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); g.setIndex(b.i);
      const m = new THREE.Mesh(g, MAT[b.mat]), flat = ['asphalt', 'paint', 'pave', 'grass', 'glass', 'tile', 'marble', 'carpet', 'glow', 'neon'].includes(b.mat);
      m.castShadow = shadows && !flat; m.receiveShadow = b.mat !== 'glass' && b.mat !== 'glow'; m.matrixAutoUpdate = false; if (b.mat === 'glass') m.renderOrder = 3; parent.add(m);
    }
    this.m.clear();
  }
}

// ---- Piezas para modelos (vehículos y objetos) ----
export class Parts {
  constructor() { this.b = new Batch(1e9); }
  add(mat, g, color = 0xffffff, x = 0, y = 0, z = 0, r = null, s = 1) {
    if (r) { g = g.clone(); g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r))); }
    // se desplaza el origen para no caer en dos celdas del lote
    const b = this.b; const o = b.b; b.b = m => o.call(b, m, 0, 0); b.geo(mat, g, x, y, z, color, 0, s); b.b = o; return this;
  }
  box(mat, x, y, z, w, h, d, c, r) { return this.add(mat, new THREE.BoxGeometry(w, h, d), c, x, y, z, r); }
  cyl(mat, x, y, z, r, h, c, rot, r2 = r, seg = 16) { return this.add(mat, new THREE.CylinderGeometry(r2, r, h, seg), c, x, y, z, rot); }
  done() { const g = new THREE.Group(); this.b.flush(g); g.children.forEach(m => { m.matrixAutoUpdate = true; m.castShadow = m.material !== MAT.glass; }); return g; }
}
// Perfil lateral [z,y] extruido a lo ancho (x)
export function prof(pts, width, bevel = .05) {
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(s, { depth: width - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, -(width - 2 * bevel) / 2); g.rotateY(-Math.PI / 2); return g;
}
// Superelipses a lo largo de z: [{z,x?,y,rx,ry,p?}]
export function loft(rings, seg = 18, caps = true) {
  const p = [], id = [], uv = [];
  rings.forEach((r, j) => { for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, e = 2 / (r.p || 2), c = Math.cos(a), s = Math.sin(a); p.push((r.x || 0) + Math.sign(c) * Math.abs(c) ** e * r.rx, r.y + Math.sign(s) * Math.abs(s) ** e * r.ry, r.z); uv.push(i / seg, j); } });
  const w = seg + 1, inv = rings[rings.length - 1].z > rings[0].z;
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; inv ? id.push(a, b, c, b, d, c) : id.push(a, c, b, b, c, d); }
  if (caps) for (const j of [0, rings.length - 1]) { const r = rings[j], o = p.length / 3; p.push(r.x || 0, r.y, r.z); uv.push(.5, .5); for (let i = 0; i < seg; i++) { const a = j * w + i; ((j === 0) === inv) ? id.push(o, a + 1, a) : id.push(o, a, a + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); return g;
}
// Hexaedro de 8 esquinas: base (4) y tapa (4), sentido antihorario visto desde arriba
export function hexa(b, t) {
  const f = [[b[0], b[1], t[1], t[0]], [b[1], b[2], t[2], t[1]], [b[2], b[3], t[3], t[2]], [b[3], b[0], t[0], t[3]], [t[0], t[1], t[2], t[3]], [b[3], b[2], b[1], b[0]]], p = [];
  for (const [a, c, d, e] of f) p.push(...a, ...c, ...d, ...a, ...d, ...e);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(p.length / 3 * 2).fill(0), 2)); g.computeVertexNormals(); return g;
}
