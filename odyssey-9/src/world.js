import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { T, H, cells, open, DOORS, ROOMS, solids, cellOf, grid, idx, roomAt } from './map.js';
import { boxUV, flat, buildSuit, buildWalker, buildGubby, wave, glowTex } from './entities.js';
import { canvasTex, signTex, bloodTex, smokeTex } from './textures.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildSMG } from './combat.js';
import { IMG } from './media.js';
import { rng, clamp, lerp, damp } from './util.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const cyl = (r, h, x, y, z, ax = 'y', n = 10, r2 = r) => { const g = new THREE.CylinderGeometry(r2, r, h, n); if (ax === 'x') g.rotateZ(Math.PI / 2); if (ax === 'z') g.rotateX(Math.PI / 2); return g.translate(x, y, z); };
const M = (a, s = 0.5) => boxUV(mergeGeometries(a.map(flat)), s);

export class World {
  constructor(scene, tx, post) {
    this.scene = scene; this.tx = tx; this.items = {}; this.hides = []; this.lamps = []; this.mode = 'normal'; this.power = 1; this.floats = []; this.noReflect = []; this.photos = []; this.glints = []; this.gore = []; this.bodies = {};
    const S = (t, o = {}) => new THREE.MeshStandardMaterial({ ...t, roughness: 1, metalness: 1, envMapIntensity: 0.35, ...o });
    this.mats = {
      wall: S(tx.wall), dark: S(tx.dark), door: S(tx.door), grey: S(tx.dark, { color: 0xffffff, map: null, normalMap: tx.dark.normalMap, metalness: 0.4 }), white: S(tx.fabric, { color: 0xb8bdb6, metalness: 0 }),
      rust: S(tx.bloodIron, { color: 0xb08a70 }), rubber: new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: 0.85 }), glow: new THREE.MeshBasicMaterial({ color: 0x1c5a4a }), crate: S(tx.door, { color: 0x9aa08a }),
    };
    this.mats.grey = S(tx.wall, { color: 0x6f787c, metalness: 0.6 }); Object.assign(this.mats, { yellow: S(tx.dark, { map: null, color: 0xb07d18, metalness: 0.2 }), blue: S(tx.dark, { map: null, color: 0x1f4a78, metalness: 0.2 }), steel: S(tx.dark, { color: 0xffffff, metalness: 1 }) }); this.buckets = new Map();
    this.shell(post); this.doors(); this.props(); this.gallery(); this.dress(); for (const b of this.gore) for (const k in this.bodies) if (b.x !== undefined && Math.hypot(b.x - this.bodies[k].x, b.z - this.bodies[k].z) < 2.4) b.who = k; this.flush(); this.sky(); this.lights(); this.steam(); this.dust();
  }
  put(mat, g, x = 0, y = 0, z = 0, ry = 0) { g = flat(boxUV(g)); if (ry) g.rotateY(ry); g.translate(x, y, z); const [cx, cy] = cellOf(x, z), k = `${mat}|${cx >> 3}|${cy >> 3}`; if (!this.buckets.has(k)) this.buckets.set(k, []); this.buckets.get(k).push(g); }
  flush() { for (const [k, l] of this.buckets) { const o = new THREE.Mesh(mergeGeometries(l), this.mats[k.split('|')[0]]); o.castShadow = o.receiveShadow = !k.startsWith('glow'); this.scene.add(o); } this.buckets.clear(); }
  solid(x, z, w, d) { const s = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, on: true }; solids.push(s); return s; }

  shell(post) {
    const rib = [box(0.17, H, 0.2, -1, H / 2, 0.05), box(0.17, H, 0.2, 1, H / 2, 0.05)], top = box(2, 0.5, 0.06).rotateX(-0.8).translate(0, H - 0.2, 0.15), low = box(2, 0.34, 0.06).rotateX(0.72).translate(0, 0.13, 0.1);
    const pipes = [cyl(0.055, 2, 0, 2.12, 0.1, 'x'), cyl(0.032, 2, 0, 1.99, 0.08, 'x', 8), box(2, 0.05, 0.05, 0, 0.98, 0.04)], back = box(2, H, 0.08, 0, H / 2, -0.04);
    const slats = []; for (let i = 0; i < 7; i++) slats.push(box(0.86, 0.03, 0.08).rotateX(0.6).translate(0, 0.42 + i * 0.085, 0.05));
    const cab = []; for (let i = 0; i < 5; i++) cab.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-0.5 + i * 0.05, 2.4, 0.07), V3(-0.45 + i * 0.05, 1.9 - i * 0.03, 0.1), V3(0.1 + i * 0.03, 1.62 - i * 0.05, 0.1)]), 14, 0.013, 5));
    const V = {
      a: [M([back, top, low, box(0.84, 0.72, 0.05, -0.44, 0.58, 0.03), box(0.84, 0.72, 0.05, 0.46, 0.58, 0.03), box(1.76, 0.82, 0.04, 0, 1.48, 0.02)]), M([...rib, ...pipes, cyl(0.02, 1.6, 0, 1.03, 0.13, 'x', 8)])],
      b: [M([back, top, low, box(1.76, 0.8, 0.05, 0, 1.48, 0.02)]), M([...rib, ...pipes, box(1, 0.72, 0.03, 0, 0.66, 0.012), box(1.02, 0.06, 0.12, 0, 1.03, 0.05), box(1.02, 0.06, 0.12, 0, 0.32, 0.05), box(0.06, 0.72, 0.12, -0.48, 0.66, 0.05), box(0.06, 0.72, 0.12, 0.48, 0.66, 0.05), ...slats])],
      c: [M([back, top, low, box(1.76, 0.72, 0.05, 0, 0.58, 0.03)]), M([...rib, ...pipes, box(0.46, 0.62, 0.13, 0.22, 1.4, 0.07), box(0.3, 0.05, 0.03, 0.22, 1.55, 0.14), cyl(0.05, 1.2, -0.72, 1.4, 0.09), cyl(0.035, 1.2, -0.58, 1.4, 0.08), ...cab])],
      w: [M([box(2, 0.78, 0.12, 0, 0.39, -0.04), box(2, 0.42, 0.12, 0, H - 0.21, -0.04)]), M([box(0.16, H, 0.26, -1, H / 2, 0.02), box(0.16, H, 0.26, 1, H / 2, 0.02), box(2, 0.1, 0.3, 0, 0.8, 0.04), box(2, 0.1, 0.26, 0, H - 0.42, 0.02), box(0.05, 1.6, 0.06, 0, 1.55, -0.06)])],
    };
    { // equipo de pared estilo estación espacial: [panel, metal, tela, amarillo, azul]
      const rail = (y, z = 0.17) => [cyl(0.018, 1.2, 0, y, z, 'x', 10), cyl(0.014, z - 0.03, -0.55, y, z / 2 + 0.02, 'z', 8), cyl(0.014, z - 0.03, 0.55, y, z / 2 + 0.02, 'z', 8)], bag = (w, h, d, x, y, z) => new RoundedBoxGeometry(w, h, d, 3, 0.05).translate(x, y, z);
      V.a[2] = null; V.a[3] = M(rail(1.2)); V.c[4] = M(rail(1.16)); V.c[3] = M([box(0.12, 0.07, 0.01, 0.12, 1.32, 0.14), box(0.05, 0.05, 0.02, 0.34, 1.32, 0.145)]);
      V.d = [M([back, top, low]), M([...rib, ...pipes.slice(0, 2), box(1.7, 0.03, 0.05, 0, 1.78, 0.1), box(1.7, 0.03, 0.05, 0, 1.06, 0.1), box(1.7, 0.03, 0.05, 0, 0.4, 0.1), ...[-0.62, -0.22, 0.24, 0.64].map((x) => box(0.035, 0.6, 0.02, x, 1.42, 0.262)), ...[-0.5, 0.42].map((x) => box(0.04, 0.58, 0.02, x, 0.73, 0.262))]), M([bag(0.8, 0.62, 0.22, -0.42, 1.42, 0.14), bag(0.78, 0.58, 0.22, 0.44, 1.4, 0.14), bag(0.98, 0.58, 0.22, -0.36, 0.73, 0.14), bag(0.62, 0.54, 0.22, 0.5, 0.71, 0.14)]), M([box(0.2, 0.07, 0.01, -0.3, 1.55, 0.255), box(0.2, 0.07, 0.01, 0.56, 1.53, 0.255)]), M([box(0.22, 0.09, 0.01, -0.1, 0.86, 0.255)])];
      V.e = [M([back, top, low, box(1.7, 0.5, 0.1, 0, 0.62, 0.05)]), M([...rib, ...pipes.slice(0, 2), box(1.62, 0.7, 0.14, 0, 1.38, 0.07), ...[0, 1, 2, 3].map((i) => box(0.36, 0.3, 0.03, -0.6 + i * 0.4, 1.55, 0.15)), ...[0, 1, 2].map((i) => cyl(0.05, 0.03, -0.55 + i * 0.16, 1.2, 0.15, 'z', 16)), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => box(0.02, 0.05, 0.03, 0.05 + i * 0.07, 1.2, 0.155))]), null, M([box(0.34, 0.02, 0.01, -0.6, 1.42, 0.17), box(0.1, 0.1, 0.012, 0.7, 1.22, 0.145)]), M([cyl(0.075, 0.5, 0.68, 0.7, 0.2, 'y', 14), cyl(0.03, 0.1, 0.68, 0.99, 0.2, 'y', 8)])];
    }
    const ceil = [M([box(2, 0.06, 2, 0, H + 0.03, 0)]), M([box(2, 0.12, 0.14, 0, H - 0.05, -0.93), box(0.1, 0.1, 2, -0.55, H - 0.05, 0), box(0.24, 0.05, 2, 0.5, H - 0.06, 0), cyl(0.05, 2, 0.32, H - 0.1, 0, 'z', 8), cyl(0.03, 2, 0.7, H - 0.11, 0, 'z', 6)])];
    const inst = new Map(), add = (k, x, z, ry) => { const [cx, cy] = cellOf(x, z), q = `${k}|${cx >> 3}|${cy >> 3}`; if (!inst.has(q)) inst.set(q, []); inst.get(q).push(new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z)); };
    const r = rng(12), fl = [];
    for (const [x, y] of cells) {
      const X = x * T, Z = y * T, g = new THREE.PlaneGeometry(T, T); g.rotateX(-Math.PI / 2); g.translate(X, 0, Z); fl.push(g); add('ceil', X, Z, r() < 0.5 && grid[idx(x, y)] < 100 ? Math.PI : 0);
      for (const [dx, dy, ry] of [[0, -1, 0], [0, 1, Math.PI], [-1, 0, Math.PI / 2], [1, 0, -Math.PI / 2]]) if (!open(x + dx, y + dy)) {
        const win = dy === -1 && ((y === 1 && x >= 13 && x <= 17) || (y === 8 && x >= 20 && x <= 26)); const q = r();
        add(win ? 'w' : q < 0.3 ? 'a' : q < 0.48 ? 'b' : q < 0.66 ? 'c' : q < 0.84 ? 'd' : 'e', X + dx, Z + dy, ry);
      }
    }
    V.ceil = ceil;
    { // tiras de guía luminosas al pie de los pasillos
      this.strip = new THREE.MeshBasicMaterial({ color: 0 }); const l = []; for (const [q, a] of inst) if (/^[abcde]\|/.test(q)) for (const m of a) { const e = m.elements, [x, y] = cellOf(e[12] + e[8] * 0.9, e[14] + e[10] * 0.9); if (grid[idx(x, y)] === 100) l.push(m); }
      const o = new THREE.InstancedMesh(box(1.5, 0.022, 0.02, 0, 0.33, 0.115), this.strip, l.length); l.forEach((m, i) => o.setMatrixAt(i, m)); this.scene.add(o);
    }
    for (const [q, l] of inst) { const [k] = q.split('|'); V[k].forEach((g, i) => { if (!g) return; const o = new THREE.InstancedMesh(g, this.mats[['wall', 'dark', 'white', 'yellow', 'blue'][i]], l.length); l.forEach((m, j) => o.setMatrixAt(j, m)); o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); this.scene.add(o); }); }
    // Suelo mojado con reflejo planar
    const fg = boxUV(mergeGeometries(fl), 0.31), fm = new THREE.MeshStandardMaterial({ ...this.tx.floor, roughness: 1, metalness: 1, envMapIntensity: 0.25 });
    this.uWet = { value: 1 };
    fm.onBeforeCompile = (s) => {
      s.uniforms.uRef = { value: post.refl.texture }; s.uniforms.uRM = post.refM; s.uniforms.uWet = this.uWet;
      s.vertexShader = 'uniform mat4 uRM; varying vec4 vRf;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vRf = uRM * vec4(transformed,1.);');
      s.fragmentShader = 'uniform sampler2D uRef; uniform float uWet; varying vec4 vRf;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `{ vec2 ru=vRf.xy/vRf.w+(normal.xy-normalize(vNormal).xy)*.05; float wt=smoothstep(.5,.07,roughnessFactor); float nv=clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);
        vec3 rc=texture2D(uRef,ru).rgb; outgoingLight += min(rc,vec3(6.))*mix(.1,1.,wt)*mix(.22,1.1,pow(1.-nv,2.))*uWet; }\n#include <opaque_fragment>`);
    };
    this.floor = new THREE.Mesh(fg, fm); this.floor.receiveShadow = true; this.scene.add(this.floor); this.noReflect.push(this.floor);
    // Luminarias
    const L = [[15, 2], [13, 4], [17, 4], [15, 7], [18, 8], [22, 8], [26, 8], [9, 3], [9, 7], [8, 10], [12, 10], [15, 10], [19, 10], [23, 10], [7, 14], [7, 18], [23, 14], [23, 18], [23, 21], [9, 20], [12, 20], [15, 20], [19, 20], [13, 14], [17, 16], [15, 15], [2, 13], [4, 16], [28, 12], [26, 14], [29, 14], [28, 17], [3, 20], [3, 23], [7, 24], [13, 23], [17, 23], [15, 26], [27, 22], [20, 3], [27, 9]];
    this.lampMat = new THREE.MeshBasicMaterial({ color: 0xffffff }); const lm = new THREE.InstancedMesh(mergeGeometries([box(0.5, 0.05, 0.16), box(0.12, 0.09, 0.12)].map(flat)), this.lampMat, L.length), cg = new THREE.InstancedMesh(M([box(0.6, 0.04, 0.24, 0, 0.03, 0), box(0.02, 0.08, 0.2, -0.15), box(0.02, 0.08, 0.2, 0.15)]), this.mats.dark, L.length);
    L.forEach(([x, y], i) => { const m = new THREE.Matrix4().setPosition(x * T, H - 0.15, y * T); lm.setMatrixAt(i, m); cg.setMatrixAt(i, m); this.lamps.push({ x: x * T, y: H - 0.35, z: y * T, ph: r() * 6.28, dead: false, cold: i % 5 !== 0 && i % 2 === 1, i }); }); this.scene.add(lm, cg); this.lampMesh = lm;
  }

  doors() {
    this.ledR = new THREE.MeshBasicMaterial({ color: 0xff1808 }); this.ledG = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
    for (const d of DOORS) {
      const G = new THREE.Group(); G.position.set(d.wx, 0, d.wz); if (!d.ns) G.rotation.y = Math.PI / 2;
      const fr = new THREE.Mesh(M([box(2, 0.52, 0.3, 0, H - 0.26, 0), box(0.16, H, 0.34, -0.96, H / 2, 0), box(0.16, H, 0.34, 0.96, H / 2, 0), box(2, 0.03, 0.3, 0, 0.015, 0)]), this.mats.dark); fr.castShadow = true; G.add(fr);
      const lg = M([box(0.96, 2.3, 0.09, 0.48, 1.15, 0), box(0.5, 0.9, 0.13, 0.5, 1.35, 0), box(0.06, 2.3, 0.15, 0.03, 1.15, 0)], 0.42); d.leaf = [1, -1].map((s) => { const m = new THREE.Mesh(lg, this.mats.door); m.castShadow = m.receiveShadow = true; m.rotation.y = s > 0 ? 0 : Math.PI; G.add(m); return m; });
      d.leds = [1, -1].map((s) => { const m = new THREE.Mesh(box(0.08, 0.05, 0.03, 0.86 * s, 1.3, 0.18 * s), this.ledR); G.add(m); return m; });
      const st = signTex(d.label); for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.26), new THREE.MeshStandardMaterial({ map: st, roughness: 0.6, emissive: 0xffffff, emissiveMap: st, emissiveIntensity: 0.1 })); p.position.set(0, H - 0.28, 0.16 * s); if (s < 0) p.rotation.y = Math.PI; G.add(p); }
      this.scene.add(G); d.g = G;
    }
  }
  sign(txt, arrow, x, z, ry, y = 2.02, sub = '') { const t = signTex(txt, sub, arrow), p = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.275), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.09 })); p.position.set(x + Math.sin(ry) * 0.16, y - 0.3, z + Math.cos(ry) * 0.16); p.rotation.y = ry; this.scene.add(p); return p; }
  blood(x, z, s, seed, wall) { const p = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshStandardMaterial({ map: bloodTex(seed), transparent: true, roughness: 0.14, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); if (wall === undefined) { p.rotation.x = -Math.PI / 2; p.position.set(x, 0.012, z); p.renderOrder = 1; this.noReflect.push(p); } else { p.rotation.y = wall; p.position.set(x + Math.sin(wall) * 0.09, 1.25, z + Math.cos(wall) * 0.09); } this.scene.add(p); this.gore.push({ m: p, x, z }); return p; }

  screens() {
    const mk = () => canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#021006'; g.fillRect(0, 0, w, h); }); this.crt = { sig: mk(), cam: mk(), log: mk(), file: mk(), crew: mk() }; this.crtMat = {}; for (const k in this.crt) this.crtMat[k] = new THREE.MeshBasicMaterial({ map: this.crt[k], color: 0xc8c8c8 });
  }
  monitor(k, x, y, z, ry, s = 1) {
    const c = Math.cos(ry), sn = Math.sin(ry); this.put('grey', mergeGeometries([box(0.5 * s, 0.4 * s, 0.1 * s, 0, 0, 0), box(0.4 * s, 0.32 * s, 0.3 * s, 0, 0, -0.18 * s), box(0.24 * s, 0.05, 0.24 * s, 0, -0.22 * s, -0.12 * s)].map(flat)), x, y, z, ry);
    const g = new THREE.PlaneGeometry(0.42 * s, 0.32 * s, 8, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.022 * (1 - (p.getX(i) / (0.21 * s)) ** 2) * (1 - (p.getY(i) / (0.16 * s)) ** 2)); const m = new THREE.Mesh(g, this.crtMat[k]); m.position.set(x + sn * 0.052 * s, y, z + c * 0.052 * s); m.rotation.y = ry; this.scene.add(m); return m;
  }
  locker(x, z, ry) { // la puerta mira a (sin ry, cos ry)
    const p = [box(0.8, 2.05, 0.05, 0, 1.03, -0.27), box(0.04, 2.05, 0.58, -0.39, 1.03, 0), box(0.04, 2.05, 0.58, 0.39, 1.03, 0), box(0.8, 0.04, 0.58, 0, 2.05, 0), box(0.8, 0.06, 0.58, 0, 0.03, 0), box(0.74, 1.4, 0.03, 0, 0.72, 0.28), box(0.74, 0.12, 0.03, 0, 1.97, 0.28), box(0.03, 0.2, 0.03, 0.28, 1.1, 0.31)]; for (let i = 0; i < 6; i++) p.push(box(0.74, 0.035, 0.03, 0, 1.47 + i * 0.075, 0.28)); this.put('door', M(p), x, 0, z, ry);
    const w = Math.abs(Math.sin(ry)) > 0.5; this.solid(x, z, w ? 0.6 : 0.82, w ? 0.82 : 0.6); this.hides.push({ kind: 'locker', x, z, ry, y: 1.62 });
  }
  table(x, z, w = 1.7, d = 0.9, hide = true) { this.put('grey', M([box(w, 0.06, d, 0, 0.8, 0), box(0.07, 0.8, 0.07, -w / 2 + 0.08, 0.4, -d / 2 + 0.08), box(0.07, 0.8, 0.07, w / 2 - 0.08, 0.4, -d / 2 + 0.08), box(0.07, 0.8, 0.07, -w / 2 + 0.08, 0.4, d / 2 - 0.08), box(0.07, 0.8, 0.07, w / 2 - 0.08, 0.4, d / 2 - 0.08), box(w - 0.1, 0.35, 0.03, 0, 0.6, -d / 2 + 0.06)]), x, 0, z); this.solid(x, z, w, d); if (hide) this.hides.push({ kind: 'mesa', x, z, ry: 0, y: 0.5 }); }
  chair(x, z, ry, solid = true) { this.put('rubber', M([box(0.5, 0.1, 0.5, 0, 0.48, 0), box(0.5, 0.75, 0.1, 0, 0.9, 0.27), box(0.07, 0.08, 0.4, -0.29, 0.7, 0), box(0.07, 0.08, 0.4, 0.29, 0.7, 0), cyl(0.05, 0.45, 0, 0.23, 0), cyl(0.27, 0.05, 0, 0.03, 0)]), x, 0, z, ry); if (solid) this.solid(x, z, 0.5, 0.5); }
  console_(x, z, w, ry) {
    const s = new THREE.Shape(); s.moveTo(-0.4, 0); s.lineTo(0.3, 0); s.lineTo(0.42, 0.74); s.lineTo(-0.05, 0.92); s.lineTo(-0.4, 0.95); this.put('grey', M([new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(w / 2, 0, 0)]), x, 0, z, ry);
    { const k = [box(w + 0.06, 0.05, 0.05, 0, 0.75, 0.43), box(w, 0.1, 0.05, 0, 0.05, 0.3), box(w + 0.02, 0.04, 0.12, 0, 0.965, -0.3)]; for (let i = 0; i <= Math.round(w / 0.6); i++) { const X = -w / 2 + (i * w) / Math.round(w / 0.6); k.push(box(0.045, 0.8, 0.05, X, 0.4, 0.37).rotateX(0)); } for (const e of [-1, 1]) k.push(box(0.05, 0.96, 0.8, e * (w / 2 + 0.02), 0.48, 0)); this.put('dark', M(k), x, 0, z, ry); const n = Math.round(w / 0.6), v = []; for (let i = 0; i < n; i++) { const X = -w / 2 + ((i + 0.5) * w) / n; if (i % 2) for (let j = 0; j < 5; j++) v.push(box(0.36, 0.022, 0.03, X, 0.28 + j * 0.06, 0.365)); else v.push(cyl(0.012, 0.24, X, 0.5, 0.41, 'x', 8)); } this.put('steel', M(v), x, 0, z, ry); }
    this.btn = this.btn || canvasTex(1024, 256, (g) => { g.fillStyle = '#15181a'; g.fillRect(0, 0, 1024, 256); const r = rng(3);
      for (let b = 0; b < 8; b++) { const X = b * 128 + 6; g.strokeStyle = '#4a5052'; g.lineWidth = 2; g.strokeRect(X, 6, 116, 244); g.fillStyle = '#9da2a0'; g.font = 'bold 11px monospace'; g.fillText(['COMMS', 'O2/N2', 'EPS', 'GUID', 'RCS', 'CABIN', 'TLM', 'XMIT'][b], X + 8, 22);
        if (b % 4 === 1) { for (const k of [0, 1]) { g.fillStyle = '#d9d5c4'; g.beginPath(); g.arc(X + 32 + k * 54, 62, 23, 0, 7); g.fill(); g.strokeStyle = '#a11'; g.beginPath(); g.moveTo(X + 32 + k * 54, 62); g.lineTo(X + 32 + k * 54 + Math.cos(r() * 5) * 19, 62 - r() * 17); g.stroke(); } } else if (b % 4 === 3) { g.fillStyle = '#04210f'; g.fillRect(X + 8, 32, 100, 60); g.fillStyle = '#5dff9a'; g.font = '13px monospace'; for (let i = 0; i < 4; i++) g.fillText((r() * 1e9 | 0).toString(16).toUpperCase(), X + 14, 47 + i * 13); } else for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const q = r(); g.fillStyle = q < 0.12 ? '#ff4a20' : q < 0.26 ? '#e8b030' : q < 0.42 ? '#40d884' : '#3a4144'; g.fillRect(X + 9 + i * 17, 34 + j * 20, 12, 13); }
        for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const k = r(); if (k < 0.3) { g.fillStyle = '#0a0b0c'; g.beginPath(); g.arc(X + 15 + i * 17, 118 + j * 34, 7, 0, 7); g.fill(); g.fillStyle = '#c9ccca'; g.fillRect(X + 13 + i * 17, 108 + j * 34, 4, 13); } else { g.fillStyle = k < 0.42 ? '#c83a1c' : k < 0.5 ? '#3fcf80' : '#565e60'; g.fillRect(X + 9 + i * 17, 111 + j * 34, 12, 14); } } } });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, 0.44), new THREE.MeshStandardMaterial({ map: this.btn, emissiveMap: this.btn, emissive: 0xffffff, emissiveIntensity: 0.25, roughness: 0.5 })); (this.btnMats = this.btnMats || []).push(p.material); p.material.map.repeat.set(1, 1); const G = new THREE.Group(); p.rotation.x = -1.2; p.position.set(0, 0.845, 0.19); G.add(p); G.position.set(x, 0, z); G.rotation.y = ry; this.scene.add(G);
    const q = Math.abs(Math.sin(ry)) > 0.5; this.solid(x, z, q ? 0.85 : w, q ? w : 0.85);
  }
  tape(id, x, y, z, ry = 0) {
    const G = new THREE.Group(); G.add(new THREE.Mesh(box(0.2, 0.06, 0.13), new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.4 }))); const l = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.1), new THREE.MeshStandardMaterial({ roughness: 0.8, emissive: 0xffffff, emissiveIntensity: 0.12 }));
    l.material.map = l.material.emissiveMap = canvasTex(128, 80, (g) => { g.fillStyle = '#d6cfb4'; g.fillRect(0, 0, 128, 80); g.fillStyle = '#8c1c14'; g.fillRect(0, 0, 128, 16); g.fillStyle = '#222'; g.font = 'bold 17px monospace'; g.fillText({ joe: 'BARTOLOZZI', speed: 'WATKINS JR', kreek: 'WALDRON', algo: 'O ALGO', case: 'BAKER', j67: '10-17-2167' }[id], 10, 42); g.fillStyle = '#111'; g.fillRect(22, 52, 84, 20); g.fillStyle = '#ddd'; g.beginPath(); g.arc(44, 62, 6, 0, 7); g.arc(84, 62, 6, 0, 7); g.fill(); }); l.rotation.x = -Math.PI / 2; l.position.y = 0.032; G.add(l);
    const led = new THREE.Mesh(box(0.014, 0.014, 0.014, 0.08, 0.036, 0.055), this.ledR); G.add(led); G.position.set(x, y, z); G.rotation.y = ry; this.scene.add(G); this.items['tape_' + id] = G; const gs = this.glint(0, 0.1, 0); G.add(gs);
    if (id !== 'j67' && id !== 'case') G.userData.ph = this.photo(id, x + Math.cos(ry) * 0.34, 0.016, z - Math.sin(ry) * 0.34, ry + 0.4, 0.17, true);
  }

  glint(x, y, z) { this.gt = this.gt || glowTex(); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.gt, color: 0xffc070, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set(x, y, z); s.scale.setScalar(0.5); this.glints.push(s); this.noReflect.push(s); return s; }
  /** Foto real: enmarcada en la pared, o suelta en el suelo */
  photo(k, x, y, z, ry, w, floor) {
    this.img = this.img || {}; this.ptx = this.ptx || {}; if (!this.ptx[k]) { const im = this.img[k] = new Image(); const t = this.ptx[k] = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; im.onload = () => (t.needsUpdate = true); im.src = IMG[k]; }
    const h = w * (k === 'crew' ? 0.8 : k === 'j67' ? 1.02 : 1.25), t = this.ptx[k], G = new THREE.Group(), m = new THREE.MeshStandardMaterial({ map: t, roughness: 1, metalness: 0, envMapIntensity: 0.2, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.3, color: 0x484848 });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), f = new THREE.Mesh(floor ? box(w + 0.025, h + 0.05, 0.004, 0, -0.012, -0.004) : box(w + 0.07, h + 0.07, 0.03, 0, 0, -0.02), floor ? (this.paper = this.paper || new THREE.MeshStandardMaterial({ color: 0xd8d3c2, roughness: 0.8 })) : this.mats.dark); G.add(p, f); G.rotation.order = 'YXZ'; G.position.set(x, y, z); G.rotation.y = ry; if (floor) G.rotation.x = -Math.PI / 2; this.scene.add(G); this.photos.push({ k, p: V3(x, y, z) }); return G;
  }
  gallery() {
    // Muro de la tripulación en el comedor y foto grupal en el puente
    ['case', 'joe', 'kreek', 'speed', 'algo'].forEach((k, i) => this.photo(k, 25.1 + i * 0.78, 1.5, 25.3, 0, 0.58)); this.sign('CREW — JUPITER 2011', '', 26.66, 25.02, 0, 2.38); this.put('dark', box(4.1, 1.5, 0.06), 26.66, 1.52, 25.22);
    this.photo('crew', 26.7, 1.55, 10.72, Math.PI, 1.15); this.photo('crew', 40, 1.5, 19.28, 0, 0.8); this.photo('j67', 51.3, 1.5, 46.72, Math.PI, 0.7); this.photo('crew', 1.3, 1.5, 33.2, Math.PI / 2, 0.7);
    this.photo('joe', 21.15, 1.5, 40.7, Math.PI, 0.36); this.photo('speed', 36.85, 1.5, 19.3, 0, 0.36); this.photo('kreek', 13.3, 1.5, 39.15, Math.PI / 2, 0.36); this.photo('algo', 28.4, 1.5, 54.7, Math.PI, 0.36);
    this.tape('case', 33.6, 0.88, 32.5, 0.4); this.tape('j67', 9.2, 0.04, 48.35, -0.5); for (const k of ['gun', 'scanner']) { const p = this.items[k].position, s = this.glint(p.x, p.y + 0.08, p.z); s.userData.of = this.items[k]; this.scene.add(s); }
  }
  dress() { // relleno: cables colgando, tanques, extintores, monitores apagados, bolsas flotando
    const r = rng(5), cab = (x, z, w, y = 2.6) => { const g = []; for (let i = 0; i < 4; i++) { const s = 0.25 + r() * 0.45, o = (i - 1.5) * 0.05; g.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-w / 2, y, o), V3(-w * 0.2, y - s, o + r() * 0.1), V3(w * 0.25, y - s * 0.8, o), V3(w / 2, y, o)]), 20, 0.012 + r() * 0.008, 6)); } this.put('rubber', M(g), x, 0, z, r() < 0.5 ? 0 : Math.PI / 2); };
    for (const [x, z] of [[28, 8.5], [32.5, 5.5], [24.5, 20], [31, 20.2], [36, 40], [22, 40], [14, 28], [46, 27], [46.2, 37], [57, 23], [52, 34.5], [27, 47.5], [33, 49], [5, 27], [8, 34], [28, 29], [33, 30.8], [54, 43.2], [38, 16], [20, 48]]) cab(x, z, 1.3 + r() * 0.7);
    const tank = M([cyl(0.13, 0.75, 0, 0.55, 0, 'y', 18), new THREE.SphereGeometry(0.13, 18, 10).translate(0, 0.92, 0), new THREE.SphereGeometry(0.13, 18, 10).translate(0, 0.18, 0)]), cap = M([cyl(0.035, 0.12, 0, 1.08, 0, 'y', 10), box(0.12, 0.03, 0.03, 0, 1.13, 0), cyl(0.137, 0.04, 0, 0.7, 0, 'y', 18), cyl(0.137, 0.04, 0, 0.35, 0, 'y', 18)]);
    for (const [x, z, n] of [[35.4, 3.2, 3], [49.5, 27, 3], [60.4, 33.6, 2], [36.4, 47.6, 3], [23.5, 45, 2], [10, 35.2, 2], [36.5, 34.2, 2], [57.2, 41.6, 2]]) for (let i = 0; i < n; i++) { const o = i * 0.3 - (n - 1) * 0.15, X = x > 56 && z > 41 ? x - i * 0.3 : x, Z = X === x && !(x > 56 && z > 41) ? z + o : z; this.put(i % 2 ? 'white' : 'blue', tank.clone(), X, 0, Z); this.put('steel', cap.clone(), X, 0, Z); if (!i) this.solid(X, z, 0.34, n * 0.3); }
    const bagG = () => new RoundedBoxGeometry(0.62, 0.4, 0.46, 3, 0.07); for (const [x, z] of [[24.2, 26.2], [35.6, 34.3], [29, 46.4], [31.6, 53.9], [9.8, 27.6], [50, 20.8], [59.6, 21.6], [35.2, 5.4]]) { const a = r() * 3; this.put('white', bagG(), x, 0.2, z, a); this.put('yellow', box(0.64, 0.03, 0.08), x, 0.41, z, a); this.solid(x, z, 0.55, 0.5); }
  }
  props() {
    const r = rng(99), tx = this.tx; this.screens();
    /* Puente */
    this.console_(30, 2.05, 7.6, 0); this.monitor('sig', 28.75, 1.17, 1.95, 0.32, 1); this.monitor('log', 28.1, 1.17, 2.15, 0.55, 0.85); this.monitor('cam', 31.25, 1.17, 1.95, -0.32, 1); this.monitor('crew', 31.95, 1.17, 2.15, -0.55, 0.85);
    this.chair(30, 4.35, 0, false); this.solid(30, 4.5, 0.4, 0.3); this.chair(26.6, 3.7, -0.4); this.chair(33.4, 3.7, 0.4);
    this.console_(23.6, 6.9, 1.8, Math.PI / 2); this.monitor('log', 23.45, 1.2, 6.5, Math.PI / 2, 0.9); this.monitor('cam', 23.45, 1.2, 7.3, Math.PI / 2, 0.9); this.table(34.6, 9.6, 2.2, 0.8, false); this.locker(24.0, 10.4, Math.PI); this.locker(24.95, 10.4, Math.PI); this.table(26.5, 8.2, 1.8, 0.9);
    this.monitor('file', 35.4, 1.07, 9.75, Math.PI + 0.25, 0.95); this.sign('PUENTE DE MANDO', '', 33, 11, Math.PI);
    /* Comunicaciones */
    this.console_(42.5, 6, 3.4, -Math.PI / 2); this.monitor('sig', 42.55, 1.18, 5.2, -Math.PI / 2, 0.9); this.monitor('log', 42.55, 1.18, 6.6, -Math.PI / 2, 0.9); const jb = buildSuit(tx, 'BARTOLOZZI', 'sit', 0xc9c6ba); jb.position.set(41, 0, 8.55); jb.rotation.y = Math.PI; this.scene.add(jb); this.bodies.joe = { m: jb, x: 41, z: 8.4 }; this.blood(41, 8, 1.7, 1); this.blood(41.2, 9, 1.4, 2, Math.PI); this.bodies.joe.s = this.solid(41, 8.4, 0.7, 0.6); this.tape('joe', 40.35, 0.05, 7.4, 0.5);
    /* Comedor */
    for (const [x, z] of [[26.6, 27.6], [33.4, 27.6], [26.6, 32.6], [33.4, 32.6]]) { this.table(x, z, 2.1, 1); this.chair(x - 0.5, z + 1.1, r() * 0.8 - 0.4, false); this.chair(x + 0.6, z - 1.05, Math.PI + r() * 0.8, false); }
    this.locker(23.45, 30, Math.PI / 2); this.locker(36.55, 30, -Math.PI / 2); this.put('grey', M([box(3, 0.95, 0.6, 0, 0.48, 0), box(3, 0.5, 0.35, 0, 1.75, -0.1)]), 35.3, 0, 25.45); this.solid(35.3, 25.45, 3, 0.7); this.blood(29.5, 30.4, 2.4, 3); this.gore.push({ m: this.sign('ELLOS NO TIENEN PULSO', '', 28.7, 35, Math.PI, 2.1, 'escrito con sangre seca') });
    for (let i = 0; i < 26; i++) { const t = pick4(r); this.put(r() < 0.5 ? 'white' : 'grey', r() < 0.5 ? cyl(0.045, 0.1, 0, 0, 0) : box(0.24, 0.02, 0.17), t[0] + r() * 1.6 - 0.8, 0.87, t[1] + r() * 0.7 - 0.35, r() * 3); }
    /* Bahía médica */
    for (const [x, z] of [[2.2, 24.6], [2.2, 28], [2.2, 31.4], [9.6, 32.2]]) { this.put('white', M([box(0.95, 0.16, 2, 0, 0.72, 0), box(0.6, 0.1, 0.35, 0, 0.85, -0.75)]), x, 0, z, 0); this.put('grey', M([box(0.9, 0.08, 1.9, 0, 0.58, 0), box(0.08, 0.55, 1.6, -0.3, 0.28, 0), box(0.08, 0.55, 1.6, 0.3, 0.28, 0), cyl(0.02, 1.9, -0.55, 0.95, -0.8), box(0.2, 0.28, 0.06, -0.55, 1.75, -0.8)]), x, 0, z, 0); this.solid(x, z, 1, 2); this.hides.push({ kind: 'cama', x, z, ry: x < 5 ? Math.PI / 2 : -Math.PI / 2, y: 0.4 }); }
    this.locker(1.45, 26.3, Math.PI / 2); this.console_(6.4, 23.7, 2.4, 0); this.monitor('log', 5.8, 1.2, 23.65, 0.1, 0.95); this.monitor('crew', 6.9, 1.2, 23.65, -0.1, 0.95); const kc = buildSuit(tx, 'WALDRON', 'lie', 0xc9c6ba); kc.position.set(6.2, 0, 30.2); kc.rotation.y = 0.7; this.scene.add(kc); this.bodies.kreek = { m: kc, x: 6.2, z: 30.2, s: {} }; this.gubby = buildGubby(); this.gubby.position.set(4.9, 0.16, 27.7); this.gubby.rotation.y = 0.9; this.scene.add(this.gubby); this.blood(6.4, 30.5, 2.8, 4); this.blood(8.4, 29.2, 1.3, 5); this.blood(1, 29.8, 1.6, 6, Math.PI / 2); this.tape('kreek', 7.25, 0.04, 30.4, 1.1);
    for (let i = 0; i < 3; i++) { this.put('dark', M([cyl(0.36, 0.3, 0, 0.15, 0, 'y', 18), cyl(0.36, 0.25, 0, 2.2, 0, 'y', 18)]), 9.9, 0, 24.3 + i * 0.95); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 1.8, 20), new THREE.MeshStandardMaterial({ color: 0x2c5a46, transparent: true, opacity: 0.42, roughness: 0.1, emissive: 0x0b2a1c, emissiveIntensity: 0.8, depthWrite: false })); t.position.set(9.9, 1.2, 24.3 + i * 0.95); this.scene.add(t); this.put('rust', M([new THREE.TorusGeometry(0.1, 0.03, 8, 16), box(0.05, 0.4 + i * 0.12, 0.03, 0, -0.3 - i * 0.06, 0), box(0.1, 0.05, 0.03, 0.05, -0.4, 0)]), 9.9, 1.4, 24.3 + i * 0.95, i); this.solid(9.9, 24.3 + i * 0.95, 0.75, 0.75); }
    /* Reactor */
    const cx = 55, cz = 26; this.put('dark', M([cyl(1.5, 0.35, 0, 0.17, 0, 'y', 28), cyl(1.5, 0.4, 0, H - 0.2, 0, 'y', 28), ...[0, 1, 2, 3, 4, 5].map((i) => box(0.16, H, 0.2, Math.cos(i * 1.047) * 1.22, H / 2, Math.sin(i * 1.047) * 1.22))]), cx, 0, cz); this.coreMat = new THREE.MeshBasicMaterial({ color: 0x6a1808 }); const core = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, H, 24), this.coreMat); core.position.set(cx, H / 2, cz); this.scene.add(core); this.solid(cx, cz, 2.7, 2.7);
    for (const [a, b] of [[49, 53.9], [56.1, 61]]) { const w = b - a, m = (a + b) / 2, p = []; for (let i = 0; i < 6; i++) p.push(cyl(0.14, w, 0, 0.25 + i * 0.46, (i % 2) * 0.12, 'x', 14)); for (let i = 0; i < w; i += 1.2) p.push(box(0.12, H, 0.42, -w / 2 + i + 0.3, H / 2, 0)); this.put('rust', M(p), m, 0, 31.4); this.solid(m, 31.4, w, 0.5); }
    this.steamWall = this.solid(55, 31.4, 2.2, 0.8); const val = new THREE.Group(), vm = new THREE.MeshStandardMaterial({ color: 0x8f1a10, roughness: 0.5, metalness: 0.5 }); val.add(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 10, 28), vm), new THREE.Mesh(box(0.42, 0.035, 0.03), vm), new THREE.Mesh(box(0.035, 0.42, 0.03), vm), new THREE.Mesh(cyl(0.04, 0.25, 0, 0, -0.12, 'z'), vm)); val.position.set(51.5, 1.25, 31.0); val.rotation.y = Math.PI; this.scene.add(val); this.items.valve = val;
    const sp = buildSuit(tx, 'WATKINS JR.', 'sit', 0xc9c6ba); sp.position.set(28.7, 0, 34.3); sp.rotation.y = Math.PI - 0.15; this.scene.add(sp); this.bodies.speed = { m: sp, x: 28.7, z: 34.2, s: this.solid(28.7, 34.2, 0.7, 0.6) }; this.blood(28.6, 33.4, 2, 7); this.blood(28.8, 35, 1.7, 8, Math.PI); this.tape('speed', 29.7, 0.04, 33.3, 0.4);
    const br = new THREE.Group(); br.add(new THREE.Mesh(M([box(0.6, 0.9, 0.16)]), this.mats.door)); const lev = new THREE.Mesh(box(0.07, 0.34, 0.07, 0, -0.17, 0.08), vm); br.add(lev); br.position.set(51.5, 1.4, 36.85); br.rotation.y = Math.PI; this.scene.add(br); this.items.breaker = br; this.lever = lev; this.sign('DISYUNTOR AUXILIAR', '', 51.5, 37, Math.PI, 2.35);
    this.locker(60.5, 24, -Math.PI / 2); this.locker(49.45, 34.2, Math.PI / 2); this.locker(49.45, 24, Math.PI / 2);
    /* Esclusa */
    const cg = M([box(1, 1, 1), box(1.04, 0.1, 0.1, 0, 0.47, 0.47), box(1.04, 0.1, 0.1, 0, -0.47, 0.47), box(1.04, 0.1, 0.1, 0, 0.47, -0.47), box(0.1, 1.02, 0.1, 0.47, 0, 0.47), box(0.1, 1.02, 0.1, -0.47, 0, 0.47), box(0.1, 1.02, 0.1, 0.47, 0, -0.47), box(0.1, 1.02, 0.1, -0.47, 0, -0.47)]), C = [[24.2, 47, 1.2], [25.4, 47.1, 1], [24.3, 47, 1, 1.2], [27, 50.6, 1.3], [28.2, 50.7, 1], [27.1, 50.6, 0.9, 1.3], [33.2, 46.9, 1.3], [34.4, 47, 1.1], [33.3, 46.9, 1, 1.3], [35.9, 50.8, 1.3], [35.9, 52, 1.1], [35.8, 50.9, 1, 1.3], [24, 53.6, 1.2], [32.6, 51.2, 1.2]];
    const im = new THREE.InstancedMesh(cg, this.mats.crate, C.length), q = new THREE.Quaternion(); C.forEach(([x, z, s, y = 0], i) => { q.setFromAxisAngle(V3(0, 1, 0), (r() - 0.5) * 0.3); im.setMatrixAt(i, new THREE.Matrix4().compose(V3(x, y + s / 2, z), q, V3(s, s, s))); if (!y) this.solid(x, z, s * 1.04, s * 1.04); }); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); this.scene.add(im);
    this.put('door', M([box(4, 2.4, 0.2, 0, 1.25, 0), cyl(0.5, 0.3, 0, 1.3, -0.1, 'z', 24), cyl(0.36, 0.42, 0, 1.3, -0.1, 'z', 6)]), 30, 0, 54.85); this.sign('ESCLUSA EXTERIOR — VACÍO', '', 30, 55, Math.PI, 2.85);
    const mt = buildSuit(tx, 'O ALGO', 'hang', 0xd6d2c4); mt.position.set(32.1, 0.02, 10.2); mt.rotation.y = Math.PI; this.scene.add(mt); this.items.suit = mt; this.items.suit2 = new THREE.Group(); this.put('dark', M([box(1, 0.08, 0.1, 0, 2.18, 0), cyl(0.03, 0.6, 0, 2.45, 0), box(0.08, 2.2, 0.08, -0.6, 1.1, 0.2), box(0.08, 2.2, 0.08, 0.6, 1.1, 0.2)]), 32.1, 0, 10.35); this.solid(32.1, 10.4, 1.1, 0.7); this.tape('algo', 32.1, 1.38, 9.9, 0); this.items.tape_algo.visible = false;
    this.locker(23.45, 50, Math.PI / 2); this.locker(36.55, 44.3, -Math.PI / 2); this.blood(29.6, 48.5, 2.2, 9);
    /* Cápsula */
    this.console_(56.5, 44, 3.6, -Math.PI / 2); for (const [k, z] of [['sig', 43], ['file', 44], ['log', 45]]) this.monitor(k, 56.5, 1.2, z, -Math.PI / 2, 0.95); this.chair(55.2, 45.6, -1.2); this.locker(50.5, 41.45, 0); this.sign('SOLO TRANSMITIR LA VERDAD', '', 53, 47, Math.PI);
    /* Pasillos */
    this.locker(13.45, 34.2, Math.PI / 2); this.locker(46.55, 25.4, -Math.PI / 2); this.locker(18.6, 19.45, 0); this.locker(41, 40.55, Math.PI); this.locker(17.45, 11, Math.PI / 2); this.locker(48.4, 15.45, 0); this.locker(12.4, 48.55, Math.PI);
    this.sign('BAHÍA MÉDICA', '←', 26.2, 19, 0); this.sign('REACTOR', '→', 34, 19, 0); this.sign('ESCLUSA', '→', 15, 32, -Math.PI / 2, 2.02); this.sign('ESCLUSA', '←', 45, 32, Math.PI / 2, 2.02); this.sign('CÁPSULA COM.', '→', 47, 34, -Math.PI / 2); this.sign('CÁPSULA COM.', '←', 38, 41, Math.PI); this.sign('PUENTE', '→', 13, 22, Math.PI / 2); this.sign('ESCLUSA DE CARGA', '→', 34, 41, Math.PI); this.sign('MÉDICA', '←', 13, 25, Math.PI / 2);
    // Camarotes sellados (detrás suenan voces)
    this.cabins = [[20, 41, Math.PI, 'CABIN — J. BARTOLOZZI'], [38, 19, 0, 'CABIN — D. WATKINS JR.'], [13, 38, Math.PI / 2, 'CABIN — F. WALDRON']].map(([x, z, ry, n]) => { this.put('door', M([box(1.3, 2.2, 0.12, 0, 1.1, 0.12), box(0.06, 2.2, 0.2, 0, 1.1, 0.1), box(1.5, 0.12, 0.3, 0, 2.25, 0.1), box(0.12, 2.3, 0.3, -0.7, 1.15, 0.1), box(0.12, 2.3, 0.3, 0.7, 1.15, 0.1)]), x, 0, z, ry); const s = this.sign(n, '', x, z, ry, 2.0); s.position.x += Math.sin(ry) * 0.05; s.position.z += Math.cos(ry) * 0.05; return { x: x + Math.sin(ry) * 0.3, z: z + Math.cos(ry) * 0.3 }; });
    this.blood(20, 40, 1.4, 10); this.blood(24, 20, 1.8, 11); this.blood(46, 30, 1.9, 12); this.blood(6, 44, 2, 13); this.blood(14, 47.4, 1.5, 14); this.blood(47, 38, 1.5, 15, -Math.PI / 2); this.blood(40, 15.6, 1.6, 16);
    /* Objetos del prólogo: revólver, escáner y objetos que flotan */
    const gun = buildSMG(tx); gun.scale.setScalar(1.25); gun.rotation.set(0, 1.1, Math.PI / 2); gun.position.set(34.0, 0.88, 9.55); this.scene.add(gun); this.items.gun = gun; const sc = buildScanner(tx).g; sc.rotation.set(-Math.PI / 2, 0, 0.5); sc.position.set(34.55, 0.88, 9.5); this.scene.add(sc); this.items.scanner = sc;
    const FO = [() => cyl(0.045, 0.1, 0, 0, 0, 'y', 14), () => box(0.21, 0.012, 0.29), () => cyl(0.007, 0.15, 0, 0, 0, 'x', 6), () => box(0.1, 0.03, 0.14), () => box(0.08, 0.05, 0.02)], cs = [0xb8b4a6, 0xcfc8ae, 0x9a2218, 0x23282a, 0x7d8a48];
    for (let i = 0; i < 22; i++) { const k = i % 5, m = new THREE.Mesh(FO[k](), new THREE.MeshStandardMaterial({ color: cs[k], roughness: 0.6 })); const p = V3(27.2 + r() * 5.6, 0.98, 2.15 + r() * 0.35); if (Math.abs(p.x - 30) > 0.95 && r() < 0.6) p.x = 30 + (r() - 0.5) * 1.9; m.position.copy(p); m.rotation.y = r() * 3; m.castShadow = true; this.scene.add(m); this.floats.push({ m, v: V3((r() - 0.5) * 0.16, 0.12 + r() * 0.26, 0.02 + r() * 0.2), w: V3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(2.4), base: p.clone() }); }
  }

  sky() {
    const n = 1800, p = new Float32Array(n * 3), c = new Float32Array(n * 3), r = rng(6); for (let i = 0; i < n; i++) { const a = r() * 6.28, z = r() * 2 - 1, s = Math.sqrt(1 - z * z) * 440; p.set([Math.cos(a) * s, z * 440, Math.sin(a) * s], i * 3); const b = r() ** 4 * 2.5 + 0.15; c.set([b, b * 0.95, b * 0.9], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.stars = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, fog: false })); this.scene.add(this.stars);
    this.uJ = { uT: { value: 0 }, uB: { value: 1 } };
    this.jup = new THREE.Mesh(new THREE.SphereGeometry(118, 64, 48), new THREE.ShaderMaterial({ uniforms: this.uJ, vertexShader: 'varying vec3 vP,vN,vV;varying float vY;void main(){vP=normalize(position);vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vV=normalize(cameraPosition-w.xyz);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying vec3 vP,vN,vV;varying float vY;uniform float uT,uB;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
      void main(){ if(cameraPosition.y<0.&&vY<0.)discard; float la=asin(vP.y), lo=atan(vP.x,vP.z)+uT*.011; vec2 u=vec2(lo*6.,la*10.); vec2 gc=vec2(mod(lo-.62+3.14159,6.28318)-3.14159,la-.12); float gd=length(gc*vec2(1.,1.9)); float ga=exp(-gd*gd*22.);
        float sw=ga*7.; vec2 d=gc; d=mat2(cos(sw),-sin(sw),sin(sw),cos(sw))*d; u=mix(u,d*vec2(14.,26.),smoothstep(.36,.16,gd));
        float w=fb(u*vec2(1.,.7)+vec2(uT*.02,0.))-.5; float w2=fb(u*vec2(2.4,3.)+w*3.); float b=sin(la*21.+w*2.3)*.5+.5; b=mix(b,sin(la*47.+w*3.)*.5+.5,.32);
        vec3 c=mix(vec3(.36,.17,.07),vec3(.92,.74,.48),smoothstep(.12,.85,b*.72+w2*.4)); c=mix(c,vec3(.2,.13,.1),smoothstep(.55,1.35,abs(la))*.75); c=mix(c,vec3(.56,.13,.045)*(0.65+w2*.8),smoothstep(.27,.15,gd)); c=mix(c,vec3(.9,.72,.5),smoothstep(.06,0.,abs(gd-.3))*.35);
        float L=clamp(dot(vN,normalize(vec3(.62,.35,.72)))*1.15+.08,0.,1.); float rim=pow(1.-max(dot(vN,vV),0.),3.); gl_FragColor=vec4(c*c*L*.62*uB+vec3(.4,.2,.08)*rim*L*uB*.5,1.); }` })); this.jup.position.set(-26, -46, -238); this.jup.rotation.z = 0.12; this.scene.add(this.jup);
    // Haces de luz ocre por los ventanales
    const sm = this.shaftMat = new THREE.ShaderMaterial({ uniforms: { uT: wave.uT, uI: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying vec2 vU;varying vec3 vW;uniform float uT,uI;void main(){float a=pow(1.-vU.x,1.6)*smoothstep(0.,.25,vU.y)*smoothstep(1.,.75,vU.y);a*=.72+.28*sin(vW.x*3.+vW.z*2.-uT*.4);a*=smoothstep(.2,1.6,distance(vW,cameraPosition));gl_FragColor=vec4(vec3(.85,.52,.22)*a*.05*uI,1.);}' });
    const sh = []; for (const [x0, x1, z] of [[26, 34, 1], [40, 52, 15]]) for (let x = x0; x <= x1; x += 0.5) { const g = new THREE.PlaneGeometry(1, 1), p2 = g.attributes.position, L = z === 1 ? 6.5 : 2.2; for (let i = 0; i < 4; i++) { const f = g.attributes.uv.getX(i), t = g.attributes.uv.getY(i); p2.setXYZ(i, x + f * L * 0.22, 0.85 + t * 1.5 - f * L * 0.34, z + f * L); } sh.push(g); } const s = new THREE.Mesh(mergeGeometries(sh), sm); s.renderOrder = 5; this.scene.add(s); this.noReflect.push(s);
    this.walker = buildWalker(this.tx); this.walker.scale.setScalar(1.7); this.walker.position.set(48, -2.2, 6); this.walker.visible = false; this.walker.traverse((o) => { o.castShadow = false; }); this.scene.add(this.walker);
  }
  lights() {
    this.hemi = new THREE.HemisphereLight(0x7b98ac, 0x3a322c, 0.5); this.scene.add(this.hemi); this.scene.fog = new THREE.FogExp2(0x0b1218, 0.026);
    const d = (this.sun = new THREE.DirectionalLight(0xe0a050, 3.2)), c = V3(31, 0, 28); d.position.copy(c).add(V3(-0.22, 0.34, -1).normalize().multiplyScalar(70)); d.target.position.copy(c); d.castShadow = true; const k = d.shadow.camera; k.left = -36; k.right = 36; k.top = 26; k.bottom = -26; k.near = 5; k.far = 140; d.shadow.mapSize.set(2048, 2048); d.shadow.bias = -0.0006; d.shadow.normalBias = 0.05; d.shadow.autoUpdate = false; d.shadow.needsUpdate = true; this.scene.add(d, d.target);
    this.pool = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight(0xffffff, 0, 14, 1.35); this.scene.add(l); return l; });
    this.core = this.lamps.length; this.lamps.push({ x: 55, y: 1.4, z: 28, ph: 0, core: true, i: -1 });
  }
  steam() {
    this.vents = [[55, 0.3, 31.2, 0, 1, 34, 'wall'], [18, 2.5, 20.6, 0, -1, 12], [46.5, 2.5, 34, 0, -1, 12], [6, 0.2, 42, 0, 1, 12], [14, 2.5, 47.6, 0, -1, 10], [59.5, 0.3, 29.6, 0, 1, 12], [44.6, 2.5, 16.4, 0, -1, 10], [24.5, 0.2, 44.6, 0, 1, 10]]; const tex = smokeTex(); this.steams = {};
    const q = new THREE.PlaneGeometry(1, 1), r = rng(17); for (const [x, y, z, , dy, n, id] of this.vents) { const g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); const a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = r(); g.setAttribute('aR', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
      const m = new THREE.ShaderMaterial({ uniforms: { uT: wave.uT, t: { value: tex }, uO: { value: V3(x, y, z) }, uD: { value: dy }, uOn: { value: 1 }, uW: { value: id ? 1 : 0.3 }, uC: { value: new THREE.Color(0.11, 0.07, 0.07) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: 'attribute vec4 aR;uniform float uT,uD,uW;uniform vec3 uO;varying vec2 vU;varying float vA;void main(){float k=fract(aR.x+uT*(.28+aR.y*.25));vec3 p=uO+vec3((aR.z-.5)*(uW*2.+k*1.1),uD*k*2.1,(aR.w-.5)*(.25+k*.9));float s=.35+k*1.5,a=aR.y*6.28+uT*.3*(aR.z-.5);vec2 c=mat2(cos(a),-sin(a),sin(a),cos(a))*position.xy*s;vec4 v=viewMatrix*vec4(p,1.);v.xy+=c;vU=uv;vA=smoothstep(0.,.12,k)*(1.-k)*smoothstep(.3,1.3,-v.z);gl_Position=projectionMatrix*v;}', fragmentShader: 'varying vec2 vU;varying float vA;uniform sampler2D t;uniform float uOn;uniform vec3 uC;void main(){gl_FragColor=vec4(uC*texture2D(t,vU).a*vA*uOn,1.);}' }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 6; this.scene.add(o); this.noReflect.push(o); this.steams[id || x] = o; o.userData.c = V3(x, 0, z); }
  }
  dust() { // partículas en gravedad cero alrededor de la cámara
    const n = 420, p = new Float32Array(n * 3), r = rng(31); for (let i = 0; i < n * 3; i++) p[i] = r() * 8; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); this.uDu = { uT: wave.uT, uF: { value: V3(0, 0, -1) }, uL: { value: 1 } };
    const o = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.uDu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'uniform float uT,uL;uniform vec3 uF;varying float vA;void main(){vec3 q=position+vec3(sin(uT*.2+position.y*3.)*.3+uT*.03,uT*.045+cos(uT*.17+position.x*2.)*.2,sin(uT*.13+position.x)*.3);q=mod(q-cameraPosition+4.,8.)-4.;float d=length(q);vA=smoothstep(.93,.985,dot(q/d,uF))*uL*smoothstep(.3,.9,d)*smoothstep(4.,2.,d)+.05*smoothstep(4.,2.,d);vec4 v=viewMatrix*vec4(q+cameraPosition,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(5./d,1.,5.);}', fragmentShader: 'varying float vA;void main(){gl_FragColor=vec4(vec3(.8,.9,1.)*vA*.55*smoothstep(.5,.1,length(gl_PointCoord-.5)),1.);}' })); o.frustumCulled = false; this.scene.add(o); this.noReflect.push(o);
  }
  /** mode: normal | off | red */
  /** Se apagan las lámparas que estén a más de R metros */
  kill(R, p) { this.R = R; const c = new THREE.Color(0x030303); for (const l of this.lamps) if (!l.core && Math.hypot(l.x - p.x, l.z - p.z) > R) this.lampMesh.setColorAt(l.i, c); this.lampMesh.instanceColor.needsUpdate = true; }
  setMode(m) { this.mode = m; this.R = 0; this.lampMat.color.set(m === 'off' ? 0x050505 : 0xffffff); { const c = new THREE.Color(); for (const l of this.lamps) if (!l.core) this.lampMesh.setColorAt(l.i, c.set(m === 'normal' || l.cold ? 0xdff0ff : 0xff1a0a)); this.lampMesh.instanceColor.needsUpdate = true; } this.strip.color.set(m === 'off' ? 0 : m === 'red' ? 0xd87a28 : 0x9fc8e0); this.hemi.intensity = m === 'normal' ? 2.5 : m === 'red' ? 1.1 : 0.22; this.scene.environmentIntensity = m === 'normal' ? 0.9 : m === 'red' ? 0.5 : 0.35; for (const b of this.btnMats) b.emissiveIntensity = m === 'off' ? 0 : m === 'red' ? 0.12 : 0.4; for (const k in this.crtMat) this.crtMat[k].color.set(m === 'off' ? 0x000000 : 0xc8c8c8); }

  update(dt, t, p, threat) {
    wave.uT.value = t; this.uJ.uT.value = t;
    for (const d of DOORS) { d.open = clamp(d.open + (d.want ? dt * 3.2 : -dt * 3)); const s = d.open * 0.9; d.leaf[0].position.x = s; d.leaf[1].position.x = -s; for (const l of d.leds) l.material = d.lock ? this.ledR : this.ledG; }
    const near = this.lamps.map((l) => [Math.hypot(l.x - p.x, l.z - p.z), l]).sort((a, b) => a[0] - b[0]); const used = this.pool.map((q) => q.userData.l), want = near.slice(0, 4).map((x) => x[1]);
    this.pool.forEach((q) => { if (q.userData.l && !want.includes(q.userData.l)) q.userData.l = null; }); for (const w of want) if (!used.includes(w)) { const q = this.pool.find((z) => !z.userData.l); if (q) { q.userData.l = w; q.userData.k = 0; q.position.set(w.x, w.y, w.z); } }
    for (const q of this.pool) { const l = q.userData.l; if (!l) { q.intensity = 0; continue; } q.userData.k = damp(q.userData.k, 1, 3, dt); let I = 0; const fl = Math.sin(t * 13 + l.ph * 9) * Math.sin(t * 5.3 + l.ph) > 0.82 - threat * 0.75 ? 0.15 : 1;
      if (l.core) { q.color.set(0xff3a10); I = this.mode === 'off' ? 0 : 7 + 3 * Math.sin(t * 1.3); } else if (this.mode === 'normal') { q.color.set(0xcfe4ff); I = 21 * fl; } else if (this.mode === 'red' && !l.dead) { q.color.set(l.cold ? 0xa9d2ea : 0xff2a14); I = l.cold ? 9 * fl : (4.5 + 9 * Math.max(0, Math.sin(t * 1.9 + l.ph * 0.3)) ** 2) * fl; } if (this.R && Math.hypot(l.x - p.x, l.z - p.z) > this.R) I = 0; q.intensity = I * q.userData.k; }
    for (const s of this.glints) { if (s.userData.of) s.visible = s.userData.of.visible; s.material.opacity = 0.13 + 0.1 * Math.sin(t * 3); }
    this.coreMat.color.setRGB(0.9 + 0.5 * Math.sin(t * 1.3), 0.16, 0.03).multiplyScalar(this.mode === 'off' ? 0 : 1.2);
    for (const k in this.steams) { const s = this.steams[k]; s.visible = s.material.uniforms.uOn.value > 0.01 && s.userData.c.distanceToSquared(p) < 200; }
  }
  drawCRT(t, st) {
    const G = '#5dff9a', hd = (k, f) => { const x = this.crt[k], { g, w, h } = x.userData; g.fillStyle = 'rgba(1,14,7,.62)'; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = G; g.lineWidth = 2; g.font = '15px monospace'; f(g, w, h); g.fillStyle = 'rgba(120,255,170,.07)'; g.fillRect(0, (t * 60) % h, w, 14); x.needsUpdate = true; };
    hd('sig', (g, w, h) => { g.fillText(st.signal > 0 ? 'FREC. IMPOSIBLE' : 'BANDA S  2.29 GHz', 10, 20); g.fillText(st.signal > 0 ? 'ORIGEN: JUPITER INT.' : 'PORTADORA NOMINAL', 10, 38); g.beginPath(); for (let x = 0; x < w; x += 2) { const s = st.signal, k = Math.abs(((x / w) * 4 + t * 1.4) % 1 - 0.5) < 0.08 ? 1 : 0.15; g.lineTo(x, h * 0.62 + Math.sin(x * 0.11 + t * 6) * (7 + s * 8) + (Math.random() - 0.5) * s * 85 * k); } g.stroke(); });
    hd('cam', (g, w, h) => { const c = (Math.floor(t / 3) % 4) + 1; g.fillText(`CAM ${c}  DUCTO ${'ABCD'[c - 1]}`, 10, 20); g.strokeRect(70, 40, 116, 116); g.strokeRect(100, 70, 56, 56); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.beginPath(); g.moveTo(70 + a * 116, 40 + b * 116); g.lineTo(100 + a * 56, 70 + b * 56); g.moveTo(a * w, b ? h : 0); g.lineTo(70 + a * 116, 40 + b * 116); g.stroke(); }
      if (st.shapes) { g.fillStyle = '#000'; g.strokeStyle = '#1f8a4c'; const s = 0.5 + ((t / 3) % 1) * 1.1; g.save(); g.translate(128, 98); g.scale(s, s); g.beginPath(); g.arc(0, -18, 20, 0, 7); g.fill(); g.fillRect(-6, 0, 12, 48); g.fillRect(6, 18, 9, 6); g.fillRect(6, 32, 12, 6); g.lineWidth = 5; g.strokeStyle = '#000'; for (const q of [-1, 1]) for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(q * 14, -22 + i * 7); g.quadraticCurveTo(q * 42, -46 + i * 17 + Math.sin(t * 9 + i) * 6, q * 50, -4 + i * 12); g.stroke(); } g.fillStyle = '#d8ffe6'; g.beginPath(); g.arc(8, -22, 2.6, 0, 7); g.fill(); g.restore(); }
      for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(110,255,170,${Math.random() * 0.3})`; g.fillRect(Math.random() * w, Math.random() * h, 5, 1); } });
    hd('log', (g, w, h) => { const L = st.log || []; L.slice(-9).forEach((s, i) => g.fillText(s.slice(0, 26), 8, 20 + i * 19)); if (t % 1 < 0.5) g.fillRect(8, 26 + Math.min(9, L.length) * 19 - 16, 9, 13); });
    hd('crew', (g, w, h) => { const K = ['case', 'joe', 'kreek', 'speed', 'algo'], dd = st.dead || {}, N = ['BAKER', 'BARTOLOZZI', 'WALDRON', 'WATKINS JR.', 'O ALGO'], i = Math.floor(t / 3) % 5, im = this.img?.[K[i]]; if (im?.complete) { g.globalAlpha = 0.9; g.drawImage(im, 8, 26, 116, 145); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#4fe08a'; g.fillRect(8, 26, 116, 145); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = G; } g.fillText('CREW — JUPITER 2011', 8, 18); g.fillText(N[i], 132, 50); g.fillText('ECG:', 132, 84); g.beginPath(); for (let x = 0; x < 110; x += 2) { const q = ((x / 110) * 2 + t) % 1; g.lineTo(134 + x, 118 + (!(dd[K[i]] && i < 4) && q > 0.45 && q < 0.56 ? Math.sin(q * 57) * 22 : 0)); } g.stroke(); g.fillText(dd[K[i]] && i < 4 ? 'NO SIGNAL' : i === 4 ? '72 BPM' : i ? 84 + i * 3 + ' BPM' : '00 BPM', 132, 160); });
    hd('file', (g, w, h) => { (st.file || ['EXPEDIENTES', '', 'ACCESO DENEGADO']).forEach((s, i) => g.fillText(s, 8, 22 + i * 19)); });
  }
}
const pick4 = (r) => [[26.6, 27.6], [33.4, 27.6], [26.6, 32.6], [33.4, 32.6]][(r() * 4) | 0];

export function buildGun(tx) { // apunta a -z
  const G = new THREE.Group(), m = new THREE.MeshStandardMaterial({ ...tx.dark, color: 0xd8dade, roughness: 0.7, metalness: 1, envMapIntensity: 0.9 }), w = new THREE.MeshStandardMaterial({ color: 0x3a1d10, roughness: 0.55 });
  G.add(new THREE.Mesh(M([cyl(0.013, 0.17, 0, 0.035, -0.15, 'z', 14), box(0.012, 0.012, 0.17, 0, 0.052, -0.15), cyl(0.008, 0.12, 0, 0.012, -0.13, 'z', 8), box(0.026, 0.075, 0.12, 0, 0.02, 0.0), box(0.006, 0.014, 0.012, 0, 0.064, -0.225), box(0.014, 0.034, 0.02).rotateX(-0.5).translate(0, 0.068, 0.062), new THREE.TorusGeometry(0.024, 0.0035, 6, 16).rotateY(Math.PI / 2).translate(0, -0.03, 0.012), box(0.006, 0.026, 0.006, 0, -0.024, 0.012)], 6), m));
  const cy = new THREE.Mesh(M([cyl(0.026, 0.052, 0, 0, 0, 'z', 18), ...[0, 1, 2, 3, 4, 5].map((i) => cyl(0.0085, 0.056, Math.cos(i * 1.047) * 0.0165, Math.sin(i * 1.047) * 0.0165, 0, 'z', 8))], 6), m); cy.position.set(0, 0.022, -0.012); G.add(cy); const gr = new THREE.Mesh(box(0.03, 0.115, 0.045), w); gr.position.set(0, -0.055, 0.075); gr.rotation.x = 0.38; G.add(gr); G.userData = { cyl: cy }; G.traverse((o) => { o.castShadow = true; }); return G;
}
export function buildScanner(tx) {
  const g = new THREE.Group(), b = new THREE.Mesh(M([box(0.115, 0.17, 0.035), box(0.05, 0.13, 0.04, 0, -0.13, 0), cyl(0.014, 0.05, 0.035, 0.105, 0, 'y'), box(0.02, 0.02, 0.01, -0.035, -0.066, 0.02), box(0.02, 0.02, 0.01, 0, -0.066, 0.02)], 5), new THREE.MeshStandardMaterial({ ...tx.dark, color: 0xb9b48a, roughness: 0.9, metalness: 0.3 })); g.add(b);
  const tex = canvasTex(256, 256, (c) => { c.fillStyle = '#031a0b'; c.fillRect(0, 0, 256, 256); }), s = new THREE.Mesh(new THREE.PlaneGeometry(0.098, 0.098), new THREE.MeshBasicMaterial({ map: tex })); s.position.set(0, 0.02, 0.0185); g.add(s); g.traverse((o) => { o.castShadow = true; }); return { g, tex };
}
export { ROOMS, roomAt, lerp };
