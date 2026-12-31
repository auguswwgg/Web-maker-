// Aspecto de los personajes: escultor corporal, peinados compartidos y combinación de piel, ojos, pelo y ropa.
import * as THREE from 'three';import {S} from './core.js';import {loadChar} from './human.js';
const clamp=(x,a,b)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},gs=(x,s)=>Math.exp(-x*x/(s*s));
/** deslizadores del cuerpo: clave, nombre, extremos. Van de -1 a 1; 0 es la forma original */
export const SHAPE=[['peso','Complexión','Delgada','Robusta'],['mus','Músculos','Suaves','Marcados'],['homb','Hombros','Estrechos','Anchos'],['pecho','Pecho','Plano','Amplio'],['cint','Cintura','Fina','Ancha'],['glut','Glúteos','Planos','Firmes'],['brazo','Brazos','Finos','Gruesos'],['pierna','Piernas','Finas','Gruesas']];
export const HAIRS=[['hair_short02','Corto clásico','jake'],['hair_short04','Rapado','player_m'],['hair_short01','Corto con volumen','player_m'],['hair_short03','Corto de lado','player_m'],['hair_ponytail01','Coleta','mandy'],['hair_long01','Largo suelto','player_f'],['hair_Braid01','Trenza','player_f'],['hair_bob01','Melena corta','player_f']];
export const HAIRC=[[0x241710,'Negro castaño'],[0x5a3a22,'Castaño'],[0xa9773f,'Rubio'],[0x111111,'Negro'],[0x8c3a1c,'Rojizo'],[0xd9c08c,'Rubio claro'],[0x8d8d8d,'Gris'],[0x1f4f63,'Azul'],[0x7c2f4f,'Vino']];
export const EYES=[['eye_brown','Café','#5b3a22'],['eye_blue','Azul','#5d86ad'],['eye_green','Verde','#6b8451'],['eye_grey','Gris','#8e9aa3']];
export const SKINS=[['Clara','#e6b795'],['Media','#cf9870'],['Oscura','#6b4028'],['Dorada','#d6a578']];
export const CLOTH=[[0xffffff,'Original'],[0xff9f86,'Coral'],[0x86b8ff,'Azul'],[0x9be0a0,'Verde'],[0xffdc7a,'Arena'],[0xc6a3f5,'Lavanda'],[0x6f7478,'Carbón'],[0xa8794f,'Tierra']];
const OLD={player_m:['hair_short04','hair_short01','hair_short03'],player_f:['hair_long01','hair_Braid01','hair_bob01']};
const BASE={jake:{hair:'hair_short02',eye:1},mandy:{hair:'hair_ponytail01',eye:2}};
export const lookOf=w=>w==='p'?S.look:(S.looks||={})[w]||={};
export const binOf=w=>w==='p'?S.look.body||'player_m':w;
export const femBin=b=>b==='mandy'||b==='player_f';
/** completa un aspecto con los valores originales de ese cuerpo */
export function full(w){const l=lookOf(w),b=binOf(w),d=BASE[b]||{};return{skin:l.skin||0,hair:typeof l.hair==='string'?l.hair:d.hair||OLD[b][l.hair||0],hairC:l.hairC??(w==='p'?0:-1),eye:l.eye??d.eye??0,cloth:l.cloth||0,shape:l.shape||{},per:l.per||'natural'}}

