// Local optical and geometry tests. The native glyphs live above the theme.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),url=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const errors=[],target=url.pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'Preview.html'))).href;
  const page=await browser.newPage({viewport:{width:1320,height:720},offline:true,colorScheme:'dark'});
  page.setDefaultTimeout(3000);page.on('pageerror',e=>errors.push(e.message));
  const next=()=>page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
  const band='#eclipse-caption-crystals',dock=page.locator('#eclipse-crystal-dock-v1');
  const test=async(width,height)=>{
    await next();const state=await page.evaluate(tag=>{
      const elem=document.querySelector(tag),rect=elem.getBoundingClientRect(),root=elem.shadowRoot;
      return {x:innerWidth-rect.x,w:rect.width,h:rect.height,top:rect.top,inside:root.querySelectorAll('button,input,a,svg').length,
        pe:getComputedStyle(elem).pointerEvents,centers:[...root.querySelectorAll('i')].map(e=>{
         const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
         return [innerWidth-x,y,document.elementsFromPoint(x,y).includes(elem)];
        })};
    },band);
    assert.equal(state.inside,0);assert.equal(state.pe,'none');assert.equal(state.w,width);assert.equal(state.x,width);assert.equal(state.top,0);assert.equal(state.h,height);
    assert.equal(state.centers.length,3);state.centers.forEach(([x,y,blocks],i)=>{assert(Math.abs(x-(2.5-i)*width/3)<.6);assert(Math.abs(y-height/2)<.6);assert(!blocks)});
  };
  const hidden=async()=>{await next();assert(await page.locator(band).isHidden())};
  const pick=async name=>{if(!await dock.locator('#panel').isVisible())await dock.locator('#toggle').click();await dock.locator('#panel > button').filter({hasText:name}).click()};
  const sample=async(name,width=1320)=>{
   if(process.env.PEARL_INSPECT)await page.screenshot({path:path.join(process.env.PEARL_INSPECT,name+'.png'),clip:{x:0,y:0,width,height:115}});
  };
  await page.goto(target);
  for(const v of ['经典','月光','太阳']){await pick(v);await test(138,36)}
  await sample('white');
  await dock.locator('#toggle').click();await dock.locator('#clarity').press('End');await test(138,36);
  await pick('暂停');await hidden();await pick('月光');await test(138,36);
  await page.emulateMedia({colorScheme:'light'});await test(138,36);await sample('dark');
  await page.emulateMedia({colorScheme:'dark',forcedColors:'active'});await hidden();
  await page.emulateMedia({forcedColors:'none'});await test(138,36);
  await page.setViewportSize({width:392,height:690});await test(96,36);await sample('compact',392);
  await page.setViewportSize({width:1120,height:725});await test(138,36);
  const rect=async(w,h,visible=true)=>{await page.evaluate(([w,h,visible])=>{const o=navigator.windowControlsOverlay;o.visible=visible;o.getTitlebarAreaRect=()=>new DOMRect(0,0,innerWidth-w,h);o.dispatchEvent(new Event('geometrychange'))},[w,h,visible])};
  await rect(164.5,40);await test(164.5,40);await rect(108,29);await test(108,29);
  await rect(0,36);await hidden();await rect(138,36,false);await hidden();
  await rect(138,36);await test(138,36);
  await page.evaluate(()=>{document.getElementById('eclipse-crystal-dock-v1').crystal.destroy()});
  assert.equal(await page.locator(band).count(),0);
  await page.goto(target+'?htmlButtons=1');await hidden();
  await page.evaluate(()=>{const o=new EventTarget();o.visible=true;o.getTitlebarAreaRect=()=>new DOMRect(0,0,innerWidth-138,36);Object.defineProperty(navigator,'windowControlsOverlay',{value:o,configurable:true});window.dispatchEvent(new Event('resize'))});
  await hidden();assert.deepEqual(errors,[]);
  console.log('PASS caption bounds, centers, hit tests, three modes, reading, color schemes, resize, geometrychange, pause, cleanup and custom HTML fallback');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
