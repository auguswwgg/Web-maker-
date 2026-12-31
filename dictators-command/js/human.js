// Personas 3D procedurales: cuerpo, rostro, peinado, ropa por capas, esqueleto y animación.
import { THREE, G, clamp, lerp, smooth, vnoise, rng } from './core.js';

const QA = new THREE.Quaternion(), QB = new THREE.Quaternion(), QC = new THREE.Quaternion(), XA = new THREE.Vector3(1, 0, 0);
const FAB = { skin: 0, cotton: 1, camo: 2, denim: 3, leather: 4, hair: 5, metal: 6, sequin: 7, eye: 8, wool: 9, desert: 10, lip: 11, satin: 12, knit: 13 };
const BONES = [ // nombre, padre, posición absoluta en reposo
  ['hips', null, 0, .92, 0], ['spine', 'hips', 0, 1.04, 0], ['chest', 'spine', 0, 1.2, 0], ['neck', 'chest', 0, 1.47, -.005], ['head', 'neck', 0, 1.523, .005], ['jaw', 'head', 0, 1.593, .015],
  ['lids', 'head', 0, 1.633, .08], ['browL', 'head', .031, 1.658, .09], ['browR', 'head', -.031, 1.658, .09], ['hair', 'head', 0, 1.648, -.08],
  ['armL', 'chest', .182, 1.405, -.005], ['foreL', 'armL', .194, 1.14, -.005], ['handL', 'foreL', .204, .885, 0], ['fingL', 'handL', .206, .8, 0],
  ['armR', 'chest', -.182, 1.405, -.005], ['foreR', 'armR', -.194, 1.14, -.005], ['handR', 'foreR', -.204, .885, 0], ['fingR', 'handR', -.206, .8, 0],
  ['thighL', 'hips', .09, .9, 0], ['shinL', 'thighL', .092, .48, 0], ['footL', 'shinL', .094, .08, -.01], ['thighR', 'hips', -.09, .9, 0], ['shinR', 'thighR', -.092, .48, 0], ['footR', 'shinR', -.094, .08, -.01],
];
const BI = Object.fromEntries(BONES.map((b, i) => [b[0], i]));

let MATERIAL;
export function humanMaterial() {
  if (MATERIAL) return MATERIAL;
  const m = MATERIAL = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float fab;varying float vF;varying vec3 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=fab;vB=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vF;varying vec3 vB;
float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
int F=int(vF+.5);float n1=nn(vB*9.),n2=nn(vB*46.),gr=nn(vB*420.);float sp=0.;
if(F==0){diffuseColor.rgb*=.95+.09*n2;diffuseColor.r*=1.02;}
else if(F==2||F==10){float a=nn(vB*vec3(17.,26.,17.)+3.),b=nn(vB*vec3(13.,20.,13.)+31.),c=nn(vB*vec3(21.,30.,21.)+71.);vec3 k=diffuseColor.rgb;if(a>.55)k*=.5;if(b>.62)k=mix(k,F==2?vec3(.09,.06,.035):vec3(.33,.22,.12),.8);if(c>.7)k=F==2?vec3(.018,.022,.016):vec3(.52,.42,.29);diffuseColor.rgb=k*(.85+.25*gr);}
else if(F==3){diffuseColor.rgb*=.75+.35*gr+.3*smoothstep(.45,.8,n1);}
else if(F==5){diffuseColor.rgb*=.55+.8*nn(vec3(vB.x*210.,vB.y*16.,vB.z*210.));}
else if(F==7){diffuseColor.rgb*=.5+1.6*step(.62,nn(vB*230.));}
else if(F==9||F==13){diffuseColor.rgb*=.85+.28*gr;}
else if(F==1){diffuseColor.rgb*=.88+.12*n1+.1*gr;}`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=.88;if(F==0)roughnessFactor=.52+.1*n2;else if(F==4)roughnessFactor=.32;else if(F==5)roughnessFactor=.48;else if(F==6)roughnessFactor=.25;else if(F==7)roughnessFactor=.25;else if(F==8)roughnessFactor=.08;else if(F==11)roughnessFactor=.3;else if(F==12)roughnessFactor=.36;`)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=(F==6)?1.:(F==7)?.65:0.;');
  };
  return m;
}

// Interpolación suave de tablas [y, a, b, c...]
function prof(T, y) {
  if (y <= T[0][0]) return T[0].slice(1); const n = T.length; if (y >= T[n - 1][0]) return T[n - 1].slice(1);
  let i = 0; while (T[i + 1][0] < y) i++; const a = T[Math.max(0, i - 1)], b = T[i], c = T[i + 1], d = T[Math.min(n - 1, i + 2)], t = (y - b[0]) / (c[0] - b[0]), r = [];
  for (let k = 1; k < b.length; k++) { const m1 = (c[k] - a[k]) / ((c[0] - a[0]) || 1) * (c[0] - b[0]), m2 = (d[k] - b[k]) / ((d[0] - b[0]) || 1) * (c[0] - b[0]), t2 = t * t, t3 = t2 * t; r.push((2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * c[k] + (t3 - t2) * m2); }
  return r;
}
const g2 = (x, y, a, b) => Math.exp(-(x * x) / (2 * a * a) - (y * y) / (2 * b * b));
const _c = new THREE.Color(); const RGB = {};
const rgb = c => RGB[c] || (RGB[c] = (_c.set(c), [_c.r, _c.g, _c.b]));
const mul = (c, k) => { const a = rgb(c); return [a[0] * k, a[1] * k, a[2] * k]; };
const mix3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

class Mk {
  constructor() { this.p = []; this.c = []; this.f = []; this.si = []; this.sw = []; this.i = []; this.hard = []; }
  v(x, y, z, c, f, w) { this.p.push(x, y, z); this.c.push(c[0], c[1], c[2]); this.f.push(f); for (let k = 0; k < 4; k++) { this.si.push(w[k] ? BI[w[k][0]] : 0); this.sw.push(w[k] ? w[k][1] : 0); } return this.p.length / 3 - 1; }
  // Superficie de filas x columnas; fn(j,i) añade vértice
  grid(nj, ni, fn, flip = false) { const o = this.p.length / 3, w = ni + 1; for (let j = 0; j <= nj; j++) for (let i = 0; i <= ni; i++) fn(j, i); for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) { const a = o + j * w + i, b = a + 1, c = a + w, d = c + 1; flip ? this.i.push(a, c, b, b, c, d) : this.i.push(a, b, c, b, d, c); } }
  tube(rings, seg, arc) { // anillos con y creciente; ángulo 0 = frente (+z)
    this.grid(rings.length - 1, seg, (j, i) => { const r = rings[j], [t0, t1] = arc ? arc(r) : [-Math.PI, Math.PI], t = lerp(t0, t1, i / seg), e = 2 / (r.p || 2), s = Math.sin(t), c = Math.cos(t); let x = (r.x || 0) + Math.sign(s) * Math.abs(s) ** e * r.rx, z = (r.z || 0) + Math.sign(c) * Math.abs(c) ** e * r.rz, y = r.y; if (r.d) [x, y, z] = r.d(x, y, z, t); this.v(x, y, z, typeof r.c === 'function' ? r.c(x, y, z, t) : r.c, r.f, typeof r.w === 'function' ? r.w(x, y, z) : r.w); });
  }
  ball(x, y, z, a, b, c, col, f, bone, n = 10, m = 7) { const w = typeof bone === 'string' ? [[bone, 1]] : bone; this.grid(m, n, (j, i) => { const p = j / m * Math.PI, t = i / n * 6.28319 - Math.PI, s = Math.sin(p); this.v(x + Math.sin(t) * s * a, y - Math.cos(p) * b, z + Math.cos(t) * s * c, typeof col === 'function' ? col(p, t) : col, f, w); }); }
  box(x, y, z, w, h, d, col, f, bone) { const o = this.p.length / 3, W = [[bone, 1]]; for (const [n, u, v] of [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]]) { const q = this.p.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.v(x + (n[0] + u[0] * a + v[0] * b) * w / 2, y + (n[1] + u[1] * a + v[1] * b) * h / 2, z + (n[2] + u[2] * a + v[2] * b) * d / 2, col, f, W); this.i.push(q, q + 1, q + 2, q, q + 2, q + 3); } this.hard.push([o, this.p.length / 3]); }
  done() {
    const g = new THREE.BufferGeometry(), n = this.p.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('fab', new THREE.Float32BufferAttribute(this.f, 1)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); g.setIndex(this.i); g.computeVertexNormals();
    const N = g.attributes.normal.array, m = new Map(), hard = new Uint8Array(n); for (const [a, b] of this.hard) hard.fill(1, a, b);
    for (let i = 0; i < n; i++) { if (hard[i]) continue; const k = Math.round(this.p[i * 3] * 5e3) * 1e8 + Math.round(this.p[i * 3 + 1] * 5e3) * 1e4 + Math.round(this.p[i * 3 + 2] * 5e3), l = m.get(k); if (l) l.push(i); else m.set(k, [i]); }
    for (const l of m.values()) if (l.length > 1) { let x = 0, y = 0, z = 0; for (const i of l) { x += N[i * 3]; y += N[i * 3 + 1]; z += N[i * 3 + 2]; } const q = Math.hypot(x, y, z); if (q > .3) for (const i of l) { N[i * 3] = x / q; N[i * 3 + 1] = y / q; N[i * 3 + 2] = z / q; } }
    return g;
  }
}

