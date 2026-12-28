'use strict';
/* Texturas PBR generadas en la GPU: albedo + (normal.xy, altura, rugosidad), todas repetibles */
const TEX_GLSL=`
precision highp float;varying vec2 vUv;uniform int uType;uniform vec3 uA,uB,uC;uniform float uSeed;
vec2 hh(vec2 p,float P){p=mod(p,P)+uSeed;vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy);}
float gn(vec2 p,float P){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
 #define G(o) dot(hh(i+o,P)*2.-1.,f-o)
 return mix(mix(G(vec2(0,0)),G(vec2(1,0)),u.x),mix(G(vec2(0,1)),G(vec2(1,1)),u.x),u.y);}
float fb(vec2 u,float P,int o){float s=0.,a=.5;for(int i=0;i<8;i++){if(i>=o)break;s+=a*gn(u*P,P);P*=2.;a*=.5;}return s;}
float rid(vec2 u,float P,int o){float s=0.,a=.5;for(int i=0;i<8;i++){if(i>=o)break;s+=a*(1.-abs(gn(u*P,P))*2.);P*=2.;a*=.5;}return s;}
vec4 vor(vec2 u,float P){vec2 p=u*P,i=floor(p),f=fract(p);float d1=9.,d2=9.;vec2 id;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=hh(i+g,P);float d=length(g+o*.85-f);if(d<d1){d2=d1;d1=d;id=o;}else if(d<d2)d2=d;}return vec4(d1,d2,id);}
// piedra angulosa: polígono convexo con caras inclinadas → altura, borde, tono, id
vec4 stn(vec2 u,float P,float dens,float sz){vec2 p=u*P,i=floor(p),f=fract(p);vec4 b=vec4(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=hh(i+g,P),q=hh(i+g+37.,P);if(q.x>dens)continue;vec2 d=f-g-(.15+o*.7);float rr=sz*(.45+.75*q.y*q.y),a0=o.x*6.283;d=mat2(cos(a0),sin(a0),-sin(a0),cos(a0))*d;d.y*=1.+q.y*.6;float m=0.;for(int k=0;k<6;k++){float a=float(k)*1.0472+(fract(q.x*float(k*7+3))-.5)*.75;m=max(m,dot(d,vec2(cos(a),sin(a)))*(.88+.3*fract(o.y*float(k*5+2))));}
  float e=1.-m/rr;if(e<=0.)continue;float tl=.62+dot(d/rr,vec2(cos(o.y*40.),sin(o.y*40.)))*.34;float h=min(smoothstep(0.,.3,e)*tl,tl)*(.55+.45*q.y);if(h>b.x)b=vec4(h,smoothstep(0.,.16,e),o.y,q.y);}return b;}
vec4 surf(vec2 u){ // rgb albedo lineal, a altura
 vec3 c;float h;
 if(uType==0){ // hierba
  vec2 w=u+.02*vec2(fb(u+.3,8.,4),fb(u+.7,8.,4));
  float a=rid(w*vec2(1.,1.),48.,3),b=fb(w,12.,6),s=rid(vec2(w.x+w.y,w.y),64.,2);
  h=a*.45+s*.35+b*.4;c=mix(uA,uB,smoothstep(.1,.8,h));c=mix(c,uC,smoothstep(.12,.4,fb(u+.5,6.,6))*.6);c*=.55+.7*h;
 }else if(uType==1){ // roca
  vec2 w=u+.05*vec2(fb(u,4.,5),fb(u+.5,4.,5));
  float r=rid(w,5.,7),st=fb(vec2(u.x*.25+w.x*.75,w.y),10.,6);vec4 v=vor(w,7.);float cr=smoothstep(0.,.09,v.y-v.x);
  h=r*.55+st*.3+v.z*.22;h*=mix(.55,1.,cr);c=mix(uA,uB,smoothstep(.2,.85,h));c=mix(c,uC,smoothstep(.05,.35,fb(u+.2,6.,5))*.5);c*=mix(.45,1.,cr)*(.7+.5*fb(u,32.,4)+.2*h);
 }else if(uType==2){ // grava
  float b=fb(u,6.,7),fi=fb(u,90.,4);vec2 w=u+.0035*vec2(fb(u+.2,40.,4),fb(u+.6,40.,4));vec4 v1=stn(w,15.,.34,.42),v2=stn(w+.31,38.,.5,.46),v3=stn(w+.62,88.,.72,.5);
  h=.24+b*.42+fi*.1+max(v1.x*.5,max(v2.x*.26,v3.x*.12));
  c=mix(uA,uB,clamp(.5+b*1.3+fi*.35,0.,1.));c*=.86+fi*.5;
  c=mix(c,mix(uA,uC,v3.z)*(.75+.5*v3.w),v3.y*.6);c=mix(c,mix(uB,uC,v2.z)*(.62+.6*v2.w+fi*.5),v2.y*.85);c=mix(c,mix(uA*1.1,uC,v1.z)*(.6+.6*v1.w+fi*.7),v1.y);
  float gap=max(v1.y,v2.y);c*=.7+.55*clamp(h,0.,1.)+.08*gap;
 }else if(uType==3){ // hojarasca
  float b=fb(u,8.,7);vec4 v=vor(u+.05*vec2(b),30.),v2=vor(u+.4,70.);
  h=.4+b*.5+(1.-v.x)*.25*v.z;c=mix(uA,uB,.5+b);c=mix(c,uC*(.5+v.w),smoothstep(.5,.15,v.x)*step(.45,v.z)*.8);c=mix(c,uB*(.4+v2.w),smoothstep(.45,.1,v2.x)*.4);c*=.5+.7*h;
 }else if(uType==4){ // arena
  float w=fb(u,3.,5);float r=sin((u.y*18.+w*2.6)*6.2832)*.5+.5;float g=fb(u,96.,3);
  h=.35+pow(r,1.6)*.3+w*.25+g*.12;c=mix(uA,uB,h);c=mix(c,uC,smoothstep(.0,.4,w)*.4);c*=.86+g*.35;
 }else{ // nieve
  float w=fb(u,3.,6),g=fb(u,80.,3);h=.5+w*.6+g*.1+rid(u,9.,4)*.1;c=mix(uA,uB,clamp(h,0.,1.));c=mix(c,uC,smoothstep(.15,.45,-w)*.4);
 }
 return vec4(max(c,0.),clamp(h,0.,1.4));
}
void main(){
#if PASS==0
 gl_FragColor=surf(vUv);
#else
 gl_FragColor=vec4(0);
#endif
}`;
const NRM_GLSL=`precision highp float;varying vec2 vUv;uniform sampler2D tH;uniform float uPx,uStr,uR0,uR1;
void main(){float h=texture2D(tH,vUv).a,a=0.;
 #define T(x,y) texture2D(tH,fract(vUv+vec2(x,y)*uPx)).a
 float dx=(T(1,0)-T(-1,0))*2.+T(1,1)-T(-1,1)+T(1,-1)-T(-1,-1),dy=(T(0,1)-T(0,-1))*2.+T(1,1)-T(1,-1)+T(-1,1)-T(-1,-1);
 vec3 n=normalize(vec3(-dx*uStr,-dy*uStr,1.));
 for(int i=0;i<8;i++){float t=float(i)*.7854;a+=max(T(cos(t)*6.,sin(t)*6.)-h,0.);}
 gl_FragColor=vec4(n.xy*.5+.5,clamp(h*.72*(1.-a*.25),0.,1.),mix(uR0,uR1,clamp(h,0.,1.)));}`;

