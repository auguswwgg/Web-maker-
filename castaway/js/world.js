// Isla: relieve, biomas, ríos, cuevas, consultas de suelo y terreno por fragmentos con LOD.
import * as THREE from 'three';
export const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const hash2=(x,y,s=0)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,1274126177);h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h>>>0)/4294967296};
export function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function noise2(x,y,s=0){const xi=Math.floor(x),yi=Math.floor(y),f=x-xi,g=y-yi;const u=f*f*f*(f*(f*6-15)+10),v=g*g*g*(g*(g*6-15)+10);const a=hash2(xi,yi,s),b=hash2(xi+1,yi,s),c=hash2(xi,yi+1,s),d=hash2(xi+1,yi+1,s);return(a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)*2-1}
export function fbm(x,y,o,s=0){let a=.5,r=0;for(let i=0;i<o;i++){r+=a*noise2(x,y,s+i);x=x*2.03+17.1;y=y*2.03-9.7;a*=.5}return r}
const ridge=(x,y,o,s)=>{let a=.5,r=0,w=1;for(let i=0;i<o;i++){let n=1-Math.abs(noise2(x,y,s+i));n*=n*w;w=clamp(n*2,0,1);r+=a*n;x=x*2.07+3;y=y*2.07-7;a*=.5}return r};
export const SIZE=3072,RES=1025,CELL=SIZE/(RES-1),HALF=SIZE/2;
// ---- lugares
export const POI={crash:{x:20,z:1014,r:30,n:'Playa del accidente'},rocks:{x:305,z:925,r:18,n:'Costa rocosa'},camp:{x:470,z:640,r:24,y:14,n:'Campamento destruido'},ruins:{x:240,z:300,r:34,y:31,n:'Ruinas antiguas'},
 lake:{x:-190,z:30,r:95,n:'Lago de altura'},falls:{x:-178,z:212,r:16,n:'La cascada'},swamp:{x:-560,z:560,r:130,n:'El pantano'},station:{x:640,z:-90,r:42,y:74,n:'Estación meteorológica'},bunker:{x:800,z:-300,r:20,y:58,n:'Búnker Halcyon'},
 ship:{x:-1085,z:-90,r:34,n:'Naufragio del Meridian'},cave:{x:-20,z:-150,r:12,y:112,n:'Cueva del Eco'},peak:{x:110,z:-470,r:20,n:'Cumbre'},cliffs:{x:-250,z:-1060,r:30,n:'Acantilados del norte'},reef:{x:-120,z:1220,r:80,n:'El arrecife'},islet:{x:1240,z:690,r:60,n:'Islote de las tortugas'}};
const RIV0=[[-185,110,46.6,7],[-180,170,46.2,5],[-178,196,45.5,4],[-178,203,24,6],[-182,222,22.6,12],[-225,290,16,6],[-320,385,9,7],[-440,470,4,8],[-560,560,1.35,14],[-680,690,.7,10],[-770,815,.15,13],[-805,865,-.3,18]];
const RIV=(()=>{const o=[];for(let i=0;i<RIV0.length-1;i++){const a=RIV0[i],b=RIV0[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=L>40?Math.ceil(L/22):1;for(let k=0;k<n;k++){const t=k/n,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t),w=Math.sin(t*Math.PI);const f=n>1?w*22*noise2((x+z)*.021,i*3.3,4)+Math.sin((x-z)*.05)*w*7:0;const nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;o.push([x+nx*f,z+nz*f,lerp(a[2],b[2],t),lerp(a[3],b[3],t)*(1+.25*noise2(x*.05,z*.05,8))])}}o.push(RIV0.at(-1));return o})();
export const LAKE_Y=46.6;export const RIVER=RIV;
export const CAVES=[{id:'eco',pts:[[-20,-150,112,3.4,4.6],[-22,-188,111,3,4],[-40,-222,109,3.2,4.4],[-34,-258,106,5.5,7],[-4,-285,104,3,3.8],[28,-312,102,9,9]]},
 {id:'mar',pts:[[-262,-1160,1.2,3.6,5],[-256,-1105,2.2,3,4.4],[-236,-1052,3,6.5,7]]}];
