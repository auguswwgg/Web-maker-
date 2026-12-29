'use strict';
/* Subidas y bajadas: la carrera empieza en un extremo del cerro y termina en el otro.
   perfil: [parte de la vuelta, altura en metros]; meta: parte de la vuelta donde está la meta (lo demás es camino de regreso).
   El relieve se arma alrededor del camino: campoCerro reparte las alturas de la pista por todo el mapa. */
{const F=STAGES[0],D=STAGES[1],N=STAGES[2],flip=(p,sx,sz)=>p.map(([x,z])=>[x*sx,z*sz]);
const cerro=(x,z,n,e)=>n.fbm(x*.011,z*.011,3)*7+n.fbm(x*.03,z*.03,2)*2+e*n.ridge(x*.0045,z*.0045,4)*70;
const zig=[[430,560],[270,560],[90,535],[-90,565],[-270,545],[-420,480],[-440,360],[-320,300],[-140,330],[40,350],[220,310],[320,210],[250,110],[80,110],[-100,130],[-280,100],[-400,10],[-350,-110],[-190,-140],[-10,-100],[170,-120],[290,-210],[240,-320],[80,-340],[-90,-310],[-250,-350],[-300,-470],[-170,-550],[20,-545],[210,-540],[390,-530],[540,-450],[590,-300],[600,-120],[600,60],[600,240],[590,410],[540,520]];
const ola=[[-440,-560],[-250,-565],[-60,-540],[130,-560],[320,-530],[440,-430],[410,-300],[270,-240],[90,-265],[-90,-300],[-260,-260],[-350,-140],[-270,-20],[-100,-10],[80,-50],[250,-20],[350,90],[280,210],[110,230],[-70,195],[-240,230],[-330,340],[-270,460],[-110,500],[80,470],[270,500],[430,540],[570,470],[610,320],[620,140],[620,-60],[620,-260],[600,-450],[530,-590],[380,-650],[180,-665],[-40,-665],[-260,-665],[-450,-660],[-540,-610]];
const U=[[0,8],[.03,8],[.11,46],[.15,50],[.21,58],[.29,112],[.335,118],[.38,124],[.46,184],[.5,190],[.55,198],[.62,254],[.67,262],[.71,272],[.76,302],[.8,303],[.84,290],[.96,14],[1,8]];
STAGES.push(
 {...F,id:'cumbre',name:'Cumbre Brava',desc:'Pura subida: sales del bosque y terminas en la nieve, 300 metros más arriba',seed:1207,scale:1,amp:1,mu:1,nf:0,alts:[],jl:['S','S'],density:.8,meta:.775,nev:[170,240],pts:zig,perfil:U,nat:cerro},
 {...D,id:'caida',name:'Caída Libre',desc:'Pura bajada por el cañón: 330 metros hacia abajo, con saltos y sin descanso',seed:2214,scale:1,amp:1,mu:.97,nf:0,alts:[],jl:['M','S','S'],density:.3,meta:.66,pts:ola,
  perfil:[[0,342],[.02,342],[.05,334],[.12,280],[.16,274],[.2,266],[.28,196],[.32,190],[.36,182],[.44,114],[.48,108],[.52,100],[.59,40],[.63,18],[.67,14],[.7,12],[.93,328],[.97,342],[1,342]],nat:cerro},
 {...N,id:'nevado',name:'Descenso Blanco',desc:'250 metros de bajada nevada y curvas largas: si frenas tarde, sigues de largo',seed:3318,scale:1,amp:1,nf:0,ice:0,alts:[],jl:['S','S'],density:.7,meta:.66,pts:flip(ola,-1,1),
  perfil:[[0,268],[.02,268],[.05,262],[.12,222],[.16,216],[.2,210],[.28,156],[.32,150],[.36,144],[.44,90],[.48,86],[.52,80],[.59,34],[.63,18],[.67,14],[.7,12],[.93,256],[.97,268],[1,268]],nat:cerro},
 {...F,id:'mojada',name:'Cuesta Mojada',desc:'Subida en la selva donde siempre llueve: lodo, charcos y agua corriendo',seed:4420,scale:1,amp:1,mu:1,nf:0,alts:[],jl:['S'],density:1.25,llueve:1,meta:.775,pts:flip(zig,-1,1),dust:'#8a6c50',trees:['leaf','leaf'],grass:['#35551c','#7fa040'],mud:'#4a3322',
  tex:[[0,['#2c4416','#557a2a','#6d7a38']],[1,['#3a3a34','#6e7064','#4c5a3a']],[2,['#4a3422','#7c5c40','#665040']],[3,['#2a2014','#4c3a24','#5e4a2c']]],
  perfil:U.map(([u,h])=>[u,8+(h-8)*.78]),nat:cerro,mo:M=>M.rain||M.nieva?M:{...MOODS.tormenta,name:M.name,...(M.night?{...MOODS.noche,name:M.name}:{}),rain:1,wet:1,...(M.night?{}:{exp:1.8,sunI:2.4,env:1.7})}});
CLASICAS.push('cumbre','caida','nevado','mojada')}