function makeSurface(r,type,cols,o={}){
  const S=o.size||1024,opt={type:THREE.HalfFloatType,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,depthBuffer:false,magFilter:THREE.LinearFilter,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true};
  const A=new THREE.WebGLRenderTarget(S,S,opt),N=new THREE.WebGLRenderTarget(S,S,opt);
  const an=Math.min(o.aniso||8,r.capabilities.getMaxAnisotropy());A.texture.anisotropy=N.texture.anisotropy=an;
  const m=fsMat(TEX_GLSL,{uType:{value:type},uA:{value:hex(cols[0])},uB:{value:hex(cols[1])},uC:{value:hex(cols[2])},uSeed:{value:o.seed||3}},{PASS:0});
  pass(r,m,A);
  const n=fsMat(NRM_GLSL,{tH:{value:A.texture},uPx:{value:1/S},uStr:{value:(o.str||1.6)*S/1024},uR0:{value:o.r0??.95},uR1:{value:o.r1??.8}});
  pass(r,n,N);m.dispose();n.dispose();r.setRenderTarget(null);
  return {a:A.texture,n:N.texture,dispose(){A.dispose();N.dispose()}};
}

/* Texturas de lienzo */
function canvasTex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function pineTex(){return canvasTex(256,256,(g,w,h)=>{const r=RNG(5);g.lineCap='round';
  for(let l=0;l<3;l++)for(let i=0;i<46;i++){const x=i/46*w*.97,side=i%2?1:-1,L=(1-x/w)*h*.44*(.75+r()*.35)+8,a=.95-.25*r();
    const ex=x+Math.cos(a)*L*.75,ey=h/2+side*Math.sin(a)*L;
    g.strokeStyle=`rgb(${60+l*22+r()*20|0},${88+l*26+r()*24|0},${50+l*12+r()*14|0})`;g.lineWidth=2;
    g.beginPath();g.moveTo(x,h/2);g.lineTo(ex,ey);g.stroke();
    for(let k=0;k<13;k++){const t=k/13,px=lerp(x,ex,t),py=lerp(h/2,ey,t),n=11+r()*8;g.lineWidth=2.2;
      g.beginPath();g.moveTo(px,py);g.lineTo(px+n*.9,py+side*n*.35*(r()*2-.4));g.moveTo(px,py);g.lineTo(px+n*.4,py-side*n*.8);g.stroke()}}
  g.strokeStyle='#4a3523';g.lineWidth=5;g.beginPath();g.moveTo(0,h/2);g.lineTo(w*.9,h/2);g.stroke()})}
function leafTex(){return canvasTex(256,256,(g,w,h)=>{const r=RNG(9);
  for(let i=0;i<230;i++){const a=r()*6.28,d=Math.sqrt(r())*w*.4,x=w/2+Math.cos(a)*d,y=h/2+Math.sin(a)*d,s=9+r()*9,b=130+i/230*100+r()*25|0;
    g.save();g.translate(x,y);g.rotate(r()*6.28);g.fillStyle=`rgb(${b},${b},${b*.9|0})`;g.beginPath();g.moveTo(-s,0);g.quadraticCurveTo(0,-s*.75,s,0);g.quadraticCurveTo(0,s*.75,-s,0);g.fill();g.strokeStyle='rgba(0,0,0,.18)';g.beginPath();g.moveTo(-s,0);g.lineTo(s,0);g.stroke();g.restore()}})}
