'use strict';
/* Cosas que se tumban con el coche: árboles, señales, pacas, postes y farolas. Cada una guarda en t las instancias que la dibujan:
   im: [malla, índice, 1 si solo se apaga]; y: base; H: alto; sc: tamaño del árbol. Se levantan al empezar otra carrera */
Object.assign(World.prototype,{
  tumbable(c,t){c.t=Object.assign(t,{im:[]});return c},
  /* velocidad con la que cede (m/s, coche de 1300 kg) y cuánta velocidad del golpe se pierde */
  tumba(c,ph,nx,nz,vn){const t=c.t,k=Math.sqrt(1300/ph.S.mass),min=(c.kind=='árbol'?1.5+2.5*t.sc*t.sc:c.kind=='farola'||c.kind=='poste'?4.5:1.6)*k;const g=Math.max(-vn,Math.hypot(ph.v.x,ph.v.z)*.5);if(g<min||!t.im.length)return false;
    const l=Math.hypot(nx,nz)||1;t.dx=-nx/l;t.dz=-nz/l;c.k=1;t.a=0;t.n=0;t.w=clamp(g/Math.max(t.H,2.5)*.8,.5,2.6);t.m0=t.im.map(([m,i])=>{const M=new THREE.Matrix4();m.getMatrixAt(i,M);return M});
    if(c.kind=='paca'){t.p=V3(c.x,t.y,c.z);t.v=V3(ph.v.x*.75+(Math.random()-.5)*2,1.6+Math.min(-vn,20)*.16,ph.v.z*.75+(Math.random()-.5)*2);t.top=0}
    else{/* se acuesta sobre el terreno: mide la pendiente hacia donde cae */const h=this.hAt(c.x+t.dx*t.H*.8,c.z+t.dz*t.H*.8)-t.y;t.top=clamp((c.kind=='árbol'&&t.q!='cactus'?1.46:1.53)-Math.atan2(h,t.H*.8),.7,2.1)}
    (this.cayendo||(this.cayendo=[])).push(c);(this.caidos||(this.caidos=[])).push(c);return true},
  pierde(c,m){return clamp((c.kind=='árbol'?.2*c.t.sc*c.t.sc:c.kind=='farola'||c.kind=='poste'?.14:c.kind=='paca'?.07:.03)*1300/m,.01,.45)},
  caer(dt,fx){const L=this.cayendo;if(!L?.length)return;dt=Math.min(dt,.05);const R=new THREE.Matrix4(),A=new THREE.Matrix4(),B=new THREE.Matrix4(),ej=V3();
    for(let j=L.length-1;j>=0;j--){const c=L[j],t=c.t;let fin=false;if(!t.n){t.n=1;fx?.(c,0)}
      if(c.kind=='paca'){t.v.y-=GRAV*dt;t.p.addScaledVector(t.v,dt);t.a+=t.w*3*dt;const g=this.hAt(t.p.x,t.p.z);if(t.p.y<g){t.p.y=g;if(t.v.y<-2){t.v.y*=-.35;t.v.x*=.6;t.v.z*=.6;t.w*=.6}else{t.v.y=0;const f=Math.exp(-dt*5);t.v.x*=f;t.v.z*=f;t.w*=f;if(Math.hypot(t.v.x,t.v.z)<.25){fin=true;t.a=Math.round(t.a/HPI)*HPI}}}
        B.makeTranslation(t.p.x,t.p.y+.31,t.p.z)}
      else{t.w+=(Math.sin(t.a)+.12)*14/Math.max(t.H,1.5)*dt;t.a+=t.w*dt;if(t.a>=t.top){t.a=t.top;if(t.n<2){t.n=2;fx?.(c,1)}if(t.w>.7)t.w*=-.22;else fin=true}B.makeTranslation(c.x,t.y,c.z)}
      R.makeRotationAxis(ej.set(t.dz,0,-t.dx),t.a);A.makeTranslation(-c.x,-t.y-(c.kind=='paca'?.31:0),-c.z);B.multiply(R).multiply(A);
      t.im.forEach(([m,i,off],k)=>{if(off)R.makeScale(0,0,0);else R.multiplyMatrices(B,t.m0[k]);m.setMatrixAt(i,R);m.instanceMatrix.needsUpdate=true});if(fin)L.splice(j,1)}},
  levanta(){for(const c of this.caidos||[]){c.k=0;c.t.im.forEach(([m,i],k)=>{m.setMatrixAt(i,c.t.m0[k]);m.instanceMatrix.needsUpdate=true})}this.caidos=[];this.cayendo=[]}});
