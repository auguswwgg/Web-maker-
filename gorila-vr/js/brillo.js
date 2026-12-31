// Aspecto: materiales con textura calculada, luz de contorno, y el paso final (resplandor, tono y viñeta).
import * as T from 'three';
export const RELOJ = { value: 0 };
export const RUIDO = `
float az(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ru(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(az(i),az(i+vec3(1,0,0)),f.x),mix(az(i+vec3(0,1,0)),az(i+vec3(1,1,0)),f.x),f.y),mix(mix(az(i+vec3(0,0,1)),az(i+vec3(1,0,1)),f.x),mix(az(i+vec3(0,1,1)),az(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ru(p)*.55+ru(p*2.3+7.)*.3+ru(p*5.1+3.)*.15;}`;
// Un color de pantalla dentro de un shader propio se escribe en luz lineal; al final esto lo devuelve a pantalla.
export const SALIDA = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export const LIN = 'vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}';
export const CONTORNO = { value: new T.Color('#ffdcae') };

// Añade grano, y borde iluminado a un material de three. `color` y `vertice` meten código propio.
export function rico(m, { grano = 0.22, escala = 5, borde = 0.35, color = '', vertice = '', cabeza = '', unaCara = false, clave = '' } = {}) {
  m.onBeforeCompile = s => {
    s.uniforms.reloj = RELOJ; s.uniforms.contorno = CONTORNO;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;uniform float reloj;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvO=position;${vertice}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO;uniform float reloj;uniform vec3 contorno;${RUIDO}${cabeza}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${grano ? `{float g=fb(vO*${escala.toFixed(2)});diffuseColor.rgb*=1.+(g-.5)*${(grano * 2).toFixed(2)};}` : ''}${color}`)
      .replace('#include <opaque_fragment>', `{float r=1.-abs(dot(normalize(normal),normalize(vViewPosition)));outgoingLight+=contorno*diffuseColor.rgb*pow(r,3.)*${borde.toFixed(2)};}\n#include <opaque_fragment>`);
    if (unaCara) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
  };
  m.customProgramCacheKey = () => `r${grano}|${escala}|${borde}|${unaCara}|${clave}`; return m;
}

// ---------- Paso final ----------
const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Final {
  constructor(ren) {
    this.ren = ren; this.cam = new T.Camera(); this.esc = new T.Scene(); this.q = new T.Mesh(tri); this.q.frustumCulled = false; this.esc.add(this.q);
    const op = { type: T.HalfFloatType, depthBuffer: false }; this.rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }); this.b = [0, 1].map(() => new T.WebGLRenderTarget(4, 4, op));
    const mat = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: 'varying vec2 u;' + f, depthTest: false, depthWrite: false });
    this.claro = mat({ t: { value: null }, p: { value: new T.Vector2() } }, 'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 s=min(texture2D(t,u+p*(vec2(float(i-(i/2)*2),float(i/2))*2.-1.)).rgb,vec3(6.));float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(.95,1.6,l);}gl_FragColor=vec4(c*.25,1.);}');
    this.borroso = mat({ t: { value: null }, p: { value: new T.Vector2() } }, 'uniform sampler2D t;uniform vec2 p;void main(){gl_FragColor=vec4(texture2D(t,u).rgb*.227+(texture2D(t,u+p*1.385).rgb+texture2D(t,u-p*1.385).rgb)*.316+(texture2D(t,u+p*3.231).rgb+texture2D(t,u-p*3.231).rgb)*.0703,1.);}');
    this.junta = mat({ t: { value: null }, b: { value: null }, vr: { value: 0 } }, `uniform sampler2D t,b;uniform float vr;void main(){vec3 c=texture2D(t,u).rgb+texture2D(b,u).rgb*.55;float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.1);vec2 q=vr>.5?vec2(fract(u.x*2.),u.y)-.5:u-.5;c*=1.-dot(q,q)*.42;gl_FragColor=vec4(max(c,0.),1.);${SALIDA}}`);
  }
  medida(w, h) { w = Math.max(4, w | 0); h = Math.max(4, h | 0); if (this.rt.width === w && this.rt.height === h) return; this.rt.setSize(w, h); for (const b of this.b) b.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2)); }
  pasa(m, sal) { this.q.material = m; this.ren.setRenderTarget(sal); this.ren.render(this.esc, this.cam); }
  // pinta(vista) dibuja la escena; vistas = 1 (normal) o 2 (visor)
  dibujar(pinta, vistas) {
    const { ren, rt, b } = this, w = rt.width, h = rt.height; rt.scissorTest = vistas > 1;
    for (let i = 0; i < vistas; i++) { rt.viewport.set(i * w / vistas, 0, w / vistas, h); rt.scissor.copy(rt.viewport); ren.setRenderTarget(rt); ren.clear(); pinta(i); }
    rt.scissorTest = false; rt.viewport.set(0, 0, w, h); const c = ren.clippingPlanes; ren.clippingPlanes = [];
    this.claro.uniforms.t.value = rt.texture; this.claro.uniforms.p.value.set(1 / w, 1 / h); this.pasa(this.claro, b[0]); const B = this.borroso.uniforms;
    for (const k of [1, 2.4]) { B.t.value = b[0].texture; B.p.value.set(k / b[0].width, 0); this.pasa(this.borroso, b[1]); B.t.value = b[1].texture; B.p.value.set(0, k / b[0].height); this.pasa(this.borroso, b[0]); }
    const J = this.junta.uniforms; J.t.value = rt.texture; J.b.value = b[0].texture; J.vr.value = vistas - 1; this.pasa(this.junta, null); ren.clippingPlanes = c;
  }
}
