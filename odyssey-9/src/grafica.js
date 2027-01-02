// Piezas gráficas compartidas: superficies subdivididas, barniz, sombras en cascada, partículas suaves, charcos y resortes.
import * as THREE from 'three';
import { clamp } from './util.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = THREE.ShaderChunk;
const cambia = (k, a, b) => { if (!C[k].includes(a)) throw new Error('Cambió el shader ' + k); C[k] = C[k].replace(a, b); };

/* ---------- Sombras en cascada ----------
   Cada escena puede tener varias luces direccionales iguales con sombra, de la más cercana a la más lejana.
   Cada pixel usa la primera que lo cubre y se mezcla con la siguiente en el borde. Con una sola luz no cambia nada. */
cambia('lights_fragment_begin', 'DirectionalLight directionalLight;', 'DirectionalLight directionalLight; float csK = 1.0;');
cambia('lights_fragment_begin', 'getDirectionalLightInfo( directionalLight, directLight );', `getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS ) && ( NUM_DIR_LIGHT_SHADOWS > 1 )
		{ float csW = csK;
		#if UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS - 1
		vec3 csQ = vDirectionalShadowCoord[ i ].xyz; csQ = min( csQ, 1.0 - csQ ); csW *= smoothstep( 0.01, 0.09, min( csQ.x, csQ.y ) ) * step( 0.0, csQ.z );
		#endif
		csK -= csW; directLight.color *= csW; directLight.visible = directLight.visible && csW > 0.002; }
		#endif`);
/* El canal alfa de la imagen guarda cuánto refleja cada superficie opaca (1 = nada). Lo leen los reflejos en espacio de pantalla. */
cambia('dithering_fragment', '#ifdef DITHERING', `#if defined( STANDARD ) && defined( OPAQUE )
	{ float rfl = ( 1.0 - smoothstep( 0.1, 0.55, roughnessFactor ) ) * mix( 0.4, 1.0, metalnessFactor );
	#ifdef USE_CLEARCOAT
	rfl = max( rfl, material.clearcoat * 0.55 );
	#endif
	gl_FragColor.a = 1.0 - clamp( rfl, 0.0, 1.0 ) * 0.95; }
#endif
#ifdef DITHERING`);

export class Cascada {
  constructor(s, color, k = 1, { r = [7, 20, 52], m = [1024, 1024, 1024], cada = [1, 3, 6] } = {}) {
    this.position = V3(0, 20, 0); this.target = { position: V3() }; this.r = r; this.cada = cada; this.n = 0; this.a = V3(); this.b = V3(); this.d = V3(); this.q = V3();
    this.l = r.map((R, i) => { const l = new THREE.DirectionalLight(color, k), h = l.shadow; l.castShadow = true; h.mapSize.set(m[i], m[i]); Object.assign(h.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 2 * (R + 34) }); h.bias = -0.0008; h.normalBias = 0.04 + R * 0.004; h.autoUpdate = false; h.needsUpdate = true; l.userData.c = V3(1e9, 0, 0); s.add(l, l.target); return l; });
  }
  get intensity() { return this.l[0].intensity; }
  set intensity(v) { for (const l of this.l) l.intensity = v; }
  /** Centra cada cascada delante de la cámara, pegada a la rejilla de su mapa para que las sombras no tiemblen. lento: cuántas veces menos se redibujan */
  sigue(cam, lento = 1) {
    const d = this.d.copy(this.position).sub(this.target.position).normalize(), x = this.a.set(0, 1, 0).cross(d).normalize(), y = this.b.copy(d).cross(x), e = cam.matrixWorld.elements, fl = Math.hypot(e[8], e[10]) || 1; this.n++;
    this.l.forEach((l, i) => {
      const R = this.r[i], t = (2 * R) / l.shadow.mapSize.x, q = this.q.set(e[12] - (e[8] / fl) * R * 0.66, 0, e[14] - (e[10] / fl) * R * 0.66), far = q.distanceTo(l.userData.c) > R * 0.5; if (!far && (this.n + i) % (this.cada[i] * lento)) return;
      l.userData.c.copy(q); q.y = e[13] - 1.6; const u = Math.round(q.dot(x) / t) * t, v = Math.round(q.dot(y) / t) * t, w = q.dot(d); l.target.position.set(0, 0, 0).addScaledVector(x, u).addScaledVector(y, v).addScaledVector(d, w); l.position.copy(l.target.position).addScaledVector(d, R + 34); l.shadow.needsUpdate = true;
    });
  }
}

