'use strict';
// Select the actual full-width row, never a short menu strip or a conversation wrapper.
function menuPath(){
 const shell=document.querySelector('[data-app-shell-frame]');
 if(!shell)return '';
 const w=document.documentElement.clientWidth;
 const invalid='[data-app-action-timeline-scroll],.markdown,[data-composer-surface-variant],[data-message-author-role],#thread,[contenteditable=true],[data-sidebar-navigation-root]';
 function isTop(n){
   const r=n.getBoundingClientRect();
   return r.top>=-3 && r.top<18 && r.height>=12 && r.height<=62 && r.width>0;
 }
 const hooks='[role=menubar],[data-window-titlebar],[data-app-shell-application-menu-bar=true],[data-app-shell-titlebar-strip],[data-radix-menubar-trigger],[data-app-shell-main-titlebar],[data-right-window-controls]';
 const anchors=Array.from(document.querySelectorAll(hooks)).filter(isTop);
 if(!anchors.some(e=>e.matches?.('[role=menubar],[data-radix-menubar-trigger]'))){
   const menu=new Set(['文件','编辑','视图','帮助','File','Edit','View','Help']);
   const keys=Array.from(document.querySelectorAll('button,[role=menuitem],[role=button]')).filter(e=>isTop(e)&&menu.has((e.getAttribute('aria-label')||e.textContent||'').trim()));
   if(keys.length>=2)anchors.push(keys[0]);
 }
 let best=null,score=-1;
 for(const a of anchors){
   for(let p=a;p&&p!==shell&&p!==document.body;p=p.parentElement){
     if(!isTop(p))continue;
     const r=p.getBoundingClientRect();
     if(r.width<w*.86||Math.abs(r.left||0)>12||r.height<18||r.top>5)continue;
     if(p.contains?.(shell)||p.closest('[role=dialog],[role=menu]')||p.querySelector?.(invalid))continue;
     const n=r.width+r.height-4*Math.abs(r.top);
     if(n>=score){score=n;best=p}
   }
 }
 if(!best)return '';
 const path=[];
 for(let p=best;p&&p!==document.body;p=p.parentElement){
   if(!p.parentElement||path.length>15)return '';
   path.unshift(p.localName+':nth-child('+([...p.parentElement.children].indexOf(p)+1)+')');
 }
 return path.length?'html body > '+path.join(' > '):'';
}
function crown(path){
 if(typeof path!=='string'||!/^html body( > [a-z][a-z0-9-]*:nth-child\(\d+\)){1,16}$/.test(path))return '';
 const root=path+':not([data-app-shell-frame]):not(:has([data-app-shell-frame],[data-app-action-timeline-scroll],[data-message-author-role],.markdown,[data-composer-surface-variant],#thread,[contenteditable=true],[data-sidebar-navigation-root])):is(header,[role=menubar],[data-window-titlebar],[data-app-shell-application-menu-bar=true],[data-app-shell-titlebar-strip],[data-app-shell-main-titlebar],:has([role=menubar],[role=menuitem],[data-radix-menubar-trigger],button,[data-right-window-controls]))';
 const guard=':not([role=menu],[role=menu] *,[role=dialog],[role=dialog] *,[role=listbox],[role=listbox] *,[data-radix-popper-content-wrapper],[data-radix-popper-content-wrapper] *,[data-pearl-action],[data-pearl-action] *)';
 return '\n'+root+'{--aurora-top:painted!important;--opal-row:full!important;color:var(--pr-top,#24164c)!important;background:var(--face),linear-gradient(174deg,#faf9ff,#e1d9ff 42%,#ede8ff)!important;box-shadow:inset 0 1px white!important;--text-primary:#24164c;--text-secondary:#43396a}'+
 root+' :is(div,nav,header,span,button,[role=button],[role=menubar],[role=menuitem],svg)'+guard+'{color:var(--pr-top,#24164c)!important;-webkit-text-fill-color:currentColor!important;text-shadow:none!important}'+
 root+' :is(div,nav,header,[role=menubar],button:not(:hover),[data-app-shell-application-menu-bar]):not(:hover:is(button,[role=button]))'+guard+'{background:transparent!important;box-shadow:none!important}'+
 root+' :is(button,[role=menuitem]):hover'+guard+'{background-color:#aa99ed66!important}'+
 root+' button:is([aria-label="关闭"],[aria-label="Close"]):hover'+guard+'{background-color:#ffa7bb!important}';
}
module.exports={menuPath,crown};
