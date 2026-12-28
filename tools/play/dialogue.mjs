import {launch,boot} from './lib.mjs';const b=await launch();const ok=(l,v)=>console.log(v?'OK  ':'FAIL',l);
const p=await boot(b,5191,{cls:'assassin',level:8,stage:0,vp:{width:1280,height:720},store:{'-dodge-tip':'1'}});const ev=(f,a)=>p.evaluate(f,a);
const cnt=()=>ev(()=>S.sheet.classList.contains('hidden')?'x':document.querySelector('.pn-dialogue-count')?.textContent);
const go=async()=>{await ev(()=>{S.closePanel();S.heroX=S.npcNamed('Taroth').x-20;S.positionWorld()});await p.waitForTimeout(700);await p.keyboard.press(' ');await p.waitForTimeout(500)};
await go();console.log(await cnt());await p.screenshot({path:'d0.png'});await p.keyboard.press(' ');await p.waitForTimeout(250);const c=await cnt();ok('J '+c,/^2/.test(c));await p.keyboard.press('Enter');await p.waitForTimeout(250);console.log(await cnt());const st=await ev(()=>S.questStage+'/'+S.questProgress);
for(let i=0;i<9&&await cnt()!=='x';i++){await p.keyboard.press(' ');await p.waitForTimeout(250)}ok('tarpas uzbaigia',await cnt()==='x');console.log(st,await ev(()=>S.questStage+'/'+S.questProgress+' pend '+S.pendingClaims.length+' y '+S.grounded));
await p.waitForTimeout(500);await go();await p.keyboard.press('Escape');ok('Esc',await cnt()==='x');
await go();const t=p.locator('.pn-dialogue p');if(await cnt()!=='x'){const a=await cnt();await t.click();await p.waitForTimeout(200);ok('paspaudimas ant teksto '+a+' -> '+await cnt(),a!==await cnt())}
await p.waitForTimeout(500);await ev(()=>{S.closePanel()});await p.keyboard.press('w');await p.waitForTimeout(60);ok('sokti veikia',await ev(()=>!S.grounded));console.log(p.errs);
const m=await boot(b,5191,{cls:'mage',level:8,stage:0,store:{'-dodge-tip':'1'}});await m.evaluate(()=>{S.heroX=S.npcNamed('Taroth').x-20;S.positionWorld()});await m.waitForTimeout(700);await m.keyboard.press(' ');await m.waitForTimeout(500);await m.screenshot({path:'d1.png'});await b.close();