const HC = [0, 1.623, .012];
function sculpt(d, L) {
  const f = L.face, t = clamp(-d.y), u = Math.max(d.z, 0); let x = d.x * (.0725 + f.wide * .006), y = d.y * .115, z = d.z * .094;
  x *= 1 - t * t * (.33 - f.jaw * .2); if (d.y > 0) x *= 1 + d.y * .06; if (d.z < 0) z *= 1 - t * .42; z *= 1 - .1 * u * u * (1 - Math.abs(d.y)); const s = Math.sign(x) || 1, ax = Math.abs(x);
  if (d.z > -.1) {
    z += g2(x, y + .1, .026, .018) * (.012 + f.chin * .007); const ck = g2(ax - .046, y + .008, .016, .015); z += ck * (.004 + f.cheek * .005); x += s * ck * .002; z -= g2(ax - .031, y - .011, .0145, .0105) * .0115; z += g2(ax - .02, y - .031, .03, .008) * (.002 + f.brow * .005);
    const k = clamp((.022 - y) / .05), w = .0058 + k * (.0035 + f.noseW * .0045); if (y < .03) z += Math.exp(-(x * x) / (2 * w * w)) * (.004 + k ** 1.3 * (.015 + f.noseL * .009)) * smooth((y + .0415) / .010) * smooth((.034 - y) / .018); z += g2(ax - .0105 - f.noseW * .002, y + .031, .0052, .006) * .008;
    z += g2(x, y + .057, .026, .015) * .006; if (f.fat) { const q = g2(ax - .045, y + .05, .025, .035) * f.fat; x += s * q * .013; z += q * .006; } if (f.old) z -= g2(ax - .03 - Math.max(0, -.04 - y) * .4, y + .05, .004, .02) * f.old * .0035;
  }
  return [x, y, z];
}
const _d = new THREE.Vector3();
function surf(x, y, L) { let a = x / .07, b = y / .115, p; for (let i = 0; i < 9; i++) { a = clamp(a, -.92, .92); b = clamp(b, -.95, .95); const q = Math.max(.02, 1 - a * a - b * b), l = Math.sqrt(a * a + b * b + q); _d.set(a / l, b / l, Math.sqrt(q) / l); p = sculpt(_d, L); a += (x - p[0]) / .075; b += (y - p[1]) / .118; } return p[2]; }

const TOR = f => [[.795, .055, .045, -.005], [.84, f ? .15 : .135, .098, -.008], [.9, f ? .176 : .16, .115, -.008], [.96, f ? .164 : .155, .11, -.004], [1.02, f ? .137 : .145, .098, 0], [1.08, f ? .122 : .14, .09, .002], [1.15, f ? .128 : .147, .096, .003], [1.22, f ? .142 : .16, .105, .002], [1.29, f ? .15 : .172, .108, 0], [1.36, f ? .15 : .172, .098, -.005], [1.405, f ? .144 : .162, .084, -.008], [1.435, f ? .112 : .13, .068, -.012], [1.462, f ? .07 : .086, f ? .056 : .066, -.012], [1.485, f ? .05 : .063, f ? .05 : .06, -.007], [1.52, f ? .046 : .057, f ? .048 : .058, 0], [1.6, f ? .045 : .055, .055, .004]];
const ARM = [[.87, .025, .021], [.92, .026, .025], [.98, .033, .034], [1.05, .038, .04], [1.1, .037, .039], [1.14, .037, .038], [1.2, .041, .043], [1.28, .045, .05], [1.34, .049, .057], [1.385, .048, .056], [1.42, .037, .044], [1.437, .006, .01]];
const LEG = [[.06, .031, .035, -.008], [.1, .03, .033, -.01], [.18, .036, .04, -.012], [.26, .047, .052, -.016], [.33, .053, .06, -.018], [.4, .05, .056, -.012], [.46, .05, .054, 0], [.52, .053, .057, .002], [.6, .062, .066, .002], [.7, .073, .078, 0], [.8, .083, .09, -.002], [.88, .086, .098, -.004], [.95, .06, .07, 0]];

