import * as THREE from 'three';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const COMMON = `precision highp float; varying vec2 vUv; uniform float uTime;
float h1(float n){return fract(sin(n)*43758.5453);} float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;

export class Post {
  constructor(renderer) {
    this.r = renderer; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.quad);
    const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    this.main = rt({ depthBuffer: true }); this.main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.ao = rt(); this.b1 = rt(); this.b2 = rt();
    this.time = { value: 0 };
    const mat = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: COMMON + fs, uniforms: { uTime: this.time, ...u }, depthTest: false, depthWrite: false });
    const v = (value) => ({ value });
    const V4 = () => [0, 1, 2, 3].map(() => new THREE.Vector4());
    // AO de pantalla + luz volumétrica (linterna + luces cercanas) a media resolución
    this.mAO = mat(`uniform sampler2D tD; uniform mat4 uIP, uCW; uniform vec2 uRes; uniform vec4 uL[4]; uniform vec3 uLC[4]; uniform vec3 uFD; uniform float uFlash, uFog, uAO, uSSR, uPiso; uniform sampler2D tC; uniform mat4 uPj; uniform vec4 uHP[2], uHD[2];
      vec3 vp(vec2 u){float d=texture2D(tD,u).x; vec4 p=uIP*vec4(vec3(u,d)*2.-1.,1.); return p.xyz/p.w;}
      void main(){ vec3 p=vp(vUv); float dist=length(p); float ao=1.;
        if(uAO>.5 && -p.z<30.){ vec2 px=1./uRes; vec3 r=vp(vUv+vec2(px.x,0.))-p, l=p-vp(vUv-vec2(px.x,0.)), u=vp(vUv+vec2(0.,px.y))-p, d=p-vp(vUv-vec2(0.,px.y));
          vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l, abs(u.z)<abs(d.z)?u:d)); float a=h2(gl_FragCoord.xy)*6.283, occ=0., R=clamp(.42/-p.z,.01,.16);
          for(int i=0;i<10;i++){ float f=(float(i)+.5)/10.; a+=2.4; vec3 q=vp(vUv+vec2(cos(a),sin(a)*uRes.x/uRes.y)*R*f)-p; float L=length(q); occ+=max(0.,dot(n,q)/(L+.001)-.12)*smoothstep(.9,.15,L); }
          ao=clamp(1.-occ/10.*1.35,.2,1.); }
        vec3 rd=p/max(dist,.001), vol=vec3(0.); float md=min(dist,16.);
        for(int i=0;i<4;i++){ vec3 q=uL[i].xyz; float b=dot(q,rd), h=sqrt(max(dot(q,q)-b*b,.02)); float I=(atan((md-b)/h)-atan(-b/h))/h; vol+=uLC[i]*I*uL[i].w*smoothstep(3.6,.2,h); }
        vol*=.0036*uFog;
        if(uFlash>.001){ float st=md/12., t=st*h2(gl_FragCoord.yx+fract(uTime)*61.), s=0.; vec3 o=vec3(.16,-.12,0.);
          for(int i=0;i<12;i++){ vec3 x=rd*t; vec3 q=x-o; float L=length(q); float c=dot(q/L,uFD); vec3 w=(uCW*vec4(x,1.)).xyz;
            float n=vn(w.xz*1.7+vec2(uTime*.13,w.y*2.1))*.65+vn(w.xy*5.-uTime*.2)*.35; s+=smoothstep(.925,.99,c)*n*n/(1.+L*L*.16); t+=st; }
          vol+=vec3(1.,.94,.8)*s*st*.055*uFlash*uFog; }
        // Faros: dos conos de luz con polvo adentro
        for(int k=0;k<2;k++){ if(uHP[k].w<.001) continue; vec3 o=uHP[k].xyz, D=uHD[k].xyz; { float b=dot(o,rd); vec3 q=rd*clamp(b,0.,30.)-o; if(dot(q,D)<-2. && dot(rd*30.-o,D)<0.) continue; } float far=min(dist,30.), st=far/12., t=st*h2(gl_FragCoord.xy+fract(uTime)*37.+float(k)*9.), s=0.;
          for(int i=0;i<12;i++){ vec3 x=rd*t, q=x-o; float L=length(q), c=dot(q/max(L,.01),D); if(c>uHD[k].w){ vec3 w=(uCW*vec4(x,1.)).xyz; float n=vn(w.xz*.9+vec2(uTime*.7,w.y*1.3))*.6+vn(w.xy*2.7-uTime*.5)*.4; s+=smoothstep(uHD[k].w,mix(uHD[k].w,1.,.75),c)*(.25+1.5*n*n)/(1.+L*L*.05)*smoothstep(0.,.5,L); } t+=st; }
          vol+=vec3(1.,.95,.86)*s*st*.03*uHP[k].w; }
        // Reflejos en espacio de pantalla, solo donde la superficie es lisa
        float rf=1.-texture2D(tC,vUv).a;
        if(uSSR>.01 && rf>.05 && dist<45.){ vec2 px=1./uRes; vec3 r=vp(vUv+vec2(px.x,0.))-p, l=p-vp(vUv-vec2(px.x,0.)), u=vp(vUv+vec2(0.,px.y))-p, d=p-vp(vUv-vec2(0.,px.y)); vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l, abs(u.z)<abs(d.z)?u:d));
          float up=(uCW*vec4(n,0.)).y; if(uPiso<.5||up<.7){ vec3 R=reflect(rd,n); float fr=mix(.14,1.,pow(1.-max(0.,dot(-rd,n)),3.)), t=.06+dist*.012, st=.1+dist*.02, hit=0.; t+=st*h2(gl_FragCoord.yx+fract(uTime)*17.); vec2 hu=vec2(0.);
            for(int i=0;i<18;i++){ vec3 q=p+R*t; if(q.z>-.05) break; vec4 c=uPj*vec4(q,1.); vec2 s=c.xy/c.w*.5+.5; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.) break; float z=vp(s).z, e=z-q.z;
              if(e>0.&&e<st*2.2+.25){ float a=t-st, b=t; for(int j=0;j<4;j++){ float m=(a+b)*.5; vec3 g=p+R*m; vec4 w=uPj*vec4(g,1.); hu=w.xy/w.w*.5+.5; if(vp(hu).z>g.z) b=m; else a=m; } hit=1.; break; } t+=st; st*=1.22; }
            if(hit>.5){ vec2 e=smoothstep(0.,.12,hu)*smoothstep(0.,.12,1.-hu); vol+=min(texture2D(tC,hu).rgb,vec3(5.))*rf*fr*e.x*e.y*uSSR; } } }
        gl_FragColor=vec4(vol,ao); }`, { tD: v(null), uIP: v(new THREE.Matrix4()), uCW: v(new THREE.Matrix4()), uRes: v(new THREE.Vector2()), uL: v(V4()), uLC: v([0, 1, 2, 3].map(() => new THREE.Color())), uFD: v(new THREE.Vector3(0, 0, -1)), uFlash: v(1), uFog: v(1), uAO: v(1), uSSR: v(0), uPiso: v(0), tC: v(null), uPj: v(new THREE.Matrix4()), uHP: v([0, 1].map(() => new THREE.Vector4())), uHD: v([0, 1].map(() => new THREE.Vector4())) });
    this.mBr = mat('uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int x=0;x<2;x++)for(int y=0;y<2;y++) c+=min(texture2D(t,vUv+(vec2(x,y)*2.-1.)*px).rgb,vec3(12.)); c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.55,1.6,l),1.); }', { t: v(null), px: v(new THREE.Vector2()) });
    this.mBl = mat('uniform sampler2D t; uniform vec2 px; void main(){ vec4 c=texture2D(t,vUv)*.2; for(int i=1;i<5;i++){ float w=.18-float(i)*.03; c+=(texture2D(t,vUv+px*float(i)*1.6)+texture2D(t,vUv-px*float(i)*1.6))*w; } gl_FragColor=c; }', { t: v(null), px: v(new THREE.Vector2()) });
    this.mV = mat(`uniform sampler2D t,tD,tA,tB; uniform mat4 uRe; uniform vec2 uRes; uniform float uGl,uSt,uRew,uBW,uBlur,uFlashW,uHide,uExp,uFade,uSan,uDark,uCrt,uAR,uCer; uniform vec2 uAB; uniform vec3 uTint;
      vec3 scene(vec2 u){ vec4 a=texture2D(tA,u); return texture2D(t,u).rgb*a.a+a.rgb+texture2D(tB,u).rgb*.9; }
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){ vec2 uv=vUv, c=uv-.5; float asp=uRes.x/uRes.y, r2=dot(c*vec2(asp,1.),c*vec2(asp,1.));
        uv=.5+c*(.95+.07*r2); // lente de videocámara
        float ln=floor(vUv.y*240.), fr=floor(uTime*24.);
        float wob=(vn(vec2(ln*.09,uTime*3.))-.5)*.0034+(vn(vec2(ln*.7,uTime*9.))-.5)*.0011+smoothstep(.93,1.,vUv.y)*(vn(vec2(ln*.25,uTime*5.))-.5)*.02; // inestabilidad de base de tiempos
        float hs=step(.86,vn(vec2(floor(vUv.y*14.),fr*.7)))*uGl; wob+=hs*(h1(floor(vUv.y*14.)+fr)-.5)*.22+uGl*(h1(ln+fr)-.5)*.022;
        float tr=fract(vUv.y*.9+uTime*.045), trk=smoothstep(.965,.99,tr)*step(.2,h1(floor(uTime*.045)+3.)); wob+=trk*(h1(ln+fr)-.5)*.05;
        float hsw=smoothstep(.022,.0,vUv.y); wob+=hsw*(.03+.02*h1(ln+fr)); // conmutación de cabezas
        uv.x+=wob; uv.y=mix(uv.y,fract(uv.y+uGl*step(.93,h1(fr*.31))*.35+uRew*uTime*2.3),step(.001,uGl+uRew)); uv=clamp(uv,.002,.998);
        // desenfoque de movimiento por reproyección
        float dp=texture2D(tD,uv).x; vec4 q=uRe*vec4(vec3(uv,dp)*2.-1.,1.); vec2 vel=clamp((uv-(q.xy/q.w*.5+.5))*uBlur,-.045,.045); if(uCer>0.) vel*=smoothstep(uCer,uCer*1.5,uAB.y/(dp*2.-1.+uAB.x)); // lo que viaja contigo no se barre
        float LW=(uAR>0.?uAR/asp:1.);
        vec3 col=vec3(0.); float jt=h2(gl_FragCoord.xy+fr)-.5; for(int i=0;i<5;i++) col+=scene(uv-vel*((float(i)+jt)/5.)+vec2((float(i)-2.)*.00115*LW,0.)); // 330 líneas de luminancia
        col/=5.;
        // croma de baja resolución desplazado + aberración radial
        float ca=.0012+uGl*.012; vec2 o=vec2(ca,0.);
        vec3 cr=vec3(0.); for(int i=-2;i<3;i++){ vec2 k=vec2((float(i)*.0078+.0075)*LW,-.0022); cr+=vec3(scene(uv+k+o+c*ca).r,scene(uv+k).g,scene(uv+k-o-c*ca).b); } cr/=5.;
        col=aces(col*uExp); cr=aces(cr*uExp); const vec3 W=vec3(.299,.587,.114); float Y=dot(col,W); vec3 ch=cr-dot(cr,W);
        float sh=dot(aces(scene(uv+vec2(.0032*LW,0.))*uExp),W); Y+=(Y-sh)*.6; float gh=dot(aces(scene(uv-vec2(.011,0.))*uExp),W); Y+=(Y-gh)*.07; // realce de borde típico de cinta
        float ph=(vn(vec2(vUv.y*3.,uTime*.6))-.5)*.35; ch=ch*cos(ph)+cross(vec3(.57735),ch)*sin(ph); ch+=(vec3(vn(vec2(vUv.x*38.,ln*.35+fr*9.)),vn(vec2(vUv.x*34.+9.,ln*.3-fr*7.)),vn(vec2(vUv.x*36.+4.,ln*.33+fr*5.)))-.5)*(.085-.05*Y); col=Y+ch*.62; // color lavado y sucio, como tercera copia
        col=mix(col,vec3(Y),.35*uSan); col*=mix(vec3(1.),uTint,.8); col=mix(col,vec3(Y)*uTint,.18); col=col/(1.+.16*col); // las luces se queman suave
        if(uBW>.01){ float g=smoothstep(.02,.72,Y); col=mix(col,vec3(g*1.12),uBW); }
        col*=1.-.26*smoothstep(.15,.7,r2)*(1.+uSan*.7); col=col*.9+vec3(.046,.05,.042)*(1.-.3*uBW); // negros lechosos
        if(uHide>.5){ float s=smoothstep(.13,.22,abs(fract(vUv.y*7.)-.5)); float w=smoothstep(.36,.3,abs(vUv.x-.5))*smoothstep(.45,.4,abs(vUv.y-.53)); col*=s*w*.95; }
        float gr=h2(floor(gl_FragCoord.xy*720./uRes.y)*.7+fract(uTime*7.13)*917.), g2=vn(vec2(vUv.x*300.,ln*1.3+fr*17.)); col+=((gr-.5)*.05+(g2-.5)*.1)*(1.35-.9*Y)*(1.+uGl*2.+uSan);
        col+=step(.9986,h1(floor(vUv.x*42.+h1(ln)*9.)*12.9898+ln*78.233+mod(fr,97.)*3.117))*.4*(.35+uGl*3.); // drop-outs
        col+=trk*vec3(g2*.6); col+=smoothstep(.93,.965,tr)*(1.-trk)*step(.2,h1(floor(uTime*.045)+3.))*step(.8,g2)*.3; { float cy=fract(uTime*.021+.3), cs=step(.55,h1(floor(uTime*.021+.3)+9.)); col+=cs*smoothstep(.006,0.,abs(vUv.y-cy-(vn(vec2(vUv.x*9.,fr))-.5)*.004))*(.25+.5*g2); } col=mix(col,vec3(gr),hsw*.4);
        float sn=h2(vec2(floor(vUv.x*uRes.x*.5),ln)+fract(uTime*3.7)*511.); col=mix(col,vec3(sn*.85+.05),uSt);
        if(uRew>.01){ float b=step(.62,vn(vec2(vUv.y*9.+uTime*13.,fr))); col=mix(col,vec3(Y)*.8,.6*uRew); col+=b*step(.4,h2(vec2(floor(vUv.x*90.),ln+fr)))*.75*uRew; }
        col*=.97+.04*sin(vUv.y*3.14159*2.*240.); col*=1.+.02*sin(vUv.y*9.-uTime*5.); col*=1.-.05*h1(fr);
        col=col*uFade*uDark+uFlashW; if(uAR>0.){ float e=abs(vUv.x-.5+wob*.35)*asp/uAR; col*=smoothstep(.5,.4955,e); } gl_FragColor=vec4(pow(max(col,0.),vec3(1./1.12)),1.); }`,
    { t: v(null), tD: v(null), tA: v(null), tB: v(null), uRe: v(new THREE.Matrix4()), uRes: v(new THREE.Vector2()), uGl: v(0), uSt: v(0), uRew: v(0), uBW: v(0), uBlur: v(0.5), uFlashW: v(0), uHide: v(0), uExp: v(1.25), uFade: v(1), uSan: v(0), uDark: v(1), uCrt: v(1), uAR: v(0), uCer: v(0), uAB: v(new THREE.Vector2()), uTint: v(new THREE.Color(0.86, 0.98, 1.1)) });
    this.u = this.mV.uniforms; this.prev = new THREE.Matrix4(); this.vp = new THREE.Matrix4();
    // Reflejo planar del suelo
    this.refl = rt({ depthBuffer: true }); this.rc = new THREE.PerspectiveCamera(); this.refM = { value: new THREE.Matrix4() };
    this.q = { ao: true, refl: true, ssr: true }; this.v3 = new THREE.Vector3();
  }
  size(w, h, aa = 0) {
    if (this.main.samples !== aa) { this.main.samples = aa; this.main.dispose(); }
    this.w = w; this.h = h; this.main.setSize(w, h); const a = (t, k) => t.setSize(Math.max(2, (w * k) | 0), Math.max(2, (h * k) | 0)); a(this.ao, 0.5); a(this.b1, 0.25); a(this.b2, 0.25); a(this.refl, 0.4);
    this.mAO.uniforms.uRes.value.set(this.ao.width, this.ao.height); this.u.uRes.value.set(w, h);
  }
  /** Hasta dos haces de luz visibles este cuadro: { p, d, k, c } en coordenadas del mundo */
  haces(L, cam) { const A = this.mAO.uniforms, v = this.v3; for (let i = 0; i < 2; i++) { const h = L[i]; if (!h || h.k < 0.001) { A.uHP.value[i].w = 0; continue; } v.copy(h.p).applyMatrix4(cam.matrixWorldInverse); A.uHP.value[i].set(v.x, v.y, v.z, h.k); v.copy(h.d).transformDirection(cam.matrixWorldInverse); A.uHD.value[i].set(v.x, v.y, v.z, h.c); } }
  pass(m, to) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); }
  reflect(scene, cam, hide) {
    const c = this.rc, p = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld), e = cam.matrixWorld.elements;
    const f = new THREE.Vector3(-e[8], e[9], -e[10]), up = new THREE.Vector3(e[4], -e[5], e[6]);
    c.position.set(p.x, -p.y, p.z); c.up.copy(up); c.lookAt(p.x + f.x, -p.y + f.y, p.z + f.z); c.updateMatrixWorld(); c.projectionMatrix.copy(cam.projectionMatrix); c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    this.refM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    const vis = hide.map((o) => o.visible); hide.forEach((o) => (o.visible = false)); const au = this.r.shadowMap.autoUpdate; this.r.shadowMap.autoUpdate = false;
    this.r.setRenderTarget(this.refl); this.r.clear(); this.r.render(scene, c); this.r.shadowMap.autoUpdate = au; hide.forEach((o, i) => (o.visible = vis[i]));
  }
  render(scene, cam, dt, frozen) {
    this.time.value += dt; const A = this.mAO.uniforms;
    if (!frozen) {
      this.r.setRenderTarget(this.main); this.r.clear(); this.r.render(scene, cam);
      A.tD.value = this.main.depthTexture; A.uIP.value.copy(cam.projectionMatrixInverse); A.uCW.value.copy(cam.matrixWorld); A.uAO.value = this.q.ao ? 1 : 0; A.tC.value = this.main.texture; A.uPj.value.copy(cam.projectionMatrix); if (!this.q.ssr) A.uSSR.value = 0; this.pass(this.mAO, this.ao);
      { const S = scene.userData.suave; if (S && S.listo(cam, this.main.depthTexture, this.ao.width, this.ao.height)) { this.r.setRenderTarget(this.ao); this.r.render(S.sc, cam); } const e = cam.projectionMatrix.elements; this.u.uAB.value.set(e[10], e[14]); }
      this.mBr.uniforms.t.value = this.main.texture; this.mBr.uniforms.px.value.set(1 / this.w, 1 / this.h); this.pass(this.mBr, this.b1);
      this.mBl.uniforms.t.value = this.b1.texture; this.mBl.uniforms.px.value.set(1 / this.b1.width, 0); this.pass(this.mBl, this.b2); this.mBl.uniforms.t.value = this.b2.texture; this.mBl.uniforms.px.value.set(0, 1 / this.b1.height); this.pass(this.mBl, this.b1);
      this.vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.u.uRe.value.copy(this.vp).invert().premultiply(this.prev); this.prev.copy(this.vp);
    } else this.u.uRe.value.identity();
    this.u.t.value = this.main.texture; this.u.tD.value = this.main.depthTexture; this.u.tA.value = this.ao.texture; this.u.tB.value = this.b1.texture; this.pass(this.mV, null);
  }
}
