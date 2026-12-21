const assert=require('node:assert/strict');
const {menuPath,crown}=require('./crown.cjs');
const body={children:[]};
function el(name,w,y,h,parent,txt=''){
 const node={localName:name,parentElement:parent,children:[],textContent:txt,
 getBoundingClientRect:()=>({width:w,top:y,height:h}),getAttribute:()=>null,closest:()=>null};
 parent.children.push(node);return node
}
const shell=el('main',1500,0,820,body),bar=el('div',1500,0,31,shell);
const a=el('button',48,2,20,bar,'文件'),b=el('button',48,2,20,bar,'视图');
const chat=el('div',950,116,25,shell);
let seen=[],keys=[a,b];
global.document={documentElement:{clientWidth:1500},body,querySelector:()=>shell,querySelectorAll:s=>s.startsWith('button')?keys:seen};
const expected='html body > main:nth-child(1) > div:nth-child(1)';
assert.equal(menuPath(),expected);
assert(crown(expected).includes('--aurora-top:painted'));
keys=[];seen=[bar];assert.equal(menuPath(),expected);
seen=[chat];assert.equal(menuPath(),'');
seen=[];assert.equal(menuPath(),'');
assert.equal(crown('html body > *'),'');
assert.equal(crown('html body > main:nth-child(1) {opacity:0}'),'');
console.log('PASS menu labels, titlebar, fallback, selector scope');
const small=el('div',160,4,22,bar);
seen=[small];assert.equal(menuPath(),expected);
bar.querySelector=()=>true;assert.equal(menuPath(),'');
seen=[el('div',180,1,23,shell)];assert.equal(menuPath(),'');
assert(!crown('html body > *'));
console.log("PASS nested menu, reject chat and unbounded partial menu");
