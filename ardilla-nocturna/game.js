'use strict';
{
const $ = id => document.getElementById(id);
const T = window.THREE;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Datos ---------- */
const FURS = [['Rojiza', '#a8502a', 0], ['Carbón', '#33363b', 60], ['Musgo', '#4f7040', 120], ['Avellana', '#8a6040', 180], ['Hielo', '#a9d3dc', 260], ['Rosa', '#d0628f', 340], ['Oro', '#d9a520', 700]];
const HATS = [['Ninguno', 0], ['Casco', 90], ['Gorro', 150], ['Corona', 500]];
const KILLERS = [
  { n: 'Huesudo', lvl: 1, speed: 7.2, reach: 2.5, skin: '#cfc5a8', eye: '#ff3b2a', bulk: .8 },
  { n: 'Óxido', lvl: 3, speed: 7.6, reach: 2.3, skin: '#7a4630', eye: '#ffd34d', bulk: 1 },
  { n: 'Mazo', lvl: 5, speed: 6.9, reach: 3.3, skin: '#4d5a4a', eye: '#7dffcf', bulk: 1.35 }
];
// # muro · W ventana · D puerta de riesgo · C caja · H pozo · R despensa · K tarjeta · L bellota · G ámbar · S inicio · l lámpara
const MAPS = {
  base: [
    '#####################',
    '#S..R#..L..#...L...C#',
    '#.l..#..l..#..l...l.#',
    '#....W.....W....##..#',
    '#....#..C..#....##L.#',
    '##.###.....#........#',
    '#..........##.#######',
    '#...l.....l.......lL#',
    '#.##.####.##.####.###',
    '#.#L...#....#....#..#',
    '#.#..l.#.L..#.C..W.L#',
    '#.W..C.#..l.#..l.#..#',
    '#.#....####.#..L.#.K#',
    '#.######.....###.####',
    '#...l......l......lH#',
    '#L..C..###D####.....#',
    '########G.l.G########',
    '########..G..########',
    '#####################'],
  sotano: [
    '#####################',
    '#G...#.....#.....L.G#',
    '#....#..L..#........#',
    '#.C....#...#..####..#',
    '#....#.#......#..#..#',
    '####.#.####.###.L#..#',
    '#....#....#........##',
    '#.##.####.#.####.##.#',
    '#.#L....#...#..#....#',
    '#.#.....###.#.L#.##.#',
    '#.####.##...#..#.#..#',
    '#......#..#.##.#.#.L#',
    '#.L##..#.L#......##.#',
    '####...####.####.#..#',
    '#......#..........lH#',
    '#.C..L....C..L...#..#',
    '#####################',
    '#####################',
    '#####################'],
  almacen: [
    '#################',
    '#S...C....C.....#',
    '#.l##..##..##.l.#',
    '#..##..##..##.C.#',
    '#....C.l........#',
    '#.C....####..C..#',
    '#...l..W..W..l..#',
    '#..##..####..##.#',
    '#..##...l....##.#',
    '#.....C..C......#',
    '#.##.......##.C.#',
    '#.##.l##..l##...#',
    '#.....##.C....l.#',
    '#...C.......C...#',
    '#################']
};
const C = 3, WALLH = 4, LOW = -5;

/* ---------- Guardado ---------- */
const KEY = 'simio-nocturno-v1';
const save = { coins: 0, xp: 0, furs: [0], fur: 0, hats: [0], hat: 0, best: 0, ctrl: 'stick', sens: 1, vol: .8, scare: 'full', map: 'azar', role: 'azar', killer: 0 };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* sin guardado */ }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* sin guardado */ } };
const level = () => Math.floor(Math.sqrt(save.xp / 40)) + 1;

/* ---------- Sonido sintetizado ---------- */
const snd = {
  ctx: null,
  start() {
    try {
      if (!this.ctx) {
        const A = window.AudioContext || window.webkitAudioContext;
        if (!A) return;
        const c = this.ctx = new A();
        this.out = c.createGain(); this.out.gain.value = save.vol; this.out.connect(c.destination);
        const b = this.buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        this.hum = c.createGain(); this.hum.gain.value = 0; this.hum.connect(this.out);
        for (const f of [41, 43.5, 82.7]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const l = c.createBiquadFilter(); l.frequency.value = 130; o.connect(l); l.connect(this.hum); o.start(); }
      }
      if (this.ctx.state !== 'running') { const p = this.ctx.resume(); if (p) p.catch(() => {}); }
    } catch (e) { this.ctx = null; }
  },
  tone(f0, f1, dur, vol, type = 'sine', pan = 0) {
    if (!this.ctx || vol < .004) return;
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); this.pan(g, pan); o.start(t); o.stop(t + dur);
  },
  noise(freq, dur, vol, pan = 0, type = 'lowpass') {
    if (!this.ctx || vol < .004) return;
    const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.buf; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); this.pan(g, pan); s.start(t, Math.random()); s.stop(t + dur);
  },
  pan(node, p) {
    if (p && this.ctx.createStereoPanner) { const n = this.ctx.createStereoPanner(); n.pan.value = clamp(p, -1, 1); node.connect(n); n.connect(this.out); } else node.connect(this.out);
  },
  at(pos, fn) { // volumen y lado según la posición
    const dx = pos.x - cam.position.x, dz = pos.z - cam.position.z, d = Math.hypot(dx, dz, (pos.y - cam.position.y) * 2);
    const side = d > .1 ? (dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw)) / d : 0;
    fn(clamp(1 - d / 28, 0, 1) ** 1.6, side * .8);
  },
  step(v) { this.noise(420, .09, .28 * v); },
  coin() { this.tone(880, 1320, .12, .14, 'triangle'); setTimeout(() => this.tone(1320, 1760, .16, .12, 'triangle'), 70); },
  glass() { this.noise(3200, .5, .5, 0, 'highpass'); this.tone(2400, 900, .3, .1, 'triangle'); },
  growl(pos, v = 1) { this.at(pos, (g, p) => { this.tone(95, 48, .8, .35 * g * v, 'sawtooth', p); this.noise(300, .7, .4 * g * v, p); }); },
  scare() { const s = save.scare === 'soft' ? .3 : 1; this.noise(2600, .9, .7 * s); this.tone(720, 130, .9, .4 * s, 'sawtooth'); this.tone(760, 90, .9, .35 * s, 'square'); }
};

/* ---------- Motor gráfico ---------- */
let R;
try {
  if (!T) throw new Error('three');
  R = new T.WebGLRenderer({ canvas: $('view'), antialias: false, powerPreference: 'high-performance' });
} catch (e) {
  $('menu').innerHTML = '<h1>Ardilla Nocturna</h1><p>Este navegador no pudo iniciar los gráficos 3D. Actívalos (WebGL) o abre el juego en Chrome o Safari actualizados.</p>';
  throw e;
}
let ratio = Math.min(devicePixelRatio || 1, 1.75);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(80, 1, .05, 70);
cam.rotation.order = 'YXZ';
scene.add(cam);
scene.fog = new T.Fog('#0b1a17', 3, 30);
const hemi = new T.HemisphereLight('#a7c9bd', '#1b120e', .5);
const torch = new T.SpotLight('#fff1d6', 26, 24, .55, .6, 1.3);
torch.position.set(.15, -.1, 0); torch.target.position.set(0, -.12, -4);
cam.add(torch, torch.target); scene.add(hemi);
const lampPool = [0, 1, 2].map(() => { const l = new T.PointLight('#d8f2dc', 0, 13, 1.4); scene.add(l); return l; });
function resize() {
  const w = innerWidth || 1, h = innerHeight || 1;
  R.setPixelRatio(ratio); R.setSize(w, h, false);
  cam.aspect = w / h; cam.fov = w < h ? 92 : 78; cam.updateProjectionMatrix();
}
addEventListener('resize', resize);

function tex(draw, size = 128) {
  const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t;
}
function grime(g, s, n, a) { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < .6 ? '10,14,12' : '120,80,50'},${Math.random() * a})`; const r = rnd(1, s / 20); g.beginPath(); g.arc(rnd(0, s), rnd(0, s), r, 0, 7); g.fill(); } }
const lam = o => new T.MeshLambertMaterial(o);
const M = {
  wall: lam({ map: tex((g, s) => {
    g.fillStyle = '#b9c4b4'; g.fillRect(0, 0, s, s); g.fillStyle = '#3f7a6e'; g.fillRect(0, s * .5, s, s * .5);
    g.strokeStyle = '#1b3b35'; g.lineWidth = 1.5; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, s * .5 + i * s / 16); g.lineTo(s, s * .5 + i * s / 16); g.stroke(); g.beginPath(); g.moveTo(i * s / 8, s * .5); g.lineTo(i * s / 8, s); g.stroke(); }
    g.fillStyle = '#a62d25'; g.fillRect(0, s * .47, s, s * .035); grime(g, s, 60, .22);
  }, 256) }),
  floor: lam({ map: tex((g, s) => { g.fillStyle = '#6d7469'; g.fillRect(0, 0, s, s); g.fillStyle = '#5c635a'; g.fillRect(0, 0, s / 2, s / 2); g.fillRect(s / 2, s / 2, s / 2, s / 2); grime(g, s, 50, .25); }) }),
  ceil: lam({ map: tex((g, s) => { g.fillStyle = '#4b534e'; g.fillRect(0, 0, s, s); g.strokeStyle = '#272d2a'; g.lineWidth = 4; g.strokeRect(0, 0, s, s); grime(g, s, 30, .3); }) }),
  crate: lam({ map: tex((g, s) => { g.fillStyle = '#8a6238'; g.fillRect(0, 0, s, s); g.strokeStyle = '#4b321a'; g.lineWidth = 10; g.strokeRect(4, 4, s - 8, s - 8); g.beginPath(); g.moveTo(6, 6); g.lineTo(s - 6, s - 6); g.stroke(); grime(g, s, 20, .2); }) }),
  rock: lam({ map: tex((g, s) => { g.fillStyle = '#5b5148'; g.fillRect(0, 0, s, s); grime(g, s, 160, .35); }) }),
  hazard: lam({ map: tex((g, s) => { g.fillStyle = '#d8b32a'; g.fillRect(0, 0, s, s); g.fillStyle = '#1a1a18'; for (let i = -2; i < 4; i++) { g.beginPath(); g.moveTo(i * s / 2, s); g.lineTo(i * s / 2 + s / 4, s); g.lineTo(i * s / 2 + s * 1.25, 0); g.lineTo(i * s / 2 + s, 0); g.fill(); } grime(g, s, 30, .3); }) }),
  steel: lam({ color: '#6f7f7c' }),
  glass: new T.MeshLambertMaterial({ color: '#9fe0d6', transparent: true, opacity: .32, depthWrite: false }),
  lamp: new T.MeshBasicMaterial({ color: '#e9ffe9' }),
  gold: lam({ color: '#ffc02e', emissive: '#7a4a00' }),
  gem: lam({ color: '#ff7a3c', emissive: '#a02c08' }),
  cap: lam({ color: '#6b4222' }),
  card: lam({ color: '#ff4636', emissive: '#8a130a' }),
  water: new T.MeshLambertMaterial({ color: '#2c7f7a', transparent: true, opacity: .78, map: tex((g, s) => { g.fillStyle = '#9ab'; g.fillRect(0, 0, s, s); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(255,255,255,${rnd(.05, .4)})`; g.beginPath(); const x = rnd(0, s), y = rnd(0, s); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 8, x + 28, y); g.stroke(); } }) })
};

