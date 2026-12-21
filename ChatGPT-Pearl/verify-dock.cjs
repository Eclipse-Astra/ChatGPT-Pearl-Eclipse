const assert=require('node:assert/strict'),{PassThrough}=require('node:stream');
const {transport,connect}=require('./bridge.cjs');
const {controller}=require('./session.cjs');
const input=new PassThrough(),output=new PassThrough(),send=transport(input,output,1500);
const logs=[],saved=[],frames=[],choices=[],bindings=[];
const respond=(o)=>output.write(JSON.stringify(o)+'\0');
input.on('data',d=>{
 const {id,method,params}=JSON.parse(d.toString().slice(0,-1));
 let result={};
 if(method==='Runtime.addBinding')bindings.push(params.name);
 if(method==='Target.getTargets')result={targetInfos:[{type:'page',url:'app://-/index.html',targetId:'a'}]};
 if(method==='Target.attachToTarget')result={sessionId:'k'};
 if(method==='Page.getFrameTree')result={frameTree:{frame:{id:'x'}}};
 if(method==='CSS.createStyleSheet')result={styleSheetId:'abc'};
 if(method==='CSS.setStyleSheetText')frames.push(params.text);
 if(method==='Runtime.evaluate'){
   const s=params.expression;
   if(s.includes('function mountCrystal')){
     new Function(s);choices.push(s.match(/\)\("([0-3])",v=>/)[1]);result={result:{value:'ready'}};
   }else result={result:{value:s.includes('NO_FRAME')?'OK':s.includes('function menuPath')?'':true}};
 }
 respond({id,result});
});
const state=controller({call:send,connect,initial:'2',css:v=>'theme'+v,save:v=>saved.push(v),log:v=>logs.push(v),offline:()=>false});
function click(payload,sessionId='k'){respond({method:'Runtime.bindingCalled',sessionId,params:{name:'__eclipseCrystalChoice',payload}})}
(async()=>{
 await state.start();
 for(const v of ['1','0','3','bad','12']){click(v);await new Promise(r=>setImmediate(r))}
 click('0','other');await new Promise(r=>setImmediate(r));
 await state.change('2');
 assert.deepEqual(choices,['2','1','0','3','2']);assert.deepEqual(saved,['2','1','3','2']);assert.deepEqual(frames,['theme2','theme1','','theme3','theme2']);assert.equal(bindings.length,1);
 assert.equal(logs.filter(s=>s==='DOCK_READY').length,5);
 console.log('PASS simulated launcher pipe, panel and tray updates, pause, reactivation, mode saving, rejection of unknown events');
})().catch(e=>{console.error(e);process.exitCode=1});
