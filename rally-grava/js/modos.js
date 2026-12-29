'use strict';
/* Modos de reto sobre el camino: avalancha, carga y policía contra ladrón. main.js llama start, logic y end */
const TINTA={bosque:['#6b5236','lodo'],desierto:['#c98f58','arena'],nieve:['#eef4fb','nieve'],luna:['#9c9a98','polvo'],volcan:['#3a2f2c','ceniza'],jupiter:['#c99a6a','gas'],rampas:['#c98f58','arena'],diablo:['#a8643c','roca'],quebrada:['#9c6a48','roca'],cumbre:['#6b5236','lodo'],caida:['#c98f58','arena'],nevado:['#eef4fb','nieve'],mojada:['#4a3322','lodo']};
class Avalancha{
  constructor(G){this.G=G;const r=RNG(4);this.pf=Array.from({length:130},()=>{const l=(r()*2-1);return{l:Math.sign(l)*Math.pow(Math.abs(l),.8)*40,b:-r()*22,h:Math.pow(r(),1.4),s:5+r()*6,k:r()*9}});
    const g=new THREE.PlaneGeometry(1,1),A=new Float32Array(130);this.pf.forEach((p,i)=>A[i]=p.k);g.setAttribute('aK',new THREE.InstancedBufferAttribute(A,1));
    this.m=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({...ALPHA,uniforms:{...U,uTin:this.uT={value:C3(1,1,1)},uGl:this.uG={value:0}},vertexShader:'attribute float aK;varying vec2 q;varying vec3 r;varying float k,hh;void main(){q=uv-.5;k=aK;vec4 c=instanceMatrix*vec4(0.,0.,0.,1.);float s=length(instanceMatrix[0].xyz);hh=q.y;vec4 v=viewMatrix*c;v.xy+=q*s;r=c.xyz-cameraPosition;gl_Position=projectionMatrix*v;}',
      fragmentShader:`varying vec2 q;varying vec3 r;varying float k,hh;uniform vec3 uTin,uSunCol,uAmb;uniform float uTime,uGl;${FOG_GLSL}${NOISE_GLSL}void main(){float l=length(q)*2.;float n=vfbm(q*4.5+vec2(k*3.,k-uTime*.9)),e=l+n*.8-.35;float a=smoothstep(1.,.45,e);if(a<.01)discard;float lit=.45+.75*clamp(.5+q.y*1.3+(n-.5)*1.4,0.,1.);vec3 c=uTin*(uSunCol*.24*lit+uAmb*.8*(.6+.5*n));c+=vec3(4.,.7,.06)*uGl*smoothstep(.55,.75,vfbm(q*6.+k-uTime*.5))*.8;gl_FragColor=vec4(applyFog(c,r),a);}`}),130);
    this.m.frustumCulled=false;this.m.renderOrder=8;this.m.userData.dyn=1;
    const rg=new THREE.IcosahedronGeometry(1,2),p=rg.attributes.position;for(let i=0;i<p.count;i++){const a=V3().fromBufferAttribute(p,i),k=.82+.3*Math.abs(Math.sin(a.x*5+a.y*3)*Math.cos(a.z*4));p.setXYZ(i,a.x*k,a.y*k,a.z*k)}rg.computeVertexNormals();
    this.rm=new THREE.InstancedMesh(rg,this.rmt=patch(new THREE.MeshStandardMaterial({roughness:.92}),{key:'std'}),8);this.rm.castShadow=this.rm.receiveShadow=true;this.rm.frustumCulled=false;this.rm.userData.dyn=1;this.M=new THREE.Matrix4()}
  start(){const G=this.G,st=G.world.st;this.p=-70;this.t=0;this.rk=[];this.rt=5;this.sn=0;this.dead=0;const[c,n]=TINTA[st.base||st.id]||TINTA.bosque;this.n=n;this.uT.value.copy(hex(c));this.uG.value=st.lava?1:0;this.rmt.color.copy(hex(c)).multiplyScalar(.75);G.scene.add(this.m,this.rm);const T=G.world.track.n*(G.world.st.meta||1);this.v0=T/(G.par()*[1.12,1.02,.94][G.cfg.dif]);G.trick('¡Viene la avalancha!','No frenes');this.draw(0)}
  stop(){this.m.removeFromParent();this.rm.removeFromParent()}
  at(s,l){const T=this.G.world.track,q=((this.G.world.startIdx+s)%T.n+T.n)%T.n,i=Math.floor(q),j=T.w(i+1),k=q-i,x=lerp(T.x[i],T.x[j],k)+lerp(T.tz[i],T.tz[j],k)*l,z=lerp(T.z[i],T.z[j],k)-lerp(T.tx[i],T.tx[j],k)*l;return V3(x,Math.max(this.G.world.hAt(x,z),0),z)}
  logic(dt){const G=this.G,R=Math.random;this.t+=dt;if(this.dead){this.dead+=dt;this.p+=dt*14;this.draw(dt);return}const gap=this.gap=G.prog-this.p;const v=this.v0*(gap>130?1.5:gap>80?1.18:gap<26?.8:gap<45?.93:1.02)*Math.min(1,.45+this.t*.12)*(G.prog>G.total-140?.85:1);this.p+=v*dt;
    if(gap<5){this.dead=.01;G.phys.v.multiplyScalar(.25);G.shake(1.4);G.snd.burst(90,1.6,1.8);G.over(false,'Te alcanzó la avalancha',[['Recorriste',Math.round(clamp(G.prog/G.total,0,1)*100)+' %']],60*clamp(G.prog/G.total,0,1));return}
    const near=smooth(110,15,gap);if((this.sn-=dt)<0){this.sn=.16;G.snd.burst(60+R()*40,(.12+near*.6),.4);if(R()<.3)G.snd.burst(500+R()*500,.06+near*.16,.5,'bandpass')}G.shake(near*.22);
    // rocas que rebasan rodando
    if((this.rt-=dt)<0&&this.t>6){this.rt=1.3+R()*2.4-G.cfg.dif*.3;if(this.rk.length<8)this.rk.push({s:G.prog-24,l:(R()*2-1)*4.6,v:G.phys.speed+8+R()*7,y:4,vy:3,r:.55+R()*.6,a:R()*6,hit:0})}
    for(let i=this.rk.length-1;i>=0;i--){const k=this.rk[i];k.s+=k.v*dt;k.v=Math.max(k.v-dt*2.6,10);k.vy-=13*dt;k.y+=k.vy*dt;if(k.y<0){k.y=0;k.vy=k.vy<-1.5?-k.vy*.55:R()*2.5}k.a+=k.v*dt/k.r;k.q=this.at(k.s,k.l);const p=G.phys.p,dx=p.x-k.q.x,dz=p.z-k.q.z,d=Math.hypot(dx,dz);if(d<1.5+k.r&&Math.abs(p.y-k.q.y-k.y)<2&&!k.hit){k.hit=1;G.phys.v.x+=dx/d*4;G.phys.v.z+=dz/d*4;G.phys.v.multiplyScalar(.86);G.phys.hits.push(['roca',.6,0,.8,-1.8]);k.vy=4;k.l+=Math.sign(k.l||1)*2}if(k.s>G.prog+95||k.v<=10&&k.s<this.p)this.rk.splice(i,1);else if(R()<dt*14)G.emit(k.q.x,k.q.y+.3,k.q.z,(R()-.5)*2,1+R(),(R()-.5)*2,.4,1.8,1,this.uT.value,.28,0,0,1.5)}
    G.set('split',(this.n=='gas'?'El ':'A ')+(this.n=='gas'?'gas viene a ':'')+Math.max(0,Math.round(gap))+' m');G.danger(near);this.draw(dt)}
  draw(dt){const M=this.M,Q=new THREE.Quaternion(),t=this.t,G=this.G,near=smooth(90,10,G.prog-this.p);this.pf.forEach((p,i)=>{const w=Math.abs(p.l)/40,al=p.b+w*w*(18+26*near)+Math.sin(t*2+p.k)*2.5,c=this.at(this.p+al,p.l);c.y+=p.h*(13-w*7)+1+Math.sin(t*3.1+p.k*2)*.8;this.m.setMatrixAt(i,M.compose(c,Q,V3(p.s,p.s,p.s)))});this.m.instanceMatrix.needsUpdate=true;
    this.rm.count=this.rk.length;this.rk.forEach((k,i)=>{if(!k.q)k.q=this.at(k.s,k.l);Q.setFromEuler(new THREE.Euler(k.a,k.r*9,0));this.rm.setMatrixAt(i,M.compose(V3(k.q.x,k.q.y+k.y+k.r*.8,k.q.z),Q,V3(k.r,k.r,k.r)))});this.rm.instanceMatrix.needsUpdate=true}
  /* llegó a la meta */
  finish(T){const G=this.G;G.reto('alud',1);const k='alud.'+G.stage,o=store.get(k,0),n=!o||T<o;if(n)store.set(k,T);G.over(true,'¡Escapaste!',[['Tiempo',G.fmt(T)],['Mejor',G.fmt(Math.min(o||1e9,T))],['Ventaja',Math.round(this.gap)+' m']],[160,240,340][G.cfg.dif],1)}
}

