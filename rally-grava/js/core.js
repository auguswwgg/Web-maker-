'use strict';
/* Núcleo: matemáticas, ruido procedural, uniforms compartidos y parches de shaders */
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), C3=(r,g,b)=>new THREE.Color(r,g,b);
const hex=h=>new THREE.Color(h); // sRGB -> lineal

function RNG(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* Ruido de gradiente 2D (Perlin) con semilla */
function Noise(seed){
  const r=RNG(seed),p=new Uint8Array(512),gx=new Float32Array(256),gy=new Float32Array(256);
  for(let i=0;i<256;i++){p[i]=i;const a=r()*6.28318;gx[i]=Math.cos(a);gy[i]=Math.sin(a)}
  for(let i=255;i>0;i--){const j=r()*(i+1)|0,t=p[i];p[i]=p[j];p[j]=t}
  for(let i=0;i<256;i++)p[i+256]=p[i];
  const n=(x,y)=>{
    const X=Math.floor(x),Y=Math.floor(y),fx=x-X,fy=y-Y,a=X&255,b=Y&255;
    const u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);
    const h0=p[p[a]+b],h1=p[p[a+1]+b],h2=p[p[a]+b+1],h3=p[p[a+1]+b+1];
    const n0=gx[h0]*fx+gy[h0]*fy,n1=gx[h1]*(fx-1)+gy[h1]*fy,n2=gx[h2]*fx+gy[h2]*(fy-1),n3=gx[h3]*(fx-1)+gy[h3]*(fy-1);
    return (n0+(n1-n0)*u+((n2+(n3-n2)*u)-(n0+(n1-n0)*u))*v)*1.42;
  };
  n.fbm=(x,y,o=5)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*n(x,y);x=x*2.03+17.1;y=y*2.03-9.7;a*=.5}return s};
  n.ridge=(x,y,o=5)=>{let s=0,a=.5,w=1;for(let i=0;i<o;i++){let v=1-Math.abs(n(x,y));v*=v*w;w=clamp(v*1.6,0,1);s+=a*v;x=x*2.07+31.3;y=y*2.07+11.9;a*=.5}return s};
  return n;
}

/* Uniforms compartidos por todos los materiales del mundo */
const U={
  uTime:{value:0},uSunDir:{value:V3(0,1,0)},uFogCol:{value:C3(.5,.6,.7)},uFogSun:{value:C3(1,.8,.6)},
  uFogDen:{value:.001},uFogK:{value:.02},uWet:{value:0},uSnow:{value:0},uSunCol:{value:C3(1,1,1)},uAmb:{value:C3(.4,.5,.6)},
  uCar:{value:V3()},uWind:{value:1}
};
const FOG_GLSL=`
uniform vec3 uSunDir,uFogCol,uFogSun;uniform float uFogDen,uFogK;
vec3 fogTint(vec3 d){float m=max(dot(d,uSunDir),0.);return mix(uFogCol,uFogSun,pow(m,5.)*.8);}
vec3 applyFog(vec3 c,vec3 r){float L=max(length(r),.001);float t=uFogK*r.y;
 float f=uFogDen*exp(-uFogK*max(cameraPosition.y,0.))*L*(abs(t)>.002?(1.-exp(-t))/t:1.);
 return mix(c,fogTint(r/L),1.-exp(-f));}
`;
const NOISE_GLSL=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float vfbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;

/* Sombras suaves con penumbra variable (PCSS): búsqueda de bloqueador + disco de Vogel */
const SHADOW_W=120, SHADOW_D=420;
{
  const k='shadowmap_pars_fragment',s=THREE.ShaderChunk[k];
  const a=s.indexOf('float getShadow('),end='return mix( 1.0, shadow, shadowIntensity );',b=s.indexOf(end,a);
  if(a<0||b<0)throw new Error('Versión de three.js no compatible');
  THREE.ShaderChunk[k]=s.slice(0,a)+`
  float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
    float shadow=1.0; vec3 c=shadowCoord.xyz/shadowCoord.w; c.z+=shadowBias;
    vec2 e=abs(c.xy-.5);
    if(max(e.x,e.y)<.5&&c.z<1.){
      float ang=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      float tx=1./shadowMapSize.x, zb=0., nb=0.;
      for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.)*tx*14.,t=float(i)*2.39996+ang;
        float d=unpackRGBAToDepth(texture2D(shadowMap,c.xy+vec2(cos(t),sin(t))*r)); if(d<c.z-.00022){zb+=d;nb+=1.;}}
      if(nb>0.){
        float pen=clamp((c.z-zb/nb)*${(SHADOW_D*.035/SHADOW_W).toFixed(4)},tx*1.1,tx*16.)*shadowRadius;
        shadow=0.;
        for(int i=0;i<SH_TAPS;i++){float r=sqrt((float(i)+.5)/float(SH_TAPS))*pen,t=float(i)*2.39996+ang;
          shadow+=texture2DCompare(shadowMap,c.xy+vec2(cos(t),sin(t))*r,c.z-pen*.12);}
        shadow/=float(SH_TAPS);
      }
      shadow=mix(shadow,1.,smoothstep(.42,.5,max(e.x,e.y)));
    }
    `+s.slice(b);
}
const Q={shTaps:10};

/* Parche común: niebla atmosférica + bloques de código por material */
function patch(mat,o={}){
  const key=(o.key||'base')+Q.shTaps;
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,U,o.uniforms||{});
    s.fragmentShader='#define SH_TAPS '+Q.shTaps+'\n'+s.fragmentShader;
    const F=(a,b)=>{s.fragmentShader=s.fragmentShader.replace(a,b)},Vx=(a,b)=>{s.vertexShader=s.vertexShader.replace(a,b)};
    F('#include <common>','#include <common>\n'+FOG_GLSL+'uniform float uTime,uWet,uSnow;\n'+(o.fragPars||''));
    Vx('#include <common>','#include <common>\nuniform float uTime,uWind;\n'+(o.vertPars||''));
    if(o.begin)Vx('#include <begin_vertex>','#include <begin_vertex>\n'+o.begin);
    if(o.normalV)Vx('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+o.normalV);
    if(o.map)F('#include <map_fragment>',o.map);
    if(o.color)F('#include <color_fragment>','#include <color_fragment>\n'+o.color);
    if(o.rough)F('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+o.rough);
    if(o.metal)F('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n'+o.metal);
    if(o.normal)F('#include <normal_fragment_maps>',o.normal);
    if(o.emissive)F('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+o.emissive);
    if(o.lights)F('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n'+o.lights);
    F('#include <dithering_fragment>','gl_FragColor.rgb=applyFog(gl_FragColor.rgb,(vec4(-vViewPosition,0.)*viewMatrix).xyz);\n'+(o.end||''));
  };
  mat.customProgramCacheKey=()=>key;
  return mat;
}
const FSV='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const fsGeo=new THREE.PlaneGeometry(2,2),fsCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),fsMesh=new THREE.Mesh(fsGeo);
fsMesh.frustumCulled=false;
function pass(r,mat,target){fsMesh.material=mat;const ac=r.autoClear;r.autoClear=false;r.setRenderTarget(target);r.render(fsMesh,fsCam);r.autoClear=ac}
function fsMat(frag,uniforms,defines){return new THREE.ShaderMaterial({vertexShader:FSV,fragmentShader:frag,uniforms,defines:defines||{},depthTest:false,depthWrite:false,blending:THREE.NoBlending})}
const store={get(k,d){try{const v=localStorage.getItem('grava.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('grava.'+k,JSON.stringify(v))}catch(e){}}};
