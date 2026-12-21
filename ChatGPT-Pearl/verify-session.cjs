'use strict';
const assert=require('node:assert/strict');
const {controller}=require('./session.cjs');
const {connect}=require('./bridge.cjs');
async function main(){
 let count=0,dead=false,logs=[],saved=[],painted='';
 const deps={
   call:null,log:s=>logs.push(s),initial:'2',css:v=>'wall'+v,save:v=>saved.push(v),offline:()=>false,
   connect:async(_,style)=>{
    ++count;
    if(count<=3)throw Error('CSS_NOT_APPLIED NO_IMAGE');
    painted=style;
    const paint=async (b,c)=>{painted=b?c:''};
    paint.healthy=async()=>!dead;
    paint.dispose=async()=>{dead=false};
    return paint;
   }
 };
 const s=controller(deps);
 await s.start();for(let i=0;i<6;i++)await s.monitor();
 assert.equal(count,3);assert.equal(saved.length,0);assert.equal(logs.filter(x=>x.includes('KEEP_CLIENT')).length,3);
 await s.change('3');assert.equal(painted,'wall3');assert.equal(saved.at(-1),'3');
 await s.change('0');await s.monitor();assert.equal(painted,'');
 await s.change('1');assert.equal(painted,'wall1');dead=true;await s.monitor();assert.equal(count,5);assert.equal(painted,'wall1');
 let checks=0,visible=0,writes=0;
 const call=async(method,p)=>{
   if(method==='Target.getTargets')return {targetInfos:[{type:'page',url:'app://-/index.html',targetId:'a'}]};
   if(method==='Target.attachToTarget')return {sessionId:'x'};
   if(method==='Page.getFrameTree')return {frameTree:{frame:{id:'f'}}};
   if(method==='CSS.createStyleSheet')return {styleSheetId:'mySheet'};
   if(method==='CSS.setStyleSheetText'){writes++;return {}}
   if(method==='Runtime.evaluate'){
    const exp=p.expression;
    return {result:{value:exp.includes('NO_FRAME')?(++checks===1?'NO_IMAGE':'OK'):exp.includes('some(f=>')?(++visible>=3):''}};
   }
 };
 const t=await connect(call,'wall',()=>{},6,1);assert.equal(writes,2);assert(await t.healthy());
 console.log('PASS delayed load, image retry, failure limit, manual recovery, reload, pause');
}
main().catch(e=>{console.error(e);process.exitCode=1})
