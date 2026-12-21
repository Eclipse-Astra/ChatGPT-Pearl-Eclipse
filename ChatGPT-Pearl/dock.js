'use strict';
// No app markup, account information or labels are read by this widget.
function mountCrystal(level,emit){
 const id='eclipse-crystal-dock-v1';
 if(document.getElementById(id)?.crystal){
   document.getElementById(id).crystal.sync(level);return 'ready';
 }
 const host=document.createElement('div');host.id=id;
 const shadow=host.attachShadow({mode:'open'});
 const style=new CSSStyleSheet();
 style.replaceSync(`
 :host{all:initial;position:fixed!important;z-index:100!important;isolation:isolate;display:block!important;width:max-content;pointer-events:none;direction:ltr;color:#241942;font:14px/1.4 "Segoe UI","Microsoft YaHei",sans-serif;--edge:#ab94d7;-webkit-app-region:no-drag}
 :host([hidden]),[hidden]{display:none!important}
 *{box-sizing:border-box}
 button{font:inherit;cursor:pointer;color:inherit;border:0;display:flex;align-items:center;justify-content:center;background:transparent;pointer-events:auto;-webkit-app-region:no-drag}
 button:focus-visible{outline:2px solid #8053d4;outline-offset:2px}
 #toggle{height:34px;gap:7px;padding:0 11px;border-radius:12px;font-weight:600;font-size:13px;letter-spacing:.06em;position:relative;
 background:linear-gradient(136deg,#ffffffad 12%,transparent 13% 64%,#fffd 65%,transparent 68%),linear-gradient(174deg,#fff 2%,#e2dcff 32%,#d7ccfa 65%,#fbf9ff 98%);
 border:1px solid #fffffff5;box-shadow:0 2px 9px #1007394a,0 0 0 1px #a496cc99,inset 0 -2px 2px #9784d27d,inset 0 2px 3px white}
 #toggle:hover,#toggle[aria-expanded=true]{filter:brightness(1.06);box-shadow:0 0 0 1px #fff,0 1px 13px #ac92ff91,inset 0 -2px 3px #b6a1f5}
 #toggle.compact{width:30px;height:30px;padding:0;border-radius:11px}
 #toggle.compact span{display:none}
 svg{width:18px;height:19px;flex:none}
 #panel{position:absolute;bottom:calc(100% + 10px);left:0;width:211px;max-height:calc(100vh - 88px);overflow:auto;pointer-events:auto;padding:12px 9px 9px;border-radius:17px;border:1px solid white;box-shadow:0 12px 32px #0c063b55,inset 0 -3px 5px #baabe878,inset 0 2px 2px white;background:linear-gradient(148deg,#ffffffb3 12%,transparent 13% 78%,#fff8 79%,transparent 80%),linear-gradient(165deg,#f7f6ff,#ddd4ff 60%,#f3eeff)}
 h3{font-size:14px;margin:0 8px 9px;letter-spacing:.08em;display:flex;align-items:center;justify-content:space-between}
 small{font-size:10px;letter-spacing:.2em;color:#695592;font-weight:600}
 #panel button{width:100%;justify-content:flex-start;gap:10px;padding:8px 10px;border-radius:10px;margin:2px 0;font-size:14px;letter-spacing:.04em;min-height:36px}
 #panel button:hover{background:#fff8}
 #panel button[aria-pressed=true]{background:linear-gradient(#fff,#efeaff 54%,#fff);box-shadow:inset 0 0 0 1px #fffc,0 1px 6px #45268338;font-weight:600}
 #panel button[aria-pressed=true]:after{content:'✓';color:#643bb5;font-weight:bold;margin-left:auto}
 i{font:19px/1 'Segoe UI Symbol',sans-serif;width:22px;color:#6440a5;text-align:center}
 #panel button:last-child{border-top:1px solid #ad9bcd77;margin-top:6px}
 @media (forced-colors:active){#toggle,#panel{background:Canvas;color:CanvasText;border:1px solid CanvasText}}
 `);
 shadow.adoptedStyleSheets=[style];
 function add(parent,tag,content){const n=document.createElement(tag);parent.append(n);if(content)n.textContent=content;return n}
 const button=add(shadow,'button');button.id='toggle';button.type='button';
 button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','皮肤');button.setAttribute('aria-controls','panel');
 const ns='http://www.w3.org/2000/svg',gem=document.createElementNS(ns,'svg');gem.setAttribute('viewBox','0 0 24 24');gem.setAttribute('aria-hidden','true');
 for(const [path,fill] of [['M1 9 6 3H18L23 9 12 22Z','#7340b8'],['M6 3 8 9 1 9Z','#c696ff'],['M6 3H18L12 9Z','#e4ccff'],['M18 3 16 9H23Z','#9867e0'],['M8 9H16L12 22Z','#aa76ee'],['M1 9 8 9 12 22Z','#57289b'],['M1 9 12 8 23 9 12 10Z','#fff'],['M6 1 7 5 11 6 7 7 6 12 5 7 1 6 5 5Z','#fff']]){
   const p=document.createElementNS(ns,'path');p.setAttribute('d',path);p.setAttribute('fill',fill);gem.append(p);
 }
 button.append(gem);add(button,'span','皮肤');
 const panel=add(shadow,'div');panel.id='panel';panel.hidden=true;panel.setAttribute('role','group');panel.setAttribute('aria-label','选择皮肤');
 add(add(panel,'h3','皮肤'),'small','ECLIPSE');
 const choices={},names=['暂停主题','经典','月光','太阳'];
 function sync(v){level=String(v);try{paintTop()}catch{}schedule();button.title='皮肤 · '+names[level];for(const key of Object.keys(choices))choices[key].setAttribute('aria-pressed',String(key===level))}
 function close(back=false){panel.hidden=true;button.setAttribute('aria-expanded','false');if(back)button.focus({preventScroll:true})}
 for(const v of ['1','2','3','0']){
   const b=choices[v]=add(panel,'button');b.type='button';
   add(b,'i',['Ⅱ','◇','☾','☀'][v]).setAttribute('aria-hidden','true');add(b,'span',names[v]);
   b.onclick=()=>{sync(v);close(true);emit(v)};
 }
 function show(){place();panel.hidden=false;button.setAttribute('aria-expanded','true');choices[level]?.focus({preventScroll:true})}
 button.onclick=()=>panel.hidden?show():close(true);
 const events=new AbortController();
 document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!e.composedPath().includes(host))close()},{capture:true,signal:events.signal});
 document.addEventListener('focusin',e=>{if(!panel.hidden&&e.target!==host)close()},{signal:events.signal});
 shadow.addEventListener('keydown',e=>{
   if(e.key==='Escape'){close(true);e.preventDefault();e.stopPropagation();return}
   if(!panel.hidden&&['ArrowDown','ArrowUp'].includes(e.key)){
    const list=[...panel.querySelectorAll('button')];list[(list.indexOf(shadow.activeElement)+(e.key==='ArrowDown'?1:3))%4].focus();e.preventDefault();
   }
 });
 document.body.append(host);
 // The drag region can be entirely transparent, flanked by two unrelated controls.
 // Paint the empty space on the wallpaper itself. Never add a pointer overlay.
 const marked=new Set();
 const root=document.documentElement;
 function clearTop(){
   for(const n of marked)n.removeAttribute('data-pearl-chrome');
   marked.clear();root.style.removeProperty('--pearl-bar');
 }
 function paintTop(){
   if(level==='0'){clearTop();return}
   const frame=document.querySelector('[data-app-shell-frame]');
   if(!frame){clearTop();return}
   const w=root.clientWidth;
   const omit='[role=menu],[role=dialog],dialog,[role=listbox],[data-radix-popper-content-wrapper],.markdown,#thread,[data-message-author-role],[data-app-action-timeline-scroll],[data-composer-surface-variant],[data-sidebar-navigation-root],.ice-nav,aside,[contenteditable=true],input,textarea';
   const parts=new Map(),edges=[];
   const hints='[data-sidebar-navigation-root],.sidebar-navigation,.ice-nav,#stage-slideover-sidebar,[data-app-shell-main-titlebar],[data-app-shell-titlebar],#page-header,[data-app-shell-sidebar]';
   const offset=frame.getBoundingClientRect().top;
   const starts=[offset];
   for(const el of document.querySelectorAll(hints)){
     const r=el.getBoundingClientRect();
     if(r.width>70&&r.height>18)starts.push(r.top);
   }
   const anchors=new Set(document.querySelectorAll('[role=menubar],[data-window-titlebar],[data-app-shell-application-menu-bar=true],[data-app-shell-titlebar-strip],[data-radix-menubar-trigger],[data-right-window-controls]'));
   for(const x of [14,55,94,135,185,238,292,w/2,w-114,w-68,w-22]){
     if(x>0&&x<w)for(const el of document.elementsFromPoint(x,15))anchors.add(el);
   }
   const seen=new Set();
   for(const a of anchors){
     if(a===frame||a.closest(omit))continue;
     for(let n=a;n&&n!==frame&&n!==document.body&&n!==root&&!seen.has(n);n=n.parentElement){
       seen.add(n);
       if(!(n instanceof HTMLElement)||n===host)continue;
       const r=n.getBoundingClientRect();
       if(r.top < -3||r.top>16||r.bottom>54||r.height<10||r.width<1||n.contains(frame)||n.querySelector(omit))continue;
       if(r.top<=3&&r.height>=24&&r.height<=50)edges.push(r.bottom);
       parts.set(n,r);
     }
   }
   const approx=starts.filter(y=>y>=24&&y<=52).sort((a,b)=>Math.abs(a-36)-Math.abs(b-36))[0];
   const end=approx??(edges.length?Math.max(...edges):36);
   const size=Math.max(0,Math.round(end-Math.max(0,offset)))+'px';
   if(root.style.getPropertyValue('--pearl-bar')!==size)root.style.setProperty('--pearl-bar',size);
   for(const n of marked){
     if(!parts.has(n)||parts.get(n).bottom>end+2){n.removeAttribute('data-pearl-chrome');marked.delete(n)}
   }
   for(const [n,r] of parts){
     if(r.bottom>end+2)continue;
     const kind=r.width>w*.82&&r.top<=3&&r.height>=20?'row':offset>=end-2&&n.parentElement!==frame?'outside':'part';
     if(n.getAttribute('data-pearl-chrome')!==kind)n.setAttribute('data-pearl-chrome',kind);
     marked.add(n);
   }
 }
 let queued=false;
 function place(){
   queued=false;
   if(!host.isConnected){destroy();return}
   try{paintTop()}catch{}
   const W=innerWidth,H=innerHeight;
   const bars=document.querySelectorAll('[data-sidebar-navigation-root],.sidebar-navigation,#stage-slideover-sidebar,.ice-nav,[data-app-shell-sidebar],aside,nav[aria-label="Chat history"]');
   let side;
   for(const el of bars){
    const r=el.getBoundingClientRect();
    if(r.left<=35&&r.right>1&&r.right<=Math.min(600,W*.82)&&r.height>H*.42&&(!side||side.right<r.right))side=r;
   }
   const footer=document.querySelector('[aria-label="余额"],[aria-label="用量与限额"],[data-testid*=usage-limit],[data-testid="accounts-profile-button"],[data-testid="profile-button"],[data-app-action-sidebar-footer],#sidebar-footer,[data-crystal-footer]');
   const f=footer?.getBoundingClientRect();
   let edge=side?.right??(f?.right<W*.5?f.right+12:0);
   const validFooter=f&&f.left<edge+10&&f.right<=edge+25&&f.bottom>H-72&&f.height>=20&&f.height<=80;
   let bottom=validFooter?Math.round(Math.max(4,H-(f.top+f.height/2)-17)):9;
   let left=Math.round(edge+13),width=W-left-8;
   const inputs=document.querySelectorAll('[data-composer-surface-variant],.ice-input,[data-composer-surface],form:has(#prompt-textarea)');
   let obstruction=H;
   for(const el of inputs){const r=el.getBoundingClientRect();if(r.width>100&&r.bottom>H-bottom-39&&r.right>left){width=Math.min(width,r.left-left-8);obstruction=Math.min(obstruction,r.top)}}
   const lifted=width<32;
   if(lifted)bottom=Math.ceil(H-obstruction+10);
   if(W-left<42){left=9;bottom=Math.max(bottom,65)}
   button.classList.toggle('compact',width<85);
   const hide=bottom>H-80||W<160||!!document.querySelector('[aria-modal=true]:not([aria-hidden=true]),dialog[open]');
   host.hidden=hide;if(hide&&!panel.hidden)close();
   host.style.left=left+'px';host.style.bottom=bottom+'px';
   const clearance=lifted?W-left-8:width;
   panel.style.left=Math.max(8-left,Math.min(0,clearance-214,W-left-222))+'px';
   panel.style.maxHeight=Math.max(64,H-bottom-55)+'px';
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(place)}}
 const watch=new ResizeObserver(schedule);
 watch.observe(document.documentElement);
 const timer=setInterval(schedule,1000);
 window.addEventListener('resize',schedule,{signal:events.signal});
 function destroy(){clearTop();events.abort();watch.disconnect();clearInterval(timer);host.remove()}
 host.crystal={sync,destroy,pending:''};sync(level);place();return 'ready';
}
if(typeof module!=='undefined')module.exports=mountCrystal;
