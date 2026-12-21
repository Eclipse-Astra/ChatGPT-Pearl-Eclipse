const {connect,transport,allowed}=require('./bridge.cjs'),assert=require('node:assert/strict'),{PassThrough}=require('node:stream');
(async()=>{
 const a=new PassThrough(),b=new PassThrough(),c=transport(a,b,100);
 a.on('data',data=>{const m=JSON.parse(data.toString().slice(0,-1));const reply=JSON.stringify({id:m.id,result:1});b.write(reply.slice(0,4));b.write(reply.slice(4)+'\0')});
 assert.equal(await c('ping'),1);
 assert(!allowed({type:'page',url:'https://chatgpt.com/'}));
 assert(!allowed({type:'page',url:'app://-evil/index.html'}));
 let css='',ok=true;
 const mock=async (method,p)=>{switch(method){
 case 'Target.getTargets':return {targetInfos:[{type:'page',url:'app://-/index.html',targetId:'1'}]};
 case 'Target.attachToTarget':return {sessionId:'1'};
 case 'Runtime.evaluate':return {result:{value:p.expression.includes('getComputedStyle')? (ok?'OK':'NO_IMAGE'):true}};
 case 'Page.getFrameTree':return {frameTree:{frame:{id:1}}};
 case 'CSS.createStyleSheet':return {styleSheetId:'1'};
 case 'CSS.setStyleSheetText':css=p.text;return {};
 default:return {}}};
 const toggle=await connect(mock,'wall',()=>{},1);assert.equal(css,'wall');
 await toggle(false);assert.equal(css,'');await toggle(true);assert.equal(css,'wall');
 ok=false;await assert.rejects(connect(mock,'wall',()=>{},1),/CSS_NOT_APPLIED/);assert.equal(css,'');
 await assert.rejects(connect(async()=>({targetInfos:[]}), 'wall',()=>{},1),/NO_APP_PAGE/);
 console.log('PASS: framing, scope, toggle, no-window, style rollback')
})()