/* ---------- Mundo ---------- */
let W = null;
class World {
  constructor() { this.group = new T.Group(); this.solids = []; this.lamps = []; this.floors = []; this.buf = {}; this.loot = []; this.windows = []; this.doors = []; this.fx = []; }
  box(mat, x0, y0, z0, x1, y1, z1, solid = true) {
    const b = this.buf[mat] || (this.buf[mat] = { p: [], n: [], u: [], i: [] }), k = mat === 'crate' ? 1 / (x1 - x0) : mat === 'wall' ? 1 / 4 : 1 / 3;
    const f = (n, a, bb, c, d, w, h, v0 = 0) => {
      const s = b.p.length / 3; b.p.push(...a, ...bb, ...c, ...d); for (let j = 0; j < 4; j++) b.n.push(...n);
      b.u.push(0, v0 * k, w * k, v0 * k, w * k, (v0 + h) * k, 0, (v0 + h) * k); b.i.push(s, s + 1, s + 2, s, s + 2, s + 3);
    };
    const w = x1 - x0, h = y1 - y0, d = z1 - z0, v = mat === 'wall' ? ((y0 - (y0 < -1 ? LOW : 0)) || 0) : 0;
    f([0, 0, 1], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], w, h, v);
    f([0, 0, -1], [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], w, h, v);
    f([1, 0, 0], [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], d, h, v);
    f([-1, 0, 0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], d, h, v);
    f([0, 1, 0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], w, d);
    f([0, -1, 0], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], w, d);
    if (solid) return this.solid(x0, y0, z0, x1, y1, z1);
  }
  solid(x0, y0, z0, x1, y1, z1) { const s = { x0, y0, z0, x1, y1, z1 }; this.solids.push(s); return s; }
  drop(s) { const i = this.solids.indexOf(s); if (i >= 0) this.solids.splice(i, 1); }
  mesh(geo, mat, x, y, z) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); this.group.add(m); return m; }
  finish() {
    for (const k in this.buf) {
      const b = this.buf[k], g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2)); g.setIndex(b.i);
      this.group.add(new T.Mesh(g, M[k]));
    }
    this.buf = {}; scene.add(this.group);
  }
  lamp(x, y, z) { this.mesh(new T.BoxGeometry(1.2, .08, .3), M.lamp, x, y - .04, z); this.lamps.push(V(x, y - .5, z)); }
  grid(rows, y, opt = {}) {
    const F = { rows, y, w: rows[0].length, h: rows.length, block: new Uint8Array(rows.length * rows[0].length), opaque: new Uint8Array(rows.length * rows[0].length), hard: new Uint8Array(rows.length * rows[0].length), free: [], spawn: null };
    const wall = y < 0 ? 'rock' : 'wall', top = y + WALLH;
    rows.forEach((row, r) => {
      for (let c = 0; c < F.w; c++) {
        const ch = row[c], x = c * C, z = r * C, cx = x + C / 2, cz = z + C / 2, id = r * F.w + c;
        if (ch === '#') { F.block[id] = F.opaque[id] = F.hard[id] = 1; this.box(wall, x, y, z, x + C, top, z + C); continue; }
        if (ch !== 'H' || y < 0) this.box('floor', x, y - (y < 0 ? .5 : 1), z, x + C, y, z + C);
        if (ch !== 'H' || y >= 0) { if (!(y < 0)) this.box('ceil', x, top, z, x + C, top + .3, z + C); }
        if (ch === 'C') { F.block[id] = 1; const s = .85; this.box('crate', cx - s, y, cz - s, cx + s, y + 1.7, cz + s); continue; }
        if (ch === 'W') {
          F.block[id] = F.hard[id] = 1; this.box(wall, x, y + 2.9, z, x + C, top, z + C);
          const m = this.mesh(new T.BoxGeometry(.12, 2.9, C), M.glass, cx, y + 1.45, cz);
          this.windows.push({ F, id, m, s: this.solid(cx - .1, y, z, cx + .1, y + 2.9, z + C), pos: V(cx, y + 1, cz) });
          this.box('steel', cx - .15, y + 2.8, z, cx + .15, y + 2.9, z + C, false);
          continue;
        }
        if (ch === 'D') {
          F.block[id] = F.opaque[id] = F.hard[id] = 1; const g = new T.BoxGeometry(C, WALLH, .4), m = this.mesh(g, M.hazard, cx, y + WALLH / 2, cz);
          this.doors.push({ F, id, m, s: this.solid(x, y, cz - .2, x + C, top, cz + .2), pos: V(cx, y + 1, cz) }); continue;
        }
        if (ch !== 'H') F.free.push(id); else F.block[id] = 1;
        if (ch === 'l') this.lamp(cx, y < 0 ? y + 3.9 : top, cz);
        if (ch === 'S') F.spawn = V(cx, y, cz);
        if (opt.items) {
          if (ch === 'L' || ch === 'G') this.addLoot(ch === 'L' ? 'gold' : 'gem', cx + rnd(-.7, .7), y, cz + rnd(-.7, .7));
          if (ch === 'K') { this.card = this.mesh(new T.BoxGeometry(.5, .32, .05), M.card, cx, y + .7, cz); this.box('steel', cx - .5, y, cz - .3, cx + .5, y + .45, cz + .3); }
          if (ch === 'R') {
            this.box('steel', cx - .8, y, z + .1, cx + .8, y + 1.9, z + 1.3); this.box('hazard', cx - .8, y + 1.9, z + .1, cx + .8, y + 2.1, z + 1.3, false);
            this.mesh(new T.CircleGeometry(.45, 20), new T.MeshBasicMaterial({ color: '#3dffa0' }), cx, y + 1.2, z + 1.32); this.recycler = V(cx, y, z + 1.7); this.lamps.push(V(cx, y + 2, z + 2.4));
          }
        }
      }
    });
    this.floors.push(F); return F;
  }
  addLoot(kind, x, y, z) {
    const m = this.mesh(kind === 'gold' ? new T.SphereGeometry(.17, 10, 8) : new T.OctahedronGeometry(.2), M[kind], x, y + .35, z);
    if (kind === 'gold') { m.scale.y = 1.25; const cap = new T.Mesh(new T.SphereGeometry(.19, 10, 5, 0, 7, 0, 1.5), M.cap); cap.position.y = .05; const stem = new T.Mesh(new T.CylinderGeometry(.02, .03, .1, 5), M.cap); stem.position.y = .27; m.add(cap, stem); }
    this.loot.push({ kind, m, t: 0, val: kind === 'gold' ? 10 : 30 });
  }
  burst(pos, color, n = 14) {
    const g = new T.BufferGeometry(), p = [], v = [];
    for (let i = 0; i < n; i++) { p.push(pos.x, pos.y, pos.z); v.push(rnd(-3, 3), rnd(0, 4), rnd(-3, 3)); }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    const m = new T.Points(g, new T.PointsMaterial({ color, size: .12, transparent: true })); m.frustumCulled = false; this.group.add(m); this.fx.push({ m, v, t: 0 });
  }
  tick(dt) {
    for (let i = this.fx.length - 1; i >= 0; i--) {
      const f = this.fx[i], a = f.m.geometry.attributes.position; f.t += dt;
      for (let j = 0; j < a.count; j++) { f.v[j * 3 + 1] -= 9 * dt; a.setXYZ(j, a.getX(j) + f.v[j * 3] * dt, a.getY(j) + f.v[j * 3 + 1] * dt, a.getZ(j) + f.v[j * 3 + 2] * dt); }
      a.needsUpdate = true; f.m.material.opacity = 1 - f.t;
      if (f.t > 1) { this.group.remove(f.m); f.m.geometry.dispose(); f.m.material.dispose(); this.fx.splice(i, 1); }
    }
  }
  dispose() { scene.remove(this.group); this.group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
}

