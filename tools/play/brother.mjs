import {launch,boot} from './lib.mjs';
const K='-brother';
const b=await launch();
const run=async(name,state,x,store={})=>{
 const p=await boot(b,5191,{level:14,stage:10,store:{[K]:JSON.stringify(state),'-bosses':JSON.stringify(['kethtar','orunash']),...store}});
 await p.evaluate(x=>{S.heroX=x;S.state.gold=2000;for(const e of S.enemies){e.alive=false;e.node.setVisible(false)}},x);
 await p.waitForTimeout(900);await p.screenshot({path:name+'.png'});
 return p;
};
const talk=async p=>{for(let i=0;i<8;i++){await p.waitForTimeout(500);await p.evaluate(()=>S.dialogueNext?.())}await p.waitForTimeout(400)};
const act=p=>p.evaluate(()=>S.contextAction());
const saved=p=>p.evaluate(()=>S.brother);
let p=await run('b-offer',{step:'none'},740);await act(p);await talk(p);console.log('offer',(await saved(p)).step,p.errs);await p.close();
p=await run('b-note',{step:'search'},4950);await act(p);await talk(p);console.log('note',(await saved(p)).notes,p.errs);await p.close();
p=await run('b-found',{step:'search',notes:3},7240);await act(p);await talk(p);await p.screenshot({path:'b-choice.png'});await p.click('[data-brother="left"]');await p.waitForTimeout(600);await p.screenshot({path:'b-stone.png'});console.log('left',(await saved(p)).step,p.errs);await p.close();
p=await run('b-house-left',{step:'left'},815);await act(p);await talk(p);await p.screenshot({path:'b-shade.png'});console.log('shade',(await saved(p)).step,p.errs);await p.close();
p=await run('b-house-saved',{step:'saved'},815);await act(p);await p.waitForTimeout(500);await p.screenshot({path:'b-shop.png'});await p.click('[data-buy="ore"]');await p.click('[data-buy="flask"]');console.log('shop',await saved(p),await p.evaluate(()=>[S.oreCount,S.state.gold]),p.errs);await p.close();
p=await run('b-cure',{step:'cure'},2500);await act(p);await p.waitForTimeout(300);console.log('cure',(await saved(p)).cures,p.errs);await p.close();
await b.close();
