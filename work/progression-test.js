const assert=require('node:assert/strict'),C=require('./oven');
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path');
for(const {id,moves} of C.LEVELS){
 const s=C.init(id,811);
 assert(!('energy' in s)&&!('queue' in s)&&!('castCount' in s));
 assert(!C.takeBoost&&!C.absorb);
 const two=Math.ceil(moves*.12),three=Math.ceil(moves*.32);
 for(const [left,value] of [[0,1],[two-1,1],[two,2],[three-1,2],[three,3],[moves+3,3]]){
  s.moves=left;s.counts={};
  assert.equal(C.starStatus(s).potential,value);assert.equal(C.starStatus(s).earned,0);
  s.counts={...s.goals};assert.equal(C.starStatus(s).earned,value)
 }
}
for(const id of [0,-1,-2,-3])assert.equal(C.starStatus(C.init(id,111)),null);
console.log('PASS grade thresholds across 60 levels, no automatic boosts, no grades for events');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000);
  await p.addInitScript(()=>{Date.now=()=>1798290023228});
  await p.goto(pathToFileURL(path.resolve(process.argv[2]||'work/play/index.html')).href);
  const tap=s=>p.tap(s);
  const check=async list=>p.evaluate(selectors=>{
   const box=s=>document.querySelector(s).getBoundingClientRect();
   return selectors.filter(s=>{
    const r=box(s);
    return r.bottom>innerHeight+1||r.top<0||r.left<0||r.right>innerWidth+1||!document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest(s)
   })
  },list);
  for(const [width,height] of [[320,568],[375,667],[390,844],[414,896],[768,1024]]){
   await p.setViewportSize({width,height});
   // Chrome delivers viewport changes asynchronously, especially while decoding the cover.
   await p.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h&&
    Math.abs(document.querySelector('.app').getBoundingClientRect().width-390*Math.min(w/390,h/694))<.1,[width,height]);
   assert.deepEqual(await check(['#start','#townDoor','#homePath','#homeTask','#homeStars','#home .audio']),[]);
   await tap('#start');await p.waitForTimeout(270);
   assert.deepEqual(await check(['#oven','#recipe','#pause','#starGuide','#helper','#hint',...['row','plus','paint','jar'].map(k=>'[data-tool='+k+']')]),[]);
   const fits=await p.evaluate(()=>{
    const box=sel=>document.querySelector(sel).getBoundingClientRect();
    const hero=box('#helper .baker'),board=box('#board'),dock=box('.worktop'),fx=box('.sugar');
    return !$('meters')&&!document.querySelector('.tank')&&board.bottom<hero.top&&hero.bottom<dock.top&&
     Math.abs(hero.left+hero.right-board.left-board.right)<1&&box('.partnerLine').bottom<=dock.top+.5&&
     dock.bottom<innerHeight+1&&box('.hud').bottom<board.top&&box('#starRule').bottom<box('.hud').top&&
     Math.abs(fx.width*328/408-board.width)<.2&&Math.abs(fx.left+fx.width*40/408-board.left)<.2
   });
   assert(fits,width+'x'+height);await tap('#game [data-go=map]');
  }
  await tap('#start');await tap('#starGuide');
  assert.equal(await p.locator('.gradeTable div').count(),3);await tap('#modalNext');
  const plus=p.locator('[data-tool=plus]');
  for(const [moves,caption] of [[7,'1 步内拿三星'],[6,'再走降为二星'],[5,'3 步内拿二星'],[2,'再走降为一星'],[1,'通关拿一星']]){
   await p.evaluate(m=>{state.moves=m;updateHud()},moves);
   assert.equal(await p.innerText('#starRule'),caption)
  }
  await p.evaluate(()=>{state.moves=3;state.heat=50;updateHud()});
  assert.equal(await p.locator('#starRow .on').count(),2);
  await plus.hover();await p.mouse.down();await p.waitForSelector('#toolTip:not([hidden])',{timeout:2000});
  assert.match(await p.innerText('#toolTip'),/增加 3 步/);
  await p.mouse.up();assert.deepEqual(await p.evaluate(()=>[state.moves,state.heat]),[3,50]);
  await plus.tap();assert.equal(await p.evaluate(()=>state.moves),6);
  assert.equal(await p.locator('#starRow .on').count(),3);
  const pair=await p.evaluate(async()=>{
   progress.reduce=true;startLevel(1);
   const a=state.board.findIndex((x,i)=>i%8!==7&&!C.moves(state.board).some(([u,v])=>i===u&&v===u+1));
   const m=state.moves;await exchange(a,a+1);const rollback=state.moves===m&&!state.turns;
   state.moves=1;state.goals={berry:3};updateHud();
   await Promise.all([exchange(20,28),exchange(20,28)]);
   return [rollback,state.turns,state.moves,state.finished,progress.stars[1],$('starRow').dataset.stars]
  });
  assert.deepEqual(pair,[true,1,0,true,1,'1']);
  const effects=await p.evaluate(async()=>{
   progress.reduce=false;startLevel(1);
   const motion=Element.prototype.animate;
   Element.prototype.animate=function(...args){
    const a=motion.apply(this,args);if(this.classList.contains('piece'))a.pause();return a;
   };
   try{await exchange(20,28)}finally{Element.prototype.animate=motion}
   return Math.max(...state.grid.map((el,i)=>{
    const a=el.getBoundingClientRect(),b=deck[i].getBoundingClientRect();
    return Math.hypot(a.left-b.left,a.top-b.top)
   }))
  });
  assert(effects<.2);
  await p.evaluate(()=>{startLevel(1);exchange(20,28);startLevel(0)});
  await p.waitForTimeout(450);assert(await p.isHidden('#starGuide'));
  assert(await p.evaluate(()=>state.turns===0&&!$('fx').childElementCount&&!$('sparks').childElementCount));
  await p.evaluate(()=>show('home'));await tap('#townDoor');
  await p.evaluate(()=>{P.upgrade(progress,0);M.bake(progress,0,2);save();drawTown()});
  const before=await p.evaluate(()=>progress.coins);
  await tap('#trade');await tap('#trade');await p.waitForTimeout(970);
  assert(await p.evaluate(()=>!service&&!progress.sold[0]));
  await tap('#trade');await tap('#leaveTown');await p.waitForTimeout(960);
  assert(await p.evaluate(()=>!service&&!progress.sold[0]&&view==='home'));
  await tap('#townDoor');await tap('#trade');await p.waitForFunction(()=>!service);
  assert.deepEqual(await p.evaluate(()=>[progress.sold[0],progress.sweets[0],progress.coins,progress.market.guests[0]]),[2,0,before+24,2]);
  await tap('#trade');await tap('[data-biz=close-1]');await p.reload();
  assert(await p.evaluate(n=>view==='home'&&progress.market.day===2&&progress.coins===n+24&&progress.market.last.guests[0]===2,before));
  assert.deepEqual(errors,[]);console.log('PASS five layouts, star display, preview, rollback, last move, motion interruption and pausing/resuming a shift')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
