import {launch,boot} from './lib.mjs';const b=await launch();let bad=0;
const ok=(l,v,x='')=>{if(!v)bad++;console.log(v?'OK  ':'FAIL',l,x)};
const store={'-dodge-tip':'1','-hold-tip':'1','-shadow-heard':'1','-veitar-seen':'1','-shadows':'{"owned":[],"equipped":null}'};
for(const stage of [0,10]){
  const p=await boot(b,5191,{cls:'assassin',level:stage?6:1,stage,store,virtual:true});
  await p.evaluate(()=>{S.closePanel();S.heroX=620;S.positionWorld();__step(4)});
  ok('namai '+stage,true,await p.evaluate(()=>S.townHouses.map(h=>h.node.texture.key).join()));
  ok('mieste '+stage,true,await p.evaluate(()=>S.npcs.filter(n=>S.npcHere(n)&&n.x<1200).map(n=>n.name).join()));
  await p.screenshot({path:`town${stage}.png`});
  if(!stage){
    for(const [x,name] of [[300,'Taroth'],[740,'Dulkan']]){
      await p.evaluate(x=>{S.heroX=x;S.positionWorld();__step(2);S.contextAction();__step(2)},x);
      for(let i=0;i<8;i++){const n=p.locator('.sa-dialogue-next');if(!await n.count())break;await p.evaluate(()=>__step(60));await n.click({force:true,timeout:3000}).catch(()=>{});await p.waitForTimeout(150)}
    }
    ok('ginklas ir trecia uzduotis',await p.evaluate(()=>S.questStage===3&&S.hasWeapon),await p.evaluate(()=>S.questStage+' '+S.hasWeapon));
  }
  if(!stage){
    await p.evaluate(()=>{S.closePanel();S.state.gold=200;S.heroX=2000;S.hp=1;S.invulnUntil=0;S.shadowGuardUntil=0;S.hurtHero(999);__step(200)});
    ok('seseliui mirtis nieko neatima',await p.evaluate(()=>S.state.gold===200&&S.lostGold===null&&!S.ownShadow),await p.evaluate(()=>S.state.gold+' '+JSON.stringify(S.lostGold)));
  }
  if(!stage){
    await p.evaluate(()=>{S.closePanel();S.state.gold=100;S.keeper.smith='Dulkan';S.renderSmithPanel();S.showPanel('smith')});
    await p.locator('[data-act=elixirs]').click({force:true});await p.locator('[data-elixir="1"]').click({force:true});
    ok('eliksyras pas kalvi',await p.evaluate(()=>S.elixirCount===1&&S.state.gold<100));
    await p.screenshot({path:'elix.png'});
  }
  if(!stage){
    await p.evaluate(()=>{S.closePanel();S.toast('Atlygis: 25 aukso · +40 patirties · Lygis 3!');S.showRewardBanner('Naujas lygis 3!',['+18 gyvybės · +2 žala','+2 savybių taškai · gyvybės atstatytos','Naujas gebėjimas']);__step(2)});await p.waitForTimeout(500);
    const r=await p.evaluate(()=>{const a=document.querySelector('.sa-reward').getBoundingClientRect(),b=document.querySelector('.sa-toast').getBoundingClientRect();return [a.bottom,b.top]});
    ok('pranesimai nesidengia',r[1]>=r[0],r.join());
    await p.screenshot({path:'banner.png'});
  }
  ok('be klaidu',p.errs.length===0,p.errs.join(' | '));await p.close();
}
await b.close();process.exit(bad?1:0);
