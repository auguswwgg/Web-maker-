// Personajes: carga, esqueleto, cinemática inversa, marcha procedural, gestos y ragdoll.
import * as THREE from 'three';import {sculptGeo} from './looks.js';import {tatAtlas,tatM} from './ropa.js';
const V=THREE.Vector3,Q=THREE.Quaternion,M4=THREE.Matrix4;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const TAU=Math.PI*2;
// ---------- disposición del vector de pose
export const PN=50;
const HIP=0,HIPR=3,SP=6,NK=9,HL=12,HR=15,EL=18,ER=21,WL=24,WR=27,FL=30,FR=31,TL=32,TR=37,KL=42,KR=45;
export const REST=(()=>{const p=new Float32Array(PN);
  const set=(o,a)=>{for(let i=0;i<a.length;i++)p[o+i]=a[i]};
  set(HL,[.12,-.97,.04]);set(HR,[-.12,-.97,.04]);set(EL,[.35,-.1,-1]);set(ER,[-.35,-.1,-1]);
  set(WL,[.25,0,0]);set(WR,[.25,0,0]);p[FL]=p[FR]=.28;set(KL,[.12,.1,1]);set(KR,[-.12,.1,1]);return p})();
/** Crea una pose con nombres cortos. En brazos y piernas x positivo = hacia afuera del cuerpo.
 * hip,hipR,sp,nk; h (ambas manos) o hL/hR; e codo; w muñeca [giro,flexión,desvío]; f dedos; t pie [x,y,z,inclinación,giro]; k rodilla */
export function pose(o,base=REST){const p=new Float32Array(base);const s=(off,a,m)=>{if(a)for(let i=0;i<a.length;i++)p[off+i]=i===0&&m?a[i]*m:a[i]};
  s(HIP,o.hip);s(HIPR,o.hipR);s(SP,o.sp);s(NK,o.nk);
  s(HL,o.hL||o.h,1);s(HR,o.hR||o.h,-1);s(EL,o.eL||o.e,1);s(ER,o.eR||o.e,-1);s(WL,o.wL||o.w);s(WR,o.wR||o.w);
  const f=(off,v)=>{if(v!==undefined)p[off]=v};f(FL,o.fL??o.f);f(FR,o.fR??o.f);
  s(TL,o.tL||o.t,1);s(TR,o.tR||o.t,-1);if(o.tR||o.t){p[TR+4]*=-1}s(KL,o.kL||o.k,1);s(KR,o.kR||o.k,-1);return p}
export function mix(a,b,t,out=new Float32Array(PN)){for(let i=0;i<PN;i++)out[i]=a[i]+(b[i]-a[i])*t;return out}
const UPPER=new Float32Array(PN).fill(0);for(let i=SP;i<TL;i++)UPPER[i]=1;const RIGHT=new Float32Array(PN);for(const o of[HR,ER,WR])for(let i=0;i<3;i++)RIGHT[o+i]=1;RIGHT[FR]=1;
const LEFT=new Float32Array(PN);for(const o of[HL,EL,WL])for(let i=0;i<3;i++)LEFT[o+i]=1;LEFT[FL]=1;
const FULL=new Float32Array(PN).fill(1);export const MASK={UPPER,RIGHT,LEFT,FULL};

// ---------- carga
const cache={};
/** lee un archivo [largo][JSON][datos] y devuelve el JSON con get() para sacar cada arreglo */
export async function readBin(url,onbytes){const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);const buf=await r.arrayBuffer();onbytes&&onbytes(buf.byteLength);const n=new DataView(buf).getUint32(0,true);const js=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));const b0=4+n;const A={f:Float32Array,s:Int16Array,S:Uint16Array,B:Uint8Array};js.get=([o,l,t])=>new A[t](buf,b0+o,l);return js}
/** pertenencia a la cabeza, posición de reposo y gestos */
export function headAttr(g,bones,p,get){const si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array;const headB=new Set(bones.map((b,i)=>/^(head|neck0|eye)/.test(b.n)?i:-1));const ah=new Float32Array(p.nv);
  for(let v=0;v<p.nv;v++){let s=0;for(let j=0;j<4;j++)if(headB.has(si[v*4+j]))s+=sw[v*4+j]/255;ah[v]=s}
  g.setAttribute('aHead',new THREE.BufferAttribute(ah,1));g.setAttribute('aO',g.attributes.position);
  p.mnames=[];if(p.morphs.length){g.morphAttributes.position=[];g.morphAttributes.normal=[];g.morphTargetsRelative=true;
    for(const m of p.morphs){const I=get(m.i),P=get(m.p),D=get(m.d);const dp=new Float32Array(p.nv*3),dn=new Float32Array(p.nv*3);
      for(let k=0;k<I.length;k++)for(let c=0;c<3;c++){dp[I[k]*3+c]=P[k*3+c]/20000;dn[I[k]*3+c]=D[k*3+c]/16000}
      g.morphAttributes.position.push(new THREE.BufferAttribute(dp,3));g.morphAttributes.normal.push(new THREE.BufferAttribute(dn,3));p.mnames.push(m.n)}}}
export async function loadChar(id,onbytes){
  if(cache[id])return cache[id];const js=await readBin(`assets/chars/${id}.bin`,onbytes),get=js.get;js.PP=get(js.P);js.topo=new Map;
  js.geos=js.parts.map(p=>{const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(get(p.pos),3));g.setAttribute('normal',new THREE.BufferAttribute(get(p.nor),3,true));
    g.setAttribute('uv',new THREE.BufferAttribute(get(p.uv),2));const si=get(p.si),sw=get(p.sw);
    g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4,true));g.setIndex(new THREE.BufferAttribute(get(p.idx),1));
    headAttr(g,js.bones,p,get);if(p.vi){const vi=get(p.vi),bd=get(js.beard),sc=get(js.scalp),z=new Float32Array(p.nv*2);for(let v=0;v<p.nv;v++){z[v*2]=bd[vi[v]]/255;z[v*2+1]=sc[vi[v]]/255}g.setAttribute('aFuzz',new THREE.BufferAttribute(z,2))}
    return g});
  return cache[id]=js}
const TL_=new THREE.TextureLoader();const tcache={};
export function ctex(js,name,srgb=true){const f=js.tex[name];if(!f)return null;if(!tcache[f]){const t=tcache[f]=TL_.load('assets/chars/'+f);t.flipY=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8}return tcache[f]}

