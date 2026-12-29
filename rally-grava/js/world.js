'use strict';
/* Etapas y generación del mundo */
const STAGES=[
 {id:'bosque',name:'Pinar del Oso',desc:'Grava rápida entre pinos, con dos vados',seed:41,scale:.86,amp:1,mu:1,
  pts:[[-420,-380],[-250,-470],[-40,-430],[90,-330],[60,-200],[150,-90],[300,-130],[380,-290],[520,-330],[600,-200],[560,-20],[440,90],[470,240],[560,380],[460,520],[280,500],[200,380],[70,330],[-40,430],[-180,540],[-360,500],[-430,360],[-330,240],[-190,180],[-150,50],[-270,-40],[-450,0],[-580,-80],[-600,-240],[-520,-340]],
  tex:[[0,['#3d4a1c','#6f7f35','#8d8648']],[1,['#4b4742','#8b857b','#6b6a52']],[2,['#6a5644','#a08a70','#8d8880']],[3,['#33261a','#5e4630','#8a5f35']]],
  dust:'#b59c80',water:['#0f2a2c','#2f5a50'],trees:['pine','leaf'],density:1,grass:['#4f6320','#a3a552'],grassN:1,mud:'#6b5238'},
 {id:'desierto',name:'Cañón Quemado',desc:'Tierra abierta, curvas largas y saltos',seed:77,scale:.88,amp:1.15,mu:.95,canyon:1,haze:'#e0b48c',
  storm:{fog:'#b98a5e',fogS:'#d6a878',den:.007},
  pts:[[-500,-200],[-400,-420],[-180,-500],[60,-460],[200,-340],[380,-400],[560,-280],[580,-60],[430,60],[240,20],[120,120],[200,280],[400,330],[440,500],[260,580],[20,520],[-100,380],[-60,200],[-160,60],[-320,120],[-380,300],[-540,360],[-620,180],[-580,-20]],
  tex:[[4,['#a8683c','#d79a62','#b87a4a']],[1,['#7a3a22','#c27748','#a45a36']],[2,['#9a6440','#cf9a6a','#a88468']],[2,['#8a5432','#c08a58','#9a7256']]],
  dust:'#d3a273',water:['#123a3c','#3f7f74'],trees:['cactus','bush'],density:.34,grass:['#8a7a3c','#cdb878'],grassN:.4,mud:'#8f5a38'},
 {id:'nieve',name:'Paso Helado',desc:'Nieve compacta, horquillas y lagos congelados',seed:123,scale:.88,amp:1.1,mu:.74,snow:1,ice:1,
  storm:{fog:'#b9c4cf',fogS:'#c8d0d8',den:.0062},
  pts:[[-300,-500],[-60,-540],[180,-500],[260,-400],[140,-320],[-60,-330],[-120,-230],[0,-160],[220,-190],[420,-240],[560,-120],[500,60],[330,40],[160,-20],[20,60],[80,190],[280,200],[480,260],[520,420],[380,530],[180,480],[40,360],[-120,330],[-200,450],[-380,480],[-500,340],[-420,180],[-240,120],[-260,-40],[-440,-80],[-560,-240],[-460,-420]],
  tex:[[5,['#c2d0e2','#f4f8fc','#a8bcd6']],[1,['#3c4148','#7d828a','#5a5f68']],[5,['#9fb0c4','#dfe8f0','#8a99ad']],[5,['#b4c4d8','#eaf1f8','#9db0c8']]],
  dust:'#eef4fa',water:['#0d2c3c','#4a7f94'],trees:['pine','pine'],density:.85,grass:['#8c8458','#c9bd94'],grassN:.25,mud:'#cfd9e4'}
];
/* Saltos: [altura, largo de rampa, exponente, mesa, recepción] en metros */
const JUMP={O:[1.6,24,1.4,4,16],S:[2.6,22,1.5,12,28],M:[5,28,1.6,24,40],L:[8,36,1.7,38,56],XL:[11,44,1.75,52,76]};
const jumpH=(J,j)=>{const[H,L,p,G,D]=J;return j<-L||j>G+D?0:j<=0?H*Math.pow((j+L)/L,p):j<G?H*(1-.26*smooth(0,4,j)):H*.74*(1-smooth(G,G+D,j))};
const jumpAng=J=>Math.atan(J[0]*J[2]/J[1]);
const jumpV=J=>{const a=jumpAng(J),x=J[3]+J[4]*.32;return Math.sqrt(GRAV*x*x/(2*Math.cos(a)**2*(x*Math.tan(a)+J[0]*.35)))}; // velocidad ideal en el borde
const jumpName=J=>J[0]>10?'Salto inmenso':J[0]>7?'Salto gigante':J[0]>4?'Salto grande':'Salto';
{const D=STAGES[1],F=STAGES[0];
 F.alts=[{a:[440,90],b:[460,520],via:[[385,245],[385,395]],J:'M'}];
 D.alts=[{a:[400,330],b:[20,520],via:[[330,430],[180,480]],J:'L'}];
 STAGES[2].alts=[{a:[480,260],b:[180,480],via:[[395,335],[300,400]],J:'M'}];
 STAGES.push(
 {...D,id:'rampas',name:'Mega Rampas',desc:'Una pista solo de saltos, uno tras otro',seed:210,scale:1,flat:.1,nf:0,alts:[],seq:['M','L','S','XL','L'],density:.16,jump:1,
  pts:[[-400,-400],[-200,-400],[0,-400],[200,-400],[400,-400],[520,-268],[400,-135],[200,-135],[0,-135],[-200,-135],[-400,-120],[-480,0],[-400,120],[-200,135],[0,135],[200,135],[400,135],[520,268],[400,400],[200,400],[0,400],[-200,400],[-400,400],[-560,390],[-640,260],[-645,100],[-645,-100],[-640,-260],[-560,-385]]},
 {...D,id:'diablo',name:'Barranco Maldito',desc:'Dos rutas por el cañón con saltos inmensos',seed:301,scale:.92,amp:1.5,nf:1,seq:['L','XL','M','L'],density:.3,
  alts:[{a:[-180,-520],b:[340,-520],via:[[-50,-405],[80,-385],[210,-405]],J:'XL'},{a:[500,560],b:[-240,580],via:[[330,470],[130,450],[-70,465]],J:'XL'}],
  pts:[[-560,-300],[-420,-480],[-180,-520],[80,-500],[340,-520],[540,-420],[590,-200],[480,-20],[300,60],[120,20],[-60,60],[-120,220],[0,320],[220,320],[420,300],[570,400],[500,560],[280,590],[20,580],[-240,580],[-460,520],[-580,360],[-500,180],[-380,60],[-480,-100]]},
 {...F,id:'estadio',name:'Estadio de Lodo',desc:'Circuito corto a dos vueltas, codo a codo',seed:512,scale:.86,flat:.12,nf:0,laps:2,alts:[],seq:['M','S'],density:.7,tex:[F.tex[0],F.tex[1],[2,['#4a3626','#80603f','#77695a']],F.tex[3]],dust:'#8f7452',
  pts:[[-180,-120],[0,-130],[180,-120],[265,-40],[190,50],[60,40],[-10,110],[70,185],[200,190],[260,265],[150,330],[-60,320],[-220,300],[-290,200],[-220,110],[-280,0]]},
 {...D,id:'parque',name:'Parque 4x4',desc:'Terreno abierto, rampas por todos lados y tres rutas',seed:640,scale:1,flat:.22,nf:1,seq:['L','M','XL'],density:.22,park:22,jump:1,
  alts:[{a:[0,-330],b:[-290,260],via:[[-60,-140],[-150,70]],J:'M'},{a:[300,-260],b:[0,330],via:[[160,-90],[60,130]],J:'M'}],
  pts:[[-300,-250],[0,-330],[300,-260],[380,0],[280,270],[0,330],[-290,260],[-380,0]]},
 {...D,id:'jupiter',name:'Júpiter',desc:'Pesas 60 % más: el coche se pega al suelo, y solo los chorros de gas te dejan volar',seed:795,scale:.9,amp:.8,mu:1,canyon:1,jup:1,g:1.6,nf:1,jump:1,seq:['L','M','XL','L'],density:0,grassN:0,haze:'#d9a878',
  storm:{fog:'#a8643c',fogS:'#d8935c',den:.0062},alts:[{a:[170,170],b:[560,420],via:[[310,265],[440,350]],J:'L'}],
  tex:[[4,['#b99a7c','#e8d8c0','#c9ad90']],[1,['#5a3826','#b98660','#8a5a3e']],[2,['#5e4234','#94705a','#7c6458']],[4,['#a88a70','#dcc8ae','#b89a80']]],
  dust:'#e0b88e',water:['#3a2a4a','#b8a0c8'],mud:'#7a4c34',
  pts:[[-520,-300],[-340,-460],[-120,-505],[120,-510],[340,-480],[470,-330],[430,-140],[270,-60],[90,-90],[-60,-10],[0,130],[170,170],[360,150],[530,240],[560,420],[400,540],[180,540],[-40,480],[-220,540],[-430,520],[-560,370],[-500,190],[-330,90],[-400,-60],[-560,-130]]});}
/* rally original: los tres tramos clásicos, un solo camino y lomas en vez de rampas */
const CLASICAS=['bosque','desierto','nieve','jupiter'],clasica=s=>({...s,alts:[],jl:['O','O','O','O'],classic:1});
/* modo de terror: bosque cerrado, sin público ni señales */
const TERROR={...STAGES[0],id:'terror',name:'Bosque del Susurro',seed:913,scale:1,flat:.35,nf:0,laps:1,alts:[],jl:[],lone:1,density:.62,snow:1,mu:.86,
 pts:[[-300,-260],[-150,-330],[0,-270],[110,-330],[260,-300],[340,-180],[270,-60],[330,60],[300,200],[170,250],[90,170],[-20,150],[-90,250],[-220,280],[-330,190],[-290,60],[-370,-60],[-380,-180]],
 tex:STAGES[2].tex,dust:'#dfe6ee',trees:['pine','pine'],grass:['#6a6549','#97906f'],grassN:.2,mud:'#aab4c0'};
const RW=5.2; // media anchura del camino

