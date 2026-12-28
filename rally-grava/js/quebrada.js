'use strict';
/* Vía Quebrada: cañón con pinos, dos cruces de tren y puentes viejos que se caen al pasar.
   La clase Quebrada vive en world.qb. Durante heights() elige rectas libres (marca), las empareja (nivela) y excava (talla) */
{const F=STAGES[0],D=STAGES[1];
STAGES.push({...F,id:'quebrada',name:'Vía Quebrada',desc:'Cruces de tren y puentes viejos que se caen mientras pasas',seed:733,scale:1,amp:1,mu:.99,nf:0,alts:[],jl:['M','S','S'],density:.55,grassN:.7,haze:'#e0b48c',
  tex:[[0,['#5a5a26','#8d8a45','#a08a50']],[1,['#74371f','#bb7044','#9c5433']],[2,['#80573a','#b98a62','#96755a']],[3,['#4a3222','#7c5a3c','#9a7048']]],dust:'#c39a72',water:['#123a36','#3f8074'],trees:['pine','bush'],grass:['#6a6a2c','#b8a75c'],mud:'#80573a',
  pts:[[-440,-470],[-300,-470],[-150,-470],[0,-470],[150,-470],[300,-470],[430,-455],[540,-390],[590,-270],[590,-130],[590,10],[590,150],[570,290],[490,390],[370,400],[290,320],[270,200],[270,60],[240,-80],[150,-170],[20,-190],[-90,-130],[-120,-10],[-100,130],[-90,270],[-130,400],[-240,470],[-380,470],[-500,420],[-575,310],[-590,170],[-590,30],[-590,-110],[-585,-250],[-560,-390]],
  nat(x,z,n,e){return Math.max(21+n.fbm(x*.0045,z*.0045,3)*15+n.fbm(x*.018,z*.018,3)*4+e*(16+n.ridge(x*.0048,z*.0048,4)*85),13)},
  qb:1});
CLASICAS.push('quebrada')}