// habitaciones del búnker: cajas [x0,z0,x1,z1,piso,techo]
const B0=[800,-300,58];
export const ROOMS=[['Rampa',-2,-4,2,16,-5,3.2,1],['Esclusa',-3,15,3,22,-5,3],['Corredor',-1.6,21,1.6,48,-5,2.8],['Dormitorios',-12,26,-1.4,34,-5,3],['Laboratorio',1.4,28,15,40,-5,3.4],['Generador',-13,38,-1.4,48,-5,3.6],['Núcleo Halcyon',-9,47,9,64,-5,6]].map(r=>({n:r[0],x0:B0[0]+r[1],z0:B0[1]-r[4],x1:B0[0]+r[3],z1:B0[1]-r[2],y:B0[2]+r[5],h:r[6],ramp:r[7]}));
const segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1];const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return[Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t),t]};
function riverAt(x,z){let best=1e9,lv=0,w=0;for(let i=0;i<RIV.length-1;i++){const[d,t]=segD(x,z,RIV[i],RIV[i+1]);if(d<best){best=d;lv=lerp(RIV[i][2],RIV[i+1][2],t);w=lerp(RIV[i][3],RIV[i+1][3],t)}}return[best,lv,w]}
function base(x,z){
  const wx=x+fbm(x*.0021,z*.0021,3,11)*150,wz=z+fbm(x*.0021,z*.0021,3,21)*150;
  const ang=Math.atan2(wz,wx);const R=1120+90*Math.sin(ang*3+1)+60*Math.sin(ang*5-.7);const d=Math.hypot(wx*1.02,wz)-R; // <0 dentro
  const north=smooth(-.35,-.8,Math.sin(ang))*smooth(1.9,1.2,Math.abs(ang+1.72));
  let h;const inn=-d;
  if(inn>0){const bw=lerp(120,12,north);const beach=inn*lerp(.036,.5,north);const hill=(fbm(x*.0035,z*.0035,5,31)*.5+.42)*46+8;h=lerp(Math.min(beach,60),hill+north*30,smooth(bw*.45,bw+190,inn)*(1-north)+smooth(4,34,inn)*north);
    const md=Math.hypot((x-90)*1.05,(z+400)*.95);const m=smooth(560,20,md);h+=Math.pow(m,1.7)*(150+190*ridge(x*.0032,z*.0032,5,51));const m2=smooth(330,0,Math.hypot(x-680,z+180));h+=m2*(48+40*ridge(x*.006,z*.006,4,61));const m3=smooth(260,0,Math.hypot(x+720,z+350));h+=m3*(60+70*ridge(x*.005,z*.005,4,71));
    h+=fbm(x*.021,z*.021,4,81)*lerp(1,7,smooth(30,200,inn))}
  else{const reef=smooth(260,60,Math.hypot(x+120,(z-1230)*1.3))*3.2;h=-Math.pow(-inn,.86)*lerp(.052,.22,north)-.0;h=Math.max(h,-42);h+=fbm(x*.03,z*.03,3,91)*clamp(-inn/60,0,1)*2.4;if(h<-3.4)h+=reef*(.7+.6*fbm(x*.05,z*.05,2,95))}
  for(const[ix,iz,ir,ih]of[[1240,690,95,15],[-1190,960,70,11],[1300,-760,80,24],[560,1290,38,7]]){const q=Math.hypot(x-ix,z-iz)+fbm(x*.02,z*.02,3,77)*26;const t=smooth(ir*1.9,ir*.15,q);if(t>0)h=Math.max(h,lerp(-26,ih,t)+t*fbm(x*.03,z*.03,3,79)*4)}
  return h}
