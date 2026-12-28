'use strict';
/* Cadena de post-procesado HDR */
const AOVOL_FS=`precision highp float;varying vec2 vUv;uniform sampler2D tD,tSh;uniform mat4 uIVP,uSM,uP,uIP;uniform vec3 uCam,uS,uHP,uHD;uniform float uDen,uK,uHI,uTime,uSunUp;uniform vec2 uPx;
#include <packing>
${NOISE_GLSL}
vec3 vp(vec2 u){vec4 p=uIP*vec4(vec3(u,texture2D(tD,u).r)*2.-1.,1.);return p.xyz/p.w;}
void main(){float z=texture2D(tD,vUv).r;vec4 w=uIVP*vec4(vec3(vUv,z)*2.-1.,1.);vec3 P=w.xyz/w.w,r=P-uCam;float L=length(r);vec3 d=r/L;float j=ign(floor(gl_FragCoord.xy));
 float ao=1.;
#if AO>0
 vec3 v=vp(vUv);
 if(z<1.&&-v.z<90.){vec3 a=vp(vUv+vec2(uPx.x,0))-v,b=v-vp(vUv-vec2(uPx.x,0)),c=vp(vUv+vec2(0,uPx.y))-v,e=v-vp(vUv-vec2(0,uPx.y));
  vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));float R=.75+min(-v.z*.02,1.),s=0.;vec2 sc=vec2(uP[0][0],uP[1][1])*.5*R/-v.z;sc=min(sc,vec2(.16));
  for(int i=0;i<AO;i++){float t=(float(i)+j)/float(AO),an=float(i)*2.39996+j*6.2832;vec3 q=vp(vUv+vec2(cos(an),sin(an))*sc*t)-v;float l=dot(q,q);s+=max(dot(q,n)-.02+v.z*.0012,0.)/(l+.03)*step(l,R*R*2.2);}
  ao=clamp(1.-s*1.35*R/float(AO),0.,1.);ao=mix(ao,1.,smoothstep(50.,90.,-v.z));}
#endif
 // luz volumétrica: marcha del rayo contra el mapa de sombras real
 float D=min(L,105.),st=D/float(VOL),acc=0.,hl=0.,mu=dot(d,uS),g=.68,ph=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.25+.12;
 for(int i=0;i<VOL;i++){float t=(float(i)+j)*st;vec3 p=uCam+d*t;float de=exp(-uK*max(p.y,0.))*(.55+.9*vn(p.xz*.09+p.y*.13+uTime*vec2(.25,.1)));
  vec4 s=uSM*vec4(p,1.);vec3 c=s.xyz/s.w;float lit=1.;if(all(greaterThan(c,vec3(0.)))&&all(lessThan(c,vec3(1.))))lit=step(c.z-.0003,unpackRGBAToDepth(texture2D(tSh,c.xy)));
  acc+=lit*de;
  if(uHI>0.){vec3 h=p-uHP;float hd=length(h);float cn=smoothstep(.84,.98,dot(h/hd,uHD));hl+=cn*de/(1.+hd*hd*.05);}}
 gl_FragColor=vec4(acc*st*uDen*ph*uSunUp,ao,hl*st*uHI,1.);}`;
