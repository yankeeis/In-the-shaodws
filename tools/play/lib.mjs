const { default: pw } = await import(process.env.PLAYWRIGHT ?? '/opt/npm-tools/node_modules/playwright/index.js');
export const launch=()=>pw.chromium.launch({executablePath:process.env.CHROME??'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--enable-unsafe-swiftshader']});
const K='in-the-shadows-step-a-v1';
export async function boot(b,port,{cls='assassin',level=1,stage=0,virtual=false,vp={width:390,height:844},store={}}={}){
 const p=await b.newPage({viewport:vp});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error'&&!/ERR_/.test(m.text()))p.errs.push('c:'+m.text())});p.on('response',r=>{if(r.status()>=400)p.errs.push(r.status()+' '+r.url())});
 await p.addInitScript(([K,level,stage,store])=>{localStorage.clear();localStorage.setItem(K,JSON.stringify({level,xp:0,gold:0,wave:1,loop:1,kills:0,bossKills:0}));localStorage.setItem(K+'-quest',String(stage));localStorage.setItem(K+'-qv',window.__qv||'2');for(const k in store)localStorage.setItem(K+k,store[k]);},[K,level,stage,store]);
 await p.route('**/src/main.ts*',async r=>{const q=await r.fetch();let t=await q.text();t=t.replace('const game = new','const game = window.__game = new');await r.fulfill({response:q,body:t});});
 await p.goto(`http://localhost:${port}/`);
 await p.waitForFunction(()=>window.__game?.isBooted&&window.__game.scene.getScenes(true).length>0,null,{timeout:60000});
 await p.evaluate(async c=>{const m=await import('/src/game/session.ts');m.loadSession(240).player.heroClass=c;const g=window.__game;for(const a of g.scene.getScenes(true))g.scene.stop(a.scene.key);g.scene.start('step-a');document.querySelectorAll('.dev-panel').forEach(n=>n.remove())},cls);
 await p.waitForFunction(()=>window.__game.scene.getScene('step-a').enemies?.length>3,null,{timeout:60000});await p.waitForTimeout(400);
 await p.evaluate(v=>{window.S=window.__game.scene.getScene('step-a');if(!v)return;const g=window.__game;g.loop.stop();window.__t=g.loop.time||performance.now();const q=[];let id=1e6;window.setTimeout=(f,ms=0)=>{q.push({id:++id,at:window.__t+ms,f});return id};const ct=window.clearTimeout.bind(window);window.clearTimeout=i=>{const k=q.findIndex(e=>e.id===i);if(k>=0)q.splice(k,1);else ct(i)};
  window.__step=n=>{for(let i=0;i<n;i++){window.__t+=16.67;for(const e of q.filter(e=>e.at<=window.__t)){q.splice(q.indexOf(e),1);e.f();}g.step(window.__t,16.67);}};},virtual);
 return p;}