export const H=new Float32Array(RES*RES);export const AUX=new Uint8Array(RES*RES*4);// r humedad/barro, g densidad selva, b camino, a oclusión
export function bake(){
  for(let j=0;j<RES;j++)for(let i=0;i<RES;i++){const x=i*CELL-HALF,z=j*CELL-HALF;let h=base(x,z);const k=j*RES+i;let mud=0;
    // pantano
    const sd=Math.hypot(x+560,z-560)+fbm(x*.012,z*.012,3,5)*50;const sw=smooth(190,90,sd);if(sw>0){h=lerp(h,1.15+fbm(x*.045,z*.045,3,6)*2.6,sw);mud=sw}
    // lago
    const ld=Math.hypot(x+190,(z-30)*1.12)+fbm(x*.02,z*.02,3,7)*22;if(ld<190){const lt=smooth(190,95,ld);h=lerp(h,Math.max(h*.35+LAKE_Y*.65,LAKE_Y+1.4),lt);h=lerp(h,LAKE_Y-1-8*smooth(82,20,ld),smooth(92,74,ld));mud=Math.max(mud,smooth(110,80,ld)*.7)}
    // río
    const[rd,rl,rw]=riverAt(x,z);if(rd<70&&!(ld<80)){const bank=smooth(66,rw+3,rd)*smooth(.2,2.4,rl);h=lerp(h,Math.max(rl+1.6+rd*.05,lerp(rl+2,h,.25)),bank*.9);const bed=smooth(rw+3.5,rw*.55,rd);h=lerp(h,rl-1.1,bed);mud=Math.max(mud,smooth(rw+10,rw,rd))}
    for(const p of Object.values(POI))if(p.y!==undefined){const q=Math.hypot(x-p.x,z-p.z);const t=smooth(p.r*2.3,p.r*.9,q);h=lerp(h,p.y+fbm(x*.05,z*.05,2,3)*.25,t)}
    // tapar cuevas y búnker con suficiente roca
    for(const c of CAVES)for(let s=1;s<c.pts.length-1;s++){const[d,t]=segD(x,z,c.pts[s],c.pts[s+1]);const a=c.pts[s],b=c.pts[s+1];const need=lerp(a[2]+a[4],b[2]+b[4],t)+2.6;const w=smooth(30,11,d)*(s===1?smooth(0,.35,t):1);if(h<need)h=lerp(h,need,w)}
    const bz=-(z+300);if(Math.abs(x-800)<26&&bz>10&&bz<76){const w=smooth(26,17,Math.abs(x-800))*smooth(10,19,bz)*smooth(76,68,bz);h=Math.max(h,lerp(h,62.5,w))}
    H[k]=h;AUX[k*4]=clamp(mud,0,1)*255}
  // selva y pendiente
  for(let j=1;j<RES-1;j++)for(let i=1;i<RES-1;i++){const k=j*RES+i,h=H[k];const sl=Math.hypot(H[k+1]-H[k-1],H[k+RES]-H[k-RES])/(2*CELL);const x=i*CELL-HALF,z=j*CELL-HALF;
    let f=smooth(2.6,7,h)*smooth(210,120,h)*smooth(.95,.5,sl)*(.35+.65*smooth(-.18,.12,fbm(x*.006,z*.006,3,41)));if(H[k]<LAKE_Y&&Math.hypot(x+190,z-30)<100)f=0;for(const p of Object.values(POI))if(p.y!==undefined||p===POI.crash)f*=smooth(p.r*.9,p.r*1.7,Math.hypot(x-p.x,z-p.z));const[rd,,rw]=riverAt(x,z);f*=smooth(rw+1,rw+6,rd);
    AUX[k*4+1]=clamp(f,0,1)*255;AUX[k*4+3]=255}
}
export async function loadWorld(url,cb){const b=await(await fetch(url)).arrayBuffer();cb&&cb(b.byteLength);const n=RES*RES;const h=new Int16Array(b,0,n),a=new Uint8Array(b,n*2,n),f=new Uint8Array(b,n*3,n);for(let i=0;i<n;i++){H[i]=h[i]/100;AUX[i*4]=a[i];AUX[i*4+1]=f[i];AUX[i*4+3]=255}}
export function hAt(x,z){const u=clamp((x+HALF)/CELL,0,RES-1.001),v=clamp((z+HALF)/CELL,0,RES-1.001);const i=u|0,j=v|0,f=u-i,g=v-j,k=j*RES+i;const a=H[k],b=H[k+1],c=H[k+RES],d=H[k+RES+1];return f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g)}
export function nAt(x,z,out=new THREE.Vector3){const e=1.5;return out.set(hAt(x-e,z)-hAt(x+e,z),2*e,hAt(x,z-e)-hAt(x,z+e)).normalize()}
export function aux(x,z,c){const i=clamp(Math.round((x+HALF)/CELL),0,RES-1),j=clamp(Math.round((z+HALF)/CELL),0,RES-1);return AUX[(j*RES+i)*4+c]/255}
export function biome(x,z){const h=hAt(x,z);if(h<-.4)return h>-7?'arrecife':'mar';if(aux(x,z,0)>.6&&h<5)return'pantano';if(h<4)return'playa';if(h>170)return'cumbre';if(nAt(x,z).y<.72)return'roca';return aux(x,z,1)>.45?'selva':h>90?'montaña':'claro'}
// agua dulce: devuelve nivel de agua en un punto o -99
export function freshAt(x,z){const ld=Math.hypot(x+190,(z-30)*1.12);if(ld<112&&hAt(x,z)<LAKE_Y)return LAKE_Y;const[d,l,w]=riverAt(x,z);if(d<w+4&&hAt(x,z)<l)return l;if(Math.hypot(x+560,z-560)<200&&hAt(x,z)<1.25)return 1.25;return-99}
export function flowAt(x,z){let b=1e9,o=[0,0];for(let i=0;i<RIV.length-1;i++){const[d]=segD(x,z,RIV[i],RIV[i+1]);if(d<b){b=d;const dx=RIV[i+1][0]-RIV[i][0],dz=RIV[i+1][1]-RIV[i][1],l=Math.hypot(dx,dz);const s=clamp((RIV[i][2]-RIV[i+1][2])/l*18+.5,.4,3);o=b<RIV[i][3]+3?[dx/l*s,dz/l*s]:[0,0]}}return o}
// ---- interiores
export function caveAt(x,z){let best=null;for(const c of CAVES)for(let i=0;i<c.pts.length-1;i++){const[d,t]=segD(x,z,c.pts[i],c.pts[i+1]);const a=c.pts[i],b=c.pts[i+1],w=lerp(a[3],b[3],t);if(d<w+1.5&&(!best||d/w<best.d/best.w))best={d,t,w,y:lerp(a[2],b[2],t),h:lerp(a[4],b[4],t),c,i,a,b}}return best}
export function roomAt(x,z,m=0){for(const r of ROOMS)if(x>r.x0+m&&x<r.x1-m&&z>r.z0+m&&z<r.z1-m)return r;return null}
export const roomY=(r,x,z)=>r.ramp?lerp(r.y,B0[2],clamp((z-r.z0-2)/(r.z1-r.z0-5),0,1)):r.y;
/** Interior en (x,y,z): {y piso, top techo, kind} o null si está sobre el terreno */
export function interior(x,y,z){const h=hAt(x,z);const r=roomAt(x,z);if(r){const f=roomY(r,x,z);if(h>f-.2&&y<Math.min(h-.25,f+r.h+1)||(r.ramp&&y<h+.6&&f<h-.02))return{y:f,top:f+r.h,kind:'bunker',r}}
  const c=caveAt(x,z);if(c&&c.d<c.w+.6&&h>c.y-.3&&(h>c.y+c.h?y<h-1.2:y<c.y+c.h))return{y:c.y+caveFloor(x,z,c),top:c.y+c.h,kind:'cueva',c};return null}