/* ---------- Rejilla y rutas ---------- */
const cellOf = (F, p) => clamp(Math.floor(p.z / C), 0, F.h - 1) * F.w + clamp(Math.floor(p.x / C), 0, F.w - 1);
const centre = (F, id) => V((id % F.w + .5) * C, F.y, (Math.floor(id / F.w) + .5) * C);
function bfs(F, from) {
  const d = new Int16Array(F.block.length).fill(-1), q = [from]; d[from] = 0;
  for (let i = 0; i < q.length; i++) { const a = q[i], x = a % F.w; for (const n of [x > 0 ? a - 1 : -1, x < F.w - 1 ? a + 1 : -1, a - F.w, a + F.w]) if (n >= 0 && n < d.length && d[n] < 0 && !F.block[n]) { d[n] = d[a] + 1; q.push(n); } }
  return d;
}
function route(F, from, to) {
  const d = bfs(F, to); let a = from; const out = [];
  if (d[a] < 0) return out;
  while (d[a] > 0) { const x = a % F.w; for (const n of [x > 0 ? a - 1 : -1, x < F.w - 1 ? a + 1 : -1, a - F.w, a + F.w]) if (n >= 0 && n < d.length && d[n] === d[a] - 1) { a = n; break; } out.push(centre(F, a)); }
  return out;
}
function clear(F, a, b, map = F.opaque, off = 0) {
  const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), n = Math.ceil(L / .35) || 1, ox = -dz / (L || 1) * off, oz = dx / (L || 1) * off;
  for (let i = 0; i <= n; i++) for (const s of off ? [-1, 1] : [0]) {
    const x = Math.floor((a.x + dx * i / n + ox * s) / C), z = Math.floor((a.z + dz * i / n + oz * s) / C);
    if (x < 0 || z < 0 || x >= F.w || z >= F.h || map[z * F.w + x]) return false;
  }
  return true;
}
// alcance físico: el vidrio intacto detiene; estar en la propia celda de la ventana no
function touch(F, a, b) { const n = cellOf(F, b), o = F.hard[n]; if (o && !F.opaque[n]) { const m = (n % F.w + .5) * C; if ((a.x - m) * (b.x - m) < 0) return false; F.hard[n] = 0; const ok = clear(F, a, b, F.hard); F.hard[n] = o; return ok; } return clear(F, a, b, F.hard); }
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/* ---------- Criaturas ---------- */
const geoS = new T.SphereGeometry(1, 12, 9), geoC = new T.CylinderGeometry(1, .8, 1, 8), geoB = new T.BoxGeometry(1, 1, 1), geoK = new T.ConeGeometry(1, 1, 8);
function part(parent, geo, mat, x, y, z, sx, sy = sx, sz = sx) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m; }
function limb(parent, mat, x, y, z, len, r, hand) { const g = new T.Group(); g.position.set(x, y, z); part(g, geoC, mat, 0, -len / 2, 0, r, len, r); part(g, geoS, hand || mat, 0, -len, 0, r * 1.5); parent.add(g); return g; }
function ardilla(color, hat = 0) {
  const g = new T.Group(), fur = lam({ color }), belly = lam({ color: '#f3dfc0' }), dark = lam({ color: '#15110f' }), pink = lam({ color: '#c9756b' }), white = lam({ color: '#fff' });
  part(g, geoS, fur, 0, .44, 0, .25, .33, .23); part(g, geoS, belly, 0, .43, .09, .17, .25, .16);
  const h = new T.Group(); h.position.set(0, .86, .06); g.add(h);
  part(h, geoS, fur, 0, 0, 0, .2, .19, .21); part(h, geoS, belly, 0, -.06, .15, .12, .085, .13); part(h, geoS, pink, 0, -.025, .275, .03, .024, .022);
  for (const s of [-1, 1]) {
    part(h, geoS, belly, s * .1, -.05, .1, .09, .08, .09); part(h, geoS, dark, s * .125, .05, .145, .052, .062, .04); part(h, geoS, white, s * .125, .075, .18, .015);
    const e = part(h, geoK, fur, s * .13, .24, -.03, .065, .2, .045); e.rotation.z = -s * .2; part(h, geoK, dark, s * .155, .36, -.03, .022, .13, .02).rotation.z = -s * .25; part(h, geoB, white, s * .016, -.125, .25, .026, .05, .012);
  }
  g.arms = [-1, 1].map(s => limb(g, fur, s * .22, .62, .06, .32, .05, belly)); g.legs = [-1, 1].map(s => { part(g, geoS, fur, s * .17, .24, .02, .12, .16, .16); return limb(g, fur, s * .15, .2, .06, .15, .06, belly); });
  // cola esponjosa en S
  for (const [y, z, r] of [[.2, -.26, .1], [.34, -.4, .15], [.56, -.47, .19], [.8, -.46, .21], [1.02, -.42, .2], [1.18, -.5, .16], [1.22, -.63, .1]]) part(g, geoS, fur, 0, y, z, r * .85, r, r);
  g.hat = new T.Group(); h.add(g.hat); g.fur = fur; dress(g, color, hat); return g;
}
function dress(g, color, hat) {
  g.fur.color.set(color); g.hat.clear();
  if (hat === 1) { const m = lam({ color: '#f0b429' }); part(g.hat, geoS, m, 0, .1, 0, .25, .18, .25); part(g.hat, geoC, m, 0, .1, .05, .29, .03, .29); part(g.hat, geoS, M.lamp, 0, .2, .2, .05); }
  if (hat === 2) { const m = lam({ color: '#c33' }); part(g.hat, geoS, m, 0, .12, -.02, .24, .2, .24); part(g.hat, geoS, lam({ color: '#fff' }), 0, .34, -.02, .07); }
  if (hat === 3) { part(g.hat, geoC, M.gold, 0, .2, 0, .19, .1, .19); for (let i = 0; i < 6; i++) part(g.hat, geoK, M.gold, Math.sin(i * 1.047) * .16, .3, Math.cos(i * 1.047) * .16, .04, .13, .04); }
}
function glow(c) { return new T.MeshBasicMaterial({ color: c, fog: false }); }
function ciego() { // sin ojos, con bocinas por orejas
  const g = new T.Group(), s = lam({ color: '#b9a48f' }), d = lam({ color: '#2a0d0b' }), t = lam({ color: '#efe6cf' }), rust = lam({ color: '#7d4a32' });
  part(g, geoS, s, 0, 1.55, 0, .42, .62, .33); for (let i = 0; i < 4; i++) part(g, geoB, d, 0, 1.3 + i * .17, .3, .5 - i * .05, .03, .06);
  const h = g.head = new T.Group(); h.position.set(0, 2.25, .2); g.add(h);
  part(h, geoS, s, 0, 0, 0, .3, .38, .3); part(h, geoS, d, 0, -.1, .2, .17, .24, .14);
  for (let i = 0; i < 6; i++) { const a = (i - 2.5) * .052; part(h, geoK, t, a, .06, .32, .022, .12, .022).rotation.x = Math.PI; part(h, geoK, t, a, -.27, .31, .022, .12, .022); }
  for (const k of [-1, 1]) { const c = part(h, geoK, rust, k * .42, .12, 0, .2, .42, .2); c.rotation.z = k * Math.PI / 2; }
  g.arms = [-1, 1].map(k => limb(g, s, k * .46, 1.95, .1, 1.6, .09)); g.legs = [-1, 1].map(k => limb(g, s, k * .2, 1.05, 0, .95, .12)); return g;
}
function maniqui() {
  const g = new T.Group(), s = lam({ color: '#ded6c8' }), d = lam({ color: '#5b2a22' });
  part(g, geoC, s, 0, 1.7, 0, .34, .85, .22); part(g, geoS, s, 0, 1.2, 0, .26, .22, .2);
  const h = g.head = new T.Group(); h.position.set(0, 2.42, 0); g.add(h); part(h, geoS, s, 0, 0, 0, .19, .27, .21); part(h, geoB, d, 0, 0, .205, .012, .42, .02);
  for (let i = -3; i < 4; i++) part(h, geoB, d, 0, i * .055, .21, .09, .01, .02);
  g.arms = [-1, 1].map(k => limb(g, s, k * .4, 2.05, 0, 1.15, .07, d)); g.legs = [-1, 1].map(k => limb(g, s, k * .15, 1.1, 0, 1, .09, d)); return g;
}
function cazador(K) {
  const g = new T.Group(), s = lam({ color: K.skin }), d = lam({ color: '#1a1210' }), e = glow(K.eye), b = K.bulk;
  part(g, geoS, d, 0, 1.5, 0, .36 * b, .55, .3 * b); for (let i = 0; i < 5; i++) part(g, geoS, s, 0, 1.18 + i * .16, .03, .43 * b, .045, .34 * b); part(g, geoS, s, 0, 1.98, -.05, .5 * b, .17, .25);
  const h = g.head = new T.Group(); h.position.set(0, 2.3, .16); g.add(h); part(h, geoS, s, 0, .05, 0, .26, .3, .3); part(h, geoB, s, 0, -.24, .1, .28, .1, .3); part(h, geoB, d, 0, -.15, .12, .24, .1, .28);
  for (const k of [-1, 1]) { part(h, geoS, d, k * .11, .04, .22, .09); part(h, geoS, e, k * .11, .04, .29, .035); const c = part(h, geoK, s, k * .2, .38, -.05, .06, .36, .06); c.rotation.z = -k * .5; }
  g.arms = [-1, 1].map(k => limb(g, s, k * .52 * b, 1.95, 0, 1.35, .1 * b, d)); g.legs = [-1, 1].map(k => limb(g, s, k * .2, 1.05, 0, .95, .12 * b, d));
  if (b > 1.2) part(g.arms[1], geoB, lam({ color: '#6f7f7c' }), 0, -1.45, 0, .55, .4, .7); return g;
}
function abisal() {
  const g = new T.Group(), s = lam({ color: '#24413f' }), t = lam({ color: '#e8f0d8' }), d = lam({ color: '#360d10' }); g.seg = [];
  for (let i = 0; i < 7; i++) { const m = part(g, geoS, s, 0, 0, -i * .62, .62 - i * .075, .55 - i * .07, .6); g.seg.push(m); if (i > 0 && i < 6) part(m, geoK, s, 0, 1.1, 0, .16, 1, .5); }
  const h = g.head = new T.Group(); h.position.z = .4; g.add(h); part(h, geoS, s, 0, .1, 0, .6, .42, .6); part(h, geoS, d, 0, -.05, .35, .42, .24, .3); part(h, geoS, s, 0, -.3, .1, .5, .14, .6);
  for (let i = 0; i < 7; i++) { const a = (i - 3) * .12; part(h, geoK, t, a, .1, .62 - Math.abs(a) * .3, .035, .2, .035).rotation.x = Math.PI; part(h, geoK, t, a, -.18, .6 - Math.abs(a) * .3, .035, .2, .035); }
  for (const k of [-1, 1]) part(h, geoS, glow('#b6ff5e'), k * .36, .3, .36, .08);
  const l = part(h, geoS, glow('#d8ffb0'), 0, .95, .7, .11); part(h, geoC, s, 0, .68, .45, .02, .62, .02).rotation.x = .7; g.lure = l; return g;
}
function stride(g, t, amt) { const s = Math.sin(t) * amt; g.arms[0].rotation.x = s; g.arms[1].rotation.x = -s; g.legs[0].rotation.x = -s * .8; g.legs[1].rotation.x = s * .8; if (g.head) g.head.rotation.z = Math.sin(t * .5) * .08; }
function freeModel(g) { scene.remove(g); g.traverse(o => { if (o.material && !Object.values(M).includes(o.material)) o.material.dispose(); }); }

/* ---------- Agentes sobre la rejilla ---------- */
class Agent {
  constructor(F, model, pos) { this.F = F; this.g = model; this.pos = pos.clone(); this.path = []; this.t = rnd(0, 9); this.speed = 3; this.think = 0; this.dir = 0; this.alive = true; scene.add(model); model.position.copy(pos); }
  goto(p) { const to = cellOf(this.F, p); let a = to; if (this.F.block[to]) { let best = 1e9; for (const n of this.F.free) { const c = centre(this.F, n), d = flat(c, p) + (flat(c, p) < 5 && touch(this.F, c, p) ? 0 : 50); if (d < best) { best = d; a = n; } } } this.path = route(this.F, cellOf(this.F, this.pos), a); this.dest = p.clone(); }
  wander(near) { const f = this.F, d = bfs(f, cellOf(f, this.pos)); const o = f.free.filter(i => d[i] > 2 && (!near || flat(centre(f, i), near) < 15)); if (o.length) this.goto(centre(f, pick(o))); }
  step(dt, sp) {
    while (this.path.length > 1 && clear(this.F, this.pos, this.path[1], this.F.block, .5)) this.path.shift();
    const n = this.path[0]; let moving = 0;
    if (n) { const d = flat(this.pos, n), m = sp * dt; if (d <= m || d < .05) { this.pos.x = n.x; this.pos.z = n.z; this.path.shift(); } else { this.pos.x += (n.x - this.pos.x) / d * m; this.pos.z += (n.z - this.pos.z) / d * m; this.face(n, dt); } moving = 1; }
    this.show(dt, moving * sp);
  }
  lunge(p, dt, sp) { const d = flat(this.pos, p); if (d > .5) { const m = Math.min(sp * dt, d); this.pos.x += (p.x - this.pos.x) / d * m; this.pos.z += (p.z - this.pos.z) / d * m; } this.face(p, dt); this.show(dt, sp); }
  face(p, dt) { let a = Math.atan2(p.x - this.pos.x, p.z - this.pos.z) - this.dir; a = Math.atan2(Math.sin(a), Math.cos(a)); this.dir += a * Math.min(1, dt * 9); }
  show(dt, sp) { const was = Math.floor(this.t / Math.PI); this.t += dt * (1.5 + sp * 1.6); stride(this.g, this.t, clamp(sp * .16, .05, .9)); this.g.position.copy(this.pos); this.g.rotation.y = this.dir; if (sp > 0 && this.heavy && Math.floor(this.t / Math.PI) !== was) snd.at(this.pos, (v, p) => snd.noise(170, .16, .55 * v, p)); }
}

