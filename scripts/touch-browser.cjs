const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.TEST_URL||'http://127.0.0.1:8080';
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:640,height:360},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  await page.goto(base+'/games/squadron-mission-mars/index.html');await page.locator('#start').click();await page.locator('.orbital-joy').waitFor();
  const client=await page.context().newCDPSession(page);
  const center=async sel=>{const r=await page.locator(sel).boundingBox();assert(r);return {x:r.x+r.width/2,y:r.y+r.height/2}};
  const joy=await center('.orbital-joy'),boost=await center('.orbital-boost'),fire=await center('.orbital-fire');
  const touch=async(type,points)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:points});
  const j={x:joy.x+27,y:joy.y-15,id:1},f={...fire,id:2},b={...boost,id:3};
  await touch('touchStart',[j]);await touch('touchStart',[j,f]);await touch('touchStart',[j,f,b]);
  assert.match(await page.locator('.orbital-nub').evaluate(e=>e.style.transform),/translate/);
  assert.equal(await page.locator('.orbital-fire').getAttribute('aria-pressed'),'true');assert.equal(await page.locator('.orbital-boost').getAttribute('aria-pressed'),'true');
  await touch('touchEnd',[]);assert.equal(await page.locator('.orbital-nub').evaluate(e=>e.style.transform),'');assert.equal(await page.locator('.orbital-fire').getAttribute('aria-pressed'),'false');assert.equal(await page.locator('.orbital-boost').getAttribute('aria-pressed'),'false');
  await page.locator('.orbital-pause').tap();await page.locator('#pause').waitFor();await page.locator('#resume').tap();await page.locator('.orbital-joy').waitFor();
  await page.close();console.log('PASS SQUADRON real multitouch joystick, boost, fire and pause');
  const world=await browser.newPage({viewport:{width:640,height:360},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  await world.goto(base+'/games/lowlight-worlds/index.html');await world.locator('#mode').selectOption('free');await world.locator('#cards button').first().click();const flight=world.frameLocator('#game');await flight.locator('.orbital-joy').waitFor({timeout:60000});
  const box=await flight.locator('.orbital-joy').boundingBox();assert(box);
  const c=await world.context().newCDPSession(world);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width*.72,y:box.y+box.height*.25,id:1}]});
  const frame=world.frames().find(f=>f!==world.mainFrame());assert(frame);
  assert(await frame.evaluate(()=>DockTouch.active&&DockTouch.x>0&&DockTouch.y>0));
  const bb=await flight.locator('.orbital-boost').boundingBox();assert(bb);
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width*.72,y:box.y+box.height*.25,id:1},{x:bb.x+bb.width/2,y:bb.y+bb.height/2,id:2}]});
  assert(await frame.evaluate(()=>DockTouch.active&&DockTouch.boost));
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert(await frame.evaluate(()=>!DockTouch.active&&!DockTouch.boost&&DockTouch.x===0&&DockTouch.y===0));
  await flight.locator('.orbital-pause').tap();assert(await frame.evaluate(()=>!!pe));await flight.locator('.orbital-pause').tap();assert(await frame.evaluate(()=>!pe));
  await world.close();console.log('PASS LOWLIGHT Worlds real multitouch joystick, boost and pause');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