const BLUR_FS=`precision highp float;varying vec2 vUv;uniform sampler2D tA,tD;uniform vec2 uPx;uniform mat4 uIP;
float lz(vec2 u){float z=texture2D(tD,u).r*2.-1.;return 1./(uIP[2][3]*z+uIP[3][3]);}
void main(){float z=lz(vUv),W=0.;vec3 s=vec3(0.);for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 u=vUv+(vec2(x,y)+.5)*uPx;float w=1./(.04+abs(lz(u)-z)/max(z*.04,.001));s+=texture2D(tA,u).rgb*w;W+=w;}gl_FragColor=vec4(s/W,1.);}`;
const COMP_FS=`precision highp float;varying vec2 vUv;uniform sampler2D tC,tA,tD;uniform vec3 uSunC,uHC;uniform mat4 uIVP,uPVP;uniform float uMB,uAO,uDof;uniform vec3 uCam;uniform vec2 uPx;
${NOISE_GLSL}
float D(vec2 u){vec4 w=uIVP*vec4(vec3(u,texture2D(tD,u).r)*2.-1.,1.);return distance(w.xyz/w.w,uCam);}
vec3 S(vec2 u){vec4 c=texture2D(tC,u);vec3 a=texture2D(tA,u).rgb;float lum=dot(c.rgb,vec3(.3,.6,.1));float ao=mix(1.,a.g,uAO*(1.-smoothstep(1.5,5.,lum)));return min(c.rgb*ao+uSunC*a.r+uHC*a.b,vec3(90.));}
void main(){vec4 c0=texture2D(tC,vUv);vec3 c=S(vUv);
 if(uDof>0.){float d0=D(vUv),k0=smoothstep(uDof+2.5,uDof+26.,d0);if(k0>.01){float W=1.,j=ign(gl_FragCoord.xy)*6.283,as=uPx.y/uPx.x;for(int i=1;i<22;i++){float r=sqrt(float(i)/22.),a=float(i)*2.39996+j*.35;vec2 u=vUv+vec2(cos(a),sin(a)*as)*r*k0*.0085;float k=smoothstep(uDof+1.8,uDof+5.,D(u));vec3 s=min(S(u),vec3(14.));k*=1.+dot(s,vec3(.12));c+=s*k;W+=k;}c/=W;}}
#if MB>0
 if(uMB>0.){float z=texture2D(tD,vUv).r;vec4 w=uIVP*vec4(vec3(vUv,z)*2.-1.,1.);w/=w.w;vec4 q=uPVP*w;vec2 v=(vUv-(q.xy/q.w*.5+.5))*uMB*c0.a;float l=length(v);v*=min(1.,.055/max(l,1e-5));
  if(l>uPx.x*1.2){float W=1.;float j=ign(gl_FragCoord.xy)-.5;for(int i=0;i<MB;i++){float t=(float(i)+.5+j)/float(MB)-.5;vec2 u=clamp(vUv+v*t,vec2(.001),vec2(.999));float k=texture2D(tC,u).a+.001;c+=S(u)*k;W+=k;}c/=W;}}
#endif
 gl_FragColor=vec4(c,1.);}`;
