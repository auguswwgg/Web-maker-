'use strict';
/* Coches: carrocería lofteada por secciones; los detalles (vidrio, faros, líneas, vinilo, barro) se resuelven en el shader.
   Ejes locales: +z adelante, +y arriba, +x izquierda. Secciones: [z, bajo, cintura, techo, medioAncho, medioAnchoTecho] */
const CARS=[
 {id:'colibri',name:'Colibrí R2',desc:'Ligero y ágil. Perdona los errores.',drive:'4x4',mass:1130,power:205,grip:1.03,steer:1.08,split:.5,stat:[6,8,9],
  axF:1.27,axR:-1.22,tw:.76,r:.325,arch:.415,
  sec:[[-1.96,.4,.84,.88,.78,.58],[-1.91,.31,.92,.98,.85,.62],[-1.74,.27,.95,1.2,.87,.6],[-1.45,.24,.96,1.41,.895,.58],[-.9,.22,.95,1.475,.9,.6],[-.2,.21,.94,1.465,.9,.6],[.22,.21,.93,1.4,.9,.585],[.5,.21,.92,1.22,.9,.62],[.84,.21,.9,.97,.89,.7],[1.2,.22,.86,.9,.885,.7],[1.6,.24,.79,.83,.865,.66],[1.88,.26,.7,.74,.83,.6],[1.97,.32,.62,.66,.76,.52]],
  ws:[.24,.86],rw:[-1.86,-1.42],sg:[-1.52,.52],bp:-.42,hl:[.42,.7,.58,.7],tl:[.52,.78,.72,.9],wing:{y:1.5,z:-1.6,w:.66,h:.1,c:.3},scoop:1,pods:1},
 {id:'lince',name:'Lince Turbo',desc:'Sedán equilibrado con tracción integral.',drive:'4x4',mass:1230,power:235,grip:1.06,steer:1,split:.46,stat:[7,9,7],
  axF:1.32,axR:-1.24,tw:.77,r:.33,arch:.42,
  sec:[[-2.2,.38,.88,.92,.79,.6],[-2.14,.3,.95,.99,.85,.67],[-1.8,.27,.97,1.01,.87,.68],[-1.5,.24,.96,1.06,.895,.64],[-1.05,.22,.95,1.34,.9,.58],[-.62,.21,.94,1.43,.9,.585],[-.1,.21,.93,1.43,.9,.585],[.22,.21,.92,1.35,.9,.58],[.55,.21,.91,1.15,.9,.62],[.88,.21,.89,.95,.89,.7],[1.3,.22,.85,.89,.885,.7],[1.7,.24,.78,.82,.86,.66],[2,.26,.69,.73,.83,.6],[2.1,.32,.61,.65,.75,.52]],
  ws:[.24,.9],rw:[-1.46,-.98],sg:[-1.24,.56],bp:-.34,hl:[.42,.7,.58,.69],tl:[.46,.76,.77,.87],wing:{y:1.36,z:-2.02,w:.74,h:.36,c:.32},scoop:1,hood:1,pods:1},
 {id:'cobra',name:'Alacrán B',desc:'Bestia de los 80. Trasera, bruta y muy rápida.',drive:'Trasera',mass:1040,power:275,grip:1,steer:1.04,split:.06,stat:[10,5,8],
  axF:1.16,axR:-1.16,tw:.82,r:.335,arch:.43,
  sec:[[-1.96,.36,.86,.9,.86,.64],[-1.9,.28,.92,.97,.93,.68],[-1.6,.25,.95,1.03,.96,.66],[-1.2,.22,.95,1.17,.97,.6],[-.75,.2,.92,1.31,.95,.56],[-.25,.19,.89,1.33,.91,.565],[.1,.19,.87,1.26,.9,.56],[.45,.19,.84,1.05,.9,.6],[.78,.19,.81,.88,.9,.68],[1.15,.2,.77,.81,.91,.7],[1.5,.22,.69,.73,.88,.66],[1.82,.25,.58,.62,.84,.6],[1.94,.3,.5,.54,.77,.53]],
  ws:[.12,.8],rw:[-1.5,-.72],sg:[-.86,.5],bp:-2,hl:[.44,.74,.5,.6],tl:[.5,.86,.7,.84],wing:{y:1.36,z:-1.78,w:.86,h:.34,c:.4},scoop:1,hood:0,pods:1},
 {id:'mula',name:'Mula 4x4',desc:'Alta, pesada e imparable fuera del camino.',drive:'4x4',mass:1580,power:255,grip:1.02,steer:.94,split:.5,stat:[6,10,5],off:1.28,
  axF:1.42,axR:-1.4,tw:.82,r:.41,arch:.52,lift:.14,
  sec:[[-2.2,.48,1.08,1.12,.92,.84],[-2.15,.4,1.12,1.16,.955,.86],[-1.9,.36,1.13,1.17,.965,.87],[-1.5,.33,1.12,1.17,.965,.86],[-1.1,.32,1.11,1.2,.965,.8],[-.86,.31,1.1,1.66,.965,.66],[-.3,.3,1.09,1.74,.965,.67],[.15,.3,1.08,1.7,.965,.66],[.42,.3,1.07,1.5,.965,.68],[.78,.3,1.06,1.16,.96,.76],[1.3,.32,1.03,1.09,.95,.78],[1.8,.36,.98,1.03,.93,.76],[2.06,.4,.94,.98,.91,.76],[2.15,.46,.86,.9,.86,.7]],
  ws:[.16,.8],rw:[-1.14,-.8],sg:[-.94,.46],bp:-.3,hl:[.54,.82,.72,.86],tl:[.74,.9,.76,1.02],wing:null,scoop:0,hood:1,pods:2,rack:1}
];
const PAINTS=[['Rojo cereza','#b3120e'],['Amarillo placa','#f2b705'],['Azul rally','#0b3f9e'],['Blanco hueso','#e9e7e0'],['Verde nopal','#1f6a3c'],['Naranja barro','#d9500f'],['Negro obsidiana','#101216'],['Turquesa','#0c8f95'],['Rosa mexicano','#d4126e'],['Plata','#9aa1a8'],['Violeta','#4a2391'],['Bronce','#7a4b22']];
const LIVERIES=['Liso','Franjas','Diagonal','Retro','Camuflaje','Rayo'];
const FINISH=[['Brillante',{m:.0,r:.32,c:1}],['Metálico',{m:.75,r:.34,c:1}],['Mate',{m:.1,r:.62,c:.0}],['Perlado',{m:.35,r:.3,c:1,p:1}]];

