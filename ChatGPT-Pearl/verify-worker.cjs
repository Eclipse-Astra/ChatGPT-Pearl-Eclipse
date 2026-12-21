const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),{EventEmitter}=require('events'),{PassThrough}=require('stream');
const code=fs.readFileSync('start.cjs','utf8'),mockChild=Object.assign(new EventEmitter(),{pid:123,stdio:[null,null,null,new PassThrough(),new PassThrough()]}),fake='C:\\Program Files\\WindowsApps\\OpenAI.Codex_26.1209.5187.0_x64__2p2nqsd0c76g0\\app\\ChatGPT.exe';
let exit=null,logs=[],monitor,spawned=0;
const proc={env:{LOCALAPPDATA:process.cwd()},argv:['node','start.cjs',fake],exit:v=>{exit=v},stdout:new PassThrough(),stdin:new PassThrough()};
const context={__dirname:process.cwd(),require:k=>({
 'node:fs':{...fs,mkdirSync(){},existsSync:p=>p===fake,appendFileSync(){},writeFileSync(){}},
 'node:child_process':{spawn:(p,a)=>{assert.equal(p,fake);spawned++;return mockChild}},
 './bridge.cjs':{transport:()=>()=>{},connect:async()=>{throw Error('CSS_NOT_APPLIED NO_IMAGE')}}
}[k]||require(k)),process:proc,console:{log:s=>logs.push(s)},setInterval:fn=>{monitor=fn;return {unref(){}}}};
vm.runInNewContext(code,context);
setImmediate(async()=>{
 for(let i=0;i<5;i++)await monitor();
 assert.equal(spawned,1);assert.equal(exit,null);assert.equal(logs.filter(s=>s.includes('KEEP_CLIENT')).length,3);
 assert(!mockChild.stdio[3].destroyed);assert(!mockChild.stdio[4].destroyed);
 mockChild.stdio[3].emit('error',Error('pipe'));assert.equal(exit,null);
 mockChild.emit('exit',0,null);assert.equal(exit,0);
 console.log('PASS: simulated client survived NO_IMAGE and stream failure, exactly one spawn, exit only after client');
});