export function buildGeo(L, lod = 0) {
  const m = new Mk(), O = L.outfit, F = L.sex === 'f', S = lod ? 9 : 20, sk = rgb(L.skin), b = L.build, mus = L.muscle || 0, T = TOR(F);
  const skinT = (x, y, z) => sk; const wT = (x, y, z) => { if (y < .87) { const k = smooth((.87 - y) / .07) * .5, r = smooth((x + .06) / .12); return [['hips', 1 - k], ['thighL', k * r], ['thighR', k * (1 - r)]]; } if (y < .98) return [['hips', 1]]; if (y < 1.12) { const t = smooth((y - .98) / .14); return [['hips', 1 - t], ['spine', t]]; } if (y < 1.28) { const t = smooth((y - 1.12) / .16); return [['spine', 1 - t], ['chest', t]]; } if (y < 1.45) return [['chest', 1]]; if (y < 1.53) { const t = smooth((y - 1.45) / .06); return [['chest', 1 - t], ['neck', t]]; } const t = smooth((y - 1.53) / .05); return [['neck', 1 - t], ['head', t]]; };
  const def = off => (x, y, z, t) => { // volúmenes: busto, glúteos, vientre
    const ax = Math.abs(x), s = Math.sign(x) || 1; if (z > 0) { if (L.bust) { const k = g2(ax - .068, y - 1.265, .046, .05) * L.bust; z += k * .075; x += s * k * .006; } z += g2(x, y - 1.04, .1, .085) * L.belly * .13; if (!F) z += g2(ax - .07, y - 1.3, .05, .045) * (.008 + mus * .016); } else { z -= g2(ax - .075, y - .885, .055, .06) * (.02 + L.glute * .055); } x *= 1 + g2(0, y - 1.05, 1, .1) * L.belly * .3; return [x, y, z]; };
  const tor = (y, off) => { const [rx, rz, cz] = prof(T, y), n = smooth((1.44 - y) / .06), w = 1 + (b - .4) * .42 * n, sh = smooth((y - 1.18) / .16) * (mus * .012) * n, hp = g2(0, y - .9, 1, .07) * L.hips * .035; return { y, rx: rx * w + off + sh + hp, rz: rz * (1 + (b - .4) * .5 * n) + off, z: cz, p: 2.25 }; };
  // capas del torso
  const top = O.top, bot = O.bottom, dress = bot.type === 'dress', swim = bot.type === 'swim';
  const waistY = bot.high ? 1.06 : 1.0, neckY = top ? (top.neck || 1.452) : 0, hemY = top ? (top.hem || (O.tuck ? waistY : .93)) : 9, cl = o => [rgb(o.col), FAB[o.fab || 'cotton']];
  const lay = y => { if (top && y > hemY && y < neckY) return [...cl(top), .007]; if (y < waistY) return (bot.type === 'skirt' || swim) && !bot.col ? [sk, 0, 0] : [...cl(bot), .005]; return [sk, 0, 0]; };
  const ys = new Set([.795, .82, .85, .88, .91, .94, .97, 1.03, 1.07, 1.11, 1.15, 1.19, 1.22, 1.25, 1.28, 1.31, 1.34, 1.37, 1.4, 1.42, 1.44, 1.455, 1.47, 1.5, 1.54, 1.59]); if (lod) for (const y of [.82, .88, .94, 1.03, 1.11, 1.19, 1.25, 1.31, 1.37, 1.42, 1.455, 1.5]) ys.delete(y);
  const cut = (set, cuts) => { const l = [...set].filter(y => cuts.every(c => Math.abs(c - y) > .006)); for (const c of cuts) l.push(c - 1e-4, c + 1e-4); return l.sort((a, b) => a - b); };
  m.tube(cut(ys, [waistY, ...(top ? [hemY, neckY] : [])].filter(y => y < 1.59)).map(y => { const [c, f, o] = lay(y); let C = c; if (f === 0 && c === sk) C = skinT; else if (top && y > hemY && y < neckY && top.v) C = (X, Y, Z) => Z > 0 && Math.abs(X) < (Y - (neckY - top.v)) * .55 && Y > neckY - top.v ? (O.jacket ? c : sk) : c; return { ...tor(y, o), c: C, f, w: wT, d: def(o) }; }), S);
  // brazos y piernas
  const slv = top ? (O.jacket ? .885 : { long: .885, short: 1.24, none: 9, cap: 1.33 }[top.sleeve || 'short']) : 9, sc = O.jacket && O.jacket.sleeve !== false ? O.jacket : top;
  for (const s of [1, -1]) {
    const q = s > 0 ? 'L' : 'R', wA = (x, y) => { if (y > 1.33) { const t = smooth((y - 1.33) / .13) * .55; return [['arm' + q, 1 - t], ['chest', t]]; } if (y > 1.19) return [['arm' + q, 1]]; if (y > 1.09) { const t = smooth((y - 1.09) / .1); return [['fore' + q, 1 - t], ['arm' + q, t]]; } if (y > .91) return [['fore' + q, 1]]; const t = smooth((y - .87) / .04); return [['hand' + q, 1 - t], ['fore' + q, t]]; };
    const ax = y => (.172 - smooth((y - 1.36) / .08) * .012 + (1.405 - y) * .043 + (b - .4) * .035 + mus * .008 - (F ? .016 : 0)) * s, k = (F ? .84 : 1) * (1 + (b - .4) * .55), as = [.87, .89, .92, .96, 1, 1.05, 1.09, 1.115, 1.14, 1.165, 1.2, 1.25, 1.3, 1.35, 1.375, 1.4, 1.415, 1.428, 1.437]; const al = lod ? as.filter((_, i) => i % 2 === 0) : as;
    m.tube(cut(al, slv < 2 ? [slv] : []).map(y => { const [rx, rz] = prof(ARM, y), on = y > slv, mk = 1 + mus * .3 * g2(0, y - 1.3, 1, .1), o = on ? (O.jacket ? .013 : .007) : 0; return { y, x: ax(y), z: -.005, rx: rx * k * mk + o, rz: rz * k * mk + o, c: on ? rgb(sc.col) : sk, f: on ? FAB[sc.fab || 'cotton'] : 0, w: wA }; }), lod ? 7 : 12);
    // manos
    const hc = O.gloves ? rgb(O.gloves) : sk, hf = O.gloves ? 4 : 0, hx = ax(.87), H = 'hand' + q, fn = 'fing' + q;
    m.tube([[.795, .011, .036], [.815, .013, .04], [.845, .0145, .038], [.87, .017, .027], [.885, .02, .022]].map(([y, rx, rz]) => ({ y, x: hx + s * .002, z: .004, rx, rz, p: 2.6, c: hc, f: hf, w: [[H, 1]] })), lod ? 6 : 10);
    if (lod) m.tube([[.71, .006, .025], [.75, .01, .034], [.8, .011, .036]].map(([y, rx, rz]) => ({ y, x: hx, z: .004, rx, rz, c: hc, f: hf, w: [[fn, 1]] })), 6);
    else for (let i = 0; i < 4; i++) { const z = .031 - i * .0185, l = [.07, .082, .077, .058][i]; m.tube([0, .02, .5, 1].map((t, j) => ({ y: .803 - l * (1 - t), x: hx - s * .004 * (1 - t), z, rx: [.002, .0068, .0078, .0085][j], rz: [.002, .007, .008, .0088][j], c: L.nails && t < .3 ? rgb(L.nails) : hc, f: L.nails && t < .3 ? 11 : hf, w: t > .8 ? [[H, .6], [fn, .4]] : [[fn, 1]] })), 6); }
    m.tube([0, .15, .6, 1].map((t, j) => ({ y: .785 + t * .075, x: hx - s * .008, z: .054 - t * .022, rx: [.002, .008, .0095, .011][j], rz: [.002, .009, .011, .013][j], c: hc, f: hf, w: [[H, 1]] })), 6);
    if (O.watch && s > 0) m.tube([.885, .905].map(y => ({ y, x: hx, z: 0, rx: .031, rz: .031, c: rgb(O.watch), f: 6, w: [['fore' + q, 1]] })), 10);
    // piernas
    const lx = y => (.09 + (.9 - y) * .006 + (b - .4) * .03) * s, lk = 1 + (b - .4) * .5, sh = O.shoes, bootY = { boots: .27, high: .43, ankle: .15 }[sh.type] || 0, P = bot.type, end = { pants: .05, leggings: .1, shorts: .56, swim: F ? 9 : .62, skirt: 9, dress: 9 }[P] ?? .05;
    const ws = [.06, .08, .11, .16, .21, .26, .31, .36, .41, .44, .47, .5, .54, .6, .67, .74, .81, .87, .92, .95], wl = lod ? ws.filter((_, i) => i % 2 === 0 || i > 18) : ws, wW = (x, y) => { if (y > .8) { const t = smooth((y - .8) / .15) * .7; return [['thigh' + q, 1 - t], ['hips', t]]; } if (y > .54) return [['thigh' + q, 1]]; if (y > .42) { const t = smooth((y - .42) / .12); return [['shin' + q, 1 - t], ['thigh' + q, t]]; } if (y > .12) return [['shin' + q, 1]]; const t = smooth((y - .06) / .06); return [['foot' + q, 1 - t], ['shin' + q, t]]; };
    m.tube(cut(wl, [bootY, end > .07 && end < 1 ? end : 0].filter(Boolean)).map(y => { let [rx, rz, cz] = prof(LEG, y); rx *= lk * (F && y > .55 ? 1.06 + L.hips * .06 : 1); rz *= lk; let c = sk, f = 0; if (y < bootY) { rx += .013; rz += .013; c = rgb(sh.col); f = 4; } else if (y > end) { const lo = bot.fit === 'loose' ? .022 : bot.fit === 'slim' || P === 'leggings' ? .004 : .012, d = P === 'leggings' ? 1 : smooth((.75 - y) / .5) * (bootY ? .4 : 1) + .35; rx += lo * d; rz += lo * d * 1.15; c = rgb(bot.col); f = FAB[bot.fab || 'cotton']; if (P === 'shorts' || P === 'swim') { rx += .008; rz += .008; } } else if (bot.stock) { c = rgb(bot.stock); f = 1; } return { y, x: lx(y), z: cz, rx, rz, c, f, w: wW }; }), lod ? 8 : 14);
    // pies y calzado
    const heel = sh.type === 'heels' || sh.type === 'high', bare = sh.type === 'bare', fc = bare ? sk : rgb(sh.col), up = heel ? .065 : 0, fr = [[-.066, .016, .03], [-.056, .03, .07], [-.02, .036, .085], [.03, .037, .075], [.08, .043, .052], [.12, .044, .043], [.155, .036, .036], [.176, .014, .022]]; const cu = heel ? .78 : 1;
    m.grid(fr.length - 1, 10, (j, i) => { let [z, rx, h] = fr[j]; const t = i / 10 * 6.2832; let x = Math.cos(t) * rx * cu * (bare ? .88 : 1), y = Math.max(0, .018 + Math.sin(t) * (Math.sin(t) > 0 ? h - .018 : .03)); const sole = y < .02 && !bare; if (heel) y += .065 * smooth((.09 - z) / .13) - .065; m.v(lx(.06) + x, y, z, sole ? rgb(sh.sole || '#1a1a1a') : fc, bare ? 0 : 4, [['foot' + q, 1]]); });
    if (heel) m.tube([[-.065, .006], [-.02, .008], [.02, .02]].map(([y, r]) => ({ y, x: lx(.06), z: -.05, rx: r, rz: r, c: fc, f: 4, w: [['foot' + q, 1]] })), 7);
  }
  // falda o vestido
  if (bot.type === 'skirt' || dress) { const h = bot.len || .55, fl = bot.flare ?? .25, N = lod ? 4 : 9, [c, f] = cl(bot), wS = (x, y, z) => { const t = smooth((.93 - y) / .16), r = smooth((x + .09) / .18), k = smooth((.5 - y) / .2) * .5; const a = t * .86; return [['hips', 1 - a], ['thighL', a * r], ['thighR', a * (1 - r)]]; }; m.tube(Array.from({ length: N + 1 }, (_, i) => { const y = lerp(h, 1.01, i / N), t = clamp((.92 - y) / .4), r = tor(Math.max(y, .9), .014); return { ...r, y, rx: r.rx + t * fl * .22 + .006, rz: r.rz + t * fl * .2 + .012 + L.glute * .014 * (y < .95 ? 1 : 0), c, f, w: wS, d: (x, Y, z, a) => { const [X, , Z] = def(0)(x, Math.max(Y, .885), z); const pl = Math.sin(a * 11) * .012 * t * fl * 3; return [X + Math.sin(a) * pl, Y, Z + Math.cos(a) * pl]; } }; }), lod ? 12 : 32); }
  // chaqueta con apertura, solapas y botones
  if (O.jacket) { const J = O.jacket, [c, f] = cl(J), h = J.len || .8, c2 = J.lapel ? rgb(J.lapel) : c.map(v => v * 1.25), l = []; for (let y = h; y < 1.45; y += lod ? .08 : .035) l.push(y); l.push(1.45); const gap = y => J.closed ? .012 : y > 1.12 ? .03 + smooth((y - 1.12) / .32) * .62 : .03 + smooth((1.1 - y) / .3) * (J.open ? .6 : .16); m.tube(l.map(y => { const r = tor(Math.max(y, .88), .02 + (J.puff || 0)); return { ...r, y, rx: r.rx + (y < .95 ? .012 : 0), rz: r.rz + (y < .95 ? .012 : 0), c: J.closed ? c : (x, Y, z, t) => Math.abs(t) < gap(Y) + .2 && Y > 1.1 ? c2 : c, f, w: (x, Y, z) => Y < .9 ? [['hips', .7], ['thighL', x > 0 ? .3 : 0], ['thighR', x > 0 ? 0 : .3]] : wT(x, Y, z), d: def(0) }; }), lod ? 12 : 30, r => { const g = gap(r.y); return [g - 6.28319, -g].map(v => v + 6.28319 * 0).map((v, i) => i ? -g : g - 6.28319); }); const fz = y => { const r = tor(y, .022); return r.rz + r.z + g2(0, y - 1.04, 1, .085) * L.belly * .13; }; if (J.buttons) for (let i = 0; i < 4; i++) m.ball(J.closed ? .035 : .02, 1 + i * .08, fz(1 + i * .08) + .002, .008, .008, .005, rgb(J.buttons), 6, 'spine', 6, 4); }
  const front = (y, x = 0) => { const r = tor(y, O.jacket ? .024 : .009), k = Math.sqrt(Math.max(0, 1 - (x / r.rx) ** 2)); let z = r.z + r.rz * k; return def(0)(x, y, z)[2]; };
  if (O.tie && !O.jacket?.closed) for (let i = 0; i < 6; i++) { const y = 1.1 + i * .057; m.box(0, y, front(y) - (O.jacket ? .008 : -.004), .022 + (5 - i) * .005, .06, .008, rgb(O.tie), FAB.satin, y > 1.2 ? 'chest' : 'spine'); }
  if (O.belt) m.tube([waistY - .02, waistY + .022].map(y => ({ ...tor(y, O.jacket ? .034 : .017), c: rgb(O.belt), f: 4, w: wT, d: def(0) })), S), m.box(0, waistY, front(waistY) + (O.jacket ? .014 : .01), .045, .035, .012, rgb('#d8b45a'), 6, 'hips');
  if (O.vest) { m.tube([1.06, 1.1, 1.16, 1.22, 1.28, 1.34, 1.395, 1.4].map((y, i) => ({ ...tor(y, i === 7 ? .012 : .034), c: rgb(O.vest), f: 1, w: wT, d: def(0) })), S); for (let i = -1; i <= 1; i++) { m.box(i * .075, 1.12, front(1.12, i * .075) + .042, .062, .09, .035, mul(O.vest, .8), 1, 'spine'); m.box(i * .075, 1.158, front(1.12, i * .075) + .044, .064, .02, .038, mul(O.vest, 1.2), 1, 'spine'); } m.box(.08, 1.31, front(1.31, .08) + .035, .04, .09, .03, rgb('#1c1f1c'), 4, 'chest'); m.box(-.07, 1.32, front(1.32, -.07) + .034, .08, .03, .008, mul(O.vest, .5), 1, 'chest'); }
  if (O.apron) m.tube([.5, .7, .9, 1.02, 1.2, 1.33].map(y => { const r = tor(Math.max(y, .9), .03); return { ...r, y, c: rgb(O.apron), f: 1, w: (x, Y, z) => Y < .85 ? [['hips', .4], ['thighL', x > 0 ? .6 : .0], ['thighR', x > 0 ? 0 : .6]] : wT(x, Y, z), d: def(0) }; }), 12, () => [-1.05, 1.05]);
  if (O.epaul) for (const s of [1, -1]) { m.box(s * .15, 1.432, -.01, .1, .014, .055, rgb(O.epaul), 6, 'chest'); for (let i = 0; i < 6; i++) m.box(s * .2, 1.41, -.036 + i * .0105, .01, .04, .007, rgb(O.epaul), 6, 'chest'); }
  for (let i = 0; i < (O.medals || 0); i++) { const c = i % 4, r = i >> 2, x = .045 + c * .026, y = 1.335 - r * .042; m.box(x, y, front(y, x) + .008, .021, .013, .005, rgb(['#b3192b', '#2a5a8a', '#d8b040', '#2f6a3a', '#7a3a8a'][i % 5]), 1, 'chest'); m.ball(x, y - .02, front(y, x) + .009, .009, .009, .004, rgb('#e0b84a'), 6, 'chest', 6, 4); }
  if (O.badge) m.box(-.07, 1.3, front(1.3, -.07) + .006, .05, .032, .004, rgb('#f0ede4'), 1, 'chest');
  if (O.sash) m.grid(16, 3, (j, i) => { const t = j / 16, y = lerp(1.405, 1.02, t) + (i / 3 - .5) * .05, x = lerp(-.115, .125, t) + (i / 3 - .5) * .035; m.v(x, y, front(Math.min(y, 1.4), x) + .007, rgb(O.sash), FAB.satin, wT(x, y, .1)); }, true);
  if (O.chain) for (let i = 0; i < 15; i++) { const t = (i / 14 - .5) * 2.3, x = Math.sin(t) * .068, y = 1.452 - Math.cos(t) * (O.chain.len || .07); m.ball(x, y, front(Math.min(y, 1.44), x) * (y > 1.42 ? .92 : 1) + .006, .0065, .0065, .0055, rgb(O.chain.col), 6, 'chest', 5, 4); }
  if (O.pack) { m.box(0, 1.25, -.185, .27, .36, .14, rgb(O.pack), 1, 'chest'); m.box(0, 1.17, -.27, .2, .16, .05, mul(O.pack, .8), 1, 'chest'); for (const s of [1, -1]) for (let i = 0; i < 4; i++) m.box(s * .095, 1.16 + i * .075, front(1.16 + i * .075, .095) + .008, .035, .08, .012, mul(O.pack, .75), 1, 'chest'); }
  if (O.bag) { m.box(.225, .66, 0, .07, .16, .22, rgb(O.bag), 4, 'handL'); for (let i = 0; i < 7; i++) { const t = i / 6 * Math.PI; m.ball(.215, .74 + Math.sin(t) * .06, Math.cos(t) * .06, .006, .009, .009, rgb('#d8b45a'), 6, 'handL', 5, 4); } }
  if (O.holster) m.box(-.2 - b * .03, .86, 0, .05, .16, .08, rgb('#2a2018'), 4, 'hips');

  // ---- cabeza ----
  const U = lod ? 20 : 44, Vn = lod ? 14 : 32, dir = (j, i) => { const s = i / U * 2 - 1, t = Math.PI * (.45 * s + .55 * s * s * s), q = j / Vn * 2 - 1, a = Math.PI / 2 * (.52 * q + .48 * q * q * q), c = Math.cos(a); return _d.set(Math.sin(t) * c, Math.sin(a), Math.cos(t) * c); };
  const lipY = -.0565, mw = .021 + L.lips.size * .004, mk = L.makeup || 0, shade = rgb(L.beardCol || L.hair.col);
  m.grid(Vn, U, (j, i) => { const d = dir(j, i), p = sculpt(d, L); let c = sk; if (d.z > 0) { const bl = g2(Math.abs(p[0]) - .043, p[1] + .022, .014, .012) * (.18 + mk * .35); c = mix3(c, [c[0] * 1.1, c[1] * .62, c[2] * .6], bl); if (L.stubble) c = mix3(c, shade, L.stubble * .4 * smooth((-.03 - p[1]) / .02) * smooth((p[1] + .13) / .02)); c = mix3(c, c.map(v => v * .72), g2(Math.abs(p[0]) - .03, p[1] - .002, .014, .006) * (.35 + L.face.old * .5)); if (L.face.old) c = mix3(c, c.map(v => v * .78), g2(Math.abs(p[0]) - .031, p[1] + .05, .004, .022) * L.face.old * .7); } const w = p[1] < lipY + .002 && d.z > .1 ? smooth((lipY + .002 - p[1]) / .012) * smooth((d.z - .1) / .5) : 0; m.v(p[0], HC[1] + p[1], HC[2] + p[2], c, 0, [['head', 1 - w], ['jaw', w]]); });
  for (const s of [1, -1]) { m.ball(s * (.0735 + L.face.wide * .006), HC[1] - .006, HC[2] - .008, .009, .029, .017, mix3(sk, [sk[0], sk[1] * .75, sk[2] * .72], .3), 0, 'head', lod ? 6 : 10, lod ? 4 : 7); if (O.earr) m.ball(s * (.079 + L.face.wide * .006), HC[1] - .046, HC[2] - .004, .006, O.earr.len || .012, .006, rgb(O.earr.col), 6, 'head', 6, 4); }
  const ex = .0305, ey = .01, ez = HC[2] + surf(ex, ey, L) - .0065, iris = rgb(L.eyes), Er = .0128;
  for (const s of [1, -1]) {
    const X = s * ex, Y = HC[1] + ey; if (lod) { m.ball(X, Y, ez, Er, .008, Er, (p, t) => Math.abs(t) < .5 && Math.abs(p - 1.57) < .7 ? mul(L.eyes, .5) : [.75, .74, .72], 8, 'head', 10, 6); } else m.grid(9, 14, (j, i) => { const a = [0, .1, .23, .24, .4, .55, .56, .8, 1.2, 1.7][j], t = -i / 14 * 6.2832; m.v(X + Math.sin(a) * Math.cos(t) * Er, Y + Math.sin(a) * Math.sin(t) * Er, ez + Math.cos(a) * Er, j < 3 ? [.004, .004, .005] : j < 6 ? (j === 5 ? iris.map(v => v * .35) : iris) : [.8, .79, .77], 8, [['head', 1]]); });
    if (!lod) { const lid = mk > .4 ? rgb(L.shadow || '#6a4a5a') : sk.map(v => v * .86), R2 = Er + .0014, n = 6; m.grid(n, 12, (j, i) => { const a = (i / 12 - .5) * 2.3, q = lerp(.3, 1.6, j / n) + (1 - Math.cos(a)) * .1; m.v(X + Math.sin(a) * R2 * 1.13, Y + Math.sin(q) * Math.cos(a * .85) * R2, ez + Math.cos(q) * Math.cos(a) * R2, j === 0 ? [.01, .008, .008] : j < 4 ? lid : sk, 0, [['lids', 1]]); }); m.grid(4, 12, (j, i) => { const a = (i / 12 - .5) * 2.3, q = -lerp(.42, 1.5, j / 4) - (1 - Math.cos(a)) * -.1; m.v(X + Math.sin(a) * R2 * 1.13, Y + Math.sin(q) * Math.cos(a * .85) * R2, ez + Math.cos(q) * Math.cos(a) * R2, j === 0 ? sk.map(v => v * .6) : sk.map(v => v * .92), 0, [['head', 1]]); }, true); }
    const bw = .0024 + L.brow * .0022, bc = rgb(L.browCol || L.hair.col).map(v => v * .8); m.grid(lod ? 1 : 3, lod ? 4 : 8, (j, i) => { const t = i / (lod ? 4 : 8), x = s * lerp(.0125, .049, t), y = .0295 + Math.sin(t * 2.4) * .0055 - t * .002 + (j / (lod ? 1 : 3) - .5) * bw * 2 * (1 - t * .55); m.v(x, HC[1] + y, HC[2] + surf(x, y, L) + (j === 0 || j === 3 ? .0004 : .0022), bc, 5, [['brow' + (s > 0 ? 'L' : 'R'), 1]]); }, s < 0);
  }
  // boca: labio superior, inferior, interior y dientes
  const lc = mk > .3 || L.lips.col ? rgb(L.lips.col || '#a83248') : [sk[0] * .82, sk[1] * .52, sk[2] * .5], lf = mk > .3 ? 11 : 0, NI = lod ? 6 : 12, th = .0042 + L.lips.size * .0042;
  for (const up of [1, 0]) m.grid(4, NI, (j, i) => { const u = i / NI * 2 - 1, x = u * mw, e = Math.sqrt(Math.max(0, 1 - u * u)), t = j / 4, cup = up ? (1 - .22 * Math.exp(-(u * u) / .02)) : 1.12, y0 = lipY + (1 - u * u) * -.0008 + Math.abs(u) ** 3 * .001, y = up ? y0 + t * th * e * cup : y0 - (1 - t) * th * e * cup, z = surf(x, y, L) + Math.sin(t * Math.PI) * (.0025 + L.lips.size * .002) * e + .0008; const inn = up ? j === 0 : j === 4; m.v(x, HC[1] + y, HC[2] + z, inn ? lc.map(v => v * .5) : lc, lf, [[up ? 'head' : 'jaw', 1]]); });
  if (!lod) { m.grid(1, NI, (j, i) => { const u = i / NI * 2 - 1, x = u * mw * .93; m.v(x, HC[1] + lipY + (j ? .0012 : -.0012) * (1 - u * u), HC[2] + surf(x, lipY, L) + .0009, [.03, .008, .008], 0, [[j ? 'head' : 'jaw', 1]]); }); m.grid(1, 8, (j, i) => { const u = i / 4 - 1, x = u * mw * .68; m.v(x, HC[1] + lipY + (j ? .001 : -.0036), HC[2] + surf(x, lipY, L) + (j ? .0012 : .0011), [.82, .8, .74], 8, [['head', 1]]); }); }
  hair(m, L, dir, U, Vn, lod); hats(m, L, dir, U, Vn, lod);
  if (O.glasses) { const c = rgb(O.glasses.col || '#14161a'), gz = ez + .017; for (const s of [1, -1]) { O.glasses.sun ? m.ball(s * .032, HC[1] + ey - .001, gz - .002, .0205, .0155, .004, [.01, .012, .015], 8, 'head', 12, 6) : (() => { for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283; m.ball(s * .032 + Math.cos(t) * .018, HC[1] + ey - .001 + Math.sin(t) * .014, gz, .0026, .0026, .002, c, 4, 'head', 5, 3); } })(); m.box(s * .076, HC[1] + ey + .003, gz - .045, .003, .005, .09, c, 4, 'head'); } m.box(0, HC[1] + ey + .003, gz + .001, .022, .004, .004, c, 4, 'head'); }
  return m.done();
}
function hairLine(t) { return prof([[0, .56], [.75, .52], [1.02, .3], [1.25, .04], [1.62, .02], [2.1, -.42], [3.15, -.6]], Math.abs(t))[0]; }
function hair(m, L, dir, U, Vn, lod) {
  const S = L.hair.style, O = L.outfit, hat = O.hat, gr = L.hair.grey || 0, c = mix3(rgb(L.hair.col), [.42, .42, .42], gr * .6);
  const vol = { buzz: .003, crop: .009, short: .015, side: .017, slick: .011, quiff: .015, curly: .03, afro: .062, bob: .017, long: .015, pony: .008, bun: .009, wavy: .018, mohawk: .002, braid: .008 }[S];
  if (S !== 'bald' && vol) m.grid(Vn, U, (j, i) => { const d = dir(j, i).clone(), p = sculpt(d, L), t = Math.atan2(d.x, d.z), k = smooth((d.y - hairLine(t) + (S === 'slick' ? .05 : 0)) / .11); let v = vol; if (S === 'quiff') v += .026 * smooth(d.y) * smooth(d.z * 1.4); if (S === 'side') v += .009 * smooth(d.x * 2 + .4) * smooth(d.y); if (S === 'mohawk') v += .07 * Math.exp(-(d.x * d.x) / .012) * smooth(d.y * 2 + .3); if (S === 'curly' || S === 'afro' || S === 'wavy') v *= .75 + .55 * vnoise(d.x * 7 + 9, d.y * 7 + d.z * 6 + 5); else v *= .85 + .3 * vnoise(d.x * 16 + 9, d.z * 4 + 5); if (hat && d.y > .1) v = Math.min(v, .004); const o = k > .02 ? .0025 + v * k : -.012, sd = clamp(1 - (1 - k) * .5); const g = gr ? mix3(c, [.5, .5, .5], gr * (.4 + .6 * vnoise(d.x * 20 + 5, d.z * 20 + 5))) : c; m.v(p[0] + d.x * o, HC[1] + p[1] + d.y * o * (S === 'afro' ? 1 : 1), HC[2] + p[2] + d.z * o, g.map(q => q * sd), 5, [['head', 1]]); });
  const n = lod ? 10 : 22; const curtain = (y1, a0, r0, wv) => { const N = lod ? 4 : 10; m.tube(Array.from({ length: N + 1 }, (_, j) => { const t = j / N, y = lerp(y1, HC[1] + .045, t), w = smooth((1.59 - y) / .15); return { y, z: HC[2] - .012 - w * .012, rx: .083 + r0 * Math.sin(t * 2.6) + w * .012, rz: .1 + r0 * .8 * Math.sin(t * 2.6), c: j ? c : c.map(v => v * .8), f: 5, d: (x, Y, z, a) => { const q = 1 + Math.sin(a * 9 + Y * (wv ? 38 : 4)) * (wv ? .045 : .018); return [x * q, Y, HC[2] + (z - HC[2]) * q]; }, w: [['head', 1 - w * .75], ['hair', w * .75]] }; }), n, () => [a0, 6.28319 - a0]); };
  if (S === 'long') curtain(1.33, 1.12, .012); if (S === 'wavy') curtain(1.36, 1.05, .02, true); if (S === 'bob') curtain(1.515, 1.0, .016);
  if (S === 'bun') m.ball(0, HC[1] + .075, HC[2] - .105, .042, .04, .038, c, 5, 'head', 12, 8);
  if (S === 'pony' || S === 'braid') { m.ball(0, HC[1] + .055, HC[2] - .105, .022, .022, .022, rgb('#1a1a1a'), 1, 'head', 8, 5); const N = 9; m.tube(Array.from({ length: N + 1 }, (_, j) => { const t = 1 - j / N, r = S === 'braid' ? .017 + Math.abs(Math.sin(t * 16)) * .006 : .012 + Math.sin(t * 2.7) * .02; return { y: HC[1] + .06 - t * .3, z: HC[2] - .118 - Math.sin(Math.min(1, t * 1.7) * 1.57) * .035, rx: r, rz: r, c, f: 5, w: [['head', clamp(1 - t * 3)], ['hair', clamp(t * 3)]] }; }), 9); }
  if (L.beard) { const B = L.beard, bc = rgb(L.beardCol || L.hair.col); m.grid(Vn, U, (j, i) => { const d = dir(j, i).clone(), p = sculpt(d, L), ax = Math.abs(p[0]); let k = d.z > -.15 ? (B === 'mustache' || B === 'goatee' ? 0 : smooth((-.028 - Math.max(0, .055 - ax) * .32 - p[1]) / .012)) : 0; if (B === 'goatee') k = smooth((.028 - ax) / .006) * smooth((-.066 - p[1]) / .006); const mu = B !== 'chin' ? g2(ax - .012, p[1] + .0455, .012, .0042) * 1.6 : 0; k = Math.max(clamp(mu), k * (1 - g2(ax, p[1] + .0575, .021, .0075))); const o = k > .15 ? .001 + k * (B === 'full' ? .014 : .005) : -.008, jw = p[1] < -.058 ? smooth((-.058 - p[1]) / .012) * smooth(d.z * 2) : 0; m.v(p[0] + d.x * o, HC[1] + p[1] + d.y * o, HC[2] + p[2] + d.z * o, bc, 5, [['head', 1 - jw], ['jaw', jw]]); }); }
}
function hats(m, L, dir, U, Vn, lod) {
  const h = L.outfit.hat; if (!h) return; const c = rgb(h.col), n = lod ? 12 : 24, H = [['head', 1]], y0 = HC[1] + .047, z0 = HC[2] - .004;
  const ring = l => m.tube(l.map(([y, rx, rz, cc, f, dz]) => ({ y: y0 + y, z: z0 + (dz || 0), rx, rz, c: cc ? rgb(cc) : c, f: FAB[f || h.fab || 'cotton'], w: H })), n);
  const visor = (y, len, w, col, tilt = .35, f = 4) => m.grid(2, 12, (j, i) => { const t = (i / 12 - .5) * 2.1, r = j / 2; m.v(Math.sin(t) * (w + r * .004), y0 + y - r * len * tilt - (1 - Math.cos(t)) * .008, z0 + Math.cos(t) * .098 + r * len * Math.cos(t * .75), rgb(col), f, H); });
  if (h.type === 'officer') { ring([[0, .083, .104, h.band || '#7a1220'], [.034, .085, .106, h.band || '#7a1220'], [.0342, .086, .107], [.06, .115, .137, 0, 0, .004], [.075, .127, .15, 0, 0, .006], [.084, .118, .14, 0, 0, .004], [.092, .06, .07, 0, 0, 0], [.093, .001, .001]]); visor(.004, .05, .083, '#0c0d0e'); m.ball(0, y0 + .045, z0 + .122, .017, .017, .008, rgb('#e0b84a'), 6, 'head', 10, 6); for (let i = 0; i < 9; i++) { const t = (i / 8 - .5) * 1.9; m.ball(Math.sin(t) * .087, y0 + .008, z0 + Math.cos(t) * .109, .008, .004, .005, rgb('#e0b84a'), 6, 'head', 5, 3); } }
  else if (h.type === 'beret') { ring([[-.004, .083, .104], [.014, .085, .106], [.03, .108, .12, 0, 0, -.006], [.044, .11, .118, 0, 0, -.012], [.056, .08, .09, 0, 0, -.016], [.06, .001, .001, 0, 0, -.016]]); m.ball(.045, y0 + .028, z0 + .095, .013, .013, .006, rgb('#e0b84a'), 6, 'head', 8, 5); }
  else if (h.type === 'cap') { ring([[-.006, .083, .104], [.03, .084, .104], [.056, .072, .09], [.07, .045, .058], [.075, .001, .001]]); visor(.0, .068, .08, h.vis || h.col, .22, 1); }
  else if (h.type === 'helmet' || h.type === 'hard') { const k = h.type === 'hard'; ring([[-.034, .098, .118, 0, h.fab || (k ? 'leather' : 'camo'), k ? 0 : -.006], [-.03, .1, .12, 0, h.fab || (k ? 'leather' : 'camo'), k ? 0 : -.006], [.01, .097, .118, 0, h.fab || (k ? 'leather' : 'camo')], [.045, .084, .103, 0, h.fab || (k ? 'leather' : 'camo')], [.07, .056, .07, 0, h.fab || (k ? 'leather' : 'camo')], [.08, .001, .001, 0, h.fab || (k ? 'leather' : 'camo')]].map(r => k ? [r[0] + .03, ...r.slice(1)] : r)); if (k) visor(-.002, .045, .096, h.col, .1); else for (const s of [1, -1]) for (let i = 0; i < 5; i++) m.box(s * (.079 - i * .009), HC[1] + .005 - i * .022, HC[2] + .012 + i * .006, .005, .026, .012, rgb('#20231d'), 1, 'head'); }
  else if (h.type === 'chef') ring([[0, .083, .104], [.05, .084, .105], [.07, .105, .12], [.13, .11, .125], [.155, .085, .095], [.158, .001, .001]]);
  else if (h.type === 'brim') { ring([[.0, .175, .195], [.004, .176, .196], [.006, .084, .105], [.05, .08, .1], [.085, .068, .088], [.092, .001, .001]]); ring([[.008, .086, .107, h.band || '#222'], [.026, .085, .106, h.band || '#222']]); }
  else if (h.type === 'tiara') for (let i = 0; i < 11; i++) { const t = (i / 10 - .5) * 2.2; m.ball(Math.sin(t) * .082, y0 + .035 + (1 - Math.abs(i / 5 - 1)) * .02, z0 + Math.cos(t) * .096, .006, .012 + (1 - Math.abs(i / 5 - 1)) * .008, .005, rgb('#efd98a'), 6, 'head', 5, 4); }
}

