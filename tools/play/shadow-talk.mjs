import {launch,boot} from './lib.mjs';
const b=await launch();const ok=(l,v)=>console.log(v?'OK  ':'FAIL',l);let n=0;
const run=async(cls,gold,name,ranged)=>{const p=await boot(b,5191,{cls,level:8,stage:name?34:8,store:{'-has-weapon':'1','-dodge-tip':'1',...(name?{'-hero-name':name}:{})}});const ev=(f,a)=>p.evaluate(f,a);const shot=()=>p.screenshot({path:`k${n++}.png`});
const calm=()=>ev(()=>{for(const e of S.enemies)if(e!==S.ownShadow?.enemy){e.alive=false;e.respawnAt=1e12;e.node.setVisible(false)}});
await ev(()=>S.closePanel());await calm();await ev(g=>{S.state.gold=g;S.heroX=2900;S.invulnUntil=0;S.positionWorld()},gold);await p.waitForTimeout(300);await ev(()=>S.hurtHero(999999));await p.waitForTimeout(1500);if(!n)await shot();
ok(cls+' seselis yra',await ev(()=>!!S.ownShadow));
await ev(d=>{S.hp=S.heroMaxHp();S.heroX=S.lostGold.x-d;S.positionWorld()},ranged?240:170);await p.waitForTimeout(1200);
ok('laukia nepuola',await ev(()=>S.hp===S.heroMaxHp()&&!S.shadowHeard));
if(ranged)await p.keyboard.press('j');else await p.keyboard.down('d');await p.waitForFunction(()=>S.shadowHeard,null,{timeout:6000}).catch(()=>0);await p.keyboard.up('d');await p.waitForTimeout(500);
ok('kalba',await ev(()=>!S.sheet.classList.contains('hidden')&&S.ownShadow.enemy.hp===S.ownShadow.enemy.maxHp));
let t=[];for(let i=0;i<12;i++){if(await ev(()=>S.sheet.classList.contains('hidden')))break;t.push(await ev(()=>document.querySelector('.pn-dialogue h2').textContent+': '+document.querySelector('.pn-dialogue p').textContent));if(i===0||i===4)await shot();await p.locator('.sa-dialogue-next').dispatchEvent('pointerdown');await p.waitForTimeout(230)}
console.log(t.join('\n'));const h=await ev(()=>S.ownShadow.enemy.x);await p.waitForTimeout(2500);ok('po pokalbio puola',await ev(h=>S.hp<S.heroMaxHp()||Math.abs(S.ownShadow.enemy.x-h)>20,h));
await ev(()=>S.damageEnemy(S.ownShadow.enemy,1e7));await p.waitForTimeout(500);await shot();ok('auksas',await ev(g=>S.state.gold===g,gold));await p.waitForTimeout(600);
await ev(()=>{S.state.gold=100;S.heroX=2900;S.invulnUntil=0;S.hurtHero(999999)});await p.waitForTimeout(1600);await ev(()=>{S.heroX=S.lostGold.x-100;S.positionWorld()});await p.waitForTimeout(700);ok('antra karta nekalba',await ev(()=>S.sheet.classList.contains('hidden')&&!!S.ownShadow));
ok('issaugota',await ev(()=>localStorage['in-the-shadows-step-a-v1-shadow-heard']==='1'));console.log(p.errs);await p.close()};
await run('assassin',1000,'',false);await run('archer',0,'',true);await run('mage',500,'Marius',true);await b.close();
