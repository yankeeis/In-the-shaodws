import {launch,boot} from './lib.mjs';
const b=await launch();const ok=(l,v)=>console.log(v?'OK  ':'FAIL',l);const [,,mode='shots']=process.argv;
const open=async(cls,virtual,up=1)=>{const p=await boot(b,5191,{cls,level:5,stage:9,virtual,store:{'-has-weapon':'1','-dodge-tip':'1','-bosses':'["kethtar"]','-boss-rewards':'["kethtar"]','-shadow-heard':'1'}});
await p.evaluate(up=>{for(const sl of ['weapon','armor','boots','hood','ring','amulet']){const id='bot-'+sl;S.gear.owned.push({id,slot:sl,tier:sl==='ring'||sl==='amulet'?2:3,upgrade:up});S.gear.equipped[sl]=id}S.hp=S.heroMaxHp();S.elixirCount=5;S.heroX=4180;S.auto=false;S.positionWorld();S.keys.add('right')},up);return p};
if(mode==='shots'){const p=await open('assassin',false);const ev=(f,a)=>p.evaluate(f,a);ok('Kethtar negyvas',await ev(()=>!S.enemies.find(e=>e.kind==='kethtar').alive));
await p.waitForFunction(()=>S.bossArena,null,{timeout:20000});await ev(()=>{S.keys.clear();S.heroMaxHp=()=>9999;S.hp=9999;window.B=S.enemies.find(e=>e.kind==='orunash')});
let i=0;const seen=new Set();const t0=Date.now();let half=false;while(Date.now()-t0<60000){const m=await ev(()=>B.bossMode+(B.phase2?'2':'')+(S.waves.length?'w':''));if(!seen.has(m)&&!/^idle2?$/.test(m)){seen.add(m);await p.waitForTimeout(230);await p.screenshot({path:`z${i}.png`});console.log(i++,m)}
if(!half&&seen.has('tired')){half=true;await p.waitForTimeout(1500);await ev(()=>S.damageEnemy(B,B.hp-B.maxHp*.45))}if(seen.has('tired2'))break;await p.waitForTimeout(40)}
await p.locator('.sa-auto').dispatchEvent('pointerdown');ok('auto neleidzia',await ev(()=>!S.auto));
await ev(()=>S.damageEnemy(B,1e7));await p.waitForTimeout(700);await p.screenshot({path:`z${i}.png`});console.log(i,'mirtis',p.errs);await p.close()}
else for(const cls of ['assassin','archer','mage'])for(const skill of ['stovi','geras','vidutinis']){const p=await open(cls,true);
console.log(cls,skill,await p.evaluate(skill=>{window.__game.scene.render=()=>{};S.elixirCount=5;let n=0;while(!S.bossArena&&n++<200){__step(5);if(S.nearestGate())S.contextAction()}S.keys.clear();while((S.transitioning||S.time.now<S.bossIntroUntil)&&n++<600)__step(5);const B=S.enemies.find(e=>e.kind==='orunash');const t=S.time.now;let hits=[];const h0=S.hurtHero.bind(S);S.hurtHero=a=>{const b=S.hp;h0(a);if(S.hp<b)hits.push(B.bossMode.slice(0,4)+Math.round(b-S.hp))};
const skip=skill==='geras'?0:skill==='vidutinis'?.4:1;let dec='',miss=false;
for(let i=0;i<12000;i++){__step(2);const d=B.x-S.heroX,m=B.bossMode;const key=m+B.bossModeAt;if(key!==dec){dec=key;miss=Math.random()<skip}
 if(!miss){if(m==='charge'&&Math.abs(d)<150&&d*B.chargeDir<0)S.dodge(d>0?1:-1);const w=S.waves.find(w=>w.fire&&!w.hit&&(S.heroX-w.x)*w.dir>0&&Math.abs(S.heroX-w.x)<95);if(w&&S.grounded)S.jump();if(m==='gore'&&-d*B.chargeDir>-20&&-d*B.chargeDir<160){S.dodge(Math.abs(d)<60?(d>0?1:-1):(d>0?-1:1))}}
 const safe=['tired','idle','hurt','approach'].includes(m)||skill==='stovi'||S.heroKind!=='assassin';S.keys.clear();if(safe&&Math.abs(d)>S.attackRange()-10&&S.grounded)S.keys.add(d>0?'right':'left');if(S.nearestEnemy(S.attackRange())&&safe)S.contextAction();
 if(S.hp<S.heroMaxHp()*.35&&S.elixirCount>0)S.useElixir();
 if(!B.alive)return `LAIMI ${((S.time.now-t)/1000).toFixed(0)}s hp ${(S.hp/S.heroMaxHp()*100).toFixed(0)}% elix ${5-S.elixirCount} smugiai ${hits.join(' ')}/${S.heroMaxHp()}`;if(S.hp<=0)return `MIRE ${((S.time.now-t)/1000).toFixed(0)}s bosas ${(B.hp/B.maxHp*100).toFixed(0)}% elix ${5-S.elixirCount} ${hits.join(' ')}`}return 'laikas '+B.hp/B.maxHp},skill),p.errs.slice(0,2).join());await p.close()}
await b.close();
