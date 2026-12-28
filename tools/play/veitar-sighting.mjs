import {launch,boot} from './lib.mjs';const b=await launch();const ok=(l,v)=>console.log(v?'OK  ':'FAIL',l);
const p=await boot(b,5191,{cls:'mage',level:11,stage:17,store:{'-has-weapon':'1','-dodge-tip':'1','-hold-tip':'1','-shadow-heard':'1','-shadows':'{"owned":["gradul"],"equipped":"gradul"}'}});const ev=(f,a)=>p.evaluate(f,a);
ok('mieste nepasirodo',await ev(()=>new Promise(r=>setTimeout(()=>r(!S.sighting&&!S.sightingSeen),6500))));
await ev(async()=>{const L=await import('/src/game/locations.ts');const n=L.LOCATIONS.find(l=>l.id==='nashum-1');for(const e of S.enemies){e.alive=false;e.respawnAt=1e12;e.node.setVisible(false)}S.closePanel();S.heroX=n.spawnX+200;S.positionWorld()});
await p.waitForFunction(()=>S.sighting,null,{timeout:15000}).catch(()=>0);ok('pasirode',await ev(()=>!!S.sighting));await p.waitForTimeout(2600);await p.screenshot({path:'s0.png'});
await p.keyboard.down(await ev(()=>S.sighting.x>S.heroX?'d':'a'));await p.waitForFunction(()=>!S.sighting,null,{timeout:4000}).catch(()=>0);await p.waitForTimeout(120);await p.screenshot({path:'s1.png'});await p.keyboard.up('d');await p.keyboard.up('a');
await p.waitForTimeout(2000);ok('priejus dingo, sviesu',await ev(()=>S.sightingSeen&&!S.sighting&&localStorage['in-the-shadows-step-a-v1-veitar-seen']==='1'));await p.waitForTimeout(6000);ok('nebesikartoja',await ev(()=>!S.sighting));
const q=await boot(b,5191,{cls:'mage',level:21,stage:35,store:{'-hero-name':'Marius','-has-weapon':'1','-veitar-seen':'1'}});await q.evaluate(()=>{S.closePanel();S.heroX=16745;S.positionWorld();S.talkToVeitar()});await q.waitForTimeout(400);ok('primena',await q.evaluate(()=>document.querySelector('.pn-dialogue p').textContent.includes('Vieną naktį')));
console.log(p.errs,q.errs);await b.close();