// ---------- peinado de otro personaje adaptado a esta cabeza
const headW=js=>{if(js.hw)return js.hw;const i=js.parts.findIndex(p=>p.mat.k==='skin'),g=js.geos[i],p=g.attributes.position.array,a=g.attributes.aHead.array;const y0=js.bones.find(b=>b.n==='eye.L').h[1];let m=0;for(let v=0;v<a.length;v++)if(a[v]>.9&&Math.abs(p[v*3+1]-y0)<.05)m=Math.max(m,Math.abs(p[v*3]));return js.hw=m};
const fits={};
async function hairFor(js,id){const src=HAIRS.find(h=>h[0]===id);if(!src||src[2]===js.id)return null;const key=js.id+id;if(fits[key])return fits[key];const o=await loadChar(src[2]);const i=o.parts.findIndex(p=>p.name===id),g0=o.geos[i];const e0=o.bones.find(b=>b.n==='eye.L').h,e1=js.bones.find(b=>b.n==='eye.L').h;const same=femBin(o.id)===femBin(js.id);const k=headW(js)/headW(o)*(same?1:1.035);
  const P=g0.attributes.position.array,Q=new Float32Array(P.length);for(let v=0;v<P.length;v+=3){Q[v]=P[v]*k;Q[v+1]=e1[1]+(P[v+1]-e0[1])*k;Q[v+2]=e1[2]+(P[v+2]-e0[2])*k}
  // separa del cráneo lo que quedaría por dentro de la piel
  const sk=js.geos[js.parts.findIndex(p=>p.mat.k==='skin')],sp=sk.attributes.position.array,sn=sk.attributes.normal,sa=sk.attributes.aHead.array,H=[];for(let v=0;v<sa.length;v++)if(sa[v]>.6&&sp[v*3+1]>e1[1]-.13&&!(sp[v*3+2]>e1[2]-.01&&sp[v*3+1]<e1[1]+.02))H.push(v);
  for(let v=0;v<Q.length;v+=3){if(Q[v+1]<e1[1]-.13)continue;let b=-1,bd=9e-4;for(const h of H){const x=Q[v]-sp[h*3],y=Q[v+1]-sp[h*3+1],z=Q[v+2]-sp[h*3+2],d=x*x+y*y+z*z;if(d<bd){bd=d;b=h}}if(b<0)continue;const nx=sn.getX(b),ny=sn.getY(b),nz=sn.getZ(b);const d=(Q[v]-sp[b*3])*nx+(Q[v+1]-sp[b*3+1])*ny+(Q[v+2]-sp[b*3+2])*nz;if(d<.0045){const u=.0045-d;Q[v]+=nx*u;Q[v+1]+=ny*u;Q[v+2]+=nz*u}}
  const g=new THREE.BufferGeometry;for(const n in g0.attributes)g.setAttribute(n,g0.attributes[n]);g.setAttribute('position',new THREE.BufferAttribute(Q,3));g.setIndex(g0.index);if(g0.morphAttributes.position){g.morphAttributes.position=g0.morphAttributes.position;g.morphAttributes.normal=g0.morphAttributes.normal;g.morphTargetsRelative=true}
  return fits[key]={part:o.parts[i],geo:g,tex:o.tex}}
/** prepara {js,opt} para construir o vestir un cuerpo según su aspecto guardado */
export async function outfit(w,load=loadChar){const f=full(w),js0=await load(binOf(w));let js=js0;const h=await hairFor(js0,f.hair);if(h){js=Object.create(js0);js.parts=[...js0.parts,h.part];js.geos=[...js0.geos,h.geo];js.tex={...h.tex,...js0.tex}}
  return{js,opt:{skin:`skin_${femBin(js0.id)?'f':'m'}${f.skin+1}`,hair:f.hair,hairColor:f.hairC<0?null:HAIRC[f.hairC][0],eye:EYES[f.eye][0],cloth:f.cloth?CLOTH[f.cloth][0]:null,shape:f.shape}}}

// ---------- escultor
/** une vértices duplicados por costuras para que las normales no se rompan */
function topo(js,i){const T=js.topo||(js.topo=new Map),g=js.geos[i];let t=T.get(g);if(t)return t;const p=g.attributes.position.array,n=p.length/3,rep=new Uint32Array(n),M=new Map;for(let v=0;v<n;v++){const k=Math.round(p[v*3]*2e4)+'_'+Math.round(p[v*3+1]*2e4)+'_'+Math.round(p[v*3+2]*2e4);let r=M.get(k);if(r===undefined)M.set(k,r=v);rep[v]=r}t={rep,fn:null};t.fn=faceN(p,g.index.array,rep);T.set(g,t);return t}
function faceN(p,ix,rep){const N=new Float32Array(p.length);for(let f=0;f<ix.length;f+=3){const a=ix[f]*3,b=ix[f+1]*3,c=ix[f+2]*3;const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const q of[a,b,c]){const r=rep[q/3]*3;N[r]+=x;N[r+1]+=y;N[r+2]+=z}}for(let v=0;v<rep.length;v++){const r=rep[v]*3,l=Math.hypot(N[r],N[r+1],N[r+2])||1;if(rep[v]===v){N[r]/=l;N[r+1]/=l;N[r+2]/=l}}return N}
function marks(js){if(js.mk)return js.mk;const B={};js.bones.forEach((b,i)=>B[b.n]={i,h:b.h});const fem=femBin(js.id),k=B.head.h[1]/1.56;const limb=[];const J=n=>B[n].h;
  for(const s of'LR'){limb.push({b:['upperarm01.'+s,'upperarm02.'+s],a:J('upperarm01.'+s),e:J('lowerarm01.'+s),t:'ua'},{b:['lowerarm01.'+s,'lowerarm02.'+s],a:J('lowerarm01.'+s),e:J('wrist.'+s),t:'la'},{b:['upperleg01.'+s,'upperleg02.'+s],a:J('upperleg01.'+s),e:J('lowerleg01.'+s),t:'ul'},{b:['lowerleg01.'+s,'lowerleg02.'+s],a:J('lowerleg01.'+s),e:J('foot.'+s),t:'ll'})}
  const own=new Int8Array(js.bones.length).fill(-1);limb.forEach((l,i)=>l.b.forEach(n=>{if(B[n])own[B[n].i]=i}));const off=new Uint8Array(js.bones.length),head=new Uint8Array(js.bones.length);js.bones.forEach((b,i)=>{if(/^(wrist|finger|foot|toe)/.test(b.n))off[i]=1;if(/^(head|eye)/.test(b.n))head[i]=1});
  return js.mk={k,fem,limb,own,off,head,sh:[J('upperarm01.L'),J('upperarm01.R')],hip:J('upperleg01.L')[1],y4:J('spine04')[1],y2:J('spine02')[1],y1:J('spine01')[1],nk:J('neck01')[1],chest:J('spine01')[1]-(fem?.035:.0)*k,cx:(fem?.082:.078)*k}}
