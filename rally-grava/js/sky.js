'use strict';
/* Cielo HDR procedural: se hornea a un equirectangular de 16 bits y de ahí salen el fondo y la iluminación (IBL) */
const deg=Math.PI/180;
const MOODS={
  amanecer:{name:'Amanecer',el:11,az:62,sun:'#ffcfa6',sunI:4.8,zen:'#4a7dbb',hor:'#f0cdb0',glow:'#ffb27a',glowI:1.3,ground:'#3d3a38',cov:.46,cl:'#ffd9b8',cs:'#6e7391',fog:'#aab0c0',fogS:'#ffc08a',den:.0021,k:.034,vol:1.5,env:1,exp:1,
    g:{lift:[-.004,.002,.014],gain:[1.05,.99,.95],gam:1,sat:1.08,con:1.07}},
  dia:{name:'Mediodía',el:47,az:-40,sun:'#fff2dc',sunI:5.2,zen:'#2461b4',hor:'#a9cdea',glow:'#fff0d0',glowI:.8,ground:'#4b4a42',cov:.42,cl:'#ffffff',cs:'#8c9bb2',fog:'#a8c2d8',fogS:'#e8e2cf',den:.0008,k:.014,vol:.45,env:.85,exp:.82,
    g:{lift:[0,.002,.006],gain:[1.02,1,.97],gam:1,sat:1.12,con:1.09}},
  tarde:{name:'Atardecer',el:13,az:-118,sun:'#ffc48e',sunI:6.2,zen:'#3a6cb4',hor:'#e9c6a2',glow:'#ffa45c',glowI:1.5,ground:'#4a4238',cov:.4,cl:'#ffe0c0',cs:'#8283a0',fog:'#a9b0c0',fogS:'#ffc896',den:.0011,k:.022,vol:.95,env:1.38,exp:.98,
    g:{lift:[-.004,0,.016],gain:[1.04,1,.94],gam:1.03,sat:1.1,con:1.08}},
  tormenta:{name:'Tormenta',el:32,az:30,sun:'#c9d4e0',sunI:1.1,zen:'#5c6a78',hor:'#97a3ac',glow:'#c8d0d8',glowI:.25,ground:'#34383a',cov:.95,cl:'#a4afb8',cs:'#4d5864',fog:'#8b979f',fogS:'#a3adb3',den:.0036,k:.012,vol:.35,env:1.9,exp:1.25,wet:1,rain:1,
    g:{lift:[-.004,0,.008],gain:[.96,1,1.04],gam:1,sat:.86,con:1.1}},
  noche:{name:'Noche',el:38,az:-70,sun:'#8fb0ff',sunI:1.1,zen:'#070d22',hor:'#1b2844',glow:'#7f9cff',glowI:.09,ground:'#090b10',cov:.4,cl:'#33415f',cs:'#0c1224',fog:'#141d31',fogS:'#2a3a5c',den:.0016,k:.02,vol:.3,env:2.1,exp:1.6,night:1,
    g:{lift:[-.002,.001,.014],gain:[.95,1,1.09],gam:1,sat:.95,con:1.08}}
};
/* sol que se vuelve tormenta: mezcla dos climas; k va de 0 a 1 durante la carrera (Clima, en main.js) */
MOODS.cambia={...MOODS.dia,name:'Cambia a tormenta'};
const mixMood=k=>{const a=MOODS.dia,b=MOODS.tormenta,m={name:MOODS.cambia.name,el:a.el,az:a.az};for(const i in a)if(!(i in m)&&i!='g')m[i]=typeof a[i]=='number'?lerp(a[i],b[i],k):'#'+hex(a[i]).lerp(hex(b[i]),k).getHexString();m.g={};for(const i in a.g)m.g[i]=Array.isArray(a.g[i])?a.g[i].map((v,j)=>lerp(v,b.g[i][j],k)):lerp(a.g[i],b.g[i],k);m.exp*=1+.28*Math.sin(Math.PI*k);m.rk=smooth(.5,.95,k);m.rain=k>.5?1:0;return m};
const MOODT={name:'Terror',el:34,az:-70,sun:'#7f97c8',sunI:.2,zen:'#03050b',hor:'#080c14',glow:'#5f77b0',glowI:.05,ground:'#050608',cov:.72,cl:'#141a26',cs:'#05070c',fog:'#05080d',fogS:'#0a0f19',den:.011,k:.012,vol:.3,env:.8,exp:1.45,night:1,
  g:{lift:[-.004,.002,.008],gain:[.95,1,1.03],gam:1,sat:.74,con:1.12}};