const caveFloor=(x,z,c)=>noise2(x*.5,z*.5,9)*.12+Math.pow(clamp(c.d/c.w,0,1),4)*.5;
// ---- colisiones estáticas
export const solids=[];const GRID=16,sg=new Map();
export function addSolid(s){s.c=Math.cos(s.yaw||0);s.s=Math.sin(s.yaw||0);solids.push(s);const r=s.r||Math.hypot(s.hx,s.hz);s.R=r;for(let i=Math.floor((s.x-r)/GRID);i<=Math.floor((s.x+r)/GRID);i++)for(let j=Math.floor((s.z-r)/GRID);j<=Math.floor((s.z+r)/GRID);j++){const k=i+','+j;let a=sg.get(k);a||sg.set(k,a=[]);a.push(s)}return s}
export function rmSolid(s){const i=solids.indexOf(s);if(i>=0)solids.splice(i,1);for(const a of sg.values()){const k=a.indexOf(s);if(k>=0)a.splice(k,1)}}
const cellS=(x,z)=>sg.get(Math.floor(x/GRID)+','+Math.floor(z/GRID))||[];
const local=(s,x,z)=>{const dx=x-s.x,dz=z-s.z;return[dx*s.c-dz*s.s,dx*s.s+dz*s.c]};
const topAt=(s,lz)=>s.ramp?lerp(s.y0+s.ramp[0],s.y0+s.ramp[1],clamp((lz+s.hz)/(2*s.hz),0,1)):s.y1;
/** Altura del suelo pisable cerca de y */
export function ground(x,z,y=1e4,step=.55){const it=interior(x,y,z);let g=it?it.y:hAt(x,z);for(const s of cellS(x,z)){if(s.nowalk)continue;if(s.r){if(s.y1<=y+step&&s.y1>g&&Math.hypot(x-s.x,z-s.z)<s.r)g=s.y1;continue}const[a,b]=local(s,x,z);if(Math.abs(a)<s.hx&&Math.abs(b)<s.hz){const t=topAt(s,b);if(t<=y+step&&t>g)g=t}}return g}
/** Empuja un cilindro fuera de los obstáculos */
export function collide(p,r,hgt=1.7,step=.5){let hit=null;
  for(const s of cellS(p.x,p.z)){if(s.ghost||s.y1!==undefined&&(s.y1<=p.y+step||s.y0>=p.y+hgt))continue;if(s.r){const dx=p.x-s.x,dz=p.z-s.z,d=Math.hypot(dx,dz),m=s.r+r;if(d<m&&d>1e-4){p.x=s.x+dx/d*m;p.z=s.z+dz/d*m;hit=s}continue}
    if(s.ramp)continue;const[a,b]=local(s,p.x,p.z);const ox=s.hx+r-Math.abs(a),oz=s.hz+r-Math.abs(b);if(ox>0&&oz>0){let la=a,lb=b;if(ox<oz)la=Math.sign(a||1)*(s.hx+r);else lb=Math.sign(b||1)*(s.hz+r);p.x=s.x+la*s.c+lb*s.s;p.z=s.z-la*s.s+lb*s.c;hit=s}}
  return hit}