const NOISE3=`
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
function charMat(kind,m,U,js,tint){
  const P={vertexColors:false};let mat;
  const map=m.map&&ctex(js,m.map);
  if(kind==='skin')mat=new THREE.MeshPhysicalMaterial({map,roughness:.52,specularIntensity:.55,sheen:.25,sheenRoughness:.5,sheenColor:new THREE.Color(.9,.45,.35)});
  else if(kind==='cloth')mat=new THREE.MeshStandardMaterial({map,normalMap:m.normal?ctex(js,m.normal,false):null,roughness:.88,side:THREE.DoubleSide});
  else if(kind==='eye')mat=new THREE.MeshPhysicalMaterial({map,alphaTest:.4,roughness:.12,clearcoat:1,clearcoatRoughness:.04});
  else if(kind==='metal')mat=new THREE.MeshStandardMaterial({color:m.gold?0xd9a441:m.tint??0x8a7a5a,roughness:.3,metalness:m.gold?.95:.6});
  else if(kind==='lens')mat=new THREE.MeshPhysicalMaterial({color:0x0c0f10,transparent:true,opacity:m.lens??.12,roughness:.05,clearcoat:1,depthWrite:false,side:THREE.DoubleSide});
  else if(kind==='teeth')mat=new THREE.MeshStandardMaterial({map,roughness:.3,alphaTest:.4,color:0xd8d0c4});
  else mat=new THREE.MeshStandardMaterial({map,roughness:kind==='hair'?.62:.8,alphaTest:kind==='hair'?.45:.02,transparent:kind!=='hair',depthWrite:kind==='hair',side:THREE.DoubleSide,color:tint||0xffffff});
  if(kind==='cloth'&&m.tint!==undefined)mat.color.set(m.tint);const L={uPush:{value:m.push||0},uC1:{value:new THREE.Color(m.c1||0)},uC2:{value:new THREE.Color(m.c2||0)},uC3:{value:new THREE.Color(m.c3||0)},uBX:{value:new THREE.Vector2(m.bx||9,m.by||9)},uCut:{value:m.cutY??-9}};const beard=kind==='hair'&&m.beard;
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U,L);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      attribute float aHead;attribute vec3 aO;varying float vHead;varying vec3 vOP;uniform float uPush;${kind==='skin'?'attribute vec2 aFuzz;varying vec2 vFz;':''}${kind==='cloth'?'attribute float aEdge;varying float vEd;':''}uniform vec3 uSway;uniform float uT;uniform float uFlut;`)
     .replace('#include <begin_vertex>',`#include <begin_vertex>
      vHead=aHead;vOP=aO;${kind==='skin'?'vFz=aFuzz;':''}${kind==='cloth'?'vEd=aEdge;transformed+=normal*uPush;':''}
      ${kind==='hair'&&!beard?'float sw=smoothstep(.0,.32,uHeadY-position.y);transformed+=uSway*sw*sw;':''}
      ${kind==='cloth'?'transformed+=normal*uFlut*(sin(position.y*38.+uT*11.+position.x*20.)*.5+.5);':''}`).replace('uniform vec3 uSway;','uniform vec3 uSway;uniform float uHeadY;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying float vHead;varying vec3 vOP;uniform float uFP;uniform float uWet;uniform float uDirt;uniform float uSweat;uniform float uTone;uniform vec3 uC1,uC2,uC3,uTint,uTip,uStubC;uniform vec2 uBX,uFz;uniform float uCut;uniform float uHatY,uTipW,uTipY;uniform sampler2D uTatA;uniform mat4 uTatM[8];uniform float uTatI[8];${kind==='skin'?'varying vec2 vFz;':''}${kind==='cloth'?'varying float vEd;':''}${NOISE3}`)
     .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      if(uFP>.5&&vHead>.35)discard;
      ${kind==='cloth'?'if(vOP.y<uCut)discard;':''}      ${kind==='hair'&&!beard?'if(vOP.y>uHatY)discard;':''}${beard?'{float q=vn3(vOP*260.)*.008;if(abs(vOP.x)>uBX.x+q||vOP.y>uBX.y+q)discard;}':''}`)
     .replace('#include <map_fragment>',`#include <map_fragment>
      float dn=vn3(vOP*14.)*.6+vn3(vOP*47.)*.4;float dirtM=smoothstep(1.02-uDirt*.62,1.25-uDirt*.6,dn+smoothstep(.9,.0,vOP.y)*.18);
      ${kind==='skin'?`float pore=vn3(vOP*vec3(900.))*.5+vn3(vOP*vec3(1700.))*.5;diffuseColor.rgb*=.94+.1*pore;diffuseColor.rgb*=uTone*uTint;
        for(int i=0;i<8;i++)if(uTatI[i]>-.5){vec3 q=(uTatM[i]*vec4(vOP,1.)).xyz;if(q.z>0.&&abs(q.x)<.49&&abs(q.y)<.49){float id=uTatI[i];vec2 tu=vec2((mod(id,4.)+q.x+.5)*.25,1.-(floor(id/4.)+.5-q.y)*.5);float ink=1.-textureLod(uTatA,tu,1.).r;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.2,.25,.29),ink*.9*smoothstep(0.,.08,q.z));}}
        {float hs=smoothstep(.35,.62,vn3(vOP*1500.));float fz=max(vFz.x*uFz.x,vFz.y*uFz.y);diffuseColor.rgb=mix(diffuseColor.rgb,uStubC,clamp(fz*(.3+.6*hs),0.,.85));}
        
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.105,.065),dirtM*.6);`:''}
      ${kind==='cloth'&&m.pat==='leo'?`{vec3 P3=vOP*vec3(1.,1.15,1.)*62.;vec3 ip=floor(P3),fp=fract(P3);float d1=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){vec3 o=vec3(a,b,c);vec3 h=vec3(h31(ip+o),h31(ip+o+7.3),h31(ip+o+19.1));d1=min(d1,length(o+h-fp));}float n=vn3(vOP*190.);float ring=smoothstep(.2,.27,d1+n*.1)*(1.-smoothstep(.44,.52,d1+n*.14));ring*=step(.3,vn3(vOP*120.+3.));vec3 k=mix(uC1,uC1*.72,1.-smoothstep(.2,.3,d1));k=mix(k,uC2,ring);k=mix(uC3,k,smoothstep(.055,.075,vEd));diffuseColor.rgb=k*(.55+.45*diffuseColor.r);}`:''}
      ${kind==='cloth'&&m.pat==='flor'?`{vec3 P3=vOP*26.;vec3 ip=floor(P3),fp=fract(P3)-.5;vec2 h=vec2(h31(ip),h31(ip+5.));vec2 q=(abs(fp.x)>.0?fp.xy:fp.zy)-(h-.5)*.3;float a=atan(q.y,q.x),r=length(q);float fl=1.-smoothstep(.26,.3,r/(.72+.3*cos(a*5.+h.x*6.)));float lf=1.-smoothstep(.0,.05,abs(vn3(vOP*34.)-.5)-.03);vec3 k=mix(uC1,uC3,lf*.8);k=mix(k,uC2,fl);k=mix(k,uC1,(1.-smoothstep(.05,.08,r))*fl);diffuseColor.rgb=k*(.55+.45*diffuseColor.r);}`:''}
      ${kind==='cloth'?`float weave=vn3(vOP*vec3(1300.,1300.,1300.));diffuseColor.rgb*=.88+.2*weave;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.115,.07),dirtM*.75);diffuseColor.rgb*=1.-uWet*.42;`:''}
      ${kind==='hair'?'diffuseColor.rgb*=1.-uWet*.45;':''}${kind==='hair'&&!beard?'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb/max(diffuse,vec3(.02))*uTip*1.35,uTipW*smoothstep(uTipY,uTipY-.15,vOP.y+(vn3(vOP*vec3(90.,4.,90.))-.5)*.07));':''}`)
     .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      ${kind==='skin'?`roughnessFactor=mix(roughnessFactor+.1*(pore-.5),.2,clamp(uWet*.85+uSweat*.6*smoothstep(.45,.7,vn3(vOP*160.)),0.,1.));roughnessFactor=mix(roughnessFactor,.9,dirtM*.7);`:''}
      ${kind==='cloth'||kind==='hair'?'roughnessFactor=mix(roughnessFactor,.35,uWet*.7);':''}`)
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      ${kind==='skin'?`{vec3 g=vec3(dFdx(pore),dFdy(pore),0.);float k=clamp(1.-length(fwidth(vOP))*260.,0.,1.);normal=normalize(normal-g*.35*k);}`:''}`)
     .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      ${kind==='skin'?`// dispersión subsuperficial aproximada
        #if NUM_DIR_LIGHTS>0
        {float nl=dot(normal,directionalLights[0].direction);float w=smoothstep(-.35,.15,nl)*(1.-smoothstep(.1,.6,nl));reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(.32,.075,.04)*w*.32;}
        #endif`:''}`)};
  const ck='ch_'+kind+(m.pat||'')+(beard?'b':'');mat.customProgramCacheKey=()=>ck;mat.userData.ck=ck;return mat}

