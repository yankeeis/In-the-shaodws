import {launch,boot} from './lib.mjs';const b=await launch();let bad=0;
const ok=(l,v,x='')=>{if(!v)bad++;console.log(v?'OK  ':'FAIL',l,x)};
const store={'-has-weapon':'1','-dodge-tip':'1','-hold-tip':'1','-shadow-heard':'1','-veitar-seen':'1','-shadows':'{"owned":[],"equipped":null}','-talents-assassin':'[0,0,0,5,0,0,0,0,5]'};
for(const cls of ['assassin','archer','mage']){
  const p=await boot(b,5191,{cls,level:20,stage:16,store,virtual:true});
  await p.evaluate(()=>{window.__game.scene.render=()=>{};S.closePanel()});
  if(cls==='assassin')ok('seni rangai perkelti',await p.evaluate(()=>S.talents.ranks[3]===25&&S.talents.ranks[8]===11),await p.evaluate(()=>S.talents.ranks.join()));
  await p.evaluate(()=>{S.talents={ranks:Array(9).fill(0),paid:Array(9).fill(0),bonus:0,spent:0};S.state.gold=100;S.openTab('talents')});
  await p.locator('[data-talent="1"]').click();await p.locator('[data-act=plus]').click();
  ok(cls+' nemokamas rangas',await p.evaluate(()=>S.talents.ranks[1]===1&&S.state.gold===100));
  await p.evaluate(()=>{S.talents.bonus=-39;S.renderTalentsPanel()});await p.locator('[data-act=plus]').click();
  ok(cls+' pirktas uz auksa',await p.evaluate(()=>S.talents.ranks[1]===2&&S.state.gold===46),await p.evaluate(()=>S.state.gold));
  ok(cls+' issaugota',await p.evaluate(c=>JSON.parse(localStorage['in-the-shadows-step-a-v1-talents2-'+c]).ranks[1]===2,cls));
  const r=await p.evaluate(()=>{S.talents={ranks:Array(9).fill(25),paid:Array(9).fill(0),bonus:999,spent:0};S.closePanel();
    const mob=S.enemies.find(e=>e.behaviour!=='boss'&&e.x>1500);const others=S.enemies.filter(e=>e!==mob&&e.behaviour!=='boss').slice(0,3);
    for(const e of S.enemies){e.alive=false;e.respawnAt=1e15}
    const reset=()=>{for(const [i,e] of [mob,...others].entries()){e.alive=true;e.maxHp=e.hp=1e7;e.speed=0;e.damage=0;e.x=mob.homeX+i*20;e.homeX=e.x}S.heroX=mob.homeX-60;S.positionWorld()};
    let kills=0,hits=0;const o={};
    for(let i=0;i<300;i++){reset();S.damageEnemy(mob,100,i%2===0);__step(1)}
    reset();S.damageEnemy(mob,100,true);o.splashed=others.some(e=>e.hp<1e7)||others.length===0;
    for(let i=0;i<30;i++){reset();mob.hp=1;mob.slowUntil=S.time.now+5000;S.damageEnemy(mob,100);__step(2)}
    for(let i=0;i<80;i++){S.hp=S.heroMaxHp();S.invulnUntil=0;S.shadowGuardUntil=0;S.hurtHero(10);__step(2)}
    reset();S.elixirCount=3;S.hp=1;S.useElixir();o.heal=S.hp;
    reset();__step(400);S.useSkill(0);__step(200);S.useSkill(1);__step(200);S.useSkill(2);__step(300);
    for(let i=0;i<600;i++){reset();S.contextAction();__step(2)}
    o.hp=S.hp>0;return o});
  ok(cls+' visos savybes kovoje',r.splashed&&r.hp,JSON.stringify(r));
  ok(cls+' be klaidu',p.errs.length===0,p.errs.join(' | '));
  if(cls==='mage'){await p.evaluate(()=>{window.__game.scene.render=window.__game.scene.constructor.prototype.render;S.talents.ranks=[12,0,0,0,0,0,0,0,0];S.openTab('talents');__step(2)});await p.screenshot({path:'tal.png'})}
  await p.close();
}
await b.close();process.exit(bad?1:0);
