// Cámara → 21 puntos por mano → posición 3D, pellizco y puño.
import * as T from 'three';
const V = T.Vector3;

// Filtro One Euro: quita temblor sin agregar mucho retraso.
class Euro {
  constructor(min = 1.6, beta = 1.4) { this.min = min; this.beta = beta; this.x = null; this.d = new V(); }
  paso(v, dt) {
    if (!this.x) return this.x = v.clone();
    const a = f => { const r = 2 * Math.PI * f * dt; return r / (r + 1); };
    const vel = v.clone().sub(this.x).divideScalar(dt);
    this.d.lerp(vel, a(1.2));
    return this.x.lerp(v, a(this.min + this.beta * this.d.length() * 4));
  }
}

const base = new URL('../lib/manos/', import.meta.url).href;

export class Rastreo {
  constructor() { this.manos = [0, 1].map(() => ({ visto: -1e9, pos: new V(), dedos: Array.from({ length: 21 }, () => new V()), pellizco: false, puno: false, filtro: new Euro() })); this.fps = 0; this.prim = false; }

  async abrirCamara(frontal, visor) {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('sin cámara'), { name: 'NotAllowedError' });
    this.frontal = frontal;
    this.flujo = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: frontal ? 'user' : 'environment' }, width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 60, min: 15 } } }).catch(e => {
      if (e.name !== 'OverconstrainedError') throw e;
      return navigator.mediaDevices.getUserMedia({ audio: false, video: true });
    });
    const modo = this.flujo.getVideoTracks()[0].getSettings?.().facingMode;
    if (!visor && !modo && !/Android|iPhone|iPad/i.test(navigator.userAgent)) this.frontal = true; // webcam de compu
    const v = this.video = document.getElementById('video');
    v.srcObject = this.flujo; v.muted = true; v.playsInline = true; await v.play();
  }

  async cargar() {
    try { await this.cargarHilo(); } catch (e) { console.warn('Worker no disponible, sigo en el hilo principal:', e.message); this.hilo = null; await this.cargarDirecto(); }
  }
  cargarHilo() {
    return new Promise((ok, no) => {
      const h = new Worker(new URL('./hilo-manos.js', import.meta.url));
      const lim = setTimeout(() => { h.terminate(); no(new Error('tardó demasiado')); }, 45000);
      h.onerror = e => { clearTimeout(lim); no(new Error(e.message || 'worker')); };
      h.onmessage = ({ data }) => {
        if (data.listo) { clearTimeout(lim); this.hilo = h; ok(); }
        else if (data.error) { clearTimeout(lim); h.terminate(); no(new Error(data.error)); }
        else { this.ocupado = false; if (data.falla) console.warn(data.falla); else this.recibir(data, this.qCap, this.tCap); }
      };
      h.postMessage({ base });
    });
  }
  async cargarDirecto() {
    const { HandLandmarker } = await import(base + 'vision_bundle.mjs');
    const crea = delegate => HandLandmarker.createFromOptions({ wasmLoaderPath: base + 'vision_wasm_internal.js', wasmBinaryPath: base + 'vision_wasm_internal.wasm' }, { baseOptions: { modelAssetPath: base + 'hand_landmarker.task', delegate }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: 0.45, minHandPresenceConfidence: 0.45, minTrackingConfidence: 0.4 });
    try { this.det = await crea('GPU'); } catch { this.det = await crea('CPU'); }
  }

  // Se llama en cada cuadro. qCabeza: orientación de la cabeza al momento de la foto.
  tick(qCabeza) {
    const v = this.video;
    if (!v || v.readyState < 2 || this.ocupado || v.currentTime === this.vt || !(this.hilo || this.det)) return;
    this.vt = v.currentTime; const t = performance.now(), q = qCabeza.clone();
    if (this.hilo) {
      this.ocupado = true; this.qCap = q; this.tCap = t;
      const e = 480 / Math.max(v.videoWidth, v.videoHeight), o = e < 1 ? { resizeWidth: Math.round(v.videoWidth * e), resizeHeight: Math.round(v.videoHeight * e) } : {};
      createImageBitmap(v, o).then(img => this.hilo.postMessage({ img, t, id: 1 }, [img])).catch(() => { this.ocupado = false; });
    } else {
      const r = this.det.detectForVideo(v, t);
      this.recibir({ marcas: r.landmarks, mundo: r.worldLandmarks, w: v.videoWidth, h: v.videoHeight }, q, t);
    }
  }

  recibir({ marcas, mundo, w, h }, q, t) {
    const dt = Math.min(Math.max((t - (this.tAnt || t - 33)) / 1000, 0.008), 0.2); this.tAnt = t;
    this.fps = this.fps * 0.9 + 0.1 / dt;
    const f = 0.77 * Math.max(w, h), sx = this.frontal ? -1 : 1;
    const vistas = marcas.map((m, i) => {
      const W = mundo[i];
      // Profundidad: compara el tamaño real (metros) con el tamaño en píxeles de los mismos puntos.
      let ax = 0, ay = 0, bx = 0, by = 0; for (let k = 0; k < 21; k++) { ax += W[k].x; ay += W[k].y; bx += m[k].x * w; by += m[k].y * h; }
      ax /= 21; ay /= 21; bx /= 21; by /= 21; let sw = 0, sp = 0;
      for (let k = 0; k < 21; k++) { sw += (W[k].x - ax) ** 2 + (W[k].y - ay) ** 2; sp += (m[k].x * w - bx) ** 2 + (m[k].y * h - by) ** 2; }
      const z = T.MathUtils.clamp(f * Math.sqrt(sw / Math.max(sp, 1)), 0.12, 1.2);
      const cx = ((m[0].x + m[5].x + m[9].x + m[17].x) / 4 - 0.5) * w, cy = ((m[0].y + m[5].y + m[9].y + m[17].y) / 4 - 0.5) * h;
      const pos = new V(sx * cx * z / f, -cy * z / f, this.frontal ? -T.MathUtils.clamp(0.95 - z, 0.15, 0.8) : -z);
      return { W, pos };
    }).sort((a, b) => a.pos.x - b.pos.x);

    // ¿Cuál es izquierda y cuál derecha? Primero continuidad, luego lado de la imagen.
    const [I, D] = this.manos, iR = t - I.visto < 450, dR = t - D.visto < 450, dd = (v, m) => v.pos.distanceTo(m.cruda || m.pos);
    let asig = [];
    if (vistas.length === 2) {
      const cruz = iR && dR && dd(vistas[0], D) + dd(vistas[1], I) < dd(vistas[0], I) + dd(vistas[1], D) - 0.08;
      asig = cruz ? [vistas[1], vistas[0]] : vistas;
    } else if (vistas.length === 1) {
      const u = vistas[0], izq = iR && dR ? dd(u, I) < dd(u, D) : iR ? dd(u, I) < 0.3 : dR ? dd(u, D) > 0.3 : u.pos.x < 0;
      asig[izq ? 0 : 1] = u;
    }
    this.manos.forEach((m, i) => {
      const u = asig[i]; if (!u) return;
      const nueva = t - m.visto > 300; if (nueva) m.filtro = new Euro();
      m.visto = t; m.nueva = m.nueva || nueva; m.cruda = u.pos;
      m.pos.copy(m.filtro.paso(u.pos, dt)); m.q = q;
      const W = u.W, d = (a, b) => Math.hypot(W[a].x - W[b].x, W[a].y - W[b].y, W[a].z - W[b].z), palma = d(0, 9) || 0.09;
      W.forEach((p, k) => { l.set(sx * (p.x - W[9].x), -(p.y - W[9].y), (this.frontal ? 1 : -1) * (p.z - W[9].z)); m.dedos[k].lerp(l, nueva ? 1 : 0.55); });
      m.puno = [8, 12, 16, 20].every(k => d(k, 0) < d(k - 2, 0) * (m.puno ? 1.08 : 0.95));
      const pz = d(4, 8) / palma; m.pellizco = !m.puno && pz < (m.pellizco ? 0.58 : 0.36);
    });
    if (vistas.length) this.prim = true;
  }
  parar() { this.flujo?.getTracks().forEach(t => t.stop()); this.hilo?.terminate(); this.det?.close?.(); this.hilo = this.det = this.video = null; this.ocupado = false; }
}
const l = new V();