// ================= ESQUELETO Y ANIMACIÓN =================
const PROPS = {}; function prop(k) {
  if (PROPS[k]) return PROPS[k].clone(); const g = new THREE.Group(), mt = (c, r = .5, m = 0, e) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, emissive: e || 0 }), add = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const q = new THREE.Mesh(geo, mat); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = true; g.add(q); };
  const B = (x, y, z) => new THREE.BoxGeometry(x, y, z), C = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 10);
  if (k === 'phone') { add(B(.012, .15, .072), mt('#15171a', .2)); add(B(.002, .135, .064), mt('#5aa0c0', .1, 0, 0x2a5a70), .007); }
  if (k === 'cig') { add(C(.004, .004, .07), mt('#eee'), 0, -.02, .05, 1.57); add(C(.0042, .0042, .008), mt('#f40', 1, 0, 0xff4400), 0, -.02, .088, 1.57); }
  if (k === 'cup') { add(C(.036, .03, .09), mt('#e8e0d0'), 0, -.03, .04); }
  if (k === 'fork') { add(B(.006, .006, .16), mt('#ccc', .3, 1), 0, -.03, .06); }
  if (k === 'camera') { add(B(.09, .09, .14), mt('#17191b', .4), 0, -.03, .06); add(C(.04, .045, .1), mt('#0b0c0d', .2), 0, -.03, .17, 1.57); add(B(.02, .03, .02), mt('#f22', 1, 0, 0xff2222), 0, .03, .1); }
  if (k === 'rifle') { add(B(.04, .07, .42), mt('#22262a', .45, .5), 0, -.03, .16); add(C(.011, .011, .4), mt('#15181a', .35, .8), 0, -.015, .54, 1.57); add(B(.035, .15, .06), mt('#1b1e20'), 0, -.12, .17, .25); add(B(.038, .1, .24), mt('#3b3a2c', .7), 0, -.055, -.16); add(B(.025, .05, .14), mt('#0f1112', .3), 0, .035, .16); }
  if (k === 'pistol') { add(B(.028, .04, .19), mt('#2b2f33', .35, .7), 0, .0, .08); add(B(.026, .11, .045), mt('#1d1d1d'), 0, -.05, .0, .15); }
  if (k === 'launcher') { add(C(.06, .06, .95), mt('#4a5238', .6), 0, .05, .1, 1.57); add(C(.075, .06, .1), mt('#2b2f2b'), 0, .05, .6, 1.57); add(B(.03, .13, .05), mt('#1d1d1d'), 0, -.05, .05); add(C(.045, .0, .16), mt('#b3192b'), 0, .05, .7, 1.57); }
  if (k === 'wrench') { add(B(.02, .025, .26), mt('#b9bec2', .3, 1), 0, -.03, .1); add(B(.022, .07, .05), mt('#b9bec2', .3, 1), 0, -.03, .24); }
  if (k === 'crate') { add(B(.5, .34, .36), mt('#a9875a', .9), 0, 0, 0); }
  if (k === 'sign') { add(B(.03, .9, .03), mt('#8a6a42', .9), 0, .35, 0); add(B(.62, .42, .02), mt('#f0ead8', .9), 0, .85, 0); for (let i = 0; i < 3; i++) add(B(.46 - i * .08, .04, .004), mt('#a8172a'), 0, .95 - i * .1, .012); }
  if (k === 'broom') { add(C(.014, .014, 1.4), mt('#a8804e', .9), 0, -.25, .02); add(B(.34, .12, .06), mt('#c8a050', 1), 0, -.95, .02); }
  if (k === 'clip') { add(B(.22, .3, .012), mt('#6b4a2a', .9), 0, 0, 0); add(B(.19, .26, .004), mt('#f4f1e6'), 0, 0, .008); }
  PROPS[k] = g; return g.clone();
}
const ONCE = { salute: 1.6, wave: 1.8, nod: 1, shake: 1.2, point: 1.5, laugh: 2.4, bow: 1.5, slap: .8, clap: 2.4, shrug: 1.4, handover: 1.4, hug: 2.4, kiss: 2.4 };
export class Human {
  constructor(look, lod = 0) {
    this.L = look; this.g = new THREE.Group(); this.b = {}; const bones = BONES.map(([n, p, x, y, z]) => { const b = new THREE.Bone(); b.name = n; this.b[n] = b; const q = p && BONES[BI[p]]; b.position.set(x - (q ? q[2] : 0), y - (q ? q[3] : 0), z - (q ? q[4] : 0)); if (p) this.b[p].add(b); return b; });
    this.geo = [null, null]; this.lod = lod; this.mesh = new THREE.SkinnedMesh(this.geom(lod), humanMaterial()); this.mesh.add(this.b.hips); this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.frustumCulled = true; this.mesh.updateMatrixWorld(true); this.mesh.bind(new THREE.Skeleton(bones)); this.b.head.scale.setScalar(1.08); this.mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.6); this.mesh.computeBoundingSphere = () => { };
    const s = look.h / 1.75; this.s = s; this.g.scale.setScalar(s); this.g.add(this.mesh); this.lift = ['heels', 'high'].includes(look.outfit.shoes.type) ? .065 : 0; this.hy = .92; this.t = Math.random() * 20; this.act = 'idle'; this.speed = 0; this.talk = 0; this.emo = 'neutral'; this.mo = 0; this.R = {}; this.props = {}; this.blink = 2; this.ph = 0; this.gst = 0; this.sway = 0; this.sv = 0; this.lookY = 0; this.lookX = 0; this.w = look.sex === 'f' ? 1 : 0; this.root = [0, 0, 0, 0]; this.first = true;
  }
  geom(l) { return this.geo[l] || (this.geo[l] = buildGeo(this.L, l)); }
  setLod(l) { if (l !== this.lod) { this.lod = l; this.mesh.geometry = this.geom(l); } }
  relook(L) { this.L = L; this.geo.forEach(g => g?.dispose()); this.geo = [null, null]; this.lift = ['heels', 'high'].includes(L.outfit.shoes.type) ? .065 : 0; this.mesh.geometry = this.geom(this.lod); this.s = L.h / 1.75; this.g.scale.setScalar(this.s); }
  dispose() { this.geo.forEach(g => g?.dispose()); this.mesh.skeleton.dispose(); this.g.removeFromParent(); }
  hold(hand, k) { const o = this.props[hand]; if (o?.k === k) return; if (o) { o.m.removeFromParent(); delete this.props[hand]; } if (k) { const m = prop(k); m.position.set(0, -.085, .012); m.rotation.set(Math.PI / 2, 0, 0); if (k === 'crate') { m.position.set(hand === 'R' ? .2 : -.2, -.1, .05); } if (k === 'phone') m.rotation.set(0, 0, 0); if (k === 'cup' || k === 'sign' || k === 'broom') m.rotation.set(Math.PI / 2, 0, 0); m.userData.q0 = m.quaternion.clone(); this.b['hand' + hand].add(m); this.props[hand] = { k, m }; } }
  gesture(g) { this.one = g; this.oneT = 0; }
  update(dt, vis = true) {
    this.t += dt; const t = this.t, P = {}, A = this.act, sp = this.speed; this.ph += dt * (sp < .1 ? 0 : sp < 2.6 ? 2.6 + sp * 2.1 : 5.4 + sp * .95); let ry = 0, rz = 0, rx = 0, rroll = 0, hl = null, hr = null; const Sn = Math.sin, ph = this.ph;
    const S = (b, x = 0, y = 0, z = 0) => { P[b] = [x, y, z]; };
    const br = Sn(t * 1.6) * .012, ab = .07 + this.L.build * .06;
    S('spine', br); S('chest', br * .6); S('armL', .02 + br, 0, ab); S('armR', .02 + br, 0, -ab); S('foreL', -.16); S('foreR', -.16); S('fingL', -.05, 0, -.32); S('fingR', -.05, 0, .32); S('thighL', 0, .05, .03); S('thighR', 0, -.05, -.03); S('hips'); S('head', Sn(t * .7) * .02, Sn(t * .43) * .06); S('neck');
    const sit = (h = .46) => { ry = h - .9; S('thighL', -1.5, .12, .06); S('thighR', -1.5, -.12, -.06); S('shinL', 1.45); S('shinR', 1.5); };
    if (A === 'fall') { rx = -1.45; ry = -.76; S('armL', -.3, 0, 1.1); S('armR', .1, 0, -.9); S('thighL', -.35, 0, .2); S('shinL', .7); }
    else if (this.air) { S('thighL', -.7); S('shinL', 1.1); S('thighR', -.2); S('shinR', .7); S('armL', -.5, 0, .5); S('armR', -.5, 0, -.5); }
    else if (sp > .1 && !['sitcar', 'swim'].includes(A)) {
      const r = smooth((sp - 2.4) / 1.8), a = lerp(.34 + sp * .09, .82, r), s = Sn(ph), c = Math.cos(ph), hw = this.w * (1 - r) * .06;
      S('thighL', -s * a - r * .2, 0, .02); S('thighR', s * a - r * .2, 0, -.02); S('shinL', Math.max(0, c) * lerp(.85, 1.7, r) + .08 + r * .15); S('shinR', Math.max(0, -c) * lerp(.85, 1.7, r) + .08 + r * .15); S('footL', -s * .25 * (s > 0 ? 1 : -.8)); S('footR', s * .25 * (s < 0 ? 1 : -.8));
      S('hips', r * .1, s * .09, c * hw); S('spine', r * .1 + .02, -s * .1, -c * hw); S('chest', r * .05, -s * .08); S('armL', s * lerp(.42, .95, r), 0, ab + r * .1); S('armR', -s * lerp(.42, .95, r), 0, -ab - r * .1); S('foreL', lerp(-.25, -1.45, r) - Math.max(0, -s) * .25); S('foreR', lerp(-.25, -1.45, r) - Math.max(0, s) * .25); if (r > .5) { S('fingL', 0, 0, -1.1); S('fingR', 0, 0, 1.1); } ry = -Math.abs(s) * lerp(.02, .05, r) + (r > .3 ? Math.abs(c) * .05 : 0);
      if (this.L.age > 68) { S('spine', .22, -s * .05); S('head', -.15); }
    }
    else switch (A) {
      case 'guard': S('armR', -.5, -.35, -.05); S('foreR', -1.15, 0, .5); S('armL', -.75, .3, .02); S('foreL', -1.0, 0, -.4); S('head', 0, Sn(t * .35) * .5); hr = 'rifle'; break;
      case 'attention': S('armL', .02, 0, .05); S('armR', .02, 0, -.05); S('foreL', -.03); S('foreR', -.03); S('chest', -.05); S('head', -.03); break;
      case 'talk': case 'argue': { const k = A === 'argue' ? 1.5 : .9, a = Sn(t * 2.1), b = Sn(t * 1.37 + 1); S('armR', -.55 * k + a * .15 * k, .2, -.18); S('foreR', -1.1 - b * .35 * k, 0, .15); S('armL', -.3 * k + b * .12 * k, -.1, .16); S('foreL', -.9 - a * .3 * k); S('fingR', 0, 0, .2 + a * .2); S('chest', b * .03, a * .08 * k); S('head', a * .06, b * .14, a * .04); if (A === 'argue') { this.mo = .25 + .4 * Math.abs(Sn(t * 7)); } break; }
      case 'phone': S('armR', -.62, .5, -.12); S('foreR', -2.25, 0, .15); S('fingR', 0, 0, .9); S('head', .05, .12, -.1); S('armL', .05, 0, .22); S('foreL', -.9, 0, -.5); hr = 'phone'; this.mo = Math.max(0, Sn(t * 6) * Sn(t * .9)) * .4; break;
      case 'photo': S('armR', -1.25, .28, -.05); S('foreR', -.75); S('armL', -1.25, -.28, .05); S('foreL', -.75); S('head', .02, 0, Sn(t) * .05); hr = 'phone'; break;
      case 'selfie': S('armR', -1.75, -.2, -.1); S('foreR', -.25); S('armL', .1, 0, .3); S('foreL', -1.4, 0, -.9); S('head', -.05, -.25, .16); S('hips', 0, .25, .06); S('spine', 0, -.1, -.08); hr = 'phone'; break;
      case 'film': S('armR', -.9, .15, -.15); S('foreR', -1.35); S('armL', -.95, -.35, .05); S('foreL', -1.3); S('head', .02, .06); hr = 'camera'; break;
      case 'smoke': { const k = smooth(Sn(t * .7) * 2 - .4); S('armR', lerp(-.15, -.7, k), lerp(0, .42, k), -.14); S('foreR', lerp(-.45, -2.2, k), 0, .1); S('fingR', 0, 0, .5); S('armL', .1, 0, .2); S('foreL', -.8, 0, -.6); S('head', -.06 - (1 - k) * .1); hr = 'cig'; break; }
      case 'drink': { const k = smooth(Sn(t * .8) * 2 - .6); S('armR', lerp(-.35, -.85, k), .3, -.12); S('foreR', lerp(-1.2, -2.0, k)); S('fingR', 0, 0, 1); S('head', -.18 * k); hr = 'cup'; break; }
      case 'sit': sit(); S('armL', -.45, 0, .1); S('armR', -.45, 0, -.1); S('foreL', -.75); S('foreR', -.75); S('head', Sn(t * .5) * .05, Sn(t * .31) * .3); break;
      case 'lounge': sit(.5); S('spine', -.35); S('chest', -.2); S('thighL', -1.25, .1, .05); S('thighR', -1.45, -.1, -.05); S('shinL', .5); S('shinR', 1.1); S('armL', .35, 0, .25); S('armR', -.35, .2, -.2); S('foreR', -1.5); S('head', .2, Sn(t * .3) * .3); hr = 'cup'; break;
      case 'sitcar': sit(.46); S('spine', -.12); S('armL', -.95, -.1, .06); S('armR', -.95, .1, -.06); S('foreL', -.55); S('foreR', -.55); S('fingL', 0, 0, -1); S('fingR', 0, 0, 1); S('thighL', -1.35, .1, .08); S('thighR', -1.35, -.1, -.08); S('shinL', .95); S('shinR', .95); S('head', .08); break;
      case 'type': sit(); S('armL', -.62, -.1, .06); S('armR', -.62, .1, -.06); S('foreL', -1.0 + Sn(t * 9) * .03); S('foreR', -1.0 + Sn(t * 8 + 1) * .03); S('fingL', Sn(t * 14) * .15, 0, -.4); S('fingR', Sn(t * 13) * .15, 0, .4); S('spine', .08); S('head', .1, Sn(t * .4) * .12); break;
      case 'eat': { sit(); const k = smooth(Sn(t * 1.1) * 2); S('armR', -.62 - k * .15, .22 * k, -.1); S('foreR', lerp(-1.05, -2.05, k)); S('fingR', 0, 0, 1); S('armL', -.6, 0, .1); S('foreL', -1.05); S('spine', .12); S('head', .16 - k * .05); this.mo = Math.max(0, Sn(t * 5)) * .16; hr = 'fork'; break; }
      case 'sleep': rx = -Math.PI / 2; ry = (this.bedH || .54) - .92 + .15; S('armL', .05, 0, .16); S('armR', -.35, .3, -.1); S('foreR', -1.3); S('head', .15, .3); this.lid = 1; break;
      case 'work': S('spine', .2); S('armL', -.75 + Sn(t * 3) * .08, 0, .05); S('armR', -.75 + Sn(t * 3.4 + 1) * .1, 0, -.05); S('foreL', -.85); S('foreR', -.85 + Sn(t * 3) * .12); S('fingL', 0, 0, -.7); S('fingR', 0, 0, .7); S('head', .28, Sn(t * .6) * .12); break;
      case 'repair': { const k = Sn(t * 3.2); S('spine', .32); S('hips', .08); S('armR', -1.0 + k * .16, .1, -.1); S('foreR', -.8 + k * .25); S('fingR', 0, 0, 1.2); S('armL', -.95, 0, .12); S('foreL', -.65); S('head', .2, .1); S('thighL', -.2); S('thighR', .06); S('shinL', .25); hr = 'wrench'; break; }
      case 'clean': { const k = Sn(t * 1.8); S('armR', -.75, .3, -.05); S('foreR', -.9 + k * .15, 0, .3); S('armL', -.85, -.2, .1); S('foreL', -.9 - k * .15); S('fingR', 0, 0, 1.2); S('fingL', 0, 0, -1.2); S('spine', .14, k * .2); hr = 'broom'; break; }
      case 'carry': S('armL', -.5, 0, .1); S('armR', -.5, 0, -.1); S('foreL', -1.05); S('foreR', -1.05); S('spine', -.06); hr = 'crate'; break;
      case 'lean': S('spine', -.1); S('hips', -.06); S('thighR', -.55); S('shinR', 1.1); S('armL', -.5, -.35, .1); S('foreL', -1.75); S('armR', -.5, .35, -.1); S('foreR', -1.65); break;
      case 'arms': S('armL', -.62, -.42, .12); S('foreL', -1.72); S('armR', -.62, .42, -.12); S('foreR', -1.62); break;
      case 'dance': { const k = t * 4.4, s = Sn(k), c = Math.cos(k / 2); S('hips', 0, s * .2, c * .12); S('spine', 0, -s * .2, -c * .12); S('chest', Sn(k * 2) * .05); S('armL', -1.2 + s * .5, 0, .7 + c * .3); S('armR', -1.2 - s * .5, 0, -.7 + c * .3); S('foreL', -1.3 + c * .4); S('foreR', -1.3 - c * .4); S('thighL', -.25 - s * .15, 0, .1); S('thighR', -.25 + s * .15, 0, -.1); S('shinL', .5 + s * .2); S('shinR', .5 - s * .2); S('head', .05, s * .2, c * .1); ry = -.05 + Math.abs(s) * .03; break; }
      case 'pushup': { const k = Sn(t * 2.6) * .5 + .5; rx = 1.36 - k * .1; ry = -.52 - k * .2; S('armL', -1.5 + k * .35, 0, .35); S('armR', -1.5 + k * .35, 0, -.35); S('foreL', -k * 1.35); S('foreR', -k * 1.35); S('head', -.5); S('footL', -1.1); S('footR', -1.1); S('handL', -1.3); S('handR', -1.3); break; }
      case 'jacks': { const k = Sn(t * 6) * .5 + .5; S('armL', 0, 0, .15 + k * 2.6); S('armR', 0, 0, -.15 - k * 2.6); S('thighL', 0, 0, .05 + k * .38); S('thighR', 0, 0, -.05 - k * .38); ry = Math.abs(Sn(t * 6)) * .06 - k * .05; break; }
      case 'jog': { const s = Sn(t * 9); S('thighL', -.6 - s * .5); S('thighR', -.6 + s * .5); S('shinL', 1 + s * .4); S('shinR', 1 - s * .4); S('armL', s * .6, 0, .1); S('armR', -s * .6, 0, -.1); S('foreL', -1.5); S('foreR', -1.5); ry = -.06; break; }
      case 'stretch': S('spine', 0, 0, Sn(t) * .35); S('armL', 0, 0, 2.6); S('armR', 0, 0, -.5); S('foreR', -1.2, 0, 1); break;
      case 'shoot': S('spine', 0, .5); S('head', .08, -.55, .12); S('armR', -.75, .1, -.35); S('foreR', -1.35, 0, .25); S('armL', -1.3, -.75, 0); S('foreL', -.25); S('thighL', -.25); S('thighR', .2); S('shinL', .25); hr = this.gun || 'rifle'; if (hr === 'pistol') { S('spine', 0, 0); S('head', .05); S('armR', -1.45, .28, 0); S('foreR', -.12); S('armL', -1.35, -.5, 0); S('foreL', -.3); } if (hr === 'launcher') { S('armR', -1.0, .1, -.35); S('foreR', -1.6); } break;
      case 'signal': { const k = Sn(t * 2.4); S('armL', 0, 0, 1.6 + k * .7); S('armR', 0, 0, -1.6 - k * .7); S('foreL', -.2); S('foreR', -.2); break; }
      case 'cry': S('spine', .25 + Sn(t * 7) * .02); S('head', .35); S('armL', -.8, -.42, .1); S('armR', -.8, .42, -.1); S('foreL', -2.1); S('foreR', -2.1); break;
      case 'protest': { const k = Sn(t * 5.2); S('armR', -2.7 + k * .18, 0, -.1); S('foreR', -.35 - k * .15); S('fingR', 0, 0, 1.4); S('armL', -.3, 0, .2); S('foreL', -1.1); S('chest', -.06, k * .08); this.mo = .3 + .4 * Math.abs(Sn(t * 4.4)); hr = this.sg ? 'sign' : null; break; }
      case 'hands': S('armL', -.3, 0, 2.3); S('armR', -.3, 0, -2.3); S('foreL', -.9); S('foreR', -.9); break;
      case 'cower': ry = -.35; S('spine', .7); S('head', .5); S('thighL', -1.5); S('thighR', -1.5); S('shinL', 2); S('shinR', 2); S('armL', -1.9, -.3, .3); S('armR', -1.9, .3, -.3); S('foreL', -1.9); S('foreR', -1.9); break;
      case 'button': S('spine', .16); S('armR', -1.0, .1, -.02); S('foreR', -.45); S('head', .3); break;
      case 'desk': S('spine', .42); S('armL', -.75, 0, .22); S('armR', -.75, 0, -.22); S('foreL', -.15); S('foreR', -.15); S('head', -.25); break;
      case 'clip': S('armL', -.55, -.25, .05); S('foreL', -1.35, 0, -.3); S('armR', -.5, .2, -.1); S('foreR', -1.4 + Sn(t * 6) * .05); S('head', .22); hl = 'clip'; break;
      case 'swim': rx = 1.35; ry = -.75; S('armL', -2.6 + Sn(t * 3) * .6, 0, .2); S('armR', -2.6 - Sn(t * 3) * .6, 0, -.2); S('thighL', Sn(t * 7) * .25); S('thighR', -Sn(t * 7) * .25); S('head', -.8); break;
      case 'kneel': ry = -.42; S('thighL', -1.55); S('shinL', 1.55); S('thighR', .1); S('shinR', 1.65); S('spine', .15); S('armR', -.8); S('foreR', -.9); break;
      default: { const w = Sn(t * .5 + this.s * 9); S('hips', 0, 0, w * .03); S('spine', br, 0, -w * .03); S('thighL', -.02, .06, .04 - w * .03); S('thighR', .02, -.06, -.04 - w * .03); if (this.w) { S('hips', 0, .06, .05); S('spine', br, -.05, -.05); S('shinL', .12); S('thighL', -.1, .1, .02); } }
    }
    // gestos de una sola vez sobre la pose base
    if (this.one) { this.oneT += dt; const d = ONCE[this.one] || 1.4, k = this.oneT / d, e = smooth(Math.min(k, 1 - k) * 4), s = Sn(this.oneT * 9), J = (b, x, y, z) => { const o = P[b] || [0, 0, 0]; P[b] = [lerp(o[0], x, e), lerp(o[1], y, e), lerp(o[2], z, e)]; }; switch (this.one) { case 'salute': J('armR', -1.15, -.55, -.75); J('foreR', -2.15, 0, .35); J('handR', 0, 0, .1); J('fingR', 0, 0, 0); break; case 'wave': J('armR', -.4, 0, -2.2); J('foreR', -.5, 0, s * .4); J('fingR', 0, 0, 0); break; case 'nod': J('head', .2 + s * .16, 0, 0); break; case 'shake': J('head', .05, s * .4, 0); break; case 'point': J('armR', -1.45, .05, -.05); J('foreR', -.1, 0, 0); J('fingR', 0, 0, .5); break; case 'laugh': J('spine', -.12 + s * .05, 0, 0); J('head', -.25 + s * .06, 0, 0); J('armR', -.5, .4, -.1); J('foreR', -1.7, 0, 0); this.mo = Math.max(this.mo, (.4 + s * .3) * e); this.emoT = 'happy'; break; case 'bow': J('spine', .6, 0, 0); J('head', .3, 0, 0); break; case 'slap': J('armR', -1.3, 1.2 * (k * 2 - 1), -.4); J('foreR', -.4, 0, 0); break; case 'clap': J('armL', -.95, -.35 - Math.abs(s) * .12, 0); J('armR', -.95, .35 + Math.abs(s) * .12, 0); J('foreL', -1.05, 0, 0); J('foreR', -1.05, 0, 0); break; case 'shrug': J('armL', -.3, 0, .35); J('armR', -.3, 0, -.35); J('foreL', -1.4, 0, .9); J('foreR', -1.4, 0, -.9); J('head', 0, 0, .15); break; case 'handover': J('armR', -1.15, .1, 0); J('foreR', -.35, 0, 0); break; case 'hug': J('armL', -1.3, -.45, .2); J('armR', -1.3, .45, -.2); J('foreL', -.8, 0, 0); J('foreR', -.8, 0, 0); J('spine', .08, 0, 0); break; case 'kiss': J('armL', -.9, -.3, .15); J('armR', -.9, .3, -.15); J('foreL', -.9, 0, 0); J('foreR', -.9, 0, 0); J('head', .05, 0, .22); break; } if (k >= 1) this.one = null; }
    if (this.talk > 0 && !this.one && ['idle', 'stand', 'sit', 'attention', 'arms'].includes(A) && sp < .1) { const a = Sn(t * 2.3), b = Sn(t * 1.6 + 2); if (A !== 'attention') { const o = P.armR, f = P.foreR; P.armR = [o[0] - .3 + a * .12, .15, o[2]]; P.foreR = [Math.min(f[0], -.95) + b * .25, 0, .1]; } const h = P.head; P.head = [h[0] + a * .05, h[1] + b * .07, a * .03]; }
    this.hold('R', this.fixR || hr); this.hold('L', this.fixL || hl);
    // cabeza hacia el objetivo
    const hd = P.head; hd[0] += this.lookX; hd[1] += this.lookY * .65; P.neck = [this.lookX * .2, this.lookY * .35, 0];
    // física simple del pelo
    const acc = (this.ps ?? sp) - sp; this.ps = sp; this.sv += (-this.sway * 60 - this.sv * 6 + acc * 40 + (sp > .1 ? Sn(ph * 2) * 3 : 0)) * dt; this.sway = clamp(this.sway + this.sv * dt, -.5, .5); P.hair = [this.sway + hd[0] * -.5 + sp * .03, -hd[1] * .4, 0];
    // rostro
    this.blink -= dt; let lid = this.lid || 0; this.lid = 0; if (this.blink < 0) { lid = 1; if (this.blink < -.12) this.blink = 1.6 + Math.random() * 4; } const E = this.emoT || this.emo; this.emoT = null;
    if (this.talk > 0) this.mo = this.talk * (.25 + .75 * Math.abs(Sn(t * 11) * Sn(t * 6.3 + 1))); const mo = this.mo; this.mo = 0; const ang = E === 'angry', sad = E === 'sad', hap = E === 'happy', fe = E === 'fear';
    P.jaw = [mo * .3 + (fe ? .1 : hap ? .03 : 0), 0, 0]; P.lids = [Math.max(lid * .95, hap ? .18 : ang ? .15 : sad ? .3 : fe ? -.12 : 0), 0, 0]; const bz = ang ? -.3 : sad || fe ? .3 : 0; P.browL = [0, 0, -bz * -1]; P.browR = [0, 0, bz * -1]; this.b.browL.position.y = 1.69 - 1.555 + (fe ? .006 : ang ? -.004 : hap ? .003 : 0) + mo * .002; this.b.browR.position.y = this.b.browL.position.y;
    const k = this.first ? 1 : 1 - Math.exp(-11 * dt), kq = this.first ? 1 : 1 - Math.exp(-24 * dt); this.first = false;
    for (const n in this.b) { const p = P[n] || [0, 0, 0], r = this.b[n].rotation, q = n === 'jaw' || n === 'lids' || (sp > .1 && n !== 'head' && n !== 'neck') ? kq : k; r.x += (p[0] - r.x) * q; r.y += (p[1] - r.y) * q; r.z += (p[2] - r.z) * q; }
    const rt = this.root; rt[0] += (ry - rt[0]) * k; rt[1] += (rx - rt[1]) * k; const h = this.b.hips; h.position.y = .92 + rt[0] + this.lift; h.rotation.x += rt[1] * (this.first ? 1 : 1) - (this._rx || 0) * 0; this.mesh.rotation.x = 0; this._rx = rt[1]; h.rotation.x = (P.hips?.[0] || 0) + rt[1];
    // al apuntar, el arma mira al frente aunque la mano gire
    const w = this.props.R?.m; if (w) { if (A === 'shoot' && sp < 5) { this.g.updateWorldMatrix(true, false); this.b.hips.updateWorldMatrix(false, true); w.parent.getWorldQuaternion(QA).invert(); this.g.getWorldQuaternion(QB); w.quaternion.copy(QA).multiply(QB).multiply(QC.setFromAxisAngle(XA, this.aimP || 0)); w.userData.a = true; } else if (w.userData.a) { w.quaternion.copy(w.userData.q0); w.userData.a = false; } }
  }
}
export { FAB, HC };
