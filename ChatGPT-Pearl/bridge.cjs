'use strict';
const {menuPath,crown}=require('./crown.cjs');
const dock=require('./dock.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const allowed=t=>t.type==='page' && /^app:\/\/-(?:\/(?:index\.html)?(?:[?#].*)?)?$/.test(t.url);
function transport(input,output,timeout=15000){
 let n=0, buf='', pending=new Map(),events=new Map();
 output.setEncoding('utf8').on('data',data=>{
  buf+=data;
  let i;
  while((i=buf.indexOf('\0'))>=0){
   let line=buf.slice(0,i);buf=buf.slice(i+1);
   if(!line)continue;
   let m;try{m=JSON.parse(line)}catch{continue}
   if(m.method==='Runtime.bindingCalled'){
     const listener=events.get(m.sessionId);
     if(listener&&m.params?.name==='__eclipseCrystalChoice'&&typeof m.params.payload==='string'&&/^[0-3]$/.test(m.params.payload)){
       Promise.resolve().then(()=>listener(m.params.payload)).catch(()=>{});
     }
     continue;
   }
   let done=pending.get(m.id);
   if(done){pending.delete(m.id);done(m)}
  }
 });
 const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{
  const id=++n;
  let timer=setTimeout(()=>{pending.delete(id);reject(Error('TIMEOUT '+method))},timeout);
  pending.set(id,m=>{clearTimeout(timer);m.error?reject(Error('DENIED '+method)):resolve(m.result)});
  input.write(JSON.stringify({id,method,params,sessionId})+'\0');
 })
 send.listen=(id,callback)=>callback?events.set(id,callback):events.delete(id);
 return send;
}
const probe="(()=>{let status='NO_FRAME';for(const f of document.querySelectorAll('[data-app-shell-frame]')){if(!f.clientWidth||!f.clientHeight){if(status==='NO_FRAME')status='ZERO_SIZE';continue}const s=getComputedStyle(f);if(s.backgroundImage.includes('data:image/png;base64,'))return 'OK';status=s.getPropertyValue('--eclipse-wall').trim()==='applied'?'NO_IMAGE':'NO_STYLE'}return status})()";
async function connect(call,css,log,attempts=70,delay=500){
 let last='NO_APP_PAGE',session,tid,sheet;
 const send=(m,p)=>call(m,p,session);
 const check=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true})).result?.value;
 async function detach(){
   const s=session;
   if(s&&call.listen)call.listen(s,null);
   session=tid=sheet=null;
   if(s)try{await call('Target.detachFromTarget',{sessionId:s})}catch{}
 }
 const valid=async()=> (await call('Target.getTargets')).targetInfos.some(t=>t.targetId===tid&&allowed(t));
 let extra='',applied=false,currentCSS=css;
 async function paint(on,next=css){
   if(!on){if(sheet)await send('CSS.setStyleSheetText',{styleSheetId:sheet,text:''});applied=false;return}
   if(!await valid())throw Error('NO_APP_PAGE');
   if(!sheet){
    await send('DOM.enable');await send('CSS.enable');
    const {frameTree}=await send('Page.getFrameTree');
    sheet=(await send('CSS.createStyleSheet',{frameId:frameTree.frame.id})).styleSheetId;
   }
   extra='';
   try{extra=crown(await check('('+menuPath.toString()+')()'))}catch{}
   const write=()=>send('CSS.setStyleSheetText',{styleSheetId:sheet,text:next+extra});
   await write();applied=true;currentCSS=next;
   let status=await check(probe);
   if(status!=='OK'&&extra){
     log('MENU_FALLBACK');extra='';await write();status=await check(probe);
   }
   if(status!=='OK')throw Error('CSS_NOT_APPLIED '+(status||'NO_RESULT'));
 }
 for(let i=0;i<attempts;i++){
   if(i)await sleep(delay);
   try{
     const pages=(await call('Target.getTargets')).targetInfos.filter(allowed);
     if(!i)log('PIPE_OK');
     if(!pages.length){last='NO_APP_PAGE';continue}
     let t=pages.find(t=>t.targetId===tid)||pages[0];
     if(session&&tid!==t.targetId)await detach();
     if(!session){tid=t.targetId;session=(await call('Target.attachToTarget',{targetId:tid,flatten:true})).sessionId}
     const visible=await check("Array.from(document.querySelectorAll('[data-app-shell-frame]')).some(f=>f.clientWidth>0&&f.clientHeight>0)");
     if(!visible){
       last='WAIT_FOR_APP_FRAME';
       if(pages.length>1){await detach();const next=pages[(i+1)%pages.length];tid=next.targetId;session=(await call('Target.attachToTarget',{targetId:tid,flatten:true})).sessionId}
       continue
     }
     log('FRAME_OK');await paint(true);
     log('BACKGROUND_STYLE_OK');
     let remaining=4;
     const headerCheck="(" + menuPath.toString() + ")()";
     const marker=async path=>/^html body > /.test(path)&&!!crown(path)&&await check("(()=>{const t=document.querySelector("+JSON.stringify(path)+");if(!t)return false;const r=t.getBoundingClientRect(),s=getComputedStyle(t);return s.getPropertyValue('--opal-row').trim()==='full'&&s.backgroundImage!=='none'&&r.width>=document.documentElement.clientWidth*.86&&r.height<=62&&r.top<=5})()")===true;
     async function topStatus(){
       try{
         const path=await check(headerCheck),candidate=crown(path);
         if(candidate&&candidate===extra&&await marker(path)){log('OPAL_TOP_FULL');remaining=0;return}
         log('OPAL_TOP_UNCONFIRMED');
       }catch{log('OPAL_TOP_UNCONFIRMED')}
     }
     await topStatus();
     paint.healthy=async()=>{
       if(!await valid() || await check(probe)!=='OK')return false;
       if(remaining>0){
         --remaining;
         try{
           const path=await check(headerCheck),candidate=crown(path);
           if(candidate&&candidate!==extra){
             await paint(true,currentCSS);
             await topStatus();
           }else if(candidate&&await marker(path)){log('OPAL_TOP_FULL');remaining=0}
         }catch{log('OPAL_TOP_REFRESH_SKIPPED')}
       }
       return true;
     };
     let bound=false;
     paint.panel=async(level,callback)=>{
       if(!call.listen||!/^[0-3]$/.test(level)||!session)return;
       try{
         if(!await valid())return;
         if(!bound){
           await send('Runtime.enable');
           await send('Runtime.addBinding',{name:'__eclipseCrystalChoice'});
           bound=true;
           call.listen(session,async value=>{
             if(!session||!await valid())return;
             if(/^[0-3]$/.test(value))await callback(value);
           });
         }
         const code='('+dock.toString()+')('+JSON.stringify(level)+',v=>globalThis.__eclipseCrystalChoice(v))';
         const status=await check(code);
         log(status==='ready'?'DOCK_READY':'DOCK_NOT_CONFIRMED');
       }catch{log('DOCK_TRAY_FALLBACK')}
     };
     paint.dispose=detach;
     return paint;
   }catch(e){
     last=e.message;
     if(i===0||i%10===0)log('RETRY '+last.slice(0,80));
     if(/^CSS_NOT_APPLIED/.test(last)&&i+1<attempts){
       if(i>=3)break;
       continue;
     }
     if(applied)try{await paint(false)}catch{}
     await detach();
     if(/^TIMEOUT/.test(last))break;
   }
 }
 if(applied)try{await paint(false)}catch{}
 await detach();
 throw Error(last);
}
module.exports={connect,transport,allowed};
