// Cámara → 21 puntos por mano → posición 3D, pellizco y puño.
import * as T from 'three';
const V = T.Vector3;

// Filtro One Euro: quita temblor sin agregar mucho retraso.
// n valores independientes: quieto suaviza fuerte, rápido casi no retrasa.
class Euro {
  constructor(n, min, beta) { this.min = min; this.beta = beta; this.x = null; this.d = new Float32Array(n); }
  paso(v, dt) {
    if (!this.x) return this.x = Float32Array.from(v);
    const a = f => { const r = 2 * Math.PI * f * dt; return r / (r + 1); }, ad = a(1.5);
    for (let i = 0; i < v.length; i++) { this.d[i] += ((v[i] - this.x[i]) / dt - this.d[i]) * ad; this.x[i] += (v[i] - this.x[i]) * a(this.min + this.beta * Math.abs(this.d[i])); }
    return this.x;
  }
}

export const COLORES = ['#ffffff', '#ffd23f', '#ff5d3a', '#3ad29f', '#4aa8ff', '#c77dff']; // muñeca, pulgar, índice, medio, anular, meñique
export const dedoDe = k => k ? Math.floor((k - 1) / 4) + 1 : 0;
const UNE = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
export const SENAS = { abierta: 'Palma', puno: 'Puño', pellizco: 'Pellizco', pistola: 'Pistola', senalar: 'Señalar', paz: 'Dos dedos', rock: 'Telaraña', pulgar: 'Pulgar arriba', abajo: 'Pulgar abajo', llamar: 'Meñique', suelta: 'Mano' };

// Lee la forma de la mano a partir de los ángulos de cada dedo.
export function leerSena(W, m, t) {
  const d = (a, b) => Math.hypot(W[a].x - W[b].x, W[a].y - W[b].y, W[a].z - W[b].z), palma = d(0, 9) || 0.09;
  const rec = (a, b, c) => { const ux = W[b].x - W[a].x, uy = W[b].y - W[a].y, uz = W[b].z - W[a].z, vx = W[c].x - W[b].x, vy = W[c].y - W[b].y, vz = W[c].z - W[b].z; return (ux * vx + uy * vy + uz * vz) / ((Math.hypot(ux, uy, uz) * Math.hypot(vx, vy, vz)) || 1); };
  m.ext ||= [false, false, false, false];
  for (let i = 0; i < 4; i++) { const k = 5 + i * 4, largo = d(k + 3, 0) / d(k + 1, 0), r = rec(k, k + 1, k + 3); m.ext[i] = m.ext[i] ? r > 0.3 && largo > 1.02 : r > 0.6 && largo > 1.12; }
  const [I, M, A, P] = m.ext, sep = d(4, 5) / palma;
  m.arriba = m.arriba ? sep > (m.armado ? 0.36 : 0.44) : sep > (m.armado ? 0.46 : 0.56); // con un arma en la mano es más fácil
  const cerrados = [8, 12, 16, 20].every(k => d(k, 0) < d(k - 2, 0) * (m.puno ? 1.08 : 0.97)), sube = W[4].y < W[2].y - 0.6 * d(2, 4) && W[4].y < Math.min(W[6].y, W[10].y);
  const pulgar = !I && !M && !A && !P && sep > 0.54 && sube;
  const abajo = !m.armado && !I && !M && !A && !P && sep > 0.54 && W[4].y > W[2].y + 0.6 * d(2, 4) && W[4].y > Math.max(W[6].y, W[10].y, W[18].y);
  m.puno = cerrados && !pulgar && !abajo;
  const pz = d(4, 8) / palma; m.pellizco = !m.puno && !pulgar && !abajo && !(P && !I && !M && !A) && pz < (m.pellizco ? 0.72 : 0.44); m.pz = pz;
  const s = m.pellizco ? 'pellizco' : pulgar ? 'pulgar' : abajo ? 'abajo' : m.puno ? 'puno' : I && !M && !A && !P ? (m.arriba ? 'pistola' : 'senalar') : I && M && !A && !P ? 'paz' : !I && !M && !A && P ? 'llamar' : I && !M && !A && P ? 'rock' : I && M && A ? 'abierta' : 'suelta';
  if (s !== m.cand) { m.cand = s; m.tCand = t; m.nCand = 1; } else m.nCand++;
  const antes = m.sena; if (s === 'pellizco' || s === 'puno' || (m.nCand >= 2 && t - m.tCand > 70)) m.sena = s;
  if (m.sena !== antes) m.tSena = t;
  // Gatillo: con la mano en pistola, bajar el pulgar dispara.
  const solo = I && !M && !A && !P && !m.pellizco;
  if (solo && m.arriba) { m.tArriba ??= t; m.gatillo = false; if (t - m.tArriba > 90) m.armada = t; }
  else { if (solo && m.armada && t - m.armada < 450) { m.disparo = true; m.gatillo = true; m.armada = 0; } if (!solo) { m.gatillo = false; } m.tArriba = undefined; }
  return m.sena;
}