const DOWN_FS=`precision highp float;varying vec2 vUv;uniform sampler2D tC;uniform vec2 uPx;uniform float uFirst;
vec3 T(float x,float y){vec3 c=texture2D(tC,vUv+vec2(x,y)*uPx).rgb;if(uFirst>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.8,2.6,l);c/=1.+l*.06;}return c;}
void main(){vec3 c=T(0.,0.)*.25+(T(-1.,-1.)+T(1.,-1.)+T(-1.,1.)+T(1.,1.))*.125+(T(-2.,0.)+T(2.,0.)+T(0.,2.)+T(0.,-2.))*.0625;gl_FragColor=vec4(c,1.);}`;
const UP_FS=`precision highp float;varying vec2 vUv;uniform sampler2D tC,tB;uniform vec2 uPx;uniform float uW;
void main(){vec3 c=vec3(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)c+=texture2D(tC,vUv+vec2(x,y)*uPx).rgb*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=vec4(c/16.*uW+texture2D(tB,vUv).rgb,1.);}`;
const FINAL_FS=`precision highp float;varying vec2 vUv;uniform sampler2D tC,tB;uniform vec3 uLift,uGain;uniform vec2 uPx;uniform float uExp,uGam,uSat,uCon,uTime,uBl,uSpeed,uFade,uWetL;uniform vec3 uSun;
${NOISE_GLSL}
vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
vec3 G(vec2 u){return texture2D(tC,u).rgb;}
void main(){vec2 u=vUv,q=u-.5;
 if(uWetL>.01){for(int k=0;k<2;k++){float s=k==0?9.:17.;vec2 g=u*vec2(s*1.7,s)+vec2(0.,uTime*.06*float(k));vec2 id=floor(g),f=fract(g)-.5;float r=h21(id+floor(uTime*.5+h21(id)*5.)*13.);vec2 o=vec2(h21(id+3.),h21(id+9.))-.5;vec2 d=f-o*.6;float l=length(d),a=.05+.09*r;if(r>.72)u+=d*smoothstep(a,a*.4,l)*-.05*uWetL*fract(1.-uTime*.5-h21(id)*5.);}}
 float ca=dot(q,q)*(.0025+uSpeed*.006);vec3 c=vec3(G(u+q*ca).r,G(u).g,G(u-q*ca).b);
 vec3 b4=(G(u+vec2(uPx.x,0.))+G(u-vec2(uPx.x,0.))+G(u+vec2(0.,uPx.y))+G(u-vec2(0.,uPx.y)))*.25;c=max(c+clamp(c-b4,-.12,.12)*.08,0.);
 vec3 blm=texture2D(tB,u).rgb;
 float asp=uPx.y/uPx.x,dr=vn(u*vec2(asp,1.)*34.)*vn(u*vec2(asp,1.)*11.+5.);blm*=1.+1.3*smoothstep(.3,.75,dr);c+=blm*uBl;
 if(uSun.z>0.){float vis=0.;for(int i=0;i<5;i++){vec2 o=vec2(float(i==1)-float(i==2),float(i==3)-float(i==4))*.006;vec2 sp=uSun.xy+o;if(all(greaterThan(sp,vec2(0.)))&&all(lessThan(sp,vec2(1.))))vis+=smoothstep(3.,12.,dot(G(sp),vec3(.33)));}vis*=.2*uSun.z;
  if(vis>.01){vec2 sv=uSun.xy-.5,A=vec2(asp,1.);vec3 fl=vec3(0.);float e=length((u-uSun.xy)*A);fl+=vec3(1.,.72,.4)*.05/(.12+e*e*9.);fl+=vec3(1.,.5,.2)*exp(-abs(u.y-uSun.y)*170.)*exp(-abs(u.x-uSun.x)*3.2)*.16;
   for(int i=0;i<5;i++){float fi=float(i),t=-.35-fi*.36,rd=.03+.028*mod(fi*2.3,3.);vec2 q=(u-.5-sv*t)*A;float a=atan(q.y,q.x),hx=length(q)*(1.+.06*cos(a*6.));fl+=(fi<1.5?vec3(.9,.45,.2):fi<3.5?vec3(.25,.6,.5):vec3(.4,.35,.9))*(smoothstep(rd,rd*.86,hx)*.035+smoothstep(rd*.14,0.,abs(hx-rd*.93))*.03);}c+=fl*vis*(1.+dr);}}
 c*=uExp;c*=1.-smoothstep(.25,.95,length(q*vec2(1.05,1.)))*(.42+uSpeed*.15);
 c=aces(c*1.12);
 // color grading: lift / gamma / gain, contraste en S, saturación y tono dividido
 c=c*uGain+uLift*(1.-c);c=pow(max(c,0.),vec3(1./uGam));c=pow(c,vec3(1./2.2));
 c=mix(vec3(.46),c,uCon);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uSat);c=max(c,0.);
 c+=(h21(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.01*(1.-l*.6);
 gl_FragColor=vec4(c*uFade,1.);}`;

