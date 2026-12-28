const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict'),C=require('./oven');
for(let i=0;i<500;i++){
 let s=C.init(i%12+1,i);assert.equal(C.runs(s.board).length,0);assert(C.moves(s.board,true).length);
}
const b=Array.from({length:64},(_,i)=>({type:C.TYPES[((i>>3)*2+i%8)%6]}));
for(const [ids,t] of [[[3,4,5,6],'stripe'],[[9,10,17,18],'butterfly'],[[9,10,11,17,25],'bomb'],[[10,11,12,19,27],'bomb'],[[3,11,19,27,35],'rainbow']]){
 const a=b.slice();for(const i of ids)a[i]={type:'x'};assert.equal([...C.wave(a).made.values()][0].kind,t)
}
const kinds=['stripe','bomb','rainbow','butterfly'];let n=0;for(const a of kinds)for(const p of kinds.slice(kinds.indexOf(a))){
 const s=C.init(4,n+55);s.board[27].kind=a;s.board[28].kind=p;const w=C.wave(s.board,27,28,null,s);
 assert(w.hits.size>2);assert(w.effects.length);assert(w.title);C.advance(s,w,1);assert(s.board.every(Boolean));n++;
}
console.log('500 starts and',n,'combinations pass');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{const errors=[];
const p=await browser.newPage({viewport:{width:390,height:750},hasTouch:true});p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);
await p.goto(pathToFileURL(path.resolve(process.argv[2]||'work/play/index.html')).href);
await p.waitForSelector('#town.on');await p.tap('#trade');await p.waitForTimeout(300);
const data=await p.evaluate(async()=>{
 const board=$('board'),B=board.getBoundingClientRect(),unit=B.width/8;
 const result={samples:0,x:0,fall:0,up:0,decoded:$('bgMusic').duration,live:!$('bgMusic').paused};
 const indices=[0,2,3,4,5,6,7,8,9,18,20,21,22,23,28,31,37,39,45,46,47,48,51,52,55,59,61,62,63];
 const w={hits:new Set(indices),made:new Map(),fired:new Set(),effects:[],title:''};
 // Keep the synthetic mass-clear test in play even if a random refill clears the order.
 state.goals={berry:999};updateHud();state.locked=true;let start=performance.now(),tracker=new Map(),done=false;
 resolve(state,w).then(()=>done=true);
 while(!done&&performance.now()-start<6000){
  await new Promise(requestAnimationFrame);
  for(const el of pieces.children){
   let box=el.getBoundingClientRect();const x=box.left+box.width/2-B.left,y=box.top-B.top;
   result.x=Math.max(result.x,Math.abs(x-(.5+Number(el.dataset.c))*unit));result.samples++;
   if(tracker.has(el)){const diff=y-tracker.get(el);if(diff>.5)result.fall++;if(diff<-.1)result.up++}tracker.set(el,y)
  }
 }
 return result;
});console.log(data);assert(data.x<.1);assert(data.fall>0);assert(data.decoded>38);
await p.locator('#pause').tap();await p.locator('#details .audio').tap();
for(const k of ['music','sound','reduce','vibrate'])await p.locator('[data-set='+k+']').tap();
assert(await p.evaluate(()=>$('bgMusic').paused&&progress.reduce&&!progress.sound));
await p.locator('#modalNext').tap();await p.locator('#recipe').tap();await p.locator('#mixed').tap();assert.equal(await p.locator('.mix b').count(),10);
await p.screenshot({path:'work/qa/mixes.png'});assert.deepEqual(errors,[]);console.log('PASS');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)})