/** Restringe el movimiento dentro de cuevas y búnker */
export function confine(p,ox,oz){const it=interior(ox,p.y+.3,oz);if(!it)return;if(it.kind==='bunker'){if(roomAt(p.x,p.z,.35))return;const out=it.r.ramp&&p.z>it.r.z1-1;if(out&&Math.abs(p.x-800)<1.7)return;const ok=(x,z)=>ROOMS.some(r=>x>r.x0+.35&&x<r.x1-.35&&z>r.z0-.6&&z<r.z1+.6)&&roomAt(x,z);if(ok(p.x,p.z))return;if(ok(p.x,oz)){p.z=oz;return}if(ok(ox,p.z)){p.x=ox;return}p.x=ox;p.z=oz}
  else{const c=caveAt(p.x,p.z)||it.c;const m=c.w-.55;const first=c.i===0&&c.t<=0;if(c.d>m&&!first){const px=lerp(c.a[0],c.b[0],c.t),pz=lerp(c.a[1],c.b[1],c.t);const dx=p.x-px,dz=p.z-pz,d=Math.hypot(dx,dz)||1;p.x=px+dx/d*m;p.z=pz+dz/d*m}}}
// rayo contra terreno (para cámara y apuntar)
export function rayGround(o,d,max=8,st=.25){for(let t=st;t<max;t+=st){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;if(y<ground(x,z,y+.6,.1))return t-st*.5}return max}