const L3=(a,b,t)=>a+(b-a)*t;
/** hasta dónde llega cada barra; pasado el original ×1 el pecho y los glúteos crecen más despacio para que la malla no se deforme */
export const LIM=[-2,3];
const limit=(k,v)=>{v=clamp(v,...LIM);return v>1&&(k==='pecho'||k==='glut')?1+(v-1)*.35:v};
/** desplaza los vértices del cuerpo y de la ropa con el mismo campo, para que todo encaje */
export function sculpt(js,i,sh,out){const M=marks(js),g=js.geos[i],p=g.attributes.position.array,si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array,n=p.length/3;const hair=js.parts[i].mat.k==='hair';const v_=k=>limit(k,sh[k]||0);const mus=v_('mus'),homb=v_('homb'),pec=v_('pecho'),cin=v_('cint'),glu=v_('glut'),bra=v_('brazo'),pie=v_('pierna'),pes=v_('peso');const k=M.k,fem=M.fem;
  const up=(x,a,b)=>x>0?x*a:x*b;const zc=-.0+.02*k*0;
  for(let v=0;v<n;v++){const o=v*3;const x=p[o],y=p[o+1],z=p[o+2];let dx=0,dy=0,dz=0,la=0,hd=0;
    for(let j=0;j<4;j++){const w=sw[v*4+j]/255;if(!w)continue;const b=si[v*4+j];if(M.off[b]){la+=w;continue}if(M.head[b]){hd+=w;continue}const li=M.own[b];if(li<0)continue;const L=M.limb[li];if(!hair){const a=L.a,e=L.e,ex=e[0]-a[0],ey=e[1]-a[1],ez=e[2]-a[2],l2=ex*ex+ey*ey+ez*ez;const t=((x-a[0])*ex+(y-a[1])*ey+(z-a[2])*ez)/l2,tc=clamp(t,0,1);let rx=x-a[0]-ex*tc,ry=y-a[1]-ey*tc,rz=z-a[2]-ez*tc;const rl=Math.hypot(rx,ry,rz)||1;rx/=rl;ry/=rl;rz/=rl;let A=0;
        if(L.t==='ua')A=up(mus,.013,.004)*(.35+.65*Math.sin(Math.PI*clamp(t*.9+.05,0,1)))+up(bra,.015,.008)*sm(-.15,.15,t)+pes*.007;
        else if(L.t==='la')A=(up(mus,.009,.003)*gs(t-.25,.33)+up(bra,.009,.005)*(1-sm(.5,1,t))+pes*.004)*(1-sm(.75,1,t));
        else if(L.t==='ul')A=(up(mus,.012,.004)*(.3+.7*Math.sin(Math.PI*clamp(t,0,1)))+up(pie,.019,.012)*sm(-.1,.25,t)+pes*.012)*(1-.45*sm(.75,1,t));
        else A=(up(mus,.011,.003)*gs(t-.27,.22)*(rz<0?1:.35)+up(pie,.012,.007)*(1-sm(.4,.95,t))+pes*.006)*(1-sm(.6,.9,t));
        A=Math.max(A*k,-.42*rl)*w;dx+=rx*A;dy+=ry*A;dz+=rz*A;if(L.t==='ua'||L.t==='la')la+=w}else if(L.t==='ua'||L.t==='la')la+=w}
    const T=clamp(1-la-hd,0,1)*(hair?sm(M.nk+.02,M.nk-.06,y):1);const ax=Math.abs(x),sx=x<0?-1:1;
    if(T>.001){// torso
      const fr=sm(-.01*k,.07*k,z),bk=sm(.02*k,-.05*k,z);const rz=z-.02*k,rl=Math.hypot(x,rz)||1,ux=x/rl,uz=rz/rl;
      const ch=gs(ax-M.cx,.064*k)*gs(y-M.chest,(fem?.066:.075)*k)*fr;const cA=(up(pec,fem?.032:.024,fem?.02:.012)+up(mus,fem?.003:.011,.003))*k*ch*T;dz+=cA;dx+=sx*cA*.16;dy-=pec>0&&fem?cA*.08:0;
      const gl=gs(ax-.072*k,.062*k)*gs(y-(M.hip-.025*k),.078*k)*bk;const gA=(up(glu,.034,.018)+up(mus,.005,.001))*k*gl;dz-=gA;dy+=gA*.12;dx+=sx*gA*.12;
      const wa=gs(y-(M.y4+M.y2)*.5,.075*k);const wA=(up(cin,.02,.017)-(mus>0?mus*.004:0))*k*wa*T;const wB=Math.max(wA,-.4*rl);dx+=ux*wB;dz+=uz*wB*.7;
      const be=gs(y-(M.y4+.02*k),.11*k);const tr=sm(M.hip-.2*k,M.hip,y)*sm(M.nk+.03*k,M.nk-.09*k,y);const pA=pes*k*T*tr;dx+=ux*pA*(.011+.008*be);dz+=uz*pA*(.009+.006*be)+(pes>0?fr*be*pA*.02:0);
      const la2=gs(y-(M.chest+.0*k),.11*k)*sm(.05*k,.14*k,ax);dx+=sx*la2*T*k*(up(mus,.009,.003)+up(homb,.008,.005));if(bk>0)dz-=bk*gs(y-(M.y1+.05*k),.1*k)*T*k*up(mus,.007,0);
      const tp=gs(ax-.075*k,.05*k)*gs(y-(M.nk-.03*k),.045*k);dy+=tp*T*k*up(mus,.012,0)}
    // deltoides
    if(!hair)for(const s of M.sh){if(s[0]*x<0)continue;const X=x-s[0],Y=y-s[1],Z=z-s[2],d=Math.hypot(X,Y,Z)||1;const w=gs(d-.03*k,.075*k)*(1-hd);const A=(up(mus,.008,.004)+up(homb,.014,.012))*k*w;dx+=X/d*A*.7+sx*A*.45;dy+=Math.max(-.4,Y/d)*A*.55;dz+=Z/d*A*.7}
    const c=1-clamp(hd*1.4,0,1);out[o]=x+dx*c;out[o+1]=y+dy*c;out[o+2]=z+dz*c}
  return out}
export function sculptGeo(js,i,sh,geo){const g=js.geos[i];if(!geo){geo=new THREE.BufferGeometry;for(const n in g.attributes)geo.setAttribute(n,g.attributes[n]);geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(g.attributes.position.array.length),3));geo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(g.attributes.position.array.length),3));geo.setIndex(g.index);if(g.morphAttributes.position){geo.morphAttributes.position=g.morphAttributes.position;geo.morphAttributes.normal=g.morphAttributes.normal;geo.morphTargetsRelative=true}}
  const P=geo.attributes.position,N=geo.attributes.normal;sculpt(js,i,sh,P.array);const t=topo(js,i),f=faceN(P.array,g.index.array,t.rep),n0=g.attributes.normal;for(let v=0;v<t.rep.length;v++){const r=t.rep[v]*3;let x=n0.getX(v)+f[r]-t.fn[r],y=n0.getY(v)+f[r+1]-t.fn[r+1],z=n0.getZ(v)+f[r+2]-t.fn[r+2];const l=Math.hypot(x,y,z)||1;N.array[v*3]=x/l;N.array[v*3+1]=y/l;N.array[v*3+2]=z/l}P.needsUpdate=N.needsUpdate=true;return geo}
