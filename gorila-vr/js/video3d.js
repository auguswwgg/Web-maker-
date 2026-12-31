// Video (o foto) plano → relieve 3D: se calcula la profundidad de varios cuadros
// y con ella se empuja una malla hacia el espectador.
import * as T from 'three';
import { SALIDA, LIN } from './brillo.js';
import { formas } from './mundo.js';
import { son, vibra } from './audio.js';
const V = T.Vector3, MAX = 20, base = new URL('../lib/profundidad/', import.meta.url).href;
const OJO = new V(0, 1.1, 7), CENTRO = new V(0, 3.1, 15.6);
const q1 = new V(), q2 = new V(), q3 = new V(), q4 = new V(), R = { u: 0, v: 0, s: 1, L: 1 }, VEC = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export class Cine {
  constructor(escena, J) { this.J = J; this.trozos = []; this.escena = escena; this.listo = false; this.fuerza = 1; }
  async convertir(archivo, avisa, parte = {}) {
    this.ini = parte.ini || 0;
    this.quitar(); this.cancelado = false; const url = this.url = URL.createObjectURL(archivo), foto = archivo.type.startsWith('image/'); let w, h, dur = 0, src;
    if (foto) { src = new Image(); src.src = url; await src.decode().catch(() => { throw new Error('No pude abrir esa imagen'); }); w = src.naturalWidth; h = src.naturalHeight; }
    else {
      src = document.createElement('video'); src.muted = true; src.playsInline = true; src.preload = 'auto'; src.src = url; this.v = src;
      await new Promise((ok, no) => { src.onloadeddata = ok; src.onerror = () => no(new Error('Tu navegador no puede abrir ese video. Prueba con un MP4')); setTimeout(() => no(new Error('El video tardó demasiado en abrir')), 25000); });
      await src.play().catch(() => {}); src.pause(); w = src.videoWidth; h = src.videoHeight; { const tot = isFinite(src.duration) ? src.duration : this.ini + MAX; dur = Math.max(0.3, Math.min((parte.fin || tot) - this.ini, tot - this.ini, MAX)); }
    }
    if (!w || !h) throw new Error('Ese archivo no tiene imagen');
    avisa('Cargando el modelo 3D (unos 40 MB la primera vez)…', 0);
    const hilo = this.hilo = new Worker(new URL('./hilo-prof.js', import.meta.url));
    const pide = (m, tr) => new Promise((ok, no) => { this.corta = () => no(new Error('cancelado')); hilo.onmessage = ({ data }) => data.error ? no(new Error(data.error)) : ok(data); hilo.onerror = e => no(new Error(e.message || 'No se pudo cargar el modelo')); hilo.postMessage(m, tr); });
    try {
      await pide({ base }); const L = 252, k = L / Math.max(w, h), W = Math.max(56, Math.round(w * k / 14) * 14), H = Math.max(56, Math.round(h * k / 14) * 14);
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
      const mide = async t => {
        if (!foto) await new Promise(ok => { const l = setTimeout(ok, 3000); src.onseeked = () => { clearTimeout(l); ok(); }; src.currentTime = this.ini + Math.min(t + 0.001, Math.max(dur - 0.03, 0)); });
        x.drawImage(src, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data; return (await pide({ d, w: W, h: H }, [d.buffer])).r;
      };
      avisa('Analizando la profundidad…', 0); const crudos = [await mide(0)], t0 = performance.now(); let N = 1;
      if (!foto) { crudos[0] = await mide(0); const seg = (performance.now() - t0) / 1000; N = Math.round(T.MathUtils.clamp(80 / seg, 8, Math.max(8, dur * 8))); }
      this.paso = dur / N; const ini = performance.now();
      for (let i = 1; i < N; i++) { const q = i / N, resta = Math.ceil((performance.now() - ini) / 1000 / Math.max(i - 1, 1) * (N - i)); avisa(`Convirtiendo a 3D: ${Math.round(q * 100)}%${i > 3 ? ` · faltan ${resta} s` : ''}`, q); crudos.push(await mide(i * this.paso)); }
      // Normaliza con rangos suavizados en el tiempo para que no «respire».
      let lo = null, hi; const rango = crudos.map(r => { const s = Float32Array.from({ length: 1500 }, (_, i) => r[(i * 7919) % r.length]).sort(); return [s[30], s[1470]]; });
      this.prof = crudos.map((r, i) => {
        const [a, b] = rango[i]; if (lo === null) { lo = a; hi = b; } else { lo += (a - lo) * 0.3; hi += (b - hi) * 0.3; }
        const o = new Uint8Array(W * H), e = 255 / Math.max(hi - lo, 1e-4); for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) o[(H - 1 - y) * W + q] = Math.max(0, Math.min(255, (r[y * W + q] - lo) * e)); return o;
      });
    } finally { hilo.terminate(); this.hilo = null; }
    this.armar(foto ? new T.Texture(src) : new T.VideoTexture(src), w / h, Math.max(56, Math.round(w * 252 / Math.max(w, h) / 14) * 14), Math.max(56, Math.round(h * 252 / Math.max(w, h) / 14) * 14));
    this.dur = dur; this.listo = true;
  }
  armar(tex, asp, W, H) {
    tex.colorSpace = T.NoColorSpace; tex.needsUpdate = true; tex.generateMipmaps = false; tex.minFilter = T.LinearFilter;
    const dt = () => { const t = new T.DataTexture(new Uint8Array(this.prof[0]), W, H, T.RedFormat); t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
    const an = Math.min(8.4, 4.9 * asp), al = an / asp, U = this.U = { tx: { value: tex }, A: { value: dt() }, B: { value: dt() }, m: { value: 0 }, k: { value: 0.7 }, C: { value: null }, px: { value: new T.Vector2(1.5 / W, 1.5 / H) }, ojo: { value: new V() }, fondo: { value: 0 } };
    Object.assign(this, { W, H, an, al, asp }); this.ia = this.ib = 0;
    // Superficie elástica: una ecuación de onda en una rejilla chica
    this.ow = 96; this.oh = Math.max(12, Math.min(120, Math.round(96 / asp))); const no = this.ow * this.oh; this.onda = new Float32Array(no); this.vel = new Float32Array(no); this.activa = 0;
    const tc = new T.DataTexture(new Uint8Array(no).fill(128), this.ow, this.oh, T.RedFormat); tc.magFilter = tc.minFilter = T.LinearFilter; tc.unpackAlignment = 1; tc.needsUpdate = true; U.C.value = tc;
    const mat = fondo => new T.ShaderMaterial({
      uniforms: { ...U, fondo: { value: fondo } }, side: T.DoubleSide, clipping: false,
      vertexShader: `uniform sampler2D A,B,C;uniform float m,k,fondo;uniform vec2 px;uniform vec3 ojo;varying vec2 u;varying float e,o;
        float d(vec2 q){return clamp(mix(texture2D(A,q).r,texture2D(B,q).r,m)+(texture2D(C,q).r-.502)*1.6,-.35,1.5);}
        void main(){u=uv;o=(texture2D(C,uv).r-.502);float c=d(uv),a=d(uv+vec2(px.x,0.)),b=d(uv-vec2(px.x,0.)),f=d(uv+vec2(0.,px.y)),g=d(uv-vec2(0.,px.y));
        e=max(max(abs(a-c),abs(b-c)),max(abs(f-c),abs(g-c)));float s=fondo>.5?1.015:1./(1.+k*c);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(ojo+(position-ojo)*s,1.);}`,
      fragmentShader: `${LIN}uniform sampler2D tx;uniform float fondo,k;varying vec2 u;varying float e,o;void main(){if(fondo<.5&&e*k>.13)discard;vec3 c=texture2D(tx,u).rgb;gl_FragColor=vec4(lin(fondo>.5?c*.72:c*(1.+o*1.5)),1.);${SALIDA}}`
    });
    this.o = new T.Group(); this.o.position.copy(CENTRO); this.o.rotation.y = Math.PI; this.o.updateMatrixWorld(true); U.ojo.value.copy(this.o.worldToLocal(OJO.clone()));
    const g = new T.PlaneGeometry(an, al, Math.min(W, 220), Math.min(H, 220)), marco = new T.Mesh(new T.BoxGeometry(an + 0.3, al + 0.3, 0.12), new T.MeshLambertMaterial({ color: '#35220f' })); marco.position.z = -0.35;
    for (const f of [1, 0]) { const m = new T.Mesh(g, mat(f)); m.frustumCulled = false; this.o.add(m); } this.o.add(marco); this.escena.add(this.o);
    this.inv = this.o.matrixWorld.clone().invert(); this.forma = { tipo: 'relieve', relieve: true, c: CENTRO.clone().setZ(CENTRO.z - 2), R: Math.hypot(an, al) / 2 + 3.5, dist: p => this.dist(p), normal: (p, n) => this.normal(p, n) }; formas.push(this.forma);
  }
  // ---------- El video como objeto sólido ----------
  donde(p) { // punto del mundo → (u, v) de la imagen y qué tan lejos está del plano
    const l = q1.copy(p).applyMatrix4(this.inv), O = this.U.ojo.value; if (l.z > O.z - 0.6) return null;
    const t = O.z / (O.z - l.z); q2.copy(l).sub(O).multiplyScalar(t); R.L = q2.length(); q2.add(O); R.u = q2.x / this.an + 0.5; R.v = q2.y / this.al + 0.5; R.s = 1 / t; return R;
  }
  prof2(u, v) {
    const x = Math.min(Math.max(u, 0), 1) * (this.W - 1), y = Math.min(Math.max(v, 0), 1) * (this.H - 1), i = Math.min(x | 0, this.W - 2), j = Math.min(y | 0, this.H - 2), a = x - i, b = y - j, k = j * this.W + i, m = this.U.m.value;
    const lee = P => (P[k] * (1 - a) + P[k + 1] * a) * (1 - b) + (P[k + this.W] * (1 - a) + P[k + this.W + 1] * a) * b, d = lee(this.prof[this.ia]) * (1 - m) + lee(this.prof[this.ib]) * m;
    return d / 255 + this.onda[Math.round(Math.min(Math.max(v, 0), 1) * (this.oh - 1)) * this.ow + Math.round(Math.min(Math.max(u, 0), 1) * (this.ow - 1))] * 0.8;
  }
  dist(p) {
    const q = this.donde(p); if (!q) return 1; const frente = (1 / (1 + this.U.k.value * this.prof2(q.u, q.v)) - q.s) * q.L * 0.55;
    return Math.max(frente, (q.s - 1.04) * q.L, (Math.abs(q.u - 0.5) - 0.5) * this.an * q.s, (Math.abs(q.v - 0.5) - 0.5) * this.al * q.s);
  }
  normal(p, n) { const e = 0.06, g = q3.copy(p), f = (a, b, c) => this.dist(g.copy(p).add(q4.set(a, b, c))); n.set(f(e, 0, 0) - f(-e, 0, 0), f(0, e, 0) - f(0, -e, 0), f(0, 0, e) - f(0, 0, -e)); return n.lengthSq() < 1e-10 ? n.set(0, 0, -1) : n.normalize(); }
  // Hunde la imagen en el punto p; la onda se propaga sola.
  golpe(p, fuerza = 1, radio = 0.35) {
    if (!this.listo) return; const q = this.donde(p); if (!q) return; const cx = q.u * (this.ow - 1), cy = q.v * (this.oh - 1), rr = radio / this.an * this.ow, R2 = Math.ceil(rr * 2.2);
    for (let j = Math.max(0, Math.floor(cy - R2)); j <= Math.min(this.oh - 1, cy + R2); j++) for (let i = Math.max(0, Math.floor(cx - R2)); i <= Math.min(this.ow - 1, cx + R2); i++) this.vel[j * this.ow + i] -= fuerza * 4 * Math.exp(-((i - cx) ** 2 + (j - cy) ** 2) / (rr * rr));
    this.activa = 4;
  }
  ondular(dt) {
    if (this.activa <= 0) return; this.activa -= dt; const { ow: w, oh: h, onda: o, vel: v } = this, s = Math.min(dt, 0.034) / 2;
    for (let k = 0; k < 2; k++) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = j * w + i, x = o[c], l = o[i ? c - 1 : c] + o[i < w - 1 ? c + 1 : c] + o[j ? c - w : c] + o[j < h - 1 ? c + w : c] - 4 * x; v[c] = (v[c] + (l * 420 - x * 26) * s) * (1 - 2.4 * s); }
      for (let c = 0; c < o.length; c++) o[c] = Math.max(-0.45, Math.min(0.45, o[c] + v[c] * s));
    }
    if (this.activa <= 0) { o.fill(0); v.fill(0); } const D = this.U.C.value.image.data; for (let c = 0; c < o.length; c++) D[c] = 128 + o[c] * 127; this.U.C.value.needsUpdate = true;
  }
  // Recorta lo que hay en ese punto (vecinos con profundidad parecida) y lo vuelve un objeto inflado.
  sacar(p) {
    const q = this.donde(p); if (!q || q.u < 0 || q.u > 1 || q.v < 0 || q.v > 1) return null;
    const { W, H } = this, P = new Float32Array(W * H), A = this.prof[this.ia], B = this.prof[this.ib], m = this.U.m.value; for (let i = 0; i < P.length; i++) P[i] = (A[i] * (1 - m) + B[i] * m) / 255;
    const sx = Math.round(q.u * (W - 1)), sy = Math.round(q.v * (H - 1)), s0 = sy * W + sx; let M;
    const llenar = (salto, rango) => { M = new Uint8Array(W * H); const cola = [s0]; M[s0] = 1; let suma = P[s0], n = 1; while (cola.length) { const c = cola.pop(), x = c % W, y = (c / W) | 0; for (const [i, j] of VEC) { const a = x + i, b = y + j; if (a < 0 || b < 0 || a >= W || b >= H) continue; const e = b * W + a; if (M[e] || Math.abs(P[e] - P[c]) > salto || Math.abs(P[e] - suma / n) > rango) continue; M[e] = 1; suma += P[e]; n++; cola.push(e); } } return n; };
    let n = 0; for (const [a, b] of [[0.05, 0.24], [0.035, 0.15], [0.022, 0.09]]) { n = llenar(a, b); if (n < W * H * 0.42) break; }
    if (n > W * H * 0.42 || n < W * H * 0.004) { M.fill(0); const r2 = (Math.min(W, H) * 0.17) ** 2; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ((x - sx) ** 2 + (y - sy) ** 2 < r2) M[y * W + x] = 1; } // es fondo: arranca un pedazo
    // distancia al borde → grosor
    const D = new Float32Array(W * H); let x0 = W, x1 = 0, y0 = H, y1 = 0, dm = 1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = y * W + x; if (!M[c]) continue; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); D[c] = x && y ? Math.min(D[c - 1], D[c - W]) + 1 : 1; }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const c = y * W + x; if (!M[c]) continue; D[c] = Math.min(D[c], (x < W - 1 && y < H - 1 ? Math.min(D[c + 1], D[c + W]) : 0) + 1); dm = Math.max(dm, D[c]); }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, esc = 0.75 / Math.max(bw, bh), paso = Math.max(1, Math.ceil(Math.max(bw, bh) / 70)), media = P[s0], id = new Map(), pos = [], uv = [], ix = [];
    const ver = (x, y) => { const k = y * W + x; if (!id.has(k)) { id.set(k, pos.length / 6); const t = Math.min(1, (D[k] - 1) / dm), g = Math.sqrt(1 - (1 - t) ** 2) * dm * esc * 0.62, X = (x - (x0 + x1) / 2) * esc, Y = (y - (y0 + y1) / 2) * esc, a = (x - x0) / bw, b = (y - y0) / bh; pos.push(X, Y, g + T.MathUtils.clamp(P[k] - media, -0.2, 0.2) * 0.5 * Math.min(1, t * 4), X, Y, -g); uv.push(a, b, a, b); } return id.get(k) * 2; };
    for (let y = y0; y + paso <= y1; y += paso) for (let x = x0; x + paso <= x1; x += paso) if (M[y * W + x] && M[y * W + x + paso] && M[(y + paso) * W + x] && M[(y + paso) * W + x + paso]) { const a = ver(x, y), b = ver(x + paso, y), c = ver(x + paso, y + paso), d = ver(x, y + paso); ix.push(a, b, c, a, c, d, b + 1, a + 1, d + 1, b + 1, d + 1, c + 1); }
    if (ix.length < 36) return null;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    const src = this.U.tx.value.image, vw = src.videoWidth || src.naturalWidth, vh = src.videoHeight || src.naturalHeight, c = document.createElement('canvas'), k = Math.min(1, 512 / Math.max(bw / W * vw, bh / H * vh)); c.width = Math.max(2, bw / W * vw * k); c.height = Math.max(2, bh / H * vh * k);
    c.getContext('2d').drawImage(src, x0 / W * vw, (1 - (y1 + 1) / H) * vh, bw / W * vw, bh / H * vh, 0, 0, c.width, c.height); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const e = this.J.cosas.crea('trozo', g, p.clone(), T.MathUtils.clamp(Math.min(bw, bh) * esc * 0.45, 0.12, 0.34), new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide })); e.agarrable = true; e.rebote = 0.45;
    this.trozos.push(e); if (this.trozos.length > 12) this.tirar(this.trozos.find(x => !x.mano && x !== e)); this.golpe(p, 1.6, 0.6); son('rebote'); vibra(40); return e;
  }
  tirar(e) { if (!e) return; this.trozos.splice(this.trozos.indexOf(e), 1); if (!e.fuera) this.J.cosas.quita(e); e.o.geometry.dispose(); e.o.material.map.dispose(); e.o.material.dispose(); }
  play() { if (this.v) { this.v.loop = false; this.v.muted = false; this.v.currentTime = this.ini; this.v.play().catch(() => { this.v.muted = true; this.v.play().catch(() => {}); }); } }
  pausa() { if (!this.v) return; this.v.paused ? this.v.play() : this.v.pause(); return this.v.paused; }
  relieve() { this.fuerza = (this.fuerza + 1) % 3; return ['Relieve: plano', 'Relieve: normal', 'Relieve: extremo'][this.fuerza]; }
  tick(dt) {
    if (!this.listo) return; this.ondular(dt);
    for (const h of this.J.jug.manos) if (h.act) { const d = this.dist(h.pos); if (d < 0.14 && this.donde(h.pos)) { const v = h.vel.length(); this.golpe(h.pos, dt * (3 + Math.min(v, 6) * 2.5), 0.3); } }
    this.U.k.value += ([0, 0.7, 1.7][this.fuerza] - this.U.k.value) * Math.min(1, dt * 5);
    const v = this.v; if (!v) return; if (v.ended || v.currentTime >= this.ini + this.dur - 0.04 && !v.paused) { v.currentTime = this.ini; v.play().catch(() => {}); }
    const N = this.prof.length, f = Math.min(Math.max(0, v.currentTime - this.ini) / this.paso, N - 1), a = Math.floor(f), b = Math.min(a + 1, N - 1), U = this.U, pon = (t, i) => { t.image.data.set(this.prof[i]); t.needsUpdate = true; };
    if (a !== this.ia) { if (a === this.ib) { const t = U.A.value; U.A.value = U.B.value; U.B.value = t; const i = this.ia; this.ia = this.ib; this.ib = i; } else { pon(U.A.value, a); this.ia = a; } }
    if (b !== this.ib) { pon(U.B.value, b); this.ib = b; } U.m.value = f - a;
  }
  cancelar() { this.corta?.(); }
  quitar() { this.listo = false; if (this.forma) { formas.splice(formas.indexOf(this.forma), 1); this.forma = null; } for (const e of [...this.trozos]) { if (e.mano) this.J.soltar(e.mano, true); this.tirar(e); } this.v?.pause(); if (this.o) { this.escena.remove(this.o); this.o = null; } if (this.url) URL.revokeObjectURL(this.url); this.v = this.url = null; }
}
