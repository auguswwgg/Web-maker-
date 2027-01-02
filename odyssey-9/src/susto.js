// Sustos en la cara y llaves que se asoman. La cara tiene luz propia, así que se ve igual en la nave, en Júpiter y en Houston.
import * as THREE from 'three';
import * as A from './audio.js';
import { clamp, lerp, smooth, fbm, rng } from './util.js';
import { flat, paint } from './entities.js';
import { NOISE } from './crash.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const RUST = [0.4, 0.22, 0.13], SKIN = [0.62, 0.5, 0.42], MEAT = [0.42, 0.07, 0.05], BONE = [0.8, 0.7, 0.48], DARK = [0.012, 0.004, 0.004];
const col = (g, c) => { g = flat(g); paint(g, c); g.deleteAttribute('uv'); return g; };
const tube = (P, r, n = 20, m = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => V3(...p))), n, r, m);

/** Cráneo: cuencas hundidas, pómulos afilados y el labio de arriba arrancado. Mira a +z. */
function craneo() {
  const g = new THREE.SphereGeometry(1, 120, 90), p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = smooth(0, 0.4, z), s = Math.hypot((Math.abs(x) - 0.4) / 0.27, (y - 0.14 - Math.abs(x) * 0.12) / 0.24), hole = smooth(1.05, 0.55, s) * f, rim = Math.exp(-(((s - 1.18) / 0.2) ** 2)) * f, nose = smooth(1, 0.4, Math.hypot(x / 0.11, (y + 0.2) / 0.16)) * f, ck = smooth(0.42, 0.1, Math.hypot(Math.abs(x) - 0.62, y + 0.42)) * smooth(-0.1, 0.3, z), mouth = smooth(-0.36, -0.5, y) * smooth(-0.1, 0.35, z);
    const n = fbm(x * 0.5 + 0.5, y * 0.5 + 0.5 + z * 0.3, 7, 4, 3), wr = Math.sin(y * 60 + n * 14) * smooth(0.35, 0.6, y) * f, k = 1 + (n - 0.5) * 0.12 + rim * 0.07 + wr * 0.01 - hole * 0.34 - nose * 0.2 - ck * 0.2 - mouth * 0.62;
    p.setXYZ(i, x * 0.2 * k, y * 0.27 * lerp(1, 0.9, mouth) * (y < 0 ? 1 - ck * 0.1 : 1.04), z * 0.215 * k); const d = clamp(0.75 + (n - 0.5) * 0.9 - hole * 0.9 - nose * 0.8 - ck * 0.35, 0.03, 1.3), r = clamp(rim * 0.8 + mouth + ck * 0.4); c.set([d * lerp(SKIN[0], MEAT[0], r), d * lerp(SKIN[1], MEAT[1], r), d * lerp(SKIN[2], MEAT[2], r)], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); g.deleteAttribute('uv'); return g.toNonIndexed();
}
const arco = (n, rx, rz, f) => Array.from({ length: n }, (_, i) => { const a = lerp(-1.25, 1.25, i / (n - 1)); return f(Math.sin(a) * rx, Math.cos(a) * rz, a, i); });
function arriba() {
  const r = rng(5), L = [craneo()], add = (g, c) => L.push(col(g, c)); add(new THREE.SphereGeometry(0.13, 24, 18).scale(1, 0.9, 1).translate(0, -0.1, 0), DARK);
  for (const [n, rx, rz, l, w] of [[19, 0.118, 0.142, 0.075, 0.0085], [15, 0.1, 0.112, 0.05, 0.007]]) arco(n, rx, rz, (x, z, a) => { const h = l * (0.7 + r() * 0.8); add(new THREE.ConeGeometry(w, h, 8).rotateX(PI).translate(0, -h / 2, 0).rotateX(-0.12 + r() * 0.2).rotateZ((r() - 0.5) * 0.3).rotateY(a).translate(x, -0.105, z - 0.01), BONE); });
  add(tube(arco(9, 0.122, 0.147, (x, z) => [x, -0.1 + (r() - 0.5) * 0.008, z - 0.01]), 0.014, 40, 9), MEAT); // encía
  add(new THREE.TorusGeometry(0.33, 0.045, 18, 64).scale(0.95, 1.15, 1).translate(0, 0.1, -0.16), RUST); for (let i = 0; i < 26; i++) { const a = r() * 6.28; add(tube([[Math.cos(a) * 0.17, 0.06 + Math.sin(a) * 0.2, -0.06], [Math.cos(a + 0.3) * 0.25, 0.09 + Math.sin(a + 0.3) * 0.3, -0.1], [Math.cos(a + 0.45) * 0.31, 0.1 + Math.sin(a + 0.45) * 0.37, -0.15]], 0.005 + r() * 0.006, 12, 6), r() < 0.5 ? MEAT : RUST); }
  for (let i = 0; i < 46; i++) { const a = PI + (r() - 0.5) * 3.7, x = Math.sin(a), z = Math.cos(a), e = 0.3 + r() * 0.5; add(tube([[x * 0.1, 0.27, z * 0.08], [x * 0.21, 0.14, z * 0.2], [x * 0.24 + (r() - 0.5) * 0.08, -0.05, z * 0.22 + 0.02], [x * 0.2 + (r() - 0.5) * 0.14, -e, z * 0.18 + 0.05]], 0.0035, 18, 4), [0.05, 0.035, 0.03]); }
  return mergeGeometries(L);
}
function quijada() { // bisagra en el origen
  const r = rng(8), L = [], add = (g, c) => L.push(col(g, c)); add(tube([[-0.165, 0.03, 0], [-0.15, -0.05, 0.06], [-0.09, -0.1, 0.15], [0, -0.115, 0.19], [0.09, -0.1, 0.15], [0.15, -0.05, 0.06], [0.165, 0.03, 0]], 0.03, 48, 12), [0.4, 0.16, 0.12]); add(new THREE.SphereGeometry(0.1, 20, 14).scale(1, 0.25, 1.1).translate(0, -0.1, 0.08), MEAT);
  for (const [n, rx, rz, l] of [[17, 0.108, 0.17, 0.08], [13, 0.09, 0.14, 0.05]]) arco(n, rx, rz, (x, z, a) => { const h = l * (0.6 + r() * 0.8); add(new THREE.ConeGeometry(0.008, h, 8).translate(0, h / 2, 0).rotateX(0.1).rotateZ((r() - 0.5) * 0.3).rotateY(a).translate(x, -0.085, z), BONE); }); return mergeGeometries(L);
}
/** Tiras de piel que se estiran entre la cara y la quijada; miden 1 hacia abajo */
function tiras() { const r = rng(3), L = []; for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { const z = 0.02 + i * 0.022, x = q * (0.162 - i * 0.009); L.push(col(tube([[x, 0, z], [x * 0.93 + (r() - 0.5) * 0.01, -0.5, z + 0.004], [x, -1, z + 0.01]], 0.006 + r() * 0.006, 10, 6), i % 2 ? MEAT : SKIN)); } return mergeGeometries(L); }
/** Fondo negro de la boca, para que los dientes recorten */
const garganta = () => col(new THREE.SphereGeometry(0.125, 24, 18).scale(1, 0.95, 0.75).translate(0, -0.07, 0), DARK);
function lengua() { const L = [col(new THREE.CylinderGeometry(0.02, 0.028, 0.34, 14).rotateX(PI / 2).translate(0, 0, 0.02), RUST)]; for (const [y, z, w] of [[-0.035, 0.17, 0.07], [-0.03, 0.13, 0.055], [-0.035, 0.09, 0.07]]) L.push(col(new THREE.BoxGeometry(0.018, w, 0.026).translate(0, y, z), RUST)); for (let i = 0; i < 3; i++) L.push(col(new THREE.TorusGeometry(0.03, 0.008, 8, 18).translate(0, 0, -0.02 + i * 0.03), RUST)); return mergeGeometries(L); }
function mano(q) { // cinco dedos de llave que se cierran sobre el casco
  const L = [], add = (g, c) => L.push(col(g, c)), r = rng(q + 9); add(new THREE.SphereGeometry(0.06, 18, 14).scale(0.6, 1.1, 0.9).translate(q * 0.05, 0, -0.04), MEAT);
  for (let i = 0; i < 5; i++) { const y = 0.1 - i * 0.05, b = i === 4 ? -0.03 : 0; add(tube([[q * 0.05, y * 0.4, -0.04], [q * 0.02, y * 0.9, 0.045], [-q * 0.045, y + b, 0.05], [-q * (0.12 + r() * 0.03), y * 1.1 + b, 0.005]], 0.0115, 18, 9), RUST); add(new THREE.BoxGeometry(0.03, 0.034, 0.008).translate(-q * 0.1, y * 1.05 + b - 0.018, 0.018), RUST); add(new THREE.SphereGeometry(0.017, 12, 9).translate(-q * 0.0, y * 0.95 + b, 0.052), BONE); add(new THREE.ConeGeometry(0.009, 0.05, 8).rotateZ(q * PI / 2).translate(-q * 0.155, y * 1.12 + b, -0.004), BONE); } return mergeGeometries(L);
}
function ojo(K = 1, sg = 64) { const g = new THREE.SphereGeometry(0.047, sg, Math.round(sg * 0.7)), p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 0.047, y = p.getY(i) / 0.047, z = p.getZ(i), a = Math.hypot(x, y), t = Math.atan2(y, x), v = Math.abs(fbm(t / 6.283 + 0.5, a, 22, 3, 4) - 0.5) < 0.035 * a ? 1 : 0; const q = z < 0 ? [0.5, 0.1, 0.07] : a < 0.11 * K ? [0, 0, 0] : a < 0.24 * K ? (K > 1 ? [0.75 + 0.25 * Math.sin(t * 41 + Math.sin(t * 17) * 2), 0.5 + 0.2 * Math.sin(t * 41), 0.16] : [0.62, 0.6 + 0.1 * Math.sin(t * 23), 0.5]) : a < 0.27 * K ? [0.1, 0.05, 0.04] : [0.85 - a * 0.3, 0.72 - v * 0.6 - a * 0.42, 0.5 - v * 0.45 - a * 0.36]; c.set(q, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g.toNonIndexed(); }

const FROM = { front: [0, 0, 0], up: [0, 0.75, PI], left: [-1, 0.05, -0.75], right: [1, 0.05, 0.75], down: [0, -0.8, 0.25] };
/** Seis sustos distintos que se van turnando: si siempre fuera el mismo, a la tercera ya no asusta */
const TURNO = ['cara', 'lento', 'manos', 'cinta', 'falso', 'ojo'];
/** El susto: silencio, embiste, abre la quijada más de lo posible y te traga la cámara */
export class Susto {
  constructor(o) {
    Object.assign(this, o); const u = (this.u = { k: { value: 1 }, t: { value: 0 } }), m = (w, b) => new THREE.ShaderMaterial({ vertexColors: true, side: THREE.DoubleSide, uniforms: { ...u, w: { value: w }, b: { value: b } }, vertexShader: 'varying vec3 vP,vN,vV,vC;void main(){vP=position;vC=color;vN=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(position,1.);vV=q.xyz;gl_Position=projectionMatrix*q;gl_Position.z=gl_Position.z*.02-.98*gl_Position.w;}',
      fragmentShader: `uniform float k,w,b;varying vec3 vP,vN,vV,vC;${NOISE}void main(){float f=fb(vP*34.),h=f*.010*b;vec3 X=dFdx(vV),Y=dFdy(vV),n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 r1=cross(Y,n),r2=cross(n,X);float d=dot(X,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);n=normalize(abs(d)*n-g+1e-9);float gr=smoothstep(.38,.66,fb(vP*9.+3.)),ve=smoothstep(.05,.0,abs(fb(vP*15.)-.5));vec3 v=normalize(-vV),c=vC*(.25+1.1*f)*mix(.35,1.,gr);c=mix(c,vec3(.16,.02,.025),ve*.55*w*step(w,1.));vec3 a=vec3(.1,-.34,.06)-vV,e=vec3(-.5,.5,-.15)-vV;float la=length(a),le=length(e);a/=la;e/=le;float da=max(dot(n,a),0.)/(.25+la*la*2.2),de=max(dot(n,e),0.)/(.5+le*le*2.);vec3 o=c*(da*vec3(.62,.5,.4)+de*vec3(.13,.18,.27)+.012);o+=w*(pow(max(dot(n,normalize(a+v)),0.),46.)*.22*vec3(1.,.95,.85)+pow(max(dot(n,normalize(e+v)),0.),24.)*.1*vec3(.6,.75,1.))/(.4+la*la);o+=vec3(.6,.05,.02)*pow(1.-max(dot(n,v),0.),4.)*.12;gl_FragColor=vec4(o*k*1.7,1.);}` });
    const G = (this.m = new THREE.Group()), H = (this.h = new THREE.Group()), skin = m(0.8, 1), wet = m(2.4, 0.06), iron = m(1, 1), add = (g, q, p = H) => { const e = new THREE.Mesh(g, q); e.frustumCulled = false; p.add(e); return e; }; add(arriba(), skin); this.j = add(quijada(), skin); this.j.position.set(0, -0.06, 0); this.g = add(garganta(), iron); this.g.position.set(0, -0.12, 0.01); this.s = add(tiras(), wet); this.s.position.set(0, -0.07, 0.005); this.l = add(lengua(), iron); this.l.position.set(0, -0.13, 0); this.gran = add(ojo(1.9, 150), wet); this.gran.visible = false; const og = ojo(); this.e = [-1, 1].map((q) => { const e = add(og, wet); e.position.set(q * 0.079, 0.045, 0.128); return e; }); G.add(H); this.n = [-1, 1].map((q) => add(mano(q), iron, G)); G.visible = false; this.t = -1;
  }
  get on() { return this.t >= 0; }
  /** dir: front, up, left, right, down · c: la cámara que lo ve · o.k: brillo, o.fin: al terminar */
  go(dir, c, o = {}) {
    this.t = 0; this.kd = o.tipo || TURNO[(this.n0 = (this.n0 ?? -1) + 1) % TURNO.length]; this.dl = this.kd === 'falso' ? 1.5 : this.kd === 'ojo' ? 1.7 : 0; this.h.visible = true; for (const e of this.h.children) e.visible = e !== this.gran; this.dir = this.kd === 'falso' ? (Math.random() < 0.5 ? 'left' : 'right') : this.kd === 'ojo' || this.kd === 'cinta' ? 'front' : this.kd === 'manos' ? 'up' : dir; if (this.kd !== 'falso') document.body.classList.add('cara'); this.o = o; this.f = 0; this.b = 0; this.u.k.value = o.k ?? 1; c.add(this.m); this.vid = this.video?.(); this.m.visible = !this.vid; if (this.vid) { A.scare(1.25); this.f = 1; } else if (this.kd === 'cara') A.sfx('gasp', null, 0.7); else A.hush(3); this.up(0); }
  stop() { this.t = -1; document.body.classList.remove('cara'); this.m.visible = false; this.black(0); this.novideo?.(); }
  /** Devuelve cuánto debe temblar la cámara */
  up(dt) {
    if (this.t < 0) return 0; let t = (this.t += dt); const F = FROM[this.dir], fl = this.opt.fl; this.u.t.value += dt; if (this.vid) { if (t > this.vid) { this.novideo(); this.stop(); this.o.fin?.(); } return 0.4; }
    if (this.kd === 'lento' || this.kd === 'manos' || this.kd === 'cinta') return this[this.kd](t, fl); if (t < this.dl) return this.kd === 'ojo' ? this.ojo(t) : this.nada(t); t -= this.dl; if (this.dl && !this.b2) { this.b2 = 1; } this.h.visible = true; if (this.dl) { document.body.classList.add('cara'); for (const e of this.h.children) e.visible = e !== this.gran; this.m.visible = true; }
    if (t > 0.1 && !this.f) { this.f = 1; A.scare(1.25); A.sfx('crack', null, 1.3); } const b = smooth(0.1, 0.21, t), op = smooth(0.11, 0.27, t) + 0.12 * Math.sin(t * 38) * b, tr = smooth(0.74, 0.92, t), an = innerWidth < innerHeight ? 1.35 : 1, z = lerp(lerp(1.5, 0.68 * an, b) - 0.06 * smooth(0.21, 0.7, t), 0.16, tr), q = 1 - b, j = (k) => (Math.sin(t * 71 * k) + Math.sin(t * 113 * k + 1)) * 0.5 * b * (fl ? 0.4 : 1);
    this.m.position.set(F[0] * q * 0.75 + j(1) * 0.012, F[1] * q * 0.6 + op * 0.055 * (this.dir === 'up' ? -1 : 1) + tr * 0.12 * (this.dir === 'up' ? -1 : 1) + j(1.3) * 0.012, -z); const roll = this.dir === 'up' ? PI + Math.sin(t * 9) * 0.06 : F[2] * lerp(1, 0.28, b); this.h.rotation.set(-0.1 * b + op * -0.12 + j(0.7) * 0.05, F[0] * -0.5 * q + j(0.9) * 0.05, roll + j(1.1) * 0.07); this.h.scale.setScalar(lerp(0.96, 1.04, b));
    this.j.rotation.x = op * 0.8; this.j.position.y = -0.06 - op * 0.17; this.s.scale.set(1, 0.03 + op * 0.27, 1); this.g.scale.y = 0.3 + op * 1.5; this.l.position.z = lerp(-0.1, 0.09, smooth(0.3, 0.42, t)) + 0.02 * Math.sin(t * 50); this.l.position.y = -0.13 - op * 0.04; this.l.rotation.z = t * 5; this.l.visible = t > 0.2;
    this.e.forEach((e, i) => { e.rotation.set(-0.05 + j(1.7 + i) * 0.1, (i ? -1 : 1) * 0.1 + j(2) * 0.12, 0); e.scale.setScalar(0.84 + op * 0.12); }); this.n.forEach((o, i) => { const s = i ? 1 : -1, h = smooth(0.2 + i * 0.07, 0.27 + i * 0.07, t); o.visible = h > 0; const w = Math.min(0.42, 0.34 * Math.max(0.62, innerWidth / innerHeight)); o.position.set(s * lerp(0.7, w, h), -0.06 - i * 0.05, 0.2 - (1 - h) * 0.2); o.rotation.set(0, s * -0.25, s * -0.25); if (h >= 1 && this.f < 2 + i) { this.f = 2 + i; A.sfx('bang', null, 0.6); } });
    if (t > 0.9) { this.black(1); this.m.visible = false; } if (t > 1.3) { this.stop(); this.o.fin?.(); } return t > 0.1 && t < 0.9 ? 0.55 : 0;
  }
  vez(n, f) { if (this.b < n) { this.b = n; f(); } }
  /** Acomoda la cara: distancia, qué tan abierta, giro */
  pon(z, op, roll, t, j = 0) {
    const r = (k) => (Math.sin(t * 71 * k) + Math.sin(t * 113 * k + 1)) * 0.5 * j; this.m.position.set(r(1) * 0.012, op * (Math.abs(roll) > 2 ? -0.055 : 0.055) + r(1.3) * 0.012, -z); this.h.rotation.set(-0.12 * op + r(0.7) * 0.05, r(0.9) * 0.05, roll + r(1.1) * 0.06); this.h.scale.setScalar(1); this.j.rotation.x = op * 0.8; this.j.position.y = -0.06 - op * 0.17; this.s.scale.set(1, 0.03 + op * 0.27, 1); this.g.scale.y = 0.3 + op * 1.5; this.l.visible = op > 0.7; this.l.position.set(0, -0.13 - op * 0.04, 0.07); this.l.rotation.z = t * 5; this.e.forEach((e, i) => { e.position.set((i ? 1 : -1) * 0.079, 0.045, 0.128); e.rotation.set(0, (i ? -1 : 1) * 0.08, 0); e.scale.setScalar(0.86 + op * 0.1); }); for (const o of this.n) o.visible = false;
  }
  fina(t, a, b) { if (t > a) { this.black(1); this.m.visible = false; } if (t > b) { this.stop(); this.o.fin?.(); } }
  /** Se va la imagen. Cuando vuelve, ya estaba ahí. No grita: te mira. */
  lento(t, fl) {
    if (t < 1) { this.vez(1, () => A.sfx('powerdown', null, 0.35)); this.black(1); this.m.visible = false; return 0; } if (t < 3.15) this.black(0);
    this.m.visible = t < 3.15; const g = smooth(2.75, 2.86, t), q = smooth(1, 2.7, t); this.u.k.value = (this.o.k ?? 1) * lerp(lerp(0.16, 0.6, q), 1, g); this.pon(lerp(lerp(1.05, 0.66, q), 0.3, g), g, lerp(0.05, 0.42, q) * (1 - g), t, g * (fl ? 0.4 : 1)); this.e.forEach((e) => { e.rotation.y += Math.sin(t * 2.2) * 0.16 * (1 - g); });
    this.vez(2, () => A.sfx('rattle', null, 1.1)); if (t > 1.9) this.vez(3, () => A.whisper('wh3', 0, 1.1)); if (t > 2.75) this.vez(4, () => { A.sfx('growl', null, 2); A.sfx('boom', null, 1.5); A.sfx('crack', null, 1.6); A.sfx('sting', null, 0.9); }); this.fina(t, 3.15, 3.5); return g * 0.6;
  }
  /** Dos manos te tapan el visor desde atrás. Silencio. Al quitarse, hay alguien de cabeza. */
  manos(t, fl) {
    const c = smooth(0.1, 0.6, t), v = t > 2.1; if (!v) { this.h.visible = false; this.m.visible = t < 0.85; this.m.position.set(0, 0, -0.5); this.n.forEach((o, i) => { const s = i ? 1 : -1; o.visible = true; o.position.set(s * lerp(0.62, 0.1, c), -0.03 - i * 0.03, 0.14); o.rotation.set(0, s * -0.1, s * -0.2); }); this.vez(1, () => A.sfx('scrape', null, 1.2)); if (t > 0.5) this.vez(2, () => { A.sfx('bang', null, 0.9); A.sfx('suit', null, 1.5); }); if (t > 0.8) { this.black(1); } if (t > 1.15) this.vez(3, () => A.whisper('wh2', 1, 1.1)); return t > 0.45 && t < 0.6 ? 0.3 : 0; }
    this.h.visible = true; if (t < 2.7) { this.black(0); this.m.visible = true; } this.u.k.value = this.o.k ?? 1; this.vez(4, () => { A.scare(1.1); A.sfx('crack', null, 1.3); }); this.pon(lerp(0.75, 0.42, smooth(2.1, 2.25, t)), smooth(2.1, 2.3, t), PI + Math.sin(t * 9) * 0.08, t, fl ? 0.4 : 1); this.fina(t, 2.7, 3.05); return 0.5;
  }
  /** La cinta salta: en cada corte está más cerca. Con «menos destellos», solo se acerca. */
  cinta(t, fl) {
    const n = Math.min(3, Math.floor(t / 0.55)), q = t % 0.55, on = n > 2 || fl || q > 0.25; this.black(on ? 0 : 1); this.m.visible = on; const z = fl ? lerp(3, 0.42, smooth(0, 1.75, t)) : [3.2, 1.8, 1, 0.4][n], op = n > 2 ? smooth(1.65, 1.78, t) : 0; this.u.k.value = (this.o.k ?? 1) * (n > 2 ? 1 : 0.5); this.pon(z, op, [0.1, -0.35, 0.7, 0][n], t, op * (fl ? 0.4 : 1));
    for (let i = 0; i < 3; i++) if (t > i * 0.55 + 0.25) this.vez(i + 1, () => { A.sfx('sw', null, 1.3); A.sfx('click', null, 1.5); }); if (t > 1.66) this.vez(5, () => { A.sfx('shriek', null, 1.5); A.sfx('boom', null, 1.6); A.sfx('rew', null, 0.8); }); this.fina(t, 2.25, 2.6); return op * 0.6;
  }
  /** Suena como si fuera a pasar… y no pasa nada. Luego sí. */
  nada(t) { this.m.visible = false; this.vez(1, () => A.sfx('rattle', null, 1.2)); if (t > 0.7) this.vez(2, () => A.sfx('step', null, 1)); return 0; }
  /** Algo tapa la cámara. Es un ojo. */
  ojo(t) {
    this.m.visible = true; for (const e of this.h.children) e.visible = e === this.gran; for (const o of this.n) o.visible = false; this.h.rotation.set(0, 0, 0); this.h.scale.setScalar(1); const e = this.gran, k = t < 0.5 ? 0 : t < 1 ? 1 : -0.7; this.m.position.set(0, 0, 0); e.position.set(0, 0, -0.135 + smooth(0, 1.6, t) * 0.02); e.scale.setScalar(1.25); this.ex = lerp(this.ex || 0, k, 0.3); e.rotation.set(Math.sin(t * 3) * 0.05, this.ex * 0.35, 0); this.u.k.value = (this.o.k ?? 1) * lerp(0.1, 0.8, smooth(0.1, 0.8, t));
    this.vez(1, () => A.sfx('rattle', null, 1.3)); if (t > 0.5) this.vez(2, () => A.sfx('hb', null, 1.3, 1)); if (t > 1) this.vez(3, () => A.sfx('hb', null, 1.4, 1)); if (t > 1.64) this.u.k.value = this.o.k ?? 1; return 0;
  }
}

/** Llaves que se asoman: salen despacio de la esquina, te miran y se esconden cuando las enfocas. Nunca atacan desde ahí. */
export class Asoma {
  /** m: figuras; y: a qué altura quedan los pies de cada una */
  constructor(m, alto = m.map(() => 0)) { this.ms = m; this.alto = alto; for (const q of m) { q.rotation.order = 'YXZ'; q.visible = false; } this.reset(); }
  reset(cd = 12) { this.i = 0; this.n = 0; this.cd = cd; this.st = 0; this.t = 0; this.m = null; this.last = null; for (const q of this.ms) q.visible = false; }
  get on() { return this.st > 0; }
  hide() { if (this.m) this.m.visible = false; this.st = 0; this.m = null; }
  /** w: { p, look, ok, find, cd:[min,max] }. find() da { x0,z0,x1,z1,y0,y1,roll } o null */
  update(dt, w) {
    const P = w.p; if (!this.st) { if (!w.ok || (this.cd -= dt) > 0) return null; const s = w.find(); if (!s) { this.cd = 0.4; return null; } this.s = s; this.m = this.ms[this.i % this.ms.length]; this.a = this.alto[this.i % this.ms.length]; this.i++; this.st = 1; this.t = this.mir = this.k = 0; A.peek({ x: s.x1, y: 1.8, z: s.z1 }); }
    const s = this.s, m = this.m, dx = s.x1 - P.x, dz = s.z1 - P.z, d = Math.hypot(dx, dz) || 1, dot = (dx * w.look.x + dz * w.look.z) / (d * (Math.hypot(w.look.x, w.look.z) || 1)); this.t += dt; let r = null;
    if (this.st === 1) { this.k = smooth(0, 1.5, this.t); if (this.t > 1.5) { this.st = 2; this.t = 0; } } if (this.st < 3 && this.k > 0.35) { if (dot > 0.95) this.mir += dt; if (this.mir > 1 || d < (w.min ?? 4) || (this.st === 2 && this.t > 8) || !w.ok) { this.st = 3; this.t = 0; this.k0 = this.k; if (this.mir > 0.1) { A.sfx('skitter', { x: s.x0, y: 1, z: s.z0 }, 0.9); r = 'huye'; } } }
    if (this.st === 3) { this.k = this.k0 * (1 - smooth(0, 0.17, this.t)); if (this.t > 0.18) { this.hide(); this.n++; this.last = s; const [a, b] = w.cd || [15, 27]; this.cd = a + Math.random() * (b - a); return 'fin'; } }
    const k = this.k, tw = this.st === 2 && Math.sin(this.t * 3.1) > 0.93 ? 0.09 : 0; m.visible = true; m.position.set(lerp(s.x0, s.x1, k), this.a + lerp(s.y0 || 0, s.y1 || 0, k), lerp(s.z0, s.z1, k)); m.rotation.set(0.1 * k, Math.atan2(-dx, -dz), (s.roll || 0) * k + tw); return r;
  }
}
/** Escondite detrás de una roca, un coche… L: [{ x, z, r, h }]; h es lo que mide de alto, y el suelo ahí */
export function tras(p, look, L, a = 6, b = 24, dMin = 0.8) {
  let B = null, bs = 0; const n = Math.hypot(look.x, look.z) || 1; for (const o of L) { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d < a || d > b) continue; const c = (dx * look.x + dz * look.z) / (d * n); if (c < dMin) continue; const s = c + 0.25 - Math.abs(d - (a + b) / 2.4) * 0.012 + Math.random() * 0.06; if (s > bs) { bs = s; B = [o, dx / d, dz / d]; } }
  if (!B) return null; const [o, ux, uz] = B, q = Math.random() < 0.5 ? -1 : 1, x = o.x + ux * o.r * 0.55, z = o.z + uz * o.r * 0.55, y1 = (o.y || 0) + Math.min(0, (o.h ?? 2) - 2.15), e = o.r + 0.05; return { x0: x, z0: z, y0: y1 - 0.9, x1: x - uz * q * e, z1: z + ux * q * e, y1, roll: q * -0.3 };
}
/** Lado hacia el que se inclina quien va de a → b visto desde p */
export const lado = (p, a, b, k = 0.34) => { const y = Math.atan2(p.x - b.x, p.z - b.z), s = (b.x - a.x) * Math.cos(y) - (b.z - a.z) * Math.sin(y); return s > 0 ? -k : k; };