class Track{
  constructor(st){
    const cv=new THREE.CatmullRomCurve3(st.pts.map(p=>V3(p[0]*st.scale,0,p[1]*st.scale)),true,'centripetal');
    cv.arcLengthDivisions=3000;const L=cv.getLength();this.n=Math.round(L);this.ds=L/this.n;this.len=L;const n=this.n;
    this.x=new Float32Array(n);this.z=new Float32Array(n);this.tx=new Float32Array(n);this.tz=new Float32Array(n);this.k=new Float32Array(n);this.h=new Float32Array(n);
    const P=cv.getSpacedPoints(n);for(let i=0;i<n;i++){this.x[i]=P[i].x;this.z[i]=P[i].z}
    for(let i=0;i<n;i++){const a=this.w(i-1),b=this.w(i+1),dx=this.x[b]-this.x[a],dz=this.z[b]-this.z[a],l=Math.hypot(dx,dz);this.tx[i]=dx/l;this.tz[i]=dz/l}
    Track.curv(this);this.alts=[];this.m=n;this.to=Float32Array.from({length:n},(_,i)=>i);
    // caminos alternos: sus muestras van después de las del principal
    for(const d of st.alts||[]){const s=st.scale,ia=this.nearestAll(d.a[0]*s,d.a[1]*s),ib=this.nearestAll(d.b[0]*s,d.b[1]*s),P=i=>V3(this.x[i],0,this.z[i]),t=i=>V3(this.tx[i],0,this.tz[i]);
      const c=new THREE.CatmullRomCurve3([P(ia),P(ia).addScaledVector(t(ia),16),...d.via.map(p=>V3(p[0]*s,0,p[1]*s)),P(ib).addScaledVector(t(ib),-16),P(ib)],false,'centripetal');c.arcLengthDivisions=800;
      const m=Math.round(c.getLength()),Q=c.getSpacedPoints(m-1),o={n:m,ds:1,w:i=>clamp(i,0,m-1)};for(const f of['x','z','tx','tz','k'])o[f]=new Float32Array(m);
      Q.forEach((p,i)=>{o.x[i]=p.x;o.z[i]=p.z});for(let i=0;i<m;i++){const a=o.w(i-1),b=o.w(i+1),dx=o.x[b]-o.x[a],dz=o.z[b]-o.z[a],l=Math.hypot(dx,dz);o.tx[i]=dx/l;o.tz[i]=dz/l}Track.curv(o);o.k[0]=o.k[m-1]=0;
      const at=this.m;for(const f of['x','z','tx','tz','k','h'])this[f]=Float32Array.from([...this[f],...(o[f]||new Float32Array(m))]);this.to=Float32Array.from([...this.to,...Q.map((_,i)=>ia+(ib-ia)*i/(m-1))]);
      const mid=o.w(m/2|0),mi=Math.round(this.to[at+mid]);this.alts.push({ia,ib,at,m,J:d.J,sg:Math.sign((o.x[mid]-this.x[mi])*this.tz[mi]-(o.z[mid]-this.z[mi])*this.tx[mi])});this.m+=m}
  }
  static curv(o){const n=o.n,k=new Float32Array(n);
    for(let i=0;i<n;i++){const a=o.w(i-4),b=o.w(i+4);k[i]=Math.asin(clamp(o.tz[a]*o.tx[b]-o.tx[a]*o.tz[b],-1,1))/(8*o.ds)} // + = izquierda
    for(let i=0;i<n;i++){let s=0;for(let j=-5;j<=5;j++)s+=k[o.w(i+j)];o.k[i]=s/11}}
  /* recorrido completo tomando (o no) los caminos alternos */
  route(alt){const ids=[];for(let i=0;i<this.n;){const a=alt&&this.alts.find(a=>a.ia==i);if(a){for(let j=0;j<a.m;j++)ids.push(a.at+j);i=a.ib+1}else ids.push(i++)}
    const n=ids.length,o={n,ds:1,ids,w:i=>((i%n)+n)%n,nearest:Track.prototype.nearest};for(const f of['x','z','tx','tz','k'])o[f]=Float32Array.from(ids,i=>this[f][i]);Track.curv(o);return o}
  w(i){const n=this.n;return((i%n)+n)%n}
  nearest(x,z,from,win=60){let b=from,bd=1e9;for(let j=-win;j<=win;j++){const i=this.w(from+j),d=(this.x[i]-x)**2+(this.z[i]-z)**2;if(d<bd){bd=d;b=i}}return b}
  nearestAll(x,z){let b=0,bd=1e9;for(let i=0;i<this.n;i++){const d=(this.x[i]-x)**2+(this.z[i]-z)**2;if(d<bd){bd=d;b=i}}return b}
  smooth(rad,times){const n=this.n;for(let t=0;t<times;t++){const o=this.h.slice();let s=0;for(let j=-rad;j<=rad;j++)s+=o[this.w(j)];for(let i=0;i<n;i++){this.h[i]=s/(2*rad+1);s+=o[this.w(i+rad+1)]-o[this.w(i-rad)]}}}
}

