// Video (o foto) plano → relieve 3D: se calcula la profundidad de varios cuadros
// y con ella se empuja una malla hacia el espectador.
import * as T from 'three';
const V = T.Vector3, MAX = 20, base = new URL('../lib/profundidad/', import.meta.url).href;
const OJO = new V(0, 1.1, 7), CENTRO = new V(0, 3.1, 15.6);

export class Cine {
  constructor(escena) { this.escena = escena; this.listo = false; this.fuerza = 1; }
  async convertir(archivo, avisa) {
    this.quitar(); this.cancelado = false; const url = this.url = URL.createObjectURL(archivo), foto = archivo.type.startsWith('image/'); let w, h, dur = 0, src;
    if (foto) { src = new Image(); src.src = url; await src.decode().catch(() => { throw new Error('No pude abrir esa imagen'); }); w = src.naturalWidth; h = src.naturalHeight; }
    else {
      src = document.createElement('video'); src.muted = true; src.playsInline = true; src.preload = 'auto'; src.src = url; this.v = src;
      await new Promise((ok, no) => { src.onloadeddata = ok; src.onerror = () => no(new Error('Tu navegador no puede abrir ese video. Prueba con un MP4')); setTimeout(() => no(new Error('El video tardó demasiado en abrir')), 25000); });
      await src.play().catch(() => {}); src.pause(); w = src.videoWidth; h = src.videoHeight; dur = Math.min(isFinite(src.duration) ? src.duration : MAX, MAX);
    }
    if (!w || !h) throw new Error('Ese archivo no tiene imagen');
    avisa('Cargando el modelo 3D (unos 40 MB la primera vez)…', 0);
    const hilo = this.hilo = new Worker(new URL('./hilo-prof.js', import.meta.url));
    const pide = (m, tr) => new Promise((ok, no) => { this.corta = () => no(new Error('cancelado')); hilo.onmessage = ({ data }) => data.error ? no(new Error(data.error)) : ok(data); hilo.onerror = e => no(new Error(e.message || 'No se pudo cargar el modelo')); hilo.postMessage(m, tr); });
    try {
      await pide({ base }); const L = 252, k = L / Math.max(w, h), W = Math.max(56, Math.round(w * k / 14) * 14), H = Math.max(56, Math.round(h * k / 14) * 14);
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
      const mide = async t => {
        if (!foto) await new Promise(ok => { const l = setTimeout(ok, 3000); src.onseeked = () => { clearTimeout(l); ok(); }; src.currentTime = Math.min(t + 0.001, Math.max(dur - 0.03, 0)); });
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
    const an = Math.min(8.4, 4.9 * asp), al = an / asp, U = this.U = { tx: { value: tex }, A: { value: dt() }, B: { value: dt() }, m: { value: 0 }, k: { value: 0.9 }, px: { value: new T.Vector2(1.5 / W, 1.5 / H) }, ojo: { value: new V() }, fondo: { value: 0 } };
    this.ia = this.ib = 0;
    const mat = fondo => new T.ShaderMaterial({
      uniforms: { ...U, fondo: { value: fondo } }, side: T.DoubleSide, clipping: false,
      vertexShader: `uniform sampler2D A,B;uniform float m,k,fondo;uniform vec2 px;uniform vec3 ojo;varying vec2 u;varying float e;
        float d(vec2 q){return mix(texture2D(A,q).r,texture2D(B,q).r,m);}
        void main(){u=uv;float c=d(uv),a=d(uv+vec2(px.x,0.)),b=d(uv-vec2(px.x,0.)),f=d(uv+vec2(0.,px.y)),g=d(uv-vec2(0.,px.y));
        e=max(max(abs(a-c),abs(b-c)),max(abs(f-c),abs(g-c)));float s=fondo>.5?1.015:1./(1.+k*c);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(ojo+(position-ojo)*s,1.);}`,
      fragmentShader: `uniform sampler2D tx;uniform float fondo,k;varying vec2 u;varying float e;void main(){if(fondo<.5&&e*k>.13)discard;vec3 c=texture2D(tx,u).rgb;gl_FragColor=vec4(fondo>.5?c*.72:c,1.);}`
    });
    this.o = new T.Group(); this.o.position.copy(CENTRO); this.o.rotation.y = Math.PI; this.o.updateMatrixWorld(true); U.ojo.value.copy(this.o.worldToLocal(OJO.clone()));
    const g = new T.PlaneGeometry(an, al, Math.min(W, 220), Math.min(H, 220)), marco = new T.Mesh(new T.BoxGeometry(an + 0.3, al + 0.3, 0.12), new T.MeshLambertMaterial({ color: '#35220f' })); marco.position.z = -0.35;
    for (const f of [1, 0]) { const m = new T.Mesh(g, mat(f)); m.frustumCulled = false; this.o.add(m); } this.o.add(marco); this.escena.add(this.o);
  }
  play() { if (this.v) { this.v.loop = false; this.v.muted = false; this.v.currentTime = 0; this.v.play().catch(() => { this.v.muted = true; this.v.play().catch(() => {}); }); } }
  pausa() { if (!this.v) return; this.v.paused ? this.v.play() : this.v.pause(); return this.v.paused; }
  relieve() { this.fuerza = (this.fuerza + 1) % 3; return ['Relieve: plano', 'Relieve: normal', 'Relieve: extremo'][this.fuerza]; }
  tick(dt) {
    if (!this.listo) return; this.U.k.value += ([0, 0.7, 1.7][this.fuerza] - this.U.k.value) * Math.min(1, dt * 5);
    const v = this.v; if (!v) return; if (v.ended || v.currentTime >= this.dur - 0.04 && !v.paused) { v.currentTime = 0; v.play().catch(() => {}); }
    const N = this.prof.length, f = Math.min(v.currentTime / this.paso, N - 1), a = Math.floor(f), b = Math.min(a + 1, N - 1), U = this.U, pon = (t, i) => { t.image.data.set(this.prof[i]); t.needsUpdate = true; };
    if (a !== this.ia) { if (a === this.ib) { const t = U.A.value; U.A.value = U.B.value; U.B.value = t; const i = this.ia; this.ia = this.ib; this.ib = i; } else { pon(U.A.value, a); this.ia = a; } }
    if (b !== this.ib) { pon(U.B.value, b); this.ib = b; } U.m.value = f - a;
  }
  cancelar() { this.corta?.(); }
  quitar() { this.listo = false; this.v?.pause(); if (this.o) { this.escena.remove(this.o); this.o = null; } if (this.url) URL.revokeObjectURL(this.url); this.v = this.url = null; }
}
