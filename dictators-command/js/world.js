// Terreno, carreteras, vegetación, agua, cielo, clima y ciclo de día y noche.
import { THREE, G, COL, clamp, lerp, smooth, fbm, vnoise, rng, damp } from './core.js';
import { MAT, nightLights } from './textures.js';
import { Batch, Parts } from './geo.js';

export const FLATS = [
  { n: 'base', x0: -310, x1: 310, z0: 90, z1: 640, y: 6, m: 60 },
  { n: 'puerto', x0: -230, x1: 230, z0: 668, z1: 698, y: 2.4, m: 14 },
  { n: 'capital', x0: -270, x1: 270, z0: -830, z1: -400, y: 16, m: 80 },
  { n: 'comercial', x0: 630, x1: 1200, z0: -590, z1: -110, y: 5, m: 60 },
  { n: 'industrial', x0: -890, x1: -510, z0: 320, z1: 620, y: 5, m: 60 },
  { n: 'aeropuerto', x0: 690, x1: 1230, z0: 320, z1: 590, y: 6, m: 60 },
  { n: 'frontera', x0: -1460, x1: -1080, z0: -40, z1: 270, y: 15, m: 110 },
  { n: 'sitio13', x0: -850, x1: -670, z0: -1060, z1: -900, y: 92, m: 60 },
];
export const ROADS = [
  [[0, 95], [0, -60], [0, -200], [0, -400]], [[0, -150], [220, -200], [450, -330], [632, -352]],
  [[0, -150], [-300, -100], [-650, -20], [-1085, 100]], [[305, 400], [520, 420], [695, 430]],
  [[900, -112], [920, 100], [950, 325]], [[-305, 400], [-420, 430], [-515, 450]],
  [[-262, -615], [-420, -640], [-520, -760], [-640, -800], [-760, -905]], [[-650, -20], [-690, 180], [-700, 325]],
];
export const REGIONS = [
  ['Base Suprema Karzán', -310, 90, 310, 645], ['Puerto Militar', -240, 645, 240, 1000], ['Ciudad Suprema, capital', -280, -840, 280, -395],
  ['Puerto Oro, ciudad comercial', 620, -600, 1300, -100], ['Zona Industrial 5', -900, 310, -500, 630], ['Aeropuerto Internacional Infalible', 680, 310, 1240, 600],
  ['Frontera de Ceniza', -1500, -80, -1050, 310], ['Sitio 13', -860, -1070, -660, -890],
];
export function regionAt(x, z) {
  for (const r of REGIONS) if (x > r[1] && x < r[3] && z > r[2] && z < r[4]) return r[0];
  if (G.H(x, z) < -.5) return 'Mar de Bronce'; if (x < -250 && z < -450) return 'Sierra de los Mudos'; if (x < -600 && z < 320) return 'Desierto de Sahrum'; return 'Llanuras de Varkovia';
}

