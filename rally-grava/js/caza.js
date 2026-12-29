'use strict';
/* Persecución del monstruo: corre detrás de ti, te avienta piedras y brinca; las bengalas del camino lo frenan.
   Retro es el espejo retrovisor: una vista chica hacia atrás para verlo venir */
class Caza{
  constructor(G){this.G=G;const C=this.C=Caza.cr||(Caza.cr=new Horde());C.as('reptante',2.5);C.u.uFl.value=0;
    const g=Lump();g.add(new THREE.CylinderGeometry(.09,.09,.75,10),'#c8281c',0,.4,0).add(new THREE.CylinderGeometry(.1,.1,.12,10),'#2a2c30',0,.05,0).add(new THREE.SphereGeometry(.2,12,10),[14,3,1],0,.9,0);
    this.bm=new THREE.InstancedMesh(g.done(),lumpMat(),7);this.bm.frustumCulled=false;this.bm.userData.dyn=1;
    const rg=new THREE.IcosahedronGeometry(1,2),p=rg.attributes.position;for(let i=0;i<p.count;i++){const a=V3().fromBufferAttribute(p,i),k=.82+.3*Math.abs(Math.sin(a.x*5+a.y*3)*Math.cos(a.z*4));p.setXYZ(i,a.x*k,a.y*k,a.z*k)}rg.computeVertexNormals();
    this.rm=new THREE.InstancedMesh(rg,patch(new THREE.MeshStandardMaterial({roughness:.95,color:hex('#4d453d')}),{key:'std'}),4);this.rm.castShadow=true;this.rm.frustumCulled=false;this.rm.userData.dyn=1;
    // sombra de aviso donde va a caer la piedra
    this.sm=new THREE.InstancedMesh(new THREE.CircleGeometry(1,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:C3(.75,.02,0),transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),4);this.sm.frustumCulled=false;this.sm.userData.dyn=1;this.sm.renderOrder=4;
    this.M=new THREE.Matrix4();this.Q=new THREE.Quaternion();this.no=new THREE.Vector3()}
  start(){const G=this.G,T=G.world.track.n*(G.world.st.meta||1);this.p=-85;this.t=0;this.l=0;this.dead=0;this.tur=0;this.br=6;this.pt=9;this.ro=2.5;this.pi=0;this.rk=[];this.best=999;this.sus=0;
    this.v0=T/(G.par()*[1.16,1.05,.96][G.cfg.dif]);this.B=Array.from({length:7},(_,i)=>({s:G.total*(.09+i*.125),l:[-2.6,2.4,0,2.8,-2.8,1,-1.6][i],ok:1}));
    G.scene.add(this.C.group,this.bm,this.rm,this.sm);this.C.group.visible=true;G.trick('¡Viene por ti!','Las bengalas lo frenan');this.draw(0)}
  stop(){for(const m of[this.C.group,this.bm,this.rm,this.sm])m.removeFromParent()}
  at(s,l){const W=this.G.world,T=W.track,q=((W.startIdx+s)%T.n+T.n)%T.n,i=Math.floor(q),j=T.w(i+1),k=q-i,x=lerp(T.x[i],T.x[j],k)+lerp(T.tz[i],T.tz[j],k)*l,z=lerp(T.z[i],T.z[j],k)-lerp(T.tx[i],T.tx[j],k)*l,h=lerp(T.h[i],T.h[j],k);return V3(x,Math.abs(l)<RW?Math.max(h,W.hAt(x,z)):Math.max(W.hAt(x,z),h-1.5,0),z)}
  grito(k){const S=this.G.snd;try{this.au||(this.au=S.ctx&&new Horror(S));this.au?.growl(k)}catch(e){}S.burst(120,.7*k,.9)}
  logic(dt){const G=this.G,R=Math.random;this.t+=dt;
    if(this.dead){this.dead+=dt;const g=Math.max(0,2.6-this.dead*2);this.p=G.prog-g;this.l*=.9;this.draw(dt);return}
    const gap=this.gap=G.prog-this.p;this.best=Math.min(this.best,gap);const near=smooth(70,10,gap);
    if(this.tur>0){this.tur-=dt;this.p+=dt*3}
    else{const v=this.v0*(gap>120?1.6:gap>75?1.22:gap<16?.8:gap<30?.95:1.04)*Math.min(1,.35+this.t*.085)*(G.prog>G.total-140?.82:1);this.p+=(v+(this.sal>0?17:0))*dt}
    // brinco: avisa con un rugido y se acerca de golpe
    if(this.sal>0)this.sal-=dt;else if((this.br-=dt)<0&&this.tur<=0){this.br=6.5+R()*5-G.cfg.dif;if(gap>14&&gap<70){this.sal=.75;this.grito(1);G.shake(.5)}}
    if((this.ro-=dt)<0){this.ro=3+R()*4;if(gap<90)this.grito(.35+near*.6)}
    if((this.pi-=dt)<0&&this.tur<=0){this.pi=.21;if(gap<60){G.snd.burst(70,.25+near*.8,.16);G.shake(near*.3)}}
    // piedras: caen adelante, con marca roja en el suelo
    if((this.pt-=dt)<0&&this.tur<=0){this.pt=4.6+R()*3.4-G.cfg.dif*.7;if(gap<95&&G.prog<G.total-150){const d=1.5,s=G.prog+Math.max(G.phys.speed,9)*d*(.92+R()*.2);this.rk.push({t:0,d,a:this.at(this.p,this.l).add(V3(0,4,0)),b:this.at(s,(R()*2-1)*3.4),r:.9+R()*.5,g:R()*6})}}
    for(let i=this.rk.length-1;i>=0;i--){const k=this.rk[i];k.t+=dt;const u=Math.min(1,k.t/k.d);(k.q||(k.q=V3())).lerpVectors(k.a,k.b,u);k.q.y+=Math.sin(Math.PI*u)*15+k.r*.55*u;if(u==1&&!k.c){k.c=1;G.snd.burst(90,1.1,.5);const d=k.b.distanceTo(G.phys.p);G.shake(.9*smooth(30,3,d));for(let j=0;j<16;j++){const a=R()*6.28;G.emit(k.b.x,k.b.y+.3,k.b.z,Math.cos(a)*5,2+R()*4,Math.sin(a)*5,.4,2.6,1.3,G.polvo,.35,0,2,1.5)}}
      const p=G.phys.p,dx=p.x-k.q.x,dz=p.z-k.q.z,d=Math.hypot(dx,dz)||1;if(u>.93&&!k.h&&d<1.5+k.r&&Math.abs(p.y-k.q.y)<2.2){k.h=1;G.phys.v.multiplyScalar(.5);G.phys.v.x+=dx/d*5;G.phys.v.z+=dz/d*5;G.phys.v.y+=2;G.phys.hits.push(['roca',.8,0,.8,1.8]);k.b.addScaledVector(V3(-dx/d,0,-dz/d),3)}if(k.t>k.d+3.5)this.rk.splice(i,1)}
    // bengalas
    for(const b of this.B)if(b.ok){const q=b.q||(b.q=this.at(b.s,b.l)),d=Math.hypot(q.x-G.phys.p.x,q.z-G.phys.p.z);if(d<2.5&&Math.abs(q.y-G.phys.p.y)<3){b.ok=0;this.tur=3.2;this.sal=0;G.trick('¡Bengala!','El monstruo se quema los ojos');G.snd.burst(3200,.5,1.2,'highpass');this.grito(1);for(let i=0;i<20;i++)G.emit(q.x,q.y+.8,q.z,(R()-.5)*7,2+R()*6,(R()-.5)*7,.05,.02,.9,C3(14,3,1),1,3,9,.5)}else if(d<140&&R()<dt*22)G.emit(q.x,q.y+1,q.z,(R()-.5)*.8,1.6+R()*1.6,(R()-.5)*.8,.05,.02,.7,C3(13,3,1),.9,3,2,.6)}
    if(gap<4.2){this.dead=.01;G.phys.v.multiplyScalar(.15);G.shake(1.8);try{this.au?.scream(1)}catch(e){}G.snd.burst(80,1.6,1.4);G.over(false,'Te atrapó el monstruo',[['Recorriste',Math.round(clamp(G.prog/G.total,0,1)*100)+' %'],['Aguantaste',G.fmt(this.t)]],80*clamp(G.prog/G.total,0,1));return}
    G.set('split',this.tur>0?'Está cegado':'A '+Math.max(0,Math.round(gap))+' m');G.danger(near);this.draw(dt)}
  draw(dt){const G=this.G,C=this.C,a=this.at(this.p,this.l),b=this.at(this.p+4,this.l),me=this.at(this.p,0);{const T=G.world.track,i=T.w(Math.round(G.world.startIdx+this.p)),p=G.phys.p,w=clamp((p.x-me.x)*T.tz[i]-(p.z-me.z)*T.tx[i],-4,4);this.l+=((this.t<1?0:w*.8)-this.l)*Math.min(1,dt*1.6)}
    const y=this.sal>0?Math.sin((1-this.sal/.75)*Math.PI)*3.4:0;C.place(a.x,a.y+y,a.z,Math.atan2(b.x-a.x,b.z-a.z));C.update(dt*(this.tur>0?.6:.85),this.dead||this.tur>0||this.sal>0?'reach':'run',this.dead?.7:this.tur>0?.6:.25+.2*Math.sin(this.t*7));
    C.u.uFl.value=this.tur>0?.5+.2*Math.sin(this.t*9):0;const v=G.phys.p.distanceTo(a);C.group.visible=v<240;if(this.t>1&&dt&&!y&&v<120&&Math.random()<dt*26)G.emit(a.x+(Math.random()-.5)*3,a.y+.3,a.z+(Math.random()-.5)*3,0,1.5,0,.6,2.6,1.2,G.polvo,.3,0,0,1.5);
    const M=this.M,Q=this.Q,q=V3(1,1,1);this.B.forEach((o,i)=>{const p=o.q||(o.q=this.at(o.s,o.l));this.bm.setMatrixAt(i,M.compose(p,Q.identity(),q.setScalar(o.ok?1.5:.0001)))});this.bm.instanceMatrix.needsUpdate=true;
    this.rm.count=this.sm.count=Math.min(4,this.rk.length);this.rk.slice(0,4).forEach((k,i)=>{const u=Math.min(1,k.t/k.d);this.rm.setMatrixAt(i,M.compose(k.q||k.a,Q.setFromEuler(new THREE.Euler(k.g+Math.min(k.t,k.d)*7,k.g,0)),q.setScalar(k.r)));this.sm.setMatrixAt(i,M.compose(this.no.copy(k.b).setY(k.b.y+.12),Q.setFromUnitVectors(V3(0,1,0),G.world.normalAt(k.b.x,k.b.z,V3())),q.setScalar(u<1?k.r*(2.4-1.2*u):.0001)))});this.rm.instanceMatrix.needsUpdate=this.sm.instanceMatrix.needsUpdate=true}
  finish(T){const G=this.G,k='caza.'+G.stage,o=store.get(k,0),n=!o||T<o;G.reto('alud',1);if(n)store.set(k,T);G.over(true,'¡Lo perdiste!',[['Tiempo',G.fmt(T)],['Mejor',G.fmt(Math.min(o||1e9,T))],['Lo más cerca',Math.round(this.best)+' m']],[200,290,400][G.cfg.dif],1)}
}

