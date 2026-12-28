'use strict';
/* Sonido sintetizado con WebAudio + copiloto por voz del navegador */
class Sound{
  constructor(){this.ctx=null;this.vol=store.get('vol',.7);this.voice=store.get('voz',true)}
  start(){if(this.ctx){this.ctx.resume();return}try{const A=this.ctx=new(window.AudioContext||window.webkitAudioContext)();const out=this.out=A.createGain();out.gain.value=this.vol;const cp=A.createDynamicsCompressor();out.connect(cp).connect(A.destination);
      const nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=nb;
      const noise=(type,f,Q)=>{const s=A.createBufferSource();s.buffer=nb;s.loop=true;const b=A.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=Q;const g=A.createGain();g.gain.value=0;s.connect(b).connect(g).connect(out);s.start(0,Math.random());return{b,g}};
      const re=new Float32Array(24),im=new Float32Array(24);[0,.5,1,.35,.8,.25,.55,.2,.42,.16,.3,.12,.22,.1,.15,.08,.1,.06].forEach((v,i)=>im[i]=v);const pw=A.createPeriodicWave(re,im);
      const sh=A.createWaveShaper(),c=new Float32Array(512);for(let i=0;i<512;i++){const x=i/256-1;c[i]=Math.tanh(x*2.6)}sh.curve=c;const lp=this.lp=A.createBiquadFilter();lp.type='lowpass';lp.Q.value=2;const eg=this.eg=A.createGain();eg.gain.value=0;
      this.os=[1,.5,1.006].map((k,i)=>{const o=A.createOscillator();o.setPeriodicWave(pw);const g=A.createGain();g.gain.value=[.4,.45,.22][i];o.connect(g).connect(sh);o.start();return{o,k}});sh.connect(lp).connect(eg).connect(out);
      this.turbo=noise('bandpass',5200,7);this.grav=noise('bandpass',700,.7);this.skid=noise('bandpass',1500,1.1);this.wind=noise('lowpass',420,.4);this.rain=noise('highpass',2600,.3);this.water=noise('lowpass',1100,.5)}catch(e){this.ctx=null}}
  setVol(v){this.vol=v;store.set('vol',v);if(this.out)this.out.gain.value=v}
  update(p,env,on){if(!this.ctx)return;const t=this.ctx.currentTime,S=(q,v,k=.05)=>q.setTargetAtTime(v,t,k);if(!on){for(const n of[this.eg,this.turbo.g,this.grav.g,this.skid.g,this.wind.g,this.water.g])S(n.gain,0,.08);S(this.rain.g.gain,env.rain?.03:0,.3);return}
    const E=p.S.eng||0,f=p.rpm/60*[2,2,1.25,6.5][E];for(const o of this.os)S(o.o.frequency,f*o.k,.02);S(this.lp.frequency,380+p.thr*2300+p.rpm*.22,.05);S(this.eg.gain,(.1+p.thr*.13+p.rpm/8000*.05)*[1,1,1.35,.2][E],.04);
    S(this.turbo.b.frequency,2600+p.rpm*.55);S(this.turbo.g.gain,E==3?.012+p.thr*.03:p.thr*Math.max(0,p.rpm-3500)/4500*(E==1?.12:E==2?.06:.035));if(E==1&&this.pt>.7&&p.thr<.2&&p.rpm>3800)this.burst(5200,.2,.3,'bandpass');this.pt=p.thr;
    let sl=0,off=0,g=0;for(const w of p.wh)if(w.on){sl=Math.max(sl,w.slip);g++;if(w.surf==1)off=1}const sp=p.speed;S(this.grav.g.gain,g/4*Math.min(1,sp/30)*(off?.24:.17));S(this.grav.b.frequency,360+sp*18+off*200);S(this.skid.g.gain,sl*Math.min(1,sp/12)*.15);S(this.skid.b.frequency,1100+sl*700);S(this.wind.g.gain,Math.min(1,sp*sp/2000)*.2);S(this.rain.g.gain,env.rain?.035:0);S(this.water.g.gain,Math.min(1,p.splash/14)*.6);
    if(p.shifted>0&&p.thr>.4)this.burst(1800,.12,.12,'bandpass');p.shifted=0}
  burst(f,g,d,type='lowpass'){if(!this.ctx)return;const A=this.ctx,t=A.currentTime,s=A.createBufferSource();s.buffer=this.nb;const b=A.createBiquadFilter();b.type=type;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(Math.max(60,f*.25),t+d);const q=A.createGain();q.gain.setValueAtTime(g,t);q.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(q).connect(this.out);s.start(t,Math.random());s.stop(t+d+.05)}
  hit(k){this.burst(500+k*500,.25+k*.6,.28+k*.2)}
  beep(f,d=.16){if(!this.ctx)return;const A=this.ctx,t=A.currentTime,o=A.createOscillator(),g=A.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(this.out);o.start(t);o.stop(t+d)}
  say(s){if(!this.voice||this.vol<=0||!window.speechSynthesis)return;try{const u=new SpeechSynthesisUtterance(s);u.lang='es-MX';const v=speechSynthesis.getVoices().find(v=>/^es[-_](MX|US|419)/i.test(v.lang))||speechSynthesis.getVoices().find(v=>/^es/i.test(v.lang));if(v)u.voice=v;u.rate=1.35;u.volume=Math.min(1,this.vol+.2);if(speechSynthesis.pending)speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
  hush(){try{speechSynthesis.cancel()}catch(e){}}
}