/* ---------- Superficies subdivididas (Catmull-Clark) ---------- */
/** v: puntos, f: caras de 4, filo: { 'a,b': n } aristas que siguen duras n niveles */
export function subdivide({ v, f, filo = {} }, n = 2, uv = 0.5) {
  let E = new Map(Object.entries(filo)); const key = (a, b) => (a < b ? a + ',' + b : b + ',' + a);
  for (let s = 0; s < n; s++) {
    const N = v.map((p) => [...p]), fp = [], ed = new Map(), vf = v.map(() => []), ve = v.map(() => []), F = [];
    f.forEach((q, i) => { const c = [0, 1, 2].map((k) => q.reduce((a, j) => a + v[j][k], 0) / q.length); fp.push(N.push(c) - 1); q.forEach((a, j) => { const b = q[(j + 1) % q.length], k = key(a, b); vf[a].push(i); if (!ed.has(k)) { ed.set(k, { a, b, f: [], s: +(E.get(k) || 0) }); ve[a].push(k); ve[b].push(k); } ed.get(k).f.push(i); }); });
    const E2 = new Map(); for (const [k, e] of ed) { const A = v[e.a], B = v[e.b], duro = e.s > 0 || e.f.length < 2; e.p = N.push([0, 1, 2].map((i) => (duro ? (A[i] + B[i]) / 2 : (A[i] + B[i] + N[fp[e.f[0]]][i] + N[fp[e.f[1]]][i]) / 4))) - 1; e.d = duro; if (e.s > 1) { E2.set(key(e.a, e.p), e.s - 1); E2.set(key(e.b, e.p), e.s - 1); } void k; }
    v.forEach((p, i) => { const L = ve[i].map((k) => ed.get(k)), D = L.filter((e) => e.d), m = L.length; if (!m || D.length > 2) return; N[i] = [0, 1, 2].map((k) => { if (D.length === 2) return (6 * p[k] + v[D[0].a === i ? D[0].b : D[0].a][k] + v[D[1].a === i ? D[1].b : D[1].a][k]) / 8; const fa = vf[i].reduce((a, j) => a + N[fp[j]][k], 0) / vf[i].length, ra = L.reduce((a, e) => a + (v[e.a][k] + v[e.b][k]) / 2, 0) / m; return (fa + 2 * ra + (m - 3) * p[k]) / m; }); });
    f.forEach((q, i) => q.forEach((a, j) => F.push([a, ed.get(key(a, q[(j + 1) % q.length])).p, fp[i], ed.get(key(q[(j + q.length - 1) % q.length], a)).p]))); v = N; f = F; E = E2;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(v.flatMap(([x, y, z]) => [(x + y * 0.4) * uv, (z + y) * uv]), 2)); g.setIndex(f.flatMap(([a, b, c, d]) => [a, b, c, a, c, d])); g.computeVertexNormals(); return g;
}
/** Une secciones cerradas (todas con los mismos puntos, número par) y tapa los extremos */
export function tubo(S, filo = 0) {
  const n = S[0].length, v = S.flat(), f = [], e = {}; for (let i = 0; i + 1 < S.length; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + ((j + 1) % n); f.push([a, b, b + n, a + n]); }
  const tapa = (o, inv) => { for (let j = 0; j < n / 2 - 1; j++) { const q = [o + j, o + j + 1, o + n - 2 - j, o + n - 1 - j]; f.push(inv ? q : q.reverse()); } }; tapa(0, false); tapa((S.length - 1) * n, true);
  if (filo) for (const o of [0, (S.length - 1) * n]) for (let j = 0; j < n; j++) { const a = o + j, b = o + ((j + 1) % n); e[a < b ? a + ',' + b : b + ',' + a] = filo; } return { v, f, filo: e };
}
/** Cojín: una caja que se infla al subdividirse */
export const cojin = (w, h, d, n = 3, filo = 0) => { const s = (z, k) => [[-w * k, -h * k, z], [w * k, -h * k, z], [w * k, h * k, z], [-w * k, h * k, z]].map((p) => p.map((q, i) => (i < 2 ? q / 2 : q))); return subdivide(tubo([s(-d / 2, 1), s(-d / 6, 1.05), s(d / 6, 1.05), s(d / 2, 1)], filo), n); };

/** Pintura con capa de barniz */
export const barniz = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: 1.6, ...o });

