const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const p=await b.newPage({viewport:{width:375,height:740},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);
  const url=process.argv[2]||'work/play/index.html';
  await p.goto(url.startsWith('https://')?url:pathToFileURL(path.resolve(url)).href,{waitUntil:'domcontentloaded'});
  const tap=s=>p.tap(s),act=a=>tap('[data-do="'+a+'"]');
  async function at(pt){
   await p.waitForFunction(()=>parkMap?.hits.length>0);
   const xy=await p.evaluate(pt=>{
    const m=parkMap,r=m.stage.getBoundingClientRect(),[x,y]=G.project(...pt);
    return [r.left+(m.x+x*m.z)*r.width/390,r.top+(m.y+y*m.z)*r.width/390]
   },pt);
   await p.touchscreen.tap(...xy)
  }
  const farm=()=>at([3,1,.2]),bakery=()=>at([-3.5,-2.5,1.5]);
  await p.waitForSelector('#town.on');await farm();await p.waitForFunction(()=>progress.market.crop>0);
  await p.reload();await p.waitForFunction(()=>progress.market.ripe<Date.now());await farm();
  await p.waitForFunction(()=>progress.stock[0]>0);await bakery();await act('bake');
  await p.waitForFunction(()=>parkMap.agents.size>0);await p.waitForFunction(()=>progress.sold[0]===1);
  assert(await p.evaluate(()=>progress.coins===10&&progress.sold[0]===1&&progress.sweets[0]===0&&$('modal').hidden));
  await tap('#town .audio');await tap('.townLinks button:last-child');assert.match(await p.innerText('#details'),/10 金/);await tap('#modalNext');
  await tap('#trade');await p.waitForSelector('#board.learnSwap');
  const swap=async(a,c)=>{
   const cell=i=>p.locator('#slots button').nth(i).boundingBox();
   const u=await cell(a),v=await cell(c);
   if(a===c){await p.mouse.dblclick(u.x+15,u.y+15,{delay:65});return}
   await p.mouse.move(u.x+15,u.y+15);await p.mouse.down();await p.mouse.move(v.x+15,v.y+15,{steps:5});await p.mouse.up()
  };
  for(let i=0;i<16;i++){
   const move=await p.evaluate(()=>{if(state.finished)return null;const {a,b}=C.ranked(state)[0];return !state.turns?[20,28]:[a,b]});
   if(!move)break;
   await swap(...move);await p.waitForFunction(t=>state.finished||(!state.locked&&state.turns>t),i)
  }
  await p.waitForSelector('.wonStars');assert.match(await p.innerText('#details'),/紫莓糖/);
  const stars=await p.locator('.wonStars .earned').count();
  await tap('#modalNext');await act('upgrade-0');
  await p.waitForFunction(()=>progress.built[0]===2);await p.reload();await p.waitForSelector('#town.on');
  assert.deepEqual(await p.evaluate(()=>[P.free(progress),progress.built[0],progress.stock[4],progress.coins,progress.sold[0]]),[stars-1,2,1,0,1]);
  await bakery();await act('batch');await act('fold');await p.reload();await p.waitForSelector('#town.on');
  await p.waitForFunction(()=>progress.sold[0]===3,null,{timeout:24000});
  assert(await p.evaluate(()=>progress.market.total===progress.coins+10&&progress.book[0]===3&&progress.stock[0]===0&&progress.stock[5]===0));
  const cost=await p.evaluate(()=>P.project(progress,5));
  if(cost.can){await farm();await act('upgrade-5');await p.waitForFunction(()=>progress.market.field===2)}
  assert.deepEqual(errors,[]);console.log('PASS planting, harvesting, customer visit, sale, real swipes, building, queue reload and repeat sales')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