/* ---------- espejo retrovisor ---------- */
const Retro={rt:null,n:0,
  init(){this.cam=new THREE.PerspectiveCamera(34,3,.3,900);this.rt=new THREE.WebGLRenderTarget(420,140,{type:THREE.HalfFloatType});this.m=fsMat('precision highp float;varying vec2 vUv;uniform sampler2D t;uniform float e;void main(){vec3 c=texture2D(t,vec2(1.-vUv.x,vUv.y)).rgb*e*.62;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);vec2 q=abs(vUv-.5);c=pow(clamp(c,0.,1.),vec3(1./2.2));c=mix(c,vec3(.06,.065,.08),step(.5,max(q.x+.009,q.y+.027)));gl_FragColor=vec4(c,1.);}',{t:{value:this.rt.texture},e:{value:1}})},
  rect(){const W=innerWidth,w=Math.min(W*.5,innerHeight<480?230:390),h=w/3;return W<760&&innerHeight>480?[W-w-12,104,w,h]:[(W-w)/2,innerHeight<480?46:56,w,h]},
  draw(r,scene,ph,p,q,exp,hide){if(!this.rt)this.init();const c=this.cam,f=V3(0,0,1).applyQuaternion(q);f.y*=.3;f.normalize();
    if(this.n++%2==0){c.position.copy(p).addScaledVector(f,-1.6);c.position.y+=1.55;c.lookAt(p.x-f.x*22,p.y+1.9-f.y*8,p.z-f.z*22);c.updateMatrixWorld();const v=hide.map(m=>m&&m.visible);hide.forEach(m=>m&&(m.visible=false));const su=r.shadowMap.needsUpdate;r.shadowMap.needsUpdate=false;r.setRenderTarget(this.rt);r.clear();r.render(scene,c);r.shadowMap.needsUpdate=su;hide.forEach((m,i)=>m&&(m.visible=v[i]))}
    const[x,y,w,h]=this.rect();this.m.uniforms.e.value=exp;r.setRenderTarget(null);r.setViewport(x,innerHeight-y-h,w,h);r.setScissor(x,innerHeight-y-h,w,h);r.setScissorTest(true);pass(r,this.m,null);r.setScissorTest(false);r.setViewport(0,0,innerWidth,innerHeight)}};
