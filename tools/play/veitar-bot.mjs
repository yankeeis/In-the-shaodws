import {launch,boot} from './lib.mjs';const b=await launch();const [,,cls,missS='0.5',levels='24',runs='5',still='0']=process.argv;
for(const lv of levels.split(',').map(Number)){let w=0,left=[],secs=[];const n=+runs;for(let k=0;k<n;k++){const p=await boot(b,5191,{cls,level:lv,stage:20,virtual:true});
await p.evaluate(async([lv])=>{const c=await import('/src/game/checkpoints.ts');Object.keys(localStorage).filter(k=>k.startsWith('in-the-shadows-step-a')).forEach(x=>localStorage.removeItem(x));const cp={...c.CHECKPOINTS.find(c=>c.id==='veitar'),level:lv};for(const [a,v] of c.checkpointEntries(cp,'Marius'))localStorage.setItem(a,v);S.save=()=>{};window.__game.scene.stop('step-a');window.__game.scene.start('step-a')},[lv]);
const r=await p.evaluate(async([miss0,still])=>{let n=0;const step=(k)=>{__step(k)};while(n++<400&&!window.__game.scene.getScene('step-a').enemies.some(e=>e.kind==='veitar'))step(5);window.S=window.__game.scene.getScene('step-a');S.save=()=>{};S.render=()=>{};window.__game.scene.render=()=>{};
S.auto=false;S.closePanel();S.elixirCount=3;S.heroX=1660;S.heroY=0;S.positionWorld();for(let i=0;i<120;i++)step(2);S.lastCombatAt=-100000;S.hp=S.heroMaxHp();n=0;while(!S.bossArena&&n++<200){step(5);if(S.nearestGate())S.contextAction()}while((S.transitioning||S.time.now<S.bossIntroUntil)&&n++<900)step(5);
if(!S.bossArena)return [-1,0,0];const B=S.enemies.find(e=>e.kind==='veitar');let dec='',miss=false,lastW=null,wm=false;const t=S.time.now;let low=B.hp;for(let i=0;i<9000;i++){if(S.hp>0&&B.alive)low=B.hp;step(2);const d=B.x-S.heroX,m=B.bossMode,el=S.time.now-B.bossModeAt;const key=m+B.bossModeAt;if(key!==dec){dec=key;miss=Math.random()<miss0}
S.keys.clear();
if(!still){
if(!miss&&m==='thrust-tele'&&el>(B.phase2?520:660))S.dodge(d>0?-1:1);
const wv=S.waves.find(w=>w.letters&&!w.hit&&(S.heroX-w.x)*w.dir>0&&Math.abs(S.heroX-w.x)<80);if(wv&&wv!==lastW){lastW=wv;wm=Math.random()<miss0}if(wv&&!wm&&S.grounded)S.jump();
const hold=m==='name'&&!miss&&el>200;const calm=['idle','tired','name','approach','wave-tele','charge'].includes(m);
if(calm&&!hold&&Math.abs(d)>S.attackRange()-12&&S.grounded)S.keys.add(d>0?'right':'left');
if(!hold&&S.nearestEnemy(S.attackRange())&&Math.random()<.05)S.contextAction();
if(!hold&&m==='tired'&&Math.random()<.03)S.useSkill(Math.floor(Math.random()*3));
if(S.hp<S.heroMaxHp()*.35&&S.elixirCount>0&&Math.random()<.05)S.useElixir();}
if(!B.alive)return [1,S.hp/S.heroMaxHp(),(S.time.now-t)/1000];if(S.hp<=0)return [0,low/B.maxHp,(S.time.now-t)/1000]}return [0,low/B.maxHp,(S.time.now-t)/1000]},[+missS,+still]);w+=r[0]===1?1:0;secs.push(Math.round(r[2]));if(r[0]!==1)left.push(r[0]<0?'neįėjo':Math.round(r[1]*100));await p.close()}
console.log(cls,'lvl',lv,`${w}/${n}`,'bosui liko %',left.join(','),'trukmė s',secs.join(','))}
await b.close();
