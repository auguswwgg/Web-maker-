'use strict';
/* Pistas 4x4: con un todoterreno, las mismas etapas llevan tramos rotos (topes, zanjas, roderas cruzadas, piedras y troncos).
   Con coche de rally el camino queda liso */
const T4=['bosque','desierto','nieve','jupiter','volcan','diablo'],todo4=s=>({...s,t4:1,mu:s.mu*.97,tex:s.snow||s.jup?s.tex:s.tex.map((t,i)=>i==2?[2,t[1].map(c=>'#'+hex(c).multiplyScalar(.62).getHexString())]:t)});
const ZL=44,ZN={topes:['Topes','Baja la velocidad'],zanjas:['Zanjas','Despacio'],cruzado:['Camino roto','Aguanta el volante'],piedras:['Piedras','Pasa por encima'],troncos:['Troncos','Derecho y despacio']};
Object.assign(World.prototype,{
  /* reparte los tramos rotos en lo que queda libre de saltos, vados y desvíos */
  zonas(ok,mark){const Z=this.zon=[];if(!this.st.t4)return;const T=this.track,K=Object.keys(ZN),of=this.st.seed%5;for(let i=110;i<T.n-90&&Z.length<20;i+=5)if(ok(i-10,i+ZL+10,.03)){Z.push({i,k:K[(Z.length+of)%5]});mark(i-10,i+ZL+95)}
    this.zi=new Int16Array(T.m).fill(-1);Z.forEach((z,j)=>{for(let a=-4;a<=ZL+4;a++)this.zi[T.w(z.i+a)]=j})},
  /* altura extra del camino en la muestra i, a al metros adelante y la metros al lado */
  roto(i,al,la){const j=this.zi?this.zi[i]:-1;if(!(j>=0))return 0;const z=this.zon[j],s=i+al-z.i;if(s<0||s>ZL)return 0;const e=smooth(0,6,s)*(1-smooth(ZL-6,ZL,s))*(1-smooth(RW,RW+3.5,Math.abs(la)));
    if(z.k=='topes')return e*.34*Math.sin(s*Math.PI/5.5);if(z.k=='zanjas')return-e*.75*Math.pow(Math.sin(s*Math.PI/14.67),4);if(z.k=='cruzado')return e*.36*Math.sin(s*Math.PI/5)*clamp(la/2.2,-1,1);if(z.k=='piedras')return e*this.noise(s*.4+i*.01,la*.4)*.3;return 0},
  /* piedras y troncos sobre el camino; se trepan con las ruedas */
  estorbos(){if(!this.zon?.length)return;const T=this.track,rnd=RNG(this.st.seed+44),P=[],L=[],m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),at=(i,l)=>{i=T.w(i);const x=T.x[i]+T.tz[i]*l,z=T.z[i]-T.tx[i]*l;return{i,x,z,y:this.hAt(x,z)}};
    for(const z of this.zon){if(z.k=='piedras')for(let n=0;n<26;n++){const p=at(Math.round(z.i+6+rnd()*(ZL-12)),(rnd()*2-1)*4.7),s=.24+rnd()*rnd()*.34;P.push(m.compose(V3(p.x,p.y+s*.05,p.z),q.setFromEuler(e.set(rnd()*.5,rnd()*6.28,rnd()*.5)),V3(s*1.25,s*.95,s*1.25)).clone());Object.assign(this.collide(p.x,p.z,s*1.3,p.y+s,'roca'),{hh:s*.85,libre:1})}
      if(z.k=='troncos')for(const d of[10,22,34]){const p=at(z.i+d,0),r=.2+rnd()*.07,a=Math.atan2(T.tx[p.i],T.tz[p.i]);const h1=at(z.i+d,4).y,h0=at(z.i+d,-4).y;L.push(m.compose(V3(p.x,(h0+h1)/2+r*.55,p.z),q.setFromEuler(e.set(0,a,Math.atan2(h1-h0,8),'YXZ')),V3(1,r,r)).clone());Object.assign(this.collide(p.x,p.z,RW+.3,p.y+r,'roca'),{hh:r*1.5,libre:1,ax:T.tx[p.i],az:T.tz[p.i],an:r*2.4})}}
    const pon=(g,mt,l)=>{this.disp.push(g);if(!l.length)return;const im=new THREE.InstancedMesh(g,mt,l.length);l.forEach((a,j)=>im.setMatrixAt(j,a));im.castShadow=im.receiveShadow=true;im.frustumCulled=false;this.group.add(im)};
    let g=new THREE.IcosahedronGeometry(1,2);g.deleteAttribute('uv');g.deleteAttribute('normal');g=THREE.mergeVertices(g);const v=g.attributes.position;for(let i=0;i<v.count;i++){const k=.86+this.noise(v.getX(i)*1.7+3,v.getZ(i)*1.7+v.getY(i))*.3;v.setXYZ(i,v.getX(i)*k,v.getY(i)*k,v.getZ(i)*k)}g.computeVertexNormals();pon(g,this.rockMat(),P);
    const c=new THREE.CylinderGeometry(1,.92,10.4,14,8);c.rotateZ(Math.PI/2);const w=canvasTex(256,256,(x,W,H)=>{x.fillStyle='#4c3524';x.fillRect(0,0,W,H);const R=RNG(5);for(let i=0;i<900;i++){x.fillStyle=`hsl(${22+R()*12} ${24+R()*16}% ${12+R()*22}%)`;x.fillRect(R()*W,R()*H,1+R()*3,12+R()*50)}});w.wrapS=w.wrapT=THREE.RepeatWrapping;w.repeat.set(1,4);pon(c,patch(new THREE.MeshStandardMaterial({map:w,roughness:.95}),{key:'stdm'}),L)}
});