/* ---------- Jugador ---------- */
const P = { pos: V(), vel: V(), yaw: 0, pitch: 0, r: .34, h: .95, eye: .82, ground: false, wall: null, climbing: false, noise: 0, stride: 0, water: false, dead: 0, jumpBuf: 0, coyote: 0 };
const hands = [-1, 1].map(s => { const g = new T.Group(), fur = lam({ color: '#a8502a' }), skin = lam({ color: '#d9b48c' }), claw = lam({ color: '#3a2a22' }); const a = part(g, geoC, fur, 0, 0, .3, .05, .62, .05); a.rotation.x = Math.PI / 2 - .25; part(g, geoS, fur, 0, .065, -.03, .078, .05, .09); part(g, geoS, skin, 0, .045, -.05, .07, .04, .08); for (let i = -1; i < 3; i++) { part(g, geoS, skin, i * .036 - .018, .055, -.12, .02, .02, .05); part(g, geoK, claw, i * .036 - .018, .055, -.185, .009, .05, .009).rotation.x = -Math.PI / 2; } g.fur = fur; g.side = s; g.off = V(); g.position.set(s * .3, -.34, -.5); cam.add(g); return g; });
const inp = { x: 0, y: 0, glide: false, climb: false, strokes: [], grip: [false, false] };
const hit = (s, p) => p.x + P.r > s.x0 && p.x - P.r < s.x1 && p.z + P.r > s.z0 && p.z - P.r < s.z1 && p.y + P.h > s.y0 && p.y < s.y1;
function slide(ax, d) {
  const p = P.pos; p[ax] += d;
  for (const s of W.solids) if (hit(s, p)) {
    if (ax === 'y') { if (d <= 0) { p.y = s.y1 + 1e-4; if (P.vel.y < -7) makeNoise(9); P.ground = true; } else p.y = s.y0 - P.h - 1e-4; P.vel.y = 0; }
    else { p[ax] = d > 0 ? s[ax + '0'] - P.r - 1e-4 : s[ax + '1'] + P.r + 1e-4; P.vel[ax] = 0; }
  }
}
function nearWall() {
  const p = P.pos, e = .3; let best = null, bd = 9;
  for (const s of W.solids) if (p.x + P.r + e > s.x0 && p.x - P.r - e < s.x1 && p.z + P.r + e > s.z0 && p.z - P.r - e < s.z1 && p.y + P.h * .8 > s.y0 && p.y < s.y1 - .02) {
    const dx = p.x < s.x0 ? s.x0 - p.x : p.x > s.x1 ? s.x1 - p.x : 0, dz = p.z < s.z0 ? s.z0 - p.z : p.z > s.z1 ? s.z1 - p.z : 0, d = Math.hypot(dx, dz);
    if (d > .01 && d < bd) { bd = d; best = { x: dx / d, z: dz / d, s }; }
  }
  return best;
}
function movePlayer(dt) {
  const sin = Math.sin(P.yaw), cos = Math.cos(P.yaw), v = P.vel, arms = save.ctrl === 'arms' && !kb.any, mon = G.playerMon;
  P.wall = mon ? null : nearWall(); P.water = W.pool && P.pos.y < -.1;
  P.coyote = P.ground ? .12 : P.coyote - dt; P.jumpBuf -= dt;
  let mx = inp.x, my = inp.y; const mag = Math.min(1, Math.hypot(mx, my)), top = mon ? KILLERS[save.killer].speed : P.water ? 2.8 : 6.5;
  P.climbing = !!P.wall && (inp.climb || arms && (inp.grip[0] || inp.grip[1]) && !P.ground);
  if (arms) {
    for (const s of inp.strokes) {
      const touch = P.ground || P.coyote > 0 || P.wall || P.water; if (!touch) continue;
      const k = P.water ? .012 : .024, f = s.dy * k, r = -s.dx * k;
      if (P.wall && !P.ground || P.wall && s.dy > 0 && (-sin * P.wall.x - cos * P.wall.z) > .5) { v.y = clamp(v.y + s.dy * .05, -4, 5.2); v.x += P.wall.x * .1; v.z += P.wall.z * .1; if (s.dy > 0) P.climbT = .16; }
      else { v.x += -sin * f + cos * r; v.z += -cos * f - sin * r; if (Math.abs(s.dy) > 26 && P.ground) v.y = Math.min(6, v.y + 1.6); }
      const h = Math.hypot(v.x, v.z), lim = top * 1.2; if (h > lim) { v.x *= lim / h; v.z *= lim / h; }
    }
    inp.strokes.length = 0;
  }
  P.climbT = (P.climbT || 0) - dt;
  if (P.climbing) {
    P.glide = false; P.climbUp = arms ? 0 : my;
    if (!arms) { const face = -sin * P.wall.x - cos * P.wall.z; v.y = 3.9 * my * (face > -.3 ? 1 : -1); const tx = -P.wall.z, tz = P.wall.x, sg = tx * cos - tz * sin > 0 ? 1 : -1; v.x = tx * mx * 2.6 * sg + P.wall.x * (my > 0 ? 1.8 : .4); v.z = tz * mx * 2.6 * sg + P.wall.z * (my > 0 ? 1.8 : .4); if (mag > .3) makeNoise(2.5); }
    else if (P.climbT <= 0) { v.x *= .7; v.z *= .7; v.y *= .8; }
  } else {
    const ax = P.ground ? 14 : P.water ? 5 : 4;
    if (!arms) { const k = Math.min(1, ax * dt), tx = (cos * mx - sin * my) * top, tz = (-sin * mx - cos * my) * top; if (P.ground || P.water || mag > .1) { v.x += (tx - v.x) * k; v.z += (tz - v.z) * k; } }
    else { const f = Math.exp(-(P.ground ? 2.6 : .5) * dt); v.x *= f; v.z *= f; }
    P.glide = inp.glide && !mon && !P.water && !P.ground && P.coyote <= 0 && v.y < 0;
    v.y -= 13 * dt; if (P.glide) v.y = Math.max(v.y, -1.7);
    if (P.water) { const want = clamp((-.5 - P.pos.y) * 5, -2, 2.5); v.y += (want - v.y) * Math.min(1, dt * 7); }
  }
  if (P.jumpBuf > 0) {
    if (P.climbing || P.wall && !P.ground && P.coyote <= 0) { v.y = 5.6; v.x = -P.wall.x * 4.5 - sin * 2; v.z = -P.wall.z * 4.5 - cos * 2; P.jumpBuf = 0; inp.climb = false; $('bClimb').classList.remove('on'); snd.step(.8); }
    else if (P.coyote > 0 || P.water) { v.y = 6.4; P.jumpBuf = P.coyote = 0; makeNoise(6); snd.step(.8); if (W.pool) snd.noise(700, .2, .1); }
  }
  P.ground = false;
  v.y = Math.max(v.y, -16);
  slide('x', v.x * dt); slide('z', v.z * dt); slide('y', v.y * dt);
  if (P.pos.y < -12) G.respawn();
  const sp = Math.hypot(v.x, v.z);
  if (P.ground && sp > .4) { const o = Math.floor(P.stride / Math.PI); P.stride += dt * (2.5 + sp * 1.35); if (Math.floor(P.stride / Math.PI) !== o) { snd.step(clamp(sp / 6, .15, 1)); if (sp > 3.4) makeNoise(sp * 1.75); } }
  P.noise = Math.max(0, P.noise - dt * 14);
}
function makeNoise(rad) { P.noise = Math.max(P.noise, rad); if (G.hear) G.hear(P.pos, rad); }
function viewPlayer(dt) {
  cam.position.set(P.pos.x, P.pos.y + P.eye + (calm ? 0 : Math.sin(P.stride * 2) * .025), P.pos.z); cam.rotation.set(P.pitch, P.yaw, 0);
  const sp = Math.hypot(P.vel.x, P.vel.z);
  for (const h of hands) {
    h.visible = !G.playerMon; const a = P.stride + (h.side > 0 ? Math.PI : 0), k = P.ground ? clamp(sp / 5, 0, 1) : .2; const t = V(h.side * (cam.aspect < 1 ? .2 : .3), -.34, -.5);
    if (P.climbing) { const c = Math.sin(G.time * 7 * (Math.hypot(inp.x, inp.y) > .2 ? 1 : 0) + (h.side > 0 ? Math.PI : 0)); t.set(h.side * .26, .02 + c * .14, -.5); }
    else if (P.glide) t.set(h.side * (cam.aspect < 1 ? .27 : .55), -.12 + Math.sin(G.time * 9) * .01, -.55);
    else { t.y += Math.max(0, Math.sin(a)) * .16 * k - .05 * k; t.z += Math.cos(a) * .22 * k; }
    t.add(h.off); h.position.lerp(t, Math.min(1, dt * 16));
  }
}

