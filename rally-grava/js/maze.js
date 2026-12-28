'use strict';
/* Lugares sin salida: laberintos distintos en cada partida, con lámparas calculadas en el shader */
const LUGARES={bosque:{n:'Bosque del Susurro',d:'Cruza el bosque nevado. El coche falla en lugares al azar.'},
  amarillo:{n:'Pasillos amarillos',d:'Oficinas vacías que no terminan nunca. Busca tres piezas para tu coche y sal.',k:0,h:2.75,on:.74,w:.4,fog:['#8c7a3c',.012],col:'#ffe9a8',amb:.16,mon:['enredo','enredo','maniqui','sonrisa','alta'],fl:'alfombra',exp:1.0},
  garaje:{n:'Estacionamiento 9',d:'Concreto, charcos y lámparas fundidas. Casi todo está a oscuras.',k:1,h:3.3,on:.4,w:.27,fog:['#10141a',.022],col:'#dfeaff',amb:.045,mon:['reptante','reptante','alta','sonrisa','maniqui'],fl:'concreto',exp:1.25},
  albercas:{n:'Las albercas',d:'Azulejo blanco, agua tibia y ecos. Algo más camina en el agua.',k:2,h:3.6,on:.86,w:.3,fog:['#8fb8bd',.011],col:'#eafcff',amb:.22,mon:['maniqui','maniqui','alta','enredo','reptante'],fl:'agua',exp:.95}};
