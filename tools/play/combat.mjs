import {launch,boot} from './lib.mjs';
const b=await launch();
const p=await boot(b,5191,{level:14,stage:10,virtual:true});
const step=n=>p.evaluate(n=>window.__step(n),n);
await p.evaluate(()=>{for(const e of S.enemies)if(e.kind!=='kethtar'){e.alive=false;e.node.setVisible(false)}S.heroX=3790;});
await step(30);
await p.evaluate(()=>S.jump());await step(15);const y1=await p.evaluate(()=>S.heroY);await p.evaluate(()=>S.jump());await step(12);
console.log('double',y1,await p.evaluate(()=>[S.heroY,S.airJumps]));await p.screenshot({path:'c-jump.png'});await step(80);
for(let i=0;i<20&&!await p.evaluate(()=>!!S.bossArena);i++){await p.evaluate(()=>{S.contextAction();S.keys.add('right')});await step(10)}
await p.evaluate(()=>S.keys.clear());await step(500);
console.log('arena',await p.evaluate(()=>S.bossArena?.kind));
for(let i=0;i<3;i++){await p.evaluate(()=>{const k=S.enemies.find(e=>e.kind==='kethtar'&&e.alive);S.heroX=k.x-70;S.facing=1;S.contextAction()});await step(12);await p.screenshot({path:`c-combo${i}.png`});await step(30)}
let parried=false;
for(let i=0;i<600&&!parried;i++){await p.evaluate(()=>{S.hp=S.heroMaxHp();const k=S.enemies.find(e=>e.kind==='kethtar'&&e.alive);if(k.bossMode!=='chops')S.heroX=k.x-70;else{const t=S.time.now-k.bossModeAt;if(t>480&&t<2000&&S.time.now>=S.parryReadyAt)S.parry()}});await step(4);parried=await p.evaluate(()=>!!S.parried)}
console.log('parried',parried);await step(6);await p.screenshot({path:'c-parry.png'});
const hp0=await p.evaluate(()=>S.parried?.hp);
await p.evaluate(()=>{window.F=S.parried;S.contextAction()});
for(const [n,name] of [[22,'c-fin1'],[35,'c-fin2']]){await step(n);await p.screenshot({path:name+'.png'})}
await step(60);await p.screenshot({path:'c-after.png'});
console.log('dmg',hp0,await p.evaluate(()=>[F.hp,F.bossMode,!!S.finisher,S.heroSprite.anims.currentAnim?.key]),p.errs);
await b.close();
