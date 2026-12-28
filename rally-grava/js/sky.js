'use strict';
/* Cielo HDR procedural: se hornea a un equirectangular de 16 bits y de ahí salen el fondo y la iluminación (IBL) */
const deg=Math.PI/180;
const MOODS={
  amanecer:{name:'Amanecer',el:11,az:62,sun:'#ffcfa6',sunI:4.8,zen:'#4a7dbb',hor:'#f0cdb0',glow:'#ffb27a',glowI:1.3,ground:'#3d3a38',cov:.46,cl:'#ffd9b8',cs:'#6e7391',fog:'#aab0c0',fogS:'#ffc08a',den:.0021,k:.034,vol:1.5,env:1,exp:1,
    g:{lift:[-.004,.002,.014],gain:[1.05,.99,.95],gam:1,sat:1.08,con:1.07}},
  dia:{name:'Mediodía',el:47,az:-40,sun:'#fff2dc',sunI:5.2,zen:'#2461b4',hor:'#a9cdea',glow:'#fff0d0',glowI:.8,ground:'#4b4a42',cov:.42,cl:'#ffffff',cs:'#8c9bb2',fog:'#a8c2d8',fogS:'#e8e2cf',den:.0008,k:.014,vol:.45,env:.85,exp:.82,
    g:{lift:[0,.002,.006],gain:[1.02,1,.97],gam:1,sat:1.12,con:1.09}},
  tarde:{name:'Atardecer',el:13,az:-118,sun:'#ffc48e',sunI:6.2,zen:'#3a6cb4',hor:'#e9c6a2',glow:'#ffa45c',glowI:1.5,ground:'#4a4238',cov:.4,cl:'#ffe0c0',cs:'#8283a0',fog:'#a9b0c0',fogS:'#ffc896',den:.0011,k:.022,vol:.95,env:1.05,exp:.98,
    g:{lift:[-.004,0,.016],gain:[1.04,1,.94],gam:1.03,sat:1.1,con:1.08}},
  tormenta:{name:'Tormenta',el:32,az:30,sun:'#c9d4e0',sunI:1.1,zen:'#5c6a78',hor:'#97a3ac',glow:'#c8d0d8',glowI:.25,ground:'#34383a',cov:.95,cl:'#a4afb8',cs:'#4d5864',fog:'#8b979f',fogS:'#a3adb3',den:.0036,k:.012,vol:.35,env:1.9,exp:1.25,wet:1,rain:1,
    g:{lift:[-.004,0,.008],gain:[.96,1,1.04],gam:1,sat:.86,con:1.1}},
  noche:{name:'Noche',el:38,az:-70,sun:'#8fb0ff',sunI:1.1,zen:'#070d22',hor:'#1b2844',glow:'#7f9cff',glowI:.09,ground:'#090b10',cov:.4,cl:'#33415f',cs:'#0c1224',fog:'#141d31',fogS:'#2a3a5c',den:.0016,k:.02,vol:.3,env:2.1,exp:1.6,night:1,
    g:{lift:[-.002,.001,.014],gain:[.95,1,1.09],gam:1,sat:.95,con:1.08}}
};
const MOODT={name:'Terror',el:34,az:-70,sun:'#7f97c8',sunI:.6,zen:'#060a15',hor:'#121a28',glow:'#5f77b0',glowI:.05,ground:'#050608',cov:.72,cl:'#141a26',cs:'#05070c',fog:'#0a0f18',fogS:'#131b2b',den:.0085,k:.012,vol:.35,env:2.1,exp:1.7,night:1,
  g:{lift:[-.004,.002,.008],gain:[.95,1,1.03],gam:1,sat:.74,con:1.12}};
const SKY_FS=`precision highp float;varying vec2 vUv;uniform vec3 uS,uZen,uHor,uGlow,uGround,uCl,uCs;uniform float uCov,uNight,uSeed;
${NOISE_GLSL}
float cf(vec2 p){float w=vfbm(p*.7+uSeed);return vfbm(p+w*1.3+uSeed*2.)*.78+vfbm(p*4.1+w)*.22;}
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
 c=mix(c,uGround,smoothstep(.0,-.12,d.y));
 gl_FragColor=vec4(c,1.);}`;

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
    this.rt?.dispose();this.env?.dispose();
    const rt=this.rt=new THREE.WebGLRenderTarget(size,size/2,{type:THREE.HalfFloatType,depthBuffer:false,wrapS:THREE.RepeatWrapping});
    const s=U.uSunDir.value.set(Math.cos(M.el*deg)*Math.cos(M.az*deg),Math.sin(M.el*deg),Math.cos(M.el*deg)*Math.sin(M.az*deg));
    const m=fsMat(SKY_FS,{uS:{value:s},uZen:{value:hex(M.zen)},uHor:{value:hex(M.hor)},uGlow:{value:hex(M.glow).multiplyScalar(M.glowI)},uGround:{value:hex(M.ground)},uCl:{value:hex(M.cl)},uCs:{value:hex(M.cs)},uCov:{value:M.cov},uNight:{value:M.night||0},uSeed:{value:biome.seed%17}});
    pass(this.r,m,rt);m.dispose();
    rt.texture.mapping=THREE.EquirectangularReflectionMapping;
    this.env=this.pm.fromEquirectangular(rt.texture);
    this.mat.uniforms.tS.value=rt.texture;
    this.mat.uniforms.uDisc.value=M.rain?C3(0,0,0):hex(M.sun).multiplyScalar(M.night?3:38);this.mat.uniforms.uDS.value=M.night?.9995:.99982;
    let fog=hex(M.fog),fs=hex(M.fogS),den=M.den;
    if(M.rain&&biome.storm){fog=hex(biome.storm.fog);fs=hex(biome.storm.fogS);den=biome.storm.den}
    else if(biome.haze&&!M.night)fog.lerp(hex(biome.haze),.35);
    U.uFogCol.value.copy(fog);U.uFogSun.value.copy(fs);U.uFogDen.value=den;U.uFogK.value=M.k;
    U.uSunCol.value.copy(hex(M.sun)).multiplyScalar(M.sunI);U.uAmb.value.copy(hex(M.hor)).lerp(hex(M.zen),.4).multiplyScalar(M.env);
    this.r.setRenderTarget(null);
  }
}
