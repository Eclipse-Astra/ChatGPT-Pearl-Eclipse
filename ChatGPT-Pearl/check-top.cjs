// Optional local regression suite for the desktop theme. No connection to a live client.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),url=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const page=await browser.newPage({viewport:{width:1400,height:830},offline:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(3200);
  const target=path.resolve(process.argv[2]||path.join(__dirname,'Preview.html'));
  await page.goto(url.pathToFileURL(target).href+'?htmlButtons=1');
  const dock=page.locator('#eclipse-crystal-dock-v1'),panel=dock.locator('#panel'),slider=dock.locator('#clarity');
  const open=async()=>{if(!await panel.isVisible())await dock.locator('#toggle').click()};
  const pick=async name=>{await open();await panel.locator(':scope > button').filter({hasText:name}).click()};
  const next=async()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const snap=async filename=>{if(process.env.PEARL_INSPECT)await page.screenshot({path:path.join(process.env.PEARL_INSPECT,filename+'.png'),clip:{x:0,y:0,width:page.viewportSize().width,height:105}})};
  const read=async()=>page.evaluate(()=>{
   const left=document.querySelector('[role=menubar] button');
   const controls=Array.from(document.querySelectorAll('.demo-caption button,.demo-actions button'));
   return {ink:getComputedStyle(left).color,buttons:controls.map(b=>{
     const svg=b.querySelector('svg'),r=b.getBoundingClientRect(),s=getComputedStyle(b);
     return [b.getAttribute('data-pearl-action'),s.color,getComputedStyle(svg.querySelector('path')).stroke,getComputedStyle(svg).fill,s.opacity,b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))];
   })};
  });
  const verify=async()=>{
    await next();const {ink,buttons}=await read();
    assert.equal(buttons.length,6);assert.notEqual(ink,'rgb(255, 255, 255)');
    for(const [i,b] of buttons.entries())assert.deepEqual(b,[i<3?'bar':'header',ink,ink,'none','1',true]);
  };
  await verify();await snap('top-default');
  for(const mode of ['经典','月光','太阳']){
    await pick(mode);
    for(const key of ['Home','End','Home']){
     await open();await slider.press(key);await slider.press('Escape');await verify();
    }
  }
  await page.locator('#projectName').click();await next();
  const editing=await read();assert.equal(editing.ink,editing.buttons[0][2]);assert.equal(editing.ink,'rgb(36, 22, 76)');
  assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--pr-ink')),'');
  await page.keyboard.press('Escape');await next();
  const left=page.locator('[role=menubar] button').first(),right=page.locator('.demo-caption button').first(),action=page.locator('.demo-actions button').first();
  const hover=async el=>{await el.hover();return el.evaluate(n=>getComputedStyle(n).backgroundColor)};
  const color=await hover(left);assert.notEqual(color,'rgba(0, 0, 0, 0)');
  assert.equal(await hover(right),color);assert.equal(await hover(action),color);await snap('top-hover');
  assert.equal(await hover(page.locator('.demo-caption button').last()),'rgb(255, 167, 187)');
  await page.mouse.move(40,109);
  await page.evaluate(()=>{
   const box=document.createElement('header');box.id='test-bar';box.setAttribute('data-window-titlebar','');box.style='position:fixed;inset:0 0 auto;height:36px;padding:0;display:flex;justify-content:space-between;z-index:5';
   box.innerHTML='<div role="menubar"><button>文件</button><button>编辑</button></div><div data-right-window-controls><button style="opacity:.4;color:white" aria-label="Maximize"><svg width="16" height="16" fill="white"><path d="M0 0h16v16H0z"/></svg></button><button disabled>disabled</button></div>';document.querySelector('main').appendChild(box);
   const menu=document.createElement('div');menu.setAttribute('role','menu');menu.innerHTML='<button style="color:rgb(91, 66, 45)">X</button>';box._menu=menu;
   const bar=document.createElement('div');bar.id='floating';bar.style='position:fixed;top:39px;right:0;display:flex;background:#0b132e;z-index:7';bar.innerHTML='<button style="width:35px;height:32px"><svg stroke="white"></svg></button>'.repeat(3);document.body.appendChild(bar);
   window.dispatchEvent(new Event('resize'));
  });
  await next();
  assert.equal(await page.locator('#test-bar').getAttribute('data-pearl-chrome'),'row');
  await page.evaluate(()=>window.dispatchEvent(new Event('resize')));await next();
  const row=await page.evaluate(()=>{const ref=document.querySelector('#test-bar [role=menubar] button'),b=document.querySelector('#test-bar [data-right-window-controls] button');return [getComputedStyle(ref).color,getComputedStyle(b).color,getComputedStyle(b.querySelector('svg')).fill]});
  assert.equal(row[0],row[1]);assert.equal(row[0],row[2]);
  await page.evaluate(()=>{const b=document.querySelector('#test-bar'); b.appendChild(b._menu);window.dispatchEvent(new Event('resize'))});
  await next();
  const state=await page.evaluate(()=>{
   const get=q=>document.querySelector(q);
   const n=get('#test-bar button[aria-label]'),m=get('#test-bar [role=menu] button');
   return [get('#test-bar').getAttribute('data-pearl-chrome'),getComputedStyle(n).color,getComputedStyle(n.querySelector('svg')).fill,getComputedStyle(n).opacity,getComputedStyle(m).color,m.getAttribute('data-pearl-action'),getComputedStyle(get('#test-bar button:disabled')).opacity,getComputedStyle(get('#floating button')).backgroundImage.slice(0,15),document.querySelectorAll('#floating button[data-pearl-action=loose]').length];
  });
  assert.equal(state[0],null);assert.equal(state[1],state[2]);assert.equal(state[3],'1');assert.equal(state[4],'rgb(91, 66, 45)');assert.equal(state[5],null);assert.match(state[7],/linear-gradient/);assert.equal(state[8],3);
  await page.evaluate(()=>{document.querySelector('#test-bar').remove();document.querySelector('#floating').remove();window.dispatchEvent(new Event('resize'))});
  await next();await verify();await pick('暂停');assert.equal(await page.locator('[data-pearl-action]').count(),0);await pick('月光');await verify();
  await page.setViewportSize({width:393,height:740});await verify();await snap('top-mobile');
  assert.deepEqual(errors,[]);console.log('PASS left/right icon parity, six click targets, hover, open menu exclusion, detached actions, brightness, reading, pause, resize');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