/* ---------- Interfaz ---------- */
const G = window.ARDILLA = { state: 'menu', mode: null, time: 0, P, inp };
const SCREENS = ['menu', 'caza', 'tienda', 'ajustes', 'pausa', 'fin'];
let setFrom = 'menu', msgT = 0;
function show(id) { for (const s of SCREENS) $(s).hidden = s !== id; $('hud').hidden = !!id; if (id) { releaseAll(); refresh(); } }
function say(t, s = 3) { $('msg').textContent = t; $('msg').style.opacity = 1; msgT = s; }
function refresh() {
  $('wallet').textContent = `${save.coins} monedas · Nivel ${level()}${save.best ? ` · Récord en el agua: ronda ${save.best}` : ''}`;
  $('shopCoins').textContent = `Tienes ${save.coins} monedas`;
  document.querySelectorAll('.seg[data-key] button').forEach(b => b.setAttribute('aria-pressed', save[b.parentNode.dataset.key] === b.dataset.v));
  $('ctrlHelp').textContent = save.ctrl === 'stick' ? 'Palanca para moverte: inclínala poco para ir en silencio. Desliza en el resto de la pantalla para mirar. Mantén Trepar junto a un muro. En el aire, mantén Saltar para planear.' : 'Como en VR: desliza hacia abajo en cada pata para empujarte, y hacia arriba para retroceder. Contra un muro, desliza abajo para subir y mantén para colgarte. Mira deslizando fuera de las patas. En el aire, mantén Saltar para planear.';
  $('sens').value = save.sens; $('vol').value = save.vol;
  document.body.className = save.ctrl;
  const L = level(); if (KILLERS[save.killer].lvl > L) save.killer = 0;
  $('killers').innerHTML = KILLERS.map((k, i) => `<button data-i="${i}" aria-pressed="${save.killer === i}" ${k.lvl > L ? 'disabled' : ''}>${k.n}${k.lvl > L ? ` (nivel ${k.lvl})` : ''}</button>`).join('');
  const item = (own, eq, n, c, i, sw) => `<button data-i="${i}" aria-pressed="${eq}" ${!own && c > save.coins ? 'disabled' : ''}>${sw}${n}<br>${eq ? 'Puesto' : own ? 'Usar' : c + ' monedas'}</button>`;
  $('furs').innerHTML = FURS.map((f, i) => item(save.furs.includes(i), save.fur === i, f[0], f[2], i, `<i style="background:${f[1]}"></i>`)).join('');
  $('hats').innerHTML = HATS.map((f, i) => item(save.hats.includes(i), save.hat === i, f[0], f[1], i, '')).join('');
  hands.forEach(h => h.fur.color.set(FURS[save.fur][1]));
  if (G.menuSq) dress(G.menuSq, FURS[save.fur][1], save.hat);
}
function shop(listId, own, eq, costs) { $(listId).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const i = +b.dataset.i; if (!save[own].includes(i)) { if (save.coins < costs[i]) return; save.coins -= costs[i]; save[own].push(i); snd.coin(); } save[eq] = i; store(); refresh(); }); }
shop('furs', 'furs', 'fur', FURS.map(f => f[2])); shop('hats', 'hats', 'hat', HATS.map(h => h[1]));
$('killers').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) { save.killer = +b.dataset.i; store(); refresh(); } });
document.querySelectorAll('.seg[data-key]').forEach(s => s.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { save[s.dataset.key] = b.dataset.v; store(); refresh(); } }));
$('sens').addEventListener('input', e => { save.sens = +e.target.value; store(); });
$('vol').addEventListener('input', e => { save.vol = +e.target.value; if (snd.out) snd.out.gain.value = save.vol; store(); });
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b) snd.start(); const g = b && b.dataset.go; if (!g) return; if (g === 'base' || g === 'agua') start(g); else { if (g === 'ajustes') setFrom = 'menu'; show(g); } });
$('startCaza').onclick = () => start('caza'); $('again').onclick = () => start(G.mode); $('finMenu').onclick = $('quit').onclick = () => toMenu();
$('resume').onclick = () => { G.state = 'play'; show(null); }; $('pSet').onclick = () => { setFrom = 'pausa'; show('ajustes'); }; $('setBack').onclick = () => show(setFrom);
$('bPause').onclick = () => pause();
function pause() { if (G.state === 'play') { G.state = 'pause'; show('pausa'); } }
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); releaseAll(); if (snd.ctx) snd.ctx.suspend().catch(() => {}); } else if (snd.ctx) snd.ctx.resume().catch(() => {}); });
addEventListener('blur', () => releaseAll());
function earn(c, xp = c) { save.coins += c; save.xp += xp; store(); }
function finish(t, p) { G.state = 'over'; $('finT').textContent = t; $('finP').textContent = p; show('fin'); }

/* ---------- Entrada: táctil, ratón y teclado ---------- */
const touches = new Map(), kb = { any: false, k: new Set() };
function look(dx, dy) { const k = .0052 * save.sens; P.yaw -= dx * k; P.pitch = clamp(P.pitch - dy * k, -1.35, 1.35); }
function setStick(t, x, y) { const r = 52; let dx = x - t.ox, dy = y - t.oy; const d = Math.hypot(dx, dy); if (d > r) { dx *= r / d; dy *= r / d; } inp.x = Math.abs(dx) < 5 ? 0 : dx / r; inp.y = Math.abs(dy) < 5 ? 0 : -dy / r; $('stick').firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; }
function endTouch(id) {
  const t = touches.get(id); if (!t) return; touches.delete(id);
  if (t.role === 'stick') { inp.x = inp.y = 0; const s = $('stick'); s.firstElementChild.style.transform = ''; s.style.cssText = ''; }
  if (t.role === 'arm') { inp.grip[t.i] = false; hands[t.i].off.set(0, 0, 0); $(t.i ? 'padR' : 'padL').classList.remove('grip'); }
}
function releaseAll() { for (const id of [...touches.keys()]) endTouch(id); kb.k.clear(); kb.any = false; inp.x = inp.y = 0; inp.climb = inp.glide = false; inp.strokes.length = 0; $('bClimb').classList.remove('on'); }
const inside = (id, x, y) => { const r = $(id).getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
const view = $('view');
view.addEventListener('pointerdown', e => {
  if (G.state !== 'play') return; e.preventDefault(); snd.start();
  try { view.setPointerCapture(e.pointerId); } catch (x) { /* puntero ya liberado */ }
  const x = e.clientX, y = e.clientY, t = { role: 'look', x, y };
  const has = r => [...touches.values()].some(o => o.role === r);
  if (e.pointerType !== 'mouse') {
    if (save.ctrl === 'arms') { for (const i of [0, 1]) if (inside(i ? 'padR' : 'padL', x, y) && !inp.grip[i]) { t.role = 'arm'; t.i = i; t.sx = x; t.sy = y; inp.grip[i] = true; $(i ? 'padR' : 'padL').classList.add('grip'); break; } }
    else if (x < innerWidth * .42 && y > innerHeight * .35 && !has('stick')) {
      t.role = 'stick'; t.ox = clamp(x, 66, innerWidth - 66); t.oy = clamp(y, 66, innerHeight - 66); const s = $('stick'); s.style.left = t.ox - 62 + 'px'; s.style.top = t.oy - 62 + 'px'; s.style.bottom = 'auto'; setStick(t, x, y);
    }
  }
  touches.set(e.pointerId, t);
});
view.addEventListener('pointermove', e => {
  const t = touches.get(e.pointerId); if (!t) return; const dx = e.clientX - t.x, dy = e.clientY - t.y; t.x = e.clientX; t.y = e.clientY;
  if (t.role === 'look') look(dx, dy);
  else if (t.role === 'stick') setStick(t, t.x, t.y);
  else { inp.strokes.push({ dx, dy }); const o = hands[t.i].off; o.set(clamp((t.x - t.sx) / 400, -.2, .2), clamp(-(t.y - t.sy) / 500, -.12, .3), clamp((t.y - t.sy) / 300, -.35, .3)); }
});
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) view.addEventListener(n, e => endTouch(e.pointerId));
for (const n of ['touchstart', 'touchmove']) view.addEventListener(n, e => e.preventDefault(), { passive: false });
for (const n of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
// Botones de juego: responden al tocar; arrastrar desde ellos también gira la cámara
function hold(id, down, up) {
  const b = $(id); let px, py, on = null;
  b.addEventListener('pointerdown', e => { if (G.state !== 'play') return; e.preventDefault(); snd.start(); on = e.pointerId; px = e.clientX; py = e.clientY; try { b.setPointerCapture(on); } catch (x) { /* puntero ya liberado */ } b.classList.add('on'); down(); });
  b.addEventListener('pointermove', e => { if (e.pointerId !== on) return; look(e.clientX - px, e.clientY - py); px = e.clientX; py = e.clientY; });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, e => { if (e.pointerId !== on) return; on = null; b.classList.remove('on'); if (up) up(); });
  b.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
}
const act = () => { if (G.act) G.act.fn(); };
let shoutT = 0;
function shout() { if (shoutT > 0 || G.playerMon) return; shoutT = 1.5; snd.tone(300, 620, .22, .3, 'sawtooth'); setTimeout(() => snd.tone(620, 260, .3, .3, 'sawtooth'), 180); makeNoise(26); }
hold('bJump', () => { P.jumpBuf = .15; inp.glide = true; }, () => { inp.glide = false; }); hold('bClimb', () => { inp.climb = true; }, () => { inp.climb = false; }); hold('bAct', act); hold('bShout', shout);
const KEYS = { KeyW: 1, KeyA: 1, KeyS: 1, KeyD: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1, Space: 1, ShiftLeft: 1 };
function keys() { const h = (...a) => a.some(k => kb.k.has(k)) ? 1 : 0; kb.any = [...kb.k].some(k => KEYS[k]); inp.x = h('KeyD', 'ArrowRight') - h('KeyA', 'ArrowLeft'); inp.y = h('KeyW', 'ArrowUp') - h('KeyS', 'ArrowDown'); inp.climb = !!h('ShiftLeft'); inp.glide = !!h('Space'); }
addEventListener('keydown', e => {
  if (e.code === 'Escape') { if (G.state === 'play') pause(); else if (G.state === 'pause' && !$('pausa').hidden) $('resume').click(); return; }
  if (G.state !== 'play') return; if (e.code === 'Space') e.preventDefault(); if (e.repeat) return;
  if (KEYS[e.code]) { kb.k.add(e.code); keys(); } if (e.code === 'Space') P.jumpBuf = .15; if (e.code === 'KeyE') act(); if (e.code === 'KeyQ') shout();
});
addEventListener('keyup', e => { if (kb.k.delete(e.code)) keys(); });

