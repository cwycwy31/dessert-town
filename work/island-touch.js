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
  const snap=async name=>{await wait(295);await p.screenshot({path:'work/qa/orchard-'+name+'.png'})};
  const ready=async()=>{await p.waitForSelector('#town.on #townStage');await p.waitForFunction(()=>parkMap.hits.length>=10)};
  const items=()=>p.evaluate(()=>parkMap.items);
  const edit=()=>p.evaluate(()=>parkMap.edit);
  await p.goto(/^https?:/.test(url)?url:pathToFileURL(path.resolve(url)).href);await ready();await snap('town');
  const record=process.argv.includes('--record'),finish=record?await require('./record-town')(b,p,cdp):null;
  const pause=(ms=455)=>wait(record?ms:75);
  const start=await items(),[x,z]=await p.evaluate(()=>[parkMap.x,parkMap.z]);
  const ramp=async(a,b,n=9)=>{
   for(let i=1;i<=n;i++)await touch('Move',a.map((x,j)=>x+(b[j]-x)*i/n))
  };
  await pause(900);
  await touch('Start',[140,430]);await ramp([140,430],[195,489],record?8:2);await touch('End');
  assert((await p.evaluate(()=>parkMap.x))>x+43);
  await tap('#townHome');await pause();
  await touch('Start',[122,410],[260,410]);
  for(let i=1;i<=8;i++)await touch('Move',[122-i*6,410],[260+i*6,410]);await touch('End');
  assert(await p.evaluate(()=>parkMap.z>1.55&&!parkMap.edit));await snap('zoom');await pause();
  await tap('#townHome');assert.equal(await p.evaluate(()=>parkMap.z),z);await pause();
  const held=await pos([-3.5,-2.5,2]),blocked=await pos([3.5,.5,2]),goal=await pos([-3.5,-5.5,2]);
  await touch('Start',held);await wait(511);assert.equal((await edit())?.index,0);
  await ramp(held,blocked,record?13:2);await touch('End');
  assert(!(await edit()).valid);assert(await p.isDisabled('#placeHere'));await snap('red');await pause(645);
  await touch('Start',blocked);await ramp(blocked,goal,record?13:2);await touch('End');
  assert.deepEqual((await edit()).item,['shop0',-6,-8]);assert((await edit()).valid);
  await snap('green');await pause(510);await tap('#placeHere');await pause(720);
  assert.equal((await items())[0][2],-8);
  const farm=await pos([6,4]),farmTo=await pos([8,4]);
  await touch('Start',farm);await wait(540);assert.equal((await edit()).index,4);
  await ramp(farm,farmTo);await touch('End');assert((await edit()).valid);await pause();
  await tap('#placeHere');await pause();
  await tap('#village');await snap('choose');await pause();await tap('[data-place=lane]');await pause();
  const a=await pos([4.5,6.5]),corner=await pos([9.5,6.5]),end=await pos([9.5,4.5]);
  await touch('Start',a);await ramp(a,corner,record?16:3);await ramp(corner,end,record?8:2);await touch('End');
  const paved=await edit();assert(paved.valid&&paved.tiles.length===8,JSON.stringify(paved));
  await snap('road');await pause();await tap('#placeHere');await pause(720);
  assert.equal((await items()).length,start.length+7);
  await tap('#village');await pause();const tile=await p.locator('[data-place=bed]').boundingBox();
  const center=[tile.x+30,tile.y+32];await touch('Start',center);
  await ramp(center,await pos([7,7.5]),record?15:5);await touch('End');
  assert.deepEqual((await edit()).item,['bed',6,7]);assert((await edit()).valid);await pause(730);await tap('#placeHere');
  const saved=await items();assert.equal(saved.length,start.length+8);await pause(1010);
  await p.reload();await ready();assert.deepEqual(await items(),saved);await snap('saved');await pause(945);
  if(finish)await finish();
  await tap('#village');await tap('[data-place=tree0]');assert((await edit()).valid);await tap('#cancelBuild');
  assert.deepEqual(await items(),saved);
  await touch('Start',await pos([9.5,5.5]));await wait(477);await touch('End');
  assert((await edit()).erasing&&(await edit()).valid);await tap('#placeHere');assert.equal((await items()).length,saved.length-1);
  await p.reload();await ready();
  const beforeTrade=await items();
  await tap('#village');await tap('[data-place=farm]');assert.equal((await edit()).index,1);
  await tap('#cancelBuild');await tap('#townHome');await tap('#warehouse');await p.waitForSelector('.supply');await tap('#ledgerBack');
  await tap('#myBook');await p.waitForSelector('[data-do=shelf-4]');await tap('#ledgerBack');
  await tap('#trade');await p.waitForSelector('#game.on');assert.equal(await p.evaluate(()=>state.id),1);
  await tap('#game [data-go=map]');await ready();assert.deepEqual(await items(),beforeTrade);
  const old=JSON.stringify({version:5,unlocked:13,stars:{1:3,12:2},coins:257,stock:[2,3,4,1,5,1],built:[2,1,0,0,0],best:{12:8940}});
  // This empty disposable Playwright context simulates first launch with a legacy player.
  const legacy=await b.newPage({viewport:{width:375,height:667},hasTouch:true,isMobile:true});
  legacy.setDefaultTimeout(6000);legacy.on('pageerror',e=>errors.push(e.message));
  await legacy.addInitScript(raw=>{if(!localStorage.getItem('dessert-town-progress'))localStorage.setItem('dessert-town-progress',raw)},old);
  await legacy.goto(p.url());await legacy.waitForSelector('#town.on #townStage');
  assert(await legacy.evaluate(()=>progress.best[12]===8940&&progress.unlocked===13&&progress.coins===257&&parkMap.scene.doors.size===1&&progress.built[1]===1));
  await legacy.tap('#village');await legacy.tap('[data-place=bed]');await legacy.tap('#placeHere');
  assert.equal(await legacy.evaluate(()=>localStorage.getItem('dessert-town-progress')),old);
  await legacy.reload();await legacy.waitForSelector('#townStage');
  assert(await legacy.evaluate(()=>progress.built[1]===1&&progress.orchard.version===2));
  await legacy.tap('#trade');await legacy.waitForSelector('#game.on');
  assert.equal(await legacy.evaluate(()=>state.id),13);
  assert.deepEqual(errors,[]);
  console.log('PASS pan / pinch / shop / field / road brush and eraser / decorations / placement / collision / cancel / reload / all five tabs / separate saves / legacy level 13')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
