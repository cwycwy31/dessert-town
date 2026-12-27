const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict');
const P=require('./pantry'),Q=P.quests,M=P.market,key=20261227;
const current=p=>Q.current(p).action;
{
 const p=P.migrate();
 assert.equal(current(p),'star');assert(M.trial(p));assert.equal(current(p),'trialBake');
 M.bake(p,0,2);assert.equal(current(p),'trialSell');M.sale(p,0,key);
 assert.equal(current(p),'trialClose');M.close(p,key,1);assert.equal(current(p),'star');
 P.win(p,{id:1,score:1234,specials:2,maxChain:3},3,key);
 assert.equal(current(p),'open');P.upgrade(p,0);
 assert.equal(current(p),'bake','trial sales do not count twice');
 assert.equal(current(P.migrate(p)),'bake');
 p.stock[0]=0;assert.equal(current(p),'stock');
 assert(M.buy(p,0));assert.equal(current(p),'bake');P.upgrade(p,0);M.select(p,0,1);
 assert.equal(current(p),'select');M.select(p,0,0);M.bake(p,0,1);
 assert.equal(current(p),'sell');M.sale(p,0,key);assert.equal(current(p),'close');
 assert(!Q.claim(p,0));M.close(p,key,2);assert.equal(current(p),'gift');
 assert(Q.claim(p,0));assert(!Q.claim(p,0));assert.equal(current(p),'star');
}
{
 let p=P.migrate();
 for(let id=1;id<=60;id++)P.win(p,{id,score:1234,specials:2,maxChain:3},3,key);
 for(let j=0;j<5;j++){
  assert.equal(Q.current(p).j,j);assert.equal(current(p),'open');assert(!Q.claim(p,j+1));
  P.upgrade(p,j);assert.equal(current(p),'bake');M.bake(p,j*2,1);
  assert.equal(current(p),'sell');if(j%2===0)M.sale(p,2*j,key);
  const day=p.market.day;
  assert(M.close(p,key,day));assert(!M.close(p,key,day));assert.equal(current(p),'gift');
  p=P.migrate(JSON.parse(JSON.stringify(p)));assert.equal(current(p),'gift');
  assert(Q.claim(p,j));assert(!Q.claim(p,j))
 }
 assert(Q.current(p).done);assert.deepEqual(p.tools,{row:2,plus:2,paint:3,jar:3});
 const legacy=P.migrate({version:4,built:[1],sold:[2],stars:{1:2},coins:21,unlocked:2});
 assert.equal(current(legacy),'gift');assert.equal(legacy.coins,21);
 assert.equal(current(P.migrate(legacy)),'gift');
}
console.log('PASS all five commissions, payouts, legacy receipts, stock, trial, settlement and claim guards');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const p=await b.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(7000);
  const tap=q=>p.tap(q),act=s=>tap('[data-do="'+s+'"]'),go=()=>tap('#routeGo');
  const expect=async a=>assert.equal(await p.evaluate(()=>Q.current(progress).action),a);
  await p.goto(pathToFileURL(path.resolve(process.argv[2]||'work/play/index.html')).href);
  assert(await p.isVisible('#home.on'));await tap('#townDoor');await expect('star');await act('journal');assert.equal(await p.locator('.steps li').count(),5);
  await tap('[data-guide=toggle]');await p.reload();await tap('#townDoor');assert(await p.isHidden('#trailBar'));
  await tap('#village');await act('tab-4');await act('toggleGuide');await tap('#ledgerBack');assert(await p.isVisible('#trailBar'));
  await go();assert(await p.isVisible('#board.learnSwap'));
  const from=await p.locator('#slots button').nth(20).boundingBox(),to=await p.locator('#slots button').nth(28).boundingBox();
  await p.mouse.move(from.x+12,from.y+12);await p.mouse.down();await p.mouse.move(to.x+12,to.y+12,{steps:4});await p.mouse.up();
  await p.waitForFunction(()=>state.turns===1&&!state.locked);assert(await p.isHidden('#board.learnSwap'));
  await p.evaluate(async()=>{progress.reduce=true;for(let i=0;i<16&&!state.finished;i++){const m=C.ranked(state)[0];await exchange(m.a,m.b)}});
  await expect('open');await tap('#modalNext');assert(await p.isVisible('[data-do=upgrade].nextAction'));await act('upgrade');await expect('bake');
  await act('bake');await expect('sell');await p.reload();await tap('#townDoor');await expect('sell');
  await go();await act('serve');await tap('#modalNext');await expect('close');
  await tap('[data-biz=close-1]');await expect('gift');await go();await tap('[data-guide=stay]');
  await expect('star');await p.reload();await tap('#townDoor');
  assert(await p.evaluate(()=>Q.current(progress).j===1&&progress.tools.row===1&&progress.sold[0]===1));
  await act('house-1');assert.match(await p.innerText('.openingPerk'),/柠檬慕斯.*13/);
  assert.deepEqual(errors,[]);console.log('PASS guided first order, real swipe, quiet mode, resume, gift and next shop')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
