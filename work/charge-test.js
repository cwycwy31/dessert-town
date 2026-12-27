const assert=require('node:assert/strict'),C=require('./oven');
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path');
const zero={berry:0,lemon:0,mint:0,blueberry:0};
{
 const s=C.init(1,567);assert.deepEqual(s.energy,zero);
 assert.deepEqual(C.absorb(s,{berry:11,cookie:18,candy:19}),[]);
 assert.equal(C.takeBoost(s),null);assert.equal(s.energy.berry,11);
 assert.deepEqual(C.absorb(s,{berry:14,lemon:12,mint:13,blueberry:12}),C.flavors);
 const used=new Set();
 for(const [k,axis] of Object.entries({berry:'burst',lemon:'h',mint:'v',blueberry:'rainbow'})){
  const w=C.takeBoost(s,used);assert.equal(w.flavor,k);assert.equal(w.aim.axis,axis);
  const a=w.aim.range;
  assert.deepEqual(w.hits,new Set(a));
  if(axis==='rainbow'){
   const t=s.board[a[0]].type;
   assert.deepEqual(a,s.board.flatMap((x,i)=>x.type===t?[i]:[]));
  }else if(axis==='burst'){
   assert.deepEqual(a,[-9,-8,-7,-1,0,1,7,8,9].map(d=>w.aim.i+d));
  }else{
   assert.equal(a.length,8);
   assert.equal(new Set(a.map(i=>axis==='h'?i>>3:i&7)).size,1);
  }
 }
 assert.deepEqual(s.energy,{berry:13,lemon:0,mint:1,blueberry:0});
 assert.equal(C.takeBoost(s,used),null);assert.deepEqual(s.queue,['berry']);
 assert.equal(C.takeBoost(s,new Set()).flavor,'berry');assert.equal(s.energy.berry,1);
}
{
 const s=C.init(1,991);C.swap(s.board,20,28);
 const d=C.advance(s,C.wave(s.board,20,28,null,s),1);
 assert.equal(d.picked.berry,3);assert.equal(s.energy.berry,3);assert.equal(s.specials,1);
}
for(const id of [-3,-2,-1,0,...C.LEVELS.map(l=>l.id)])for(const t of C.flavors){
 const s=C.init(id,38337),moves=s.moves;C.absorb(s,{[t]:12});
 const w=C.takeBoost(s);assert(w&&w.aim.range.every(i=>!s.board[i].void));
 const d=C.advance(s,w,1);assert.equal(s.moves,moves);assert.equal(s.castCount,1);
 for(const f of C.flavors)assert.equal(s.energy[f],f===t?0:(d.picked[f]||0));
}
console.log('PASS charge boundaries, overflow, area, special creation and 256 skill/board pairs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{Date.now=()=>1798290023228});
 await p.goto(pathToFileURL(path.resolve(process.argv[2]||'work/play/index.html')).href);
 await p.tap('#start');
 for(const [width,height] of [[320,568],[375,667],[390,844],[414,896],[768,1024]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(160);
  const check=await p.evaluate(()=>{
   const box=sel=>document.querySelector(sel).getBoundingClientRect();
   const pads=[...document.querySelectorAll('.tank')];
   const bar=box('#meters'),hero=box('#helper .baker'),dock=box('.worktop'),board=box('#board');
   const hot=sel=>{const b=box(sel);return document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)?.closest(sel)};
   return [board.bottom<bar.top,board.bottom<hero.top,Math.abs(hero.left+hero.right-board.left-board.right)<1,
    pads[1].getBoundingClientRect().right<=hero.left,pads[2].getBoundingClientRect().left>=hero.right,hero.bottom<dock.top,bar.bottom<=dock.top,
    box('.partnerLine').top>=bar.bottom,box('.partnerLine').bottom<=dock.top+.5,dock.bottom<=innerHeight,box('.hud').bottom<board.top,
    Math.abs(box('.sugar').width*328/408-board.width)<.2,
    Math.abs(box('.sugar').left+box('.sugar').width*40/408-board.left)<.2,
    ['#oven','#recipe','#hint','#helper','#pause',...['row','plus','paint','jar'].map(id=>'[data-tool="'+id+'"]')].every(hot),$('streak').hidden,
    pads.length===4&&pads.every(el=>{const r=el.getBoundingClientRect();return r.height>=38&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('.tank')===el})]
  });assert(check.every(Boolean),width+'x'+height+' '+check);
 }
 await p.setViewportSize({width:390,height:844});
 const plus=p.locator('[data-tool=plus]');
 await p.evaluate(()=>{state.heat=50;updateHud()});
 const initial=await p.evaluate(()=>[state.moves,state.heat]);
 await plus.hover();await p.mouse.down();await p.waitForSelector('#toolTip:not([hidden])',{timeout:1500});
 assert.match(await p.innerText('#toolTip'),/增加 3 步/);
 await p.mouse.up();assert.deepEqual(await p.evaluate(()=>[state.moves,state.heat]),initial);
 await plus.tap();assert.equal(await p.evaluate(()=>state.moves),initial[0]+3);
 await p.evaluate(()=>{progress.reduce=true;startLevel(0)});
 await p.tap('[data-jar=blueberry]');
 assert.equal(await p.locator('.flavorRule').count(),4);
 const time=await p.evaluate(()=>state.remaining);await p.waitForTimeout(240);
 assert.equal(await p.evaluate(()=>state.remaining),time);
 await p.tap('#modalNext');assert(await p.evaluate(()=>state.ticking));
 const result=await p.evaluate(async()=>{
  startLevel(1);state.energy.berry=11;refreshMeters(state);
  const a=state.board.findIndex((x,i)=>i%8!==7&&!C.moves(state.board).some(([a,b])=>i===a&&b===a+1));
  const m=state.moves;await exchange(a,a+1);
  const valid=state.moves===m&&state.energy.berry===11&&!state.castCount&&!state.turns;
  state.moves=1;state.goals={berry:4};updateHud();
  await Promise.all([exchange(20,28),exchange(20,28)]);
  return [valid,state.moves,state.turns,state.castCount>0,state.finished,C.completed(state),progress.stars[1]]
 });
 assert.deepEqual(result,[true,0,1,true,true,true,1]);
 const rush=await p.evaluate(async()=>{
  startLevel(0);const m=C.ranked(state)[0];C.absorb(state,{lemon:12,berry:12,mint:12,blueberry:12});
  const done=exchange(m.a,m.b);state.deadline=performance.now()-1;tick();
  const pending=!state.finished;await done;
  return [pending,state.castCount,state.finished,state.score===progress.daily[state.seed]]
 });
 assert.deepEqual(rush,[true,4,true,true]);
 await p.evaluate(()=>{progress.reduce=false;startLevel(1);C.absorb(state,{mint:12});exchange(20,28)});
 await p.waitForSelector('.aimTile',{state:'attached',timeout:9000});
 await p.evaluate(()=>startLevel(2));await p.waitForTimeout(620);
 assert.deepEqual(await p.evaluate(()=>[state.id,state.energy,state.turns,state.castCount,$('fx').childElementCount,$('sparks').childElementCount]),[2,zero,0,0,0,0]);
 const settled=await p.evaluate(async()=>{
  startLevel(1);
  const motion=Element.prototype.animate;
  Element.prototype.animate=function(...args){
   const a=motion.apply(this,args);if(this.classList.contains('piece'))a.pause();
   return a;
  };
  try{await exchange(20,28)}finally{Element.prototype.animate=motion}
  const delta=state.grid.map((el,i)=>{
   const a=el.getBoundingClientRect(),b=deck[i].getBoundingClientRect();
   return Math.hypot(a.left-b.left,a.top-b.top)
  });
  return Math.max(...delta)
 });
 assert(settled<.2,'paused compositor left a tile displaced by '+settled);
 const run=await p.evaluate(async()=>{
  startLevel(1);
  const trace=[],faces=new Set(),log=new MutationObserver(()=>faces.add($('partner').className));
  log.observe($('partner'),{attributes:true,attributeFilter:['class']});
  const wrap=castPreview;castPreview=async(s,w,d)=>{trace.push(w.flavor);return wrap(s,w,d)};
  for(const [a,b] of [[20,28],[28,36],[59,60],[18,19]])await exchange(a,b);
  log.disconnect();castPreview=wrap;
  return [trace,state.maxChain,state.turns,state.finished,faces.has('starstruck'),faces.has('excited'),faces.has('charging'),state.moves];
 });
 assert.deepEqual(run,[['berry','lemon','mint','blueberry'],11,4,true,true,true,true,12]);
 assert.deepEqual(errors,[]);console.log('PASS 5 layouts, rules, rollback, last step, timer, interruption, real 4 moves / 11 cascades / 4 skills');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