const base = new URL('../lib/manos/', import.meta.url).href;

export class Rastreo {
  constructor() { this.manos = [0, 1].map(() => ({ visto: -1e9, pos: new V(), dedos: Array.from({ length: 21 }, () => new V()), pellizco: false, puno: false, sena: 'suelta' })); this.fps = 0; this.prim = false; }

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
      const e = (this.fps > 18 || !this.hondo ? 640 : 416) / Math.max(v.videoWidth, v.videoHeight), o = e < 1 ? { resizeWidth: Math.round(v.videoWidth * e), resizeHeight: Math.round(v.videoHeight * e) } : {};
      createImageBitmap(v, o).then(img => this.hilo.postMessage({ img, t, id: 1 }, [img])).catch(() => { this.ocupado = false; });
    } else {
      const r = this.det.detectForVideo(v, t);
      this.recibir({ marcas: r.landmarks, mundo: r.worldLandmarks, w: v.videoWidth, h: v.videoHeight }, q, t);
    }
  }

  recibir({ marcas, mundo, w, h }, q, t) {
    const dt = Math.min(Math.max((t - (this.tAnt || t - 33)) / 1000, 0.008), 0.2); this.tAnt = t;
    const cad = 1000 / Math.max(t - (this.tFps || t - 400), 5); this.tFps = t; this.fps = this.fps ? this.fps * 0.85 + cad * 0.15 : cad; const olvido = Math.max(300, 2600 / Math.max(this.fps, 1.5)); this.hondo = (this.hondo || 0) + 1; this.marcas = marcas;
    const f = 0.77 * Math.max(w, h), sx = this.frontal ? -1 : 1;
    let vistas = marcas.map((m, i) => {
      const W = mundo[i];
      // Profundidad: compara el tamaño real (metros) con el tamaño en píxeles de los mismos puntos.
      let ax = 0, ay = 0, bx = 0, by = 0; for (let k = 0; k < 21; k++) { ax += W[k].x; ay += W[k].y; bx += m[k].x * w; by += m[k].y * h; }
      ax /= 21; ay /= 21; bx /= 21; by /= 21; let sw = 0, sp = 0;
      for (let k = 0; k < 21; k++) { sw += (W[k].x - ax) ** 2 + (W[k].y - ay) ** 2; sp += (m[k].x * w - bx) ** 2 + (m[k].y * h - by) ** 2; }
      const z = T.MathUtils.clamp(f * Math.sqrt(sw / Math.max(sp, 1)), 0.12, 1.2);
      const cx = ((m[0].x + m[5].x + m[9].x + m[17].x) / 4 - 0.5) * w, cy = ((m[0].y + m[5].y + m[9].y + m[17].y) / 4 - 0.5) * h;
      const pos = new V(sx * cx * z / f, -cy * z / f, -z);
      return { W, pos, rayo: [sx * cx / f, -cy / f, z], tam: Math.hypot((m[0].x - m[9].x) * w, (m[0].y - m[9].y) * h) * z / f };
    }).sort((a, b) => a.pos.x - b.pos.x);

    // El modelo a veces cuenta dos veces la misma mano.
    if (vistas.length === 2 && vistas[0].pos.distanceTo(vistas[1].pos) < 0.045) vistas = [vistas[0]];
    // ¿Cuál es izquierda y cuál derecha? Primero continuidad, luego lado de la imagen.
    const [I, D] = this.manos, iR = t - I.visto < olvido * 1.5, dR = t - D.visto < olvido * 1.5, dd = (v, m) => v.pos.distanceTo(m.cruda || m.pos);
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
      const nueva = t - m.visto > olvido; if (nueva) { m.fPos = new Euro(3, 2.2, 9); m.fDed = new Euro(63, 3, 22); m.sena = m.cand = 'suelta'; m.armada = 0; m.puno = m.pellizco = m.gatillo = m.disparo = false; m.velp = new V(); m.zAnt = u.rayo[2]; }
      m.visto = t; m.nueva = m.nueva || nueva; m.cruda = u.pos;
      // La dirección es precisa y la distancia es ruidosa: se filtran por separado (en escala logarítmica).
      const zz = T.MathUtils.clamp(u.rayo[2], m.zAnt * 0.72, m.zAnt * 1.38); m.zAnt = zz;
      const F = m.fPos.paso([u.rayo[0], u.rayo[1], Math.log(zz) * 0.5], dt), z = Math.exp(F[2] * 2), an = m.pos.clone();
      m.pos.set(F[0] * z, F[1] * z, this.frontal ? -T.MathUtils.clamp(0.95 - z, 0.15, 0.8) : -z); m.q = q; m.tCap = t;
      if (!nueva) m.velp.lerp(an.sub(m.pos).divideScalar(-dt), 0.5);
      const W = u.W;
      const J = []; W.forEach(p => J.push(sx * (p.x - W[9].x), -(p.y - W[9].y), (this.frontal ? 1 : -1) * (p.z - W[9].z)));
      const D = m.fDed.paso(J, dt); for (let k = 0; k < 21; k++) m.dedos[k].set(D[k * 3], D[k * 3 + 1], D[k * 3 + 2]);
      leerSena(W, m, t);
    });
    if (vistas.length) this.prim = true;
  }
  // Dibuja puntos y articulaciones sobre el video de la cámara.
  pintar(c) {
    const v = this.video; if (!v?.videoWidth) return; const w = 340, h = Math.round(w * v.videoHeight / v.videoWidth); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const x = c.getContext('2d'); x.clearRect(0, 0, w, h); if (performance.now() - (this.tAnt || 0) > 500) return; x.lineCap = 'round';
    for (const m of this.marcas || []) {
      for (const [a, b] of UNE) { x.strokeStyle = COLORES[dedoDe(b)]; x.lineWidth = 4; x.beginPath(); x.moveTo(m[a].x * w, m[a].y * h); x.lineTo(m[b].x * w, m[b].y * h); x.stroke(); }
      m.forEach((p, k) => { x.beginPath(); x.arc(p.x * w, p.y * h, k % 4 || !k ? 4.5 : 6.5, 0, 7); x.fillStyle = COLORES[dedoDe(k)]; x.fill(); x.lineWidth = 2; x.strokeStyle = '#1c1206'; x.stroke(); });
    }
  }
  parar() { this.flujo?.getTracks().forEach(t => t.stop()); this.hilo?.terminate(); this.det?.close?.(); this.hilo = this.det = this.video = null; this.ocupado = false; }
}

