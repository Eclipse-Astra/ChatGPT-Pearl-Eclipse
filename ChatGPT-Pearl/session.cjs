'use strict';
function controller({connect,call,log,css,initial,save,offline}){
 let active,mode=initial,inFlight=false,again=false,attempts=0;
 async function change(v){
   if(typeof v!=='string'||!/^[0-3]$/.test(v))return;
   mode=v;attempts=0;return run(false)
 }
 async function sync(v){
   try{if(active?.panel)await active.panel(v,change)}catch{log('DOCK_TRAY_FALLBACK')}
 }
 async function run(check){
   if(offline())return;
   if(inFlight){if(!check)again=true;return}
   inFlight=true;
   const v=mode;
   try{
     if(v==='0'){
       if(active){await active(false);await sync('0')}
       log('LIGHT 0');return;
     }
     if(check&&active){
       if(await active.healthy().catch(()=>false))return;
       log('FRAME_CHANGED');await active.dispose();active=null;
     }
     if(!active)active=await connect(call,css(v),log,attempts===0?50:5);
     else await active(true,css(v));
     log('LIGHT '+v);save(v);await sync(v);attempts=0;
   }catch(e){
     if(active){try{await active(false)}catch{}try{await active.dispose()}catch{}active=null}
     ++attempts;
     const error=/^(CSS_NOT_APPLIED|NO_APP_PAGE|WAIT_FOR_APP_FRAME|TIMEOUT|DENIED)/.test(e.message)?e.message:'BRIDGE_ERROR';
     log('THEME_PAUSED_KEEP_CLIENT '+error+' attempt='+attempts);
   }finally{
     inFlight=false;
     if(again){again=false;void run(false)}
   }
 }
 return {
   start:()=>run(false),
   change,
   monitor:()=>{if(mode!=='0'&&attempts<3)return run(true)}
 };
}
module.exports={controller};