/* Antialias FXAA + nitidez adaptativa; además escala a la resolución real de la pantalla */
const AA_FS=`precision highp float;varying vec2 vUv;uniform sampler2D tC;uniform vec2 uPx;
float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
#define T(x,y) texture2D(tC,vUv+vec2(x,y)*uPx).rgb
void main(){vec3 m=T(0.,0.),n=T(0.,1.),s=T(0.,-1.),e=T(1.,0.),w=T(-1.,0.);float a=L(T(-1.,-1.)),b=L(T(1.,-1.)),c=L(T(-1.,1.)),d=L(T(1.,1.)),k=L(m);
 float lo=min(k,min(min(a,b),min(c,d))),hi=max(k,max(max(a,b),max(c,d)));vec3 o=m;
 if(hi-lo>max(.03,hi*.09)){vec2 r=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float q=max((a+b+c+d)*.03125,.0078);r=clamp(r/(min(abs(r.x),abs(r.y))+q),-8.,8.)*uPx;
  vec3 A=.5*(texture2D(tC,vUv-r*.16667).rgb+texture2D(tC,vUv+r*.16667).rgb),B=A*.5+.25*(texture2D(tC,vUv-r*.5).rgb+texture2D(tC,vUv+r*.5).rgb);float z=L(B);o=z<lo||z>hi?A:B;}
 vec3 mn=min(m,min(min(n,s),min(e,w))),mx=max(m,max(max(n,s),max(e,w)));o=clamp(o+(o-(n+s+e+w)*.25)*.55,mn,mx);gl_FragColor=vec4(o,1.);}`;