const _v=[...Array(14)].map(()=>new V),_q=[...Array(10)].map(()=>new Q),_m=new M4,_m2=new M4;
const X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1);
function basisQ(d0,h0,d1,h1,out){ // rotación que lleva (d0,h0) a (d1,h1)
  const a=_v[0].copy(d0).normalize(),b=_v[1].copy(h0).addScaledVector(a,-h0.dot(a)).normalize(),c=_v[2].crossVectors(a,b);
  const a1=_v[3].copy(d1).normalize(),b1=_v[4].copy(h1).addScaledVector(a1,-h1.dot(a1));if(b1.lengthSq()<1e-8)b1.set(a1.y,a1.z,-a1.x).cross(a1);b1.normalize();const c1=_v[5].crossVectors(a1,b1);
  _m.makeBasis(a,b,c).transpose();_m2.makeBasis(a1,b1,c1).multiply(_m);return out.setFromRotationMatrix(_m2)}
const eul=new THREE.Euler();
const eQ=(x,y,z,out)=>out.setFromEuler(eul.set(x,y,z,'YXZ'));

export class Human{
  constructor(js,opt={}){this.js=js;this.id=js.id;this.group=new THREE.Group();this.U={uSway:{value:new V},uHeadY:{value:0},uT:{value:0},uFlut:{value:.001},uFP:{value:0},uWet:{value:0},uDirt:{value:.25},uSweat:{value:0},uTone:{value:opt.tone||1},uTint:{value:new THREE.Color(1,1,1)},uTip:{value:new THREE.Color},uTipW:{value:0},uTipY:{value:0},uStubC:{value:new THREE.Color},uFz:{value:new THREE.Vector2},uHatY:{value:9},uTatA:{value:tatAtlas()},uTatM:{value:tatM(js)},uTatI:{value:new Array(8).fill(-1)}};
    this.bones=js.bones.map(b=>{const o=new THREE.Bone;o.name=b.n;return o});this.I={};js.bones.forEach((b,i)=>this.I[b.n]=i);
    this.H=js.bones.map(b=>new V(...b.h));this.T=js.bones.map(b=>new V(...b.t));
    js.bones.forEach((b,i)=>{const o=this.bones[i];if(b.p>=0){this.bones[b.p].add(o);o.position.copy(this.H[i]).sub(this.H[b.p])}else{this.group.add(o);o.position.copy(this.H[i])}});
    this.group.updateMatrixWorld(true);this.skeleton=new THREE.Skeleton(this.bones);
    this.dress(js,opt);
    // medidas
    const I=this.I,h=n=>this.H[I[n]];this.dim={};
    for(const s of'LR'){const d=this.dim[s]={};d.sg=s==='L'?1:-1;d.sh=h('upperarm01.'+s).clone();d.el=h('lowerarm01.'+s).clone();d.wr=h('wrist.'+s).clone();
      d.a=d.sh.distanceTo(d.el);d.b=d.el.distanceTo(d.wr);d.arm=d.a+d.b;d.ud=d.el.clone().sub(d.sh).normalize();d.ld=d.wr.clone().sub(d.el).normalize();
      const pole0=new V(0,0,-1);d.uh=new V().crossVectors(d.ud,pole0).normalize();d.lh=new V().crossVectors(d.ld,pole0).normalize();
      const mid=h('finger3-1.'+s),idx=h('finger2-1.'+s),pin=h('finger5-1.'+s);d.hd=mid.clone().sub(d.wr).normalize();const ac=idx.clone().sub(pin).normalize();d.palm=new V().crossVectors(d.hd,ac).normalize().multiplyScalar(s==='L'?1:-1);
      d.palmOff=mid.clone().sub(d.wr).length()*.75;
      // giro base: palma hacia el cuerpo con el brazo colgando
      const want=d.lh.clone().multiplyScalar(-d.sg),pn=d.palm.clone().addScaledVector(d.ld,-d.palm.dot(d.ld)).normalize();
      d.tw0=Math.atan2(new V().crossVectors(pn,want).dot(d.ld),clamp(pn.dot(want),-1,1));
      d.hp=h('upperleg01.'+s).clone();d.kn=h('lowerleg01.'+s).clone();d.an=h('foot.'+s).clone();d.to=h('toe2-1.'+s).clone();d.la=d.hp.distanceTo(d.kn);d.lb=d.kn.distanceTo(d.an);d.leg=d.la+d.lb;
      d.tud=d.kn.clone().sub(d.hp).normalize();d.tld=d.an.clone().sub(d.kn).normalize();d.fl=d.to.clone().sub(d.an);d.footLen=Math.hypot(d.fl.x,d.fl.z);d.an.x=d.hp.x*.92;d.tw=0}
    this.U.uHeadY.value=h('head').y+.12;this.hipY=h('root').y;this.CQ=this.bones.map(()=>new Q);this.CP=this.H.map(v=>v.clone());
    this.P=new Float32Array(REST);this.base=new Float32Array(REST);this.layers=[];this.ik={L:{w:0,pos:new V,palm:null,fin:null},R:{w:0,pos:new V,palm:null,fin:null}};
    this.phase=Math.random();this.t=Math.random()*100;this.look=null;this.lookW=0;this.lkY=0;this.lkP=0;this.expr={};this.exprT={};this.exprHold={};this.blink=2;this.talk=0;this.mode='stand';this.speed=0;this.mv=new THREE.Vector2(0,1);this.crouch=0;this.load=0;this.limp=0;this.cold=0;this.fatigue=0;
    this.breath=0;this.groundFn=null;this.footY={L:0,R:0};this.pelvisDrop=0;this.footPrev={L:1,R:1};this.onStep=null;this.sway=new V;this.swayV=new V;this.lastHead=new V;this.turn=0;this.air=0;this.swim=0;this.climb=0;this.aimPitch=0}
  /** viste el esqueleto: piel, ojos, pelo, ropa y forma del cuerpo. Se puede repetir en cualquier momento */
  dress(js,opt={}){for(const m of this.meshes||[]){for(const o of[m,m.userData.soft])if(o){o.removeFromParent();o.material.dispose()}m.userData.own?.dispose()}this.js=js;this.meshes=[];
    const U=this.U;if(opt.tint)U.uTint.value.set(opt.tint);else U.uTint.value.setRGB(1,1,1);U.uTipW.value=opt.tip?1:0;if(opt.tip)U.uTip.value.set(opt.tip);U.uTipY.value=js.bones.find(b=>b.n==='eye.L').h[1]-.0;U.uStubC.value.set(opt.beardColor??0x2a1d15).multiplyScalar(.55);U.uFz.value.set(opt.fuzz||0,opt.scalp||0);U.uHatY.value=js.hatY??9;U.uTatM.value=tatM(js);U.uTatI.value=opt.tats||new Array(8).fill(-1);
    js.parts.forEach((p,i)=>{const kind=p.mat.k;const md={...p.mat};if(kind==='skin'&&opt.skin)md.map=opt.skin;if(kind==='eye'&&opt.eye)md.map=opt.eye;
      const mat=charMat(kind,md,this.U,js,kind==='hair'?(md.beard?opt.beardColor:opt.hairColor):kind==='brow'?opt.browColor:null);
      const m=new THREE.SkinnedMesh(js.geos[i],mat);m.name=p.name;m.bind(this.skeleton,new M4);m.frustumCulled=false;m.castShadow=kind!=='eye'&&kind!=='lash'&&kind!=='brow'&&kind!=='teeth';m.receiveShadow=true;m.userData.i=i;
      this.group.add(m);this.meshes.push(m);
      if(kind==='hair'){m.userData.hair=1;const m2=mat.clone();m2.onBeforeCompile=mat.onBeforeCompile;m2.customProgramCacheKey=()=>mat.userData.ck+'2';m2.alphaTest=.02;m2.transparent=true;m2.depthWrite=false;const f=new THREE.SkinnedMesh(js.geos[i],m2);f.bind(this.skeleton,new M4);f.frustumCulled=false;f.receiveShadow=true;f.renderOrder=2;m.userData.soft=f;this.group.add(f)}});
    this.meshes=this.meshes.filter(Boolean);this.shape(opt.shape)}
  /** aplica los deslizadores del cuerpo a piel, ropa y pelo largo */
  shape(sh){const on=sh&&Object.values(sh).some(v=>v);for(const m of this.meshes){const i=m.userData.i,k=this.js.parts[i].mat.k;if(!['skin','cloth','hair','metal'].includes(k))continue;const u=m.userData;if(on){u.own=sculptGeo(this.js,i,sh,u.own);m.geometry=u.own}else m.geometry=this.js.geos[i];if(u.soft)u.soft.geometry=m.geometry}}
  dispose(){this.meshes.forEach(m=>m.material.dispose())}
  get pos(){return this.group.position}
  // capa de acción sobre la locomoción
  play(getPose,{mask=FULL,fade=.25,id='act'}={}){this.stop(id,fade);const l={get:typeof getPose==='function'?getPose:()=>getPose,mask,w:0,to:1,fade,t:0,id};this.layers.push(l);return l}
  stop(id='act',fade=.3){for(const l of this.layers)if(!id||l.id===id){l.to=0;l.fade=fade}}
  has(id='act'){return this.layers.some(l=>l.id===id&&l.to)}
  setExpr(o,hold=1e9){this.exprT={...o};this.exprEnd=this.t+hold}
  // ---------- locomoción
  loco(dt){const P=this.base;P.set(REST);const sp=this.speed,D=this.dim,t=this.t;const fr=smooth(0,.35,sp);
    if(this.swim>.5){this.swimPose(P,dt);return}
    if(this.climb>.5){this.climbPose(P,dt);return}
    const run=smooth(2.2,3.6,sp);const T=lerp(lerp(1.5,1.02,smooth(.2,1.5,sp)),lerp(.8,.62,smooth(3,6.5,sp)),run);const st=lerp(.62,.36,run);
    this.phase=(this.phase+dt/T*(sp>.05?1:0))%1;if(sp<=.05){const n=Math.round(this.phase*2)/2;this.phase+=(n-this.phase)*Math.min(1,dt*4)}
    const step=sp*T*st,mx=this.mv.x,mz=this.mv.y;const lift=lerp(.07,.2,run)*fr;const cr=this.crouch;
    const br=Math.sin(this.breath);const heavy=clamp(this.load/35,0,1);
    for(const s of'LR'){const sg=D[s].sg,o=s==='L'?TL:TR;let ph=(this.phase+(s==='L'?0:.5))%1;let x=0,y=0,pit=0;
      const lim=s==='L'?this.limp:0;
      if(ph<st){const k=ph/st;x=lerp(.5,-.5,k);pit=k<.16?lerp(-.32,0,k/.16)*(1-run*.8):k>.62?lerp(0,lerp(.62,.75,run),(k-.62)/.38):0}
      else{const k=(ph-st)/(1-st);const e=k*k*(3-2*k);x=lerp(-.5,.5,e);y=Math.sin(Math.PI*Math.pow(k,.75))*lift*(1-lim*.6)+run*Math.sin(Math.PI*clamp(k*1.3,0,1))*.12;pit=k<.4?lerp(lerp(.62,.75,run),.25,k/.4):lerp(.25,-.32*(1-run*.6),(k-.4)/.6)}
      pit*=fr;const back=mz<-.3?-1:1;P[o]=x*step*mx+sg*(.015+.05*cr+(1-fr)*.03);P[o+2]=x*step*mz+(sg>0?.03:-.03)*(1-fr)+cr*(sg>0?.12:-.16);P[o+3]=pit*back;
      P[o+1]=y+Math.max(0,Math.sin(Math.max(0,pit*back)))*D[s].footLen*.85;P[o+4]=sg*.12*(1-fr*.6);
      const tc=ph<.1&&this.footPrev[s]>.7;this.footPrev[s]=ph;if(tc&&sp>.3&&this.onStep)this.onStep(s,sp)}
    const a=this.phase*TAU;const bob=Math.cos(a*2);
    P[HIP]=Math.sin(a)*-.025*fr*(1-run*.5)*1+Math.sin(t*.45)*.012*(1-fr);P[HIP+1]=-.012-lerp(.018,.045,run)*fr*(1-(run>.5?-bob:bob)*-.5)-cr*.36-run*.03-heavy*.03;P[HIP+2]=cr*-.06;
    P[HIPR]=lerp(.02,.14,run)*fr*mz+cr*.42+heavy*.12;P[HIPR+1]=Math.cos(a)*-.12*fr*(1+run*.4);P[HIPR+2]=Math.sin(a)*-.045*fr+this.turn*-.05*run+Math.sin(t*.45)*-.02*(1-fr);
    P[SP]=.02+run*.1*fr*mz+cr*.2+heavy*.16+this.fatigue*.12+br*-.012;P[SP+1]=Math.cos(a)*.2*fr;P[SP+2]=Math.sin(a)*.05*fr+Math.sin(t*.45)*.025*(1-fr);
    P[NK]=-.02-run*.12-cr*.35-heavy*.12+this.fatigue*.1;P[NK+1]=Math.cos(a)*-.08*fr;
    const run2=run;for(const s of'LR'){const sg=D[s].sg,h=s==='L'?HL:HR,e=s==='L'?EL:ER,w=s==='L'?WL:WR;const sw=Math.cos(a)*sg*-1*-1; // brazo opuesto a la pierna
      const f=-sw*fr*(mz<0?-.6:1);const wa=lerp(.3,.55,run);
      const wx=sg*(.13+.015*br),wy=-.955+Math.abs(f)*.05,wz=.05+f*wa*.62;
      const rx=sg*(.1-.16*Math.max(0,f)),ry=-.46+f*.16,rz=.32+f*.42;
      P[h]=lerp(wx,rx,run2);P[h+1]=lerp(wy,ry,run2)+cr*.06;P[h+2]=lerp(wz,rz,run2)+cr*.18;P[e]=sg*lerp(.35,.5,run);P[e+1]=-.1;P[e+2]=-1;P[w]=lerp(.3,.05,run);P[w+1]=.05;P[s==='L'?FL:FR]=lerp(.3,.72,run)}
    if(this.cold>.3){const j=Math.sin(t*41)*.008*this.cold;P[HL]=.28*-1+j;P[HL+1]=-.42;P[HL+2]=.4;P[HR]=.28+j;P[HR+1]=-.36;P[HR+2]=.44;P[SP]+=.14;P[NK]+=.1;P[HIP]+=j*.4}
    if(this.air>0){const k=smooth(0,.25,this.air);const A=pose({hip:[0,-.05,0],sp:[.1,0,0],h:[.45,-.6,.25],tL:[.03,.16,.1,.4],tR:[.03,.06,-.18,.6],f:.2});for(let i=0;i<PN;i++)P[i]=lerp(P[i],A[i],k)}
    if(this.limp>0){P[HIPR+2]+=this.limp*.06*(1+Math.sin(a));P[HIP+1]-=this.limp*.03*(1+Math.sin(a))}
  }
  swimPose(P,dt){const s=this.speed,k=smooth(.2,1,s);this.phase=(this.phase+dt*(s>.2?.62:.45))%1;const a=this.phase*TAU;const pl=Math.max(0,Math.sin(a)),gl=Math.max(0,-Math.sin(a));
    const q=pose({hipR:[lerp(.15,1.35+(this.swimPitch||0),k),0,0],hip:[0,lerp(-.0,.28,k),0],sp:[-.12*k,0,0],nk:[-.75*k,0,0],
      h:[lerp(.55+.2*Math.sin(a),.12+.6*pl,k),lerp(-.25+.1*Math.cos(a),lerp(.92,.05,pl),k),lerp(.45,.12+.3*pl,k)],e:[1,.1,-.4],w:[lerp(1.4,1.2,k),0,0],f:.12,
      t:[lerp(.12,.1+.2*gl,k),lerp(.12+.1*Math.sin(a*2),0,k),0,lerp(.7,1.2,k),0]});
    P.set(q);if(k>.01){for(const s2 of'LR'){const o=s2==='L'?TL:TR,sg=this.dim[s2].sg;P[o+1]=lerp(P[o+1],this.hipY-.05-.18*gl+Math.sin(a*2+sg)*.04,k);P[o+2]=lerp(sg*.12*Math.sin(a*2),-.86+.45*gl,k)}}}
  climbPose(P,dt){const s=this.speed;this.phase=(this.phase+dt*s*.8)%1;const a=this.phase*TAU,c=Math.sin(a);
    P.set(pose({hipR:[.12,0,c*.06],hip:[c*.03,-.05,-.1],nk:[-.4,0,0],hL:[.05,.55+c*.28,.5],hR:[.05,.55-c*.28,.5],e:[.8,-.6,-.2],w:[1.4,-.3,0],f:.75,tL:[.05,.42-c*.2,.2,.1,.5],tR:[.05,.42+c*.2,.2,.1,.5],k:[.9,.3,1]}))}
  update(dt){dt=Math.min(dt,.05);this.t+=dt;this.breath+=dt*(1.5+this.fatigue*4+(this.speed>3?3:0));this.U.uT.value=this.t;
    if(this.rag){this.ragStep(dt);this.faces(dt);return}
    this.loco(dt);const P=this.P;P.set(this.base);
    for(const l of this.layers){l.t+=dt;l.w=l.to>l.w?Math.min(l.to,l.w+dt/Math.max(l.fade,.01)):Math.max(l.to,l.w-dt/Math.max(l.fade,.01));const q=l.get(l.t,this);if(!q)continue;const w=l.w*l.w*(3-2*l.w);for(let i=0;i<PN;i++)P[i]+=(q[i]-P[i])*w*l.mask[i];if(l.mask===FULL)l.full=1}
    this.layers=this.layers.filter(l=>l.w>0||l.to>0);
    const full=this.layers.reduce((m,l)=>l.mask===FULL?Math.max(m,l.w):m,0);
    const br=Math.sin(this.breath);P[SP]-=br*.012*(1+this.fatigue);P[HL+1]+=br*.004;P[HR+1]+=br*.004;
    this.solve(P,dt,full);this.hair(dt);this.faces(dt)}
  solve(P,dt,full=0){const {CQ,CP,H,I,dim}=this;const g=this.group;const yaw=g.rotation.y,cy=Math.cos(yaw),sy=Math.sin(yaw);
    // adaptación de pies al terreno
    const fo={L:0,R:0};let drop=0;
    if(this.groundFn&&!this.air&&this.swim<.5&&this.climb<.5&&!this.noFoot){for(const s of'LR'){const o=s==='L'?TL:TR,d=dim[s];const x=d.an.x+P[o],z=d.an.z+P[o+2];const wx=g.position.x+x*cy+z*sy,wz=g.position.z-x*sy+z*cy;fo[s]=clamp(this.groundFn(wx,wz)-g.position.y,-.45,.45)}drop=Math.min(0,fo.L,fo.R)}
    const k=Math.min(1,dt*14);this.footY.L+=(fo.L-this.footY.L)*k;this.footY.R+=(fo.R-this.footY.R)*k;this.pelvisDrop+=(drop-this.pelvisDrop)*Math.min(1,dt*9);
    // pelvis y columna
    const r=I.root;const hq=eQ(P[HIPR],P[HIPR+1],P[HIPR+2],_q[0]);CQ[r].copy(hq);CP[r].copy(H[r]);CP[r].x+=P[HIP];CP[r].y+=P[HIP+1]+this.pelvisDrop;CP[r].z+=P[HIP+2];
    let sx=P[SP],syy=P[SP+1],sz=P[SP+2];const sq=eQ(sx/5,syy/5,sz/5,_q[1]);let prev=r;
    for(const n of['spine05','spine04','spine03','spine02','spine01']){const i=I[n];this.child(prev,i);CQ[i].copy(CQ[prev]).multiply(sq);prev=i}
    const chest=prev,cq=CQ[chest];
    // mirada
    let ly=0,lp=0;const nb=I.neck01;this.child(chest,nb);
    if(this.look&&this.lookW>0){const hp=_v[6].copy(CP[nb]);hp.y+=.18;const wx=this.look.x-g.position.x,wz=this.look.z-g.position.z;const lx=wx*cy-wz*sy,lz=wx*sy+wz*cy,lyy=this.look.y-g.position.y;const dir=_v[7].set(lx,lyy,lz).sub(hp).normalize().applyQuaternion(_q[2].copy(cq).invert());
      ly=clamp(Math.atan2(dir.x,dir.z),-1.25,1.25);lp=clamp(-Math.asin(clamp(dir.y,-1,1)),-.8,.7);if(dir.z<-.55){ly*=.4}ly*=this.lookW;lp*=this.lookW}
    const kl=Math.min(1,dt*5);this.lkY+=(ly-this.lkY)*kl;this.lkP+=(lp-this.lkP)*kl;const lw=this.look?this.lookW:0;
    const nx=lerp(P[NK],P[NK]*.25,lw)+this.lkP*.8+this.aimPitch,ny=lerp(P[NK+1],0,lw)+this.lkY*.8,nz=P[NK+2];
    const n1=eQ(nx*.25,ny*.25,nz*.3,_q[3]);CQ[nb].copy(cq).multiply(n1);const n2=I.neck02;this.child(nb,n2);CQ[n2].copy(CQ[nb]).multiply(eQ(nx*.25,ny*.3,nz*.3,_q[3]));const hd=I.head;this.child(n2,hd);CQ[hd].copy(CQ[n2]).multiply(eQ(nx*.5,ny*.45,nz*.4,_q[3]));
    for(const e of['eye.L','eye.R']){const i=I[e];this.child(hd,i);const j=Math.sin(this.t*.7+Math.sin(this.t*.31)*3)*.03;CQ[i].copy(CQ[hd]).multiply(eQ(clamp(this.lkP*.3+(this.eyeP||0),-.3,.3),clamp(this.lkY*.35+j,-.45,.45),0,_q[3]))}
    // brazos
    for(const s of'LR'){const d=dim[s],hh=s==='L'?HL:HR,ee=s==='L'?EL:ER,ww=s==='L'?WL:WR,ik=this.ik[s];
      const c=I['clavicle.'+s],sb=I['shoulder01.'+s],ua=I['upperarm01.'+s],ub=I['upperarm02.'+s],la=I['lowerarm01.'+s],lb=I['lowerarm02.'+s],wr=I['wrist.'+s];
      this.child(chest,c);const up=clamp(P[hh+1]+.25,0,1)*.32-.1*smooth(-.5,-.9,P[hh+1]),fw=clamp(P[hh+2]-.5,0,.5)*.3;CQ[c].copy(cq).multiply(eQ(0,-d.sg*fw,d.sg*up,_q[4]));this.child(c,sb);CQ[sb].copy(CQ[c]);this.child(sb,ua);
      const S=CP[ua];const tgt=_v[8].set(P[hh],P[hh+1],P[hh+2]).multiplyScalar(d.arm).applyQuaternion(cq).add(S);const pole=_v[9].set(P[ee],P[ee+1],P[ee+2]).applyQuaternion(cq);
      if(ik.w>0){const wx=ik.pos.x-g.position.x,wz=ik.pos.z-g.position.z;const T=_v[10].set(wx*cy-wz*sy,ik.pos.y-g.position.y,wx*sy+wz*cy);tgt.lerp(T,ik.w);if(ik.pole)pole.lerp(_v[11].copy(ik.pole),ik.w)}
      const d1=_v[10].copy(tgt).sub(S);let L=d1.length();if(L<1e-4){d1.set(0,-1,0);L=1e-4}const mx=d.arm*.998;const Lc=clamp(L,Math.abs(d.a-d.b)+.02,mx);d1.multiplyScalar(1/L);
      const ca=clamp((d.a*d.a+Lc*Lc-d.b*d.b)/(2*d.a*Lc),-1,1),sa=Math.sqrt(1-ca*ca);const pp=_v[11].copy(pole).addScaledVector(d1,-pole.dot(d1));if(pp.lengthSq()<1e-6)pp.set(0,0,-1);pp.normalize();
      const E=_v[12].copy(S).addScaledVector(d1,ca*d.a).addScaledVector(pp,sa*d.a);const W=_v[13].copy(S).addScaledVector(d1,Lc);
      const hinge=_v[7].crossVectors(d1,pp);const ud=_v[6].copy(E).sub(S);
      basisQ(d.ud,d.uh,ud,hinge,CQ[ua]);this.child(ua,ub);CQ[ub].copy(CQ[ua]);CP[la].copy(E);
      const ld=ud.copy(W).sub(E).normalize();basisQ(d.ld,d.lh,ld,hinge,_q[5]);
      let tw=P[ww],fx=P[ww+1],dv=P[ww+2];const tot=d.tw0-d.sg*tw*-1*-1*1;
      // giro de antebrazo repartido
      const ax=_v[7].copy(d.ld);CQ[la].copy(_q[5]).multiply(_q[6].setFromAxisAngle(ax,tot*.3));this.child(la,lb);CQ[lb].copy(_q[5]).multiply(_q[6].setFromAxisAngle(ax,tot*.75));CP[wr].copy(W);
      const hq=CQ[wr].copy(_q[5]).multiply(_q[6].setFromAxisAngle(ax,tot));
      // alinear dedos con antebrazo + flexión
      _q[7].setFromUnitVectors(d.hd,d.ld);_q[7].slerp(_q[8].identity(),.35);hq.multiply(_q[7]);
      const fa=_v[7].crossVectors(d.hd,d.palm).normalize();hq.multiply(_q[6].setFromAxisAngle(fa,fx));if(dv)hq.multiply(_q[6].setFromAxisAngle(d.palm,dv*d.sg));
      if(ik.w>0&&ik.palm){const pw=_v[6].copy(ik.palm),fw2=_v[7].copy(ik.fin||Y);const rot=v=>{const x=v.x*cy-v.z*sy,z=v.x*sy+v.z*cy;v.x=x;v.z=z;return v};rot(pw);rot(fw2);basisQ(d.palm,d.hd,pw,fw2,_q[8]);hq.slerp(_q[8],ik.w*(ik.rw??1))}
      // dedos
      const cu=lerp(P[s==='L'?FL:FR],ik.curl??0,ik.curl!==undefined?ik.w:0);
      for(let f=1;f<6;f++)for(let j=1,pr=wr;j<4;j++){const i=I[`finger${f}-${j}.${s}`];this.child(pr,i);let a;const axis=_v[7];
        if(f===1){axis.copy(d.hd).multiplyScalar(d.sg*.6).addScaledVector(d.palm,d.sg*-.5).normalize();a=cu*(j===1?.35:.55)*1}else{axis.crossVectors(d.hd,d.palm).normalize();a=cu*(j===1?1.25:j===2?1.5:.9)*(1+(f-3)*.06)+.06}
        CQ[i].copy(CQ[pr]).multiply(_q[6].setFromAxisAngle(axis,a));pr=i}}
    // piernas
    for(const s of'LR'){const d=dim[s],o=s==='L'?TL:TR,kk=s==='L'?KL:KR;const u1=I['upperleg01.'+s],u2=I['upperleg02.'+s],l1=I['lowerleg01.'+s],l2=I['lowerleg02.'+s],ft=I['foot.'+s],to=I['toe2-1.'+s];
      this.child(r,u1);const S=CP[u1];const tgt=_v[8].copy(d.an);tgt.x+=P[o];tgt.y+=P[o+1]+this.footY[s];tgt.z+=P[o+2];
      const pole=_v[9].set(P[kk],P[kk+1],P[kk+2]).applyAxisAngle(Y,P[HIPR+1]+P[o+4]*.5);
      const d1=_v[10].copy(tgt).sub(S);let L=d1.length();const Lc=clamp(L,.12,d.leg*.9985);d1.multiplyScalar(1/L);const ca=clamp((d.la*d.la+Lc*Lc-d.lb*d.lb)/(2*d.la*Lc),-1,1),sa=Math.sqrt(1-ca*ca);
      const pp=_v[11].copy(pole).addScaledVector(d1,-pole.dot(d1));if(pp.lengthSq()<1e-6)pp.set(0,1,0);pp.normalize();const K=_v[12].copy(S).addScaledVector(d1,ca*d.la).addScaledVector(pp,sa*d.la),A=_v[13].copy(S).addScaledVector(d1,Lc);
      const hinge=_v[7].crossVectors(d1,pp);const h0=_v[6].set(-1,0,0);const u=new V().copy(K).sub(S);basisQ(d.tud,h0,u,hinge,CQ[u1]);this.child(u1,u2);CQ[u2].copy(CQ[u1]);CP[l1].copy(K);u.copy(A).sub(K);basisQ(d.tld,_v[6].set(-1,0,0),u,_v[7].crossVectors(d1,pp),CQ[l1]);this.child(l1,l2);CQ[l2].copy(CQ[l1]);CP[ft].copy(A);
      eQ(P[o+3],P[o+4],0,CQ[ft]);
      if(this.groundFn&&!full&&!this.air&&this.swim<.5&&this.climb<.5&&P[o+1]<.05&&this.normalFn){const x=A.x,z=A.z;const n=this.normalFn(g.position.x+x*cy+z*sy,g.position.z-x*sy+z*cy,_v[6]);const nx2=n.x*cy-n.z*sy,nz2=n.x*sy+n.z*cy;_v[7].set(nx2,n.y,nz2);if(n.y>.6)CQ[ft].premultiply(_q[6].setFromUnitVectors(Y,_v[7]))}
      this.child(ft,to);CQ[to].copy(CQ[ft]);if(P[o+3]>.15&&P[o+1]<.3&&this.swim<.5)CQ[to].multiply(_q[6].setFromAxisAngle(X,-(P[o+3]-.15)*.75))}
    this.apply()}
  child(p,i){const v=this.CP[i];v.copy(this.H[i]).sub(this.H[p]).applyQuaternion(this.CQ[p]).add(this.CP[p])}
  apply(){const B=this.js.bones,q=_q[9];for(let i=0;i<B.length;i++){const p=B[i].p,b=this.bones[i];if(p<0){b.quaternion.copy(this.CQ[i]);b.position.copy(this.CP[i])}else{q.copy(this.CQ[p]).invert();b.quaternion.copy(q).multiply(this.CQ[i])}}}
  // posición mundial de un hueso + desplazamiento en su espacio
  boneW(n,off,out=new V){const i=this.I[n];out.copy(this.CP[i]);if(off)out.add(_v[0].copy(off).applyQuaternion(this.CQ[i]));return out.applyAxisAngle(Y,this.group.rotation.y).add(this.group.position)}
  boneQ(n,out=new Q){return out.setFromAxisAngle(Y,this.group.rotation.y).multiply(this.CQ[this.I[n]])}
  palmW(s,out=new V){const d=this.dim[s];return this.boneW('wrist.'+s,_v[1].copy(d.hd).multiplyScalar(d.palmOff).addScaledVector(d.palm,.035),out)}
  /** Orientación de un objeto sostenido: Y a lo largo del puño (hacia el pulgar), Z hacia los dedos */
  gripQ(s,out=new Q){const d=this.dim[s],q=this.boneQ('wrist.'+s,_q[4]);const f=_v[2].copy(d.hd).applyQuaternion(q),p=_v[3].copy(d.palm).applyQuaternion(q);const y=_v[4].crossVectors(f,p).multiplyScalar(-d.sg).normalize();const x=_v[5].crossVectors(y,f).normalize();_m.makeBasis(x,y,f);return out.setFromRotationMatrix(_m)}
  hair(dt){const h=this.boneW('head',null,_v[6]);const vel=_v[7].copy(h).sub(this.lastHead);this.lastHead.copy(h);if(vel.lengthSq()>1)vel.set(0,0,0);vel.applyQuaternion(this.boneQ('head',_q[4]).invert());
    this.swayV.addScaledVector(vel,-4.2).addScaledVector(this.sway,-60*dt);if(this.wind)this.swayV.add(_v[8].copy(this.wind).applyQuaternion(_q[4]).multiplyScalar(dt*(.7+.5*Math.sin(this.t*3.1+Math.sin(this.t*7)))));this.swayV.multiplyScalar(Math.exp(-5*dt));this.sway.addScaledVector(this.swayV,dt).clampLength(0,.12);this.U.uSway.value.copy(this.sway);this.sway.z=Math.min(this.sway.z,.03)}
  faces(dt){this.blink-=dt;const e=this.expr,T=this.exprT;if(this.exprEnd&&this.t>this.exprEnd){this.exprT={};this.exprEnd=0}let bl=0;if(this.blink<0){const k=-this.blink/.16;bl=k<1?Math.sin(k*Math.PI):0;if(k>=1)this.blink=1.5+Math.random()*4}if(this.eyesClosed)bl=1;
    const talk=this.talk>0?(this.talkLevel!==undefined?this.talkLevel:.5+.5*Math.sin(this.t*17)*Math.sin(this.t*7.3)):0;if(this.talk>0)this.talk-=dt;const kk=Math.min(1,dt*9);
    for(const n of this.js.expr){let v=(T[n]||0)+(n==='smile'?.12:n==='browUp'?.12:0);if(n==='open')v+=clamp(talk,0,1)*.55;if(n==='wide')v+=talk*.25*Math.max(0,Math.sin(this.t*11));if(n==='kiss')v+=talk*.35*Math.max(0,Math.sin(this.t*8+2));e[n]=(e[n]||0)+(v-(e[n]||0))*(n==='open'?Math.min(1,dt*22):kk)}
    const s=this.js.expr;for(let i=0;i<this.meshes.length;i++){const m=this.meshes[i],mn=this.js.parts[m.userData.i].mnames;if(!mn.length||!m.visible)continue;for(let j=0;j<mn.length;j++){let v=e[mn[j]];if(mn[j]==='blinkL'||mn[j]==='blinkR')v=Math.max(v,bl);m.morphTargetInfluences[j]=v}}}
  // ---------- ragdoll (Verlet)
  startRag(imp){const n=['root','spine01','head','lowerarm01.L','wrist.L','lowerarm01.R','wrist.R','lowerleg01.L','foot.L','lowerleg01.R','foot.R','upperarm01.L','upperarm01.R','upperleg01.L','upperleg01.R'];
    const pts=n.map((k,i)=>{const p=this.boneW(k);return{p,o:p.clone().addScaledVector(imp||_v[0].set(0,0,0),-(i<3?1:.6)/60),r:i<3?.11:.05}});const L=[[0,1],[1,2],[1,11],[1,12],[11,12],[0,13],[0,14],[13,14],[11,3],[3,4],[12,5],[5,6],[13,7],[7,8],[14,9],[9,10],[11,13,1],[12,14,1],[11,14,1],[12,13,1],[2,11,1],[2,12,1],[0,11],[0,12],[7,9,2],[2,0,2],[8,13,2],[10,14,2]];
    this.rag={pts,L:L.map(([a,b,k])=>({a,b,k,l:pts[a].p.distanceTo(pts[b].p)*(k===2?.55:1)})),t:0,yaw:this.group.rotation.y}}
  ragStep(dt){const R=this.rag,P=R.pts;R.t+=dt;const sub=3,h=dt/sub;for(let s=0;s<sub;s++){for(const p of P){const v=_v[0].copy(p.p).sub(p.o).multiplyScalar(.992);p.o.copy(p.p);p.p.add(v);p.p.y-=14*h*h;const g=this.groundFn?this.groundFn(p.p.x,p.p.z)+p.r:p.r;if(p.p.y<g){p.p.y=g;p.o.x+=(p.p.x-p.o.x)*.35;p.o.z+=(p.p.z-p.o.z)*.35;p.o.y=p.p.y}}
      for(let it=0;it<5;it++)for(const c of R.L){const A=P[c.a],B=P[c.b],d=_v[0].copy(B.p).sub(A.p),l=d.length()||1e-4;if(c.k===2&&l>c.l)continue;const f=(l-c.l)/l*.5*(c.k===1?.6:1);A.p.addScaledVector(d,f);B.p.addScaledVector(d,-f)}}
    // reconstruir huesos
    const g=this.group,p=i=>P[i].p;g.position.set(p(0).x,(this.groundFn?this.groundFn(p(0).x,p(0).z):0),p(0).z);const cy=Math.cos(g.rotation.y),sy=Math.sin(g.rotation.y);const loc=(i,o)=>{const a=p(i),x=a.x-g.position.x,z=a.z-g.position.z;return o.set(x*cy-z*sy,a.y-g.position.y,x*sy+z*cy)};
    const {CQ,CP,H,I,dim}=this;const rt=loc(0,new V),ch=loc(1,new V),up=ch.clone().sub(rt),sl=loc(11,new V),sr=loc(12,new V),hl=loc(13,new V),hr=loc(14,new V);
    const ru=H[I.spine01].clone().sub(H[I.root]);basisQ(ru,X,up,hl.clone().sub(hr),CQ[I.root]);CP[I.root].copy(rt);const cq=basisQ(ru,X,up,sl.clone().sub(sr),new Q);let pv=I.root,k=0;for(const n of['spine05','spine04','spine03','spine02','spine01']){const i=I[n];this.child(pv,i);CQ[i].copy(CQ[I.root]).slerp(cq,++k/5);pv=i}
    const hd=loc(2,new V);for(const n of['neck01','neck02','head']){const i=I[n];this.child(pv,i);CQ[i].copy(cq);if(n==='neck01'){basisQ(H[I.head].clone().sub(H[I.neck01]),X,hd.clone().sub(CP[i]),sl.clone().sub(sr),CQ[i])}else CQ[i].copy(CQ[pv]);pv=i}
    for(const e of['eye.L','eye.R']){this.child(I.head,I[e]);CQ[I[e]].copy(CQ[I.head])}
    for(const s of'LR'){const d=dim[s],a=s==='L'?[11,3,4]:[12,5,6],l=s==='L'?[13,7,8]:[14,9,10];for(const n of['clavicle.','shoulder01.','upperarm01.']){const i=I[n+s];this.child(I[this.js.bones[i].p<0?'root':this.js.bones[this.js.bones[i].p].n],i);CQ[i].copy(cq)}
      const E=loc(a[1],new V),W=loc(a[2],new V),bk=new V(0,0,-1).applyQuaternion(cq);const S=CP[I['upperarm01.'+s]];const u=E.clone().sub(S);basisQ(d.ud,d.uh,u,new V().crossVectors(u,bk),CQ[I['upperarm01.'+s]]);this.child(I['upperarm01.'+s],I['upperarm02.'+s]);CQ[I['upperarm02.'+s]].copy(CQ[I['upperarm01.'+s]]);this.child(I['upperarm02.'+s],I['lowerarm01.'+s]);const f=W.clone().sub(E);basisQ(d.ld,d.lh,f,new V().crossVectors(f,bk),CQ[I['lowerarm01.'+s]]);let pr=I['lowerarm01.'+s];for(const n of['lowerarm02.','wrist.']){const i=I[n+s];this.child(pr,i);CQ[i].copy(CQ[pr]);pr=i}
      for(let f2=1;f2<6;f2++){let q=pr;for(let j=1;j<4;j++){const i=I[`finger${f2}-${j}.${s}`];this.child(q,i);CQ[i].copy(CQ[q]).multiply(_q[6].setFromAxisAngle(_v[7].crossVectors(d.hd,d.palm).normalize(),.35));q=i}}
      const K=loc(l[1],new V),A=loc(l[2],new V),fw=new V(0,0,1).applyQuaternion(CQ[I.root]);const u1=I['upperleg01.'+s];this.child(I.root,u1);const t=K.clone().sub(CP[u1]);basisQ(d.tud,new V(-1,0,0),t,new V().crossVectors(t,fw),CQ[u1]);this.child(u1,I['upperleg02.'+s]);CQ[I['upperleg02.'+s]].copy(CQ[u1]);const l1=I['lowerleg01.'+s];this.child(I['upperleg02.'+s],l1);const q=A.clone().sub(K);basisQ(d.tld,new V(-1,0,0),q,new V().crossVectors(q,fw),CQ[l1]);let pp=l1;for(const n of['lowerleg02.','foot.','toe2-1.']){const i=I[n+s];this.child(pp,i);CQ[i].copy(CQ[pp]);pp=i}}
    this.apply()}
  endRag(){if(!this.rag)return;this.rag=null}
}
