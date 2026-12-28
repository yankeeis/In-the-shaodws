import {launch,boot} from './lib.mjs';const b=await launch();const ok=(l,v)=>console.log(v?'OK  ':'FAIL',l);let i=0;
for(const cls of ['assassin','mage','archer']){const p=await boot(b,5191,{cls,level:8,stage:8,store:{'-has-weapon':'1','-dodge-tip':'1','-hold-tip':'1'}});const ev=(f,a)=>p.evaluate(f,a);
await ev(()=>{for(const e of S.enemies){e.alive=false;e.respawnAt=1e12;e.node.setVisible(false)}const l=S.enemies.filter(e=>e.kind==='shoilk').slice(0,2);window.E=l[0];window.F=l[1];l.forEach((e,i)=>{e.alive=true;e.respawnAt=0;e.hp=e.maxHp=1e6;e.damage=1;e.speed=0;e.node.setVisible(true);e.x=e.homeX=2740+i*50;e.attackAt=1e12});S.heroX=2600;S.positionWorld();S.hp=1e5;S.heroMaxHp=()=>1e5;S.heroCritChance=()=>0});await p.waitForTimeout(1800);
const shot=async()=>{await p.screenshot({path:`h${i++}.png`,clip:{x:0,y:380,width:390,height:120}})};
const dmg=await ev(()=>S.heroDamage());
await p.keyboard.down(' ');await p.waitForTimeout(650);await shot();await p.waitForTimeout(450);await shot();ok(cls+' ready',await ev(()=>S.heroSprite.anims.currentAnim?.key.endsWith('ready')));await ev(()=>{E.hp=F.hp=1e6});await p.keyboard.up(' ');await p.waitForTimeout(cls==='assassin'?230:150);await shot();await p.waitForTimeout(800);
console.log(cls,await ev(d=>({x:Math.round(S.heroX),facing:S.facing,E:(1e6-E.hp)/d,F:(1e6-F.hp)/d,ex:E.x}),dmg));
await ev(()=>{S.heroX=2600;S.positionWorld()});await p.waitForTimeout(700);
await p.keyboard.down(' ');await p.waitForTimeout(700);await ev(()=>{S.invulnUntil=0;S.hurtHero(500)});await p.waitForTimeout(60);ok('smugis nutraukia',await ev(()=>S.charge.source===null));await ev(()=>{E.hp=F.hp=1e6});await p.keyboard.up(' ');await p.waitForTimeout(700);ok('nepuola po nutraukimo',await ev(()=>E.hp===1e6));
await p.waitForTimeout(500);const x=await ev(()=>S.heroX);await p.keyboard.down('a');await p.waitForTimeout(100);await p.keyboard.press(' ');await p.waitForTimeout(400);await p.keyboard.up('a');ok('bakstelejus eina',await ev(x=>S.heroX<x-40,x));
const bx=await p.locator('.sa-action').boundingBox();await ev(()=>{S.heroX=2620});await p.waitForTimeout(700);await p.mouse.move(bx.x+40,bx.y+40);await p.mouse.down();await p.waitForTimeout(1000);await ev(()=>{E.hp=1e6});await p.mouse.up();await p.waitForTimeout(800);ok('mygtuku',await ev(()=>E.hp<1e6));console.log(p.errs);await p.close()}
await b.close();
