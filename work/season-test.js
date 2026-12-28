const C=require('./oven'),P=require('./pantry'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path');
const s=C.init(2,77);s.board[27].kind='bomb';
const blast=C.wave(s.board,27,27,null,s);assert.equal(blast.hits.size,25);
assert.equal(C.encore(s),null);s.counts={...s.goals};s.moves=11;
const before=JSON.stringify(s),plan=C.encore(s);assert.equal(plan.ids.length,11);
assert(plan.ids.every(i=>plan.w.fired.has(i)));assert.equal(JSON.stringify(s),before);
const p=P.migrate({version:3,unlocked:13,stars:{1:2,12:3},book:[2,1],stock:[2,3,4,5,6,7],claimed:{area0:1},built:[2],sold:[1]});
assert.equal(p.stock[1],3);assert.equal(p.book[0],2);assert.equal(p.book.length,60);assert(!P.claim(p,'area0',20270102));
assert(!P.dress(p,2,0));assert(!P.dress(p,0,1));assert(!P.decorate(p,1,2));assert(!P.market.enqueue(p,13));
for(let j=1;j<=60;j++)P.win(p,{id:j,score:2400,specials:2,maxChain:3},3,20270102);
p.coins=800;p.stock[4]=24;
for(let j=1;j<5;j++){assert(P.upgrade(p,j));assert(P.upgrade(p,j))}
for(let j=0;j<60;j++){
 p.stock.fill(6);assert(P.market.enqueue(p,j,1,1),'bake '+j);P.market.settle(p);assert(P.market.sale(p,j,20270102));assert(!P.market.sale(p,j,20270102));
}
assert(P.dress(p,2,2));assert(P.decorate(p,4,2));assert(P.claim(p,'collection',20270102));assert(!P.claim(p,'collection',20270102));assert.deepEqual(P.migrate(p),p);
for(const l of C.LEVELS){
 const q=C.init(l.id,720);
 if(l.extra?.belt){
  const candy=q.board[q.belt[0]];assert(q.belt.length>=6);assert(!C.shiftBelt(q));q.turns++;assert(C.shiftBelt(q));
  assert.equal(q.board[q.belt[1]],candy);assert(!C.shiftBelt(q));
 }
 if(l.extra?.frost){
  const k=q.board.findIndex(x=>x.ice>1);assert(k>=0);
  const hit=()=>C.advance(q,{hits:new Set([k]),made:new Map(),fired:new Set()},1);
  hit();assert.equal(q.board[k].ice,1);hit();assert(!q.board[k].ice)
 }
}
console.log('PASS 25-cell blast, automatic encore, 60 recipes, old claims, friends, styles, frost and belts');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const page=await b.newPage({viewport:{width:390,height:750},hasTouch:true}),errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});page.setDefaultTimeout(5000);
 await page.goto(pathToFileURL(path.resolve(process.argv[2]||'work/play/index.html')).href);
 const snap=async k=>{await page.waitForTimeout(295);await page.screenshot({path:'work/qa/'+k+'.png'})};
 const tap=sel=>page.tap(sel);
 await page.waitForSelector('#town.on');await tap('#wardrobe');await snap('closet');await tap('[data-pet="2"]');await tap('#leaveCloset');
 await tap('#town .audio');await tap('.townLinks button:first-child');
 for(let i=1;i<6;i++){await tap('#next');await snap('zone'+i);assert.equal(await page.locator('.stage').count(),10)}
 const won=async skip=>{
   const result=page.evaluate(async()=>{
    startLevel(1);const s=state;s.moves=7;s.counts={...s.goals};updateHud();
    const before=progress.stats.wins||0,bonus=C.encore(s).bonus;
    await Promise.all([finishTurn(s),finishTurn(s)]);
    return [s.score,bonus,progress.stats.wins-before]
   });
   await page.waitForSelector('#skipEncore',{state:'visible'});
   if(skip)await tap('#skipEncore');else await snap('fireworks');
   const [a,z,n]=await result;assert.equal(a,z);assert.equal(n,1);assert(await page.isVisible('#modal'));
 };
 await won(true);await won(false);
 await page.evaluate(async()=>{progress.reduce=true;startLevel(2);state.counts={...state.goals};await finishTurn(state)});
 assert.match(await page.textContent('#details'),/莓果甜甜圈/);
 await page.evaluate(()=>{progress.reduce=false});
 await page.evaluate(()=>{startLevel(1);state.counts={...state.goals};finishTurn(state);startLevel(3)});
 await page.waitForTimeout(900);assert(await page.evaluate(()=>ready()&&state.id===3));
 await page.evaluate(data=>{progress=data;save();leaveDistrict();visit()},p);
 await page.waitForSelector('#town.on');await tap('#wardrobe');await tap('[data-pet="1"]');await tap('[data-fabric="1"]');await snap('closet2');await tap('#modalNext');
 await page.evaluate(()=>changeShop(0));await tap('[data-do=decor]');await tap('[data-style="1"]');await snap('styles');await tap('#modalNext');await page.reload();
 assert(await page.evaluate(()=>progress.buddy===1&&progress.aprons[1]===1&&progress.decor[0]===1));
 await page.waitForSelector('#town.on');await tap('#myBook');await tap('[data-do=shelf-4]');await tap('[data-do=dish-59]');await tap('#modalNext');
 await snap('recipe59');await tap('[data-do=bake]');await page.waitForFunction(()=>progress.sold[59]===2,null,{timeout:15000});
 assert(await page.evaluate(()=>progress.sold[59]===2));
 await page.evaluate(()=>{startLevel(34)});await snap('conveyor');
 await page.evaluate(()=>{
  const list=document.createElement('div');list.style.cssText='position:fixed;inset:0;background:#ffe9c9;display:grid;grid-template-columns:repeat(10,86px);grid-auto-rows:86px;justify-content:center;align-content:center;z-index:500;gap:4px';
  list.innerHTML=dishes.map((x,i)=>'<div style="display:grid;justify-items:center;background:#fffbed;border-radius:15px">'+dessertArt(i,62)+'<small>'+x+'</small></div>').join('');
  document.body.append(list)
 });
 await page.setViewportSize({width:938,height:580});await snap('audit60');
 assert.deepEqual(errors,[]);console.log('PASS themed boards, skip/interrupt, closet save and 60th order');
} finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
