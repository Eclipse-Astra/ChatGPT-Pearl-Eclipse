'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const {connect,transport}=require('./bridge.cjs');
const log=s=>{try{if(!process.stdout.destroyed)console.log(s)}catch{}try{fs.appendFileSync(path.join(__dirname,'Eclipse.log'),new Date().toISOString()+' '+s+'\r\n')}catch{}};
function fail(s){log(s);process.exit(1)}
const app=process.argv[2];
if(!/^C:\\Program Files\\WindowsApps\\OpenAI\.Codex_[\d.]+_x64__2p2nqsd0c76g0\\app\\ChatGPT\.exe$/i.test(app||'')||!fs.existsSync(app))fail('APP_NOT_FOUND');
const load=(file,enc='utf8')=>fs.readFileSync(path.join(__dirname,file),enc);
const theme=require('./theme.cjs'),styles=load('ice.css'),image=load('moon.png','base64');
const pref=path.join(__dirname,'Light.txt');
function readMode(){try{const v=fs.readFileSync(pref,'utf8').trim();if(/^[123]$/.test(v))return v}catch{}return '2'}
const labels=['暂停','经典','月光','太阳'];
let mode=readMode();
process.stdout.on('error',()=>{});process.stdin.on('error',()=>{});
const profile=path.join(process.env.LOCALAPPDATA,'EclipseSkin','Profile');
fs.mkdirSync(profile,{recursive:true});
log('START_CRYSTAL');
const child=spawn(app,['--user-data-dir='+profile,'--remote-debugging-pipe'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
if(child.pid)console.log('AURORA_PID '+child.pid);
child.once('error',e=>fail('LAUNCH_FAILED '+e.code));
child.once('exit',(code,signal)=>{
 log('CLIENT_EXIT code='+code+' signal='+(signal||'none'));
 process.exit(code===0?0:1);
});
// The client owns its lifetime. A theme failure must never end its debugging pipe.
if(child.pid){
 let closed=false;
 function lost(){if(!closed)log('PIPE_DISCONNECTED_KEEP_CLIENT');closed=true}
 for(const p of [child.stdio[3],child.stdio[4]])p.on('error',lost);
 child.stdio[4].once('end',lost);
 const call=transport(child.stdio[3],child.stdio[4]);
 const {controller}=require('./session.cjs');
 const state=controller({connect,call,log,css:v=>theme(styles,image,v),initial:mode,
  save(v){try{if(readMode()!==v)fs.writeFileSync(pref,v+'\r\n')}catch{log('PREFERENCE_NOT_SAVED')}},
  offline:()=>closed});
 require('node:readline').createInterface({input:process.stdin}).on('line',s=>state.change(s.trim()));
 state.start();
 setInterval(()=>state.monitor(),12000).unref();
}
