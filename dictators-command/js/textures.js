// Texturas procedurales (albedo + normales) y materiales PBR del mundo.
import { THREE, G, fbm, vnoise, clamp, rng } from './core.js';

function cv(n, m = n) { const c = document.createElement('canvas'); c.width = n; c.height = m; return c; }
function tex(c, srgb = true) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
// fn(u,v) -> [r,g,b,altura]
function make(n, fn, str = 2) {
  const c = cv(n), x = c.getContext('2d'), im = x.createImageData(n, n), h = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const r = fn(i / n, j / n), k = (j * n + i) * 4;
    im.data[k] = clamp(r[0]) * 255; im.data[k + 1] = clamp(r[1]) * 255; im.data[k + 2] = clamp(r[2]) * 255; im.data[k + 3] = 255; h[j * n + i] = r[3];
  }
  x.putImageData(im, 0, 0); return { map: tex(c), normalMap: normal(h, n, str) };
}
function normal(h, n, str) {
  const c = cv(n), x = c.getContext('2d'), im = x.createImageData(n, n), a = (i, j) => h[((j + n) % n) * n + (i + n) % n];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const dx = (a(i - 1, j) - a(i + 1, j)) * str, dy = (a(i, j + 1) - a(i, j - 1)) * str, l = 1 / Math.hypot(dx, dy, 1), k = (j * n + i) * 4;
    im.data[k] = (dx * l * .5 + .5) * 255; im.data[k + 1] = (-dy * l * .5 + .5) * 255; im.data[k + 2] = (l * .5 + .5) * 255; im.data[k + 3] = 255;
  }
  x.putImageData(im, 0, 0); return tex(c, false);
}
const g = (v, h = v) => [v, v, v, h];
const edge = (u, n, w) => { const f = (u * n) % 1; return Math.min(f, 1 - f) < w; };

export const MAT = {};
export const TILE = {};
function mat(name, tile, t, o = {}) {
  const { layer, phys, ...rest } = o;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, metalness: 0, ...t, ...rest });
  if (layer) { m.polygonOffset = true; m.polygonOffsetFactor = -layer; m.polygonOffsetUnits = -layer * 6; }
  m.name = name; MAT[name] = m; TILE[name] = tile; return m;
}

export function facade(style, seed) {
  // 8x8 vanos; mapa de color, emisivo (luces nocturnas) y rugosidad
  const N = 512, c = cv(N), e = cv(N), r = cv(N), x = c.getContext('2d'), y = e.getContext('2d'), q = r.getContext('2d'), R = rng(seed), s = N / 8;
  y.fillStyle = '#000'; y.fillRect(0, 0, N, N); q.fillStyle = 'rgb(0,215,0)'; q.fillRect(0, 0, N, N);
  x.fillStyle = style.wall; x.fillRect(0, 0, N, N);
  for (let k = 0; k < 2600; k++) { x.fillStyle = `rgba(${R.ok(.5) ? '0,0,0' : '255,255,255'},${R() * .05})`; x.fillRect(R() * N, R() * N, R() * 14, R() * 5); }
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    const px = i * s + style.mx * s, py = j * s + style.my * s, w = s * (1 - 2 * style.mx), h = s * (1 - style.my - style.mb);
    x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(px - 2, py - 3, w + 4, h + 5);
    const gr = x.createLinearGradient(0, py, 0, py + h), t = R.r(.75, 1.15);
    gr.addColorStop(0, `rgb(${style.gl.map(v => v * t * 1.35 | 0)})`); gr.addColorStop(1, `rgb(${style.gl.map(v => v * t * .7 | 0)})`);
    x.fillStyle = gr; x.fillRect(px, py, w, h);
    if (R.ok(.3)) { x.fillStyle = 'rgba(225,220,205,.35)'; x.fillRect(px, py, w, h * R.r(.2, .7)); }
    x.fillStyle = style.frame; for (let k = 1; k < style.div; k++) x.fillRect(px + w * k / style.div - 1, py, 2, h);
    x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(px - 2, py + h, w + 4, 2);
    q.fillStyle = 'rgb(0,38,0)'; q.fillRect(px, py, w, h);
    if (R.ok(style.lit)) { y.fillStyle = R.pick(['#ffd9a0', '#ffe9c8', '#cfe2ff', '#ffc98a']); y.globalAlpha = R.r(.35, 1); y.fillRect(px, py, w, h); y.globalAlpha = 1; }
  }
  return { map: tex(c), emissiveMap: tex(e), roughnessMap: tex(r, false) };
}

