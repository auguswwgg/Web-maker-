// Usage: node playtest.js <game.html> <outdir> [seconds]
// Loads the game headless, presses keys, records page errors, saves screenshots.
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const [,,file,out='playtest-out',secs='2']=process.argv;fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];
p.on('pageerror',e=>errs.push('pageerror: '+e.message));p.on('console',m=>m.type()==='error'&&errs.push('console: '+m.text()));
const local=process.env.THREE_LOCAL;if(local)await p.route('**/three.min.js',r=>r.fulfill({path:local,contentType:'text/javascript'}));
await p.goto('file://'+path.resolve(file));await p.waitForTimeout(2000);await p.screenshot({path:out+'/0-title.png'});
const go=await p.$('#go');if(go)await go.click();const ms=+secs*1000;
const steps=[['walk',['KeyW']],['sprint-left',['ShiftLeft','KeyA']],['swap',['Tab']],['enter-car',['KeyE']],['drive',['KeyW','KeyD']]];
for(const [i,[name,keys]] of steps.entries()){for(const k of keys)await p.keyboard.down(k);await p.waitForTimeout(ms);for(const k of keys)await p.keyboard.up(k);await p.screenshot({path:`${out}/${i+1}-${name}.png`})}
const hud=await p.evaluate(()=>({cash:document.getElementById('cash')?.textContent,who:document.getElementById('who')?.textContent}));
const uniq=[...new Set(errs)];console.log(JSON.stringify({errors:uniq,errorCount:errs.length,hud,shots:fs.readdirSync(out)},null,2));
await b.close();process.exit(uniq.length?1:0)})();