const SKY_FS=`precision highp float;varying vec2 vUv;uniform vec3 uS,uZen,uHor,uGlow,uGround,uCl,uCs;uniform float uCov,uNight,uSeed,uJup;
${NOISE_GLSL}
float cf(vec2 p){float w=vfbm(p*.7+uSeed);return vfbm(p+w*1.3+uSeed*2.)*.78+vfbm(p*4.1+w)*.22;}
// luna: disco con sombra, cráteres y borde suave
vec4 moon(vec3 d,vec3 c,float r,vec3 A,vec3 B,float sc){c=normalize(c);vec3 u=normalize(cross(vec3(0.,1.,0.),c)),v=cross(c,u);vec2 p=vec2(dot(d,u),dot(d,v))/r;float l=length(p);if(dot(d,c)<0.||l>1.02)return vec4(0.);
 vec3 n=u*p.x+v*p.y-c*sqrt(max(1.-l*l,0.));float t=vfbm(p*sc+c.xz*9.),li=max(dot(n,uS),0.)*.9+.12;return vec4(mix(A,B,smoothstep(.35,.62,t))*(.7+.6*vfbm(p*sc*3.))*li,smoothstep(1.02,.97,l));}
void main(){float ph=(vUv.x-.5)*6.2831853,th=(vUv.y-.5)*3.14159265;vec3 d=vec3(cos(th)*cos(ph),sin(th),cos(th)*sin(ph));
 float mu=max(dot(d,uS),0.),h=max(d.y,0.);
 vec3 c=mix(uHor,uZen,1.-exp(-h*3.4));
 c+=uGlow*(pow(mu,7.)*.28+pow(mu,48.)*.7+pow(mu,500.)*3.);
 if(uNight>.5&&d.y>0.){vec2 q=vec2(ph*90.,th*90.);float s=h21(floor(q));vec2 f=fract(q)-.5;c+=vec3(.8,.9,1.)*step(.985,s)*smoothstep(.32,.0,length(f))*(s-.985)*60.*smoothstep(0.,.3,d.y);
  float mw=exp(-pow(dot(d,normalize(vec3(.6,.35,-.5)))*3.2,2.));c+=vec3(.05,.06,.1)*mw*vfbm(d.xz*6.+d.y*3.);}
 if(d.y>.005){vec2 p=d.xz/(d.y+.16)*1.25;float t=1.-uCov,n=cf(p),den=smoothstep(t,t+.24,n+.12);
  if(den>.001){float a=0.;vec2 sd=normalize(uS.xz+1e-4)*(.05+.1*(1.-uS.y));for(int i=1;i<6;i++)a+=smoothstep(t,t+.3,cf(p+sd*float(i))+.1);
   float T=exp(-a*.42);vec3 cc=mix(uCs,uCl,T);cc*=.75+.5*(1.-den);cc+=uGlow*pow(mu,5.)*exp(-den*2.6)*1.6;
   c=mix(c,cc,den*smoothstep(.0,.16,d.y)*.95);}}
 if(uJup>1.5&&d.y>-.05){vec3 td=normalize(vec3(-.55,.42,-.7));vec4 m=moon(d,td,.17,vec3(.05,.22,.75),vec3(.9,.95,1.),2.4);c=mix(c,m.rgb*1.5+vec3(.03,.06,.12)*m.a,m.a);float l=acos(clamp(dot(d,td),-1.,1.));c+=vec3(.12,.3,.75)*exp(-max(l-.17,0.)*38.)*step(.168,l)*.6;}
 if(uJup>.5&&uJup<1.5&&d.y>-.02){float K=dot(uHor,vec3(.33)),y=d.y,w=vfbm(vec2(ph*2.2,y*5.)+uSeed)*.11+vfbm(vec2(ph*7.,y*22.))*.035,b=(y+w)*13.;b+=.35*sin(ph*3.+y*9.);
  vec3 jc=mix(vec3(1.,.74,.46),vec3(.42,.15,.06),smoothstep(-.25,.45,sin(b)));jc=mix(jc,vec3(1.5,1.3,1.05),smoothstep(.35,.95,sin(b*2.3+1.))*.8);jc*=.8+.4*vfbm(vec2(ph*9.,y*60.));
  vec2 q=vec2(mod(ph+2.2+3.14159,6.28318)-3.14159,(y-.34)*2.)/.5;float a=atan(q.y,q.x),l=length(q),s=sin(l*16.-a*2.+vfbm(q*4.)*5.)*.5+.5;jc=mix(jc,mix(vec3(.72,.15,.06),vec3(1.05,.5,.28),s*l),smoothstep(1.,.72,l));jc=mix(jc,vec3(1.1,.95,.78),smoothstep(.16,.0,abs(l-1.02))*.55);
  c=mix(c,jc*K*1.3+uGlow*pow(mu,6.)*.35,smoothstep(.0,.13,y)*(uNight>.5?.6:.95));
  float R=abs(dot(d,normalize(vec3(.25,.62,.55)))-.2);c+=K*.5*vec3(1.,.85,.65)*(smoothstep(.012,.0,R)*.5+smoothstep(.004,.0,abs(R-.024))*.35)*smoothstep(.02,.2,y);
  float mk=max(K*2.2,.35);vec4 m=moon(d,vec3(.75,.36,.35),.125,vec3(1.,.82,.3),vec3(.75,.38,.1),4.);c=mix(c,m.rgb*mk,m.a);m=moon(d,vec3(-.2,.62,-.8),.07,vec3(.95,.93,.88),vec3(.6,.45,.34),7.);c=mix(c,m.rgb*mk,m.a);m=moon(d,vec3(-.8,.3,.62),.05,vec3(.6,.55,.5),vec3(.32,.28,.25),6.);c=mix(c,m.rgb*mk,m.a);}
 c=mix(c,uGround,smoothstep(.0,-.12,d.y));
 gl_FragColor=vec4(c,1.);}`;