/* ---------- Partidas ---------- */
let agents = [], extras = [];
function reset() {
  if (W) W.dispose(); for (const a of agents) freeModel(a.g); for (const m of extras) freeModel(m); agents = []; extras = [];
  Object.assign(G, { act: null, hear: null, tick: null, playerMon: false, time: 0, spect: null, menuSq: null, scare: null, respawn: () => {} }); $('hud').classList.remove('spect');
  P.vel.set(0, 0, 0); P.pitch = 0; P.yaw = 0; P.noise = 0; P.h = .95; P.eye = .82; P.r = .34; P.jumpBuf = 0; P.ground = false; P.climbing = false; shoutT = 0; W = new World();
  scene.fog.far = 30; scene.fog.color.set('#0b1a17'); scene.background = scene.fog.color; hemi.intensity = .5; torch.visible = true; $('flash').style.opacity = 0; $('msg').style.opacity = 0; msgT = 0;
}
function start(mode) {
  reset(); G.mode = mode; G.state = 'play'; show(null); ({ base: playBase, agua: playWater, caza: playHunt })[mode](); W.finish(); $('noise').hidden = mode === 'agua' || G.playerMon; if (snd.hum) snd.hum.gain.value = .16;
}
function toMenu() {
  reset(); G.state = 'menu'; if (snd.hum) snd.hum.gain.value = .08;
  W.grid(MAPS.base, 0, { items: true }); W.finish(); torch.visible = false; hemi.intensity = 1.1;
  const a = G.menuSq = ardilla(FURS[save.fur][1], save.hat); a.position.set(6.4, 0, 21.2); a.rotation.y = -1.25; scene.add(a); extras.push(a);
  const m = ciego(); m.position.set(13.6, 0, 23.1); m.rotation.y = -1.57; scene.add(m); extras.push(m); G.menuMon = m; show('menu');
}
function menuCam(dt) {
  const s = !$('tienda').hidden, port = innerWidth < innerHeight; const p = s ? V(4.9, .85, 21.7) : V(3.4, .95, 22.1), t = s ? V(6.4, port ? .15 : .7, port ? 21.2 : 20.7) : V(9, port ? .9 : 1.25, port ? 21.9 : 19.6);
  if (s && !port) t.z = 20.3; cam.position.lerp(p, Math.min(1, dt * 4)); cam.lookAt(t); for (const h of hands) h.visible = false;
  stride(G.menuSq, G.time * 2, .1); stride(G.menuMon, G.time * 1.3, .12); G.menuMon.head.rotation.y = Math.sin(G.time * .7) * .35;
}
function jumpscare(model, then) {
  if (G.scare) return; releaseAll(); P.vel.set(0, 0, 0); snd.scare(); G.scare = { model, then, t: save.scare === 'soft' ? .7 : 1.15, y: P.yaw }; $('flash').style.opacity = save.scare === 'soft' ? .15 : .4;
  if (navigator.vibrate) { try { navigator.vibrate(200); } catch (e) { /* sin vibración */ } }
}
function scareTick(dt) {
  const s = G.scare, m = s.model; s.t -= dt; const hy = m.seg ? 0 : m.head.position.y; const d = m.seg ? 1.7 : .95, sh = calm || save.scare === 'soft' ? 0 : .04;
  P.pitch *= .8; m.position.set(cam.position.x - Math.sin(P.yaw) * d + rnd(-sh, sh), cam.position.y - hy - .04 + rnd(-sh, sh), cam.position.z - Math.cos(P.yaw) * d); m.rotation.y = P.yaw;
  $('flash').style.opacity = Math.max(0, +$('flash').style.opacity - dt * .3); if (s.t <= 0) { G.scare = null; $('flash').style.opacity = 0; s.then(); }
}
function windowsAct() {
  for (const w of W.windows) if (Math.abs(P.pos.y - w.pos.y + 1) < 3 && flat(P.pos, w.pos) < 2.7) return { t: 'Romper', fn: () => breakWindow(w) };
  return null;
}
function breakWindow(w) { const i = W.windows.indexOf(w); if (i < 0) return; W.windows.splice(i, 1); W.drop(w.s); w.m.visible = false; w.F.block[w.id] = w.F.hard[w.id] = 0; W.burst(w.pos, '#bff5ec', 26); snd.glass(); makeNoise(24); }
function stats(a) { const t = a.join('|'); if (G.st !== t || !$('stats').firstChild) { G.st = t; $('stats').innerHTML = a.map(s => `<span>${s}</span>`).join(''); } }

function playBase() {
  const up = W.grid(MAPS.base, 0, { items: true }), low = W.grid(MAPS.sotano, LOW, { items: true }); let bag = [], card = false, total = 0, tip = 0;
  // el techo del sótano es la losa del piso superior; se cierra donde arriba no hay suelo
  MAPS.sotano.forEach((row, r) => { for (let c = 0; c < row.length; c++) if (row[c] !== '#' && MAPS.base[r][c] === '#') W.box('rock', c * C, -1, r * C, c * C + C, 0, r * C + C); });
  for (let r = 0; r < up.h; r++) for (let c = 0; c < up.w; c++) if (MAPS.sotano[r][c] === '#') W.solid(c * C, LOW, r * C, c * C + C, 0, r * C + C);
  W.box('rock', 20 * C, -1, 14 * C, 21 * C, 0, 15 * C); // borde del pozo
  P.pos.copy(up.spawn); P.yaw = -2.4;
  const A = new Agent(up, ciego(), centre(up, 11 * up.w + 15)), B = new Agent(low, maniqui(), centre(low, 1 * low.w + 14)); A.heavy = true; A.mode = 'patrol'; agents.push(A, B);
  const pals = [FURS[2][1], FURS[4][1]].map((c, i) => { const b = new Agent(up, ardilla(c, i + 1), centre(up, up.w * 3 + 3 + i)); b.pal = true; b.back = 0; agents.push(b); return b; });
  G.hear = (pos, rad) => { if (pos.y > -1.5 && flat(pos, A.pos) < rad && !A.eat) { A.goto(pos); if (A.mode === 'patrol') snd.growl(A.pos); A.mode = 'hunt'; A.lose = 7; A.heardP = pos === P.pos; } };
  const spawn = () => { P.pos.copy(up.spawn); P.vel.set(0, 0, 0); P.yaw = -2.4; P.pitch = 0; A.pos.copy(centre(up, 11 * up.w + 15)); A.path = []; A.mode = 'patrol'; B.pos.copy(centre(low, low.w + 14)); B.path = []; B.awake = false; };
  G.respawn = spawn;
  const caught = ag => jumpscare(ag.g, () => { const n = bag.length; bag = []; spawn(); say(n ? `Te atraparon. Perdiste ${n} ${n > 1 ? 'piezas' : 'pieza'}.` : 'Te atraparon.', 4); });
  say('Junta bellotas de oro y ámbar y llévalas a la despensa. El Ciego no ve: te oye.', 6);
  G.tick = dt => {
    for (const l of W.loot) {
      if (l.t > 0) { l.t -= dt; if (l.t <= 0) l.m.visible = true; continue; } l.m.rotation.y += dt * 1.5;
      if (l.m.position.distanceTo(P.pos) < 1.15) { if (bag.length < 5) { bag.push(l); l.t = 60; l.m.visible = false; snd.coin(); makeNoise(3); if (bag.length === 5) say('Llevas todo lo que puedes. Vuelve a la despensa.'); } else if (tip <= 0) { say('No puedes cargar más. Ve a la despensa.', 2); tip = 4; } }
    } tip -= dt;
    if (W.card.visible) { W.card.rotation.y += dt; if (W.card.position.distanceTo(P.pos) < 1.4) { W.card.visible = false; card = true; snd.coin(); say('Tarjeta de acceso. Abre la puerta de riesgo, al sur.', 4); } }
    let a = windowsAct();
    if (bag.length && P.pos.y > -1 && flat(P.pos, W.recycler) < 2.6) a = { t: 'Guardar', fn: () => { const v = bag.reduce((s, l) => s + l.val, 0); if (!v) return; total += v; earn(v); bag = []; snd.coin(); snd.tone(120, 70, .8, .2, 'square'); makeNoise(8); say(`+${v} monedas`); } };
    for (const d of W.doors) if (P.pos.y > -1 && flat(P.pos, d.pos) < 2.8) a = card ? { t: 'Abrir', fn: () => { if (!W.doors.includes(d)) return; W.doors.splice(W.doors.indexOf(d), 1); W.drop(d.s); d.open = true; d.F.block[d.id] = d.F.opaque[d.id] = d.F.hard[d.id] = 0; opening = d; snd.noise(240, 1.2, .6); makeNoise(20); } } : { t: 'Cerrada', fn: () => say('Necesitas la tarjeta de acceso.', 2) };
    if (opening && opening.m.position.y < 7) opening.m.position.y += dt * 2.5; else if (opening) { opening.m.visible = false; opening = null; }
    G.act = a;
    // El Ciego: patrulla, y corre hacia lo que oye
    A.think -= dt; if (A.eat > 0) { A.eat -= dt; A.show(dt, 0); }
    else {
      const seeD = A.pos.distanceTo(P.pos), close = P.pos.y > -1 && flat(A.pos, P.pos) < 4.5 && touch(up, A.pos, P.pos);
      if (A.mode === 'hunt') {
        A.lose -= dt; if (close && (P.noise > 1.5 || flat(A.pos, P.pos) < 2.9)) { A.lunge(P.pos, dt, 6.1); A.lose = 5; A.path = []; A.direct = true; }
        else { if (A.direct) { A.direct = false; settle(A); A.goto(P.pos); } A.step(dt, 5.9); if (!A.path.length) { A.mode = A.lose > 0 ? 'hunt' : 'patrol'; if (A.think <= 0) { A.wander(A.pos); A.think = 1.5; } } } if (A.lose <= 0) A.mode = 'patrol';
      } else { if (A.direct) { A.direct = false; settle(A); } if (!A.path.length && A.think <= 0) { A.wander(Math.random() < .4 && P.pos.y > -1 ? P.pos : null); A.think = rnd(1, 3); if (Math.random() < .5) snd.growl(A.pos, .6); } A.step(dt, 2.3); }
      if (flat(A.pos, P.pos) < 1.35 && P.pos.y > -1 && P.pos.y < 2.9 && seeD < 3.2 && touch(up, A.pos, P.pos)) caught(A);
      for (const b of pals) if (!b.back && flat(b.pos, A.pos) < 1.2) { b.back = 14; b.g.visible = false; A.eat = 2; W.burst(V(b.pos.x, 1, b.pos.z), '#c9352b', 20); snd.at(b.pos, (v, p) => snd.tone(700, 200, .5, .4 * v, 'sawtooth', p)); break; }
    }
    // El Maniquí: solo avanza cuando no lo miras
    if (P.pos.y < -1.2) {
      const d = flat(B.pos, P.pos), los = clear(low, B.pos, P.pos); const dx = B.pos.x - P.pos.x, dz = B.pos.z - P.pos.z, facing = (-Math.sin(P.yaw) * dx - Math.cos(P.yaw) * dz) / (d || 1);
      if (!B.awake) { B.awake = true; say('Aquí abajo hay un maniquí. Se mueve cuando no lo miras.', 4); }
      if (!(los && facing > .5 && d < 22)) { B.think -= dt; if (d < 3.6 && los) { B.lunge(P.pos, dt, 4.6); B.direct = true; } else { if (B.direct) { B.direct = false; settle(B); } if (B.think <= 0) { B.goto(P.pos); B.think = .5; } B.step(dt, 4.2); } if (Math.random() < dt * 1.2) snd.at(B.pos, (v, p) => snd.tone(1500, 900, .05, .2 * v, 'square', p)); }
      if (d < 1.2 && P.pos.y < LOW + 2.6 && los) caught(B);
    }
    for (const b of pals) { if (b.back) { b.back = Math.max(0, b.back - dt); if (!b.back) { b.pos.copy(up.spawn); b.path = []; b.g.visible = true; } continue; } b.think -= dt; const danger = flat(b.pos, A.pos) < 8 && A.mode === 'hunt'; if (danger && b.think <= 0) { flee(b, A.pos); b.think = 1; } if (!b.path.length && b.think <= 0) { b.wander(); b.think = rnd(1, 5); } b.step(dt, danger ? 5.2 : 3); if (danger && Math.random() < dt * .3) G.hear(b.pos, 14); }
    G.danger = P.pos.y > -1 ? clamp(1 - flat(A.pos, P.pos) / 14, 0, 1) * (A.mode === 'hunt' ? 1 : .5) : clamp(1 - flat(B.pos, P.pos) / 14, 0, 1);
    stats([`${save.coins} monedas`, `Carga ${bag.length}/5`, ...(card ? ['Tarjeta'] : []), P.pos.y < -1 ? 'Sótano' : 'La Base']);
  };
  let opening = null;
}
function settle(a) { // tras embestir fuera de ruta, vuelve a una celda libre
  const id = cellOf(a.F, a.pos); if (a.F.block[id]) { let b = null, bd = 1e9; for (const n of a.F.free) { const c = centre(a.F, n), d = flat(c, a.pos); if (d < bd) { bd = d; b = c; } } if (b) a.pos.copy(b); } a.path = [];
}
function flee(b, from) { const F = b.F, dm = bfs(F, cellOf(F, from)), ds = bfs(F, cellOf(F, b.pos)); let best = null, s = -1e9; for (let i = 0; i < 14; i++) { const n = pick(F.free); if (ds[n] < 0) continue; const v = dm[n] - ds[n] * .45 + Math.random() * 2; if (v > s) { s = v; best = n; } } if (best !== null) b.goto(centre(F, best)); }