const perfilH=(P,u)=>{let i=1;while(i<P.length-1&&P[i][0]<u)i++;const[a,ha]=P[i-1],[b,hb]=P[i];return lerp(ha,hb,clamp((u-a)/(b-a),0,1))};
/* malla gruesa con la altura del camino más cercano, suavizada: así el cerro siempre acompaña a la pista */
function campoCerro(W){const T=W.track,G=97,s=W.half*2/(G-1),A=new Float32Array(G*G);
  for(let j=0;j<G;j++)for(let i=0;i<G;i++){const x=i*s-W.half,z=j*s-W.half;let a=0,b=0;for(let k=0;k<T.n;k+=9){const d=(T.x[k]-x)**2+(T.z[k]-z)**2+220,w=1/(d*d);a+=w*T.h[k];b+=w}A[j*G+i]=a/b}
  return(x,z)=>{const u=clamp((x+W.half)/s,0,G-1.001),v=clamp((z+W.half)/s,0,G-1.001),i=u|0,j=v|0,f=u-i,g=v-j,k=j*G+i;return lerp(lerp(A[k],A[k+1],f),lerp(A[k+G],A[k+G+1],f),g)}}
/* valle y montañas lejanas alrededor del mapa, para que desde lo alto haya algo que ver abajo */
function valleLejos(W){const st=W.st,n=W.noise,A=200,R=[0,30,90,190,340,560,860,1250,1750,2400,3200,4200],P=[],C=[],I=[],c=C3(),hf=W.half-2,g0=hex(st.tex[0][1][1]),g1=hex(st.tex[1][1][1]),b=C3(.8,.86,.94);
  for(const c of[g0,g1])c.multiplyScalar(.8);
  for(let i=0;i<=A;i++){const a=i/A*Math.PI*2,cx=Math.cos(a),cz=Math.sin(a),q=hf/Math.max(Math.abs(cx),Math.abs(cz)),x0=cx*q,z0=cz*q,h0=W.hAt(x0,z0)-.4;
    for(const r of R){const x=x0+cx*r,z=z0+cz*r,far=14+n.ridge(x*.0011+4,z*.0011,5)*smooth(300,1700,r)*330+n.fbm(x*.004,z*.004,3)*26,y=lerp(h0,far,smooth(0,820,r));P.push(x,y,z);
      const s=st.snow?1:st.nev?smooth(st.nev[0],st.nev[1],y+n(x*.01,z*.01)*30):st.canyon?0:smooth(210,290,y+n(x*.01,z*.01)*30);c.copy(g0).lerp(g1,smooth(40,170,y+n(x*.008,z*.008)*40)).lerp(b,s);C.push(c.r,c.g,c.b)}}
  const m=R.length;for(let i=0;i<A;i++)for(let j=0;j<m-1;j++){const k=i*m+j;I.push(k,k+m,k+1,k+1,k+m,k+m+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  const mat=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}),{key:'valle',color:'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.86,.94),uSnow*.9);'}),o=new THREE.Mesh(g,mat);o.frustumCulled=false;W.group.add(o)}
for(const s of STAGES)if(s.perfil)s.deco=valleLejos;