const stdQ=o=>patch(new THREE.MeshStandardMaterial(o),{key:'std'+(o.map?'m':'')+(o.vertexColors?'c':'')});
class Quebrada{
  constructor(W){this.W=W;this.B=[];this.X=[];this.run=false}
  /* rectas sin curva y con espacio a los lados: alterna puente y tren */
  marca(ok,mark){const T=this.W.track,n=T.n,L=[];let want=0,i=170;const libre=(c,a,s)=>{for(let j=0;j<n;j+=3){let d=Math.abs(j-c);d=Math.min(d,n-d);if(d<50)continue;const dx=T.x[j]-T.x[c],dz=T.z[j]-T.z[c],u=dx*T.tx[c]+dz*T.tz[c],v=dx*T.tz[c]-dz*T.tx[c];if(Math.abs(u)<a&&Math.abs(v)<s)return false}return true};
    for(;i<n-170;i+=4){const t=want%2;if(!ok(i-36,i+36,.0022)||!libre(i,t?44:47,t?138:125))continue;L.push([i,t]);mark(i-(t?110:80),i+80);want++;i+=430;if(want==6)break}
    for(const[c,t]of L){const o={c,x:T.x[c],z:T.z[c],tx:T.tx[c],tz:T.tz[c]};t?this.X.push(o):this.B.push(Object.assign(o,{hl:21}))}}
  nivela(){const T=this.W.track,recta=(c,a,m)=>{const h0=T.h[T.w(c-a)],h1=T.h[T.w(c+a)];for(let j=-a-m;j<=a+m;j++){const i=T.w(c+j),k=1-smooth(a,a+m,Math.abs(j));T.h[i]=lerp(T.h[i],lerp(h0,h1,clamp((j+a)/(2*a),0,1)),k)}};
    for(const b of this.B){recta(b.c,b.hl+4,12);b.h0=T.h[T.w(b.c-b.hl)];b.h1=T.h[T.w(b.c+b.hl)]}
    for(const x of this.X){const h=T.h[x.c];for(let j=-26;j<=26;j++){const i=T.w(x.c+j);T.h[i]=lerp(h,T.h[i],smooth(5,26,Math.abs(j)))}x.h=h}}
  talla(){const W=this.W,N=W.N,c=W.cell,hf=W.half,H=W.H,each=(o,R,f)=>{const cx=Math.round((o.x+hf)/c),cz=Math.round((o.z+hf)/c),k=Math.ceil(R/c);for(let a=-k;a<=k;a++)for(let b=-k;b<=k;b++){const gx=cx+b,gz=cz+a;if(gx<0||gz<0||gx>=N||gz>=N)continue;const x=gx*c-hf,z=gz*c-hf,dx=x-o.x,dz=z-o.z;f(gz*N+gx,dx*o.tx+dz*o.tz,dx*o.tz-dz*o.tx,x,z)}};
    for(const b of this.B)each(b,130,(k,u,v,x,z)=>{const av=Math.abs(v),w=av<9?0:W.noise(x*.03,z*.03)*7*smooth(9,40,av),r=Math.abs(u+w)/b.hl;if(r>1.1||av>118)return;const f=(1-smooth(.62,1.0,r))*(1-smooth(66,116,av));if(f<=0)return;const y=-3.2+W.noise(x*.06,z*.06)*1.6;H[k]=lerp(H[k],Math.min(H[k],y),f);if(r<1&&av<9)W.LAT[k]=40});
    for(const o of this.X)each(o,165,(k,u,v)=>{const s=Math.abs(v),a=Math.abs(u);if(s>150||a>34)return;if(s<=95.5){if(s<RW+1.5)return;const f=1-smooth(5,15,a);H[k]=lerp(H[k],o.h-.12,f*smooth(RW+1,RW+4,s))}else{const m=o.h+11.5*(1-smooth(4,30,a))*(1-smooth(118,150,s));H[k]=Math.max(H[k],m)}})}
  /* piso del puente; null si no hay tabla ahí (o si el coche ya va por debajo) */
  deck(x,z){for(const b of this.B){const dx=x-b.x,dz=z-b.z,u=dx*b.tx+dz*b.tz;if(u<-b.hl-1||u>b.hl+1)continue;const v=dx*b.tz-dz*b.tx;if(v>RW+.7||v<-RW-.7)continue;const h=lerp(b.h0,b.h1,(u+b.hl)/(2*b.hl));if(this.W.pie<h-.9)return null;if(b.on){const j=clamp(Math.floor(u+b.hl),0,b.n-1);if(b.t>=b.tf[j])return null}return h}return null}
  /* ---------- piezas ---------- */
  build(){const W=this.W,G=W.group,wood=lumpMat({roughness:.92}),M=instOf(W);this.m4=new THREE.Matrix4();this.qt=new THREE.Quaternion();
    const inst=(geo,n)=>{const im=new THREE.InstancedMesh(geo,wood,n);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.userData.dyn=1;G.add(im);W.disp.push(geo);return im};
    for(const b of this.B){b.n=b.hl*2;b.a=Math.atan2(b.tx,b.tz);b.tf=new Float32Array(b.n);const R=RNG(b.c),at=(u,v,y)=>V3(b.x+b.tx*u+b.tz*v,lerp(b.h0,b.h1,(u+b.hl)/(2*b.hl))+y,b.z+b.tz*u-b.tx*v);b.L=[];
      const add=(geo,L)=>{const im=inst(geo,L.length);b.L.push({im,L})};
      const pl=[];for(let j=0;j<b.n;j++)pl.push({p:at(j+.5-b.hl,(R()-.5)*.25,-.09),j,r:(R()-.5)*.03,k:R(),s:[.96+R()*.08,1,1]});add(Lump().add(new THREE.BoxGeometry(RW*2+1.3,.17,.86),'#7a5a3c').done(),pl);pl.forEach((p,i)=>b.L[0].im.setColorAt(i,C3(1,1,1).multiplyScalar(.6+R()*.6)));
      const po=[],vi=[],cu=[];for(let j=0;j<=b.n;j+=6)for(const s of[-1,1])po.push({p:at(j-b.hl,s*(RW+.55),.55),j:Math.min(j,b.n-1),r:0,k:R(),s:[1,1,1]});for(let j=0;j<b.n;j+=6)for(const s of[-1,1]){vi.push({p:at(j+3-b.hl,s*3.4,-.42),j,r:0,k:R(),s:[1,1,1]});cu.push({p:at(j+3-b.hl,s*(RW+.55),1.02),j,r:0,k:R(),s:[1,1,1]},{p:at(j+3-b.hl,s*(RW+.55),.5),j,r:0,k:R(),s:[1,1,1]})}
      add(Lump().add(new THREE.BoxGeometry(.2,1.35,.2),'#5b4029').done(),po);add(Lump().add(new THREE.BoxGeometry(.42,.5,6.1),'#4a3422').done(),vi);add(Lump().add(new THREE.BoxGeometry(.09,.09,6.05),'#b59a6a').done(),cu);
      // torres y pilares fijos en las orillas, con letrero
      const L=Lump();for(const e of[-1,1])for(const s of[-1,1]){L.add(new THREE.BoxGeometry(.5,5.4,.5),'#5b4029',s*(RW+1.2),1.6,e*(b.hl+1.4));L.add(new THREE.BoxGeometry(.34,20,.34),'#4a3422',s*3.6,-10.4,e*(b.hl-.9),e*.12)}for(const e of[-1,1]){L.add(new THREE.BoxGeometry(RW*2+3.4,.45,.45),'#5b4029',0,4.35,e*(b.hl+1.4))}
      M(L.done(),wood,[M4(b.x,(b.h0+b.h1)/2,b.z,b.a)],1);
      const tx=canvasTex(512,128,(c,w,h)=>{c.fillStyle='#e9c23a';c.fillRect(0,0,w,h);c.strokeStyle='#17181c';c.lineWidth=10;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#17181c';c.font='italic 900 62px sans-serif';c.textAlign='center';c.fillText('PUENTE VIEJO',w/2,84)}),sg=new THREE.PlaneGeometry(4.6,1.15),sm=stdQ({map:tx,roughness:.7});M(sg,sm,[M4(b.x-b.tx*(b.hl+1.7),b.h0+3.5,b.z-b.tz*(b.hl+1.7),b.a+Math.PI)],1);this.pinta(b,0,1)}
    this.vias(M,wood)}
  vias(M,wood){const W=this.W,rail=lumpMat({roughness:.35,metalness:.7},'riel'),neg=new THREE.MeshBasicMaterial({color:0}),sl=[],gr=[];
    for(const o of this.X){o.a=Math.atan2(o.tz,-o.tx);const at=(s,u,y=0)=>V3(o.x+o.tz*s+o.tx*u,o.h+y,o.z-o.tx*s+o.tz*u);
      for(let s=-95;s<=95;s+=1.05){if(Math.abs(s)<RW+.6)continue;const p=at(s,0,.0);sl.push(M4(p.x,p.y,p.z,o.a))}
      gr.push(M4(o.x,o.h,o.z,o.a));
      for(const e of[-1,1]){const p=at(e*95.2,0,0),q=at(e*94.2,0,0);o['p'+(e>0?1:0)]=p;const g=Lump();g.add(new THREE.BoxGeometry(13,10,1.4),'#8d8478',0,5,0).add(new THREE.BoxGeometry(14,1,2),'#a39a8c',0,10.2,0);for(const s of[-1,1])g.add(new THREE.BoxGeometry(1.1,8,2.2),'#a39a8c',s*3.7,4,0);g.add(new THREE.BoxGeometry(8.5,1,2.2),'#a39a8c',0,7.6,0);
        M(g.done(),stdQ({vertexColors:true,roughness:.95}),[M4(p.x,p.y-.6,p.z,o.a)],1);M(new THREE.PlaneGeometry(6.3,7),neg,[M4(q.x,q.y+3.1,q.z,o.a+(e>0?Math.PI:0)),M4(q.x-(q.x-o.x)*.008,q.y+3.1,q.z-(q.z-o.z)*.008,o.a+(e>0?Math.PI:0))])}
      // señal de cruce: equis blanca y dos luces rojas
      const s=Lump();s.add(new THREE.CylinderGeometry(.09,.11,4.4,8),'#d8d8d2',0,2.2,0);for(const r of[-.8,.8])s.add(new THREE.BoxGeometry(2.1,.26,.06),'#f4f4ee',0,3.9,.12,0,0,r);s.add(new THREE.BoxGeometry(1.7,.16,.12),'#22242a',0,2.75,.05);for(const x of[-.62,.62])s.add(new THREE.CylinderGeometry(.34,.34,.1,18),'#17181c',x,2.75,.1,Math.PI/2);
      const P=[];for(const e of[-1,1])for(const v of[-1,1]){const p=at(v*(RW+1.6),e*8.5);P.push([p.x,W.hAt(p.x,p.z),p.z,Math.atan2(o.tx*e,o.tz*e)]);W.collide(p.x,p.z,.12,p.y+4,'señal')}
      M(s.done(),wood,P.map(p=>M4(...p)),1);o.lz=[0,1].map(i=>{const m=new THREE.MeshBasicMaterial({color:C3(.12,.01,.01)});W.disp.push(m);const g=new THREE.CircleGeometry(.27,18);g.translate(i?.62:-.62,2.75,.17);M(g,m,P.map(p=>M4(...p)));return m});
      o.tr=this.tren();o.tr.rotation.y=o.a;o.tr.visible=false;this.W.group.add(o.tr)}
    M(new THREE.BoxGeometry(2.7,.2,.28),stdQ({color:hex('#4a3828'),roughness:.95}),sl);
    const g=Lump();for(const s of[-.78,.78]){g.add(new THREE.BoxGeometry(.09,.2,190),'#9a8f86',s,.12,0)}for(const s of[-1.05,0,1.05])g.add(new THREE.BoxGeometry(s?.42:1.25,.1,RW*2+1),'#4a3828',s,.05,0);M(g.done(),rail,gr)}
  /* locomotora vieja y vagones */
  tren(){const G=new THREE.Group(),W=this.W,m=lumpMat({roughness:.45,metalness:.25},'tren');G.userData.dyn=1;this.nv=7;this.lv=13.6;this.lt=this.nv*this.lv;
    const L=Lump(),B=(w,h,l,c,x,y,z,rx=0)=>L.add(new THREE.BoxGeometry(w,h,l),c,x,y,z,rx),C=(r,l,c,x,y,z,ry=0,rz=0,rx=0)=>L.add(new THREE.CylinderGeometry(r,r,l,16),c,x,y,z,rx,ry,rz),ru=(z0,k=[-4.4,-2.9,2.9,4.4])=>{for(const z of k)for(const s of[-1,1])C(.48,.2,'#26282c',s*.8,.7,z0+z,0,Math.PI/2)};
    B(2.7,.4,12.6,'#22242a',0,1.25,0);B(2.5,2.3,8.6,'#b3261b',0,2.6,-1.4);B(2.52,.35,8.64,'#f2c81f',0,2.2,-1.4);B(2.8,3.2,2.9,'#b3261b',0,3,-4.4);B(2.9,.22,3.3,'#22242a',0,4.7,-4.4);B(2.4,1.6,2.4,'#b3261b',0,2.2,4.2);B(2.42,.35,2.44,'#f2c81f',0,2.2,4.2);B(2.2,.8,.1,'#101820',0,4,-2.93);for(const s of[-1,1])B(.06,.8,1.6,'#101820',s*1.41,4,-4.4);for(const z of[-1.8,0,1.8])C(.35,.5,'#22242a',0,3.95,z);B(2.8,.9,.4,'#f2c81f',0,.95,6.4,-.3);C(.3,.12,[9,8,5.5],0,3.4,5.43,0,0,Math.PI/2);for(const s of[-1,1])C(.16,.12,[9,8,5.5],s*.85,1.75,5.43,0,0,Math.PI/2);ru(0);
    const cs=['#3f6d8a','#8a5a2c','#5c6b3a','#8a3a2a','#6d6f74','#3b4a6b'];
    for(let i=1;i<this.nv;i++){const z=-i*this.lv,c=cs[i%6];B(2.6,.35,12.4,'#22242a',0,1.2,z);if(i%3==0){C(1.35,11.6,c,0,2.75,z,0,0,Math.PI/2);C(.4,.5,'#22242a',0,4.2,z)}else if(i%3==1){B(2.7,2.7,12,c,0,2.75,z);for(let k=-5;k<=5;k+=2.5)for(const s of[-1,1])B(.1,2.7,.14,'#1d1f24',s*1.37,2.75,z+k);B(2.76,2.3,2.6,'#1d1f24',0,2.65,z);B(2.5,.16,12,'#c9c4b8',0,4.17,z)}else{B(2.7,1.7,12,c,0,2.2,z);for(let k=-4.4;k<=4.4;k+=2.2)L.add(new THREE.IcosahedronGeometry(1.25,1),'#2c2a28',0,3,z+k)}B(.3,.25,1.4,'#22242a',0,1.1,z+this.lv/2);ru(z)}
    const g=L.done(),q=new THREE.Mesh(g,m);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;W.disp.push(g,m);G.add(q);G.traverse(o=>o.userData.dyn=1);return G}
  pinta(b,dt,all){if(!all&&!b.on)return;const e=this._e||(this._e=new THREE.Euler()),v=this._v||(this._v=V3()),s=this._s||(this._s=V3());
    for(const{im,L}of b.L){L.forEach((o,i)=>{const t=b.on?b.t-b.tf[o.j]-(o.k*.12):-9;v.copy(o.p);e.set(0,b.a+o.r,0,'YXZ');s.set(...o.s);if(t>-.75&&t<=0){v.y+=Math.sin(b.t*46+o.k*9)*.05*smooth(-.75,0,t);e.z=Math.sin(b.t*39+o.k*7)*.03}else if(t>0){v.y-=5.2*t*t;e.x=t*(o.k*3-1.2);e.z=t*(o.k*5%1-.5)*4;if(v.y<-6)s.setScalar(.0001)}im.setMatrixAt(i,this.m4.compose(v,this.qt.setFromEuler(e),s))});im.instanceMatrix.needsUpdate=true}}
  reset(){for(const b of this.B){const w=b.on;b.on=0;b.t=0;b.in=new Set();if(w)this.pinta(b,0,1)}for(const o of this.X){o.on=0;o.hecho=0;if(o.tr)o.tr.visible=false;this.luz(o,0)}this.caen=new Map()}
  luz(o,k){if(!o.lz)return;o.lz.forEach((m,i)=>k&&(Math.floor(k*1.6)%2==i)?m.color.setRGB(9,.5,.2):m.color.setRGB(.12,.01,.01))}
  tira(b){b.on=1;b.t=0;for(let j=0;j<b.n;j++)b.tf[j]=1.05+j/21+(j*7%5)*.02}
  /* sin árboles ni piedras sobre la vía o en el puente */
  libre(x,z){const p={x,z};for(const o of this.X){const[u,v]=this.loc(o,p);if(Math.abs(u)<8&&Math.abs(v)<112)return false}for(const b of this.B){const[u,v]=this.loc(b,p);if(Math.abs(u)<b.hl+5&&Math.abs(v)<40)return false}return true}
  loc(o,p){const dx=p.x-o.x,dz=p.z-o.z;return[dx*o.tx+dz*o.tz,dx*o.tz-dz*o.tx]}
  /* H: coches de personas · A: todos los coches · G: avisos del juego */
  step(dt,H,A,G){if(!this.caen)this.reset();
    for(const b of this.B){for(const h of H){const[u,v]=this.loc(b,h.p);if(!b.on&&Math.abs(v)<9&&u>-b.hl+1&&u<b.hl+8)b.in.add(h.k)}
      if(!b.on&&b.in.size>=H.length){this.tira(b);G.trick('¡El puente se cae!','No frenes');G.snd.burst(110,.9,1.2);G.shake(.5)}
      if(b.on&&b.t<9){const a=b.t;b.t+=dt;for(let j=0;j<b.n;j++)if(b.tf[j]>a&&b.tf[j]<=b.t&&j%2==0){const p=b.L[0].L[j].p;G.emit(p.x,p.y-.4,p.z,(Math.random()-.5)*2,-1,(Math.random()-.5)*2,.4,2.2,1.4,G.polvo,.3,0,0,1.5);if(j%6==0)G.snd.burst(200+Math.random()*250,.35,.25)}this.pinta(b,dt)}
      for(const c of A){const[u,v]=this.loc(b,c.p);if(Math.abs(u)<b.hl+1&&Math.abs(v)<100&&c.p.y<Math.min(b.h0,b.h1)-4){const t=(this.caen.get(c.k)||0)+dt;this.caen.set(c.k,t);if(t>.55){this.caen.delete(c.k);G.cae(c,this.W.track.w(b.c+b.hl+7))}}}}
    for(const o of this.X){
      if(!o.on&&!o.hecho)for(const h of H){const[u,v]=this.loc(o,h.p);if(u>-262&&u<-60&&Math.abs(v)<14&&h.v>4){o.on=1;o.t=0;o.t0=Math.max(1,clamp(-u/Math.max(h.v,8)*1.05+.25,5,9.5)-3.92);o.d=o.c%2?1:-1;o.b=0;G.trick('¡Viene el tren!','Gánale o espera');for(const f of[311,370,466])G.snd.tone(f,1.5,.11,'sawtooth');break}}
      if(!o.on)continue;o.t+=dt;const V=25;o.f=-104+V*(o.t-o.t0);this.luz(o,o.t);if(o.t>o.b&&o.f-this.lt<20){o.b+=.42;G.snd.beep(o.b/.42%2<1?1180:1040,.1)}
      o.tr.visible=o.f>-104;const c=o.f-this.lv/2,x=o.x+o.tz*c*o.d,z=o.z-o.tx*c*o.d;o.tr.position.set(x,o.h+.14,z);o.tr.rotation.y=Math.atan2(o.tz*o.d,-o.tx*o.d);
      if(o.f>-20&&o.f-this.lt<30){const d=Math.min(...H.map(h=>Math.hypot(h.p.x-o.x,h.p.z-o.z)));if(d<90){G.shake(.22*(1-d/90));if((o.r=(o.r||0)-dt)<0){o.r=.2;G.snd.burst(80+Math.random()*60,.5*(1-d/90),.35)}}}
      for(const h of A){const[u,v]=this.loc(o,h.p),s=v*o.d;if(Math.abs(u)>3.1||s>o.f+2.2||s<o.f-this.lt-2||Math.abs(v)>94||h.p.y>o.h+5)continue;const q=h.ph;const sg=Math.sign(u||1),fr=s>o.f-3;if(o.t-(q.ct??-9)<.5)continue;q.ct=o.t;
        const vs=fr?V*1.12:V*.55,vu=sg*(fr?7:5);q.v.set(o.tz*o.d*vs+o.tx*vu,fr?7.5:3,-o.tx*o.d*vs+o.tz*vu);q.w.set((Math.random()-.5)*5,sg*(fr?4:2.5),(Math.random()-.5)*5);q.p.addScaledVector(V3(o.tx,0,o.tz),sg*(3.1-Math.abs(u))*.6);q.hits.push(['tren',1,sg*-.9,.8,0]);G.golpe(h,fr)}
      if(o.f-this.lt>104){o.on=0;o.hecho=1;o.tr.visible=false;this.luz(o,0)}}}
  /* el piloto automático frena si el tren ocupa el cruce o está por ocuparlo */
  freno(p,sp){for(const o of this.X){if(!o.on)continue;const[u,v]=this.loc(o,p);if(u>-5||u<-70||Math.abs(v)>12)continue;const V=25,ta=(-9-o.f)/V,tb=(9+this.lt-o.f)/V,te=(-u-5)/Math.max(sp,6),tx=te+11/Math.max(sp,6);if(te<tb+.4&&tx>ta-.4&&sp*sp/13+5>-u-4)return true}return false}
}
