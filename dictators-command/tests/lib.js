const {chromium}=require('playwright');
module.exports=async(o={})=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const c=await b.newContext({viewport:o.vp||{width:1280,height:720},hasTouch:!!o.touch,isMobile:!!o.touch});const p=await c.newPage();p.setDefaultTimeout(o.to||45000);let up=false;
const bad=()=>{if(!up)setTimeout(()=>process.exit(3),600)};
p.on('console',m=>{if(/GPU|GL Driver|fonts|ERR_|Automatic/.test(m.text()))return;console.log('['+m.type()+']',m.text().slice(0,600));if(m.type()==='error')bad()});p.on('pageerror',e=>{console.log('ERR',(e.stack||e.message).slice(0,700));bad()});await p.route(/fonts\.g/,r=>r.abort());
const t=Date.now();await p.goto('http://127.0.0.1:8123/index.html?q='+(o.q||'baja'));await p.waitForFunction('window.ready');up=true;console.log('boot',Date.now()-t);await p.evaluate(()=>{G.fixq=1});return{b,p}}
