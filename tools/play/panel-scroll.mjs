import {launch,boot} from './lib.mjs';
const b=await launch();let bad=0;const ok=(l,v,x='')=>{if(!v)bad++;console.log(v?'OK  ':'FAIL',l,x)};
const p=await boot(b,5191,{cls:'assassin',level:20,stage:16,store:{'-has-weapon':'1','-dodge-tip':'1','-hold-tip':'1','-shadow-heard':'1','-veitar-seen':'1','-shadows':'{"owned":[],"equipped":null}'}});
const cdp=await p.context().newCDPSession(p);
await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true});
await p.evaluate(()=>{S.closePanel();S.gear.owned=[];for(const s of ['weapon','armor','boots','hood'])for(let t=1;t<=7;t++)S.gear.owned.push({id:`x-${s}-${t}`,slot:s,tier:t,upgrade:0})});
const swipe=async(x,y,dy)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=10;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+dy*i/10}]});await p.waitForTimeout(16)}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(500)};
const card=()=>p.evaluate(()=>{const c=document.querySelector('.sa-sheet-card');return{top:c.scrollTop,max:c.scrollHeight-c.clientHeight}});
for(const tab of ['bag','hero','talents','monsters','quests','map']){
  await p.evaluate(t=>{S.closePanel();S.openTab(t);document.querySelector('.sa-sheet-card').scrollTop=0},tab);await p.waitForTimeout(200);
  const {max}=await card();if(max<20){console.log('--  ',tab,'telpa visas');continue}
  const pt=await p.evaluate(()=>{const r=document.querySelector('.sa-sheet-card').getBoundingClientRect();for(let y=r.bottom-25;y>r.top+60;y-=6)for(let x=30;x<r.right-20;x+=10){const e=document.elementFromPoint(x,y)?.closest('.sa-sheet-body button');if(e)return{x,y}}return null});
  if(!pt){console.log('--  ',tab,'be mygtuku');continue}
  await swipe(pt.x,pt.y,-140);const c=await card();ok(`${tab}: slenka braukiant per mygtuka`,c.top>=Math.min(20,max),`${Math.round(c.top)}/${max}`);
}
await p.evaluate(()=>{S.closePanel();S.openTab('bag');document.querySelector('.sa-sheet-card').scrollTop=9999});await p.waitForTimeout(200);await p.screenshot({path:'s0.png'});
await p.evaluate(()=>{S.openTab('hero')});ok('kitas skirtukas atsidaro nuo virsaus',(await card()).top===0);
console.log(p.errs);await b.close();process.exit(bad?1:0);