function playWater() {
  const N = 5, S = 6.3, L = N * S + 4; W.pool = true; scene.fog.far = 42; hemi.intensity = .75;
  W.box('floor', 0, -4.5, 0, L, -4, L); W.box('ceil', 0, 9, 0, L, 9.3, L);
  // paredes lisas: no se pueden trepar
  const wl = (a, b, c, d) => { W.box('wall', a, -4, b, c, 9, d, false); walls.push([a, b, c, d]); }; const walls = [];
  wl(-1, -1, 0, L + 1); wl(L, -1, L + 1, L + 1); wl(0, -1, L, 0); wl(0, L, L, L + 1);
  const water = W.mesh(new T.PlaneGeometry(L, L), M.water, L / 2, 0, L / 2); water.rotation.x = -Math.PI / 2; M.water.map.repeat.set(6, 6);
  for (const [x, z] of [[.25, .25], [.75, .25], [.25, .75], [.75, .75], [.5, .5]]) W.lamp(L * x, 8.9, L * z);
  for (const l of W.lamps) l.y = 5;
  const plats = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const x = 2 + S * (c + .5) + rnd(-.4, .4), z = 2 + S * (r + .5) + rnd(-.4, .4), mid = r === 2 && c === 2, w = mid ? 2 : rnd(1.15, 1.6), y = mid ? 1 : rnd(.5, 1.7); const m = W.mesh(new T.BoxGeometry(w * 2, 6, w * 2), Math.random() < .3 ? M.hazard : M.crate, x, y - 3, z); plats.push({ x, z, w, y, m, up: true, t: 0, s: W.solid(x - w, y - 6, z - w, x + w, y, z + w) }); }
  const mid = plats[12]; P.pos.set(mid.x, mid.y + .01, mid.z);
  const F = abisal(); scene.add(F); extras.push(F); const fp = V(3, -.9, 3); let fd = 0, round = 1, left = 22, warn = false, got = 0, splash = false, dead = false;
  const coins = []; const coin = () => { const o = plats.filter(p => p.up && !p.sink && !coins.some(c => c.p === p)); if (o.length) { const p = pick(o), m = W.mesh(new T.CylinderGeometry(.24, .24, .06, 14), M.gold, p.x, p.y + .7, p.z); m.rotation.x = Math.PI / 2; coins.push({ p, m }); } }; coin(); coin(); coin();
  const bots = [0, 1, 2].map(i => { const g = ardilla(FURS[1 + i * 2][1], i), p = plats[[6, 8, 16][i]]; scene.add(g); extras.push(g); g.position.set(p.x, p.y, p.z); return { g, p, t: rnd(1, 3), jump: null, alive: true }; });
  G.respawn = () => { P.pos.set(mid.x, 2, mid.z); }; const sink = p => { p.sink = 2.6; snd.noise(200, 1.4, .4); };
  const end = () => { dead = true; const pay = got * 6 + (round - 1) * 15; earn(pay); if (round > save.best) save.best = round; store(); finish('Salpicaste', `Llegaste a la ronda ${round} y ganas ${pay} monedas.`); };
  say('No toques el agua. Mantén Saltar en el aire para planear.', 5);
  G.tick = dt => {
    M.water.map.offset.set(G.time * .02, G.time * .013); water.position.y = Math.sin(G.time * 1.2) * .04;
    for (const [a, b, c, d] of walls) { if (c === 0 && a < 0) P.pos.x = Math.max(P.pos.x, P.r + .01); if (a >= L) P.pos.x = Math.min(P.pos.x, L - P.r - .01); if (d === 0) P.pos.z = Math.max(P.pos.z, P.r + .01); if (b >= L) P.pos.z = Math.min(P.pos.z, L - P.r - .01); }
    P.pos.y = Math.min(P.pos.y, 7.9);
    left -= dt; const live = plats.filter(p => p.up && !p.sink);
    if (left <= 0) { round++; left = 20; earn(0, 12); say(`Ronda ${round}`, 2); snd.tone(220, 440, .5, .2, 'square'); let n = Math.min(3, 1 + Math.floor(round / 3)); const mine = live.filter(p => Math.abs(P.pos.x - p.x) < p.w + .5 && Math.abs(P.pos.z - p.z) < p.w + .5)[0]; if (mine && live.length > 9) { sink(mine); n--; say(`Ronda ${round}. ¡Tu plataforma se hunde!`, 2.5); } while (n-- > 0 && plats.filter(p => p.up && !p.sink).length > 9) sink(pick(plats.filter(p => p.up && !p.sink))); }
    for (const p of plats) {
      if (p.sink) { p.sink -= dt; p.m.position.x = p.x + (calm ? 0 : Math.sin(G.time * 45) * .03); if (p.sink <= .9) { const y = p.y - (.9 - p.sink) * 3; p.m.position.y = y - 3; p.s.y1 = y; } if (p.sink <= 0) { p.sink = 0; p.up = false; p.m.visible = false; W.drop(p.s); p.t = 45; } }
      else if (!p.up) { p.t -= dt; if (p.t <= 0) { p.up = true; p.m.visible = true; p.m.position.set(p.x, p.y - 3, p.z); p.s = W.solid(p.x - p.w, p.y - 6, p.z - p.w, p.x + p.w, p.y, p.z + p.w); if (hit(p.s, P.pos)) { P.pos.y = p.y + .01; P.vel.y = 0; } } }
    }
    for (let i = coins.length - 1; i >= 0; i--) { const c = coins[i]; c.m.rotation.z += dt * 2; if (!c.p.up || c.p.sink) { c.m.visible = false; coins.splice(i, 1); coin(); } else if (c.m.position.distanceTo(V(P.pos.x, P.pos.y + .5, P.pos.z)) < 1.1) { got++; snd.coin(); c.m.visible = false; coins.splice(i, 1); coin(); } }
    for (const b of bots) if (b.alive) {
      if (b.jump) { const j = b.jump; j.t += dt / .85; const k = Math.min(1, j.t); b.g.position.set(j.a.x + (j.b.x - j.a.x) * k, j.a.y + (j.b.y - j.a.y) * k + Math.sin(k * Math.PI) * 1.5, j.a.z + (j.b.z - j.a.z) * k); stride(b.g, k * 6, 1); if (k >= 1) { b.jump = null; b.t = rnd(1.5, 5); if (j.fail) b.wet = true; } }
      else if (b.wet) { b.g.position.y = -.5; b.g.position.x += Math.sin(G.time * 6 + b.t) * dt; }
      else { b.g.position.y = b.p.sink ? Math.min(b.p.y, b.p.m.position.y + 3) : b.p.y; b.t -= dt; if (!b.p.up) b.wet = true; else if (b.t <= 0 || b.p.sink && b.p.sink < 2) { const o = plats.filter(p => p !== b.p && p.up && !p.sink && Math.hypot(p.x - b.p.x, p.z - b.p.z) < 7.8); if (o.length) { const p = pick(o), fail = Math.random() < .02 + round * .012, a = b.g.position.clone(); b.jump = { a, b: fail ? V((a.x + p.x) / 2, -.4, (a.z + p.z) / 2) : V(p.x, p.y, p.z), t: 0, fail }; b.p = p; b.g.rotation.y = Math.atan2(p.x - a.x, p.z - a.z); } else b.t = 1; } stride(b.g, G.time * 2, .08); }
    }
    const prey = P.water ? P.pos : (bots.find(b => b.alive && b.wet) || { g: {} }).g.position; if (P.water && !splash) { splash = true; snd.noise(900, .6, .5); W.burst(V(P.pos.x, .1, P.pos.z), '#d6fff6', 20); say('¡Sal del agua!', 1.5); snd.growl(fp); } if (!P.water) splash = false;
    const sp = prey ? Math.min(17, 7.5 + round * 1.3) : 3 + round * .3, target = prey || V(L / 2 + Math.cos(G.time * .22) * L * .42, 0, L / 2 + Math.sin(G.time * .31) * L * .42); const d = flat(fp, target); if (d > .2) { fp.x += (target.x - fp.x) / d * Math.min(d, sp * dt); fp.z += (target.z - fp.z) / d * Math.min(d, sp * dt); const a = Math.atan2(target.x - fp.x, target.z - fp.z) - fd; fd += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 6); }
    F.position.set(fp.x, prey ? -.35 : -.55, fp.z); F.rotation.y = fd; F.seg.forEach((s, i) => { s.position.x = Math.sin(G.time * (prey ? 9 : 3) - i * .7) * .1 * i; });
    for (const b of bots) if (b.alive && b.wet && flat(fp, b.g.position) < 1.2) { b.alive = false; b.g.visible = false; W.burst(V(fp.x, .2, fp.z), '#d14035', 24); snd.at(fp, (v, p) => snd.noise(600, .7, .6 * v, p)); say('Se comió a un compañero.', 2); }
    if (P.water && d < 1.3 && !dead) jumpscare(F, end); G.danger = P.water ? 1 : .15; G.act = null;
    stats([`Ronda ${round}`, `${Math.max(0, Math.ceil(left))} s`, `${got} monedas`, `Vivos ${bots.filter(b => b.alive).length + 1}`]);
  };
}