// Giroscopio → cuaternión de la cabeza.
export class Giro {
  constructor() { this.q = new T.Quaternion(); this.activo = false; this.cero = 0; }
  async pedir() {
    const pide = [window.DeviceOrientationEvent, window.DeviceMotionEvent].filter(P => P?.requestPermission).map(P => P.requestPermission().catch(() => 'denied'));
    if (pide.length && !(await Promise.all(pide)).includes('granted')) return false;
    const e = new T.Euler(), q0 = new T.Quaternion(), q1 = new T.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), Z = new V(0, 0, 1), r = Math.PI / 180;
    this.oye = o => {
      if (o.beta === null || o.gamma === null) return;
      e.set(o.beta * r, (o.alpha || 0) * r, -o.gamma * r, 'YXZ');
      this.q.setFromEuler(e).multiply(q1).multiply(q0.setFromAxisAngle(Z, -(screen.orientation?.angle ?? window.orientation ?? 0) * r));
      if (!this.activo) { this.activo = true; this.centrar(); }
    };
    removeEventListener('deviceorientation', this.viejo); this.viejo = this.oye; addEventListener('deviceorientation', this.oye);
    await new Promise(k => setTimeout(k, 700));
    return this.activo;
  }
  centrar() { const f = new V(0, 0, -1).applyQuaternion(this.q); this.cero = Math.atan2(-f.x, -f.z); }
  parar() { removeEventListener('deviceorientation', this.oye); this.activo = false; }
}