const MZ=27,MC=13,MS=4;
const PIEZAS={bateria:'la batería',bidon:'el bidón de gasolina',llanta:'la llanta de refacción',llaves:'las llaves del coche',bujias:'la caja de bujías'};
class Maze{
  constructor(id){this.id=id;const L=this.L=LUGARES[id],n=MZ,R=Math.random;this.V=Array.from({length:n+1},()=>new Uint8Array(n));this.H=Array.from({length:n},()=>new Uint8Array(n+1)); // V: muro en x, H: muro en z. 1 muro, 2 solo dintel
    for(let i=0;i<=n;i++)for(let j=0;j<n;j++){this.V[i][j]=i==0||i==n?1:R()<L.w?1:R()<.16?2:0;this.H[j][i]=i==0||i==n?1:R()<L.w?1:R()<.16?2:0}
    // sala del coche y recta de salida
    for(let i=MC-1;i<=MC+1;i++)for(let j=MC-1;j<=MC+1;j++){if(i<MC+1)this.V[i+1][j]=0;if(j<MC+1)this.H[i][j+1]=0}for(let j=MC;j<n-1;j++)this.H[MC][j+1]=0;for(let j=MC+3;j<n;j++){this.V[MC][j]=R()<.75?1:0;this.V[MC+1][j]=R()<.75?1:0}
    // todo debe ser alcanzable: se abren muros hasta conectar cada celda
    for(;;){const d=this.flow(MC,MC);let hit=null;for(let i=0;i<n&&!hit;i++)for(let j=0;j<n&&!hit;j++)if(d[i*n+j]<0){for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x<0||y<0||x>=n||y>=n||d[x*n+y]<0)continue;if(a)this.V[a>0?i+1:i][j]=2;else this.H[i][b>0?j+1:j]=2;hit=1;break}}if(!hit)break}
    this.ob=[];this.pil=[];for(let i=1;i<n;i++)for(let j=1;j<n;j++){if(Math.abs(i-MC-.5)<2&&Math.abs(j-MC-.5)<2||Math.abs(i-MC-.5)<1)continue;if(R()<(L.k==0?.12:.5)&&!(this.V[i][j]==1||this.V[i][j-1]==1||this.H[i][j]==1||this.H[i-1][j]==1))this.pil.push([this.x(i)-2,this.x(j)-2])}
    this.build()}
  x(i){return(i-MC)*MS}
  c(x){return Math.floor((x+MS/2)/MS)+MC}
  open(i,j,a,b){return a?this.V[a>0?i+1:i][j]!=1:this.H[i][b>0?j+1:j]!=1}
  /* distancia en celdas desde (i,j) */
  flow(i,j){const n=MZ,d=new Int16Array(n*n).fill(-1),q=[[i,j]];d[i*n+j]=0;for(let k=0;k<q.length;k++){const[x,y]=q[k];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b;if(u<0||v<0||u>=n||v>=n||d[u*n+v]>=0||!this.open(x,y,a,b))continue;d[u*n+v]=d[x*n+y]+1;q.push([u,v])}}return d}
  /* siguiente punto para ir de uno a otro */
  to(x,z,tx,tz){const i=this.c(x),j=this.c(z),n=MZ,ti=clamp(this.c(tx),0,n-1),tj=clamp(this.c(tz),0,n-1);if(this.see(x,z,tx,tz))return[tx,tz];if(!this.fd||this.fk!=ti*n+tj){this.fk=ti*n+tj;this.fd=this.flow(ti,tj)}let b=this.fd[i*n+j],r=[tx,tz];for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+c;if(u<0||v<0||u>=n||v>=n||!this.open(i,j,a,c))continue;const w=this.fd[u*n+v];if(w>=0&&w<b){b=w;r=[this.x(u),this.x(v)]}}return r}
  see(x,z,u,v){const d=Math.hypot(u-x,v-z),n=Math.ceil(d/.25);let i=this.c(x),j=this.c(z);for(let k=1;k<=n;k++){const a=this.c(x+(u-x)*k/n),b=this.c(z+(v-z)*k/n);if(a<0||b<0||a>=MZ||b>=MZ)return false;if(a!=i&&this.V[Math.max(a,i)][j]==1)return false;if(b!=j&&this.H[a][Math.max(b,j)]==1)return false;i=a;j=b}return true}
  /* empuja un círculo fuera de los muros */
  push(x,z,r){const i0=this.c(x),j0=this.c(z),R=r+.1,bx=(ax,az,hx,hz)=>{const dx=x-ax,dz=z-az,px=clamp(dx,-hx,hx),pz=clamp(dz,-hz,hz),ex=dx-px,ez=dz-pz,d=Math.hypot(ex,ez);if(d>=R)return;if(d>1e-4){x=ax+px+ex/d*R;z=az+pz+ez/d*R}else if(hx<hz)x=ax+(dx<0?-R:R);else z=az+(dz<0?-R:R)};
    for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){if(i<0||j<0||i>MZ||j>MZ)continue;if(j<MZ&&this.V[i][j]==1)bx(this.x(i)-2,this.x(j),0,2);if(i<MZ&&this.H[i][j]==1)bx(this.x(i),this.x(j)-2,2,0)}for(const p of this.pil){const dx=x-p[0],dz=z-p[1],d=Math.hypot(dx,dz);if(d<r+.32&&d>1e-4){x=p[0]+dx/d*(r+.32);z=p[1]+dz/d*(r+.32)}}for(const p of this.ob){const dx=x-p[0],dz=z-p[1],d=Math.hypot(dx,dz);if(d<r+p[2]&&d>1e-4){x=p[0]+dx/d*(r+p[2]);z=p[1]+dz/d*(r+p[2])}}return[x,z]}
  /* celda al azar entre a y b pasos del coche */
  far(a,b,used=[]){const d=this.flow(MC,MC),l=[];for(let i=0;i<MZ;i++)for(let j=0;j<MZ;j++){const q=d[i*MZ+j];if(q>=a&&q<=b&&!(i==MC&&j>MC)&&!used.some(u=>Math.hypot(u.x-this.x(i),u.z-this.x(j))<9))l.push([i,j])}const p=l[Math.random()*l.length|0]||[MC-1,MC-1];return{x:this.x(p[0])+(Math.random()-.5)*1.6,z:this.x(p[1])+(Math.random()-.5)*1.6}}
  build(){const L=this.L,h=L.h,g=this.group=new THREE.Group(),S=MZ*MS;this.u={uOn:{value:1},uSd:{value:C3(Math.random()*50,Math.random()*50,0)}};
    const mt=patch(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9}),{key:'maze'+L.k,uniforms:this.u,vertPars:'varying vec3 vW,vG;',begin:'vW=(modelMatrix*vec4(position,1.)).xyz;vG=normal;',fragPars:`varying vec3 vW,vG;uniform float uOn;uniform vec3 uSd;${NOISE_GLSL}
      const float CH=${h.toFixed(2)};
      float lampS(vec2 q){float h=h21(q+uSd.xy);return h<${(L.on*.88).toFixed(3)}?1.:h<${L.on.toFixed(3)}?.45+.4*sin(uTime*(1.4+h*3.)+h*90.)*vn(vec2(uTime*.9,h*70.)):0.;}
      float lamps(vec3 p,vec3 n){vec2 c=floor((p.xz+2.)/4.);float s=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 q=c+vec2(i,j);vec3 d=vec3(q.x*4.,CH-.04,q.y*4.)-p;float l=dot(d,d);d/=sqrt(l);s+=lampS(q)*(max(dot(n,d),0.)+.1)*(max(d.y,0.)+.06)/(l+.7);}return s;}
      float ln(float x,float w){float f=abs(fract(x)-.5);return smoothstep(.5-w,.5,f);}`,
      color:`vec3 p=vW,n=normalize(vG);bool fl=n.y>.5,ce=n.y<-.5;vec2 q=abs(n.x)>.5?p.zy:p.xy;vec3 c;float ro=.9,lp=0.;float gr=vfbm(p.xz*.9+q.y*.5),fi=vn((fl||ce?p.xz:q)*90.);
      vec2 cl=floor((p.xz+2.)/4.),cp=(p.xz+2.)-cl*4.-2.;`+[`
      if(fl){float a=vfbm(p.xz*38.);c=mix(vec3(.30,.235,.115),vec3(.42,.34,.18),a);c*=.75+.5*fi;c=mix(c,vec3(.13,.095,.045),smoothstep(.5,.75,vfbm(p.xz*.7+5.))*.65);}
      else if(ce){vec2 t=fract((p.xz+2.)/vec2(1.,.6667));c=vec3(.62,.57,.42)*(.86+.2*step(.62,vn(p.xz*70.)));c*=1.-.55*max(smoothstep(.03,.0,min(t.x,1.-t.x)),smoothstep(.045,.0,min(t.y,1.-t.y)));lp=step(abs(cp.x),.98)*step(abs(cp.y),.32);c=mix(c,vec3(.28,.2,.09),smoothstep(.58,.74,vfbm(p.xz*.8+40.))*.7);}
      else{float s=q.x*5.,z=abs(fract(q.y*3.2+abs(fract(s)-.5)*.9)-.5);c=mix(vec3(.62,.5,.17),vec3(.70,.585,.25),smoothstep(.2,.3,abs(fract(s)-.5)));c*=1.-.13*smoothstep(.09,.05,z);c*=.93+.1*fi;c=mix(c,vec3(.33,.24,.07),smoothstep(.52,.8,vfbm(q*vec2(1.6,.8)+9.))*.55);c*=mix(.55,1.,smoothstep(.0,.5,q.y+gr*.25));if(q.y<.11){c=vec3(.42,.36,.2);if(q.y>.1)c*=.4;ro=.5;}}`,`
      if(fl){c=mix(vec3(.13),vec3(.23,.225,.215),vfbm(p.xz*2.3))*(.8+.35*fi);float pu=smoothstep(.56,.64,vfbm(p.xz*.55+3.));c=mix(c,c*.42,pu);ro=mix(.82,.05,pu);float li=step(abs(cp.x+1.9),.055)*step(.1,vn(p.xz*9.)-.12);c=mix(c,vec3(.62,.6,.52),li*(1.-pu)*.8);float oi=smoothstep(.62,.75,vfbm(p.xz*1.3+17.));c*=1.-.5*oi;}
      else if(ce){c=vec3(.15)*(.7+.5*gr);lp=step(abs(cp.x),.07)*step(abs(cp.y),.75);c*=1.-.4*step(abs(cp.x-1.2),.06);}
      else{c=mix(vec3(.24),vec3(.36,.355,.34),vfbm(q*1.7))*(.85+.2*fi);c*=1.-.35*ln(q.x*.5,.006)-.3*ln(q.y*.9,.008);if(q.y<1.05&&q.y>.62){float d=step(.5,fract((q.x+q.y)*1.6));c=mix(vec3(.05),vec3(.55,.42,.04),d)*(.55+.6*vfbm(q*5.));}c=mix(c,vec3(.09,.06,.035),smoothstep(.5,.75,vn(vec2(q.x*3.,q.y*.35)))*.6);}`,`
      vec2 t=(fl||ce?p.xz:q)/.16,tf=fract(t);float gt=max(smoothstep(.45,.485,abs(tf.x-.5)),smoothstep(.45,.485,abs(tf.y-.5)));vec3 bs=mix(vec3(.72,.8,.79),vec3(.8,.86,.84),h21(floor(t)));
      if(!fl&&!ce&&q.y<.95)bs=mix(vec3(.13,.42,.46),vec3(.2,.52,.55),h21(floor(t)+3.));c=mix(bs,vec3(.4,.44,.42),gt);ro=mix(.1,.7,gt);if(ce){lp=step(length(cp),.62);ro=.4;}c=mix(c,vec3(.3,.33,.2),smoothstep(.55,.8,vfbm(q*vec2(1.1,.5)+gr))*.35*(ce?.3:1.));
      if(fl){float w=vn(p.xz*2.1+uTime*.5)+vn(p.zx*2.7-uTime*.42);c*=vec3(.42,.86,.9)*(.75+.8*pow(1.-abs(w-1.),7.));ro=.06;}`,`
      if(fl){vec2 k=floor(p.xz/.5);float b=mod(k.x+k.y,2.);c=mix(vec3(.17,.23,.2),vec3(.36,.38,.31),b)*(.7+.5*vfbm(p.xz*1.9));vec2 e=abs(fract(p.xz/.5)-.5);c*=1.-.5*step(.485,max(e.x,e.y));c=mix(c,vec3(.075,.03,.018),smoothstep(.6,.72,vfbm(p.xz*.55+11.))*.85);ro=mix(.2,.7,vfbm(p.xz*1.4+3.));}
      else if(ce){vec2 t=fract((p.xz+2.)/vec2(1.,.6667));c=vec3(.4,.41,.36)*(.8+.3*gr);c*=1.-.6*max(smoothstep(.03,.0,min(t.x,1.-t.x)),smoothstep(.045,.0,min(t.y,1.-t.y)));lp=step(abs(cp.x),.3)*step(abs(cp.y),.95);c=mix(c,vec3(.06,.05,.03),step(.9,h21(floor((p.xz+2.)/vec2(1.,.6667)))));}
      else{vec3 up=mix(vec3(.42,.43,.36),vec3(.52,.53,.45),vfbm(q*1.6)),lo=vec3(.13,.27,.23)*(.8+.3*fi);c=mix(lo,up,smoothstep(1.24,1.25,q.y));c=mix(c,vec3(.05,.09,.08),smoothstep(.035,.03,abs(q.y-1.28)));float pe=smoothstep(.56,.6,vfbm(q*vec2(1.3,1.)+21.));c=mix(c,vec3(.23,.2,.16)*(.7+.6*fi),pe);c=mix(c,vec3(.07,.045,.025),smoothstep(.55,.8,vn(vec2(q.x*2.6,q.y*.3+4.)))*.6);if(q.y<.14){c=vec3(.05,.07,.065);ro=.4;}}`][L.k]+`
      c=c*mix(.55,1.,smoothstep(0.,.35,min(p.y+(fl?1.:0.),CH-p.y+(ce?1.:0.))));diffuseColor.rgb=c;float lt=lamps(p,n)*uOn,la=lampS(cl)*uOn;`,
      rough:'roughnessFactor=ro;',normal:L.k==2?'if(fl){vec2 w=vec2(vn(p.xz*3.+uTime*.8)-vn(p.xz*3.+vec2(.2,0.)+uTime*.8),vn(p.xz*3.-uTime*.6)-vn(p.xz*3.+vec2(0.,.2)-uTime*.6));normal=normalize((viewMatrix*vec4(w.x*.9,1.,w.y*.9,0.)).xyz);}':'normal=normalize(normal);',
      emissive:`vec3 LC=vec3(${hex(L.col).toArray().map(v=>v.toFixed(3))});totalEmissiveRadiance+=diffuseColor.rgb*LC*(lt*${[3.4,3.1,3.6,3.2][L.k]}+${L.amb.toFixed(3)}*uOn+.003);totalEmissiveRadiance=mix(totalEmissiveRadiance,LC*(.05+3.2*la),lp);${L.k?'if(fl){vec3 V=normalize(cameraPosition-p),r=reflect(-V,normalize(vec3(vn(p.xz*5.+uTime*'+(L.k==2?'.7':'0.')+')-.5,'+(L.k==2?'9.':'60.')+',vn(p.zx*5.)-.5)));vec2 hp=p.xz+r.xz*(CH-p.y)/max(r.y,.08);vec2 hc=floor((hp+2.)/4.);vec2 hd=abs(hp-hc*4.);float on=lampS(hc)*uOn*'+(L.k==1?'step(hd.x,.12)*step(hd.y,.8)':'step(length(hd),.62)')+';totalEmissiveRadiance+=LC*on*(1.-smoothstep(.05,.5,ro))*(.08+.9*pow(1.-max(V.y,0.),4.))*2.2;}':''}`});
    const G=[],b=(w,y,d,x,Y,z)=>{const q=new THREE.BoxGeometry(w,y,d);q.translate(x,Y,z);G.push(q)},t=.2;
    for(let i=0;i<=MZ;i++)for(let j=0;j<MZ;j++){const v=this.V[i][j],H=this.H[j][i];if(v==1)b(t,h,MS+t,this.x(i)-2,h/2,this.x(j));if(v==2)b(t,h-2.15,MS+t,this.x(i)-2,(h+2.15)/2,this.x(j));if(H==1&&!(j==MC&&i==MZ))b(MS+t,h,t,this.x(j),h/2,this.x(i)-2);if(H==2)b(MS+t,h-2.15,t,this.x(j),(h+2.15)/2,this.x(i)-2)}
    for(const p of this.pil)b(.52,h,.52,p[0],h/2,p[1]);
    const w=new THREE.Mesh(THREE.mergeGeometries(G),mt),f=new THREE.PlaneGeometry(S,S);f.rotateX(-Math.PI/2);const c=new THREE.PlaneGeometry(S,S);c.rotateX(Math.PI/2);c.translate(0,h,0);g.add(w,new THREE.Mesh(f,mt),new THREE.Mesh(c,mt));
    if(L.k==3)hospitalDeco(this);
    // salida: una puerta de luz al final de la recta
    this.ez=this.x(MZ-1)+1.95;const ex=new THREE.Mesh(new THREE.PlaneGeometry(MS,h),new THREE.MeshBasicMaterial({color:C3(3.2,3.3,3.1)}));ex.rotation.y=Math.PI;ex.position.set(0,h/2,this.ez);g.add(ex);
    this.li=new THREE.HemisphereLight(hex(L.col),hex(L.col).multiplyScalar(.35),1);g.add(this.li);g.traverse(o=>{if(o.isMesh)o.receiveShadow=false})}
  dispose(){this.group.removeFromParent();this.group.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}
}
const mazeMood=id=>{const L=LUGARES[id],c=L.fog[0];return{...MOODT,sunI:0,glowI:0,zen:c,hor:c,ground:c,cl:c,cs:c,cov:0,fog:c,fogS:c,den:L.fog[1],k:.0001,vol:0,env:L.k==1||L.k==3?.05:.12,exp:L.exp,g:{lift:[0,0,0],gain:L.k==0?[1.03,1,.9]:L.k==2?[.96,1,1.02]:[.96,1,1.04],gam:1,sat:.92,con:1.08}}};
Object.assign(Terror.prototype,{
  /* ---------- laberinto ---------- */
  enterMaze(id){const G=this.G;this.mz?.dispose();this.mz=new Maze(id);G.scene.add(this.mz.group);this.hideW(true);this.black=0;this.bk=22+Math.random()*20;this.ds=9;this.dead=true;G.zero();this.au?.room(this.mz.L.k);
    const p=this.shuffle(Object.keys(PIEZAS)).slice(0,wallet.lvl('caja')?2:3);JOBS.lab={pie:1,steps:[...p.map((k,i)=>({item:k,o:`Busca ${PIEZAS[k]} (${i+1} de ${p.length})`,a:'Tomar '+PIEZAS[k],s:.5})),{p:'hood',o:'Lleva las piezas a tu coche',a:'Reparar el coche',s:3.6,q:'met',drop:1}],door:'Súbete y sal de aquí'};this.gun=this.axe=this.nos=this.pila=this.sh=0;this.sg=false;this.mzCar();this.outside('lab');for(const k of this.shuffle(['escopeta','pistola','pila','hacha','monedas','monedas']).slice(0,4)){const q=this.mz.far(3,13,this.items);this.put(k,q.x,q.z)}this.say(G.cfg.ctl=='teclado'?'W A S D para caminar, arrastra para voltear, E para usar.':'Izquierda: caminar. Derecha: voltear.',6)},
  hideW(h){const G=this.G;G.world.group.visible=!h;G.sky.visible=!h;G.wx.visible=!h},
  mzCar(){const G=this.G,e=this.esc||0;G.rP.set(0,G.phys.cg+.0,e);G.rQ.identity();G.car.pose(V3(0,0,e),G.rQ)},
  mzStep(dt){const m=this.mz,L=m.L,ph=this.ph;this.mzCar();
    // apagones lentos: se va la luz del lugar unos segundos
    if((this.bk-=dt)<0&&ph=='foot'){this.black=this.black?0:1;this.bk=this.black?9+Math.random()*7:24+Math.random()*26;this.G.snd.burst(this.black?90:300,.7,.6);this.au?.bang();if(this.black&&!this.c2.on)this.c2.cool=Math.min(this.c2.cool,1.5)}
    const u=m.u.uOn;u.value+=((this.black?0:1)-u.value)*(1-Math.exp(-dt*(this.black?3:1.6)));m.li.intensity=[.85,.28,1.1,.5][L.k]*u.value+.01;if(this.au)this.au.hum=u.value},
  /* salir manejando por la recta mientras te persiguen */
  mzEscape(dt){const G=this.G,C=this.cr,k=this.pt;this.ev_=Math.min(26,(this.ev_||0)+dt*7.5);this.esc=(this.esc||0)+this.ev_*dt;this.mzCar();G.shake(.12);const s=Math.sin(k*2.2)*1.1,z=this.esc+lerp(9,1.2,Math.min(1,k/2.4));if(k<2.4){C.group.visible=true;C.place(s*.6+1.2,0,z+3.4,Math.PI);C.update(dt,'run',.9);C.lookAt(G.cam.position)}else if(!this.told.b){this.told.b=1;this.scream(.6);C.group.visible=false;G.shake(1.3)}this.fade=1-smooth(this.mz.ez-14,this.mz.ez-2,this.esc);if(this.esc>this.mz.ez-1.5){this.on=false;this.ph='end';G.win()}return 3}
});