const N = 320, S = 10, O = -1600, W1 = N + 1; let H0;
function raw(x, z) {
  let h = 5 + fbm(x * .004 + 9, z * .004 + 3) * 24;
  const m = smooth((-x - 260) / 420) * smooth((-z - 480) / 380), nor = smooth((-z - 1050) / 400), mm = Math.max(m, nor * .8);
  if (mm > 0) { const r = 1 - Math.abs(fbm(x * .0042, z * .0042, 5) * 2 - 1); h += mm * (r * r * 190 + 25); }
  const d = smooth((-x - 640) / 260) * smooth((z + 520) / 260) * smooth((560 - z) / 200);
  if (d > 0) h = lerp(h, 13 + (1 - Math.abs(Math.sin(x * .016 + fbm(x * .006, z * .006) * 5))) * 9 + fbm(x * .01, z * .01) * 6, d);
  const n = fbm(x * .008, z * .008, 3) * 60, s = Math.max(smooth((z - 640 - n) / 90), smooth((x - 1215 - n) / 90));
  h = lerp(h, -15, s);
  for (const f of FLATS) { const D = Math.max(f.x0 - x, x - f.x1, f.z0 - z, z - f.z1, 0); if (D < f.m) h = lerp(h, f.y, 1 - smooth(D / f.m)); }
  return h;
}
export function roadDist(x, z) {
  let b = 1e9; for (const r of ROADS) for (let i = 0; i < r.length - 1; i++) { const [a, c] = r[i], [e, f] = r[i + 1], t = clamp(((x - a) * (e - a) + (z - c) * (f - c)) / ((e - a) ** 2 + (f - c) ** 2)); b = Math.min(b, Math.hypot(x - lerp(a, e, t), z - lerp(c, f, t))); } return b;
}
function buildHeights() {
  H0 = new Float32Array(W1 * W1); for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H0[j * W1 + i] = raw(O + i * S, O + j * S);
  const wt = new Float32Array(W1 * W1), sm = new Float32Array(W1 * W1);
  for (const r of ROADS) {
    const p = []; for (let i = 0; i < r.length - 1; i++) { const [a, c] = r[i], [e, f] = r[i + 1], n = Math.ceil(Math.hypot(e - a, f - c) / 6); for (let k = i ? 1 : 0; k <= n; k++) p.push([lerp(a, e, k / n), lerp(c, f, k / n)]); }
    let y = p.map(q => H(q[0], q[1])); const e0 = y[0], e1 = y[y.length - 1];
    for (let k = 0; k < 160; k++) { y = y.map((v, i) => i === 0 ? e0 : i === y.length - 1 ? e1 : (y[i - 1] + v + y[i + 1]) / 3); }
    p.forEach((q, i) => { const a = Math.round((q[0] - O) / S), b = Math.round((q[1] - O) / S); for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) { const I = a + u, J = b + v; if (I < 0 || J < 0 || I > N || J > N) continue; const d = Math.hypot(O + I * S - q[0], O + J * S - q[1]), w = 1 - smooth((d - 14) / 34), k = J * W1 + I; const ww = w / (1 + d * d * .02); if (w > 0) { sm[k] = Math.max(sm[k], w); H0r[k] = (H0r[k] || 0) + y[i] * ww; wt[k] += ww; } } });
  }
  for (let k = 0; k < W1 * W1; k++) if (wt[k] > 0) H0[k] = lerp(H0[k], H0r[k] / wt[k], sm[k]);
}
const H0r = new Float32Array(W1 * W1);
export function H(x, z) {
  const u = clamp((x - O) / S, 0, N - .001), v = clamp((z - O) / S, 0, N - .001), i = u | 0, j = v | 0, fx = u - i, fz = v - j, k = j * W1 + i;
  const a = H0[k], b = H0[k + 1], c = H0[k + W1], d = H0[k + W1 + 1];
  return fx + fz < 1 ? a + (b - a) * fx + (c - a) * fz : d + (c - d) * (1 - fx) + (b - d) * (1 - fz);
}
G.H = H;
export const nrm = (x, z) => new THREE.Vector3(H(x - 2, z) - H(x + 2, z), 4, H(x, z - 2) - H(x, z + 2)).normalize();

