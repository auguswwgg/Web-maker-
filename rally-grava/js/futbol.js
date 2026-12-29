'use strict';
/* Fútbol con coches: cancha con porterías, balón con física propia y reglas. Usa la misma base que las arenas de combate */
ARENAS.cancha={n:'Cancha',d:'',R:34,Rz:52,sq:1,base:0,soc:1,id:'cancha'};
{const a=ARENAS.cancha;a.stg={...STAGES[0],mu:1.15,flat:.12,nf:0,laps:1,alts:[],jl:[],storm:undefined,grassN:.25,seed:856,dust:'#7f9a5c',mud:'#4a5a34',id:'a-cancha',name:'Estadio',arena:'cancha',scale:1,pts:circ(20)}}
const GOAL={w:9,h:6.2,d:4.5},BR=1.55;
const CANCHA_GL=`float g=vfbm(uv*2.6),k=vn(uv*34.),st=step(.5,fract(uv.y/13.));c=mix(vec3(.05,.19,.035),vec3(.075,.26,.05),st)*(.72+.45*g)*(.8+.4*k);
 vec2 a=abs(uv);float l=9.;l=min(l,abs(a.x-32.));l=min(l,abs(a.y-50.));if(a.x>32.1||a.y>50.1)l=9.;l=min(l,a.y);l=min(l,abs(length(uv)-9.));if(a.y>36.&&a.y<50.)l=min(l,abs(a.x-17.));if(a.x<17.)l=min(l,abs(a.y-36.));l=min(l,max(0.,length(uv)-.45));
 c=mix(c,vec3(.78)*(.8+.3*g),smoothstep(.17,.09,l)*(.82+.18*k));c*=1.-.3*smoothstep(.55,.75,vfbm(uv*.35+7.));ah=k*.012+g*.03;aro=.95;`;