class Post{
  constructor(r,q){this.r=r;this.q=q;
    const u=(o)=>{const x={};for(const k in o)x[k]={value:o[k]};return x},M=()=>new THREE.Matrix4(),v2=()=>new THREE.Vector2();
    this.ao=fsMat(AOVOL_FS,u({tD:null,tSh:null,uIVP:M(),uSM:M(),uP:M(),uIP:M(),uCam:V3(),uS:U.uSunDir.value,uHP:V3(),uHD:V3(0,0,1),uDen:.001,uK:.02,uHI:0,uTime:0,uSunUp:1,uPx:v2()}),{AO:q.ao,VOL:q.vol});
    this.blur=fsMat(BLUR_FS,u({tA:null,tD:null,uPx:v2(),uIP:M()}));
    this.comp=fsMat(COMP_FS,u({tC:null,tA:null,tD:null,uSunC:U.uSunCol.value,uHC:C3(1,.92,.78),uIVP:M(),uPVP:M(),uMB:0,uAO:q.ao?1:0,uDof:0,uCam:V3(),uPx:v2()}),{MB:q.mb});
    this.down=fsMat(DOWN_FS,u({tC:null,uPx:v2(),uFirst:0}));this.up=fsMat(UP_FS,u({tC:null,tB:null,uPx:v2(),uW:.85}));
    this.fin=fsMat(FINAL_FS,u({tC:null,tB:null,uLift:V3(),uGain:V3(1,1,1),uPx:v2(),uExp:1,uGam:1,uSat:1,uCon:1,uTime:0,uBl:.16,uSpeed:0,uFade:1,uWetL:0,uSun:V3()}));
    this.aa=fsMat(AA_FS,u({tC:null,uPx:v2()}));this.prevs=[M(),M()];this.vpm=M();
  }
  size(w,h){this.free();this.w=w;this.h=h;const H={type:THREE.HalfFloatType,depthBuffer:false};
    this.main=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:this.q.msaa,depthTexture:new THREE.DepthTexture(w,h,THREE.UnsignedIntType)});
    const hw=Math.max(1,w>>1),hh=Math.max(1,h>>1);this.a=new THREE.WebGLRenderTarget(hw,hh,H);this.b=new THREE.WebGLRenderTarget(hw,hh,H);this.c=new THREE.WebGLRenderTarget(w,h,H);
    this.ldr=new THREE.WebGLRenderTarget(w,h,{depthBuffer:false});this.mips=[];this.ups=[];for(let i=0,x=hw,y=hh;i<6&&Math.min(x,y)>8;i++,x>>=1,y>>=1){this.mips.push(new THREE.WebGLRenderTarget(x,y,H));this.ups.push(new THREE.WebGLRenderTarget(x,y,H))}}
  free(){if(!this.main)return;this.main.depthTexture.dispose();for(const t of[this.main,this.a,this.b,this.c,this.ldr,...this.mips,...this.ups])t.dispose()}
  grade(M){const f=this.fin.uniforms;f.uLift.value.set(...M.g.lift);f.uGain.value.set(...M.g.gain);f.uGam.value=M.g.gam;f.uSat.value=M.g.sat;f.uCon.value=M.g.con;f.uExp.value=M.exp;this.den=M.vol*.0052;this.k=M.k*1.4}
  render(scene,cam,sun,o){const r=this.r,prev=this.prevs[o.k||0];
    r.setRenderTarget(this.main);r.render(scene,cam);
    const V=this.vpm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),a=this.ao.uniforms,c=this.comp.uniforms;
    a.uIVP.value.copy(V).invert();a.tD.value=this.main.depthTexture;a.tSh.value=sun.shadow.map.texture;a.uSM.value.copy(sun.shadow.matrix);a.uP.value.copy(cam.projectionMatrix);a.uIP.value.copy(cam.projectionMatrixInverse);
    a.uCam.value.setFromMatrixPosition(cam.matrixWorld);a.uTime.value=o.t;a.uDen.value=this.den;a.uK.value=this.k;a.uHI.value=o.head;a.uHP.value.copy(o.hp);a.uHD.value.copy(o.hd);a.uPx.value.set(1/this.w,1/this.h);pass(r,this.ao,this.a);
    const b=this.blur.uniforms;b.tA.value=this.a.texture;b.tD.value=this.main.depthTexture;b.uPx.value.set(1/this.a.width,1/this.a.height);b.uIP.value.copy(cam.projectionMatrixInverse);pass(r,this.blur,this.b);
    c.tC.value=this.main.texture;c.tA.value=this.b.texture;c.tD.value=this.main.depthTexture;c.uIVP.value.copy(a.uIVP.value);c.uPVP.value.copy(o.cut?V:prev);c.uMB.value=o.mb;c.uDof.value=o.dof||0;c.uCam.value.copy(a.uCam.value);c.uPx.value.set(1/this.w,1/this.h);pass(r,this.comp,this.c);prev.copy(V);
    let src=this.c;const d=this.down.uniforms;this.mips.forEach((m,i)=>{d.tC.value=src.texture;d.uPx.value.set(1/src.width,1/src.height);d.uFirst.value=i?0:1;pass(r,this.down,m);src=m});
    const p=this.up.uniforms;for(let i=this.mips.length-2;i>=0;i--){p.tC.value=src.texture;p.tB.value=this.mips[i].texture;p.uPx.value.set(1/src.width,1/src.height);pass(r,this.up,this.ups[i]);src=this.ups[i]}
    const f=this.fin.uniforms;f.tC.value=this.c.texture;f.tB.value=src.texture;f.uTime.value=o.t;f.uSpeed.value=o.speed;f.uPx.value.set(1/this.w,1/this.h);f.uWetL.value=o.wet;f.uFade.value=o.fade;{const v=V3().copy(U.uSunDir.value).transformDirection(cam.matrixWorldInverse),p=V3().copy(U.uSunDir.value).multiplyScalar(500).add(a.uCam.value).project(cam);f.uSun.value.set(p.x*.5+.5,p.y*.5+.5,v.z<0&&Math.abs(p.x)<1.02&&Math.abs(p.y)<1.02&&!o.night?o.flare??1:0)}pass(r,this.fin,this.ldr);const x=this.aa.uniforms;x.tC.value=this.ldr.texture;x.uPx.value.set(1/this.w,1/this.h);if(o.vp)r.setViewport(...o.vp);pass(r,this.aa,null);if(o.vp)r.setViewport(0,0,innerWidth||1,innerHeight||1);
  }
}

