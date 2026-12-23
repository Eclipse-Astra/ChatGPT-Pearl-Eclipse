// Optional offline regression test. Requires Playwright and a local Chrome installation.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),url=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1400,height:830},offline:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(2900);
 const f=path.resolve(__dirname,'Preview.html');
 await page.goto(url.pathToFileURL(f).href);const tag='#eclipse-crystal-dock-v1',dock=page.locator(tag),t=dock.locator('#toggle'),r=dock.locator('#clarity'),p=dock.locator('#panel');

 const read=async()=>page.evaluate(()=>{
 const data={};
 for(const selector of ['article','.ice-reply','p[data-user-message-bubble]','.ice-reply p','[aria-label=复制]','textarea','.send','.ice-nav','#projectName','header','footer']){
 const s=getComputedStyle(document.querySelector(selector));data[selector]=[s.color,s.backgroundColor,s.backgroundImage.slice(0,65),s.boxShadow.slice(0,38),s.textShadow.slice(0,41)];
 }return data;
 });
 const amount=async()=>page.evaluate(()=>document.documentElement.style.getPropertyValue('--pearl-read'));
 const tick=async()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const open=async()=>{if(!await p.isVisible())await t.click();await tick()};
 const pick=async label=>{await open();await p.locator(':scope > button').filter({hasText:label}).click();await tick()};
 await open();const zero=await read();assert.equal(zero[".ice-reply p"][0],"rgb(255, 255, 255)");
 assert.equal(await r.inputValue(),'0');assert.equal(await amount(),'');
 const b=await r.boundingBox(),y=b.y+b.height/2;await page.mouse.move(b.x+7.5,y);await page.mouse.down();await page.mouse.move(b.x+7.5+(b.width-15)*.65,y,{steps:10});
 assert.equal(await amount(),'0.65');await page.mouse.up();await tick();const mid=await read();
 
 for(const s of ['article','.ice-reply','p[data-user-message-bubble]','.ice-reply p','[aria-label=复制]','textarea','.ice-nav','header','footer'])assert.notDeepEqual(mid[s],zero[s],s+' not updated');
 await page.reload();await open();assert.equal(await amount(),'0.65');await r.press('ArrowUp');assert.equal(await r.inputValue(),'66');await r.press('ArrowLeft');assert.equal(await r.inputValue(),'65');await r.press('End');await tick();assert.equal(await amount(),'1');await r.press('Home');await tick();assert.equal(await amount(),'');assert.deepEqual(await read(),zero);await r.press('End');await r.press('Escape');assert(!await p.isVisible());
 for (const label of ['太阳','经典','月光']){await pick(label);assert.equal(await amount(),'1');assert.equal(await r.inputValue(),'100')}
 await pick('暂停');assert.equal(await amount(),'');await open();assert(await r.isDisabled());await pick('经典');assert.equal(await amount(),'1');await page.locator('#projectName').click();
 assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--pr-ink')),'');await page.keyboard.press('Escape');await tick();assert.notEqual(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--pr-ink')),'');
 await pick('月光');await open();await dock.locator('#restore').click();await page.mouse.move(810,500);await tick();assert.equal(await amount(),'');assert.deepEqual(await read(),zero);await page.reload();await open();assert.equal(await r.inputValue(),'0');
 for (const [width,height] of [[1024,600],[800,520],[393,740],[375,420]]){
 await page.setViewportSize({width,height});await tick();await open();const z=await p.boundingBox();assert(z&&z.x>=0&&z.x+z.width<=width&&z.y>=0&&z.y+z.height<=height);}
 await page.setViewportSize({width:1366,height:768});await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('storage disabled')}}));await page.reload();await open();await r.press('ArrowRight');assert.equal(await amount(),'0.01');
 assert.deepEqual(errors,[]);console.log('PASS drag/keyboard/persistence/reset/pausing/brightness/edit guard/resize/storage denied');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