const cs = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
function ground(x, z, h) {
  const n = fbm(x * .02, z * .02, 3), st = 1 - nrm(x, z).y, g = cs([.17, .24, .09], [.33, .33, .13], n), sand = [.62, .47, .29], rock = [.33, .30, .27], snow = [.85, .88, .93];
  let c = g; const d = smooth((-x - 560) / 260) * smooth((z + 560) / 260) * smooth((640 - z) / 160); c = cs(c, cs(sand, [.72, .58, .38], n), d);
  c = cs(c, [.68, .6, .42], smooth((4 - h) / 3)); c = cs(c, rock, smooth((st - .12) / .16)); c = cs(c, snow, smooth((h - 120 + n * 30) / 30) * (1 - smooth((st - .3) / .2)));
  return c;
}
export function buildTerrain() {
  buildHeights(); const T = 8, n = N / T, mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, map: MAT.rock.map, normalMap: MAT.rock.normalMap, normalScale: new THREE.Vector2(.45, .45) });
  // El detalle se normaliza a gris medio para no oscurecer el color del bioma.
  mat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'float dt=texture2D(map,vMapUv).g*.6+texture2D(map,vMapUv*.13).g*.6; diffuseColor.rgb*=.45+dt*1.35;'); };
  for (let tj = 0; tj < T; tj++) for (let ti = 0; ti < T; ti++) {
    const p = [], c = [], nn = [], uv = [], id = [], w = n + 1;
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = O + (ti * n + i) * S, z = O + (tj * n + j) * S, h = H(x, z), q = nrm(x, z); p.push(x, h, z); nn.push(q.x, q.y, q.z); c.push(...ground(x, z, h)); uv.push(x / 7, z / 7); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * w + i; id.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id);
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; G.scene.add(m);
  }
  roads(); water(); flora();
}
function roads() {
  const mk = (r, off, w, mat, col, dy, dash) => {
    const p = [], c = [], u = [], id = [], C = new THREE.Color(col); let L = 0; const pts = [];
    for (let i = 0; i < r.length - 1; i++) { const [a, b] = r[i], [e, f] = r[i + 1], n = Math.ceil(Math.hypot(e - a, f - b) / 3); for (let k = i ? 1 : 0; k <= n; k++) pts.push([lerp(a, e, k / n), lerp(b, f, k / n)]); }
    const K = w > 3 ? 6 : 1;
    pts.forEach((q, i) => { const A = pts[Math.max(0, i - 2)], B = pts[Math.min(pts.length - 1, i + 2)], dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l; if (i) L += 3; for (let k = 0; k <= K; k++) { const t = off + (k / K - .5) * w, x = q[0] + nx * t, z = q[1] + nz * t; p.push(x, H(x, z) + dy, z); c.push(C.r, C.g, C.b); u.push(x / 6, z / 6); } if (i && !(dash && i % 4 < 2)) for (let k = 0; k < K; k++) { const a = (i - 1) * (K + 1) + k, b = a + K + 1; id.push(a, a + 1, b, a + 1, b + 1, b); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(id); g.computeVertexNormals();
    const m = new THREE.Mesh(g, MAT[mat]); m.receiveShadow = true; G.scene.add(m);
  };
  const B = new Batch();
  for (const r of ROADS) {
    mk(r, 0, 13, 'asphalt', '#d8d8d8', .1); mk(r, 0, .25, 'paint', '#e9d9a0', .16, true); mk(r, 5.9, .2, 'paint', '#ddd', .16); mk(r, -5.9, .2, 'paint', '#ddd', .16);
    for (let i = 0; i < r.length - 1; i++) { const [a, b] = r[i], [e, f] = r[i + 1], l = Math.hypot(e - a, f - b), n = Math.floor(l / 45); for (let k = 0; k < n; k++) { const t = (k + .5) / n, x = lerp(a, e, t) - (f - b) / l * 8.5, z = lerp(b, f, t) + (e - a) / l * 8.5, y = H(x, z); B.cyl('steel', x, y, z, .11, 7.5, '#59615f', { tag: 'poste' }); B.box('steel', x + (f - b) / l * 1.2, y + 7.4, z - (e - a) / l * 1.2, 2.6, .1, .16, '#59615f', { ry: Math.atan2((e - a), (f - b)), col: false }); const lx = x + (f - b) / l * 2.3, lz = z - (e - a) / l * 2.3; B.box('neon', lx, y + 7.3, lz, .8, .08, .3, '#ffd9a0', { ry: Math.atan2((e - a), (f - b)), col: false, bottom: true }); G.lamps.push({ x: lx, y: y + 7, z: lz, c: 0xffcf90, i: 60, out: true }); } }
  }
  B.flush(G.scene);
}
function water() {
  const c = document.createElement('canvas'), n = 256; c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), h = (i, j) => fbm(((i + n) % n) / n * 6, ((j + n) % n) / n * 6, 4, 6);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const dx = (h(i - 1, j) - h(i + 1, j)) * 9, dy = (h(i, j - 1) - h(i, j + 1)) * 9, l = 1 / Math.hypot(dx, dy, 1), k = (j * n + i) * 4; im.data.set([(dx * l + 1) * 127, (dy * l + 1) * 127, (l + 1) * 127, 255], k); }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(260, 260);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(7000, 7000), new THREE.MeshStandardMaterial({ color: '#143c49', roughness: .12, metalness: .15, normalMap: t, normalScale: new THREE.Vector2(.55, .55), transparent: true, opacity: .93 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; G.scene.add(m); G.water = m;
}
function flora() {
  const R = rng(5), L = (c, k) => new THREE.Color(c).multiplyScalar(k);
  const pine = new Parts(); pine.cyl('leaf', 0, 1.2, 0, .22, 2.4, '#4a3524', null, .16, 6); for (let i = 0; i < 5; i++) pine.cyl('leaf', 0, 2.4 + i * 1.35, 0, 2.1 - i * .38, 2.1, L('#294a2c', .8 + i * .12), [0, i, 0], .08, 9);
  const oak = new Parts(); oak.cyl('leaf', 0, 1.5, 0, .28, 3, '#54402d', null, .18, 7); for (let i = 0; i < 9; i++) { const g = new THREE.IcosahedronGeometry(1.35, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const q = 1 + (vnoise(p.getX(k) * 3 + i, p.getY(k) * 3 + p.getZ(k) * 2) - .5) * .5; p.setXYZ(k, p.getX(k) * q, p.getY(k) * q * .8, p.getZ(k) * q); } g.computeVertexNormals(); const a = i * 2.4; oak.add('leaf', g, L('#41602c', .75 + (i % 4) * .13), Math.cos(a) * (i ? 1.3 : 0), 3.6 + (i % 3) * .75, Math.sin(a) * (i ? 1.3 : 0)); }
  const palm = new Parts(); for (let i = 0; i < 6; i++) palm.cyl('leaf', i * .08, .6 + i * 1.1, 0, .2 - i * .012, 1.15, L('#8a7355', .85 + (i % 2) * .2), null, .17 - i * .012, 7); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, g = new THREE.PlaneGeometry(.62, 3.2, 2, 6), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const v = (p.getY(k) + 1.6) / 3.2, w = p.getX(k); p.setXYZ(k, w * (1 - v * .75), .35 + v * .9 - v * v * 2.2 - Math.abs(w) * .5, v * 3); } g.computeVertexNormals(); palm.add('leaf', g, L('#4c7434', .8 + (i % 3) * .16), .45, 6.6, 0, [0, a, 0]); }
  const cac = new Parts(); cac.cyl('leaf', 0, 1.4, 0, .27, 2.8, '#4f6b3c', null, .24, 9).cyl('leaf', .55, 1.5, 0, .15, 1, '#557441', null, .14, 8).cyl('leaf', .3, 1.1, 0, .14, .6, '#4f6b3c', [0, 0, 1.57], .14, 8).cyl('leaf', -.5, 1.9, 0, .14, .9, '#557441', null, .13, 8).cyl('leaf', -.27, 1.55, 0, .13, .5, '#4f6b3c', [0, 0, 1.57], .13, 8);
  const rk = new Parts(); { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const q = .75 + vnoise(p.getX(k) * 2 + 4, p.getY(k) * 2 + p.getZ(k) * 3) * .5; p.setXYZ(k, p.getX(k) * q, p.getY(k) * q * .7, p.getZ(k) * q); } g.computeVertexNormals(); rk.add('leaf', g, '#75695c'); }
  const kinds = { pine, oak, palm, cac, rk }, geo = {}, put = {}; for (const k in kinds) { geo[k] = kinds[k].done().children[0].geometry; put[k] = new Map(); }
  const inFlat = (x, z) => FLATS.some(f => x > f.x0 - 6 && x < f.x1 + 6 && z > f.z0 - 6 && z < f.z1 + 6);
  let n = 0; for (let t = 0; t < 26000 && n < 3800; t++) {
    const x = R.r(-1560, 1560), z = R.r(-1560, 900), h = H(x, z); if (h < 1.2 || inFlat(x, z) || roadDist(x, z) < 13) continue; const st = 1 - nrm(x, z).y; if (st > .22) continue;
    const des = x < -640 && z > -430 && z < 560, f = fbm(x * .006, z * .006, 3); let k;
    if (des) { if (R() > .22) continue; k = R.ok(.6) ? 'cac' : 'rk'; } else if (h < 4.5) { if (R() > .35) continue; k = 'palm'; } else { if (f < .47 && R() > .06) continue; if (h > 130) continue; k = R.ok(.05) ? 'rk' : (h > 40 || (x < 0 && R.ok(.4))) ? 'pine' : 'oak'; }
    const c = Math.floor(x / 400) + ',' + Math.floor(z / 400); if (!put[k].has(c)) put[k].set(c, []); put[k].get(c).push([x, h - .1, z, R.r(.75, 1.5), R() * 6]); n++;
    if (k !== 'rk') COL.add(x - .3, h - 1, z - .3, x + .3, h + 4, z + .3, 'arbol');
  }
  G.plant = (k, x, z, s = 1) => { const c = Math.floor(x / 400) + ',' + Math.floor(z / 400); if (!put[k].has(c)) put[k].set(c, []); put[k].get(c).push([x, H(x, z), z, s, x * 7]); COL.add(x - .25, H(x, z), z - .25, x + .25, H(x, z) + 4, z + .25, 'arbol'); };
  G.plantFlush = () => { const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0); for (const k in put) for (const l of put[k].values()) { const im = new THREE.InstancedMesh(geo[k], MAT.leaf, l.length); l.forEach((a, i) => im.setMatrixAt(i, M.compose(new THREE.Vector3(a[0], a[1], a[2]), Q.setFromAxisAngle(U, a[4]), new THREE.Vector3(a[3], a[3], a[3])))); im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere(); G.scene.add(im); } };
}