export function initTextures() {
  const W = (u, v, f, o = 4) => fbm(u * f, v * f, o, f);
  mat('concrete', 4, make(256, (u, v) => { const n = W(u, v, 8, 5), s = edge(u, 1, .006) || edge(v, 1, .006); const c = .8 + (n - .5) * .1 + (W(u, v, 40, 2) - .5) * .08 - (s ? .2 : 0); return [c, c * .985, c * .95, n * .5 - (s ? .6 : 0)]; }));
  mat('plaster', 3, make(256, (u, v) => { const n = W(u, v, 24, 3), m = W(u, v, 3, 3); return g(.86 + (n - .5) * .1 + (m - .5) * .1, n * .4); }, 1.2));
  mat('asphalt', 6, make(256, (u, v) => { const n = vnoise(u * 128, v * 128, 128), m = W(u, v, 4, 4), k = Math.abs(W(u + .3, v, 5, 4) - .5) < .008; return g(.24 + (n - .5) * .13 + (m - .5) * .12 - (k ? .1 : 0), n * .5 - (k ? .5 : 0)); }, 1.4), { layer: 2, roughness: .92 });
  mat('pave', 3, make(256, (u, v) => { const n = W(u, v, 16, 4), s = edge(u, 4, .03) || edge(v, 4, .03), t = vnoise(Math.floor(u * 4) + .5, Math.floor(v * 4) + .5, 4); return g(.58 + (n - .5) * .16 + (t - .5) * .12 - (s ? .2 : 0), s ? 0 : .6 + n * .2); }), { layer: 1 });
  mat('paint', 1, {}, { layer: 4, roughness: .7 });
  mat('grass', 3, make(256, (u, v) => { const n = W(u, v, 48, 3), m = W(u, v, 5, 3); return g(.72 + (n - .5) * .75 + (m - .5) * .3, n); }, 3), { layer: 1, roughness: 1 });
  mat('tile', 2, make(256, (u, v) => { const s = edge(u, 4, .02) || edge(v, 4, .02), t = vnoise(Math.floor(u * 4) + .5, Math.floor(v * 4) + .5, 4); return g(.86 + (t - .5) * .07 - (s ? .3 : 0), s ? 0 : .5); }, 1.5), { layer: 2, roughness: .28 });
  mat('marble', 4, make(256, (u, v) => { const w = Math.abs(W(u, v, 4, 5) - .5), s = edge(u, 2, .006) || edge(v, 2, .006); return g(.93 - clamp(.05 - w) * 6 - (s ? .3 : 0), .5); }, .4), { layer: 2, roughness: .16 });
  mat('wood', 2.4, make(256, (u, v) => { const p = Math.floor(v * 6), n = W(u * .4 + p * .37, v, 32, 3), s = edge(v, 6, .025), k = .55 + (n - .5) * .45 - (s ? .3 : 0); return [k, k * .72, k * .48, s ? 0 : .5 + n * .2]; }), { layer: 2, roughness: .5 });
  mat('carpet', 2, make(128, (u, v) => { const n = vnoise(u * 64, v * 64, 64); return g(.72 + (n - .5) * .35, n); }, 2), { layer: 2, roughness: 1 });
  mat('metal', 2, make(256, (u, v) => { const s = edge(u, 1, .012) || edge(v, 1, .012), n = W(u, v * .25, 48, 2), r = Math.hypot((u * 8) % 1 - .5, (v * 8) % 1 - .5) < .09 && (u < .1 || v < .1 || u > .9 || v > .9); return g(.7 + (n - .5) * .16 - (s ? .3 : 0) + (r ? .1 : 0), (s ? 0 : .6) + (r ? .5 : 0)); }), { roughness: .45, metalness: .55 });
  mat('corr', 2, make(128, (u, v) => { const w = Math.sin(u * Math.PI * 16) * .5 + .5, n = W(u, v, 6, 4); return g(.62 + w * .14 + (n - .5) * .16, w); }, 5), { roughness: .55, metalness: .35 });
  mat('brick', 2, make(256, (u, v) => { const r = Math.floor(v * 10), a = u + (r % 2) * .1, s = edge(a, 5, .04) || edge(v, 10, .08), t = vnoise(Math.floor(a * 5) % 5 + .5, r + .5, 10), n = W(u, v, 32, 2), k = .6 + t * .3 + (n - .5) * .2; return s ? [.62, .59, .55, 0] : [k, k * .62, k * .5, .6 + n * .2]; }));
  mat('rock', 8, make(256, (u, v) => { const n = W(u, v, 6, 6); return g(.35 + n * .55, n * 2); }, 4));
  mat('plain', 1, {}, { roughness: .6 });
  mat('gloss', 1, {}, { roughness: .22, metalness: .1 });
  mat('gold', 1, {}, { roughness: .24, metalness: 1 });
  mat('steel', 1, {}, { roughness: .35, metalness: .85 });
  mat('leaf', 1, {}, { roughness: .9, side: THREE.DoubleSide });
  mat('glass', 1, {}, { roughness: .06, metalness: .2, transparent: true, opacity: .28, depthWrite: false });
  const gl = mat('glow', 1, {}, {}); gl.emissive.set(0xffffff); gl.emissiveIntensity = 1; patchGlow(gl);
  const gn = mat('neon', 1, {}, {}); gn.emissive.set(0xffffff); patchGlow(gn);
  const st = {
    fOffice: { wall: '#8f9599', mx: .06, my: .16, mb: .06, gl: [70, 98, 118], frame: '#30363a', div: 3, lit: .42 },
    fFlat: { wall: '#c9b8a0', mx: .24, my: .2, mb: .22, gl: [62, 78, 88], frame: '#efe9de', div: 2, lit: .5 },
    fPalace: { wall: '#d9d2c2', mx: .28, my: .14, mb: .16, gl: [58, 66, 78], frame: '#8a7c5e', div: 2, lit: .7 },
    fGlass: { wall: '#25343d', mx: .015, my: .03, mb: .03, gl: [64, 118, 140], frame: '#16222a', div: 2, lit: .45 },
    fBlock: { wall: '#8b8d88', mx: .2, my: .22, mb: .26, gl: [48, 58, 62], frame: '#c8c8c0', div: 2, lit: .4 },
  };
  let i = 7; for (const k in st) { const m = mat(k, 28, facade(st[k], i++), { roughness: 1, metalness: k === 'fGlass' ? .35 : .05 }); m.emissive.set(0xffffff); m.emissiveIntensity = 0; }
}
// El color por vértice también tiñe la emisión.
function patchGlow(m) { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;'); }; }

export function nightLights(k) { // 0 día, 1 noche
  for (const n in MAT) if (n[0] === 'f' && MAT[n].emissiveMap) MAT[n].emissiveIntensity = k * 1.15;
  MAT.neon.emissiveIntensity = .5 + k * 2.2; MAT.glow.emissiveIntensity = 1.3;
}
export function sign(text, o = {}) {
  const c = cv(o.w || 512, o.h || 128), x = c.getContext('2d'); x.fillStyle = o.bg || '#b3192b'; x.fillRect(0, 0, c.width, c.height);
  if (o.draw) o.draw(x, c); x.fillStyle = o.fg || '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const L = text.split('\n'); let s = o.size || c.height * .6 / L.length; x.font = `800 ${s}px "Barlow Condensed",Impact,sans-serif`;
  const m = Math.max(...L.map(l => x.measureText(l).width)); if (m > c.width * .92) { s *= c.width * .92 / m; x.font = `800 ${s}px "Barlow Condensed",Impact,sans-serif`; }
  L.forEach((l, i) => x.fillText(l, c.width / 2, (o.ty || .5) * c.height + (i - (L.length - 1) / 2) * s * 1.08));
  return tex(c);
}