function canchaDeco(W,{put,Bx,cy,seat,mats,rnd,G}){const A=W.ar,X=A.R,Z=A.Rz,HP=Math.PI/2;
  const ads=canvasTex(2048,128,(c,w,h)=>{c.fillStyle='#0d1016';c.fillRect(0,0,w,h);['FIERAS 4X4 RALLY','TACOS EL VOLCADO','GOOOL','LLANTAS EL PONCHADO'].forEach((t,i)=>{c.fillStyle=['#ffd21f','#ff4a3a','#fff','#4ac8ff'][i];c.font='italic 900 84px "Saira Condensed",Arial';c.textBaseline='middle';c.textAlign='center';c.fillText(t,256+i*512,h/2+6,470)})});ads.wrapS=THREE.RepeatWrapping;W.disp.push(ads);
  const am=patch(new THREE.MeshStandardMaterial({map:ads,emissiveMap:ads,emissive:0xffffff,emissiveIntensity:.55,roughness:.4}),{key:'anuncio'});
  const side=(x,z,ry,len)=>{const g=new THREE.PlaneGeometry(len,1.6),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*len/34);const m=new THREE.Mesh(g,am);m.position.set(x,AF+.8,z);m.rotation.y=ry;G.add(m)};
  for(const s of[-1,1]){side(s*(X+.02),0,-s*HP,Z*2);put('steel',Bx(.3,1.7,Z*2),s*(X+.2),.82,0);for(const t of[-1,1]){const l=X-GOAL.w;side(t*(GOAL.w+l/2),s*(Z+.02),s>0?Math.PI:0,l);put('steel',Bx(l,1.7,.3),t*(GOAL.w+l/2),.82,s*(Z+.2))}
    // portería: postes, red y fondo
    const col=s>0?'#ff5a2a':'#2f8cff';for(const t of[-1,1])put('goal'+(s>0?1:0),cy(.17,.17,GOAL.h,14),t*GOAL.w,GOAL.h/2,s*Z);put('goal'+(s>0?1:0),cy(.17,.17,GOAL.w*2+.34,14),0,GOAL.h,s*Z,0,0,HP);
    mats['goal'+(s>0?1:0)]=()=>patch(new THREE.MeshStandardMaterial({color:hex(col),emissive:hex(col),emissiveIntensity:.9,roughness:.35}),{key:'std'});
    const net=canvasTex(64,64,(c,w)=>{c.clearRect(0,0,w,w);c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(0,0,w,w)});net.wrapS=net.wrapT=THREE.RepeatWrapping;W.disp.push(net);const nm=patch(new THREE.MeshStandardMaterial({map:net,alphaTest:.35,side:THREE.DoubleSide,roughness:.8}),{key:'stdm'}),pl=(w,h,x,y,z,ry,rx=0)=>{const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/.5,u.getY(i)*h/.5);const m=new THREE.Mesh(g,nm);m.position.set(x,AF+y,z);m.rotation.set(rx,ry,0,'YXZ');G.add(m)};
    pl(GOAL.w*2,GOAL.h,0,GOAL.h/2,s*(Z+GOAL.d),0);for(const t of[-1,1])pl(GOAL.d,GOAL.h,t*GOAL.w,GOAL.h/2,s*(Z+GOAL.d/2),HP);pl(GOAL.w*2,GOAL.d,0,GOAL.h,s*(Z+GOAL.d/2),0,HP)}
  // gradas y reflectores
  for(const s of[-1,1])for(let j=0;j<9;j++){const x=s*(X+4+j*1.9),y=.9+j*1.15;put('steel',Bx(1.9,.35,Z*1.9),x,y-.3,0);put('dark',Bx(.1,1.15,Z*1.9),x-s*.95,y-.85,0);for(let i=0;i<Z*1.8;i++)if(rnd()<.7)seat(x,y-.1,-Z*.92+i*1.02+rnd()*.3,s>0?-HP:HP)}
  for(const s of[-1,1])for(let j=0;j<6;j++){const z=s*(Z+9+j*1.9),y=.9+j*1.15;put('steel',Bx(X*1.8,.35,1.9),0,y-.3,z);for(let i=0;i<X*1.7;i++)if(rnd()<.65)seat(-X*.87+i*1.02+rnd()*.3,y-.1,z,s>0?Math.PI:0)}
  for(const x of[-1,1])for(const z of[-1,1]){put('steel',cy(.35,.5,26,12),x*(X+24),12,z*(Z+4));for(let i=0;i<8;i++)put('glow',Bx(1.3,.9,.2),x*(X+23.4)+(i%4-1.5)*1.6*(z>0?1:-1)*.7,24.5+(i>>2)*1.2,z*(Z+3.6)-(i%4-1.5)*1.1*x,Math.atan2(-x*X,-z*Z),0,0,'#fff3dc')}}
{const f=World.prototype.wall;World.prototype.wall=function(ph){const h=f.call(this,ph);if(h>1&&this.ar.soc)ph.v.y+=Math.min(1.5,h*.05);return h}}
Object.assign(Combat.prototype,{
  fSetup(){const G=this.G;this.gl=[0,0];this.fT=180;this.hold=0;this.last=null;this.gold=0;this.mine=0;
    const n=G.riv.length;G.riv.forEach((v,i)=>{v.team=v.p2?1:this.p2?(i%2?0:1):i<Math.floor(n/2)?0:1;v.nm=v.p2?'Jugador 2':PILOTO(i);this.spawn(v,{hp:100});v.inv=0;v.out=false});
    G.riv.filter(v=>v.team==0&&!v.p2).concat(G.riv.filter(v=>v.team==1&&!v.p2)).forEach((v,i,L)=>{v.rol=L.filter((o,j)=>o.team==v.team&&j<i).length});
    for(const v of G.riv){const c=hex(v.team?'#e8481a':'#1f6fe0');v.m.u.uC1.value.copy(c);if(!v.p2)v.m.u.uC2.value.set(.85,.85,.85)}
    for(const[x,z]of[[24,0],[-24,0],[24,36],[-24,36],[24,-36],[-24,-36]])this.sp.push(this.spot(x,z,this.roll()));
    if(!this.ball){const phi=1.618,V=[];for(const a of[-1,1])for(const b of[-phi,phi])V.push([0,a,b],[a,b,0],[b,0,a]);
      this.ball=new THREE.Mesh(new THREE.SphereGeometry(BR,40,28),patch(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.35}),{key:'balon',vertPars:'varying vec3 vL;',begin:'vL=normalize(position);',fragPars:'varying vec3 vL;',color:'float b1=-1.,b2=-1.;'+V.map(v=>{const l=Math.hypot(...v);return`{float d=dot(vL,vec3(${v.map(q=>(q/l).toFixed(4))}));if(d>b1){b2=b1;b1=d;}else b2=max(b2,d);}`}).join('')+'diffuseColor.rgb=mix(vec3(.86),vec3(.03),smoothstep(.925,.93,b1));diffuseColor.rgb*=1.-.75*smoothstep(.012,.0,abs(b1-b2))*step(b1,.93);'}));this.ball.castShadow=true;this.ball.userData.dyn=1;
      const rg=new THREE.RingGeometry(1.25,1.5,40);rg.rotateX(-HPI);this.ring=new THREE.Mesh(rg,patch(new THREE.MeshStandardMaterial({color:0,emissive:0xffd21f,emissiveIntensity:2,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),{key:'std'}));this.ring.userData.dyn=1;this.root.add(this.ball,this.ring)}
    this.ball.visible=this.ring.visible=true;this.b={p:V3(),v:V3(),w:V3()};this.kick_()},
  fStop(){if(this.ball)this.ball.visible=this.ring.visible=false},
  /* saque: todos a su lugar y balón al centro */
  kick_(){const G=this.G,b=this.b;b.p.set(0,AF+BR+4,0);b.v.set((Math.random()-.5)*2,0,0);b.w.set(0,0,0);this.hold=0;const put=(ph,t,i,o)=>{const s=t?1:-1;ph.placeAt([0,-13,13,0][i],s*[24,30,30,44][i],s>0?Math.PI:0)};
    put(G.phys,0,0);G.respawnSoft();let a=1,c=this.p2?1:0;for(const v of G.riv){v.ph.v.set(0,0,0);if(v.p2)put(v.ph,1,0);else if(v.team)put(v.ph,1,c++);else put(v.ph,0,a++);v.p0.copy(v.ph.p);v.q0.copy(v.ph.q);v.back=v.stk=0}},
  fRules(dt){const G=this.G,b=this.b,W=G.world,A=W.ar;if(this.ended)return;if(this.hold>0){if((this.hold-=dt)<=0){if(this.over_)this.done(this.gl[0]>this.gl[1]);else this.kick_()}}else if((this.fT-=dt)<=0){this.fT=0;if(this.gl[0]!=this.gl[1]){this.winF=this.gl[0]>this.gl[1]?this.me:this.p2;this.done(this.gl[0]>this.gl[1]);return}if(!this.gold){this.gold=1;G.big('Gol de oro');G.snd.beep(990,.3)}}
    const n=Math.max(1,Math.ceil(dt/.0084)),h=dt/n,wall=(ax,lim,e)=>{const s=Math.sign(b.p[ax]);if(Math.abs(b.p[ax])>lim-BR){b.p[ax]=s*(lim-BR);if(b.v[ax]*s>0){if(b.v[ax]*s>4)this.sfx('pica',b.p);b.v[ax]*=-e}}};
    for(let k=0;k<n;k++){b.v.y-=9.4*h;b.v.multiplyScalar(1-h*.12);b.p.addScaledVector(b.v,h);
      if(b.p.y<AF+BR){b.p.y=AF+BR;if(b.v.y<0){if(b.v.y<-3)this.sfx('pica',b.p);b.v.y*=-.62;if(b.v.y<.6)b.v.y=0}b.v.x*=1-h*.45;b.v.z*=1-h*.45;b.w.set(b.v.z/BR,0,-b.v.x/BR)}
      if(b.p.y>AF+24&&b.v.y>0)b.v.y*=-.5;
      const s=Math.sign(b.p.z),in_=Math.abs(b.p.x)<GOAL.w-BR*.5&&b.p.y<AF+GOAL.h-BR*.4;wall('x',A.R,.72);
      if(Math.abs(b.p.z)>A.Rz-BR){if(in_||Math.abs(b.p.z)>A.Rz+.2){if(Math.abs(b.p.z)>A.Rz+BR*.6&&!this.hold)this.gol(s>0?0:1);if(Math.abs(b.p.x)>GOAL.w-BR){b.p.x=Math.sign(b.p.x)*(GOAL.w-BR);b.v.x*=-.3}if(b.p.y>AF+GOAL.h-BR){b.p.y=AF+GOAL.h-BR;b.v.y=-Math.abs(b.v.y)*.3}if(Math.abs(b.p.z)>A.Rz+GOAL.d-BR){b.p.z=s*(A.Rz+GOAL.d-BR);b.v.z*=-.2;b.v.x*=.7}}else wall('z',A.Rz,.72)}
      for(const f of this.all()){const ph=f.ph,q=V3().subVectors(b.p,ph.p);if(q.lengthSq()>16)continue;const L=q.clone().applyQuaternion(new THREE.Quaternion().copy(ph.q).invert()),c=V3(clamp(L.x,-.92,.92),clamp(L.y,-.6,.55),clamp(L.z,-2.1,2.1)),d=L.clone().sub(c),l=d.length();if(l>=BR||l<1e-4)continue;const N=d.divideScalar(l).applyQuaternion(ph.q);if(N.y<.12&&b.p.y<AF+BR+.2)N.y=.12,N.normalize();b.p.addScaledVector(N,BR-l);const vc=ph.v.clone().add(V3().crossVectors(ph.w,V3().subVectors(b.p,ph.p))),vn=V3().subVectors(b.v,vc).dot(N);if(vn>=0)continue;const J=-vn*1.75;b.v.addScaledVector(N,J);b.v.y+=Math.min(5,J*.13);ph.v.addScaledVector(N,-J*.09);if(b.v.length()>46)b.v.setLength(46);this.last=f;if(J>3){this.sfx('pica',b.p);if(f.me){PAD.kick(clamp(J/25,.1,1));G.shake(clamp(J/40,0,.5))}}}}
    const l=b.w.length();if(l>.05)this.ball.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(b.w.clone().divideScalar(l),l*dt))},
  gol(t){const G=this.G,f=this.last,own=f&&f.team!=t;this.gl[t]++;this.hold=2.6;const n=f?f.name:'';if(f?.me&&!own)this.mine++,G.reto?.('gol',1);G.big('¡Goool!');if(this.p2){this.tell(t?this.p2:this.me,'¡Gol!');}else G.trick(t?'Gol del equipo naranja':'Gol de tu equipo',own?'Autogol de '+n:n);if(this.gold||this.gl[t]>=5){this.over_=1;this.winF=t?this.p2:this.me}else this.over_=0;
    const A=G.world.ar,p=this.b.p;if(A.ch)A.ch.value=1.6;this.sfx('cheer');this.sfx('cheer');G.snd.beep(t?330:990,.5);const C=t?[C3(7,1.8,.4),C3(7,4,.5)]:[C3(.5,2,8),C3(2,5,9)],R=Math.random;for(let i=0;i<70;i++)G.emit(p.x+(R()-.5)*8,p.y+R()*3,p.z,(R()-.5)*14,5+R()*12,-Math.sign(p.z)*R()*12,.05+R()*.07,0,1.2+R(),pick(C),1,2,9,.5);G.shake(.5)},
  /* rivales: uno ataca, otro cuida la portería */
  fGoal(v){const b=this.b,p=v.ph.p,s=v.team?-1:1,A=this.G.world.ar,D=this.G.cfg.dif,lead=clamp(p.distanceTo(b.p)/24,.1,1),bx=clamp(b.p.x+b.v.x*lead,-A.R+2,A.R-2),bz=clamp(b.p.z+b.v.z*lead,-A.Rz+2,A.Rz-2);v.tg=null;
    if(this.hold>0)return[0,-s*30,30];if(v.rol==1&&(b.p.z*s>-14)){const gz=-s*(A.Rz-9);return[clamp(b.p.x*.35,-8,8),gz,Math.hypot(p.x-b.p.x*.35,p.z-gz)<5?3:30]}
    // colócate detrás del balón mirando a la portería contraria
    const gx=clamp(bx*.2,-5,5),dx=gx-bx,dz=s*A.Rz-bz,l=Math.hypot(dx,dz)||1,ox=bx-dx/l*5.5,oz=bz-dz/l*5.5,beh=(p.x-bx)*dx/l+(p.z-bz)*dz/l,la=Math.abs((p.x-bx)*dz/l-(p.z-bz)*dx/l);
    if(beh<-1.5&&la<2.6+D)return[bx+dx/l*3,bz+dz/l*3,40];if(beh>-1){const q=la<4?Math.sign((p.x-bx)*dz/l-(p.z-bz)*dx/l)||1:0;return[clamp(ox+dz/l*q*7,-A.R+3,A.R-3),clamp(oz-dx/l*q*7,-A.Rz+3,A.Rz-3),40]}return[ox,oz,40]},
  fDraw(){const b=this.b;this.ball.position.copy(b.p);this.ring.position.set(b.p.x,this.G.world.hAt(clamp(b.p.x,-33,33),clamp(b.p.z,-51,51))+.06,b.p.z);const k=clamp((b.p.y-AF-BR)/6,0,1);this.ring.visible=k>.04;this.ring.scale.setScalar(1+k*.8)},
  fTime(){return this.gold?'Gol de oro':Math.floor(this.fT/60)+':'+String(Math.floor(this.fT%60)).padStart(2,'0')},
  fHud(set){const G=this.G;set('time',this.gl[0]+' – '+this.gl[1]);set('pos',this.fTime());set('split','Tú azul, atacas al naranja');for(const b of this.bars)b.hidden=true;const e=this.bars[0],v=this.b.p.clone();v.y+=2.4;v.project(G.cam);const w=innerWidth,h=innerHeight,off=v.z>1||Math.abs(v.x)>.95||Math.abs(v.y)>.95;e.hidden=!off;if(!off)return;let x=v.x,y=v.y;if(v.z>1){x=-x;y=-1}const a=Math.atan2(x*w,(v.z>1?-.4:y)*h),R=Math.min(w,h)*.34;e.className='off';if(e.dataset.n!='Balón')e.dataset.n=e.firstChild.textContent='Balón';e.children[1].firstChild.style.width='100%';e.style.transform=`translate(${(w/2+Math.sin(a)*Math.max(R,w*.28)).toFixed(0)}px,${(h*.46-Math.cos(a)*R*.8).toFixed(0)}px) rotate(${a.toFixed(2)}rad)`}
});
const PILOTO=i=>['Beto','Nayeli','Iker','Ximena','Rulo'][i%5];
{const f=Combat.prototype.sfx;Combat.prototype.sfx=function(n,p){if(n=='pica'){const v=p?clamp(1.1-this.G.cam.position.distanceTo(p)/70,.1,1):1;if(this.t-(this.pT||0)<.07)return;this.pT=this.t;this.G.snd.burst(150,.8*v,.14);this.G.snd.burst(620,.25*v,.05,'bandpass');return}f.call(this,n,p)}}