function numberTex(n){return canvasTex(256,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#f6f4ee';c.beginPath();c.arc(128,128,122,0,7);c.fill();c.lineWidth=7;c.strokeStyle='#14161a';c.beginPath();c.arc(128,128,110,0,7);c.stroke();c.fillStyle='#14161a';c.font='italic 900 142px "Saira Condensed","Arial Narrow",Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(n,122,138)})}

function bodyGeo(S){
  const st=[],s=S.sec,n=s.length,K=84;
  const f=(z,k)=>{let i=0;while(i<n-2&&z>s[i+1][0])i++;const a=s[i],b=s[i+1],t=clamp((z-a[0])/(b[0]-a[0]),0,1),p=s[Math.max(i-1,0)],q=s[Math.min(i+2,n-1)];
    const m0=(b[k]-p[k])/(b[0]-p[0]||1)*(b[0]-a[0]),m1=(q[k]-a[k])/(q[0]-a[0]||1)*(b[0]-a[0]),t2=t*t,t3=t2*t,h=(2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[k]+(t3-t2)*m1;return lerp(lerp(a[k],b[k],t),h,.75)};
  const z0=s[0][0],z1=s[n-1][0];
  const ring=(z,sc)=>{const b=f(z,1),y=f(z,2),t=f(z,3),W=f(z,4),R=f(z,5),cab=smooth(.06,.3,t-y);
    let P=[[0,b],[W*.8,b],[W*.965,b+.05],[W,b+(y-b)*.45],[W*.99,y-.09],[W*.965,y],[lerp(R,W*.9,(1-cab)*.6)+.0,lerp(y+(t-y)*.55,y+(t-y)*.5,cab)],[R,t-.055*cab-.012],[R*.86,t],[0,t+.035]];
    // punto intermedio de la cabina, inclinado
    P[6][0]=lerp(P[6][0],lerp(W*.955,R,.5),cab);
    for(let c=0;c<2;c++){const Q=[P[0]];for(let i=0;i<P.length-1;i++){const a=P[i],d=P[i+1];Q.push([a[0]*.78+d[0]*.22,a[1]*.78+d[1]*.22],[a[0]*.22+d[0]*.78,a[1]*.22+d[1]*.78])}Q.push(P[P.length-1]);P=Q}
    if(sc!==1){const cy=(b+t)/2;P=P.map(p=>[p[0]*sc,cy+(p[1]-cy)*sc])}
    return{P,z,y,t,b}};
  st.push(ring(z0,.0),ring(z0,.55),ring(z0,.93));for(let i=0;i<=K;i++)st.push(ring(lerp(z0,z1,i/K),1));st.push(ring(z1,.93),ring(z1,.55),ring(z1,0));
  st[0].z-=.05;st[1].z-=.045;st[2].z-=.028;const e=st.length;st[e-1].z+=.06;st[e-2].z+=.052;st[e-3].z+=.03;
  const m=st[0].P.length,W=2*m-1,P=[],A=[],I=[];
  for(const r of st)for(let j=0;j<W;j++){const l=j<m,p=r.P[l?j:2*(m-1)-j];P.push(l?p[0]:-p[0],p[1],r.z);A.push(r.y,r.t,r.b)}
  for(let i=0;i<st.length-1;i++)for(let j=0;j<W-1;j++){const a=i*W+j,b=a+1,c=a+W,d=c+1;I.push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aB',new THREE.Float32BufferAttribute(A,3));g.setIndex(I);g.computeVertexNormals();
  // suelda normales en la línea central inferior
  const N=g.attributes.normal;for(let i=0;i<st.length;i++){const a=i*W,b=a+W-1;N.setXYZ(a,0,-1,0);N.setXYZ(b,0,-1,0)}
  g.userData={f};return g;
}

class CarModel{
  constructor(spec,look,ghost){
    this.spec=spec;this.group=new THREE.Group();this.group.userData.dyn=1;this.body=new THREE.Group();this.group.add(this.body);this.wheels=[];this.ghost=ghost;
    const S=spec,mask=ghost?'':'gl_FragColor.a=0.;';
    this.u={uC1:{value:C3()},uC2:{value:C3()},uLiv:{value:0},uDirt:{value:0},uDirtC:{value:C3(.3,.2,.12)},uBrake:{value:0},uHead:{value:0},uRev:{value:0},uNum:{value:null},uPearl:{value:0},
      uAx:{value:new THREE.Vector4(S.axF,S.axR,S.r+(S.lift||0),S.arch)},uWs:{value:new THREE.Vector4(S.ws[0],S.ws[1],S.rw[0],S.rw[1])},uSg:{value:V3(S.sg[0],S.sg[1],S.bp)},uHl:{value:new THREE.Vector4(...S.hl)},uTl:{value:new THREE.Vector4(...S.tl)},uZ:{value:new THREE.Vector2(S.sec[0][0],S.sec[S.sec.length-1][0])},uCarC:{value:C3()}};
    const DIRT='float dirtM(vec3 p,float up){float n=n3(p*5.)*.6+n3(p*17.)*.4;float lo=1.-smoothstep(.25,1.15,p.y);float w=max(exp(-pow((p.z-uAx.x+.45)*1.5,2.)),exp(-pow((p.z-uAx.y+.45)*1.5,2.)));return smoothstep(0.,.34,uDirt*(.32+lo*.75+w*lo*.5+up*.1)-n*.62+uDirt*.28);}';
    const N3='float n3(vec3 p){return (vn(p.xy+p.z*1.7)+vn(p.zy*1.03+p.x*2.3+9.))*.5;}';
    const bm=this.bodyMat=patch(new THREE.MeshPhysicalMaterial({side:THREE.DoubleSide,shadowSide:THREE.BackSide,roughness:.3,metalness:0,clearcoat:1,clearcoatRoughness:.04,transparent:!!ghost,opacity:ghost?.32:1}),{key:'body'+(ghost?1:0),uniforms:this.u,
      vertPars:'attribute vec3 aB;varying vec3 vP,vNo,vB;',begin:'vP=position;vNo=normal;vB=aB;',
      fragPars:'varying vec3 vP,vNo,vB;uniform vec3 uC1,uC2,uDirtC,uSg;uniform vec4 uAx,uWs,uHl,uTl;uniform vec2 uZ;uniform float uLiv,uDirt,uBrake,uHead,uRev,uPearl;uniform sampler2D uNum;'+NOISE_GLSL+N3+DIRT+
       'float bx(vec2 p,vec2 a,vec2 b,float r){vec2 c=(a+b)*.5,h=(b-a)*.5-r;vec2 d=abs(p-c)-h;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}',
      map:`
      vec3 p=vP,no=normalize(vNo);float ax=abs(p.x);
      float da=min(length(p.zy-uAx.xz),length(p.zy-uAx.yz));if(da<uAx.w&&ax>.4)discard;
      float cab=vB.y-vB.x,tt=(p.y-vB.x)/max(cab,.02);
      float glass=0.,blk=0.,emR=0.,emW=0.,lens=0.,line=0.;
      // vidrio lateral, parabrisas y luneta
      if(cab>.1&&p.y>vB.x){
        float sideG=step(.42,abs(no.x));
        float a=smoothstep(.0,.02,min(p.z-uSg.x-tt*.12,uSg.y-tt*.5-p.z+.08))*smoothstep(.06,.1,tt)*(1.-smoothstep(.84,.88,tt))*step(.035,abs(p.z-uSg.z));
        glass=max(glass,sideG*a);
      }
      float wsx=step(ax,mix(.76,.56,smoothstep(uWs.y,uWs.x,p.z)));
      if(p.z>uWs.x&&p.z<uWs.y&&no.y>.1&&abs(no.x)<.62&&p.y>vB.x-.02)glass=max(glass,wsx*smoothstep(.0,.02,min(p.z-uWs.x,uWs.y-p.z)));
      if(p.z>uWs.z&&p.z<uWs.w&&no.y>.05&&abs(no.x)<.6&&p.y>vB.x)glass=max(glass,step(ax,.6)*smoothstep(0.,.02,min(p.z-uWs.z,uWs.w-p.z)));
      // paneles
      if(glass<.5){
        float lw=.0075;
        if(ax>.5&&p.y<vB.x+.02&&p.y>vB.z+.09){line=max(line,1.-smoothstep(lw*.5,lw,abs(p.z-uSg.y-.12)));line=max(line,1.-smoothstep(lw*.5,lw,abs(p.z-max(uSg.z,-.5)+.02)));line=max(line,1.-smoothstep(lw*.5,lw,abs(p.y-vB.z-.1)));
          float hd=bx(p.zy,vec2(max(uSg.z,-.5)+.06,vB.x-.17),vec2(max(uSg.z,-.5)+.22,vB.x-.135),.01);blk=max(blk,smoothstep(.004,0.,hd));}
        if(no.y>.6&&p.z>uWs.y+.03&&p.z<uZ.y-.25)line=max(line,1.-smoothstep(lw*.5,lw,abs(ax-.68+.1*(p.z-uWs.y))));
        if(no.y>.5&&ax<.66)line=max(line,1.-smoothstep(lw*.5,lw,abs(p.z-uWs.y-.05)));
      }
      blk=max(blk,1.-step(vB.z+.075,p.y));
      // frontal
      if(p.z>uZ.y-.42){float hd=bx(vec2(ax,p.y),uHl.xz,uHl.yw,.035);lens=smoothstep(.006,-.004,hd);
        if(p.z>uZ.y-.16){float gr=min(bx(vec2(ax,p.y),vec2(-.1,uHl.z+.0),vec2(uHl.x-.05,uHl.w-.02),.02),bx(vec2(ax,p.y),vec2(-.1,vB.z+.02),vec2(uHl.y-.1,uHl.z-.07),.03));
         float gm=smoothstep(.004,-.004,gr);blk=max(blk,gm);}
        vec2 q=vec2(fract((ax-uHl.x)/(uHl.y-uHl.x)*2.)-.5,(p.y-(uHl.z+uHl.w)*.5)/(uHl.y-uHl.x)*2.);emW=lens*smoothstep(.42,.05,length(q));}
      if(p.z<uZ.x+.3){float td=bx(vec2(ax,p.y),uTl.xz,uTl.yw,.02);emR=smoothstep(.005,-.004,td)*step(.35,-no.z+abs(no.x)*.6);
        float pl=bx(vec2(ax,p.y),vec2(-.1,uTl.z-.02),vec2(.26,uTl.z+.1),.01);if(no.z<-.5)blk=max(blk,smoothstep(.003,-.003,pl));}
      // vinilo
      vec3 c=uC1;float m2=0.;float sx=sign(p.x);
      if(uLiv>.5&&uLiv<1.5){m2=step(.09,ax)*step(ax,.27)*step(.3,no.y+abs(no.z));m2=max(m2,step(abs(p.y-vB.z-.2),.035)*step(.5,ax));}
      else if(uLiv<2.5&&uLiv>1.5){float d=p.z*.62+p.y-.72+sin(p.y*3.)*.05;m2=step(d,0.);float b=step(abs(d-.06),.028);m2=max(m2,b);if(d>.0&&d<.032)m2=0.;}
      else if(uLiv<3.5&&uLiv>2.5){float d=p.y-(vB.z+.2)-max(p.z+.2,0.)*.12;float k=ax>.45&&no.y<.75?d:(no.y>.4?ax-.12:9.);if(k>0.&&k<.3){float b=floor(k/.1);c=b<.5?uC2:b<1.5?mix(uC1,uC2,.5):mix(uC2,vec3(1.),.75);}}
      else if(uLiv<4.5&&uLiv>3.5){float a=n3(p*2.6+3.),b=n3(p*2.9+11.);m2=step(.53,a);c=mix(c,c*.35,step(.56,b));}
      else if(uLiv>4.5){float w=abs(fract(p.z*1.1+.2)-.5)*2.;float d=p.y-(vB.z+.24)-w*.2+p.z*.03;m2=step(abs(d-.05),.055)*step(.4,ax);m2=max(m2,step(uZ.y-1.05-(.12-ax)*-1.2,p.z)*step(.3,no.y)*step(ax,.34));}
      c=mix(c,uC2,m2);
      // número en puertas y techo
      {vec2 q=vec2((p.z-(uSg.y+max(uSg.z,-.6))*.5+.02)*-sx,p.y-(vB.z+vB.x)*.5-.03)/.36+.5;if(ax>.6&&abs(no.x)>.5&&all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(1.)))){vec4 t=texture2D(uNum,q);c=mix(c,t.rgb,t.a);}
       vec2 r=vec2(-p.x,p.z+.35)/.62+.5;if(cab>.3&&no.y>.8&&all(greaterThan(r,vec2(0.)))&&all(lessThan(r,vec2(1.)))){vec4 t=texture2D(uNum,r);c=mix(c,t.rgb,t.a);}}
      if(uPearl>.5){float fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.5);c=mix(c,c.gbr*1.1+.04,fr*.65);}
      c=mix(c,c*.12,line);c=mix(c,vec3(.014),blk);c=mix(c,vec3(.008,.011,.013),glass);
      c=mix(c,vec3(.35),lens*.6);c=mix(c,vec3(.24,.006,.006),emR);
      float dt=dirtM(p,step(.8,no.y))*(1.-glass*.45)*(1.-max(emW,emR)*.6);
      float wipe=0.;if(glass>.5&&p.z>0.&&abs(no.x)<.6){wipe=smoothstep(.62,.56,length(vec2(abs(ax-.1)-.18,(uWs.y-p.z)*.8)));dt*=1.-wipe;}
      bool inner=!gl_FrontFacing;if(inner){c=vec3(.012);dt=.4*uDirt;}
      diffuseColor.rgb=mix(c,uDirtC*(.7+.5*n3(p*30.)),dt);`,
      rough:'roughnessFactor=mix(roughnessFactor,.55,blk);roughnessFactor=mix(roughnessFactor,.04,max(glass,lens));roughnessFactor=mix(roughnessFactor,.94,dt);',
      metal:'metalnessFactor*=(1.-blk)*(1.-glass)*(1.-dt);',
      emissive:`totalEmissiveRadiance+=(vec3(1.,.05,.02)*emR*(.25+uHead*.7+uBrake*5.)+vec3(1.,.93,.8)*emW*uHead*14.)*(1.-dt*.6);`,
      lights:'material.clearcoat*=(1.-dt)*(1.-blk*.8);if(!gl_FrontFacing)material.clearcoat=0.;',
      end:mask});
    const geo=this.geo=bodyGeo(S);const shell=new THREE.Mesh(geo,bm);shell.castShadow=!ghost;shell.receiveShadow=!ghost;this.body.add(shell);
    if(ghost){this.look(look);this.addWheels(mask);return}
    // piezas de plástico/metal
    const pu={uDirt:this.u.uDirt,uDirtC:this.u.uDirtC,uAx:this.u.uAx};
    const part=(o,k)=>patch(new THREE.MeshStandardMaterial(o),{key:'part'+(k||''),uniforms:pu,vertPars:'varying vec3 vP;',begin:'vP=(modelMatrix*vec4(position,0.)).xyz+position;',fragPars:'varying vec3 vP;uniform float uDirt;uniform vec3 uDirtC;uniform vec4 uAx;'+NOISE_GLSL,color:'float dt=smoothstep(.1,.5,uDirt*.95-vn(vP.xy*9.+vP.z*7.)*.55);diffuseColor.rgb=mix(diffuseColor.rgb,uDirtC,dt);',rough:'roughnessFactor=mix(roughnessFactor,.95,dt);',end:mask});
    const blk=part({color:0x0c0d0f,roughness:.6}),met=part({color:0x9a9da2,metalness:.9,roughness:.35}),pnt=this.pntMat=part({color:0xff0000,roughness:.34});this.partMats=[blk,met,pnt];
    const add=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,par=this.body)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=true;q.receiveShadow=true;par.add(q);return q};
    const Bx=(w,h,d,r=.02)=>{const s=new THREE.Shape(),a=w/2-r,b=h/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);s.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);const g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r*.5,bevelThickness:r,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+r);return g};
    const f=geo.userData.f,zF=S.sec[S.sec.length-1][0],zR=S.sec[0][0],yW=S.r+(S.lift||0);
    // pasos de rueda interiores y aletas
    add(Bx(.9,.42,-zR+zF-.35),blk,0,.46+(S.lift||0),(zF+zR)/2);
    for(const z of[S.axF,S.axR])for(const s of[-1,1]){const W=f(z,4);
      const fl=new THREE.TorusGeometry(S.arch+.012,.034,8,28,Math.PI*1.1);add(fl,S.id=='mula'?blk:pnt,s*(W-.012),yW,z,0,Math.PI/2,0).scale.z=2.1;fl.rotateZ(-Math.PI*.05);
      const fp=add(new THREE.PlaneGeometry(.26,.34),this.flap||(this.flap=part({color:hex('#c41f16'),roughness:.8,side:THREE.DoubleSide},'d')),s*(S.tw+.03),yW-.13,z-S.arch-.06,.08);fp.userData.flap=1;}
    // paragolpes, faldones, espejos, escape
    add(Bx(f(zF,4)*2+.18,.05,.3,.02),blk,0,f(zF,1)-.03,zF-.1);
    for(const s of[-1,1]){add(Bx(.09,.1,S.axF-S.axR-S.arch*2-.06,.03),blk,s*(f(0,4)-.02),f(0,1)+.05,(S.axF+S.axR)/2);
      const m=add(Bx(.19,.13,.1,.04),pnt,s*(f(S.sg[1],4)+.1),f(S.sg[1],2)+.1,S.sg[1]-.06,0,s*-.15);add(Bx(.12,.03,.04,.01),blk,s*(f(S.sg[1],4)+.0),f(S.sg[1],2)+.05,S.sg[1]-.04)}
    const ex=new THREE.CylinderGeometry(.045,.05,.2,14,1,true);ex.rotateX(Math.PI/2);met.side=THREE.DoubleSide;add(ex,met,-.42,f(zR+.1,1)+.02,zR-.04);if(S.id!='colibri')add(ex,met,-.54,f(zR+.1,1)+.02,zR-.04);this.exPos=V3(-.45,f(zR+.1,1)+.02,zR-.15);
    // toma de techo y capó
    if(S.scoop){const y=f(-.15,3)+.03;add(Bx(.42,.1,.4,.035),pnt,0,y+.035,-.18,.08);add(Bx(.34,.055,.02,.01),blk,0,y+.045,.03)}
    if(S.hood){const y=f(1.15,3)+.035;add(Bx(.62,.07,.46,.03),pnt,0,y+.01,1.12,.09);add(Bx(.52,.035,.02,.01),blk,0,y+.03,1.35,.09)}
    // alerón
    if(S.wing){const w=S.wing,by=f(Math.max(w.z,zR+.12),3);const ws=new THREE.Shape();ws.moveTo(-w.c/2,0);ws.quadraticCurveTo(-w.c*.1,.05,w.c/2,.012);ws.quadraticCurveTo(0,-.03,-w.c/2,0);const wg=new THREE.ExtrudeGeometry(ws,{depth:w.w*2,bevelEnabled:false,curveSegments:8});wg.translate(0,0,-w.w);wg.rotateY(-Math.PI/2);wg.rotateX(-.14);wg.computeVertexNormals();
      add(wg,pnt,0,w.y,w.z);for(const s of[-1,1]){add(Bx(.018,.17,w.c+.05,.006),blk,s*w.w,w.y-.01,w.z);add(Bx(.022,Math.max(w.y-by,.05)+.04,w.c*.5,.008),blk,s*w.w*.55,(w.y+by)/2,w.z+.03,.0)}}
    // faros auxiliares
    this.podMat=part({color:0x222222,emissive:hex('#fff0d0'),emissiveIntensity:0,roughness:.15});
    const pod=(x,y,z,r)=>{const c=new THREE.CylinderGeometry(r,r*.75,.09,20);c.rotateX(Math.PI/2);add(c,blk,x,y,z);const l=new THREE.CircleGeometry(r*.86,20);add(l,this.podMat,x,y,z+.047)};
    if(S.pods==1){const y=f(zF-.18,3)+.1;for(const x of[-.42,-.145,.145,.42])pod(x,y,zF-.12-Math.abs(x)*.12,.105);add(Bx(1.06,.03,.03,.01),blk,0,y-.1,zF-.17)}
    else{const y=f(.05,3)+.14;for(const x of[-.45,-.15,.15,.45])pod(x,y,.1,.11);add(Bx(1.2,.03,.03,.01),blk,0,y-.12,.06)}
    if(S.rack){const y=f(-1.5,3);const t=new THREE.CylinderGeometry(.028,.028,1.3,8);for(const s of[-1,1]){add(t,met,s*.62,y+.2,-1.12,.55);}const b=new THREE.CylinderGeometry(.03,.03,1.26,8);b.rotateZ(Math.PI/2);add(b,met,0,y+.52,-.94);const sp=this.tyre(S.r*.92);const q=add(sp,blk,0,y+.08,-1.62);q.rotation.z=Math.PI/2;q.scale.setScalar(.95)}
    {const a=new THREE.CylinderGeometry(.004,.007,.55,5);add(a,blk,.3,f(-.7,3)+.28,-.75,-.35)}
    this.addWheels(mask);this.look(look);
  }
  tyre(R){const w=.115,p=[];for(const[x,y]of[[.62,-w*.8],[.86,-w],[.95,-w*.96],[.995,-w*.75],[1,-w*.4],[1,w*.4],[.995,w*.75],[.95,w*.96],[.86,w],[.62,w*.8]])p.push(new THREE.Vector2(x*R,y));const g=new THREE.LatheGeometry(p,40);g.rotateZ(Math.PI/2);return g}
  addWheels(mask){
    const S=this.spec,R=S.r,g=this.ghost;
    const wu={uDirt:this.u.uDirt,uDirtC:this.u.uDirtC,uBl:this.uBl={value:0}};
    const wm=this.wMat=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,transparent:!!g,opacity:g?.32:1,side:THREE.DoubleSide}),{key:'wheel'+(g?1:0),uniforms:wu,vertPars:'attribute float aM;varying float vM;varying vec3 vP;',begin:'vM=aM;vP=position;',fragPars:'varying float vM;varying vec3 vP;uniform float uDirt;uniform vec3 uDirtC;'+NOISE_GLSL,
      color:`float rr=length(vP.yz),an=atan(vP.y,vP.z);if(vM<.5&&rr>${(R*.93).toFixed(3)}){float t=step(.5,fract(an*6.2+step(0.,vP.x)*.5))*step(.012,abs(vP.x));diffuseColor.rgb*=.45+.9*t;}
       float dt=smoothstep(.1,.5,uDirt*(vM<.5?1.15:.85)-vn(vP.zy*16.)*.5);diffuseColor.rgb=mix(diffuseColor.rgb,uDirtC,dt*.9);`,
      rough:'roughnessFactor=mix(vM>.5?.3:.85,.95,dt);',metal:'metalnessFactor=vM>.5?.75*(1.-dt):0.;',end:mask});
    const col=(q,c,m)=>{q=q.index?q.toNonIndexed():q;q.deleteAttribute('uv');const n=q.attributes.position.count,a=new Float32Array(n*3),b=new Float32Array(n).fill(m);for(let i=0;i<n;i++)a.set(c,i*3);q.setAttribute('color',new THREE.BufferAttribute(a,3));q.setAttribute('aM',new THREE.BufferAttribute(b,1));return q};
    const rc=S.id=='cobra'?[.75,.6,.25]:S.id=='mula'?[.12,.12,.13]:[.86,.86,.84],parts=[col(this.tyre(R),[.02,.02,.021],0)];
    const rim=new THREE.CylinderGeometry(R*.66,R*.62,.2,36,1,true);rim.rotateZ(Math.PI/2);parts.push(col(rim,rc.map(v=>v*.5),1));
    const lip=new THREE.TorusGeometry(R*.655,.012,6,36);lip.rotateY(Math.PI/2);lip.translate(.095,0,0);parts.push(col(lip,rc,1));
    const n=S.id=='mula'?6:S.id=='cobra'?10:7;for(let i=0;i<n;i++){const s=new THREE.BoxGeometry(.035,R*.58,S.id=='cobra'?.03:.055);s.translate(.06,R*.36,0);s.rotateX(i/n*6.2832);parts.push(col(s,rc,1))}
    const hub=new THREE.CylinderGeometry(.055,.07,.06,16);hub.rotateZ(Math.PI/2);hub.translate(.07,0,0);parts.push(col(hub,rc,1));
    const disc=new THREE.CylinderGeometry(R*.44,R*.44,.02,28);disc.rotateZ(Math.PI/2);disc.translate(.0,0,0);parts.push(col(disc,[.28,.28,.29],1));
    const wg=this.wGeo=THREE.mergeGeometries(parts);
    for(const[x,z]of[[1,S.axF],[-1,S.axF],[1,S.axR],[-1,S.axR]]){const p=new THREE.Group(),w=new THREE.Mesh(wg,wm);w.castShadow=!g;w.receiveShadow=!g;if(x<0)w.rotation.y=Math.PI;const sp=new THREE.Group();sp.add(w);p.add(sp);p.position.set(x*S.tw,S.r,z);this.group.add(p);this.wheels.push({p,sp})}
  }
  look(l){
    const u=this.u,c1=hex(PAINTS[l.c1][1]),c2=hex(PAINTS[l.c2][1]);u.uC1.value.copy(c1);u.uC2.value.copy(c2);u.uLiv.value=l.liv;
    const f=FINISH[l.fin][1];this.bodyMat.metalness=f.m;this.bodyMat.roughness=f.r;this.bodyMat.clearcoat=f.c||.001;u.uPearl.value=f.p||0;
    u.uNum.value?.dispose();u.uNum.value=numberTex(l.num);if(this.pntMat){this.pntMat.color.copy(l.liv==2?c2:c1);this.pntMat.metalness=f.m;this.pntMat.roughness=Math.min(f.r+.02,.7)}
    if(this.flap)this.flap.color.copy(l.liv?c2:hex('#c41f16'));
  }
  lights(head,brake,night){this.u.uHead.value=head;this.u.uBrake.value=brake;if(this.podMat)this.podMat.emissiveIntensity=night?9:0}
  pose(p,q){this.group.position.copy(p);this.group.quaternion.copy(q)}
  dispose(){this.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});this.u.uNum.value?.dispose();this.group.removeFromParent()}
}