/* Reflejos planares: se vuelve a dibujar la escena desde una cámara espejada bajo el agua, con plano de recorte oblicuo */
class Planar{
  constructor(r,scale){this.r=r;this.scale=scale;this.cam=new THREE.PerspectiveCamera();this.m=new THREE.Matrix4();this.rt=null}
  size(w,h){this.rt?.dispose();this.rt=new THREE.WebGLRenderTarget(Math.max(8,w*this.scale|0),Math.max(8,h*this.scale|0),{type:THREE.HalfFloatType})}
  render(scene,cam,hide){
    const c=this.cam,p=V3().setFromMatrixPosition(cam.matrixWorld);if(p.y<.02)return;
    const f=V3(0,0,-1).transformDirection(cam.matrixWorld),u=V3(0,1,0).transformDirection(cam.matrixWorld);
    c.position.set(p.x,-p.y,p.z);c.up.set(u.x,-u.y,u.z);c.lookAt(p.x+f.x,-p.y-f.y,p.z+f.z);c.near=cam.near;c.far=cam.far;c.updateMatrixWorld();c.projectionMatrix.copy(cam.projectionMatrix);
    this.m.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    const pl=new THREE.Plane(V3(0,1,0),.04).applyMatrix4(c.matrixWorldInverse),cp=new THREE.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant),P=c.projectionMatrix,e=P.elements;
    const q=new THREE.Vector4((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cp.multiplyScalar(2/cp.dot(q));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1;e[14]=cp.w;c.projectionMatrixInverse.copy(P).invert();
    const vis=hide.map(h=>h&&h.visible);hide.forEach(h=>{if(h)h.visible=false});this.r.setRenderTarget(this.rt);this.r.render(scene,c);hide.forEach((h,i)=>{if(h)h.visible=vis[i]});
  }
}

/* Partículas: polvo, agua, barro, humo */
class Particles{
  constructor(n){this.n=n;this.i=0;this.L=Array.from({length:n},()=>({l:0}));
    const g=this.g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,2,1,3]);
    this.A=new Float32Array(n*4);this.B=new Float32Array(n*4);this.C=new Float32Array(n*3);this.V=new Float32Array(n*3);this.cv=V3();
    for(const[k,a,s]of[['aP',this.A,4],['aC',this.B,4],['aS',this.C,3],['aV',this.V,3]]){const b=new THREE.InstancedBufferAttribute(a,s);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b)}
    const m=this.m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U},blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
      vertexShader:'attribute vec4 aP,aC;attribute vec3 aS,aV;varying vec2 q;varying vec4 c;varying vec3 s,w;varying float dz;void main(){float a=aS.x;vec4 v=viewMatrix*vec4(aP.xyz,1.);vec2 p=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy;if(aS.z>2.5){vec2 h=(viewMatrix*vec4(aV,0.)).xy;float L=length(h);h=L>.01?h/L:vec2(0.,1.);v.xy+=h*position.x*(aP.w+min(L,26.)*.017)+vec2(-h.y,h.x)*position.y*aP.w;}else v.xy+=p*aP.w;q=position.xy;c=aC;s=aS;dz=-v.z;w=(vec4(v.xyz,0.)*viewMatrix).xyz;gl_Position=projectionMatrix*v;}',
      fragmentShader:`varying vec2 q;varying vec4 c;varying vec3 s,w;varying float dz;uniform vec3 uSunCol,uAmb;${FOG_GLSL}${NOISE_GLSL}
      void main(){float r=length(q);if(r>1.&&s.z<2.5)discard;float a;vec3 l=uAmb*1.05+uSunCol*.2;
       if(s.z<.5){float n=vfbm(q*1.6+s.y*37.);a=smoothstep(1.,.15,r+(n-.5)*1.25);a*=a;
        vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);float d=dot(normalize(rt*q.x+up*q.y+.4*normalize(-w)),uSunDir);
        l=uAmb*.95+uSunCol*(.16+.17*max(d+n-.4,0.))+uSunCol*pow(max(dot(normalize(w),uSunDir),0.),4.)*.3*(1.-a*.6);}
       else if(s.z<1.5){a=smoothstep(1.,.1,r);l=uAmb*.9+uSunCol*.2;}else if(s.z<2.5)a=step(r,.8);else{a=smoothstep(1.,.1,abs(q.y))*smoothstep(1.,-.2,-q.x)*smoothstep(1.,.5,q.x);l=vec3(1.);}
       a*=c.a*smoothstep(s.z>2.5?.4:1.2,s.z>2.5?1.6:4.5,dz);if(a<.004)discard;gl_FragColor=vec4(applyFog(c.rgb*l,w),a);}`});
    this.mesh=new THREE.Mesh(g,m);this.mesh.frustumCulled=false;this.mesh.renderOrder=8;this.mesh.userData.dyn=1}
  emit(x,y,z,vx,vy,vz,size,grow,life,col,a,kind=0,g=0,drag=1.2){const p=this.L[this.i];this.i=(this.i+1)%this.n;p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.s=size;p.gr=grow;p.l=p.m=life;p.c=col;p.a=a;p.k=kind;p.g=g;p.d=drag;p.r=Math.random()*6.28;p.rv=(Math.random()-.5)*.9;p.sd=Math.random()}
  update(dt,W){let k=0;const A=this.A,B=this.B,C=this.C;for(const p of this.L){if(p.l<=0)continue;p.l-=dt;if(p.l<=0)continue;const d=Math.exp(-p.d*dt);p.vx*=d;p.vz*=d;p.vy=p.vy*d-p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s+=p.gr*dt;p.r+=p.rv*dt;if(p.g>0&&W){const h=W.ground(p.x,p.z);if(p.y<h){if(p.k<3||p.vy>-1.2){p.l=0;continue}p.y=h+.02;p.vy*=-.42;p.vx*=.7;p.vz*=.7}}
      const t=p.l/p.m,al=p.a*Math.min(1,(1-t)*9)*(p.k?Math.min(1,t*3):t*t);A[k*4]=p.x;A[k*4+1]=p.y;A[k*4+2]=p.z;A[k*4+3]=p.s;B[k*4]=p.c.r;B[k*4+1]=p.c.g;B[k*4+2]=p.c.b;B[k*4+3]=al;C[k*3]=p.r;C[k*3+1]=p.sd;C[k*3+2]=p.k;if(p.k==3){const e=this.V,o=this.cv;e[k*3]=p.vx-o.x;e[k*3+1]=p.vy-o.y;e[k*3+2]=p.vz-o.z}k++}
    this.g.instanceCount=k;this.mesh.visible=k>0;for(const a of['aP','aC','aS','aV'])this.g.attributes[a].needsUpdate=true}
}
/* Clima en GPU: 0 lluvia, 1 nieve, 2 arena, 3 motas al sol, 4 luciérnagas */
class Weather{
  constructor(){const N=this.N=3200,g=this.g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,2,1,3]);const a=new Float32Array(N*4);for(let i=0;i<N*4;i++)a[i]=Math.random();g.setAttribute('aR',new THREE.InstancedBufferAttribute(a,4));
    const m=this.m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...U,uK:{value:3},uVel:{value:V3()},uHL:{value:0},uCarV:{value:V3()}},blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
      vertexShader:`attribute vec4 aR;uniform float uTime,uK,uHL;uniform vec3 uVel,uCarV;varying vec2 q;varying vec3 w;varying float f,r;void main(){vec3 S=uK>2.5?vec3(50.,12.,50.):uK<.5?vec3(34.,18.,34.):vec3(44.,18.,44.);
       vec3 o=aR.xyz*S+uVel*uTime*(.8+.4*aR.w);if(uK>.5)o+=vec3(sin(uTime*(.6+aR.w)+aR.x*40.),sin(uTime*.7+aR.y*50.)*.5,cos(uTime*(.5+aR.y)+aR.z*40.))*(uK>2.5?1.1:.6);
       vec3 p=cameraPosition+mod(o-cameraPosition,S)-S*.5;vec4 v=viewMatrix*vec4(p,1.);vec3 rv=(viewMatrix*vec4(uVel-uCarV,0.)).xyz;vec2 dr=normalize(rv.xy+vec2(1e-4)),nd=vec2(-dr.y,dr.x);
       float wd=uK<.5?.007:uK<1.5?.022+.022*aR.w:uK<2.5?.014:uK<3.5?.012+.01*aR.w:.03,ln=uK<.5?.42:uK<1.5?clamp(length(rv)*.0035,wd,.11):uK<2.5?clamp(length(rv)*.012,wd,.5):wd;v.xy+=nd*position.x*wd+dr*position.y*ln;
       q=position.xy;r=aR.w;w=p-cameraPosition;f=smoothstep(uHL>0.?2.4:.6,uHL>0.?4.:2.,-v.z)*smoothstep(S.x*.5,S.x*.3,length(w.xz));gl_Position=projectionMatrix*v;}`,
      fragmentShader:`varying vec2 q;varying vec3 w;varying float f,r;uniform float uK,uTime,uHL;uniform vec3 uSunCol,uAmb;${FOG_GLSL}void main(){float l=length(q);float a=smoothstep(1.,.3,l)*f;vec3 c=uAmb*1.4+uSunCol*.25;
       float s=pow(max(dot(normalize(w),uSunDir),0.),5.);if(uK<.5){a=(1.-abs(q.x))*(1.-q.y*q.y)*f*.5;}else if(uK<1.5){a*=.9;float L=length(w);c+=vec3(1.,.93,.8)*uHL*pow(max(-(viewMatrix*vec4(w,0.)).z/L,0.),4.)/(1.+L*L*.012);}else if(uK<2.5){c*=vec3(1.,.66,.4);a*=.45;}else if(uK<3.5){c=uSunCol*(.12+s*1.6);a*=.12+s*.8;}else{c=vec3(1.4,2.2,.35)*3.;a*=smoothstep(.35,1.,sin(uTime*(1.+r*1.6)+r*60.));}
       if(a<.004)discard;gl_FragColor=vec4(c,a);}`});
    this.mesh=new THREE.Mesh(g,m);this.mesh.frustumCulled=false;this.mesh.renderOrder=9;this.mesh.userData.dyn=1}
  set(k){this.m.uniforms.uK.value=k;this.m.uniforms.uVel.value.set(...[[3,-17,1.5],[1.6,-1.7,.8],[13,-.6,5],[.25,-.04,.15],[.1,.02,.1]][k]);this.g.instanceCount=[2600,3000,2000,420,130][k]}
}
class Skids{
  constructor(n=1800){this.n=n;this.i=0;this.last=[null,null,null,null];const g=this.g=new THREE.BufferGeometry();this.P=new Float32Array(n*12);this.C=new Float32Array(n*4);const ix=new Uint32Array(n*6);for(let i=0;i<n;i++)ix.set([i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3],i*6);
    g.setAttribute('position',new THREE.BufferAttribute(this.P,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aA',new THREE.BufferAttribute(this.C,1).setUsage(THREE.DynamicDrawUsage));g.setIndex(new THREE.BufferAttribute(ix,1));
    this.m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{uC:{value:C3(.1,.07,.05)}},blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
      vertexShader:'attribute float aA;varying float a,d;void main(){a=aA;vec4 v=viewMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;}',fragmentShader:'uniform vec3 uC;varying float a,d;void main(){gl_FragColor=vec4(uC,a*smoothstep(90.,30.,d));}'});
    this.mesh=new THREE.Mesh(g,this.m);this.mesh.frustumCulled=false;this.mesh.renderOrder=6;this.mesh.userData.dyn=1}
  add(k,p,n,sx,sz,a){const w=.1,o=.035,c=[p.x+sx*w,p.y+o,p.z+sz*w,p.x-sx*w,p.y+o,p.z-sz*w];const l=this.last[k];if(a<.03){this.last[k]=null;return}
    if(l){const d=Math.hypot(p.x-l.x,p.z-l.z);if(d<.22)return;if(d<3){const i=this.i;this.i=(i+1)%this.n;this.P.set(l.c,i*12);this.P.set(c,i*12+6);this.C.set([l.a,l.a,a,a],i*4);const q=this.g.attributes;q.position.addUpdateRange(i*12,12);q.position.needsUpdate=true;q.aA.addUpdateRange(i*4,4);q.aA.needsUpdate=true}}this.last[k]={x:p.x,z:p.z,c,a}}
  clear(){this.C.fill(0);this.g.attributes.aA.clearUpdateRanges();this.g.attributes.aA.needsUpdate=true;this.last=[null,null,null,null]}
}
