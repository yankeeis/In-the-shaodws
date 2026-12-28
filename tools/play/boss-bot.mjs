import {launch,boot} from './lib.mjs';
const [,,cls,up='3']=process.argv;const b=await launch();
const names='kethtar orunash dulzigra gradul umgra nashvei oruzi shovei'.split(' ');
const list=[['orunash',5,9],['gradul',10,15],['nashvei',15,23],['shovei',20,31]];
for(const [k,lv,stage] of list){
 const done=JSON.stringify(k==='tarren'?names:names.slice(0,names.indexOf(k)));
 const p=await boot(b,5191,{cls,level:lv,stage,virtual:true,store:{'-hero-name':'M','-has-weapon':'1','-dodge-tip':'1','-bosses':done,'-boss-rewards':done,'-shadows':'{"owned":[],"equipped":null}'}});
 const r=await p.evaluate(async([k,lv,up])=>{const L=await import('/src/game/locations.ts');const gate=L.BOSS_LOCATIONS.find(g=>g.kind===k);window.__game.scene.render=()=>{};
  const tier=[1,3,5,8,12,16,20].filter(x=>x<=lv).length;for(const sl of ['weapon','armor','boots','hood','ring','amulet']){if(sl==='ring'&&lv<3||sl==='amulet'&&lv<5)continue;const id='bot-'+sl;S.gear.owned.push({id,slot:sl,tier,upgrade:up});S.gear.equipped[sl]=id}
  S.hp=S.heroMaxHp();S.elixirCount=5;S.heroX=gate.arenaFromX-25;S.positionWorld();S.keys.add('right');
  let n=0;while(!S.bossArena&&n++<120){__step(10)}S.keys.clear();if(!S.bossArena)return 'neiejo '+S.heroX;
  while((S.transitioning||S.time.now<S.bossIntroUntil)&&n++<400)__step(5);
  const e=S.enemies.find(e=>e.kind===k);S.auto=true;const t=S.time.now;let min=1;let hit=0,big=0;const o=S.floating.bind(S);S.floating=(...a)=>{if(/^-\d/.test(a[2])){hit++;big=Math.max(big,-a[2])}return o(...a)};
  for(let i=0;i<2400;i++){__step(5);S.auto=true;min=Math.min(min,S.hp/S.heroMaxHp());
   if(!e.alive)return `laimi ${((S.time.now-t)/1000).toFixed(0)}s min ${(min*100).toFixed(0)}% elix ${5-S.elixirCount} smugiu ${hit} did ${big}/${S.heroMaxHp()}`;
   if(S.hp<=0)return `MIRE ${((S.time.now-t)/1000).toFixed(0)}s bosas ${(e.hp/e.maxHp*100).toFixed(0)}% elix ${5-S.elixirCount} did ${big}/${S.heroMaxHp()}`}
  return 'laikas';},[k,lv,+up]);
 console.log(cls,'+'+up,k,'L'+lv,r,p.errs.slice(0,2).join());await p.close();}
await b.close();
