import {launch,boot} from './lib.mjs';
const b=await launch();
const p=await boot(b,5191,{level:20,stage:20,virtual:true});
await p.evaluate(async()=>{const c=await import('/src/game/checkpoints.ts');Object.keys(localStorage).filter(k=>k.startsWith('in-the-shadows-step-a')).forEach(x=>localStorage.removeItem(x));for(const [a,v] of c.checkpointEntries(c.CHECKPOINTS.find(c=>c.id==='shovei'),'Marius'))localStorage.setItem(a,v);S.save=()=>{};window.__game.scene.stop('step-a');window.__game.scene.start('step-a')});
const step=n=>p.evaluate(n=>window.__step(n),n);
for(let i=0;i<100&&!await p.evaluate(()=>window.__game.scene.getScene('step-a').enemies?.some(e=>e.kind==='shovei'));i++)await step(5);
await p.evaluate(()=>{window.S=window.__game.scene.getScene('step-a');S.save=()=>{};S.auto=false;S.closePanel();S.heroX=14860;S.heroY=0;S.positionWorld()});
await step(240);
for(let i=0;i<60&&!await p.evaluate(()=>!!S.bossArena);i++){await p.evaluate(()=>{if(S.nearestGate())S.contextAction();else S.keys.add('right')});await step(5)}
await p.evaluate(()=>S.keys.clear());
const B="S.enemies.find(e=>e.kind==='shovei')";
console.log('arena',await p.evaluate(()=>S.bossArena?.kind));
for(let i=0;i<80&&await p.evaluate(()=>S.transitioning);i++)await step(5);
await step(30);await p.screenshot({path:'u-intro.png'});
const seen=new Set();
const watch=async n=>{for(let i=0;i<n;i++){
  const s=await p.evaluate(`(()=>{const u=${B};S.invulnUntil=S.time.now+1000;if(u.bossMode==='idle')S.heroX=u.x-90;return [u.bossMode,u.sprite.texture.key,u.sprite.frame.name,S.umbrakh.phase]})()`);
  const key=s[3]+':'+s[0]+':'+s[1];
  const want=s[0]==='move'?Number(s[2])>=2:true;
  if(want&&!seen.has(key)){seen.add(key);await p.screenshot({path:`u-${seen.size}-${s[3]}-${s[1]}.png`});}
  await step(4)}};
await watch(260);
for(const ph of [2,3]){await p.evaluate(`(()=>{const u=${B};u.bossMode='idle';S.heroX=u.x-90;S.damageEnemy(u,1e9)})()`);await watch(420);console.log('phase',await p.evaluate(`[S.umbrakh.phase,${B}.hp,${B}.maxHp]`))}
const parry=await p.evaluate(`(()=>{const u=${B};S.parrySuccess(u);return u.bossMode})()`);await step(20);await p.screenshot({path:'u-parry.png'});await step(150);
await p.evaluate(`(()=>{const u=${B};u.bossMode='idle';S.damageEnemy(u,1e9)})()`);await step(90);await p.screenshot({path:'u-death1.png'});await step(70);await p.screenshot({path:'u-death2.png'});await step(700);
console.log(parry,await p.evaluate(`[${B}.alive,S.defeatedBosses.includes('shovei'),S.bossArena?.kind??null,Math.round(S.heroX)]`));
console.log([...seen].join('\n'));console.log(p.errs);
await b.close();
