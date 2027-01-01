import {launch,boot} from './lib.mjs';
const b=await launch();
const p=await boot(b,5191,{level:14,stage:10,virtual:true});
const step=n=>p.evaluate(n=>window.__step(n),n);
await p.evaluate(()=>{for(const e of S.enemies)if(e.kind!=='kethtar'){e.alive=false;e.node.setVisible(false)}S.heroX=3790;});
await step(30);
for(let i=0;i<20&&!await p.evaluate(()=>!!S.bossArena);i++){await p.evaluate(()=>{S.contextAction();S.keys.add('right')});await step(10)}
await p.evaluate(()=>S.keys.clear());await step(500);
const K="S.enemies.find(e=>e.kind==='kethtar')";
const seen=new Set();
for(let i=0;i<500&&seen.size<5;i++){
  const s=await p.evaluate(`(()=>{const k=${K};if(k.bossMode!=='move')S.heroX=k.x-70;return [k.bossMode,k.sprite.texture.key,S.time.now-k.bossModeAt,!!S.axe,S.hp]})()`);
  const [mode,key,t,axe]=s;
  const want={'kethtar-double':730,'kethtar-heavy':700,'kethtar-slam':1050,'kethtar-throw':1100,'kethtar-stuck':600}[key];
  if(want&&t>=want&&!seen.has(key)){seen.add(key);await p.screenshot({path:`k-${key}.png`});}
  await step(3);
}
console.log('seen',[...seen],await p.evaluate(()=>[S.hp,S.heroMaxHp()]));
const got={};
for(const move of ['kethtar-double','kethtar-throw']){
  for(let i=0;i<1500&&!got[move];i++){
    const r=await p.evaluate(([move,K])=>{const k=eval(K);const key=k.sprite.texture.key;
      if(k.bossMode==='idle')S.heroX=k.x-(k.chopReady%6===4?220:70);
      if(k.bossMode==='move'&&key===move){S.facing=k.x>S.heroX?1:-1;const t=S.time.now-k.bossModeAt;
        const near=move==='kethtar-double'?t>500&&t<700:S.axe&&!S.axe.parried&&Math.abs(S.axe.x-S.heroX)<90;
        if(near&&S.time.now>=S.parryReadyAt)S.parry()}
      return [k.bossMode,key,S.kethtarParries]},[move,K]);
    if(r[0]==='parried'){got[move]=r[2];await step(40);await p.screenshot({path:`k-par-${move}.png`})}else await step(3);
  }
  await step(400);
}
console.log('parried',got);
await p.evaluate(`(()=>{const k=${K};S.damageEnemy(k,1e7)})()`);
console.log('endless',await p.evaluate(`(()=>{const k=${K};return [k.alive,k.hp,k.maxHp]})()`),p.errs);
await b.close();
