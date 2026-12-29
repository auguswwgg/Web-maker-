'use strict';
/* Física: cuerpo rígido 6DOF, suspensión por raycast en cada rueda, neumático con elipse de fricción. Paso fijo de 120 Hz */
const GRAV=10.6,DT=1/120;
const on0=p=>p.onGround>0; // apoyado en el suelo pesa siempre completo; en el aire, los chorros lo aligeran
const cgOf=S=>S.cg||.42+(S.lift||0)*.7;
class CarPhysics{
  constructor(spec,world,env){
    this.S=spec;this.W=world;this.cl=env.cl||CL0;this.wetMu=env.cl?env.cl.mu:env.rain?.86:1;this.aq=0;this.vt=Math.random()*40;this.raf=0;
    this.p=V3();this.q=new THREE.Quaternion();this.v=V3();this.w=V3();this.R=new THREE.Matrix3();this.m4=new THREE.Matrix4();
    const S=spec,m=S.mass;this.lift=S.lift||0;this.cg=cgOf(S);this.sube=S.sube||0;this.roc=[];this.rt=0;this.paso=S.paso||(S.x4?.7:0);
    this.I=V3(m*(1.45**2+3.9**2)/12*1.05,m*(1.7**2+3.9**2)/12*1.05,m*(1.7**2+1.3**2)/12*1.5);
    this.rest=S.travel||.34;const sl=this.sl=this.rest-.1;this.k=m*GRAV*(world.st.g||1)/4/.1;this.c=2*.42*Math.sqrt(this.k*m/4);
    this.wh=[[1,S.axF],[-1,S.axF],[1,S.axR],[-1,S.axR]].map(([x,z],i)=>({l:V3(x*S.tw,(S.alt??S.r+this.lift)+sl-this.cg,z),front:i<2,len:sl,comp:0,on:false,spin:0,om:0,slip:0,lat:40,surf:0,pt:V3(),n:V3(0,1,0),load:0,depth:0}));
    this.steer=0;this.thr=0;this.brk=0;this.hb=0;this.gear=1;this.rpm=900;this.shift=0;this.speed=0;this.air=0;this.hits=[];this.flip=0;this.splash=0;this.slipA=0;
    this.hull=[];for(const x of[-.82,.82])for(const[y,z,k]of[[S.hy||.28,S.hz||1.85,1],[S.hy||.28,-(S.hz||1.85),1],[S.ht||1.25,.3,.75],[S.ht||1.25,-1,.75]])this.hull.push(V3(x*k,y+this.lift-this.cg,z));
    this.nosq=1;this.nosOn=false;
    this.t={a:V3(),b:V3(),c:V3(),f:V3(),s:V3(),n:V3(),r:V3(),F:V3(),T:V3(),up:V3(),fw:V3(),lf:V3()};
  }
  place(i,back=0,lat=0){this.W.pie=1e9;const T=this.W.track;i=T.w(Math.round(i-back));const x=T.x[i]+T.tz[i]*lat,z=T.z[i]-T.tx[i]*lat;const n=this.W.normalAt(x,z,V3()),f=V3(T.tx[i],0,T.tz[i]);f.addScaledVector(n,-f.dot(n)).normalize();const l=V3().crossVectors(n,f);
    this.q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(l,n,f));this.p.set(x,this.W.ground(x,z)+this.cg+this.sube+.06,z);this.v.set(0,0,0);this.w.set(0,0,0);this.steer=0;this.flip=0;this.gear=1;for(const w of this.wh){w.om=0;w.len=this.sl}}
  placeAt(x,z,a){this.W.pie=1e9;const n=this.W.normalAt(x,z,V3()),f=V3(Math.sin(a),0,Math.cos(a));f.addScaledVector(n,-f.dot(n)).normalize();this.q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3().crossVectors(n,f),n,f));this.p.set(x,this.W.ground(x,z)+this.cg+this.sube+.06,z);this.v.set(0,0,0);this.w.set(0,0,0);this.flip=0;for(const w of this.wh){w.om=0;w.len=this.sl}}
  /* fuera del camino, el coche busca volver: apunta hacia la pista mientras el jugador no gire para el otro lado. Devuelve -1..1 */
  regreso(inp){const W=this.W;if(W.ar||W.st.room)return 0;const x=this.p.x,z=this.p.z,l=W.latAt(x,z),d=Math.abs(l)-RW-.8;if(!(d>0)||d>70)return 0;let gx=W.latAt(x+1.5,z)-W.latAt(x-1.5,z),gz=W.latAt(x,z+1.5)-W.latAt(x,z-1.5);const n=Math.hypot(gx,gz);if(n<.6)return 0;const s=-Math.sign(l)/n;gx*=s;gz*=s;
    const f=this.t.fw,q=f.x*-gz+f.z*gx<0?-1:1,k=clamp(.25+d/14,0,1.1),dx=-gz*q+gx*k,dz=gx*q+gz*k,e=Math.atan2(f.z*dx-f.x*dz,f.x*dx+f.z*dz),h=inp.steer*Math.sign(e);
    return clamp(e*1.5,-1,1)*smooth(0,3,d)*(h<-.12?0:inp.hb>.1?.3:1)}
  /* piedras que esta suspensión puede trepar: las ruedas las sienten como terreno */
  piedra(x,z,w){let y=0;for(const c of this.roc){let dx=x-c.x,dz=z-c.z,R=c.r+this.S.r*.6;if(c.an){const u=dx*c.ax+dz*c.az;if(Math.abs(dx*c.az-dz*c.ax)>c.r)continue;dx=c.ax*u;dz=c.az*u;R=c.an+this.S.r*.6}const q=1-(dx*dx+dz*dz)/(R*R);if(q<=0)continue;const h=c.hh*q;if(h>y){y=h;const g=2*c.hh/(R*R)*.55;w.gx=dx*g;w.gz=dz*g}}return y}
  force(F,at){this.t.F.add(F);this.t.T.add(this.t.r.copy(at).cross(F))}
  step(inp){this.W.pie=this.p.y;
    const t=this.t,S=this.S,W=this.W,m=S.mass,dt=DT;
    this.m4.makeRotationFromQuaternion(this.q);const e=this.m4.elements;t.lf.set(e[0],e[1],e[2]);t.up.set(e[4],e[5],e[6]);t.fw.set(e[8],e[9],e[10]);
    const vf=this.v.dot(t.fw),vs=this.v.dot(t.lf),sp=this.speed=this.v.length();
    this.vf=vf;this.slipA=sp>3?Math.atan2(vs,Math.abs(vf)):0;
    // entradas suavizadas; dirección sensible a la velocidad con contravolante asistido
    const maxS=lerp(.64,.25,smooth(4,42,sp))*S.steer;let tgt=inp.steer*maxS;if(vf>5)tgt+=clamp(this.slipA,-.6,.6)*.62;const ay=this.fly&&vf>4&&this.onGround>1?this.regreso(inp):0;this.ay=ay;tgt=clamp(tgt+ay*.4,-.66,.66);
    this.steer+=clamp(tgt-this.steer,-dt*5.6,dt*5.6);
    let thr=inp.thr,brk=inp.brk,rev=0;if(vf<1.2&&brk>.05&&thr<.05){rev=brk;brk=0}if(vf<-1&&thr>.05){brk=thr;thr=0}
    this.thr=thr;this.brk=brk;this.hb=inp.hb;this.rev=rev>0;
    // motor y caja automática de 6 marchas
    const top=[0,14,22,31,40,50,62],av=Math.abs(vf);if(this.shift>0)this.shift-=dt;
    else if(this.gear<6&&av>top[this.gear]*.93&&thr>.1){this.gear++;this.shift=.13*(1-.07*(S.turbo||0));this.shifted=1}else if(this.gear>1&&av<top[this.gear-1]*.72){this.gear--;this.shift=.08;this.shifted=-1}
    let om=0;for(const w of this.wh)om=Math.max(om,Math.abs(w.om)*S.r);
    const rt=clamp(1100+6900*Math.max(av,om*.75)/top[this.gear],1100+thr*(this.locked?4200:700),8100);this.rpm+=(rt-this.rpm)*Math.min(1,dt*14);
    let drive=0;if(!this.locked){const tb=S.turbo||0,P=S.power*1000*(1+.05*tb*(1-smooth(12,45,av)))*(.82+.18*Math.sin(clamp(this.rpm/8000,0,1)*2.6));drive=thr*Math.min(m*(9.4+.22*tb),P/Math.max(av,4))*(this.shift>0?.35:1);if(rev)drive=-rev*m*4.2*clamp(1-(-vf)/9,0,1)}
    const G=this.G=GRAV*(W.st.g?(on0(this)?W.st.g:W.gAt(this.p.x,this.p.z)):1);t.F.set(0,-G*m,0);t.T.set(0,0,0);
    // nitro (solo si se compró): empuja hacia adelante, se vacía al usarlo y se llena solo. No sube mucho la punta, para que el coche siga siendo manejable
    if(S.nos){const vm=Math.cbrt(S.power*1000/.62)*.92;this.nosOn=!!inp.nos&&!this.locked&&vf>-2&&t.up.y>.2&&(this.nosOn?this.nosq>0:this.nosq>.12);if(this.nosOn){this.nosq=Math.max(0,this.nosq-dt/(1.7+.32*(S.tnq||0)));const c=m*(3.4+.4*S.nos)*(this.onGround>0?1:.45)*(1-smooth(vm*.8,vm*1.08,av));t.F.addScaledVector(t.fw,c)}else this.nosq=Math.min(1,this.nosq+dt/(11-.75*(S.tnq||0)))}
    // clima: charcos que hacen flotar las llantas (aq) y nieve de altura
    const cl=this.cl,AL=W.st.nev?1-.36*smooth(W.st.nev[0],W.st.nev[1],this.p.y):1;this.aq=cl.aqua?cl.aqua*smooth(19,38,sp)*smooth(-.05,.4,W.noise(this.p.x*.045,this.p.z*.045)):0;const muC=this.muC=this.wetMu*AL*(1-.4*this.aq),arr=cl.arr+(1-AL)*.1;
    let on=0,dep=0;if((this.paso||W.st.t4)&&--this.rt<0){this.rt=5;this.roc.length=0;W.near(this.p.x,this.p.z,c=>{if(c.libre||c.hh<=this.paso)this.roc.push(c)})}
    for(const w of this.wh){
      t.a.copy(w.l).applyQuaternion(this.q);const ax=this.p.x+t.a.x,ay=this.p.y+t.a.y,az=this.p.z+t.a.z;
      let hx=ax,hz=az,h=W.ground(hx,hz);W.normalAt(hx,hz,w.n);let un=t.up.dot(w.n);w.on=false;w.depth=0;
      const max=this.rest+S.r;let L=max+1;
      if(un>.25){L=((ay-h)*w.n.y)/un;hx=ax-t.up.x*L;hz=az-t.up.z*L;if(L<max+1){h=W.ground(hx,hz);W.normalAt(hx,hz,w.n);un=Math.max(t.up.dot(w.n),.25);L=((ax-hx)*w.n.x+(ay-h)*w.n.y+(az-hz)*w.n.z)/un}}
      const lat=w.lat=W.latAt(hx,hz),al=Math.abs(lat);
      // rugosidad del firme
      const off=al>RW+.8,ice=W.st.ice&&h<=.001;const bump=ice?0:W.noise(hx*1.9,hz*1.9)*(off?.034:.02)*(S.off?.75:1);L-=bump;if(this.roc.length){const y=this.piedra(hx,hz,w);if(y>0){L-=y*un;w.n.x+=w.gx;w.n.z+=w.gz;w.n.normalize()}}
      let comp=max-L;w.pt.set(hx,h,hz);w.load=0;w.slip*=.86;
      if(comp>0){
        w.on=true;on++;const len=clamp(L-S.r,.02,this.rest);
        t.b.copy(this.w).cross(t.a.addScaledVector(t.up,-Math.min(L,max))).add(this.v); // velocidad en el contacto
        const vn=t.b.dot(w.n);let N=this.k*comp-this.c*vn*(vn<0?1:1.25);if(comp>this.rest-.05)N+=(comp-this.rest+.05)*this.k*4;N=clamp(N,0,m*GRAV*(W.st.g||1)*(S.sus?4.6+S.sus*.4:S.travel?4.6:3.6));w.load=N;
        // dirección de la rueda sobre el plano del suelo
        const st=w.front?this.steer:0;t.f.copy(t.fw).multiplyScalar(Math.cos(st)).addScaledVector(t.lf,Math.sin(st));t.f.addScaledVector(w.n,-t.f.dot(w.n)).normalize();t.s.crossVectors(w.n,t.f);
        const wf=t.b.dot(t.f),ws=t.b.dot(t.s);
        let mu=1.22*S.grip*muC*W.st.mu*(off?lerp(.96,.9,smooth(RW,9,al))*(1+((S.off||1)-1)*.65):1);if(ice)mu=.42;
        w.surf=ice?2:off?1:0;const wl=W.wl||0;if(!W.st.ice&&h<wl-.02){w.depth=wl-h;dep=Math.max(dep,wl-h);mu*=.8}
        let Fm=mu*N;
        const share=(w.front?S.split:1-S.split)/2;let Fx=drive*share;
        const bk=brk*m*GRAV*1.05*(1+.12*(S.fre||0))*(w.front?.3:.2);if(bk>0)Fx-=Math.sign(wf)*Math.min(bk,Math.abs(wf)*m/4/dt*.5);
        let latK=1;if(this.hb>.1&&!w.front){Fx-=Math.sign(wf)*Math.min(Fm*.55,Math.abs(wf)*m/4/dt*.4);latK=.46;w.om*=.7}
        Fx-=clamp(wf*m/4/dt*.2,-1,1)*m*((off?.1:.06)+arr*(off?1.6:1))*(1+av*.02); // rodadura; la nieve suelta y el lodo frenan más
        const sa=Math.atan2(ws,Math.abs(wf)+1.6);let Fy=-Math.sin(1.42*Math.atan(7.5*sa))*Fm*latK*(w.front?1:1.06);
        const cap=Math.abs(ws)*m/4/dt*.55;Fy=clamp(Fy,-cap,cap);
        const tot=Math.hypot(Fx,Fy);if(tot>Fm){const k=Fm/tot;w.slip=Math.max(w.slip,clamp((tot/Fm-1)*1.2,0,1));Fx*=lerp(k,1,.12);Fy*=k}
        w.slip=Math.max(w.slip,clamp((Math.abs(ws)-1.2)/6,0,1),this.hb>.1&&!w.front&&av>3?.9:0);
        const want=wf/S.r+(drive*share>Fm*.7?Math.sign(drive)*9*(thr||rev):0);w.om+=(want-w.om)*Math.min(1,dt*30);
        t.c.copy(w.n).multiplyScalar(N).addScaledVector(t.f,Fx).addScaledVector(t.s,Fy);
        // brazo de palanca vertical reducido: evita vuelcos poco divertidos
        t.b.copy(t.a).addScaledVector(t.up,this.cg*.62+this.sube);this.force(t.c,t.b);
        w.len+=(len-w.len)*.6;
      }else{w.len+=(this.rest-w.len)*Math.min(1,dt*10);w.om+=((thr?av/S.r+25*thr:w.om)-w.om)*dt*3}
      w.spin+=w.om*dt;
    }
    if(on===0)this.air+=dt;else{if(this.air>.35&&this.v.y<-1.5)this.hits.push(['aterriza',Math.min(1,this.air*.6)]);this.air=0}
    // aire y agua
    t.F.addScaledVector(this.v,-(.62*sp+14));if(on>1)t.F.addScaledVector(t.up,-1.1*sp*sp*.6);if(on>0&&W.st.g<1&&sp>6)t.F.addScaledVector(t.up,-m*(S.code?6.5:S.travel?4:2.4)); // en la Luna los coches traen propulsores que los pegan al suelo
    // viento: ráfagas de lado que van y vienen; pegan más en el aire y a los coches ligeros
    this.vt+=dt;if(cl.v&&!this.locked){const q=this.vt,g=smooth(-.25,.9,Math.sin(q*.62)*.6+Math.sin(q*1.7+1.3)*.4),d=.7+Math.sin(q*.05)*.9,a=this.raf=cl.v*(.25+g)*(on===0?1.4:1.5)*smooth(3,16,sp)*Math.pow(1400/m,.4)*m;t.F.x+=Math.cos(d)*a;t.F.z+=Math.sin(d)*a}else this.raf=0;
    this.depth=dep;if(dep>0){t.F.addScaledVector(this.v,-m*clamp(dep*1.5,0,1.7));this.splash=clamp(dep*3,0,1)*sp}else this.splash=0;
    // asistencia de guiñada y amortiguación angular
    t.b.copy(this.w);const wy=this.w.dot(t.up);if(on>1&&av>2){const maxY=1.22*GRAV*Math.min(1,W.st.g||1)*W.st.mu*Math.min(1,muC*1.12)/Math.max(av,7)*1.5,want=clamp((inp.steer*lerp(2.15,1.25,smooth(5,38,av))+this.ay*1.5)*Math.sign(vf),-maxY-.25,maxY+.25);t.T.addScaledVector(t.up,(want-wy)*this.I.y*(this.hb>.1?1.1:3.1))}
    // barra estabilizadora: con ruedas en el suelo endereza la carrocería respecto al terreno, más fuerte cuanto más se ladea
    if(on>0){const n=t.n.set(0,0,0);for(const w of this.wh)if(w.on)n.add(w.n);n.normalize();const r=t.lf.dot(n),wr=this.w.dot(t.fw)-0,x=Math.max(0,Math.abs(r)-.07);if(x>0)t.T.addScaledVector(t.fw,(-Math.sign(r)*Math.min(x*70,34)-(wr*r>0?wr*7:wr*2))*this.I.z)}
    // sin freno de mano, frena el giro cuando la cola ya se fue de más
    if(on>1&&this.hb<.1&&vf>0&&Math.abs(this.slipA)>.42&&wy*this.slipA<0)t.T.addScaledVector(t.up,-wy*clamp((Math.abs(this.slipA)-.42)*9,0,5)*this.I.y);
    if(on===0&&inp.hb>.1&&this.air>.12&&!this.locked){ // acrobacias en el aire
      const wx=this.w.dot(t.lf),wz=this.w.dot(t.fw),px=(inp.thr>.1?5.2:0)-(inp.brk>.1?5.2:0),pz=-inp.steer*5.6;t.T.addScaledVector(t.lf,(px-wx)*5*this.I.x);t.T.addScaledVector(t.fw,(pz-wz)*5*this.I.z);t.T.addScaledVector(t.up,-wy*2*this.I.y)}
    else if(on===0){const inv=t.up.y<0?Math.sign(t.lf.y||1)*9:0;t.T.addScaledVector(t.fw,-inv*this.I.z);t.T.addScaledVector(t.lf,(-this.w.dot(t.lf)*2.4+(t.fw.y-clamp(this.v.y/Math.max(sp,8),-.3,.25)*.6)*4)*this.I.x);t.T.addScaledVector(t.fw,(-this.w.dot(t.fw)*5-t.lf.y*14)*this.I.z);t.T.addScaledVector(t.up,-wy*1*this.I.y)}
    // al volar, el volante empuja a los lados, gira un poco el rumbo y ladea la carrocería; al soltarlo se estabiliza
    if(on===0&&this.fly&&!this.locked&&this.air>.08&&inp.hb<.1&&t.up.y>.3){const st=clamp(inp.steer,-1,1);if(Math.abs(st)>.05)this.fs=1;if(this.fs){let lx=t.fw.z,lz=-t.fw.x;const l=Math.hypot(lx,lz)||1;lx/=l;lz/=l;const vs=this.v.x*lx+this.v.z*lz,w=st*.4;
      const a=(st*(11+1.1*(S.aer||0))-vs)*(Math.abs(st)>.05?1.5:1.1);t.F.x+=lx*a*m;t.F.z+=lz*a*m;t.T.addScaledVector(t.up,(w-wy)*6*this.I.y);t.T.addScaledVector(t.fw,-st*1.1*this.I.z);const c=w*sp;t.F.x+=lx*c*m;t.F.z+=lz*c*m}}
    if(on>0)this.fs=0;
    // contacto de la carrocería con el terreno
    for(const h of this.hull){t.a.copy(h).applyQuaternion(this.q);const x=this.p.x+t.a.x,y=this.p.y+t.a.y,z=this.p.z+t.a.z,d=W.ground(x,z)-y;if(d>0){W.normalAt(x,z,t.n);t.b.copy(this.w).cross(t.a).add(this.v);const vn=t.b.dot(t.n);const N=clamp(d*m*110-vn*m*5,0,m*45);t.c.copy(t.b).addScaledVector(t.n,-vn);const l=t.c.length();if(l>5&&!(this.scr?.length>40))(this.scr||(this.scr=[])).push(x,y+d,z,l);t.c.multiplyScalar(l>.05?-N*.38/Math.max(l,1):0).addScaledVector(t.n,N);this.force(t.c,t.a);if(-vn>2.6)this.hits.push(['golpe',clamp(-vn/9,0,1),h.x,h.y+this.cg,h.z])}}
    // integrar
    this.v.addScaledVector(t.F,dt/m);
    const iq=this._iq||(this._iq=new THREE.Quaternion());iq.copy(this.q).conjugate();t.T.applyQuaternion(iq);t.a.copy(this.w).applyQuaternion(iq);
    t.a.x+=(t.T.x-(this.I.z-this.I.y)*t.a.y*t.a.z)/this.I.x*dt;t.a.y+=(t.T.y-(this.I.x-this.I.z)*t.a.z*t.a.x)/this.I.y*dt;t.a.z+=(t.T.z-(this.I.y-this.I.x)*t.a.x*t.a.y)/this.I.z*dt;
    t.a.multiplyScalar(1-dt*.35);this.w.copy(t.a.applyQuaternion(this.q)).clampLength(0,9);
    this.p.addScaledVector(this.v,dt);const l=this.w.length();if(l>1e-5){iq.setFromAxisAngle(t.a.copy(this.w).divideScalar(l),l*dt);this.q.premultiply(iq).normalize()}
    // obstáculos
    for(const o of[1.05,-1.05]){const cx=this.p.x+t.fw.x*o,cz=this.p.z+t.fw.z*o;W.near(cx,cz,c=>{if(this.p.y-.5>c.h||c.libre||c.hh<=this.paso)return;const dx=cx-c.x,dz=cz-c.z,r=c.r+.9,d2=dx*dx+dz*dz;if(d2>=r*r||d2<1e-6)return;const d=Math.sqrt(d2),nx=dx/d,nz=dz/d;this.p.x+=nx*(r-d);this.p.z+=nz*(r-d);
      const rx=t.fw.x*o,rz=t.fw.z*o,pvx=this.v.x+this.w.y*rz,pvz=this.v.z-this.w.y*rx,vn=pvx*nx+pvz*nz;if(vn>=0)return;if(c.t&&W.tumba(c,this,nx,nz,vn)){const g=W.pierde(c,m)*-vn;this.v.x+=nx*g;this.v.z+=nz*g;this.hits.push([c.kind,clamp(.13+g/14,0,.6),-(nx*t.lf.x+nz*t.lf.z)*.9,.75,o*1.4-(nx*t.fw.x+nz*t.fw.z)*.8]);return}const rn=rz*nx-rx*nz,J=-(1.28)*vn/(1/m+rn*rn/this.I.y);this.v.x+=nx*J/m;this.v.z+=nz*J/m;this.w.y+=clamp(rn*J/this.I.y,-1.5,1.5);if(vn<-1.5)this.hits.push([c.kind,clamp(-vn/16,0,1),-(nx*t.lf.x+nz*t.lf.z)*.9,.75,o*1.4-(nx*t.fw.x+nz*t.fw.z)*.8])})}
    const lim=W.st.room||752;for(const a of['x','z'])if(Math.abs(this.p[a])>lim){const s=Math.sign(this.p[a]);this.p[a]=s*lim;if(this.v[a]*s>0){if(this.v[a]*s>3)this.hits.push(['pared',clamp(this.v[a]*s/16,0,1)]);this.v[a]*=-.3}}
    this.onGround=on;if(t.up.y<.35&&sp<4)this.flip+=dt;else this.flip=0;
    if(!isFinite(this.p.x+this.v.x+this.q.x))this.bad=true;
  }
}
/* Piloto automático: calibra los tiempos de medalla y conduce en modo exhibición */
function autopilot(ph,W,idx,skill=1,T=W.routes[0],lane=0){
  const sp=ph.speed,la=clamp(5+sp*.42,7,24),i=T.w(idx+Math.round(la)),dx=T.x[i]+T.tz[i]*lane-ph.p.x,dz=T.z[i]-T.tx[i]*lane-ph.p.z;
  const f=ph.t.fw,ang=Math.atan2(f.z*dx-f.x*dz,f.x*dx+f.z*dz);let tv=60;const g0=Math.min(1,W.st.g||1),al=W.st.nev?1-.36*smooth(W.st.nev[0],W.st.nev[1],ph.p.y+4):1,cm=ph.wetMu*al,mu=10.4*g0*W.st.mu*cm*(ph.cl.aqua?.93:1)*ph.S.grip*skill,fr=6.2*g0*W.st.mu*Math.min(1,cm*1.08),pe=W.st.perfil?clamp((W.ground(T.x[T.w(idx+30)],T.z[T.w(idx+30)])-ph.p.y)/30,-.2,.2)*GRAV:0;
  for(let d=0;d<(g0<1?230:120);d+=4){const k=Math.abs(T.k[T.w(idx+d)]),vm=Math.sqrt(mu/Math.max(k,.002));tv=Math.min(tv,Math.sqrt(vm*vm+2*Math.max(fr+pe,1.6)*d))}
  for(const j of T.jl){const d=T.w(j.i-idx);if(d<150/g0)tv=Math.min(tv,Math.sqrt(j.v*j.v*(g0<1?.9:1.06)+2*4.5*g0*Math.max(d-4,0)))}
  for(const j of T.fl){const d=T.w(j-10-idx);if(d<60&&!W.st.ice)tv=Math.min(tv,Math.sqrt(19*19+12*d))}
  if(T.zl)for(const z of T.zl){const d=T.w(z.i-idx),d2=T.w(idx-z.i),v=z.v*(ph.S.sus?1+ph.S.sus*.12:1);if(d<70)tv=Math.min(tv,Math.sqrt(v*v+11*d));else if(d2<ZL)tv=Math.min(tv,v)}
  if(W.qb&&W.qb.freno(ph.p,sp))return{steer:clamp(ang*2.3,-1,1),thr:0,brk:sp>.6?1:0,hb:sp>.6?0:1};
  return{steer:clamp(ang*2.3,-1,1),thr:sp<tv?clamp((tv-sp)*.45,.12,1):0,brk:sp>tv+1.2?clamp((sp-tv)*.2,0,1):0,hb:0};
}