// Giroscopio → cuaternión de la cabeza.
export class Giro {
  constructor() { this.q = new T.Quaternion(); this.activo = false; this.cero = 0; }
  async pedir() {
    const P = window.DeviceOrientationEvent?.requestPermission ? window.DeviceOrientationEvent : null;
    if (P) try { if (await P.requestPermission() !== 'granted') return false; } catch { return false; }
    const e = new T.Euler(), q0 = new T.Quaternion(), q1 = new T.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), Z = new V(0, 0, 1), r = Math.PI / 180;
    this.oye = o => {
      if (o.beta === null || o.gamma === null) return;
      e.set(o.beta * r, (o.alpha || 0) * r, -o.gamma * r, 'YXZ');
      this.q.setFromEuler(e).multiply(q1).multiply(q0.setFromAxisAngle(Z, -(screen.orientation?.angle ?? window.orientation ?? 0) * r));
      if (!this.activo) { this.activo = true; this.centrar(); }
    };
    addEventListener('deviceorientation', this.oye);
    await new Promise(k => setTimeout(k, 700));
    return this.activo;
  }
  centrar() { const f = new V(0, 0, -1).applyQuaternion(this.q); this.cero = Math.atan2(-f.x, -f.z); }
  parar() { removeEventListener('deviceorientation', this.oye); this.activo = false; }
}
