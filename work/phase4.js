const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
const p=await browser.newPage({viewport:{width:375,height:667},hasTouch:true}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.slice(0,190))});p.setDefaultTimeout(5000);
await p.goto(pathToFileURL(path.resolve(process.argv[2]||'work/play/index.html')).href);
const snap=async name=>{await p.waitForTimeout(300);await p.screenshot({path:'work/qa/'+name+'.png'})};
const tap=k=>p.tap('[data-do="'+k+'"]');
await p.tap('#town .audio');await p.tap('.townLinks button:nth-child(2)');await snap('events');
await tap('mode-4');assert(await p.isVisible('.shelf'));
await p.evaluate(()=>{progress.reduce=true;progress.sold[0]=progress.sold[1]=progress.sold[2]=1;visit(3)});
for(const [k,id] of [[2,-3],[4,-1],[3,-2],[1,0]]){
 await tap('mode-'+k);await p.tap('#modalNext');
 assert.equal(await p.evaluate(()=>state.id),id);
 if(id===0){
  await p.tap('#pause');const t=await p.evaluate(()=>state.remaining);
  await p.waitForTimeout(160);assert.equal(await p.evaluate(()=>state.remaining),t);
  await p.tap('#modalNext');await p.evaluate(()=>{state.deadline=performance.now()+120;state.score=1500});await p.waitForFunction(()=>state.finished);
  assert.equal(await p.evaluate(()=>progress.daily[dateKey()]),1500);await p.tap('#modalMap');await tap('tab-4');await tap('claim-d');await snap('quests');continue;
 }
 if(id===-2){
  await p.evaluate(async()=>{for(let j=0;j<8;j++){const m=C.ranked(state)[0];await exchange(m.a,m.b)}});
  assert(await p.evaluate(()=>!state.finished&&state.score>0&&progress.endless===state.score));
  await p.tap('#pause');await p.tap('#bank');await p.tap('#modalNext');continue;
 }
 await p.evaluate(async()=>{for(let j=0;j<32&&!state.finished;j++){const m=C.ranked(state)[0];await exchange(m.a,m.b)}});
 assert(await p.evaluate(()=>state.finished));await p.tap('#modalMap');
}
await p.evaluate(()=>{startLevel(2);state.moves=1;state.goals={cookie:999};updateHud()});
await p.evaluate(async()=>{let m=C.ranked(state)[0];await exchange(m.a,m.b)});
assert(await p.isVisible('#modal'));await p.tap('#modalNext');assert(await p.evaluate(()=>state.moves===18&&state.id===2&&!state.finished));
await p.evaluate(()=>{progress.reduce=false;startLevel(1);exchange(20,28);exchange(20,28);show('home');startLevel(6)});
await p.waitForTimeout(550);assert(await p.evaluate(()=>state.id===6&&!state.locked&&state.turns===0&&state.grid.length===64));
assert.deepEqual(errors,[]);console.log('daily, hidden, endless, timer, reward, retry and stale-animation checks PASS')
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)})