/* Choque entre coches: dos círculos por coche con impulso y momento */
function carHit(a,b){const d2=a.p.distanceToSquared(b.p);if(d2>36||Math.abs(a.p.y-b.p.y)>1.6)return 0;let hit=0;const ma=a.S.mass,mb=b.S.mass;
  for(const i of[1,-1])for(const j of[1,-1]){const fa=a.t.fw,fb=b.t.fw,ax=fa.x*i,az=fa.z*i,bx=fb.x*j,bz=fb.z*j;let nx=a.p.x+ax-b.p.x-bx,nz=a.p.z+az-b.p.z-bz;const d=Math.hypot(nx,nz);if(d>1.9||d<1e-4)continue;nx/=d;nz/=d;
    const pen=(1.9-d)*.5,sa=mb/(ma+mb);a.p.x+=nx*pen*sa;a.p.z+=nz*pen*sa;b.p.x-=nx*pen*(1-sa);b.p.z-=nz*pen*(1-sa);
    const vn=(a.v.x+a.w.y*az-b.v.x-b.w.y*bz)*nx+(a.v.z-a.w.y*ax-b.v.z+b.w.y*bx)*nz;if(vn>=0)continue;const ra=az*nx-ax*nz,rb=bz*nx-bx*nz,J=-1.25*vn/(1/ma+1/mb+ra*ra/a.I.y+rb*rb/b.I.y);
    a.v.x+=nx*J/ma;a.v.z+=nz*J/ma;a.w.y+=ra*J/a.I.y*.7;b.v.x-=nx*J/mb;b.v.z-=nz*J/mb;b.w.y-=rb*J/b.I.y*.7;hit=Math.max(hit,-vn)}
  return hit}
