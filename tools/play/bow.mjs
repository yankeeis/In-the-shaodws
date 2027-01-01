import {launch,boot} from './lib.mjs';const b=await launch();let bad=0;
const ok=(l,v,x='')=>{if(!v)bad++;console.log(v?'OK  ':'FAIL',l,x)};
const store={'-has-weapon':'1','-dodge-tip':'1','-hold-tip':'1','-shadow-heard':'1','-veitar-seen':'1','-shadows':'{"owned":[],"equipped":null}'};
const p=await boot(b,5191,{cls:'assassin',level:12,stage:6,store,virtual:true});
const shot=async(n)=>p.screenshot({path:`bow-${n}.png`});
await p.evaluate(()=>{S.closePanel();S.state.gold=500;S.keeper.smith='Dulkan';S.renderSmithPanel();S.showPanel('smith');__step(2)});
await shot('smith');
await p.locator('[data-act=buy-bow]').click({force:true});
ok('nupirktas ir uzdetas',await p.evaluate(()=>S.heroKind==='archer'&&S.state.gold===400&&localStorage['in-the-shadows-step-a-v1-bow']==='equipped'));
await p.evaluate(()=>{S.closePanel();S.openTab('hero');__step(2)});
await shot('hero');
await p.locator('[data-style=katana]').click({force:true});
ok('grizta i katana',await p.evaluate(()=>S.heroKind==='assassin'&&document.querySelectorAll('.sa-skill:not(.sa-shadow)').length===3));
await p.locator('[data-style=bow]').click({force:true});
await p.evaluate(()=>{S.closePanel();__step(10)});
ok('stovi su lanku',await p.evaluate(()=>S.heroSprite.texture.key==='archer-idle'),await p.evaluate(()=>S.heroSprite.texture.key));
await shot('idle');
await p.evaluate(()=>{S.hp=99999;S.heroX=2600;__step(60)});
const near=()=>p.evaluate(()=>{const e=S.enemies.filter(e=>e.alive&&e.behaviour!=='boss').sort((a,b)=>Math.abs(a.x-S.heroX)-Math.abs(b.x-S.heroX))[0];e.hp=e.maxHp=99999;S.heroX=e.x-180;S.facing=1;S.attackAt=0;return e.x});
await near();
const seen=[];
for(let i=0;i<3;i++){await p.evaluate(()=>{S.attackAt=0;S.contextAction();__step(5)});seen.push(await p.evaluate(()=>S.heroSprite.texture.key));if(i===0)await shot('attack');await p.evaluate(()=>__step(30));}
ok('trys suviai',new Set(seen).size===3,seen.join(','));
for(let i=0;i<3;i++){await near();await p.evaluate((i)=>{__step(40);S.skillCastUntil=0;S.skillAt.fill(0);S.useSkill(i);__step(4)},i);const k=await p.evaluate(()=>S.heroSprite.texture.key);ok('skilas '+i,k.startsWith('skill-'),k);await shot('skill'+i);await p.evaluate(()=>__step(110));}
await p.evaluate(()=>{S.jump();__step(6)});ok('suolis',await p.evaluate(()=>S.heroSprite.texture.key==='archer-jump'),await p.evaluate(()=>S.heroSprite.texture.key+' '+S.grounded+' '+S.animMachine.state));await shot('jump');
await p.evaluate(()=>{__step(90);S.dodge(1);__step(6)});ok('ritinys',await p.evaluate(()=>S.heroSprite.texture.key==='archer-roll'),await p.evaluate(()=>S.heroSprite.texture.key));
ok('be klaidu',p.errs.length===0,p.errs.join(' | '));
await b.close();process.exit(bad?1:0);
