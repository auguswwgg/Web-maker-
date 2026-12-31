// Recorre misiones en modo automático. node auto.js estrategia ids...
const strat=process.argv[2],ids=process.argv.slice(3);(async()=>{const{b,p}=await require('./lib.js')({q:'baja',vp:{width:320,height:200}});
const r=await p.evaluate(async([strat,ids])=>{const st=+strat;const res=[];G.hold=1;let ch=[];G.auto={pick:(id,n,q)=>{const i=st%n;ch.push(q.slice(0,30)+'→'+i);return i},log:[]};
const errs=[];const oe=console.error;console.error=(...a)=>{errs.push(a.map(x=>x?.stack||x).join(' ').slice(0,500))};
await Promise.race([G.begin({sex:st%2?'m':'f',name:'Test'}),new Promise(r=>setTimeout(r,3000))]);const pump=async(n)=>{for(let i=0;i<n&&G.miRun;i++){G.tickWorld(.05);await new Promise(r=>setTimeout(r,0))}};
await new Promise(r=>setTimeout(r,50));if(G.mi.cur&&!ids.includes('m1')){G.mi.fail('x');await pump(60)}
const all=[...G.MISSIONS,...G.SIDES,...G.EVENTS,...(await import('/js/sides.js')).ASSIGN];
for(const id of ids){const d=all.find(x=>x.id===id);if(!d){res.push(id+' NO EXISTE');continue}ch=[];const L0=G.auto.log.length,t0=performance.now();if(id!=='m1'||!G.miRun)G.mi.start(d);let k=0;while(G.miRun&&performance.now()-t0<14000){await pump(1);k++}
res.push([id,G.miRun?'ATASCADA obj='+document.querySelector('#obj').innerText+' último='+G.auto.log.at(-1):'ok',G.S.done[id]===undefined?'':'done='+JSON.stringify(G.S.done[id]),'ticks '+k,(performance.now()-t0|0)+'ms','frases '+(G.auto.log.length-L0),ch.join(' | '),errs.splice(0).join(' ## ')].join('  '));if(G.miRun){G.mi.fail('x');await pump(60)}G.S.ended&&res.push('fin '+G.S.ended)}
res.push('undefined en frases: '+G.auto.log.filter(l=>/undefined|NaN|\[object/.test(l.join())).slice(0,5).join(' / '));res.push('S '+JSON.stringify({f:G.S.flags,p:G.S.pueblo,e:G.S.ejercito,t:G.S.treasury,money:G.S.money,cor:G.S.corr}));return res},[strat,ids]);console.log('ESTRATEGIA',strat+'\n'+r.join('\n'));await b.close()})()
