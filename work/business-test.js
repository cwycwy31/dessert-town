const assert=require('node:assert/strict'),path=require('path'),{pathToFileURL}=require('url'),{chromium}=require('playwright');
const P=require('./pantry'),M=P.market,key='2026-03-17';
{
 const p=P.migrate({});
 assert(!M.close(p,key,1));assert(M.trial(p));assert(!M.trial(p));
 assert(M.plant(p,2));assert(!M.plant(p,1));assert(!M.collect(p));
 assert(!M.bake(p,0,3));assert.equal(p.stock[0],2);assert(M.bake(p,0,2));
 assert.equal(M.sale(p,0,key),12);assert.equal(M.forecast(p).add,12);
 const r=M.close(p,key,1);
 assert.equal(p.coins,24);assert.equal(r.till[0],24);assert.equal(p.today.orders,2);
 assert(!M.close(p,key,1));assert(!M.active(p,0));assert(!M.trial(p));
 const q=P.migrate(JSON.parse(JSON.stringify(p)));
 assert.deepEqual(q.market,p.market);assert(M.collect(q));assert(!M.collect(q));assert.equal(q.stock[2],3);
}
{
 const p=P.migrate({version:4,coins:500,stars:{1:3},stock:Array(6).fill(60)});
 assert(!M.trial(p));assert(P.upgrade(p,0));assert(P.upgrade(p,0));assert(!M.select(p,0,2));
 assert(M.select(p,0,1));assert(!M.bake(p,1,1.5));assert(M.bake(p,1,6));
 const base=M.status(p,0);
 assert(M.rate(p,0,2));assert(M.status(p,0).price>base.price);
 assert(M.rate(p,0,0));assert(M.status(p,0).price<base.price);
 assert(M.expand(p,0));assert(M.expand(p,0));assert(!M.expand(p,0));
 assert(M.buy(p,'3'));assert.equal(p.market.spent,61);
 assert.equal(M.status(p,0).cap,5);
 assert(M.sale(p,1,key));assert(!M.rate(p,0,2));
 const day=M.close(p,key,1);
 assert.equal(day.guests[0],5);assert.equal(p.sweets[1],1);assert(!M.close(p,key,1));
 assert.equal(p.market.day,2);assert(M.status(p,0).hot);assert(M.rate(p,0,2));
}
{
 const p=P.migrate({});
 for(let i=1;i<=60;i++)P.win(p,{id:i,score:1234,specials:2,maxChain:3},3,key);
 for(let i=0;i<5;i++){
  assert(P.upgrade(p,i));assert(P.upgrade(p,i));assert.equal(M.options(p,i).length,12);
  assert(M.select(p,i,M.feature(p,i)));assert(M.bake(p,M.menu(p,i),3));
 }
 const f=M.forecast(p),cash=p.coins;
 assert.equal(f.waiting,10);
 assert.deepEqual(M.close(p,key,1).guests,[2,2,2,2,2]);
 assert.equal(p.coins,cash+f.add);assert.equal(P.sum(p.sweets),5);
}
console.log('Business rules, guest limits, stock, receipts, garden and compatibility PASS');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const p=await b.newPage({viewport:{width:360,height:715},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5000);
  const tap=s=>p.tap(s),act=s=>tap('[data-do="'+s+'"]'),biz=s=>tap('[data-biz="'+s+'"]');
  await p.goto(pathToFileURL(path.resolve(process.argv[2]||'work/play/index.html')).href);
  await tap('#townDoor');await p.waitForFunction(()=>$('greenway').width===2200);
  const z=await p.evaluate(()=>parkMap.z);
  await tap('#zoomIn');assert(await p.evaluate(a=>parkMap.z>a,z));
  await tap('#locatePark');await p.waitForTimeout(380);
  const cdp=await p.context().newCDPSession(p);
  const touches=(type,xs)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:xs.map((x,id)=>({x,y:310,id}))});
  await touches('touchStart',[125,225]);await touches('touchMove',[80,270]);await touches('touchEnd',[]);
  assert(await p.evaluate(a=>parkMap.z>a+.2&&!deskOpen,z));
  await p.mouse.move(130,315);await p.mouse.down();await p.mouse.move(202,336,{steps:5});await p.mouse.up();
  assert(await p.evaluate(()=>parkMap.x>230&&!deskOpen));
  await tap('#locatePark');await tap('#riverTrip');await act('farm');await biz('sow-0');
  assert.equal(await p.locator('.seedBed img').count(),4);
  assert.equal(await p.locator('.orchard.ripe').count(),0);
  await tap('#locatePark');
  await act('house-0');await act('trial');await act('batch');await biz('make-2');await act('quick-0');
  assert.equal(await p.evaluate(()=>progress.coins),12);
  await act('finish');await biz('close-1');await p.reload();await tap('#townDoor');
  assert(await p.evaluate(()=>progress.market.day===2&&progress.coins===24&&progress.sold[0]===2));
  await tap('#riverTrip');
  assert.equal(await p.locator('.orchard.ripe [data-frame="15"]').count(),4);
  await act('farm');assert.equal(await p.evaluate(()=>progress.stock[0]),3);
  assert.equal(await p.locator('.seedBed .soil').count(),4);
  await p.evaluate(()=>{for(let i=1;i<=7;i++)P.win(progress,{id:i,score:2400,specials:3,maxChain:3},3,dateKey());visit()});
  await act('house-0');await act('upgrade');await act('rates');await biz('rate-0');await act('menu');await biz('choose-10');
  await act('expand');await biz('seats');await act('batch');await biz('make-4');
  await act('fold');await act('finish');await biz('close-2');await p.reload();await tap('#townDoor');
  assert(await p.evaluate(()=>progress.market.day===3&&progress.market.seats[0]===1&&progress.market.rates[0]===0&&progress.market.menu[0]===10&&progress.sold[10]===4));
  await tap('#village');await act('tab-2');assert(await p.evaluate(()=>!parkMap&&!$('parkSurface')));
  assert.deepEqual(errors,[]);console.log('Touch, camera, direct sales, rates, multi-bake, harvest & reload PASS');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
