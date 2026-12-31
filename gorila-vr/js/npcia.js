// Crea un NPC a partir de una foto o un video: tocas al personaje, la IA lo recorta,
// se infla en 3D y, si viene de un video, conserva su movimiento.
import * as T from 'three';
import { SALIDA, LIN } from './brillo.js';
const $ = i => document.getElementById(i), base = new URL('../lib/manos/', import.meta.url).href;
const COL = 4, FIL = 3, MAXC = COL * FIL, CEL = 256, G = 64;

let seg;
async function modelo() {
  if (seg) return seg; const { InteractiveSegmenter } = await import(base + 'vision_bundle.mjs');
  return seg = await InteractiveSegmenter.createFromOptions({ wasmLoaderPath: base + 'vision_wasm_internal.js', wasmBinaryPath: base + 'vision_wasm_internal.wasm' }, { baseOptions: { modelAssetPath: base + 'recorte.tflite', delegate: 'CPU' }, outputCategoryMask: false, outputConfidenceMasks: true });
}
// Máscara del personaje tocado (sólo la mancha conectada al punto).
export async function recortar(lienzo, x, y) {
  const s = await modelo(), W = lienzo.width, H = lienzo.height; let A;
  s.segment(lienzo, { keypoint: { x, y } }, r => { A = Float32Array.from(r.confidenceMasks[0].getAsFloat32Array()); });
  const M = new Uint8Array(W * H); let ini = Math.min(H - 1, y * H | 0) * W + Math.min(W - 1, x * W | 0);
  if (A[ini] < 0.5) { let m = 1e9; for (let i = 0; i < A.length; i += 3) if (A[i] > 0.5) { const d = (i % W - x * W) ** 2 + ((i / W | 0) - y * H) ** 2; if (d < m) { m = d; ini = i; } } if (m > (W * 0.12) ** 2) return null; }
  const cola = [ini]; M[ini] = 1; let n = 1, x0 = W, x1 = 0, y0 = H, y1 = 0, sx = 0, sy = 0;
  while (cola.length) { const c = cola.pop(), i = c % W, j = c / W | 0; x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); sx += i; sy += j; for (const e of [i ? c - 1 : -1, i < W - 1 ? c + 1 : -1, c - W, c + W]) if (e >= 0 && e < M.length && !M[e] && A[e] > 0.4) { M[e] = 1; n++; cola.push(e); } }
  if (n < W * H * 0.002) return null; return { A, M, W, H, n, x0, x1, y0, y1, cx: sx / n / W, cy: sy / n / H };
}

// Cuadros recortados → atlas de color + atlas de grosor
export function atlas(cuadros) {
  const N = cuadros.length, lado = Math.max(...cuadros.map(({ r }) => Math.max(r.x1 - r.x0, r.y1 - r.y0))) * 1.06, alto = Math.max(...cuadros.map(({ r }) => r.y1 - r.y0)) / lado;
  const c = document.createElement('canvas'); c.width = COL * CEL; c.height = FIL * CEL; const x = c.getContext('2d', { willReadFrequently: true }), P = new Uint8Array(COL * G * FIL * G);
  const t = document.createElement('canvas'); t.width = t.height = CEL; const tx = t.getContext('2d', { willReadFrequently: true });
  cuadros.forEach(({ img, r }, k) => {
    const m = document.createElement('canvas'); m.width = r.W; m.height = r.H; const mx = m.getContext('2d'), d = mx.createImageData(r.W, r.H); for (let i = 0; i < r.M.length; i++) d.data[i * 4 + 3] = r.M[i] ? Math.min(255, Math.max(0, (r.A[i] - 0.3) * 425)) : 0; mx.putImageData(d, 0, 0);
    const ox = (r.x0 + r.x1) / 2 - lado / 2, oy = r.y1 + lado * 0.03 - lado, e = CEL / lado; tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, CEL, CEL);
    tx.drawImage(img, -ox * e, -oy * e, r.W * e, r.H * e); tx.globalCompositeOperation = 'destination-in'; tx.drawImage(m, -ox * e, -oy * e, r.W * e, r.H * e);
    x.drawImage(t, (k % COL) * CEL, (k / COL | 0) * CEL);
    // grosor: qué tan lejos queda cada punto del borde
    const a = tx.getImageData(0, 0, CEL, CEL).data, D = new Float32Array(G * G), q = CEL / G; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) D[j * G + i] = a[((j * q + 2 | 0) * CEL + (i * q + 2 | 0)) * 4 + 3] > 127 ? 1e3 : 0;
    const ve = (i, j) => i < 0 || j < 0 || i >= G || j >= G ? 0 : D[j * G + i];
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) if (D[j * G + i]) D[j * G + i] = Math.min(ve(i - 1, j) + 1, ve(i, j - 1) + 1, ve(i - 1, j - 1) + 1.41, ve(i + 1, j - 1) + 1.41);
    for (let j = G - 1; j >= 0; j--) for (let i = G - 1; i >= 0; i--) if (D[j * G + i]) D[j * G + i] = Math.min(D[j * G + i], ve(i + 1, j) + 1, ve(i, j + 1) + 1, ve(i + 1, j + 1) + 1.41, ve(i - 1, j + 1) + 1.41);
    let B = D.map(v => Math.sqrt(Math.min(v, 14) / 14)); for (let v = 0; v < 2; v++) { const C = B.slice(); for (let j = 1; j < G - 1; j++) for (let i = 1; i < G - 1; i++) { const o = j * G + i; if (D[o]) B[o] = (C[o] * 2 + C[o - 1] + C[o + 1] + C[o - G] + C[o + G]) / 6; } }
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) P[((k / COL | 0) * G + j) * COL * G + (k % COL) * G + i] = B[j * G + i] * 255;
  });
  const col = new T.CanvasTexture(c); col.flipY = false; col.generateMipmaps = false; col.minFilter = T.LinearFilter; const alt = new T.DataTexture(P, COL * G, FIL * G, T.RedFormat); alt.magFilter = alt.minFilter = T.LinearFilter; alt.unpackAlignment = 1; alt.needsUpdate = true;
  return { col, alt, N, alto };
}