// ---- Cielo, sol y clima ----
export const SKY = { weather: 'despejado', cloud: .25, tCloud: .25, rain: 0, ash: 0, sand: 0, dark: 0, flash: 0, next: 0 };
const skyU = { sun: { value: new THREE.Vector3(0, 1, 0) }, top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sc: { value: new THREE.Color() }, cl: { value: .3 }, t: { value: 0 }, nt: { value: 0 }, cc: { value: new THREE.Color() } };
let sun, hemi, dome, pre, rtS, pts, envT = 0, ptL = [];
export function buildSky() {
  dome = new THREE.Mesh(new THREE.SphereGeometry(2600, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p;}',
    fragmentShader: `varying vec3 d;uniform vec3 sun,top,hor,sc,cc;uniform float cl,t,nt;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=n(p)*a;p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(y,.48));float s=max(dot(v,sun),0.);
c+=sc*(pow(s,900.)*14.+pow(s,48.)*.38+pow(s,5.)*.14);
if(nt>.01){vec2 q=floor(v.xz/(abs(v.y)+.35)*190.);float r=h(q);c+=vec3(.9,.95,1.)*step(.9965,r)*nt*smoothstep(.03,.3,v.y)*(.4+.6*h(q+3.));vec3 m=normalize(-sun);float k=dot(v,m);c+=vec3(.85,.9,1.)*smoothstep(.9994,.99965,k)*nt*1.3+vec3(.2,.25,.4)*pow(max(k,0.),80.)*nt*.5;}
if(v.y>.015){vec2 p=v.xz/(v.y+.12)*1.15+t*.006;float a=f(p),b=f(p+sun.xz*.12);float k=smoothstep(.72-cl*.62,1.02-cl*.5,a);float li=clamp(.72+(a-b)*2.2,0.,1.3);vec3 q=cc*li+sc*pow(s,8.)*.4*(1.-k*.6);c=mix(c,q,k*smoothstep(.015,.16,v.y)*.96);}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));
  dome.frustumCulled = false; dome.renderOrder = -10; G.scene.add(dome);
  sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; const s = sun.shadow; s.camera.near = 1; s.camera.far = 420; s.bias = -.0004; s.normalBias = .05; G.scene.add(sun, sun.target); G.sun = sun; setShadow();
  hemi = new THREE.HemisphereLight(0xbcd4ee, 0x7a6d58, .7); G.scene.add(hemi); G.scene.fog = new THREE.FogExp2(0xa0b4c4, .0009);
  pre = new THREE.PMREMGenerator(G.renderer); rtS = new THREE.Scene();
  for (let i = 0; i < (G.quality === 'baja' ? 3 : 5); i++) { const l = new THREE.PointLight(0xffffff, 0, 26, 1.7); G.scene.add(l); ptL.push(l); }
  const n = 1400, a = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = Math.random() * 40 - 20, y = Math.random() * 22, z = Math.random() * 40 - 20; a.set([x, y, z, x, y + .5, z], i * 6); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); pts = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xaebccc, transparent: true, opacity: .4 })); pts.frustumCulled = false; pts.visible = false; pts.userData.b = a.slice(); G.scene.add(pts);
}
export function setShadow() { const q = { baja: [1024, 45], media: [2048, 65], alta: [4096, 90] }[G.quality], s = sun.shadow; s.mapSize.set(q[0], q[0]); Object.assign(s.camera, { left: -q[1], right: q[1], top: q[1], bottom: -q[1] }); s.camera.updateProjectionMatrix(); if (s.map) { s.map.dispose(); s.map = null; } }
const K = (h, ...a) => { for (let i = 0; i < a.length - 1; i++) if (h >= a[i][0] && h <= a[i + 1][0]) { const t = (h - a[i][0]) / (a[i + 1][0] - a[i][0]); return new THREE.Color(a[i][1]).lerp(new THREE.Color(a[i + 1][1]), t); } return new THREE.Color(a[0][1]); };
const WX = { despejado: [.2, 0, 0], nublado: [.62, 0, .25], lluvia: [.95, 1, .55], tormenta: [1.1, 1, .75], polvo: [.3, 0, .1], nieve: [.9, .6, .3] };
export function setWeather(w) { SKY.weather = w; SKY.next = G.time + 3 + Math.random() * 6; }
export function updateSky(dt, focus, inside) {
  const h = G.time, a = (h - 6) / 12 * Math.PI, el = Math.sin(a), day = smooth((el + .06) / .28), W = WX[SKY.weather] || WX.despejado, ash = G.S ? clamp((G.S.ash || 0) / 6) : 0;
  if (G.mode === 'play' && (h > SKY.next || SKY.next - h > 12)) setWeather(Math.random() < .5 ? 'despejado' : ['nublado', 'lluvia', 'tormenta', 'nublado'][Math.floor(Math.random() * 4)]);
  const des = focus.x < -640 && focus.z > -430 && focus.z < 500, snow = H(focus.x, focus.z) > 85;
  SKY.cloud = damp(SKY.cloud, W[0], .5, dt); SKY.rain = damp(SKY.rain, des ? 0 : W[1], .5, dt); SKY.dark = damp(SKY.dark, W[2], .5, dt); SKY.sand = damp(SKY.sand, des && SKY.weather !== 'despejado' ? 1 : 0, .4, dt); SKY.ash = damp(SKY.ash, ash, .5, dt); SKY.flash = damp(SKY.flash, 0, 5, dt);
  if (SKY.weather === 'tormenta' && Math.random() < dt * .09) { SKY.flash = 1; G.audio?.thunder(); }
  skyU.sun.value.set(Math.cos(a) * .8, el, -.42).normalize(); skyU.t.value += dt; skyU.cl.value = clamp(SKY.cloud + SKY.ash * .7, 0, 1.15); skyU.nt.value = 1 - smooth((el + .16) / .22);
  const dk = 1 - SKY.dark * .5 - SKY.ash * .35, B = new THREE.Color('#8a4a30');
  const top = K(h, [0, '#050912'], [4.8, '#0a1226'], [6.3, '#3d5c8c'], [8.5, '#2f6cb8'], [15.5, '#2a68b6'], [18, '#3a4f86'], [19.4, '#10183a'], [24, '#050912']), hor = K(h, [0, '#0c1424'], [4.9, '#1d2440'], [6.2, '#e09468'], [8, '#b9d2e4'], [15.5, '#b8d0e2'], [17.6, '#eda268'], [19.2, '#46314e'], [24, '#0c1424']), g = new THREE.Color(.42, .46, .5).multiplyScalar(.12 + day * .88);
  top.lerp(g, SKY.dark * .85).multiplyScalar(dk).lerp(B, SKY.ash * .6); hor.lerp(g, SKY.dark * .8).multiplyScalar(dk).lerp(B, SKY.ash * .6).lerp(new THREE.Color('#c79560').multiplyScalar(.2 + day * .8), SKY.sand * .7);
  if (SKY.flash > .02) { top.addScalar(SKY.flash * .6); hor.addScalar(SKY.flash * .6); }
  skyU.top.value.copy(top); skyU.hor.value.copy(hor); const sc = K(h, [0, '#000'], [5.7, '#000'], [6.3, '#ff7a3a'], [8.5, '#fff0d8'], [15.5, '#fff0d8'], [17.8, '#ff8a42'], [18.6, '#000'], [24, '#000']); skyU.sc.value.copy(sc).multiplyScalar(1 - SKY.dark * .9);
  skyU.cc.value.copy(hor).lerp(new THREE.Color(1, 1, 1).multiplyScalar(.06 + day * .95), .6 - SKY.dark * .25);
  const night = el < 0, dir = skyU.sun.value; const up = night ? -1 : 1;
  sun.color.copy(night ? new THREE.Color('#8fa8e0') : K(h, [6, '#ff9a5c'], [8, '#ffeccc'], [15.8, '#ffeccc'], [18, '#ff8e50'])); sun.intensity = (night ? .38 * smooth(-el * 5) : 3.5 * smooth(el * 4.5) + .15) * (1 - SKY.dark * .72) * (1 - SKY.ash * .5);
  const f = sun.shadow.camera.right * 2 / sun.shadow.mapSize.x, tx = Math.round(focus.x / f / 4) * f * 4, tz = Math.round(focus.z / f / 4) * f * 4; sun.target.position.set(tx, focus.y, tz); sun.position.set(tx + dir.x * up * 200, focus.y + Math.max(dir.y * up, .16) * 200, tz + dir.z * up * 200);
  hemi.intensity = (inside ? .95 : .34 + day * .95 + (1 - day) * 1.35) * (1 - SKY.dark * .15) + SKY.flash * 2; hemi.color.copy(top).lerp(new THREE.Color(.8, .85, .9), .45); hemi.groundColor.set(inside ? '#a39c90' : '#7a7264');
  G.scene.fog.color.copy(hor); G.scene.fog.density = .00052 + SKY.dark * .0011 + SKY.sand * .009 + SKY.ash * .0016 + (G.fogAdd || 0); G.night = 1 - day; nightLights(clamp(G.night + SKY.dark * .3));
  dome.position.copy(G.camera.position); G.water.position.set(Math.round(focus.x / 27) * 27, 0, Math.round(focus.z / 27) * 27); const wt = G.water.material.normalMap; wt.offset.set(focus && skyU.t.value * .02 % 1, skyU.t.value * .013 % 1);
  envT -= dt; if (envT <= 0) { envT = G.quality === 'baja' ? 30 : 12; G.scene.remove(dome); const p = dome.position.clone(); dome.position.set(0, 0, 0); rtS.add(dome); const s0 = sc.clone(); skyU.sc.value.multiplyScalar(.3); const r = pre.fromScene(rtS, 0, 1, 5000, { size: 128 }); rtS.remove(dome); G.scene.add(dome); dome.position.copy(p); skyU.sc.value.copy(s0); G.env?.dispose(); G.env = r; G.scene.environment = r.texture; } G.scene.environmentIntensity = damp(G.scene.environmentIntensity, inside ? .16 : .85, 4, dt);
  const R = SKY.rain + SKY.ash * .8; pts.visible = R > .05 && !inside; if (pts.visible) { const b = pts.userData.b, q = pts.geometry.attributes.position.array, v = (snow || ash > .1) ? 3 : 24, L = (snow || ash > .1) ? .06 : .55, t = skyU.t.value; for (let i = 0; i < b.length; i += 6) { const y = ((b[i + 1] - t * v) % 22 + 22) % 22, x = b[i] + ((snow || ash > .1) ? Math.sin(t + i) * .6 : 0); q[i] = x; q[i + 1] = y - 8; q[i + 2] = b[i + 2]; q[i + 3] = x + L * .1; q[i + 4] = y - 8 + L; q[i + 5] = b[i + 5]; } pts.geometry.attributes.position.needsUpdate = true; pts.position.copy(G.camera.position); pts.material.opacity = clamp(R) * ((snow || ash > .1) ? .9 : .38); pts.material.color.set(ash > .1 ? '#8b8078' : snow ? '#fff' : '#b4c2d0'); }
  lights(dt, focus, inside);
}
let lt = 0;
function lights(dt, f, inside) {
  lt -= dt; if (lt < 0) { lt = .25; const l = []; for (const a of G.lamps) { const d = Math.abs(a.x - f.x) + Math.abs(a.z - f.z); if (d < 46 && (!a.out || G.night > .25) && (!!a.out !== !!inside || !inside)) l.push([d + (a.out ? 8 : 0), a]); } l.sort((a, b) => a[0] - b[0]); ptL.forEach((p, i) => { const a = l[i]?.[1]; p.userData.a = a; if (a) { p.position.set(a.x, a.y, a.z); p.color.set(a.c); } }); }
  const bad = G.S && G.S.fac < 25; for (const p of ptL) { const a = p.userData.a; let t = a ? a.i * (a.out ? clamp(G.night * 1.4) : 1) : 0; if (a && bad && !a.out && Math.sin(performance.now() * .013 + a.x) > .82) t *= .15; p.intensity = damp(p.intensity, t, 12, dt); }
}
