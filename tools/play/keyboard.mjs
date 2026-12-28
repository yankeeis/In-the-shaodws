import {launch,boot} from './lib.mjs';const b=await launch();const ok=(l,v)=>console.log(v?'OK  ':'FAIL',l);
for(const cls of ['assassin','archer','mage']){const p=await boot(b,5191,{cls,level:8,stage:8,vp:{width:1280,height:720},store:{'-has-weapon':'1','-dodge-tip':'1'}});const ev=(f,a)=>p.evaluate(f,a);
await ev(()=>{for(const e of S.enemies){e.alive=false;e.respawnAt=1e12;e.node.setVisible(false)}const e=window.E=S.enemies.find(e=>e.kind==='shoilk');e.alive=true;e.respawnAt=0;e.hp=e.maxHp=1e6;e.damage=1;e.node.setVisible(true);S.heroX=2600;e.x=e.homeX=2650;S.positionWorld();S.hp=1e6;S.heroCritChance=()=>0;S.heroMaxHp=()=>1e6});await p.waitForTimeout(400);
const hit=async f=>{await p.waitForTimeout(900);await ev(()=>{E.hp=1e6;S.comboStep=0;S.comboAt=0;E.x=S.heroX+50});await f();await p.waitForTimeout(900);return ev(()=>1e6-E.hp)};
const t=await hit(async()=>{await p.keyboard.down(' ');await p.waitForTimeout(40);await p.keyboard.up(' ')});ok(cls+' ctrl '+t,t>0);
const m=await hit(async()=>{await p.mouse.move(640,300);await p.mouse.down();await p.waitForTimeout(40);await p.mouse.up()});ok(cls+' pele '+m,m>0);
if(cls==='archer'){const h=await hit(async()=>{await p.keyboard.down(' ');await p.waitForTimeout(750);await p.keyboard.up(' ')});ok('laikymas '+h,h===2*t)}
const x=await ev(()=>S.heroX);await p.keyboard.down(' ');await p.keyboard.down('d');await p.waitForTimeout(400);await p.keyboard.up('d');await p.keyboard.up(' ');ok('tarpas+d eina',await ev(x=>S.heroX>x+20,x));
await p.keyboard.press('Control');await p.waitForTimeout(50);ok('ctrl nieko',await ev(()=>S.grounded));await p.keyboard.press('w');await p.waitForTimeout(50);ok('w soka',await ev(()=>!S.grounded));console.log(p.errs);await p.close()}
await b.close();
