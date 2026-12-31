// Planta de la nave: rejilla de 2 m. y = -norte (la ventana del puente mira a -z).
export const T = 2, H = 2.8, W = 43, D = 39;
export const grid = new Uint8Array(W * D);
export const idx = (x, y) => y * W + x;
export const ROOMS = [
  { id: 'bridge', name: 'PUENTE DE MANDO', x: 12, y: 1, w: 7, h: 5 },
  { id: 'comms', name: 'NICHO DE COMUNICACIONES', x: 20, y: 2, w: 2, h: 3 },
  { id: 'mess', name: 'COMEDOR', x: 12, y: 13, w: 7, h: 5 },
  { id: 'med', name: 'BAHÍA MÉDICA', x: 1, y: 12, w: 5, h: 6 },
  { id: 'reactor', name: 'REACTOR', x: 25, y: 11, w: 6, h: 8 },
  { id: 'cargo', name: 'ESCLUSA DE CARGA', x: 12, y: 22, w: 7, h: 6 },
  { id: 'capsule', name: 'CÁPSULA DE COMUNICACIONES', x: 25, y: 21, w: 4, h: 3 },
  { id: 'dorm', name: 'DORMITORIOS', x: 1, y: 30, w: 7, h: 6 },
  { id: 'store', name: 'BODEGA', x: 12, y: 31, w: 11, h: 7 },
  { id: 'cryo', name: 'CRIOGENIA', x: 29, y: 30, w: 8, h: 6 },
  { id: 'hydro', name: 'HIDROPONÍA', x: 34, y: 11, w: 8, h: 7 },
  { id: 'obs', name: 'OBSERVATORIO', x: 34, y: 1, w: 8, h: 6 },
];
const HALLS = [
  [15, 6, 1, 4], [16, 8, 12, 1], [27, 8, 1, 3], // eje y galería norte
  [9, 3, 3, 1], [9, 3, 1, 7],                   // mantenimiento oeste
  [7, 10, 17, 1], [7, 20, 17, 1], [7, 10, 1, 11], [23, 10, 1, 13], // anillo
  [15, 11, 1, 2], [15, 18, 1, 2], [15, 21, 1, 1],
  [6, 14, 1, 1], [24, 14, 1, 1], [24, 22, 1, 1], [19, 3, 1, 1],
  [3, 18, 1, 7], [3, 24, 9, 1],
];
const VIEJA = HALLS.length; // lo anterior conserva su decorado; lo que sigue es la ampliación
HALLS.push([28, 8, 5, 1], [32, 5, 1, 25], [31, 14, 1, 1], [33, 14, 1, 1], [33, 5, 1, 1], // pasillo este
  [19, 27, 13, 1], [23, 23, 1, 5], [3, 25, 1, 5], [9, 25, 1, 9], [8, 33, 4, 1], [23, 33, 6, 1]); // sur
const base0 = new Uint8Array(W * D); export const base = (x, y) => x >= 0 && y >= 0 && x < W && y < D && base0[idx(x, y)] > 0;
for (const r of ROOMS) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { grid[idx(x, y)] = 1 + ROOMS.indexOf(r); if (ROOMS.indexOf(r) < 7) base0[idx(x, y)] = 1; }
HALLS.forEach(([X, Y, w, h], i) => { for (let y = Y; y < Y + h; y++) for (let x = X; x < X + w; x++) { if (!grid[idx(x, y)]) grid[idx(x, y)] = 100; if (i < VIEJA) base0[idx(x, y)] = 1; } });

export const open = (x, y) => x >= 0 && y >= 0 && x < W && y < D && grid[idx(x, y)] > 0;
export const cellOf = (wx, wz) => [Math.round(wx / T), Math.round(wz / T)];
export const roomAt = (wx, wz) => { const [x, y] = cellOf(wx, wz); const g = open(x, y) ? grid[idx(x, y)] : 0; return g && g < 100 ? ROOMS[g - 1] : null; };

// ns = el paso va de norte a sur (la hoja corre en x)
export const DOORS = [
  { id: 'bridge', x: 15, y: 6, ns: true, lock: 'gun', label: 'PASILLO CENTRAL' },
  { id: 'bridgeW', x: 11, y: 3, ns: false, lock: 'gun', label: 'MANTENIMIENTO' },
  { id: 'comms', x: 19, y: 3, ns: false, lock: 'power', label: 'COMUNICACIONES' },
  { id: 'med', x: 6, y: 14, ns: false, label: 'BAHÍA MÉDICA' },
  { id: 'medS', x: 3, y: 18, ns: true, label: 'MANTENIMIENTO' },
  { id: 'reactor', x: 24, y: 14, ns: false, label: 'REACTOR' },
  { id: 'reactorN', x: 27, y: 10, ns: true, label: 'REACTOR' },
  { id: 'cargo', x: 15, y: 21, ns: true, label: 'ESCLUSA DE CARGA' },
  { id: 'cargoW', x: 11, y: 24, ns: false, label: 'ESCLUSA DE CARGA' },
  { id: 'messN', x: 15, y: 12, ns: true, label: 'COMEDOR' },
  { id: 'messS', x: 15, y: 18, ns: true, label: 'COMEDOR' },
  { id: 'capsule', x: 24, y: 22, ns: false, lock: 'tapes', label: 'CÁPSULA' },
  { id: 'reactorE', x: 31, y: 14, ns: false, label: 'REACTOR' },
  { id: 'hydro', x: 33, y: 14, ns: false, label: 'HIDROPONÍA' },
  { id: 'obs', x: 33, y: 5, ns: false, label: 'OBSERVATORIO' },
  { id: 'cryo', x: 32, y: 29, ns: true, label: 'CRIOGENIA' },
  { id: 'cryoW', x: 28, y: 33, ns: false, label: 'CRIOGENIA' },
  { id: 'storeE', x: 23, y: 33, ns: false, label: 'BODEGA' },
  { id: 'storeW', x: 11, y: 33, ns: false, label: 'BODEGA' },
  { id: 'dorm', x: 3, y: 29, ns: true, label: 'DORMITORIOS' },
  { id: 'dormE', x: 8, y: 33, ns: false, label: 'DORMITORIOS' },
  { id: 'cargoE', x: 19, y: 27, ns: false, label: 'ESCLUSA DE CARGA' },
];
for (const d of DOORS) { d.open = 0; d.want = false; d.wx = d.x * T; d.wz = d.y * T; }
export const doorAt = new Map(DOORS.map((d) => [idx(d.x, d.y), d]));
export const doorById = Object.fromEntries(DOORS.map((d) => [d.id, d]));