/* ---------- Charcos: partes lisas del suelo que sí reflejan ---------- */
export function charcos(mat, { esc = 0.3, corte = 0.6, tinte = 0.35 } = {}) {
  const f = (x) => x.toFixed(4); mat.onBeforeCompile = (s) => {
    s.vertexShader = 'varying vec3 vCh; varying float vCy;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vCh = (modelMatrix * vec4(transformed, 1.)).xyz; vCy = normal.y;');
    s.fragmentShader = `varying vec3 vCh; varying float vCy; float ch2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float chn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ch2(i),ch2(i+vec2(1,0)),f.x),mix(ch2(i+vec2(0,1)),ch2(i+vec2(1,1)),f.x),f.y);}\n` + s.fragmentShader
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n float chw = smoothstep(${f(corte)}, ${f(corte + 0.07)}, chn(vCh.xz*${f(esc)})*.7+chn(vCh.xz*${f(esc * 3.7)}+7.)*.3) * smoothstep(.9,.985,vCy); roughnessFactor = mix(roughnessFactor, .06, chw); diffuseColor.rgb *= mix(1., ${f(tinte)}, chw);`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(mix(normal, normalize(vNormal), chw*.94));');
  }; mat.customProgramCacheKey = () => 'charco' + esc + corte + tinte; return mat;
}

/* ---------- Partículas suaves ----------
   Humo y polvo que se desvanecen al tocar paredes y suelo. Viven en su propia escena: se dibujan después, leyendo la profundidad. */
export class Suaves {
  constructor(s, n) {
    this.sc = new THREE.Scene(); this.n = n; const g = new THREE.InstancedBufferGeometry(), at = (k, c) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * c), c); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; };
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.iP = at('iP', 4); this.iC = at('iC', 4); this.g = g;
    this.u = { tD: { value: null }, uRes: { value: new THREE.Vector2() }, uAB: { value: new THREE.Vector2() } };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: 'attribute vec4 iP,iC;varying vec2 q;varying vec4 c;varying float z;void main(){q=position.xy;c=iC;float a=iC.w*6.283,s=sin(a),k=cos(a);vec4 p=viewMatrix*vec4(iP.xyz,1.);p.xy+=mat2(k,s,-s,k)*q*iP.w*.5;z=-p.z;gl_Position=projectionMatrix*p;}',
      fragmentShader: 'precision highp float;uniform sampler2D tD;uniform vec2 uRes,uAB;varying vec2 q;varying vec4 c;varying float z;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float r=length(q);if(r>1.)discard;float d=texture2D(tD,gl_FragCoord.xy/uRes).x*2.-1.,w=uAB.y/(d+uAB.x),s=clamp((w-z)/.9,0.,1.)*smoothstep(.25,1.5,z);float a=n(q*2.2+c.w*37.)*.65+n(q*5.+c.w*91.)*.35;gl_FragColor=vec4(c.rgb*s*(1.-r)*(1.-r)*(.35+1.5*a),0.);}' })); m.frustumCulled = false; this.sc.add(m);
    this.l = Array.from({ length: n }, () => { const o = { userData: { l: 0, v: V3() }, position: V3(), s: 1, scale: { setScalar: (k) => { o.s = k; } }, material: { opacity: 0, color: new THREE.Color() }, visible: false, g: Math.random() }; return o; }); s.userData.suave = this;
  }
  /** Devuelve cuántas hay a la vista */
  listo(cam, tD, w, h) {
    let n = 0; for (const o of this.l) { if (!o.visible || o.material.opacity < 0.004) continue; const { x, y, z } = o.position, c = o.material.color, k = o.material.opacity; this.iP.array.set([x, y, z, o.s], n * 4); this.iC.array.set([c.r * k, c.g * k, c.b * k, o.g], n * 4); n++; }
    this.g.instanceCount = n; if (!n) return 0; this.iP.needsUpdate = this.iC.needsUpdate = true; this.u.tD.value = tD; this.u.uRes.value.set(w, h); const e = cam.projectionMatrix.elements; this.u.uAB.value.set(e[10], e[14]); return n;
  }
}

/* ---------- Resortes ---------- */
/** Resorte amortiguado: k rigidez, a amortiguación (1 = sin rebote) */
export class Resorte {
  constructor(k = 90, a = 0.5, x = 0) { this.k = k; this.a = a; this.x = x; this.v = 0; }
  paso(t, dt) { const n = Math.max(1, Math.ceil(dt * 120)), h = Math.min(dt, 0.1) / n, c = 2 * this.a * Math.sqrt(this.k); for (let i = 0; i < n; i++) { this.v += ((t - this.x) * this.k - this.v * c) * h; this.x += this.v * h; } return this.x; }
  pon(x) { this.x = x; this.v = 0; }
}
export class Resorte3 {
  constructor(k, a) { this.e = [0, 1, 2].map(() => new Resorte(k, a)); this.p = V3(); }
  paso(t, dt) { return this.p.set(this.e[0].paso(t.x, dt), this.e[1].paso(t.y, dt), this.e[2].paso(t.z, dt)); }
  pon(t) { this.e[0].pon(t.x); this.e[1].pon(t.y); this.e[2].pon(t.z); this.p.copy(t); }
}

const a1 = V3(), a2 = V3();
/** Haz de luz visible a partir de un foco de la escena */
export const haz = (l, k) => { l.updateWorldMatrix(true, false); l.target.updateWorldMatrix(true, false); const p = a1.setFromMatrixPosition(l.matrixWorld).clone(), d = a2.setFromMatrixPosition(l.target.matrixWorld).sub(p).normalize().clone(); return { p, d, k: k * clamp(l.intensity / 10), c: Math.cos(l.angle) }; };
