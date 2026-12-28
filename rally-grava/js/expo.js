'use strict';
/* Vitrina: miniaturas renderizadas con luz de estudio y el modelo 3D de cada artículo antes de comprarlo */
const Expo={
  G:null,id:null,mats:null,thumbs:{},q:[],t:0,
  init(G){this.G=G},
  studio(){if(this.env)return;const r=this.G.r,S=new THREE.Scene(),E=(x,y,z,w,h,d,k)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(k,k*.97,k*.92)}));m.position.set(x,y,z);S.add(m)};S.background=new THREE.Color(.1,.105,.115);
    E(0,6,0,5,.1,5,9);E(-6,2.4,3,.1,4,1.4,11);E(6,2,1,.1,3.4,3,4);E(0,1.6,7,6,1.6,.1,3);E(3,3,-7,2,4,.1,7);E(0,-4,0,20,.1,20,.12);
    const pm=new THREE.PMREMGenerator(r);this.env=pm.fromScene(S,.02).texture;S.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
    const M=f=>{const m=gearMat({value:f});m.envMap=this.env;m.envMapIntensity=1.15;return m};this.mat=M(.05);this.mat.envMapIntensity=2;this.tmat=M(.05);
    this.ts=new THREE.Scene();const l=new THREE.DirectionalLight(0xffffff,2.6);l.position.set(-3,5,4);this.ts.add(l);this.tc=new THREE.PerspectiveCamera(24,1,.05,60)},
  geoOf(id){const k=id.replace(/^i-/,'');return Arms.geo(k)},
  /* miniatura cuadrada de una geometría como dataURL */
  snap(g,n=168,view=[-.75,.42,1],zoom=1,flat){this.studio();const r=this.G.r,m=new THREE.Mesh(g,this.tmat);g.computeBoundingBox();const b=g.boundingBox,c=b.getCenter(V3()),s=b.getSize(V3());m.position.copy(c).negate();this.ts.add(m);const R=flat?Math.max(s.x,s.y)/2:s.length()/2,d=R/Math.sin(.2094)/zoom*(flat?1.02:.86);this.tc.position.set(...view).normalize().multiplyScalar(d);this.tc.lookAt(0,0,0);this.tc.updateMatrixWorld();
    const rt=new THREE.WebGLRenderTarget(n,n,{type:THREE.HalfFloatType,samples:4}),old=r.getRenderTarget(),oc=r.getClearColor(new THREE.Color()),oa=r.getClearAlpha(),F=U.uFogDen.value,W=U.uWet.value,sn=r.shadowMap.needsUpdate;U.uFogDen.value=0;U.uWet.value=0;r.setClearColor(0,0);r.shadowMap.needsUpdate=false;r.setRenderTarget(rt);r.clear();r.render(this.ts,this.tc);
    const B=new Uint16Array(n*n*4);r.readRenderTargetPixels(rt,0,0,n,n,B);r.setRenderTarget(old);r.setClearColor(oc,oa);U.uFogDen.value=F;U.uWet.value=W;r.shadowMap.needsUpdate=sn;rt.dispose();m.removeFromParent();g.dispose();
    const cv=document.createElement('canvas');cv.width=cv.height=n;const x=cv.getContext('2d'),I=x.createImageData(n,n),h=THREE.DataUtils.fromHalfFloat,ac=v=>{v*=.95;v=(v*(2.51*v+.03))/(v*(2.43*v+.59)+.14);return Math.pow(clamp(v,0,1),1/2.2)*255};for(let y=0;y<n;y++)for(let i=0;i<n;i++){const a=((n-1-y)*n+i)*4,o=(y*n+i)*4,A=h(B[a+3]),k=A>.001?1/A:0;for(let c=0;c<3;c++)I.data[o+c]=ac(Math.min(h(B[a+c])*k,60));I.data[o+3]=clamp(A,0,1)*255}x.putImageData(I,0,0);return cv.toDataURL('image/png')},
  /* pide una miniatura; se hacen de a una por cuadro para no trabar */
  want(key,make,done,first){if(this.thumbs[key]){done(this.thumbs[key]);return}const e=this.q.find(q=>q.key==key);if(e)e.done.push(done);else this.q[first?'unshift':'push']({key,make,done:[done]})},
  thumb(it,done){const id=it.id;if(/^d\d/.test(id))return false;this.want('s-'+id,()=>this.snap(this.geoOf(id)),done);return true},
  work(){const j=this.q.shift();if(!j)return;try{const u=this.thumbs[j.key]=j.make();j.done.forEach(f=>f(u))}catch(e){console.error(e)}},
  car(id){return/^(d\d+|i-(mg|esc|lan|mis|ray|can|pic|sie|cub)|b\d)$/.test(id)},
  show(id){this.hide();this.id=id;this.studio();const G=this.G,c=G.car;this.t=0;this.bt=0;this.r0=undefined;
    if(this.car(id)){G.orbit.d=Math.max(G.orbit.d,/^i-(pic|sie|mg)/.test(id)?4.6:5.6);if(/^d/.test(id))c.look({...G.look(),dec:+id.slice(1)});
      if(/^i-/.test(id)){const k=id.slice(2),Z=G.combat();if(k=='cub'){const s=this.sh=new THREE.Mesh(Z.shG,Z.shM);s.userData.dyn=1;s.scale.set(1.5,1.15,2.7);s.position.y=.75;c.group.add(s)}else{this.f={m:c};Z.give(this.f,k,true);const w=V3(0,0,1).applyQuaternion(c.group.quaternion);G.orbit.a=Math.atan2(w.x,w.z)+(kindOf(k)=='fr'?.5:.85);G.orbit.e=.24;G.orbit.hold=5}}}
    else{c.group.visible=false;const p=G.rP,gy=G.world.ground(p.x,p.z),g=this.g=new THREE.Group();g.userData.dyn=1;g.position.set(p.x,gy,p.z);
      const K=Kit();K.add(new THREE.CylinderGeometry(1.02,1.12,.16,56),'negro',0,.08,0);K.add(new THREE.CylinderGeometry(.92,1.0,.1,56),'plast',0,.2,0);K.add(new THREE.TorusGeometry(1.0,.018,10,72),[[5,3.4,.3],.4,0,0],0,.165,0,HPI);K.add(new THREE.CylinderGeometry(.8,.8,.01,48),'alu',0,.255,0);const b=new THREE.Mesh(K.done(),this.mat);b.castShadow=b.receiveShadow=true;g.add(b);
      const q=this.geoOf(id);q.computeBoundingBox();const bb=q.boundingBox,s=bb.getSize(V3()),ce=bb.getCenter(V3()),m=this.m=new THREE.Mesh(q,this.mat),z=1.25/Math.max(s.y,Math.hypot(s.x,s.z)*.82);q.translate(-ce.x,-bb.min.y,-ce.z);m.scale.setScalar(z);m.position.y=.3;m.castShadow=m.receiveShadow=true;m.userData.dyn=1;g.add(m);G.scene.add(g);G.orbit.d=3.6;G.orbit.e=.2}},
  hide(){const G=this.G;if(!this.id)return;const c=G.car,Z=this.f?G.combat():null;if(this.f)Z.strip(this.f);this.f=null;if(this.sh){this.sh.removeFromParent();this.sh=null}if(/^d/.test(this.id))c.look(G.look());if(this.g){this.g.traverse(o=>o.geometry?.dispose());this.g.removeFromParent();this.g=this.m=null}c.group.visible=true;this.id=null},
  prop(){return!!this.g},
  step(dt,calm){this.work();if(!this.id)return;const G=this.G,t=this.t+=dt;if(this.m){if(this.r0===undefined){const c=G.cam.position,p=this.g.position;this.r0=Math.atan2(c.x-p.x,c.z-p.z)-.55}this.m.rotation.y=this.r0+(calm?0:t*.5);this.m.position.y=.32+(calm?0:Math.sin(t*1.6)*.02);if(this.id=='beng'&&Math.random()<dt*40){const p=this.g.position;G.emit(p.x,p.y+1.55,p.z,(Math.random()-.5)*2,1+Math.random()*2,(Math.random()-.5)*2,.015+Math.random()*.02,0,.4,C3(9,2,.5),1,2,5,.4)}}
    if(this.f?.dk)for(const d of this.f.dk)d.rotation.y+=dt*16;
    const p=G.rP;if(this.id=='i-lan'&&this.f&&t%3<1.4){const w=this.f.mz.clone().applyMatrix4(G.car.body.matrixWorld),f=V3(0,.05,1).applyQuaternion(G.car.group.quaternion);for(let i=0;i<2;i++)G.emit(w.x,w.y,w.z,f.x*9+Math.random()-.5,f.y*9+Math.random()*.6,f.z*9+Math.random()-.5,.09,1.6,.35,C3(7,2.2,.35),.6,1,-2,1)}
    if(/^b\d/.test(this.id)&&(this.bt-=dt)<0){this.bt=2.6;const C=this.id=='b1'?[C3(1.6,.1,.6),C3(.1,.7,1.6),C3(1.3,1,.08),C3(.15,1.2,.18)]:[C3(.1,.5,2),C3(.6,.15,2)],R=Math.random;for(let i=0;i<34;i++){const a=R()*6.28,v=2+R()*5;G.emit(p.x+(R()-.5)*2,p.y+.6+R(),p.z+(R()-.5)*2,Math.cos(a)*v,2+R()*5,Math.sin(a)*v,.16+R()*.22,1.1,.4+R()*.4,C[i%C.length],.6,1,0,2.4)}for(let i=0;i<40;i++){const a=R()*6.28,v=3+R()*7;G.emit(p.x,p.y+.8,p.z,Math.cos(a)*v,4+R()*7,Math.sin(a)*v,.03+R()*.05,0,1+R()*.7,C[i%C.length].clone().multiplyScalar(3),1,2,9,.8)}}}
};