/** BFS; ignora puertas (las entidades las abren) salvo las que tienen cerrojo. */
let tapN = -1; const tap = new Uint8Array(W * D);
const tapadas = () => { if (tapN === solids.length) return tap; tapN = solids.length; tap.fill(0); for (const [x, y] of cells) if (solids.some((s) => x * T > s.x0 - 0.25 && x * T < s.x1 + 0.25 && y * T > s.z0 - 0.25 && y * T < s.z1 + 0.25)) tap[idx(x, y)] = 1; return tap; };
export function path(ax, az, bx, bz) { const l = busca(ax, az, bx, bz, tapadas()); return l.length ? l : busca(ax, az, bx, bz, null); }
function busca(ax, az, bx, bz, no) {
  const [sx, sy] = cellOf(ax, az), [ex, ey] = cellOf(bx, bz);
  if (!open(sx, sy) || !open(ex, ey)) return [];
  const prev = new Int32Array(W * D).fill(-1), q = [idx(ex, ey)], goal = idx(sx, sy);
  prev[q[0]] = q[0];
  for (let i = 0; i < q.length; i++) {
    const c = q[i]; if (c === goal) break;
    const x = c % W, y = (c / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = idx(x + dx, y + dy);
      if (!open(x + dx, y + dy) || prev[n] >= 0 || doorAt.get(n)?.lock || (no && no[n] && n !== goal)) continue;
      prev[n] = c; q.push(n);
    }
  }
  if (prev[goal] < 0) return [];
  const out = []; let c = goal;
  while (c !== q[0]) { c = prev[c]; out.push([(c % W) * T, ((c / W) | 0) * T]); }
  return out;
}
export function los(ax, az, bx, bz) {
  const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 0.25);
  for (let i = 1; i < n; i++) {
    const [x, y] = cellOf(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n);
    if (!open(x, y)) return false;
    const dr = doorAt.get(idx(x, y)); if (dr && dr.open < 0.5) return false;
  }
  return true;
}
/** ¿Cabe el cuerpo en línea recta de a a b? (paredes y muebles) */
export function paso(ax, az, bx, bz) {
  const d = Math.hypot(bx - ax, bz - az) || 1, n = Math.ceil(d / 0.3), p = { x: 0, z: 0 };
  for (let i = 1; i <= n; i++) { p.x = ax + ((bx - ax) * i) / n; p.z = az + ((bz - az) * i) / n; const [cx, cy] = cellOf(p.x, p.z);
    for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) if (!open(x, y) && Math.abs(p.x - x * T) < 1.45 && Math.abs(p.z - y * T) < 1.45) return false;
    for (const s of solids) if (s.on !== false && p.x > s.x0 - 0.25 && p.x < s.x1 + 0.25 && p.z > s.z0 - 0.25 && p.z < s.z1 + 0.25) return false; }
  return true;
}
export const solids = []; // {x0,x1,z0,z1,on}
const push = (p, r, x0, x1, z0, z1) => {
  const cx = Math.min(x1, Math.max(x0, p.x)), cz = Math.min(z1, Math.max(z0, p.z));
  let dx = p.x - cx, dz = p.z - cz; const d2 = dx * dx + dz * dz;
  if (d2 >= r * r) return;
  if (d2 > 1e-8) { const d = Math.sqrt(d2); p.x = cx + (dx / d) * r; p.z = cz + (dz / d) * r; return; }
  const m = [p.x - x0, x1 - p.x, p.z - z0, z1 - p.z], k = m.indexOf(Math.min(...m));
  if (k === 0) p.x = x0 - r; else if (k === 1) p.x = x1 + r; else if (k === 2) p.z = z0 - r; else p.z = z1 + r;
};
export function collide(p, r = 0.3) {
  for (let it = 0; it < 2; it++) {
    const [cx, cy] = cellOf(p.x, p.z);
    for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) {
      if (!open(x, y)) push(p, r, x * T - 1.2, x * T + 1.2, y * T - 1.2, y * T + 1.2);
      else {
        const d = doorAt.get(idx(x, y));
        if (d && d.open < 0.75) d.ns ? push(p, r, d.wx - 1, d.wx + 1, d.wz - 0.12, d.wz + 0.12) : push(p, r, d.wx - 0.12, d.wx + 0.12, d.wz - 1, d.wz + 1);
      }
    }
    for (const s of solids) if (s.on !== false) push(p, r, s.x0, s.x1, s.z0, s.z1);
  }
}
export const cells = [];
for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) if (open(x, y)) cells.push([x, y]);