// ---------- malla del terreno
const tl=new THREE.TextureLoader;const loadImg=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=u});
export async function texArray(names,size,srgb){const cv=document.createElement('canvas');cv.width=cv.height=size;const cx=cv.getContext('2d',{willReadFrequently:true});const data=new Uint8Array(size*size*4*names.length);const im=await Promise.all(names.map(loadImg));im.forEach((m,i)=>{cx.drawImage(m,0,0,size,size);data.set(cx.getImageData(0,0,size,size).data,i*size*size*4)});
  const t=new THREE.DataArrayTexture(data,size,size,names.length);t.format=THREE.RGBAFormat;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
export const TU={uT:{value:0},uSea:{value:0},uWetG:{value:0},uDark:{value:0},uCau:{value:1}};
export class Terrain{
  constructor(scene,q){this.scene=scene;this.chunks=new Map();this.CH=96;this.view=q.view;this.queue=[];this.group=new THREE.Group;scene.add(this.group)}
  async init(size){
    const D=await texArray([0,1,2,3,4,5].map(i=>`assets/tex/t${i}_d.jpg`),size,true),N=await texArray([0,1,2,3,4,5].map(i=>`assets/tex/t${i}_n.jpg`),size,false);
    const A=new THREE.DataTexture(AUX,RES,RES);A.minFilter=A.magFilter=THREE.LinearFilter;A.needsUpdate=true;
    // normales globales para que no haya costuras entre LOD
    const nd=new Uint8Array(RES*RES*4);for(let j=0;j<RES;j++)for(let i=0;i<RES;i++){const k=j*RES+i;const l=H[j*RES+Math.max(0,i-1)],r=H[j*RES+Math.min(RES-1,i+1)],u=H[Math.max(0,j-1)*RES+i],d=H[Math.min(RES-1,j+1)*RES+i];const nx=l-r,nz=u-d,ny=2*CELL,il=1/Math.hypot(nx,ny,nz);nd[k*4]=(nx*il*.5+.5)*255;nd[k*4+1]=(ny*il*.5+.5)*255;nd[k*4+2]=(nz*il*.5+.5)*255;nd[k*4+3]=255}
    const G=new THREE.DataTexture(nd,RES,RES);G.minFilter=G.magFilter=THREE.LinearFilter;G.needsUpdate=true;
    const seg=[];for(const c of CAVES){const a=c.pts;for(let i=0;i<2;i++)seg.push([new THREE.Vector4(a[i][0],a[i][1],a[i+1][0],a[i+1][1]),new THREE.Vector4(a[i][2],a[i+1][2],a[i][3]*.93,a[i][4]*.86)])}
    const m=this.mat=new THREE.MeshStandardMaterial({roughness:.95,metalness:0});m.shadowSide=THREE.DoubleSide;
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,TU,{tD:{value:D},tN:{value:N},tA:{value:A},tG:{value:G},uSeg:{value:seg.map(x=>x[0])},uSeh:{value:seg.map(x=>x[1])}});
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
        precision highp sampler2DArray;varying vec3 vW;uniform sampler2DArray tD,tN;uniform sampler2D tA,tG;uniform vec4 uSeg[${seg.length}],uSeh[${seg.length}];uniform float uT,uSea,uWetG,uDark,uCau;
        float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
        float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
        float caus(vec2 p,float t){vec2 q=p;float c=0.;for(int i=0;i<3;i++){q+=vec2(sin(q.y*1.7+t+float(i)*2.),cos(q.x*1.5-t*1.1))*.55;c+=1.-abs(sin(q.x+q.y*.6));q=q*1.3+1.7;}return pow(clamp(c/3.,0.,1.),5.)*3.2;}
        vec4 lay(float l,vec2 uv){vec4 a=texture(tD,vec3(uv,l));vec2 u2=uv*.27+n2(uv*.35)*.3;vec4 b=texture(tD,vec3(u2,l));return mix(a,b,.42);}
        vec3 gW;float gA;float gR;`)
      .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
        for(int i=0;i<${seg.length};i++){vec4 a=uSeg[i],b=uSeh[i];vec2 e=a.zw-a.xy,p=vW.xz-a.xy;float t=clamp(dot(p,e)/dot(e,e),0.,1.);float d=length(p-e*t)/b.z,fy=mix(b.x,b.y,t);float yy=(vW.y-fy)/b.w;if(d<1.&&yy<1.&&yy>-.12&&(yy>.02||t>.12)&&d*d+max(yy,0.)*max(yy,0.)<1.)discard;}
        if(abs(vW.x-800.)<2.&&vW.z>-316.&&vW.z<-297.5)discard;`)
      .replace('#include <map_fragment>',`
        vec2 guv=(vW.xz+${HALF.toFixed(1)}+${(CELL/2).toFixed(3)})/${(SIZE+CELL).toFixed(3)};vec4 ax=texture2D(tA,guv);gW=normalize(texture2D(tG,guv).xyz*2.-1.);
        vec2 p=vW.xz;float n1=n2(p*.11),n3=n2(p*.6)*.6+n2(p*1.9)*.4;float sl=gW.y;float hh=vW.y+(n1-.5)*2.4;
        float rock=smoothstep(.80,.66,sl+(n3-.5)*.16);float sand=smoothstep(4.6,2.2,hh)*(1.-ax.r*.85);float jung=ax.g;
        float peb=smoothstep(.62,.78,n2(p*.045+9.))*sand+smoothstep(150.,230.,hh)*.8;float mud=ax.r*(1.-rock);
        vec4 cs=lay(0.,p*.36);cs.rgb=pow(cs.rgb,vec3(.78))*vec3(1.72,1.62,1.45);vec4 cf=lay(1.,p*.3);cf.rgb*=vec3(.78,.9,.72);vec4 cg=lay(2.,p*.33);cg.rgb*=vec3(.72,.98,.58);vec4 cm=lay(4.,p*.3);vec4 cp=lay(5.,p*.33);cp.rgb=pow(cp.rgb,vec3(.85))*vec3(1.95,1.86,1.7);
        vec3 bw=pow(abs(gW),vec3(5.));bw/=bw.x+bw.y+bw.z;vec4 cr=lay(3.,vW.zy*.11)*bw.x+lay(3.,vW.xz*.11)*bw.y+lay(3.,vW.xy*.11)*bw.z;float lr=dot(cr.rgb,vec3(.333));cr.rgb=mix(vec3(lr),cr.rgb,.22)*vec3(1.02,1.,.95)*1.5;cr.rgb=mix(cr.rgb,cr.rgb*vec3(.55,.72,.4),smoothstep(.45,.75,n1)*smoothstep(8.,30.,vW.y)*(1.-smoothstep(120.,200.,vW.y)));
        vec4 c=mix(cg,cf,smoothstep(.25,.6,jung+(n3-.5)*.35));c=mix(c,cp,clamp(peb*1.1-sand,0.,1.));c=mix(c,mix(cs,cp,smoothstep(.2,.8,peb)*.6),smoothstep(.3,.7,sand+(n3-.5)*.25));c=mix(c,cm,smoothstep(.25,.65,mud+(n3-.5)*.3));c=mix(c,cr,smoothstep(.35,.65,rock+(n3-.5)*.2));
        c.rgb*=.86+.28*n2(p*.018);
        float wl=uSea+.55+n1*.5;float wet=max(smoothstep(wl+.55,wl-.25,vW.y),max(uWetG*.8,mud*.55));wet*=step(vW.y,200.);
        float und=smoothstep(uSea+.05,uSea-.5,vW.y);diffuseColor.rgb*=c.rgb*mix(1.,.55,wet*(1.-und*.5));
        gR=mix(.94,mix(.42,.18,mud*smoothstep(.55,.7,n1)),wet*(1.-rock*.3));gA=mix(1.,.72,jung);`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;')
      .replace('#include <normal_fragment_maps>',`{vec2 q=vW.xz;float li=sand>.5?0.:mud>.45?4.:jung>.4?1.:2.;float sc=sand>.5?.36:.3;vec3 dn=texture(tN,vec3(q*sc,li)).xyz*2.-1.;vec3 wn;
        if(rock>.45){vec3 a=texture(tN,vec3(vW.zy*.11,3.)).xyz*2.-1.,b=texture(tN,vec3(vW.xz*.11,3.)).xyz*2.-1.,c2=texture(tN,vec3(vW.xy*.11,3.)).xyz*2.-1.;wn=normalize(gW+(vec3(0.,a.y,a.x)*bw.x+vec3(b.x,0.,-b.y)*bw.y+vec3(c2.x,c2.y,0.)*bw.z)*1.1);}
        else wn=normalize(vec3(gW.x+dn.x*.95,gW.y,gW.z-dn.y*.95));
        float rip=sand*(1.-und)*.0;if(und>.1&&sand>.3){float w=sin(q.x*5.+q.y*3.+n1*9.);wn=normalize(wn+vec3(w*.16,0.,w*.09));}
        normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`)
      .replace('#include <aomap_fragment>',`reflectedLight.indirectDiffuse*=gA;
        if(und>0.&&uCau>0.){float dp=uSea-vW.y;reflectedLight.directDiffuse*=1.+(caus(vW.xz*.55+vW.y*.2,uT*1.1)-.55)*und*exp(-dp*.11)*uCau;}`)};
    this.idx={};for(const n of[8,16,32,64])this.idx[n]=this.index(n)}
  index(n){const a=[],w=n+1;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*w+i;a.push(k,k+w,k+1,k+1,k+w,k+w+1)}const b=w*w;const sk=(e)=>{for(let i=0;i<n;i++){const p=e(i),q=e(i+1),pp=b+sk.o+i,qq=pp+1;a.push(p,q,pp,q,qq,pp,p,pp,q,q,pp,qq)}sk.o+=w};sk.o=0;sk(i=>i);sk(i=>n*w+i);sk(i=>i*w);sk(i=>i*w+n);return new THREE.BufferAttribute(new Uint16Array(a),1)}
  build(cx,cz,n){const S=this.CH,w=n+1,x0=cx*S-HALF,z0=cz*S-HALF;const P=new Float32Array((w*w+4*w)*3);let k=0,mn=1e9,mx=-1e9;for(let j=0;j<w;j++)for(let i=0;i<w;i++){const x=x0+S*i/n,z=z0+S*j/n,h=hAt(x,z);P[k++]=x;P[k++]=h;P[k++]=z;mn=Math.min(mn,h);mx=Math.max(mx,h)}
    const dp=S/n*1.2+1;const sk=f=>{for(let i=0;i<w;i++){const q=f(i)*3;P[k++]=P[q];P[k++]=P[q+1]-dp;P[k++]=P[q+2]}};sk(i=>i);sk(i=>n*w+i);sk(i=>i*w);sk(i=>i*w+n);
    const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(this.idx[n]);const N=new Float32Array(P.length);for(let i=1;i<N.length;i+=3)N[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(x0+S/2,(mn+mx)/2,z0+S/2),Math.hypot(S*.71,(mx-mn)/2+dp));const m=new THREE.Mesh(g,this.mat);m.receiveShadow=true;m.castShadow=n>=32;m.matrixAutoUpdate=false;return m}
  // transmisión por distancia: crea, cambia de LOD y descarta fragmentos
  update(px,pz,budget=2){const S=this.CH,N=SIZE/S;const need=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const dx=Math.max(Math.abs(px-(i*S-HALF+S/2))-S/2,0),dz=Math.max(Math.abs(pz-(j*S-HALF+S/2))-S/2,0),d=Math.hypot(dx,dz);const k=i+j*N,c=this.chunks.get(k);if(d>this.view){if(c&&d>this.view+100){this.group.remove(c.m);c.m.geometry.dispose();this.chunks.delete(k)}continue}
      const n=d<60?64:d<200?32:d<620?16:8;if(!c||c.n!==n)need.push([d+(c?200:0),i,j,k,n])}
    need.sort((a,b)=>a[0]-b[0]);for(const[,i,j,k,n]of need.slice(0,budget)){const c=this.chunks.get(k);const m=this.build(i,j,n);this.group.add(m);if(c){this.group.remove(c.m);c.m.geometry.dispose()}this.chunks.set(k,{m,n})}return need.length}
}
// ---- mallas de cueva
export function caveMesh(mat){const g=new THREE.Group;for(const c of CAVES){const cu=new THREE.CatmullRomCurve3(c.pts.map(p=>new THREE.Vector3(p[0],p[2],p[1])));
    const P=[],I=[],U=[];const seg=[];for(let i=0;i<c.pts.length-1;i++){const a=c.pts[i],b=c.pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/1.3);for(let k=0;k<n;k++)seg.push([a,b,k/n])}seg.push([c.pts.at(-2),c.pts.at(-1),1]);
    const R=30;let id=0;for(const[a,b,t]of seg){const x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t),y=lerp(a[2],b[2],t),w=lerp(a[3],b[3],t),h=lerp(a[4],b[4],t);let dx=b[0]-a[0],dz=b[1]-a[1];const i0=c.pts.indexOf(a);const nb=c.pts[i0+2],pb=c.pts[i0-1];if(nb&&t>.5){const q=(t-.5);dx=lerp(dx,nb[0]-b[0],q);dz=lerp(dz,nb[1]-b[1],q)}if(pb&&t<.5){const q=.5-t;dx=lerp(dx,a[0]-pb[0],q);dz=lerp(dz,a[1]-pb[1],q)}const l=Math.hypot(dx,dz);const nx=-dz/l,nz=dx/l;
      for(let r=0;r<=R;r++){const an=r/R*Math.PI*2;const cs=Math.cos(an),sn=Math.sin(an);let o=cs*w*1.08,u=sn>0?sn*h:sn*.5;const X=x+nx*o,Z=z+nz*o;const nn=(noise2(X*.55+sn*2,Z*.55+u*.6,17)*.55+noise2(X*1.7,Z*1.7+u*1.8,18)*.22);if(sn>-.05){o*=1+nn*.2;u*=1+nn*.16}else u=noise2(X*.5,Z*.5,9)*.12+Math.pow(clamp(Math.abs(cs),0,1),4)*.5-.02;P.push(x+nx*o,y+u,z+nz*o);U.push(r/R*6,id*.4)}
      if(id>0)for(let r=0;r<R;r++){const p=(id-1)*(R+1)+r,q=p+R+1;I.push(p,p+1,q,q,p+1,q+1)}id++}
    // cierre del fondo
    const e=c.pts.at(-1);const ce=P.length/3;const la=(id-1)*(R+1);const d=c.pts.at(-2),L=Math.hypot(e[0]-d[0],e[1]-d[1]);const ex=(e[0]-d[0])/L,ez=(e[1]-d[1])/L;for(let k=1;k<=4;k++){const s=Math.cos(k/4*1.5),f=Math.sin(k/4*1.5)*e[3]*.6;for(let r=0;r<=R;r++){const q=(la+r)*3;P.push(e[0]+(P[q]-e[0])*s+ex*f,e[2]+(P[q+1]-e[2])*(P[q+1]>e[2]+.6?s*.6+.4*s:1),e[1]+(P[q+2]-e[1])*s+ez*f);U.push(r/R*6,(id+k)*.4)}const b0=k===1?la:ce+(k-2)*(R+1),b1=ce+(k-1)*(R+1);for(let r=0;r<R;r++)I.push(b0+r,b0+r+1,b1+r,b1+r,b0+r+1,b1+r+1)}
    const ge=new THREE.BufferGeometry;ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));ge.setIndex(I);ge.computeVertexNormals();const m=new THREE.Mesh(ge,mat);m.receiveShadow=true;g.add(m)}return g}