// Dos caras infladas que se tocan en el borde. Mira hacia -z.
export const TALLA = 1.25;
let geo;
function geometria() {
  if (geo) return geo; const n = 40, p = [], u = [], l = [], ix = [];
  for (const s of [1, -1]) { const b = p.length / 3; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { p.push((0.5 - i / n) * TALLA, (1 - j / n) * TALLA, 0); u.push(i / n, j / n); l.push(s); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = b + j * (n + 1) + i; ix.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } }
  geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); geo.setAttribute('cara', new T.Float32BufferAttribute(l, 1)); geo.setIndex(ix); geo.computeBoundingSphere(); return geo;
}
export function malla(at) {
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: { col: { value: at.col }, alt: { value: at.alt }, k: { value: 0 }, tinte: { value: new T.Color(0) }, paso: { value: 0 } },
    vertexShader: `attribute float cara;uniform sampler2D alt;uniform float k,paso;varying vec2 u,c;varying float g;
      void main(){u=uv;c=vec2(mod(k,${COL}.),floor(k/${COL}.));vec2 q=(c+clamp(uv,.012,.988))/vec2(${COL}.,${FIL}.);g=texture2D(alt,q).r;vec3 p=position;p.z-=cara*g*.17;
      float pie=smoothstep(.5,1.,uv.y);p.z+=pie*sin(paso)*sign(p.x)*.13;p.x+=sin(paso*.5)*.05*(1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `${LIN}uniform sampler2D col;uniform vec3 tinte;varying vec2 u,c;varying float g;
      void main(){vec4 t=texture2D(col,(c+clamp(u,.004,.996))/vec2(${COL}.,${FIL}.));if(t.a<.5)discard;gl_FragColor=vec4(lin(t.rgb/t.a*(.72+.36*g)+tinte),1.);${SALIDA}}`
  });
  mat.premultipliedAlpha = false; const m = new T.Mesh(geometria(), mat); m.frustumCulled = false; return m;
}

// ---------- Pantalla para elegir al personaje ----------
let fuente, url, sel, punto, ocupado = false, alCrear;
const txt = t => { $('npc-t').textContent = t; };
const cuadro = (max = 640) => { const w = fuente.videoWidth || fuente.naturalWidth, h = fuente.videoHeight || fuente.naturalHeight, e = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * e); c.height = Math.round(h * e); c.getContext('2d', { willReadFrequently: true }).drawImage(fuente, 0, 0, c.width, c.height); return c; };
const buscarT = t => new Promise(ok => { const l = setTimeout(ok, 3000); fuente.onseeked = () => { clearTimeout(l); ok(); }; fuente.currentTime = t; });
function pintar() {
  const c = cuadro(), v = $('npc-c'); v.width = c.width; v.height = c.height; const x = v.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0);
  if (sel) { const d = x.getImageData(0, 0, v.width, v.height), D = d.data; for (let i = 0; i < sel.M.length; i++) if (!sel.M[i]) { D[i * 4] = D[i * 4] * 0.25 + 150; D[i * 4 + 1] = D[i * 4 + 1] * 0.25 + 45; D[i * 4 + 2] = D[i * 4 + 2] * 0.25 + 10; } x.putImageData(d, 0, 0); }
  $('npc-crear').disabled = !sel;
}
export async function abrir(archivo, listo) {
  cerrar(); alCrear = listo; url = URL.createObjectURL(archivo); $('npc').hidden = false; txt('Abriendo…'); const foto = archivo.type.startsWith('image/');
  try {
    if (foto) { fuente = new Image(); fuente.src = url; await fuente.decode(); }
    else { const v = fuente = document.createElement('video'); v.muted = v.playsInline = true; v.preload = 'auto'; v.src = url; await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = no; setTimeout(no, 25000); }); await v.play().catch(() => {}); v.pause(); await buscarT(0.01); }
  } catch { txt('No pude abrir ese archivo. Prueba con otro (MP4, JPG o PNG).'); return; }
  $('npc-r').hidden = $('npc-parte').hidden = foto; $('npc-r').max = fuente.duration || 0; $('npc-r').value = 0; sel = null; pintar(); txt(foto ? 'Toca a la persona, animal o cosa que quieres convertir en NPC.' : 'Elige un momento con la barra y toca al personaje.');
}
export function cerrar() { $('npc').hidden = true; fuente?.pause?.(); if (url) URL.revokeObjectURL(url); fuente = url = sel = null; ocupado = false; }
$('npc-r').oninput = async e => { if (ocupado) return; ocupado = true; await buscarT(+e.target.value); if (!fuente) return; sel = null; pintar(); ocupado = false; if (Math.abs(fuente.currentTime - $('npc-r').value) > 0.05) $('npc-r').oninput(e); };
$('npc-c').onclick = async e => {
  if (ocupado || !fuente) return; ocupado = true; const b = e.target.getBoundingClientRect(), f = fuente; punto = [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; txt('La IA está recortando…'); await new Promise(r => setTimeout(r, 40));
  try { const r = await recortar(cuadro(), ...punto); if (fuente !== f) return; sel = r; pintar(); txt(sel ? 'Si el recorte está bien, crea el NPC. Si no, toca otra parte.' : 'Ahí no encontré un personaje. Toca más al centro de él.'); } catch (err) { console.error(err); txt('No se pudo cargar la IA de recorte. Revisa tu conexión.'); }
  ocupado = false;
};
$('npc-parte').onclick = async () => { if (ocupado || !fuente?.videoWidth) return; ocupado = true; await buscarT(Math.min(+$('npc-r').value + 1, fuente.duration - 0.05)); $('npc-r').value = fuente.currentTime; sel = null; pintar(); ocupado = false; };
$('npc-crear').onclick = async () => {
  if (!sel || ocupado) return; ocupado = true; const f = fuente, cu = [{ img: cuadro(), r: sel }];
  try {
    if (f.videoWidth) {
      const t0 = f.currentTime; let x = sel.cx, y = sel.cy; [x, y] = punto;
      for (let i = 1; i < MAXC && t0 + i / 8 < f.duration - 0.03; i++) {
        txt(`Copiando su movimiento: ${Math.round(i / MAXC * 100)}%`); await buscarT(t0 + i / 8); if (fuente !== f) return; const c = cuadro(), a = cu.at(-1).r, r = await recortar(c, x, y);
        if (!r || r.n < a.n * 0.55 || r.n > a.n * 1.8) break; // lo perdió: me quedo con lo que hay
        x += r.cx - a.cx; y += r.cy - a.cy; cu.push({ img: c, r });
      }
    }
    txt('Dándole vida…'); await new Promise(r => setTimeout(r, 30)); const a = atlas(cu), cb = alCrear; const pe = $('npc-p').value; cerrar(); cb(a, pe);
  } catch (e) { console.error(e); txt('Algo falló al crear el NPC. Intenta de nuevo.'); ocupado = false; }
};
$('npc-no').onclick = cerrar;