/* la misma hora del día, teñida con el aire de Júpiter; el Sol se ve más chico y débil */
const jupMood=M=>{const k=M.night?.085:M.rain?.5:M.el<20?.85:1,t=(c,j=k)=>'#'+hex(c).multiplyScalar(j).getHexString();return{...M,az:M.az+95,sun:M.night?'#e8b48a':M.sun,sunI:M.sunI*.78,zen:t('#94532f'),hor:t('#e0a672'),glow:'#ffb878',glowI:M.glowI*.4,cl:t('#ffe4c0'),cs:t('#8a4c2e'),cov:M.rain?.8:.12,ground:t('#5a3a28'),fog:t('#b9794c'),fogS:t('#cc8a56'),den:M.den*.62,k:Math.max(M.k,.03),vol:M.vol*.15}};
class Sky{
  constructor(r){this.r=r;this.pm=new THREE.PMREMGenerator(r);
    this.rt=null;
    this.mat=new THREE.ShaderMaterial({depthWrite:false,side:THREE.BackSide,uniforms:{...U,tS:{value:null},uDisc:{value:C3()},uDS:{value:.9997}},
      vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
      fragmentShader:`varying vec3 vD;uniform sampler2D tS;uniform vec3 uDisc;uniform float uDS;${FOG_GLSL}
      void main(){vec3 d=normalize(vD);vec2 u=vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);
       vec3 c=texture2D(tS,u).rgb;c+=uDisc*smoothstep(uDS,uDS+.00012,dot(d,uSunDir))*smoothstep(-.01,.02,d.y);
       gl_FragColor=vec4(applyFog(c,d*1500.),1.);}`});
    this.mesh=new THREE.Mesh(new THREE.IcosahedronGeometry(10,3),this.mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=5;
  }
  set(M,biome,size){
    if(biome.jup)M=jupMood(M);if(biome.moon)size=Math.max(size,3072); // la Tierra necesita más detalle
    this.rt?.dispose();this.env?.dispose();
    const rt=this.rt=new THREE.WebGLRenderTarget(size,size/2,{type:THREE.HalfFloatType,depthBuffer:false,wrapS:THREE.RepeatWrapping});
    const s=U.uSunDir.value.set(Math.cos(M.el*deg)*Math.cos(M.az*deg),Math.sin(M.el*deg),Math.cos(M.el*deg)*Math.sin(M.az*deg));
    const m=fsMat(SKY_FS,{uS:{value:s},uZen:{value:hex(M.zen)},uHor:{value:hex(M.hor)},uGlow:{value:hex(M.glow).multiplyScalar(M.glowI)},uGround:{value:hex(M.ground)},uCl:{value:hex(M.cl)},uCs:{value:hex(M.cs)},uCov:{value:M.cov},uNight:{value:M.stars||M.night||0},uSeed:{value:biome.seed%17},uJup:{value:biome.jup?1:biome.moon||0}});
    pass(this.r,m,rt);m.dispose();
    rt.texture.mapping=THREE.EquirectangularReflectionMapping;
    this.env=this.pm.fromEquirectangular(rt.texture);
    this.mat.uniforms.tS.value=rt.texture;
    this.tint(M,biome);this.r.setRenderTarget(null)}
  /* lo barato: disco del sol, niebla y luz ambiental */
  tint(M,biome){const rk=M.rk??(M.rain?1:0);
    this.mat.uniforms.uDisc.value=hex(M.sun).multiplyScalar((M.night?3:38)*(1-rk));this.mat.uniforms.uDS.value=M.night?.9995:.99982;
    let fog=hex(M.fog),fs=hex(M.fogS),den=M.den;
    if(biome.haze&&!biome.jup&&!M.night&&!(rk==1&&biome.storm))fog.lerp(hex(biome.haze),.35);
    if(rk&&biome.storm){fog.lerp(hex(biome.storm.fog),rk);fs.lerp(hex(biome.storm.fogS),rk);den=lerp(den,biome.storm.den,rk)}
    U.uFogCol.value.copy(fog);U.uFogSun.value.copy(fs);U.uFogDen.value=den;U.uFogK.value=M.k;
    U.uSunCol.value.copy(hex(M.sun)).multiplyScalar(M.sunI);U.uAmb.value.copy(hex(M.hor)).lerp(hex(M.zen),.4).multiplyScalar(M.env);
  }
}
