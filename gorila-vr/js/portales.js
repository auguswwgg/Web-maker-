// Dos portales con vista real al otro lado y teletransporte que conserva el impulso.
import * as T from 'three';
import { portales, dist, rayo } from './mundo.js';
const V = T.Vector3, A = 0.8, B = 1.15; // semiejes de la elipse
const VACIA = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); VACIA.needsUpdate = true;
const GIRO = new T.Matrix4().makeRotationY(Math.PI);
const v = new V(), m = new T.Matrix4();

class Portal {
  constructor(escena, color) {
    this.act = false; this.o = new T.Group(); this.o.visible = false; this.o.matrixAutoUpdate = false; escena.add(this.o);
    this.rt = new T.WebGLRenderTarget(512, 512, { samples: 0, type: T.HalfFloatType }); this.rt.texture.colorSpace = T.LinearSRGBColorSpace;
    this.mat = new T.ShaderMaterial({
      uniforms: { tx: { value: this.rt.texture }, pv: { value: new T.Matrix4() }, usa: { value: 0 }, col: { value: new T.Color(color) }, t: { value: 0 }, ab: { value: 0 } },
      vertexShader: 'uniform mat4 pv;varying vec4 s;varying vec2 u;void main(){u=uv*2.-1.;vec4 w=modelMatrix*vec4(position,1.);s=pv*w;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `uniform sampler2D tx;uniform float usa,t,ab;uniform vec3 col;varying vec4 s;varying vec2 u;
        void main(){float r=length(u)/max(ab,.01);float a=atan(u.y,u.x);if(r>1.)discard;
        float o=.5+.5*sin(a*5.+r*9.-t*5.);vec3 c=mix(col*.22,col*.9,o*r*r);
        if(usa>.5&&s.w>0.){c=texture2D(tx,s.xy/s.w*.5+.5).rgb;}
        float b=smoothstep(.84+.03*sin(a*7.+t*6.),.93,r);c=mix(c,mix(col,vec3(1.),.35*o),b);gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }`
    });
    this.malla = new T.Mesh(new T.PlaneGeometry(A * 2, B * 2), this.mat); this.o.add(this.malla);
    this.p = new V(); this.n = new V(); this.u = new V(); this.r = new V(); this.inv = new T.Matrix4();
  }
  altura(p) { return v.copy(p).sub(this.p).dot(this.n); }
  dentro(p, k = 1) { v.copy(p).sub(this.p); return (v.dot(this.r) / A) ** 2 + (v.dot(this.u) / B) ** 2 < k * k; }
  poner(p, n, u, r, forma) {
    this.p.copy(p); this.n.copy(n); this.u.copy(u); this.r.copy(r); this.forma = forma; this.act = true;
    this.o.matrix.makeBasis(r, u, n).setPosition(v.copy(p).addScaledVector(n, 0.025)); this.inv.copy(this.o.matrix).invert();
    this.o.visible = true; this.o.updateMatrixWorld(true); this.mat.uniforms.ab.value = 0.05;
  }
}

export class Portales {
  constructor(escena) {
    this.l = [new Portal(escena, '#2aa7ff'), new Portal(escena, '#ff8a1f')];
    this.l[0].par = this.l[1]; this.l[1].par = this.l[0]; portales.push(...this.l);
    this.cam = new T.PerspectiveCamera(); this.cam.matrixAutoUpdate = false; this.turno = 0;
  }
  // Intenta colocar el portal i donde pega el rayo; si no cabe, lo recorre un poco.
  disparar(i, o, d) {
    const yo = this.l[i], estaba = yo.act; yo.act = false;
    const h = rayo(o, d, 70); if (!h || !h.forma.portal) { yo.act = estaba; return false; }
    const n = h.n, u = new V(0, 1, 0);
    if (Math.abs(n.y) > 0.8) u.copy(d); u.addScaledVector(n, -u.dot(n)).normalize();
    const r = new V().crossVectors(u, n).normalize(), p = new V(), q = new V(), pasos = [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1], ops = [];
    for (const a of pasos) for (const b of pasos) ops.push([a, b]); ops.sort((x, y) => Math.hypot(...x) - Math.hypot(...y));
    const cabe = () => {
      if (yo.par.act && yo.par.forma === h.forma && yo.par.n.dot(n) > 0.9 && p.distanceTo(yo.par.p) < 1.9) return false;
      for (let k = 0; k < 10; k++) {
        const a = k * Math.PI / 5; q.copy(p).addScaledVector(r, Math.cos(a) * A).addScaledVector(u, Math.sin(a) * B).addScaledVector(n, 0.07);
        const e = dist(q); if (e < 0.035 || e > 0.12) return false;
      }
      return true;
    };
    for (const [a, b] of ops) {
      p.copy(h.p).addScaledVector(n, -0.012).addScaledVector(r, a).addScaledVector(u, b);
      if (cabe()) { yo.poner(p, n, u, r, h.forma); return true; }
    }
    yo.act = estaba; return false;
  }
  quitar() { for (const p of this.l) { p.act = false; p.o.visible = false; } }
  // Mueve pos/vel si cruzan. Devuelve la rotación aplicada o null.
  cruzar(pos, vel, r, salidaMin = r + 0.1) {
    for (const p of this.l) {
      if (!p.act || !p.par.act) continue;
      const h = p.altura(pos);
      if (h > r + 0.06 || h < -1 || !p.dentro(pos, 0.92) || vel.dot(p.n) > 0.05) continue;
      const s = p.par; m.copy(s.o.matrix).multiply(GIRO).multiply(p.inv);
      pos.applyMatrix4(m); const k = salidaMin - s.altura(pos); if (k > 0) pos.addScaledVector(s.n, k);
      const q = new T.Quaternion().setFromRotationMatrix(m); vel.applyQuaternion(q);
      const e = vel.dot(s.n); if (e < 2.2) vel.addScaledVector(s.n, 2.2 - e);
      return { q, s };
    }
    return null;
  }
  // Una vista por cuadro, alternando, para no ahogar al celular.
  dibujar(ren, escena, cam, dt, plano, lejos) {
    const dos = this.l[0].act && this.l[1].act;
    for (const p of this.l) { const U = p.mat.uniforms; U.t.value += dt; U.ab.value += (1 - U.ab.value) * Math.min(1, dt * 9); if (!dos) U.usa.value = 0; }
    if (!dos) return;
    this.turno ^= 1;
    for (const p of [this.l[this.turno], this.l[this.turno ^ 1]]) {
      const h = p.altura(cam.position); v.copy(p.p).sub(cam.position); const D = v.length();
      if (h < 0 || D > 45 || v.dot(new V(0, 0, -1).applyQuaternion(cam.quaternion)) < -1.5) continue;
      const s = p.par, c = this.cam;
      c.fov = Math.min(cam.fov + 8, 110); c.aspect = cam.aspect; c.near = 0.05; c.far = 400; c.updateProjectionMatrix();
      cam.updateMatrixWorld();
      c.matrix.copy(s.o.matrix).multiply(GIRO).multiply(p.inv).multiply(cam.matrixWorld); c.matrix.decompose(c.position, c.quaternion, c.scale); c.updateMatrixWorld(true);
      p.mat.uniforms.pv.value.copy(c.projectionMatrix).multiply(cam.matrixWorldInverse);
      plano.setFromNormalAndCoplanarPoint(s.n, v.copy(s.p).addScaledVector(s.n, 0.02));
      const usa = this.l.map(x => x.mat.uniforms.usa.value); this.l.forEach(x => { x.mat.uniforms.usa.value = 0; x.mat.uniforms.tx.value = VACIA; }); s.o.visible = false;
      ren.setRenderTarget(p.rt); ren.clear(); ren.render(escena, c); ren.setRenderTarget(null);
      s.o.visible = true; this.l.forEach((x, i) => { x.mat.uniforms.usa.value = usa[i]; x.mat.uniforms.tx.value = x.rt.texture; });
      p.mat.uniforms.usa.value = 1; plano.normal.set(0, 1, 0); plano.constant = lejos;
      return;
    }
  }
}