/* ---------- carga suelta en el techo ---------- */
const BULTOS=[['la caja','Caja'],['la sandía','Sandía'],['la tele','Tele'],['el refri','Refri'],['la gallina','Gallina'],['el costal','Costal']];
class Carga{
  constructor(G){this.G=G;const cy=(r,h,n=14,r2=r)=>new THREE.CylinderGeometry(r2,r,h,n),bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
    const g=[()=>{const L=Lump().add(bx(.44,.4,.44),'#b07c42',0,.2,0);for(const y of[.03,.2,.37])for(const a of[0,1])L.add(a?bx(.47,.05,.02):bx(.02,.05,.47),'#8a5c2c',a?0:.225,y,a?.225:0).add(a?bx(.47,.05,.02):bx(.02,.05,.47),'#8a5c2c',a?0:-.225,y,a?-.225:0);return L},
      ()=>{const s=new THREE.SphereGeometry(.23,26,18).scale(1,.9,1.25),L=Lump().add(s,'#1f5a22',0,.21,0);for(let i=0;i<8;i++)L.add(new THREE.TorusGeometry(.226,.008,5,26).scale(1,.9,1),'#7fb83a',0,.21,0,0,i*.3927);return L},
      ()=>Lump().add(bx(.52,.36,.1),'#15171a',0,.22,0).add(bx(.46,.29,.01),[.1,.35,.6],0,.23,.055).add(bx(.2,.04,.22),'#15171a',0,.02,0),
      ()=>Lump().add(bx(.4,.78,.4),'#e8ecef',0,.39,0).add(bx(.41,.012,.41),'#6a7076',0,.54,0).add(bx(.02,.18,.03),'#8d9499',.15,.66,.215).add(bx(.02,.26,.03),'#8d9499',.15,.36,.215),
      ()=>{const L=Lump().add(bx(.4,.03,.34),'#7a5a34',0,.015,0).add(bx(.4,.03,.34),'#7a5a34',0,.36,0);for(let i=0;i<5;i++)for(const s of[-1,1])L.add(cy(.008,.34,5),'#8d9499',-.17+i*.085,.19,s*.16);return L.add(new THREE.SphereGeometry(.1,14,10).scale(1,.9,1.3),'#f4efe4',0,.14,0).add(new THREE.SphereGeometry(.05,12,8),'#f4efe4',0,.24,.1).add(new THREE.ConeGeometry(.018,.05,6),'#f0a020',0,.24,.165,1.57).add(bx(.012,.04,.05),'#d9261c',0,.3,.1)},
      ()=>Lump().add(new THREE.SphereGeometry(.24,20,14).scale(1,.72,1.35),'#c9b182',0,.17,0).add(new THREE.TorusGeometry(.06,.02,6,14),'#8a5c2c',0,.18,.32)];
    this.mt=lumpMat({roughness:.75});this.geo=g.map(f=>f().done());this.grp=new THREE.Group();this.grp.userData.dyn=1;this.v0=V3();this.a=V3();this.q=new THREE.Quaternion()}
  start(){const G=this.G,c=G.car,F=c.geo.userData.f;this.stop();let y=0;for(let z=-1.15;z<=.35;z+=.1)y=Math.max(y,F(z,3));this.W=.62;this.L=.74;const z0=-.38;
    const t=Lump(),bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d);for(let i=0;i<7;i++)t.add(bx(.16,.03,1.62),i%2?'#8a5c2c':'#9c6a36',-.56+i*.187,.06,0);for(const s of[-1,1]){t.add(bx(.04,.13,1.66),'#2a2d31',s*.68,.1,0).add(bx(1.38,.13,.04),'#2a2d31',0,.1,s*.82);for(const u of[-.6,.6])t.add(bx(.05,.12,.05),'#2a2d31',s*.55,0,u)}
    this.tray=new THREE.Mesh(t.done(),this.mt);this.tray.castShadow=this.tray.receiveShadow=true;this.tray.position.set(0,y+.05,z0);this.grp.add(this.tray);this.y=y+.13;this.z0=z0;c.body.add(this.grp);
    this.it=this.geo.map((g,i)=>{const m=new THREE.Mesh(g,this.mt);m.castShadow=m.receiveShadow=true;m.userData.dyn=1;this.grp.add(m);return{i,m,p:V3([-.32,.32][i%2],0,[-.5,0,.5][i/2|0]),v:V3(),r:0,k:.86+Math.random()*.3,on:true}});this.fall=[];this.v0.copy(G.phys.v);this.a.set(0,0,0);this.lim=G.par()*[1.5,1.32,1.18][G.cfg.dif];this.sync();G.trick('Lleva los seis bultos','Sin frenazos ni volantazos')}
  stop(){this.grp.clear();this.tray?.geometry.dispose();this.grp.removeFromParent();for(const f of this.fall||[])f.m.removeFromParent();this.fall=[]}
  sync(){for(const o of this.it)if(o.on){o.m.position.set(o.p.x,this.y+o.p.y,this.z0+o.p.z);o.m.rotation.y=o.r}}
  n(){return this.it.filter(o=>o.on).length}
  drop(o,push){const G=this.G,m=o.m;o.on=false;m.updateWorldMatrix(true,false);const p=V3().setFromMatrixPosition(m.matrixWorld),q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(m.matrixWorld));G.scene.add(m);m.position.copy(p);m.quaternion.copy(q);const v=G.phys.v.clone().multiplyScalar(.9).add(push.applyQuaternion(G.phys.q)).add(V3(0,1.6,0));this.fall.push({m,v,w:V3((Math.random()-.5)*8,(Math.random()-.5)*8,(Math.random()-.5)*8),t:0});const n=this.n();G.snd.burst(300,.6,.2);G.snd.burst(1500,.3,.15,'bandpass');if(o.i==4)for(const[i,f]of[900,1200,800].entries())setTimeout(()=>G.snd.burst(f,.4,.1,'bandpass'),i*110);G.trick('Se cayó '+BULTOS[o.i][0],n?'Te '+(n>1?'quedan '+n:'queda 1'):'')}
  logic(dt){const G=this.G,ph=G.phys,R=Math.random;if(dt<=0)return;
    const A=V3().subVectors(ph.v,this.v0).multiplyScalar(1/dt);this.v0.copy(ph.v);if(A.length()<140)this.a.lerp(A,1-Math.exp(-dt*9));this.q.copy(ph.q).invert();const f=this.a.clone().negate();f.y-=9.8;f.applyQuaternion(this.q);f.x=clamp(f.x,-13,13);f.z=clamp(f.z,-13,13);
    let bump=0;for(const h of ph.hits)bump=Math.max(bump,h[1]*(h[0]=='aterriza'?1:.9));const air=ph.onGround==0;
    for(const o of this.it){if(!o.on)continue;const h=Math.hypot(f.x,f.z),mu=Math.max(0,-f.y)*.82*o.k;
      if(bump>.42){o.v.y+=(bump-.2)*2*(.6+R()*.6);o.v.x+=(R()-.5)*bump*2;o.v.z+=(R()-.5)*bump*2.4}
      if(o.p.y>0||o.v.y>0){o.v.y-=9.8*dt;o.v.x+=f.x*dt*.35;o.v.z+=f.z*dt*.35;o.p.y+=o.v.y*dt;if(o.p.y<=0){o.p.y=0;o.v.y=0;o.v.x*=.5;o.v.z*=.5}}
      else{const v=Math.hypot(o.v.x,o.v.z);if(v<.02&&h<mu*1.15)o.v.x=o.v.z=0;else{o.v.x+=f.x*dt;o.v.z+=f.z*dt;const u=Math.hypot(o.v.x,o.v.z),k=Math.max(0,u-mu*dt)/(u||1);o.v.x*=k;o.v.z*=k}if(!air&&-f.y<2&&h>3)o.v.y=.3}
      o.p.x+=o.v.x*dt;o.p.z+=o.v.z*dt;o.r+=o.v.x*dt*.6;
      for(const b of this.it)if(b!==o&&b.on){const dx=o.p.x-b.p.x,dz=o.p.z-b.p.z,d=Math.hypot(dx,dz);if(d<.42&&d>1e-3&&Math.abs(o.p.y-b.p.y)<.5){const s=(.42-d)*.5;o.p.x+=dx/d*s;o.p.z+=dz/d*s;b.p.x-=dx/d*s;b.p.z-=dz/d*s}}
      for(const[ax,L]of[['x',this.W-.16],['z',this.L-.2]]){const s=Math.sign(o.p[ax]);if(Math.abs(o.p[ax])>L){o.s=Math.abs(f[ax])>10.6*o.k&&f[ax]*s>0?(o.s||0)+dt:Math.max(0,(o.s||0)-dt*2);const over=o.p.y>.42||o.s>.42;if(over||Math.abs(o.p[ax])>L+.3){this.drop(o,V3(ax=='x'?s*2.2:0,0,ax=='z'?s*2.2:0));break}o.p[ax]=s*L;if(o.v[ax]*s>0)o.v[ax]*=-.25}}}
    if(ph.t.up.y<.25)for(const o of this.it)if(o.on)this.drop(o,V3((R()-.5)*2,0,0));
    for(const o of this.fall){if((o.t+=dt)>14){o.m.visible=false;continue}const p=o.m.position;o.v.y-=11*dt;p.addScaledVector(o.v,dt);const y=G.world.hAt(p.x,p.z)+.1;if(p.y<y){p.y=y;if(o.v.y<-2)G.snd.burst(240,clamp(-o.v.y/14,.05,.5)*clamp(1.1-p.distanceTo(G.cam.position)/40,0,1),.12);o.v.y=o.v.y<-1?-o.v.y*.35:0;o.v.x*=.72;o.v.z*=.72;o.w.multiplyScalar(.6)}const l=o.w.length();if(l>.1)o.m.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(o.w.clone().divideScalar(l),l*dt))}
    this.sync();const left=this.lim-G.raceT;G.set('split',this.n()+' de 6 · quedan '+Math.max(0,Math.ceil(left))+' s');G.danger(left<15?.35:0);
    if(!this.n())G.over(false,'Perdiste toda la carga',[['Recorriste',Math.round(clamp(G.prog/G.total,0,1)*100)+' %']],20);else if(left<=0)G.over(false,'No llegaste a tiempo',[['Bultos a bordo',this.n()]],20)}
  finish(T){const G=this.G,n=this.n();G.reto('bulto',n);const k='carga.'+G.stage,o=store.get(k,0);if(n>o)store.set(k,n);G.over(true,n==6?'¡Entrega perfecta!':n>3?'Entrega hecha':'Llegó algo…',[['Bultos entregados',n+' de 6'],['Tiempo',G.fmt(T)],['Récord aquí',Math.max(n,o)+' de 6']],n*38*[.9,1.1,1.4][G.cfg.dif]+(n==6?120:0),n>3)}
}

