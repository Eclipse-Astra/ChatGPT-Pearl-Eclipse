'use strict'
const {connect}=require('./bridge.cjs'),assert=require('assert/strict');
(async()=>{
 let frame='',writes=[],log=[];
 const mock=async (m,p)=>{
 switch(m){
 case 'Target.getTargets':return {targetInfos:[{type:'page',url:'app://-/index.html',targetId:'1'}]};
 case 'Target.attachToTarget':return {sessionId:'a'};
 case 'Page.getFrameTree':return {frameTree:{frame:{id:'frm'}}};
 case 'CSS.createStyleSheet':return {styleSheetId:'fake'};
 case 'Runtime.evaluate':return {result:{value:p.expression.includes('NO_FRAME')?'OK':p.expression.includes('function menuPath')?frame:true}};
 case 'CSS.setStyleSheetText':writes.push(p.text);return {};
 default:return {};
 }};
 const toggle=await connect(mock,'dark',v=>log.push(v),1);
 await toggle(true,'bright');
 frame='html body > div:nth-child(1)';
 for(let j=0;j<8;j++)await toggle.healthy();
 assert(writes.at(-1).startsWith('bright'));assert.equal(writes.length,3);
 assert(log.includes('OPAL_TOP_FULL'));assert(log.includes('OPAL_TOP_UNCONFIRMED'));
 await toggle(false);assert.equal(writes.at(-1),'');
 console.log('PASS late title bar, preservation of brightness, pause, bounded updates');
})()
