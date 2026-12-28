const assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const url=process.argv[2]||'work/play/index.html';
 fs.mkdirSync('work/qa',{recursive:true});
 try{
  const errors=[],p=await b.newPage({viewport:{width:390,height:820},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6200);
  const cdp=await p.context().newCDPSession(p);
  const wait=t=>p.waitForTimeout(t),tap=s=>p.tap(s);
  const touch=async(type,...pts)=>{
   await cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pts.map(([x,y],id)=>({x:Math.round(x),y:Math.round(y),id:id+1}))});
   await wait(55)
  };
  const pos=pt=>p.evaluate(pt=>{
   const m=parkMap,r=m.stage.getBoundingClientRect(),[x,y]=G.project(...pt);
   return [r.left+(m.x+x*m.z)*r.width/390,r.top+(m.y+y*m.z)*r.width/390]
  },pt);
  const snap=async name=>{await wait(295);await p.screenshot({path:'work/qa/v3-'+name+'.png'})};
  const ready=async()=>{await p.waitForSelector('#town.on #townStage');await p.waitForFunction(()=>parkMap.hits.length>=10)};
  const items=()=>p.evaluate(()=>parkMap.items);
  const edit=()=>p.evaluate(()=>parkMap.edit);
  await p.goto(/^https?:/.test(url)?url:pathToFileURL(path.resolve(url)).href);await ready();await snap('town');
  const start=await items(),x=await p.evaluate(()=>parkMap.x);
  await touch('Start',[140,430]);await touch('Move',[182,480]);await touch('End');
  assert((await p.evaluate(()=>parkMap.x))>x+34);
  await tap('#townHome');await touch('Start',[122,410],[260,410]);await touch('Move',[74,410],[310,410]);await touch('End');
  assert(await p.evaluate(()=>parkMap.z>1.55&&!parkMap.edit));await snap('zoom');
  await tap('#townHome');assert.equal(await p.evaluate(()=>parkMap.z),1);
  await tap('#village');await snap('choose');await tap('[data-place=bed]');
  assert((await edit()).valid);
  const from=await pos(await p.evaluate(()=>G.center(parkMap.edit.item)));
  await touch('Start',from);await touch('Move',await pos([-3,-1]));await touch('End');
  assert(!(await edit()).valid&&await p.isDisabled('#placeHere'));await tap('#cancelBuild');assert.deepEqual(await items(),start);
  await tap('#village');
  const tile=await p.locator('[data-place=bed]').boundingBox();
  await touch('Start',[tile.x+30,tile.y+32]);await touch('Move',[tile.x+30,tile.y-30]);await touch('Move',[202,331]);await touch('End');
  assert.equal((await edit())?.item[0],'bed');await tap('#cancelBuild');
  await tap('#village');await tap('[data-place=lane]');assert((await edit()).valid);await tap('#placeHere');
  assert.equal((await items()).at(-1)[0],'lane');
  await p.waitForTimeout(255);
  const pin=await pos(await p.evaluate(()=>G.center(parkMap.items.at(-1))));
  await touch('Start',pin);await wait(468);await touch('End');assert.equal((await edit())?.item[0],'lane');
  await tap('#removeProp');assert.deepEqual(await items(),start);
  const held=await pos([-3,-1,1.45]);
  await touch('Start',held);await wait(465);assert.equal((await edit())?.index,0);
  await touch('Move',[held[0]+110,held[1]+55]);await touch('End');
  assert(!(await edit()).valid);assert(await p.isDisabled('#placeHere'));await snap('red');
  const grab=await pos([2,-1,1.45]);
  await touch('Start',grab);await touch('Move',[held[0]-22,held[1]-11]);await touch('End');
  assert.deepEqual((await edit()).item,['shop0',-6,-3]);assert((await edit()).valid);
  await snap('green');await tap('#placeHere');assert.equal((await items())[0][1],-6);
  await tap('#village');await tap('[data-place=tree0]');assert((await edit()).valid);await tap('#placeHere');
  const saved=await items();assert.equal(saved.length,start.length+1);
  await p.reload();await ready();assert.deepEqual(await items(),saved);await snap('saved');
  await tap('#village');await tap('[data-place=farm]');assert.equal((await edit()).index,1);
  await tap('#cancelBuild');await tap('#townHome');await tap('#warehouse');await p.waitForSelector('.supply');await tap('#ledgerBack');
  await tap('#myBook');await p.waitForSelector('[data-do=shelf-4]');await tap('#ledgerBack');
  await tap('#trade');await p.waitForSelector('#game.on');assert.equal(await p.evaluate(()=>state.id),1);
  await tap('#game [data-go=map]');await ready();assert.deepEqual(await items(),saved);
  const old=JSON.stringify({version:5,unlocked:13,stars:{1:3,12:2},coins:257,stock:[2,3,4,1,5,1],built:[2,1,0,0,0],best:{12:8940}});
  // This empty disposable Playwright context simulates first launch with a legacy player.
  const legacy=await b.newPage({viewport:{width:375,height:667},hasTouch:true,isMobile:true});
  legacy.setDefaultTimeout(6000);legacy.on('pageerror',e=>errors.push(e.message));
  await legacy.addInitScript(raw=>{if(!localStorage.getItem('dessert-town-progress'))localStorage.setItem('dessert-town-progress',raw)},old);
  await legacy.goto(p.url());await legacy.waitForSelector('#town.on #townStage');
  assert(await legacy.evaluate(()=>progress.best[12]===8940&&progress.unlocked===13&&progress.coins===257&&parkMap.scene.doors.has('shop1')));
  await legacy.tap('#village');await legacy.tap('[data-place=bed]');await legacy.tap('#placeHere');
  assert.equal(await legacy.evaluate(()=>localStorage.getItem('dessert-town-progress')),old);
  const funds=()=>legacy.evaluate(()=>[P.free(progress),progress.coins,progress.stock[4]]);
  await legacy.evaluate(()=>{progress.stars={1:3,2:3,3:3,4:3,5:3,12:2};save()});
  const before=await funds(),cost=await legacy.evaluate(()=>P.project(progress,2));assert(cost.can);
  await legacy.tap('#village');await legacy.tap('[data-place=shop2]');await legacy.tap('#cancelBuild');
  assert.deepEqual(await funds(),before);await legacy.tap('#village');await legacy.tap('[data-place=shop2]');
  await legacy.tap('#placeHere');assert.deepEqual(await funds(),[before[0]-cost.stars,before[1]-cost.coins,before[2]-cost.sugar]);
  await legacy.reload();await legacy.waitForSelector('#townStage');
  assert(await legacy.evaluate(()=>parkMap.scene.doors.has('shop2')&&progress.built[2]===1));
  await legacy.tap('#trade');await legacy.waitForSelector('#game.on');
  assert.equal(await legacy.evaluate(()=>state.id),13);
  assert.deepEqual(errors,[]);
  console.log('PASS touch pan / pinch / long-press / placement / collision / cancel / reload / all five tabs / separate saves / legacy level 13')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
