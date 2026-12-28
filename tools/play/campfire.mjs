import {launch,boot} from './lib.mjs';
const b=await launch();const ok=(l,v)=>console.log(v?'OK  ':'FAIL',l);
for(const [x,stage,shot] of [[16080,36,'r0.png'],[180,8,'r1.png']]){
const p=await boot(b,5191,{cls:'assassin',level:22,stage,store:{'-hero-name':'M','-has-weapon':'1','-dodge-tip':'1','-lost':'{"x":2900,"gold":300}','-shadows':'{"owned":["gradul"],"equipped":"gradul"}'}});
await p.evaluate(x=>{S.heroX=x;S.positionWorld()},x);await p.waitForTimeout(2500);
await p.evaluate(()=>{S.closePanel?.();const m=S.enemies.filter(e=>e.behaviour!=='boss'&&e!==S.ownShadow?.enemy);window.M=m;window.D=m.slice(0,20);for(const e of D){e.alive=false;e.respawnAt=S.time.now+1e7;e.node.setVisible(false)}m[25].hp=1;const B=S.enemies.find(e=>e.kind==='tarren');B.alive=false;B.respawnAt=S.time.now+1e7;window.B=B;S.makeEnemy('kethum',3000,{hp:5,scale:.6,splitChild:true});S.hp=20;window.N=S.enemies.length});
ok('mygtukas',await p.evaluate(()=>S.contextKind()==='interact'));await p.keyboard.press('j');await p.waitForTimeout(500);await p.screenshot({path:shot});
ok('gyvybes',await p.evaluate(()=>S.hp===S.heroMaxHp()));ok('mobai atgijo',await p.evaluate(()=>D.every(e=>e.alive&&e.hp===e.maxHp&&e.node.active)&&M[25].hp===M[25].maxHp));
ok('skilelis dingo, seselis liko',await p.evaluate(()=>S.enemies.length===N-1&&!!S.ownShadow?.enemy.alive));console.log(p.errs);await p.close()}
await b.close();