function playHunt() {
  const name = save.map === 'azar' ? pick(['base', 'almacen']) : save.map, mon = save.role === 'mon' || save.role === 'azar' && Math.random() < .35;
  const F = W.grid(MAPS[name], 0); if (name === 'base') { const h = MAPS.base.findIndex(r => r.includes('H')), c = MAPS.base[h].indexOf('H'); W.box('steel', c * C, -1, h * C, c * C + C, 0, h * C + C); }
  const K = KILLERS[save.killer], far = p => { const d = bfs(F, cellOf(F, p)); return F.free.filter(i => d[i] > 6); }; let left = 120, ping = 45, pingT = 0, cool = 0, caughtN = 0, over = false; const marks = [];
  const reach = bfs(F, cellOf(F, F.spawn)); F.free = F.free.filter(i => reach[i] >= 0);
  let H = null, meDead = false; G.playerMon = mon;
  const bots = []; const total = mon ? 5 : 4; for (let i = 0; i < total; i++) { const b = new Agent(F, ardilla(FURS[(i + 1) % 7][1], i % 4), centre(F, pick(mon ? far(F.spawn) : F.free))); b.hide = Math.random() < .3; bots.push(b); agents.push(b); }
  if (mon) { P.pos.copy(F.spawn); P.h = 2; P.eye = 1.85; P.r = .4; P.yaw = -2.4; scene.fog.far = 34; hemi.intensity = .7; $('bShout').hidden = $('bClimb').hidden = true; torch.color.set('#ffb3a0'); }
  else { H = new Agent(F, cazador(K), F.spawn); H.heavy = true; H.rest = 6; agents.push(H); P.pos.copy(centre(F, pick(far(F.spawn)))); P.yaw = rnd(0, 6); }
  const mark = (p, y) => { const m = new T.Mesh(geoS, new T.MeshBasicMaterial({ color: '#ff4a3a', depthTest: false, transparent: true, fog: false })); m.scale.set(.3, .5, .3); m.position.set(p.x, y, p.z); m.renderOrder = 9; scene.add(m); extras.push(m); marks.push(m); };
  const kill = b => { b.alive = false; b.g.visible = false; caughtN++; W.burst(V(b.pos.x, .8, b.pos.z), '#c9352b', 24); snd.at(b.pos, (v, p) => snd.tone(800, 160, .5, .4 * v, 'sawtooth', p)); };
  G.hear = (p, r) => { if (H && !H.prey && flat(p, H.pos) < r) H.goto(p); }; G.respawn = () => P.pos.copy(F.spawn);
  say(mon ? `Eres ${K.n}. Atrapa a los ${total} en dos minutos.` : `${K.n} te busca. Rompe su línea de visión y aguanta dos minutos.`, 5);
  const end = () => { if (over) return; over = true; let c, t, p; if (mon) { c = caughtN * 15 + (caughtN === total ? 40 : 0); t = caughtN === total ? 'Nadie escapó' : 'Se acabó el tiempo'; p = `Atrapaste a ${caughtN} de ${total}. Ganas ${c} monedas.`; } else { c = meDead ? Math.floor(G.lived / 10) * 3 : 60; t = meDead ? 'Te atraparon' : 'Sobreviviste'; p = `Aguantaste ${Math.floor(G.lived)} segundos. Ganas ${c} monedas.`; } earn(c); finish(t, p); };
  G.lived = 0; G.act = null;
  G.tick = dt => {
    left -= dt; ping -= dt; cool -= dt; if (!meDead) G.lived = 120 - Math.max(0, left);
    if (ping <= 0) { ping = 45; pingT = 4; snd.tone(1200, 300, 1.2, .25); say(mon ? 'Sonar: los ves a través de los muros.' : 'Sonar: el monstruo sabe dónde están todos.', 2.5); for (const b of bots) if (b.alive) mark(b.pos, .7); if (H) { mark(H.pos, 1.4); const l = bots.filter(b => b.alive).map(b => b.pos); if (!meDead) l.push(P.pos); l.sort((a, b) => flat(a, H.pos) - flat(b, H.pos)); if (l[0]) H.goto(l[0]); } }
    if (pingT > 0) { pingT -= dt; for (const m of marks) m.material.opacity = clamp(pingT / 2, 0, 1); if (pingT <= 0) { for (const m of marks) { scene.remove(m); m.material.dispose(); const i = extras.indexOf(m); if (i >= 0) extras.splice(i, 1); } marks.length = 0; } }
    const mp = mon ? P.pos : H.pos;
    for (const b of bots) if (b.alive) {
      b.think -= dt; const d = flat(b.pos, mp), see = d < 13 && clear(F, b.pos, mp);
      if (see && (b.scared || 0) <= 0) { b.think = 0; } if (see) b.scared = 3; b.scared = (b.scared || 0) - dt;
      if (b.scared > 0) { if (b.think <= 0) { flee(b, mp); b.think = 1.1; } } else if (!b.path.length && b.think <= 0) { b.wander(); b.think = b.hide ? rnd(6, 16) : rnd(1, 5); }
      b.step(dt, b.scared > 0 ? 5.5 : 2.8);
    }
    if (mon) {
      const a = { t: 'Atacar', fn: () => { if (cool > 0) return; cool = .8; P.vel.x -= Math.sin(P.yaw) * 7; P.vel.z -= Math.cos(P.yaw) * 7; snd.growl(P.pos, .8); lungeT = .35; } }; G.act = windowsAct() || a; lungeT -= dt;
      for (const b of bots) if (b.alive) { const d = flat(b.pos, P.pos); if ((d < 1.15 || lungeT > 0 && d < K.reach) && touch(F, P.pos, b.pos)) { kill(b); say(`Atrapado. Quedan ${bots.filter(o => o.alive).length}.`, 1.6); } }
      if (caughtN === total) return end();
    } else {
      if (H.rest > 0) { H.rest -= dt; H.show(dt, 0); if (H.rest <= 0) snd.growl(H.pos, 1.5); }
      else {
        const l = bots.filter(b => b.alive).map(b => ({ p: b.pos, b })); if (!meDead) l.push({ p: P.pos, me: true }); let best = null, bd = 20; for (const o of l) { const d = flat(o.p, H.pos); if (d < bd && clear(F, H.pos, o.p)) { bd = d; best = o; } }
        if (best && !H.prey) { snd.growl(H.pos, 1.3); H.run = 5; } H.prey = best; H.think -= dt; H.run = (H.run || 0) - dt; const sp = K.speed * (H.run > 0 ? .86 : .72);
        if (best) { if (bd < 3.6 && touch(F, H.pos, best.p)) { H.lunge(best.p, dt, sp); H.direct = true; } else { if (H.direct) { H.direct = false; settle(H); } if (H.think <= 0) { H.goto(best.p); H.think = .3; } H.step(dt, sp); } }
        else { if (H.direct) { H.direct = false; settle(H); } if (!H.path.length) H.wander(); H.step(dt, 3.9); }
        for (const b of bots) if (b.alive && flat(b.pos, H.pos) < 1.2 && touch(F, H.pos, b.pos)) { kill(b); H.rest = 1.6; break; }
        if (!meDead && H.rest <= 0 && flat(P.pos, H.pos) < 1.4 && P.pos.y < 2.8 && touch(F, H.pos, P.pos)) jumpscare(H.g, () => { meDead = true; H.rest = 1.5; if (bots.some(b => b.alive)) { G.spect = H; $('hud').classList.add('spect'); say('Te atraparon. Miras desde el monstruo.', 3); } else end(); });
      }
      G.act = meDead ? null : windowsAct(); if (meDead && !G.scare && !bots.some(b => b.alive)) return end();
    }
    G.danger = mon ? .1 : clamp(1 - flat(H.pos, P.pos) / 16, 0, 1); if (left <= 0) return end();
    stats([`${Math.floor(Math.max(0, left) / 60)}:${String(Math.floor(Math.max(0, left) % 60)).padStart(2, '0')}`, `Vivos ${bots.filter(b => b.alive).length + (mon || meDead ? 0 : 1)}`, `Sonar ${Math.ceil(ping)} s`]);
  };
  let lungeT = 0;
}

/* ---------- Bucle ---------- */
let last = 0, slow = 0, frames = 0, beat = 0, lampT = 0, actTxt = null;
function lights(dt) {
  lampT -= dt; if (lampT <= 0) { lampT = .2; const n = W.lamps.map(p => [p.distanceToSquared(cam.position), p]).sort((a, b) => a[0] - b[0]); lampPool.forEach((l, i) => { if (n[i]) { l.position.copy(n[i][1]); l.base = clamp(1.6 - Math.sqrt(n[i][0]) / 18, 0, 1) * 15; } else l.base = 0; }); }
  lampPool.forEach((l, i) => { l.intensity = l.base * (calm ? 1 : .9 + Math.sin(G.time * 7 + i * 3) * .05 - (Math.sin(G.time * 1.7 + i) > .985 ? .5 : 0)); });
}
function update(dt) {
  G.time += dt;
  if (G.state === 'menu') menuCam(dt);
  else if (G.state === 'play') {
    if (G.scare) scareTick(dt);
    else {
      if (!G.spect) movePlayer(dt);
      G.tick(dt); shoutT -= dt;
      if (G.state === 'play') { if (G.spect) { const H = G.spect; cam.position.set(H.pos.x - Math.sin(H.dir) * 2.6, 3.1, H.pos.z - Math.cos(H.dir) * 2.6); if (!clear(H.F, H.pos, cam.position)) cam.position.set(H.pos.x, 3.4, H.pos.z); cam.rotation.set(-.35, H.dir + Math.PI, 0); hands.forEach(h => { h.visible = false; }); } else viewPlayer(dt); }
      beat -= dt; if (G.danger > .25 && beat <= 0) { beat = 1.15 - G.danger * .7; snd.tone(62, 38, .16, .5 * G.danger); setTimeout(() => snd.tone(54, 34, .16, .4 * (G.danger || 0)), 140); }
    }
    if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').style.opacity = 0; }
    $('noiseBar').style.transform = `scaleX(${clamp(P.noise / 14, 0, 1).toFixed(2)})`;
    const t = G.act && !G.scare ? G.act.t : null; if (t !== actTxt) { actTxt = t; $('bAct').hidden = !t; if (t) $('bAct').textContent = t; }
  }
  W.tick(dt); lights(dt);
}
G.update = update;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000; last = now; if (document.hidden) return; const dt = clamp(raw, .001, .05);
  if (G.state !== 'pause') update(dt);
  R.render(scene, cam);
  if (raw < .2) { slow += raw; if (++frames === 90) { const avg = slow / 90; if (avg > .027 && ratio > .7) { ratio = Math.max(.7, ratio * .82); resize(); } frames = 0; slow = 0; } }
}
const oldReset = reset;
reset = function () { oldReset(); $('bShout').hidden = $('bClimb').hidden = false; torch.color.set('#fff1d6'); G.danger = 0; actTxt = null; $('bAct').hidden = true; G.st = ''; };
view.addEventListener('webglcontextlost', e => { e.preventDefault(); pause(); });
resize(); toMenu(); cam.position.set(3.4, .95, 22.1); requestAnimationFrame(t => { last = t; frame(t); });
}