class World{
  constructor(r,st,q){
    this.r=r;this.st=st;this.q=q;this.group=new THREE.Group();this.N=1025;this.cell=1.5;this.half=768;this.disp=[];
    this.noise=Noise(st.seed);this.rng=RNG(st.seed*7+1);this.track=new Track(st);this.colliders=new Map();
  }
  async build(prog){
    prog(.1,'Esculpiendo el relieve');await tick();this.heights();
    prog(.4,'Generando texturas y normal maps');await tick();this.surfaces();this.terrain();
    prog(.6,'Llenando los lagos');await tick();this.water();
    prog(.7,'Plantando vegetación');await tick();this.trees();this.grass();this.scatter();this.rocks();this.estorbos();
    prog(.88,'Montando la etapa');await tick();this.props();this.rings();this.notes();if(this.st.jup)jupiterDeco(this);this.st.deco?.(this);this.qb?.build();
    this.group.traverse(o=>{if(!o.userData.dyn){o.matrixAutoUpdate=false;o.updateMatrix()}});
  }
  natural(x,z){
    const n=this.noise,st=this.st,r=Math.max(Math.abs(x),Math.abs(z))/this.half,wx=x+n(x*.004,z*.004)*50,wz=z+n(x*.004+9,z*.004)*50;
    let h=9+n.fbm(wx*.0026,wz*.0026,3)*46*st.amp+n.fbm(x*.014,z*.014,3)*8;
    const e=smooth(.74,1,r);if(this.campo)return Math.max(this.campo(x,z)+st.nat(x,z,n,e,st),2.5);if(st.nat)return st.nat(x,z,n,e,st);
    if(st.jup){const w=n.fbm(x*.003+8,z*.003,3)*60,b=(z+w)*.021;h=h*.62+6+Math.sin(b)*5+Math.pow(Math.abs(Math.sin(b*.5+n(x*.004,z*.004))),6)*13+e*(30+60*smooth(.3,.62,n.ridge(x*.0038,z*.0038,4)))}
    else if(st.canyon){const m=n.fbm(wx*.0042+40,wz*.0042,4)*1.6;const t=smooth(.12,.2,m)*16+smooth(.3,.37,m)*20+smooth(.48,.54,m)*18;h=h*.6+4+t+e*(50+45*smooth(.35,.6,n.ridge(x*.004,z*.004,4)))}
    else{h+=n.ridge(wx*.005+5,wz*.005,4)*16*st.amp-7+e*(38+n.ridge(x*.0042,z*.0042,5)*110)}
    if(st.flat!==undefined)h=9+(h-9)*lerp(st.flat,1,smooth(.8,1,r))+(st.park?n.fbm(x*.02+3,z*.02,3)*5*(1-e):0);
    return h;
  }
  heights(){
    const N=this.N,c=this.cell,hf=this.half,T=this.track,n=T.n,st=this.st,H=this.H=new Float32Array(N*N),LAT=this.LAT=new Float32Array(N*N).fill(40),D=new Float32Array(N*N).fill(1e9),I=this.IDX=new Int32Array(N*N).fill(-1);
    for(let i=0;i<n;i++)T.h[i]=st.perfil?perfilH(st.perfil,i/n)+this.noise(i*.021,7)*2.2:this.natural(T.x[i],T.z[i]);
    const pd=st.perfil?.3:.11;T.smooth(st.perfil?14:28,3);
    for(let i=0;i<n;i++)T.h[i]=Math.max(T.h[i],1.7);
    for(let p=0;p<6;p++){for(let i=0;i<n*2;i++){const a=T.w(i),b=T.w(i+1);T.h[b]=clamp(T.h[b],T.h[a]-pd,T.h[a]+pd)}}
    T.smooth(st.perfil?12:20,2);
    if(st.flat!==undefined)T.smooth(60,2);
    // busca rectas para saltos y vados
    const oc=new Uint8Array(n),mark=(a,b)=>{for(let i=a;i<=b;i++)oc[T.w(i)]=1},ok=(a,b,k)=>{for(let i=a;i<=b;i++){const j=T.w(i);if(oc[j]||Math.abs(T.k[j])>k)return false}return true};
    mark(-45,95);if(st.meta)mark(Math.round(n*st.meta)-40,n);const kj=st.meta?.019:.0115;for(const a of T.alts){mark(a.ia-25,a.ia+45);mark(a.ib-35,a.ib+25)}
    if(st.qb){this.qb=new Quebrada(this);this.qb.marca(ok,mark)}
    this.jumps=[];this.fords=[];
    const score=[];for(let i=0;i<n;i+=6){let s=0;for(let j=-30;j<=60;j+=5)s=Math.max(s,Math.abs(T.k[T.w(i+j)]));score.push([s,i])}score.sort((a,b)=>a[0]-b[0]);
    for(const[,i]of score)if(this.fords.length<(st.nf??2)&&T.h[i]<17&&ok(i-70,i+70,.02)){this.fords.push(i);mark(i-90,i+90)}
    const put=(i,z)=>{const J=JUMP[z];this.jumps.push({i,J,v:jumpV(J)*Math.sqrt(Math.min(1,st.g||1))});mark(i-J[1]-22,i+J[3]+J[4]+22)},fits=(i,z,k)=>{const J=JUMP[z];return ok(i-J[1]-14,i+J[3]+J[4]+(J[0]>4?26:18),k)};
    if(st.seq){let c=0;for(let i=140;i<n-150;i+=3){const z=st.seq[c%st.seq.length];if(fits(i,z,.0075)){put(i,z);c++;i+=JUMP[z][3]+JUMP[z][4]}else if(z!='S'&&z!='M'&&fits(i,'M',.0065)&&!fits(i+30,z,.0075)&&!fits(i+60,z,.0075)){put(i,'M');c++}}}
    else for(const z of st.jl||['L','M','M','S','S'])for(const[s,i]of score)if(s<kj&&fits(i,z,kj)){put(i,z);break}
    this.zonas(ok,mark);
    const fh=st.ice?-.05:-.28;
    for(const f of this.fords)for(let j=-420;j<=420;j++){const i=T.w(f+j);T.h[i]=Math.min(T.h[i],fh+Math.max(0,Math.abs(j)-24)*.105)}
    T.smooth(9,2);if(st.perfil)this.campo=campoCerro(this);this.qb?.nivela();
    const base=T.h.slice(0,n);
    for(const q of this.jumps)for(let j=-q.J[1];j<=q.J[3]+q.J[4];j++)T.h[T.w(q.i+j)]+=jumpH(q.J,j);
    for(const a of T.alts){const J=JUMP[a.J],h0=base[a.ia],h1=base[a.ib];a.J=J;
      // coloca el salto en el tramo más recto del camino alterno
      let bi=0,bs=9;for(let i=J[1]+20;i<a.m-J[3]-J[4]-25;i+=3){let s=0;for(let j=-J[1];j<J[3]+J[4]+15;j+=4)s=Math.max(s,Math.abs(T.k[a.at+i+j]||0));if(s<bs){bs=s;bi=i}}
      a.j=bs<.013?bi:0;const sl=i=>st.jup?(base[T.w(i+8)]-base[T.w(i-8)])/16:0,s0=sl(a.ia),s1=sl(a.ib);for(let i=0;i<a.m;i++)T.h[a.at+i]=lerp(h0,h1,smooth(0,a.m-1,i))+s0*i*Math.exp(-((i/45)**2))-s1*(a.m-1-i)*Math.exp(-(((a.m-1-i)/45)**2))+(a.j?jumpH(J,i-a.j):0)}
    const nb=(i,d)=>{if(i<n)return T.w(i+d);const a=T.alts.find(a=>i>=a.at&&i<a.at+a.m);return clamp(i+d,a.at,a.at+a.m-1)};
    const SL=new Float32Array(T.m);for(let i=0;i<T.m;i++){const a=nb(i,-1),b=nb(i,1);SL[i]=(T.h[b]-T.h[a])/Math.max(Math.hypot(T.x[b]-T.x[a],T.z[b]-T.z[a]),.5)}
    const R=30,cr=Math.ceil(R/c);
    for(let i=0;i<T.m;i++){const cx=Math.round((T.x[i]+hf)/c),cz=Math.round((T.z[i]+hf)/c);
      for(let a=-cr;a<=cr;a++)for(let b=-cr;b<=cr;b++){const gx=cx+b,gz=cz+a;if(gx<0||gz<0||gx>=N||gz>=N)continue;const dx=gx*c-hf-T.x[i],dz=gz*c-hf-T.z[i],d=dx*dx+dz*dz,k=gz*N+gx;if(d<D[k]&&d<R*R){D[k]=d;I[k]=i}}}
    const lakes=this.lakes=this.fords.map(f=>[T.x[f],T.z[f],T.tx[f],T.tz[f]]);
    for(let gz=0;gz<N;gz++)for(let gx=0;gx<N;gx++){
      const x=gx*c-hf,z=gz*c-hf,k=gz*N+gx;let h=this.natural(x,z);
      for(const l of lakes){const dx=x-l[0],dz=z-l[1],al=dx*l[2]+dz*l[3],la=dx*l[3]-dz*l[2],d=Math.sqrt((al/46)**2+(la/88)**2)+this.noise(x*.03,z*.03)*.12;h=lerp(-3.4,h,smooth(.45,1.7,d))}
      const i=I[k];
      if(i>=0){const dx=x-T.x[i],dz=z-T.z[i],al=dx*T.tx[i]+dz*T.tz[i],la=dx*T.tz[i]-dz*T.tx[i],sl=SL[i];
        LAT[k]=la;const a=Math.abs(la),bank=clamp(T.k[i]*18,-.07,.07)*-la;
        const rh=T.h[i]+sl*al+bank-Math.pow(clamp(a/RW,0,1),2)*.1-smooth(RW,RW+1.6,a)*.22+(this.zi?this.roto(i,al,la):0);
        const j=(T.h[i]<.6)?6:0;h=lerp(rh,h,smooth(RW+1.5,R-2-j,Math.sqrt(D[k])));
        if(a>RW&&a<14)h+=this.noise(x*.35,z*.35)*.14*smooth(RW,9,a);
      }else h+=this.noise(x*.2,z*.2)*.25;
      H[k]=h;
    }
    this.qb?.talla();
    this.ramps=[];if(st.park)this.parkRamps(LAT);this.sites();
    this.routes=[T.route(false),T.route(true)];for(const o of this.routes){const at=new Map(o.ids.map((v,i)=>[v,i]));o.jl=[];o.fl=[];for(const q of this.jumps)if(at.has(q.i))o.jl.push({i:at.get(q.i),v:q.v,J:q.J});for(const a of T.alts)if(a.j&&at.has(a.at+a.j))o.jl.push({i:at.get(a.at+a.j),v:jumpV(a.J),J:a.J});for(const f of this.fords)if(at.has(f))o.fl.push(at.get(f));o.zl=(this.zon||[]).filter(z=>at.has(z.i)).map(z=>({i:at.get(z.i),v:{topes:15,zanjas:13,cruzado:15,piedras:13,troncos:12}[z.k]}));o.to=i=>T.to[o.ids[i]]}
  }
  /* rampas sueltas del parque 4x4 */
  parkRamps(LAT){const rnd=RNG(this.st.seed),N=this.N,c=this.cell,hf=this.half,pat=['XL','L','M','L','M'];
    for(let t=0;t<6000&&this.ramps.length<this.st.park;t++){const J=JUMP[pat[this.ramps.length%5]],a=rnd()*6.283,x=(rnd()*2-1)*540,z=(rnd()*2-1)*540,dx=Math.sin(a),dz=Math.cos(a);let good=true;
      for(let s=-J[1]-30;s<=J[3]+J[4]+30&&good;s+=8){const px=x+dx*s,pz=z+dz*s;if(Math.max(Math.abs(px),Math.abs(pz))>600||Math.abs(this.latAt(px,pz))<19||this.hAt(px,pz)<1.2)good=false;for(const r of this.ramps)for(const q of[-.8,0,.5,1])if((px-r.x-r.dx*q*(q<0?r.J[1]:r.J[3]+r.J[4]))**2+(pz-r.z-r.dz*q*(q<0?r.J[1]:r.J[3]+r.J[4]))**2<900)good=false}
      if(good)this.ramps.push({x,z,dx,dz,J,a})}
    for(const r of this.ramps){const J=r.J,E=J[3]+J[4],W=6.5,h0=this.hAt(r.x-r.dx*J[1],r.z-r.dz*J[1]),h1=this.hAt(r.x+r.dx*E,r.z+r.dz*E),R=Math.ceil((E+20)/c),cx=Math.round((r.x+hf)/c),cz=Math.round((r.z+hf)/c);r.h=lerp(h0,h1,J[1]/(J[1]+E));
      for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const gx=cx+a,gz=cz+b;if(gx<1||gz<1||gx>=N-1||gz>=N-1)continue;const x=gx*c-hf-r.x,z=gz*c-hf-r.z,al=x*r.dx+z*r.dz,la=Math.abs(x*r.dz-z*r.dx);if(la>W+7||al<-J[1]-14||al>E+14)continue;
        const m=(1-smooth(W,W+6,la))*smooth(-J[1]-14,-J[1],al)*(1-smooth(E,E+14,al)),k=gz*N+gx;this.H[k]=lerp(this.H[k],lerp(h0,h1,clamp((al+J[1])/(J[1]+E),0,1))+jumpH(J,al),m);LAT[k]=Math.min(Math.abs(LAT[k]),lerp(40,la*.8,m))}}
  }
  /* aros flotantes en el punto más alto de cada salto */
  rings(){const L=this.ringL=[],T=this.track,add=(x,y,z,dx,dz,J)=>{const a=jumpAng(J),v=jumpV(J),t=v*Math.sin(a)/GRAV,d=v*Math.cos(a)*t;L.push({x:x+dx*d,y:y+J[0]+v*Math.sin(a)*t/2+.9,z:z+dz*d,a:Math.atan2(dx,dz),r:3.4,on:true})};
    for(const r of this.ramps)add(r.x,r.h,r.z,r.dx,r.dz,r.J);for(const q of this.jumps)if(q.J[0]>4)add(T.x[q.i],T.h[q.i]-q.J[0],T.z[q.i],T.tx[q.i],T.tz[q.i],q.J);for(const a of T.alts)if(a.j){const i=a.at+a.j;add(T.x[i],T.h[i]-a.J[0],T.z[i],T.tx[i],T.tz[i],a.J)}
    const g=new THREE.TorusGeometry(3.4,.16,10,48),m=patch(new THREE.MeshStandardMaterial({color:hex('#ffb000'),emissive:hex('#ff9d00'),emissiveIntensity:2.6,roughness:.4}),{key:'std'});
    const im=this.ringMesh=new THREE.InstancedMesh(g,m,Math.max(1,L.length));im.count=L.length;im.frustumCulled=false;im.castShadow=true;im.visible=false;this.disp.push(g);this.group.add(im);this.setRings()}
  setRings(){const m=new THREE.Matrix4(),q=new THREE.Quaternion();this.ringL.forEach((r,i)=>this.ringMesh.setMatrixAt(i,m.compose(V3(r.x,r.y,r.z),q.setFromAxisAngle(V3(0,1,0),r.a),V3(1,1,1).multiplyScalar(r.on?1:.0001))));this.ringMesh.instanceMatrix.needsUpdate=true}
  mainIdx(x,z,from){const N=this.N,k=this.IDX[clamp(Math.round((z+this.half)/this.cell),0,N-1)*N+clamp(Math.round((x+this.half)/this.cell),0,N-1)],T=this.track;if(k>=T.n){const i=Math.round(T.to[k]),d=Math.abs(i-from);if(Math.min(d,T.n-d)<260)return i}return T.nearest(x,z,from,24)}
  hAt(x,z){const N=this.N;let u=clamp((x+this.half)/this.cell,0,N-1.001),v=clamp((z+this.half)/this.cell,0,N-1.001);const i=u|0,j=v|0;u-=i;v-=j;const k=j*N+i,H=this.H;return(H[k]*(1-u)+H[k+1]*u)*(1-v)+(H[k+N]*(1-u)+H[k+N+1]*u)*v}
  ground(x,z){const h=this.hAt(x,z);if(this.qb){const d=this.qb.deck(x,z);if(d!==null)return Math.max(d,h)}return this.st.ice&&h<0?0:h}
  latAt(x,z){const N=this.N,i=clamp(Math.round((x+this.half)/this.cell),0,N-1),j=clamp(Math.round((z+this.half)/this.cell),0,N-1),k=this.IDX[j*N+i];if(k<0)return this.LAT[j*N+i];const T=this.track;return(x-T.x[k])*T.tz[k]-(z-T.z[k])*T.tx[k]}
  normalAt(x,z,o){const e=.8;return o.set(this.ground(x-e,z)-this.ground(x+e,z),2*e,this.ground(x,z-e)-this.ground(x,z+e)).normalize()}
  collide(x,z,r,h,kind){const k=(Math.floor(x/8)+500)*1000+Math.floor(z/8)+500;let a=this.colliders.get(k);if(!a)this.colliders.set(k,a=[]);const c={x,z,r,h,kind};a.push(c);return c}
  near(x,z,f){const a=Math.floor(x/8)+500,b=Math.floor(z/8)+500;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=this.colliders.get((a+i)*1000+b+j);if(l)for(const c of l)c.k||f(c)}}

  surfaces(){const s=this.q.tex;this.S=this.st.tex.map((t,i)=>makeSurface(this.r,t[0],t[1],{size:s,seed:this.st.seed+i*13,str:[2.2,3.4,2.6,2.4,1.5,1][t[0]],r0:t[0]==5?.75:.98,r1:t[0]==5?.5:.78}))}

  terrain(){
    const S=this.S,st=this.st,un={};S.forEach((s,i)=>{un['tA'+i]={value:s.a};un['tN'+i]={value:s.n}});if(st.lava)un.uLv=this.lvU={value:-9};
    const mat=this.tMat=patch(new THREE.MeshStandardMaterial({roughness:1,metalness:0}),{key:'terr'+st.id,uniforms:un,
      vertPars:'attribute vec2 aR;varying vec2 vR;varying vec3 vWP,vWN;',begin:'vR=aR;vWP=position;vWN=normal;',
      fragPars:`varying vec2 vR;varying vec3 vWP,vWN;uniform sampler2D tA0,tN0,tA1,tN1,tA2,tN2,tA3,tN3;
        ${st.noise?NOISE_GLSL:''}${st.lava?'uniform float uLv;':''}${st.pars||''}${st.jup?`float jh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float jn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(jh(i),jh(i+vec2(1,0)),f.x),mix(jh(i+vec2(0,1)),jh(i+vec2(1,1)),f.x),f.y);}float jf(vec2 p){return jn(p)*.55+jn(p*2.1+3.)*.29+jn(p*4.3+7.)*.16;}`:''}
        vec3 nX(vec3 N,vec2 t,float s){return normalize(N+vec3(t.x,0.,t.y)*s);}`,
      map:`
      vec3 gN=normalize(vWN);vec2 uv=vWP.xz;float sl=1.-gN.y;float far=smoothstep(40.,220.,length(vViewPosition));
      float mac=texture2D(tN0,uv*.0091).b-.35,mac2=texture2D(tN1,uv.yx*.0033+.3).b-.35;
      float al=abs(vR.x)+mac*2.6;
      float wr=1.-smoothstep(4.5,6.3,al);
      float wf=clamp(vR.y*1.5+mac*1.2-.2,0.,1.);
      float wk=smoothstep(.13,.3,sl+mac*.12+mac2*.08)*(1.-wr);
      vec4 a=mix(texture2D(tA0,uv*.23),texture2D(tA0,uv*.047),far*.7+.15),n=mix(texture2D(tN0,uv*.23),texture2D(tN0,uv*.047),far*.7);
      vec4 a3=mix(texture2D(tA3,uv*.27),texture2D(tA3,uv*.061),far*.7),n3=texture2D(tN3,uv*.27);
      wf=smoothstep(-.12,.12,wf-.5+(n3.b-n.b)*.35);a=mix(a,a3,wf);n=mix(n,n3,wf);
      a.rgb*=1.+mac2*.7+mac*.45;
      vec4 a2=mix(texture2D(tA2,uv*.31),texture2D(tA2,uv.yx*.083+.2),far*.6+.25),n2=texture2D(tN2,uv*.31);
      float ra=abs(abs(vR.x+mac*1.1)-1.25),rut=exp(-ra*ra*4.5);float edge=smoothstep(2.4,4.6,al);
      a2.rgb*=mix(1.,${st.snow?'.8':'.7'},rut)*mix(1.,1.14,edge)*(1.+mac2*.4+mac*.3);n2.xy=mix(n2.xy,vec2(.5),rut*.5);
      float br=smoothstep(-.14,.14,wr-.5+(n2.b-n.b)*.3);a=mix(a,a2,br);n=mix(n,n2,br);
      vec3 wN=nX(gN,(n.xy-.5)*2.,mix(1.05,.55,far));float ao=mix(.62,1.,smoothstep(.1,.5,n.b));float rg=n.a;
      if(wk>.004){vec3 w=pow(abs(gN),vec3(5.));w/=w.x+w.y+w.z;float s=.085,fb=smoothstep(110.,420.,length(vViewPosition))*4.;
       vec4 kx=texture2D(tA1,vWP.zy*s,fb),ky=texture2D(tA1,uv*s,fb),kz=texture2D(tA1,vWP.xy*s,fb);
       vec4 mx=texture2D(tN1,vWP.zy*s,fb),my=texture2D(tN1,uv*s,fb),mz=texture2D(tN1,vWP.xy*s,fb);
       vec4 ka=kx*w.x+ky*w.y+kz*w.z,kn=mx*w.x+my*w.y+mz*w.z;ka.rgb*=.62+.8*texture2D(tN1,vWP.xy*vec2(.011,.034)+uv.yx*.009).b+mac2*.6;
       vec3 kN=normalize(gN+(vec3(0.,mx.y-.5,mx.x-.5)*w.x+vec3(my.x-.5,0.,my.y-.5)*w.y+vec3(mz.x-.5,mz.y-.5,0.)*w.z)*2.6);
       ${st.snow?'wk*=1.-smoothstep(.62,.8,kN.y+kn.b*.12);':''}
       float bk=smoothstep(-.15,.15,wk-.5+(kn.b-n.b)*.4);a=mix(a,ka,bk);wN=normalize(mix(wN,kN,bk));rg=mix(rg,kn.a,bk);ao=mix(ao,mix(.45,1.,smoothstep(.08,.45,kn.b)),bk);}
      float shore=1.-smoothstep(.02,.65,vWP.y+mac*.5);float wet=max(uWet,shore${st.ice?'*0.':''});
      float pud=smoothstep(.12,.3,rut*.34+mac*.9+mac2*.5-n2.b*.18)*uWet*br*step(gN.y,1.1)*smoothstep(.985,.997,gN.y);
      a.rgb*=mix(1.,.5,wet*.85);rg=mix(rg,.42,wet*.7);
      a.rgb=mix(a.rgb,a.rgb*.35,pud);rg=mix(rg,.04,pud);wN=normalize(mix(wN,vec3(0.,1.,0.),pud*.96));
      ${st.jup?`{vec2 jp=uv*.0062;float jw=jf(jp*1.3)*1.5+jf(jp*5.)*.36,b=jp.y*2.1+jw;float k1=sin(b*3.1)*.5+.5,k2=sin(b*7.3+1.7)*.5+.5,k3=sin(b*17.+jw*3.)*.5+.5;
        vec3 jc=mix(vec3(.8,.62,.42),vec3(.46,.19,.085),smoothstep(.45,.75,k1));jc=mix(jc,vec3(.93,.84,.7),smoothstep(.62,.9,k2)*.8);jc=mix(jc,vec3(.62,.32,.15),k3*.28);
        float ro=length((uv-vec2(-150.,250.))*vec2(1.,1.5)+jw*14.);jc=mix(jc,mix(vec3(.62,.1,.04),vec3(.85,.42,.24),sin(ro*.16+jw*2.)*.5+.5),smoothstep(150.,115.,ro));
        a.rgb=mix(a.rgb,jc*(.25+1.05*dot(a.rgb,vec3(.34))),mix(.86,.22,br));}`:''}${st.gl||''}
      {float sq_=${st.nev?`max(uSnow,smoothstep(${st.nev[0].toFixed(1)},${st.nev[1].toFixed(1)},vWP.y+mac*22.))`:'uSnow'};if(sq_>.01){float s1=smoothstep(.5,.78,wN.y+n.b*.12)*smoothstep(0.,.55,sq_*1.5-.5+n.b*.5)*mix(1.,.62,rut*br);a.rgb=mix(a.rgb,vec3(.8,.86,.95)*(.72+.38*n.b),s1);rg=mix(rg,.62,s1);}}
      diffuseColor.rgb*=a.rgb*mix(1.,ao,.6);`,
      rough:'roughnessFactor=rg;',
      normal:'normal=normalize((viewMatrix*vec4(wN,0.)).xyz);',
      emissive:st.em,end:''});
    // textura de alturas para la hierba y el agua
    const N=this.N,H=this.H,RG=new Float32Array(N*N*2);for(let i=0;i<N*N;i++){RG[i*2]=H[i];RG[i*2+1]=this.LAT[i]}
    const ht=this.hTex=new THREE.DataTexture(RG,N,N,THREE.RGFormat,THREE.FloatType);ht.needsUpdate=true;this.disp.push(ht,mat);
    // densidad de bosque
    const n=this.noise,forest=this.forest=(x,z)=>smooth(-.18,.22,n.fbm(x*.0065+70,z*.0065,3));
    const C=64,W=C+1,K=(N-1)/C,vc=W*W+4*W;
    const lods=[1,2,4,8].map(s=>{const ix=[];
      for(let j=0;j<C;j+=s)for(let i=0;i<C;i+=s){const a=j*W+i,b=a+s,c=a+s*W,d=c+s;ix.push(a,c,b,b,c,d)}
      const sk=(e,f)=>{for(let i=0;i<C;i+=s){const a=e(i),b=e(i+s),c=W*W+f*W+i,d=c+s;ix.push(a,b,c,b,d,c,a,c,b,b,c,d)}};
      sk(i=>i,0);sk(i=>C*W+i,1);sk(i=>i*W,2);sk(i=>i*W+C,3);return new THREE.BufferAttribute(new Uint16Array(ix),1)});
    this.chunks=[];const c=this.cell,hf=this.half;
    const hh=(i,j)=>H[clamp(j,0,N-1)*N+clamp(i,0,N-1)];
    for(let cj=0;cj<K;cj++)for(let ci=0;ci<K;ci++){
      const P=new Float32Array(vc*3),Nn=new Float32Array(vc*3),A=new Float32Array(vc*2);let mn=1e9,mx=-1e9;
      const put=(v,i,j,dy)=>{const gi=ci*C+i,gj=cj*C+j,h=hh(gi,gj),x=gi*c-hf,z=gj*c-hf;if(h<mn)mn=h;if(h>mx)mx=h;
        P[v*3]=x;P[v*3+1]=h-dy;P[v*3+2]=z;const a=hh(gi-1,gj)-hh(gi+1,gj),b=hh(gi,gj-1)-hh(gi,gj+1),l=Math.hypot(a,2*c,b);Nn[v*3]=a/l;Nn[v*3+1]=2*c/l;Nn[v*3+2]=b/l;
        A[v*2]=Math.abs(this.LAT[gj*N+gi]);A[v*2+1]=forest(x,z)*smooth(8,14,Math.abs(this.LAT[gj*N+gi]))};
      for(let j=0;j<W;j++)for(let i=0;i<W;i++)put(j*W+i,i,j,0);
      for(let i=0;i<W;i++){put(W*W+i,i,0,2.5);put(W*W+W+i,i,C,2.5);put(W*W+2*W+i,0,i,2.5);put(W*W+3*W+i,C,i,2.5)}
      const at={position:new THREE.BufferAttribute(P,3),normal:new THREE.BufferAttribute(Nn,3),aR:new THREE.BufferAttribute(A,2)};
      const cx=(ci+.5)*C*c-hf,cz=(cj+.5)*C*c-hf,sp=new THREE.Sphere(V3(cx,(mn+mx)/2,cz),Math.hypot(C*c*.71,(mx-mn)/2+2));
      const gs=lods.map(ix=>{const g=new THREE.BufferGeometry();for(const a in at)g.setAttribute(a,at[a]);g.setIndex(ix);g.boundingSphere=sp;return g});
      const m=new THREE.Mesh(gs[3],mat);m.receiveShadow=true;m.castShadow=true;m.userData={gs,cx,cz};this.chunks.push(m);this.group.add(m);this.disp.push(...gs);
    }
  }
  /* Júpiter: el gas sostiene al coche sobre los saltos (ahí la gravedad vuelve a ser la normal) */
  jets(){const L=[],T=this.track,add=(x,z,dx,dz,J)=>L.push({x,z,dx,dz,J,E:J[3]+J[4]});for(const q of this.jumps)add(T.x[q.i],T.z[q.i],T.tx[q.i],T.tz[q.i],q.J);for(const a of T.alts)if(a.j){const i=a.at+a.j;add(T.x[i],T.z[i],T.tx[i],T.tz[i],a.J)}return L}
  gAt(x,z){const g=this.st.g;if(!g)return 1;if(g<1)return g;for(const q of this.jetL||(this.jetL=this.jets())){const a=x-q.x,b=z-q.z,al=a*q.dx+b*q.dz;if(al>-3&&al<q.E+14&&Math.abs(a*q.dz-b*q.dx)<13)return 1}return g}
  water(){
    const st=this.st,g=new THREE.PlaneGeometry(1536,1536);g.rotateX(-Math.PI/2);
    const m=this.wMat=st.lava?lavaMat(this):new THREE.ShaderMaterial({transparent:true,uniforms:{...U,tR:{value:null},uRM:{value:new THREE.Matrix4()},tH:{value:this.hTex},tN:{value:this.S[st.ice?1:0].n},uDeep:{value:hex(st.water[0])},uShal:{value:hex(st.water[1])},uIce:{value:st.ice?1:0},uCarV:{value:0}},
      blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
      vertexShader:'uniform mat4 uRM;varying vec4 vRP;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vRP=uRM*w;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:`varying vec4 vRP;varying vec3 vW;uniform sampler2D tR,tH,tN;uniform vec3 uDeep,uShal,uSunCol,uAmb,uCar;uniform float uTime,uIce,uWet,uCarV;${FOG_GLSL}${NOISE_GLSL}
      vec2 rp(vec2 u,vec2 c,float t){vec2 d=u-c;float l=length(d);return d/max(l,.01)*sin(l*9.-t*9.)*exp(-l*1.1);}
      float H(vec2 p){vec2 u=(p+768.)/1.5;ivec2 i=ivec2(floor(u));vec2 f=fract(u);return mix(mix(texelFetch(tH,i,0).r,texelFetch(tH,i+ivec2(1,0),0).r,f.x),mix(texelFetch(tH,i+ivec2(0,1),0).r,texelFetch(tH,i+ivec2(1,1),0).r,f.x),f.y);}
      vec2 wv(vec2 p){float e=.06;float a=vn(p),b=vn(p+vec2(e,0)),c=vn(p+vec2(0,e));return vec2(a-b,a-c)/e;}
      void main(){vec3 r=vW-cameraPosition;float L=length(r);vec3 v=-r/L;float dep=max(-H(vW.xz),0.);vec2 p=vW.xz;
       vec2 n;float ice=uIce;
       if(ice<.5){n=wv(p*.9+uTime*vec2(.5,.3))*.05+wv(p*2.3-uTime*vec2(.4,.7))*.032+wv(p*.21+uTime*.12)*.045;n*=mix(1.,.35,smoothstep(20.,160.,L));
        if(uWet>.5){vec2 c=floor(p*1.7);vec2 o=vec2(h21(c),h21(c+3.));float t=fract(uTime*1.3+h21(c+7.));vec2 d=(fract(p*1.7)-.25-o*.5);float l=length(d);n+=d/max(l,.01)*sin((l-t*.4)*50.)*smoothstep(.08,.0,abs(l-t*.4))*(1.-t)*.35*smoothstep(35.,5.,L);}
        n+=rp(p,uCar.xz,uTime)*uCarV*.16;}
       else n=(texture2D(tN,p*.11).xy-.5)*.05+(texture2D(tN,p*.03).xy-.5)*.03;
       vec3 N=normalize(vec3(n.x,1.,n.y));vec2 uv=vRP.xy/vRP.w+N.xz*vec2(.55,.9)*mix(1.,.3,smoothstep(0.,90.,L));
       vec3 ref=texture2D(tR,uv).rgb;if(ice>.5){float o=.004+.012*vn(p*.7);ref=ref*.4+.15*(texture2D(tR,uv+vec2(o,0)).rgb+texture2D(tR,uv-vec2(o,0)).rgb+texture2D(tR,uv+vec2(0,o)).rgb+texture2D(tR,uv-vec2(0,o)).rgb);}
       float F=.03+.97*pow(1.-max(dot(N,v),0.),4.2);F=min(F,.93);
       vec3 lig=uSunCol*max(uSunDir.y,.05)*.5+uAmb;vec3 body=mix(uShal,uDeep,1.-exp(-dep*1.3))*lig*.55;float a=1.-exp(-dep*2.1);
       if(ice>.5){float ck=smoothstep(.035,.0,abs(vfbm(p*.16)-.5))+.7*smoothstep(.03,.0,abs(vfbm(p*.43+9.)-.5));float fr=smoothstep(.45,.75,vfbm(p*.09+3.));
        body=mix(body*1.5,vec3(.72,.84,.93)*lig*.55,clamp(ck*.55+fr*.75,0.,1.));F*=1.-fr*.75;a=1.;}
       else{float fo=smoothstep(.34,.0,dep)*smoothstep(.42,.75,vn(p*3.+uTime*.6)*.6+vn(p*7.-uTime)*.4);body=mix(body,lig*.55,fo*.55);a=max(a,fo*.6);F*=smoothstep(0.,.12,dep);}
       vec3 c=mix(body,ref,F);vec3 hv=normalize(v+uSunDir);float sp=pow(max(dot(N,hv),0.),ice>.5?260.:520.);c+=uSunCol*sp*(ice>.5?1.2:7.)*(1.-uWet*.9);
       gl_FragColor=vec4(applyFog(c,r),max(a,F));}`});
    const w=this.waterMesh=new THREE.Mesh(g,m);w.renderOrder=6;this.group.add(w);this.disp.push(g,m);
  }

  /* ---------- vegetación ---------- */
  treeGeo(kind,rnd){
    const P=[],Nn=[],Uv=[],Cc=[],ix=[];
    const quad=(o,a,b,n,cIn,cOut)=>{const i=P.length/3;for(const[s,t]of[[0,-.5],[1,-.5],[0,.5],[1,.5]]){P.push(o.x+a.x*s+b.x*t,o.y+a.y*s+b.y*t,o.z+a.z*s+b.z*t);Uv.push(s,t+.5);const nn=n(P[P.length-3],P[P.length-2],P[P.length-1]);Nn.push(nn.x,nn.y,nn.z);const c=s?cOut:cIn;Cc.push(c,c,c)}ix.push(i,i+1,i+2,i+2,i+1,i+3)};
    let trunk;
    if(kind=='pine'){
      const H=9.5;for(let k=0;k<12;k++){const t=k/11,y=lerp(1.5,8.9,t),R=lerp(2.75,.45,Math.pow(t,.9))*(.9+rnd()*.2),m=k>9?5:7,o=rnd()*6;
        for(let i=0;i<m;i++){const a=o+i/m*6.283+rnd()*.3,d=V3(Math.cos(a),-.32-.25*(1-t)+rnd()*.12,Math.sin(a)).multiplyScalar(R),w=V3(-Math.sin(a),(rnd()-.5)*.5,Math.cos(a)).multiplyScalar(R*.95);
          quad(V3(0,y,0),d,w,(x,yy,z)=>V3(x,1+(yy-y)*.4+.55*Math.hypot(x,z),z).normalize(),.38,1.05)}}
      quad(V3(0,8.4,0),V3(0,1.7,0),V3(.8,0,0),()=>V3(0,1,0),.8,1);quad(V3(0,8.4,0),V3(0,1.7,0),V3(0,0,.8),()=>V3(0,1,0),.8,1);
      trunk=new THREE.CylinderGeometry(.05,.24,H-.8,6,3);trunk.translate(0,(H-.8)/2-.4,0);
    }else if(kind=='leaf'){
      const ctr=V3(0,5,0);for(let i=0;i<62;i++){const u=rnd()*2-1,a=rnd()*6.283,r=Math.pow(rnd(),.4),s=Math.sqrt(1-u*u),p=V3(Math.cos(a)*s*2.5*r,5+u*2.3*r,Math.sin(a)*s*2.5*r);
        const d=V3(rnd()-.5,rnd()-.5,rnd()-.5).normalize(),e=V3(rnd()-.5,rnd()-.5,rnd()-.5).cross(d).normalize(),z=1.9+rnd()*.7;d.multiplyScalar(z);e.multiplyScalar(z);const c=.45+.6*r*(.65+.35*u);
        quad(p.clone().addScaledVector(d,-.5),d,e,(x,y,zz)=>V3(x,y-ctr.y+.9,zz).normalize(),c,c)}
      trunk=new THREE.CylinderGeometry(.09,.2,4.6,6,3);trunk.translate(0,1.9,0);
    }else if(kind=='bush'){
      for(let i=0;i<16;i++){const a=rnd()*6.283,r=rnd()*.5,p=V3(Math.cos(a)*r,.35+rnd()*.4,Math.sin(a)*r),d=V3(rnd()-.5,(rnd()-.5)*.7,rnd()-.5).normalize(),e=V3(rnd()-.5,rnd()-.5,rnd()-.5).cross(d).normalize();quad(p.clone().addScaledVector(d,-.5),d,e,(x,y,z)=>V3(x,y+.3,z).normalize(),.6+rnd()*.4,.8)}
      trunk=new THREE.CylinderGeometry(.03,.06,.5,5);trunk.translate(0,.1,0);
    }else{ // cactus: costillas reales
      const col=(r,h,x,y,z)=>{const g=new THREE.CapsuleGeometry(r,h,5,18);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.11*Math.cos(a*9);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.translate(x,y,z);g.computeVertexNormals();return g};
      const gs=[col(.32,4.2,0,2.2,0)],arm=(s,y,h)=>{const e=new THREE.TorusGeometry(.62,.2,8,8,Math.PI/2);e.rotateZ(s>0?-Math.PI/2:Math.PI);e.translate(s*.3,y+.62,0);const e2=e;gs.push(e2,col(.21,h,s*.92,y+.62+h/2,0))};
      arm(1,1.7,1.3);arm(-1,2.3,.9);
      trunk=THREE.mergeGeometries(gs.map(g=>{const q=g.toNonIndexed();return q}));
    }
    let leaves=null;
    if(P.length){leaves=new THREE.BufferGeometry();leaves.setAttribute('position',new THREE.Float32BufferAttribute(P,3));leaves.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));leaves.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));leaves.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));leaves.setIndex(ix)}
    return{leaves,trunk};
  }
  trees(){
    const st=this.st,rnd=this.rng,snow=st.snow?1:0;
    const nv=st.nev?`smoothstep(${st.nev[0].toFixed(1)},${st.nev[1].toFixed(1)},vSy)`:'0.',snowC=snow?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.91,.97),smoothstep(.35,.8,vSn+vMapUv.x*.12));':`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.89,.95),smoothstep(.3,.8,vSn+vMapUv.x*.12)*max(uSnow,${nv}));`+(st.llueve?'diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.4,.5,.1))*vec3(.5,1.35,.42),.85);':'');
    const sway='{float w=uWind;vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);float ph=uTime*1.4+ip.x*.13+ip.z*.17;float b=max(position.y,0.)*.012*w;transformed.x+=(sin(ph)+.4*sin(ph*2.7+position.z))*b;transformed.z+=cos(ph*.8+position.x)*b;}';
    const leafMat=(tex,key,test)=>patch(new THREE.MeshStandardMaterial({map:tex,alphaTest:test,side:THREE.DoubleSide,vertexColors:true,roughness:.88}),{key:key+snow+(st.nev?'n':'')+(st.llueve?'v':''),
      vertPars:'varying float vSn,vSy;',begin:sway+'vSn=normal.y;vSy=instanceMatrix[3].y;',fragPars:'varying float vSn,vSy;',color:snowC,
      normal:'normal=normalize(vNormal);',emissive:'{vec3 vd=normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz);float tr=pow(max(dot(vd,uSunDir),0.),3.);totalEmissiveRadiance+=diffuseColor.rgb*uSunC*tr*.16;}'});

    const tex={pine:pineTex(),leaf:leafTex()};tex.bush=tex.leaf;
    const kinds=[...new Set(st.trees)],K=this.kinds={};
    const barkC={pine:'#5a4030',leaf:'#8a8074',bush:'#6b5636',cactus:'#5c7a3e'};
    for(const k of kinds){
      const g=this.treeGeo(k,RNG(st.seed+3)),e={};
      if(g.leaves){const lm=leafMat(tex[k],'leaf',.42);const ob=lm.onBeforeCompile;lm.onBeforeCompile=s=>{ob(s);s.uniforms.uSunC=U.uSunCol;s.fragmentShader='uniform vec3 uSunC;\n'+s.fragmentShader};
        lm.shadowSide=THREE.DoubleSide;e.leaves=[g.leaves,lm]}
      e.trunk=[g.trunk,patch(new THREE.MeshStandardMaterial({color:hex(barkC[k]),roughness:.95}),{key:'bark'+k,begin:k=='cactus'?'':sway,
        vertPars:'varying vec3 vP;',begin2:'',fragPars:'varying vec3 vP;'+NOISE_GLSL,color:k=='leaf'?'diffuseColor.rgb*=mix(.25,1.1,smoothstep(.35,.5,vn(vP.xy*vec2(3.,14.))));':'diffuseColor.rgb*=.6+.7*vn(vP.xz*vec2(18.)+vP.y*vec2(2.,3.));'})];
      const tm=e.trunk[1],o2=tm.onBeforeCompile;tm.onBeforeCompile=s=>{o2(s);s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;')};
      e.imp=this.impostor(k,e,tex[k]);K[k]=e;
    }
    // siembra
    const cs=128,cells=this.cells=[],nc=12,buckets={};
    const T=this.track,tot=Math.round(5200*st.density*this.q.trees),m=new THREE.Matrix4(),qn=new THREE.Quaternion(),Y=V3(0,1,0);
    const gap=new Map(),apart=(x,z,r)=>{const a=Math.floor(x/12),b=Math.floor(z/12);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const p of gap.get((a+i)*999+b+j)||[])if((p[0]-x)**2+(p[1]-z)**2<Math.max(r,p[2])**2)return false;const k=a*999+b;gap.has(k)||gap.set(k,[]);gap.get(k).push([x,z,r]);return true};
    for(let t=0,made=0;t<tot*5&&made<tot;t++){
      let x=(rnd()*2-1)*752,z=(rnd()*2-1)*752;if(st.lone&&rnd()<.8){const i=rnd()*T.n|0,l=(8.6+Math.pow(rnd(),1.7)*46)*(rnd()<.5?1:-1);x=T.x[i]+T.tz[i]*l;z=T.z[i]-T.tx[i]*l}const lat=Math.abs(this.latAt(x,z)),h=this.hAt(x,z);
      if(lat<(st.lone?7.8:9.2)||h<.9||this.atHome(x,z,8.5)||this.qb&&!this.qb.libre(x,z))continue;const s=1-this.normalAt(x,z,V3()).y;if(s>.24)continue;
      const f=this.forest(x,z),near=lat<34?1.7:1;if(st.lone){if(lat>95?rnd()<.86:lat>45&&rnd()<.35)continue}else if(rnd()>(st.canyon?.5:f)*near)continue;if(h>95&&rnd()<.7)continue;
      const k=st.trees[(this.noise(x*.011+30,z*.011)+rnd()*.5-.1)>.12?1:0],sc=st.lone?[.34+rnd()*.3,.75+rnd()*.5,1.4+rnd()*.95][(rnd()*3.2|0)%3]:k=='bush'?.8+rnd()*1.3:.72+rnd()*.75;if(st.lone&&!apart(x,z,6.5+sc*2.1))continue;
      const c=Math.floor((x+768)/cs)+nc*Math.floor((z+768)/cs),key=c+k;(buckets[key]||(buckets[key]={c,k,l:[]})).l.push([x,h-.12,z,sc,rnd()*6.28,rnd(),sc*(.88+rnd()*.24)]);const b_=buckets[key].l[buckets[key].l.length-1];made++;
      if(k!='bush')b_.push(this.tumbable(this.collide(x,z,(k=='cactus'?.38:.26)*sc,h+4,'árbol'),{y:h-.12,H:(k=='pine'?9:k=='cactus'?4:6.5)*sc,sc,q:k}));
    }
    const tint={pine:snow?['#5c7a70','#7f9a8a']:['#7f9a5c','#b6bf74'],leaf:['#7d9a34','#d8962e'],bush:['#7a7a42','#b0a05c'],cactus:['#ffffff','#d8e0b0']};
    for(const k in buckets){const b=buckets[k],n=b.l.length,ci=b.c%nc,cj=(b.c/nc)|0;
      const mk=(g,mt,sh,tn)=>{const im=new THREE.InstancedMesh(g,mt,n);const A=hex(tint[b.k][0]),B=hex(tint[b.k][1]),cc=C3();
        b.l.forEach((q,i)=>{m.compose(V3(q[0],q[1],q[2]),qn.setFromAxisAngle(Y,q[4]),V3(q[3],q[6],q[3]));im.setMatrixAt(i,m);if(tn){cc.copy(A).lerp(B,q[5]*q[5]);im.setColorAt(i,cc)}});
        im.computeBoundingSphere();im.castShadow=sh;im.receiveShadow=sh;this.group.add(im);return im};
      const e=K[b.k],hi=[mk(...e.trunk,true,b.k=='cactus')];if(e.leaves)hi.push(mk(...e.leaves,true,true));
      const lo=[mk(...e.imp,false,true)];cells.push({x:(ci+.5)*cs-768,z:(cj+.5)*cs-768,hi,lo,small:b.k=='bush'});b.l.forEach((q,i)=>{if(q[7])for(const im of[...hi,...lo])q[7].t.im.push([im,i])});for(const im of[...hi,...lo])im.boundingSphere.radius+=8;
    }
  }
  impostor(k,e,tx){
    const W=k=='pine'?6.4:k=='leaf'?6.6:k=='bush'?2.4:3.2,H=k=='pine'?10.6:k=='leaf'?8:k=='bush'?1.7:5.4;
    const rt=new THREE.WebGLRenderTarget(256,512,{type:THREE.UnsignedByteType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
    const s=new THREE.Scene(),cam=new THREE.OrthographicCamera(-W/2,W/2,H,0,-20,20);
    if(e.leaves)s.add(new THREE.Mesh(e.leaves[0],new THREE.MeshBasicMaterial({map:tx,alphaTest:.4,side:2,vertexColors:true})));
    const bark=new THREE.MeshBasicMaterial({color:e.trunk[1].color.clone().multiplyScalar(.6)});s.add(new THREE.Mesh(e.trunk[0],bark));
    // guarda raíz cuadrada para conservar precisión en 8 bits
    s.traverse(o=>{if(o.material){o.material.onBeforeCompile=x=>{x.fragmentShader=x.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor.rgb=sqrt(gl_FragColor.rgb);')}}});
    const r=this.r,cc=r.getClearColor(C3()),ca=r.getClearAlpha();r.setRenderTarget(rt);r.setClearColor(k=='pine'?0x3a4a30:0x556040,0);r.clear();r.render(s,cam);r.setRenderTarget(null);r.setClearColor(cc,ca);
    this.disp.push(rt);
    const p=new THREE.PlaneGeometry(W,H);p.translate(0,H/2,0);const p2=p.clone();p2.rotateY(Math.PI/2);const g=THREE.mergeGeometries([p,p2]);
    const P=g.attributes.position,Nn=g.attributes.normal;for(let i=0;i<P.count;i++){const v=V3(P.getX(i),P.getY(i)-H*.3,P.getZ(i)).normalize();Nn.setXYZ(i,v.x*.8,v.y+.35,v.z*.8)}
    const snow=this.st.snow;
    const mt=patch(new THREE.MeshStandardMaterial({map:rt.texture,alphaTest:.35,side:THREE.DoubleSide,roughness:.95}),{key:'imp'+(snow?1:0),map:'vec4 im=texture2D(map,vMapUv);diffuseColor*=vec4(im.rgb*im.rgb,im.a*1.25);'+(snow?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.86,.92),smoothstep(.02,.2,diffuseColor.g)*.75);':''),normal:'normal=normalize(vNormal);'});
    return[g,mt];
  }
  grass(){
    const st=this.st,n=Math.round(26000*this.q.grass*st.grassN);if(n<50)return;
    const B=5,P=[],Uv=[],ix=[],r=RNG(4);
    for(let b=0;b<B;b++){const a=r()*6.28,d=r()*.22,x=Math.cos(b*2.4)*d,z=Math.sin(b*2.4)*d,w=.022+r()*.016,h=.26+r()*.3,lx=Math.cos(a)*(.08+r()*.16),lz=Math.sin(a)*(.08+r()*.16),i=P.length/3,cx=-Math.sin(a)*w,cz=Math.cos(a)*w;
      P.push(x-cx,0,z-cz,x+cx,0,z+cz,x-cx*.7+lx*.35,h*.6,z-cz*.7+lz*.35,x+cx*.7+lx*.35,h*.6,z+cz*.7+lz*.35,x+lx,h,z+lz);Uv.push(0,0,0,0,0,.6,0,.6,0,1);ix.push(i,i+1,i+2,i+2,i+1,i+3,i+2,i+3,i+4)}
    const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((v,i)=>i%3==1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));g.setIndex(ix);
    const S=84,O=new Float32Array(n*4);for(let i=0;i<n;i++){O[i*4]=r()*S;O[i*4+1]=r()*S;O[i*4+2]=r()*6.28;O[i*4+3]=r()}g.setAttribute('aO',new THREE.InstancedBufferAttribute(O,4));g.instanceCount=n;
    const mat=patch(new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.9}),{key:'grass'+(st.nev?'n':''),uniforms:{tH:{value:this.hTex},uG0:{value:hex(st.grass[0])},uG1:{value:hex(st.grass[1])},uCtr:this.gCtr={value:V3()},uSunC:U.uSunCol,uCar:U.uCar},
      vertPars:`attribute vec4 aO;uniform sampler2D tH;uniform vec3 uCtr,uCar;varying vec3 vG;
        vec2 Hs(vec2 p){vec2 u=(p+768.)/1.5;ivec2 i=ivec2(floor(u));vec2 f=fract(u);return mix(mix(texelFetch(tH,i,0).rg,texelFetch(tH,i+ivec2(1,0),0).rg,f.x),mix(texelFetch(tH,i+ivec2(0,1),0).rg,texelFetch(tH,i+ivec2(1,1),0).rg,f.x),f.y);}`,
      begin:`{vec2 b=aO.xy+floor((uCtr.xz-aO.xy)/${S}.+.5)*${S}.;vec2 hl=Hs(b),e1=Hs(b+vec2(.8,0.)),e2=Hs(b+vec2(0.,.8));float d=distance(b,uCtr.xz);
        float cl=fract(sin(dot(floor(b*.18),vec2(12.9,78.2)))*43758.5);
        float k=smoothstep(4.9,7.2,abs(hl.y)+aO.w*1.2)*smoothstep(.12,.5,hl.x)*(1.-smoothstep(.45,.8,abs(e1.x-hl.x)+abs(e2.x-hl.x)))${st.nev?`*(1.-smoothstep(${st.nev[0].toFixed(1)},${st.nev[1].toFixed(1)},hl.x))`:''}*(1.-smoothstep(28.,41.,d))*(.6+.8*cl)*step(cl*.5,aO.w+.25);
        float c=cos(aO.z),s=sin(aO.z);vec3 p=position*(k*(.8+aO.w*.9));p.xz=mat2(c,s,-s,c)*p.xz;
        float w=(sin(uTime*2.2+b.x*.35+b.y*.22)+.5*sin(uTime*5.1+b.x*1.3))*.1*uWind;p.x+=w*uv.y*uv.y*k;p.z+=w*.6*uv.y*uv.y*k;
        vec2 cd=b-uCar.xz;float cl2=length(cd);float pr=1.-smoothstep(.9,2.4,cl2);p.y*=1.-pr*.75;p.xz+=cd/max(cl2,.1)*pr*.3*uv.y;
        transformed=vec3(b.x,hl.x-.02,b.y)+p;vG=vec3(uv.y,aO.w,cl);}`,
      fragPars:'varying vec3 vG;uniform vec3 uG0,uG1,uSunC;',map:'diffuseColor.rgb=mix(uG0,uG1,clamp(vG.y*.6+vG.z*.4,0.,1.))*mix(.35,1.15,vG.x);',
      normal:'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);',emissive:'{vec3 vd=normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz);totalEmissiveRadiance+=diffuseColor.rgb*uSunC*pow(max(dot(vd,uSunDir),0.),4.)*.14*vG.x;}'});
    const m=this.grassMesh=new THREE.Mesh(g,mat);m.frustumCulled=false;m.receiveShadow=true;this.group.add(m);this.disp.push(g,mat);
  }
  /* piedras sueltas y flores alrededor de la cámara, con el mismo truco de la hierba */
  scatter(){const st=this.st,q=this.q.grass;if(q<.25||st.bare)return;const S=60,H='attribute vec4 aO;uniform sampler2D tH;uniform vec3 uCtr;varying vec3 vI;vec2 Hs(vec2 p){vec2 u=(p+768.)/1.5;ivec2 i=ivec2(floor(u));vec2 f=fract(u);return mix(mix(texelFetch(tH,i,0).rg,texelFetch(tH,i+ivec2(1,0),0).rg,f.x),mix(texelFetch(tH,i+ivec2(0,1),0).rg,texelFetch(tH,i+ivec2(1,1),0).rg,f.x),f.y);}';this.gCtr2={value:V3()};
    const mk=(g0,n,seed,o)=>{const g=new THREE.InstancedBufferGeometry(),r=RNG(seed);g.index=g0.index;for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);const O=new Float32Array(n*4);for(let i=0;i<n;i++){O[i*4]=r()*S;O[i*4+1]=r()*S;O[i*4+2]=r()*6.28;O[i*4+3]=r()}g.setAttribute('aO',new THREE.InstancedBufferAttribute(O,4));g.instanceCount=n;const m=new THREE.Mesh(g,patch(new THREE.MeshStandardMaterial({roughness:.92,vertexColors:!!o.vc}),{key:o.key,uniforms:{tH:{value:this.hTex},uCtr:this.gCtr2,...o.u},vertPars:H,fragPars:'varying vec3 vI;'+(o.fp||'')+NOISE_GLSL,
      begin:`{vec2 b=aO.xy+floor((uCtr.xz-aO.xy)/${S}.+.5)*${S}.;vec2 hl=Hs(b);float d=distance(b,uCtr.xz),la=abs(hl.y);float k=(${o.k})*(1.-smoothstep(22.,29.,d))*step(.15,hl.x);float c=cos(aO.z),s=sin(aO.z);vec3 p=position*k;${o.p||''}p.xz=mat2(c,s,-s,c)*p.xz;transformed=vec3(b.x,hl.x+${o.y||'0.'},b.y)+p;vI=vec3(aO.w,fract(aO.z*7.3),position.y);objectNormal_();}`.replace('objectNormal_();','transformedNormal=normalMatrix*vec3(c*objectNormal.x-s*objectNormal.z,objectNormal.y,s*objectNormal.x+c*objectNormal.z);\n#ifndef FLAT_SHADED\nvNormal=normalize(transformedNormal);\n#endif\n'),map:o.map}));m.frustumCulled=false;m.receiveShadow=true;m.castShadow=!!o.sh;this.group.add(m);this.disp.push(g,m.material);(this.extra||(this.extra=[])).push(m)};
    let s0=new THREE.IcosahedronGeometry(1,1);s0.deleteAttribute('uv');s0.deleteAttribute('normal');s0=THREE.mergeVertices(s0);{const p=s0.attributes.position,r=RNG(3);for(let i=0;i<p.count;i++){const k=.72+r()*.5;p.setXYZ(i,p.getX(i)*k*1.2,p.getY(i)*k*.7,p.getZ(i)*k)}s0=s0.toNonIndexed();s0.computeVertexNormals()}
    const C=st.tex[2][1].map(c=>hex(c));mk(s0,Math.round(2600*q),12,{key:'peb'+st.id,u:{uP0:{value:C[0]},uP1:{value:C[2]}},fp:'uniform vec3 uP0,uP1;',k:'(.018+.085*pow(aO.w,6.))*mix(.75,1.5,smoothstep(2.2,5.,la))*(1.-smoothstep(9.,14.,la)*.6)*step(fract(aO.w*17.),mix(.35,1.,smoothstep(1.8,4.4,la)))',y:'.004',map:'diffuseColor.rgb=mix(uP0,uP1,vI.y)*(.6+.7*vI.x);'});
    if(!st.snow&&!st.canyon){const L=[],a=(g,c)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const n=g.attributes.position.count,A=new Float32Array(n*3);for(let i=0;i<n;i++)A.set(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(A,3));L.push(g)};{const g=new THREE.CylinderGeometry(.006,.008,.34,4);g.translate(0,.17,0);a(g,[.06,.14,.03])}for(let i=0;i<6;i++){const g=new THREE.CircleGeometry(.032,6);g.scale(1,1.5,1);g.translate(0,.045,0);g.rotateX(-1.1);g.rotateY(i*1.047);g.translate(0,.34,0);a(g,[1,1,1])}{const g=new THREE.SphereGeometry(.022,7,5);g.translate(0,.345,0);a(g,[.8,.5,.03])}
      mk(THREE.mergeGeometries(L),Math.round(1500*q),31,{key:'flor',vc:1,k:'(.8+aO.w*.7)*smoothstep(6.2,7.4,la)*step(.55,fract(sin(dot(floor(b*.11),vec2(12.9,78.2)))*43758.5))',p:'p.x+=sin(uTime*2.+b.x)*.05*position.y*uWind;',map:'if(vColor.r>.99)diffuseColor.rgb=vI.y<.4?vec3(.85,.85,.8):vI.y<.65?vec3(.75,.42,.02):vI.y<.85?vec3(.35,.12,.5):vec3(.62,.03,.03);'});this.extra[this.extra.length-1].material.side=THREE.DoubleSide}}
  rockMat(){return this._rm||(this._rm=patch(new THREE.MeshStandardMaterial({roughness:.95}),{key:'rock'+this.st.id,uniforms:{tA1:{value:this.S[1].a},tN1:{value:this.S[1].n}},
    vertPars:'varying vec3 vWP,vWN;',begin:'{vec4 q=vec4(position,1.);vec3 nn=normal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;nn=mat3(instanceMatrix)*nn;\n#endif\nvWP=(modelMatrix*q).xyz;vWN=normalize(mat3(modelMatrix)*nn);}',
    fragPars:'varying vec3 vWP,vWN;uniform sampler2D tA1,tN1;',
    map:`vec3 gN=normalize(vWN),w=pow(abs(gN),vec3(4.));w/=w.x+w.y+w.z;float s=.3;vec4 ka=texture2D(tA1,vWP.zy*s)*w.x+texture2D(tA1,vWP.xz*s)*w.y+texture2D(tA1,vWP.xy*s)*w.z;
     vec4 mx=texture2D(tN1,vWP.zy*s),my=texture2D(tN1,vWP.xz*s),mz=texture2D(tN1,vWP.xy*s),kn=mx*w.x+my*w.y+mz*w.z;
     vec3 wN=normalize(gN+(vec3(0.,mx.y-.5,mx.x-.5)*w.x+vec3(my.x-.5,0.,my.y-.5)*w.y+vec3(mz.x-.5,mz.y-.5,0.)*w.z)*2.2);diffuseColor.rgb=ka.rgb*1.35*(1.-uWet*.4);
     ${this.st.snow?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.9,.96),smoothstep(.35,.6,wN.y));':this.st.canyon?'':'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.12,.03),smoothstep(.55,.95,wN.y+kn.b*.3-.2)*.7);'}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.88,.95),smoothstep(.35,.6,wN.y)*uSnow);`,
    rough:'roughnessFactor=mix(kn.a,.35,uWet*.7);',normal:'normal=normalize((viewMatrix*vec4(wN,0.)).xyz);'}))}
  rocks(){if(this.st.bare)return;
    const n=this.noise,rnd=this.rng,mt=this.rockMat();
    const gs=[0,1,2].map(v=>{let g=new THREE.IcosahedronGeometry(1,3);g.deleteAttribute('uv');g.deleteAttribute('normal');g=THREE.mergeVertices(g);const p=g.attributes.position;
      for(let i=0;i<p.count;i++){const a=V3().fromBufferAttribute(p,i);let k=.78+.62*n.fbm(a.x*1.4+v*7+a.y,a.z*1.4+a.y*2.1,5);for(const c of[[.7,.5,.5],[-.6,.3,.7],[.1,-.4,-.9],[-.8,.4,-.3]]){const d=a.dot(V3(...c).normalize());if(d>.62)k*=.62/d*.35+.65}a.multiplyScalar(k);p.setXYZ(i,a.x*1.15,a.y*.8,a.z)}
      g.computeVertexNormals();this.disp.push(g);return g});
    const L=[[],[],[]],m=new THREE.Matrix4(),e=new THREE.Euler(),q=new THREE.Quaternion(),tot=Math.round(520*(this.st.canyon?1.5:1));
    for(let t=0,k=0;t<9000&&k<tot;t++){const nr=rnd()<.62;let x,z;if(nr){const i=rnd()*this.track.n|0,s=(rnd()<.5?-1:1)*(7.4+rnd()*20);x=this.track.x[i]+this.track.tz[i]*s;z=this.track.z[i]-this.track.tx[i]*s}else{x=(rnd()*2-1)*740;z=(rnd()*2-1)*740}
      const la=Math.abs(this.latAt(x,z));let s=.18+Math.pow(rnd(),3)*(la>13?2.6:1);if(la<7+s*1.4||this.qb&&!this.qb.libre(x,z))continue;const h=this.hAt(x,z);if(h<-1.5)continue;
      if(this.atHome(x,z,8))continue;L[rnd()*3|0].push(m.compose(V3(x,h+s*.12,z),q.setFromEuler(e.set(rnd()*.6,rnd()*6.28,rnd()*.6)),V3(s,s*(.8+rnd()*.5),s)).clone());k++;if(s>.42)this.collide(x,z,s*.92,h+s*.9,'roca').hh=s*.9}
    L.forEach((l,i)=>{const im=new THREE.InstancedMesh(gs[i],mt,l.length);l.forEach((a,j)=>im.setMatrixAt(j,a));im.castShadow=im.receiveShadow=true;im.frustumCulled=false;this.group.add(im)});
  }

  /* ---------- decoración de la etapa ---------- */
  props(){
    const T=this.track,g=this.group,rnd=this.rng,st=this.st;
    const std=(o,k)=>patch(new THREE.MeshStandardMaterial(o),{key:k||'std'+(o.map?'m':'')+(o.vertexColors?'c':'')});
    const at=(i,l)=>{i=T.w(i);const x=T.x[i]+T.tz[i]*l,z=T.z[i]-T.tx[i]*l;return{x,z,y:this.hAt(x,z),a:Math.atan2(T.tx[i],T.tz[i])}};
    // arco de salida/meta
    this.startIdx=14;
    const ban=canvasTex(1024,128,(c,w,h)=>{c.fillStyle='#ffd21f';c.fillRect(0,0,w,h);c.fillStyle='#14161a';for(let i=0;i<8;i++)for(let j=0;j<4;j++)if((i+j)%2){c.fillRect(i*16,j*32,16,32);c.fillRect(w-128+i*16,j*32,16,32)}c.font='italic 900 92px "Saira Condensed","Arial Narrow",Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('RALLY 4X4',w/2,h/2+6)});
    const s=at(this.startIdx,0),arch=new THREE.Group();
    const fab=std({color:hex('#d9261c'),roughness:.55}),leg=new THREE.CapsuleGeometry(.62,5.4,6,18);
    for(const sd of[-1,1]){const l=new THREE.Mesh(leg,fab);l.position.set(sd*7.4,2.7,0);arch.add(l);if(st.lone)continue;const p=at(this.startIdx,sd*7.4);this.collide(p.x,p.z,.7,p.y+6,'arco')}
    const topG=new THREE.CapsuleGeometry(.62,14.8,6,18);topG.rotateZ(Math.PI/2);const tp=new THREE.Mesh(topG,fab);tp.position.y=5.9;arch.add(tp);
    const bm=std({map:ban,roughness:.7});const bg=new THREE.BoxGeometry(12.2,1.5,.16),bn=new THREE.Mesh(bg,bm);bn.position.set(0,6.1,.66);arch.add(bn);const b2=new THREE.Mesh(bg,bm);b2.position.set(0,6.1,-.66);b2.rotation.y=Math.PI;arch.add(b2);
    arch.position.set(s.x,T.h[this.startIdx],s.z);arch.rotation.y=s.a;arch.traverse(o=>{o.castShadow=o.receiveShadow=true});if(!st.lone)g.add(arch);
    // subidas y bajadas: la meta está en otro lugar
    if(st.meta){const mi=T.w(this.startIdx+Math.round(T.n*st.meta)),p=at(mi,0),a2=arch.clone(),mm=std({roughness:.7,map:canvasTex(1024,128,(c,w,h)=>{c.fillStyle='#f4f4f0';c.fillRect(0,0,w,h);c.fillStyle='#14161a';for(let i=0;i<64;i++)for(let j=0;j<8;j++)if((i+j)%2&&(i<20||i>43))c.fillRect(i*16,j*16,16,16);c.font='italic 900 104px "Saira Condensed","Arial Narrow",Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('META',w/2,h/2+6)})});
      a2.traverse(o=>{if(o.material==bm)o.material=mm});a2.position.set(p.x,T.h[mi],p.z);a2.rotation.y=p.a;g.add(a2);for(const sd of[-1,1]){const q=at(mi,sd*7.4);this.collide(q.x,q.z,.7,q.y+6,'arco')}}
    // línea a cuadros
    const ck=canvasTex(256,32,(c,w,h)=>{for(let i=0;i<16;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#f4f4f0':'#15171a';c.fillRect(i*16,j*16,16,16)}});
    const lg=new THREE.PlaneGeometry(9.6,1.2,12,2);lg.rotateX(-Math.PI/2);lg.rotateY(s.a);const lp=lg.attributes.position;for(let i=0;i<lp.count;i++)lp.setY(i,this.hAt(lp.getX(i)+s.x,lp.getZ(i)+s.z)-s.y+.03);lg.computeVertexNormals();
    const lm=new THREE.Mesh(lg,std({map:ck,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2}));lm.position.set(s.x,s.y,s.z);lm.receiveShadow=true;if(!st.lone)g.add(lm);
    // curvas: flechas, pacas, público
    const inst={bale:[],sign:[],man:[],post:[],flag:[]},M=(p,ry,sc=1,dy=0,rx=0)=>new THREE.Matrix4().compose(V3(p.x,p.y+dy,p.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,0)),V3(sc,sc,sc));
    const crowd=(i0,i1,sd)=>{if(st.lone||st.nopub)return;for(let i=i0;i<i1;i+=1.1){const row=rnd()*3|0,p=at(Math.round(i),sd*(13.2+row*1.1+rnd()*.5));if(p.y>.3&&rnd()<.72&&Math.abs(this.latAt(p.x,p.z))>11.5)inst.man.push(M(p,p.a-sd*Math.PI/2+(rnd()-.5)*.7,.92+rnd()*.16))}
      for(let i=i0-1;i<=i1+1;i+=2.4){const p=at(Math.round(i),sd*11.6);if(p.y>.2)inst.post.push(M(p,p.a))}
      for(let i=i0;i<i1;i+=7){const p=at(Math.round(i),sd*12.4);if(p.y>.2)inst.flag.push(M(p,rnd()*6))}};
    crowd(-14,42,1);crowd(-14,42,-1);
    this.corners=[];
    for(let i=0;i<T.n;i++){if(Math.abs(T.k[i])<.0085)continue;let j=i,mx=0,ap=i;const sg=Math.sign(T.k[i]);while(j<T.n&&T.k[j]*sg>.006){if(Math.abs(T.k[j])>mx){mx=Math.abs(T.k[j]);ap=j}j++}if(j-i>10)this.corners.push({i,j,ap,k:mx,sg,len:j-i});i=j}
    let cr=0;
    for(const c of this.corners){if(c.k<.02||st.lone)continue;const sd=-c.sg; // exterior (lat + = izquierda)
      for(let d=-10;d<=10;d+=5){const p=at(c.ap+d,sd*8.6);if(p.y>0){inst.sign.push(M(p,p.a+Math.PI+(c.sg>0?0:0),1));inst.sign[inst.sign.length-1].flip=c.sg;inst.sign[inst.sign.length-1].c=this.tumbable(this.collide(p.x,p.z,.18,p.y+1.2,'señal'),{y:p.y,H:1.7})}}
      if(c.k>.027){for(let d=-13;d<=13;d+=1.75){const p=at(Math.round(c.ap+d),sd*7.5);if(p.y>0){inst.bale.push(M(p,p.a+(rnd()-.5)*.16,1,.02));inst.bale[inst.bale.length-1].c=this.tumbable(this.collide(p.x,p.z,.75,p.y+.9,'paca'),{y:p.y,H:.62})}}
        if(cr<9){crowd(c.ap-14,c.ap+14,sd);cr++}}}
    for(const j of this.jumps){const e=j.J[3]+j.J[4]|0;crowd(j.i+2,j.i+Math.min(e,40),rnd()<.5?1:-1);for(const s of[-1,1])for(const d of[-6,0])inst.flag.push(M(at(j.i+d,s*6.4),rnd()*6))}
    for(const r of this.ramps)for(const s of[-1,1]){const x=r.x+r.dz*s*7,z=r.z-r.dx*s*7;inst.flag.push(M({x,z,y:this.hAt(x,z)},rnd()*6))}
    for(const a of T.alts)for(const s of[-1,1])for(const d of[18,24,30]){const i=a.at+d,x=T.x[i]+T.tz[i]*s*6.6,z=T.z[i]-T.tx[i]*s*6.6;if(Math.abs(this.latAt(x,z))>5.8)inst.flag.push(M({x,z,y:this.hAt(x,z)},rnd()*6))}
    const add=(geo,mt,l,cols)=>{if(!l.length)return;const im=new THREE.InstancedMesh(geo,mt,l.length),c=C3();l.forEach((m,i)=>{im.setMatrixAt(i,m);if(cols)im.setColorAt(i,c.set(cols[rnd()*cols.length|0]))});l.forEach((m,i)=>m.c?.t.im.push([im,i]));im.castShadow=im.receiveShadow=true;im.frustumCulled=false;g.add(im);this.disp.push(geo);return im};
    // paca de paja
    const straw=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#a8873f';c.fillRect(0,0,w,h);const r=RNG(2);for(let i=0;i<2600;i++){c.strokeStyle=`hsl(${42+r()*10} ${38+r()*22}% ${35+r()*38}%)`;c.lineWidth=1+r();const x=r()*w,y=r()*h,a=(r()-.5)*.9;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*26,y+Math.sin(a)*26);c.stroke()}c.strokeStyle='#c8431f';c.lineWidth=4;for(const x of[70,186]){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}});
    const bl=new THREE.BoxGeometry(.62,.62,1.6,3,3,6);{const p=bl.attributes.position,n=this.noise;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+n(x*4+z*3,y*4)*.05;p.setXYZ(i,x*k,(y+.31)*k,z*k)}bl.computeVertexNormals()}
    add(bl,std({map:straw,roughness:1}),inst.bale);
    // señales con chevrón
    const chev=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#ffd21f';c.fillRect(0,0,w,h);c.fillStyle='#14161a';for(const x of[18,122]){c.beginPath();c.moveTo(x+60,24);c.lineTo(x+110,24);c.lineTo(x+50,128);c.lineTo(x+110,232);c.lineTo(x+60,232);c.lineTo(x,128);c.fill()}});
    // coordenadas: cara hacia -z local tras girar 180°, +x local = derecha del piloto invertida
    const board=(flip)=>{const f=new THREE.PlaneGeometry(1,1);f.translate(0,1.15,.05);if(flip>0){}else{const u=f.attributes.uv;for(let i=0;i<4;i++)u.setX(i,1-u.getX(i))}return f};
    for(const f of[1,-1])add(board(f),std({map:chev,roughness:.6,side:THREE.DoubleSide}),inst.sign.filter(m=>m.flip==f));
    const pg=new THREE.CylinderGeometry(.035,.035,1.7,6);pg.translate(0,.8,0);add(pg,std({color:hex('#d8d8d2'),roughness:.6}),inst.sign);
    // postes con cinta
    const tape=canvasTex(128,16,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#d9261c':'#f4f4f0';c.fillRect(i*16,0,16,16)}});
    const po=new THREE.CylinderGeometry(.03,.03,1.1,5);po.translate(0,.55,0);add(po,std({color:hex('#e8e6df'),roughness:.7}),inst.post);
    {const P=[],V=[],I=[];for(let i=0;i<inst.post.length-1;i++){const a=V3().setFromMatrixPosition(inst.post[i]),b=V3().setFromMatrixPosition(inst.post[i+1]);if(a.distanceTo(b)>4.5)continue;const o=P.length/3;for(const[p,u]of[[a,0],[b,2]])P.push(p.x,p.y+.95,p.z,p.x,p.y+.84,p.z),V.push(u,1,u,0);I.push(o,o+1,o+2,o+2,o+1,o+3)}
      if(P.length){tape.wrapS=THREE.RepeatWrapping;const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(V,2));q.setIndex(I);q.computeVertexNormals();g.add(new THREE.Mesh(q,std({map:tape,side:THREE.DoubleSide,roughness:.6})))}}
    // público (articulado de forma simple; anima saltando al pasar el coche)
    const man=personGeo(this.q.grass>.5?1:0);
    const mm=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),{key:'man',uniforms:{uCar:U.uCar},vertPars:'attribute float aK;uniform vec3 uCar;',begin:PERSON_GLSL+'{vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);float k=.12+.88*(1.-smoothstep(18.,46.,distance(ip.xyz,uCar)));float ph=ip.x*3.1+ip.z*5.7;transformed.y+=abs(sin(uTime*7.+ph))*.24*k;if(position.y>1.3&&abs(position.x)>.2)transformed.z+=sin(uTime*9.+ph)*.16*k;}'});
    if(st.jup){const hg=new THREE.SphereGeometry(.21,16,12);hg.translate(0,1.62,0);add(hg,patch(new THREE.MeshStandardMaterial({color:0xf2e6d0,metalness:.9,roughness:.12}),{key:'casco',uniforms:{uCar:U.uCar},vertPars:'uniform vec3 uCar;',begin:'{vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);float k=.12+.88*(1.-smoothstep(18.,46.,distance(ip.xyz,uCar)));transformed.y+=abs(sin(uTime*7.+ip.x*3.1+ip.z*5.7))*.24*k;}'}),inst.man)}
    add(man,mm,inst.man,['#d9261c','#f4f4f0','#1d5fb8','#ffd21f','#23262b','#2f8f5b','#e8762c','#8fb4d8']);
    // banderines
    const fg=new THREE.PlaneGeometry(.85,2.4,6,10);fg.translate(.45,2.6,0);const fp=new THREE.CylinderGeometry(.03,.03,4,5);fp.translate(0,1.9,0);
    add(fg,patch(new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.7}),{key:'flag',begin:'{vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);transformed.z+=sin(uTime*6.+position.x*5.+position.y*1.5+ip.x)*.12*position.x;}'}),inst.flag,['#d9261c','#ffd21f','#1d5fb8','#f4f4f0']);
    add(fp,std({color:hex('#c9c9c4'),roughness:.5}),inst.flag);
    if(st.casas)this.casas(at);else this.cabins(at);
  }
  cabins(at){
    const st=this.st,rnd=this.rng,T=this.track,wood=canvasTex(256,256,(c,w,h)=>{const r=RNG(6),b=st.canyon?[190,140,98]:[112,78,52];for(let j=0;j<8;j++){const k=.75+r()*.4;c.fillStyle=`rgb(${b[0]*k|0},${b[1]*k|0},${b[2]*k|0})`;c.fillRect(0,j*32,w,32);for(let i=0;i<60;i++){c.fillStyle=`rgba(20,10,0,${r()*.16})`;c.fillRect(r()*w,j*32+r()*30,20+r()*70,1.4)}c.fillStyle='rgba(0,0,0,.5)';c.fillRect(0,j*32+29,w,3)}});
    wood.wrapS=wood.wrapT=THREE.RepeatWrapping;
    const wm=patch(new THREE.MeshStandardMaterial({map:wood,roughness:.9}),{key:'stdm'}),rm=patch(new THREE.MeshStandardMaterial({color:hex(st.snow?'#e8eef4':st.canyon?'#9a5a3a':'#4a4038'),roughness:.8}),{key:'std'}),
      win=patch(new THREE.MeshStandardMaterial({color:0x111111,emissive:hex('#ffb35a'),emissiveIntensity:1.6,roughness:.2}),{key:'std'});
    let made=0;for(let t=0;t<900&&made<6;t++){const i=70+rnd()*(T.n-90)|0,sd=rnd()<.5?-1:1,p=at(i,sd*18.5);if(p.y<1.5||Math.abs(this.latAt(p.x,p.z))<17||1-this.normalAt(p.x,p.z,V3()).y>.035)continue;
      const g=new THREE.Group(),bx=(w,h,d,x,y,z,m,rz=0)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.rotation.z=rz;q.castShadow=q.receiveShadow=true;g.add(q)};
      bx(5.4,4.4,6.6,0,.9,0,wm);bx(3.9,.22,7.6,-1.62,4.12,0,rm,.72);bx(3.9,.22,7.6,1.62,4.12,0,rm,-.72);
      {const s=new THREE.Shape([new THREE.Vector2(-2.7,0),new THREE.Vector2(2.7,0),new THREE.Vector2(0,2.35)]),q=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:6.5,bevelEnabled:false}),wm);const u=q.geometry.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*.25,u.getY(k)*.25);q.position.set(0,3.08,-3.25);q.castShadow=true;g.add(q)}
      bx(.8,1.8,.8,1.5,4.9,1.6,this.rockMat());for(const z of[-1.7,1.7])for(const x of[-2.72,2.72])bx(.06,.9,1.1,x,1.9,z,win);bx(1.1,2.1,.08,0,1.4,3.3,rm);
      g.position.set(p.x,p.y,p.z);g.rotation.y=p.a+(rnd()-.5)*.4;this.group.add(g);for(const a of[-1.8,1.8])this.collide(p.x+Math.sin(g.rotation.y)*a,p.z+Math.cos(g.rotation.y)*a,3.1,p.y+5,'cabaña');made++}
  }
  /* notas del copiloto a partir de la curvatura real */
  notes(){
    const T=this.track,N=this.pace=[];
    for(const c of this.corners){const R=1/c.k,g=R<19?1:R<30?2:R<44?3:R<64?4:R<95?5:6;N.push({i:c.i,type:'c',g,sg:c.sg,long:c.len*c.k>1.9||c.len>75})}
    for(const j of this.jumps)N.push({i:T.w(j.i-j.J[1]),type:'salto',J:j.J,v:j.v});for(const a of T.alts)N.push({i:T.w(a.ia-6),type:'ruta',sg:a.sg});for(const f of this.fords)N.push({i:T.w(f-14),type:this.st.ice?'hielo':'vado'});for(const z of this.zon||[])N.push({i:z.i,type:'roto',k:z.k});
    N.sort((a,b)=>a.i-b.i);N.forEach(n=>n.d=T.w(n.i-this.startIdx));N.sort((a,b)=>a.d-b.d);if(this.st.meta)this.pace=N.filter(n=>n.d<T.n*this.st.meta);
    this.gold=0;
  }
  update(cam,ctr,near){
    const cx=cam.position.x,cz=cam.position.z,q=this.q.lod;
    for(const m of this.chunks){const u=m.userData,d=Math.max(Math.abs(u.cx-cx),Math.abs(u.cz-cz))-48,l=d<90*q?0:d<230*q?1:d<470*q?2:3;m.geometry=u.gs[l];m.castShadow=d<130}
    for(const c of this.cells){const d=Math.max(Math.abs(c.x-cx),Math.abs(c.z-cz))-64,hi=d<62*q;for(const h of c.hi)h.visible=hi;for(const h of c.lo)h.visible=!hi&&!(c.small&&d>260)}
    if(this.gCtr){const f=V3();cam.getWorldDirection(f);this.gCtr.value.set(cx+f.x*24,0,cz+f.z*24);this.gCtr2?.value.set(cx+f.x*17,0,cz+f.z*17)}
  }
  waterNear(cam){if(this.st.lava)return 0;let b=1e9;const N=this.N;if(!this._wl){this._wl=[];for(let j=8;j<N;j+=16)for(let i=8;i<N;i+=16)if(this.H[j*N+i]<-.2)this._wl.push([i*1.5-768,j*1.5-768])}
    const f=V3();cam.getWorldDirection(f);for(const w of this._wl){const dx=w[0]-cam.position.x,dz=w[1]-cam.position.z,d=Math.hypot(dx,dz);if(d<b&&(d<45||(dx*f.x+dz*f.z)>d*.35))b=d}return b}
  dispose(){for(const d of this.disp)d.dispose();this.S.forEach(s=>s.dispose());this.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.isInstancedMesh&&o.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{m.map?.dispose();m.dispose()})}});this.group.removeFromParent()}
}
const tick=()=>new Promise(r=>setTimeout(r,16));