/* ---------- dos jugadores: el 1 huye y el 2 es la policía ---------- */
class Persecucion{
  constructor(G){this.G=G}
  start(v){const G=this.G;this.v=v;this.b=0;this.t=0;this.sn=0;this.lim=120;if(!this.bar){const L=Lump().add(new THREE.BoxGeometry(1.1,.05,.24),'#15171a',0,.03,0),g=(c,x)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.48,.12,.2),patch(new THREE.MeshStandardMaterial({color:hex(c),emissive:hex(c),emissiveIntensity:1,roughness:.2}),{key:'std'}));m.position.set(x,.11,0);return m};this.bar=new THREE.Group();this.bar.add(new THREE.Mesh(L.done(),lumpMat()),this.r=g('#ff1a10',-.27),this.a=g('#1040ff',.27));this.bar.userData.dyn=1}
    let y=0;const F=v.m.geo.userData.f;for(let z=-.6;z<=.3;z+=.1)y=Math.max(y,F(z,3));this.bar.position.set(0,y+.02,-.1);v.m.body.add(this.bar);const u=v.m.u;u.uC1.value.set(.9,.9,.9);u.uC2.value.set(.012,.013,.016)}
  stop(){this.bar?.removeFromParent()}
  logic(dt,D){const G=this.G,a=G.phys,v=this.v;this.t+=dt;const s=Math.sin(this.t*5);this.r.material.emissiveIntensity=2.2+2*s;this.a.material.emissiveIntensity=2.2-2*s;
    if((this.sn-=dt)<0){this.sn=.42;this.s2=!this.s2;G.snd.tone?.(this.s2?780:590,.4,.05)}
    const d=this.d=a.p.distanceTo(v.ph.p),c=d<9;this.b=clamp(this.b+dt*(c?a.speed<4?.6:.24:-.07),0,1);const left=Math.max(0,this.lim-this.t);this.tx=['Aguanta '+Math.ceil(left)+' s · '+Math.round(d)+' m · Detención '+Math.round(this.b*100)+' %','Quedan '+Math.ceil(left)+' s · a '+Math.round(d)+' m · Detención '+Math.round(this.b*100)+' %'];
    if(c&&!this.c)D.msg(1,'¡No lo sueltes!',1.5);this.c=c;return this.b>=1?1:left<=0||D.fin[0]?0:-1}
}
