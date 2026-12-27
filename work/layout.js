const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('assert/strict'),fs=require('fs');
const file=pathToFileURL(path.resolve(process.argv[2]||'work/play/index.html')).href;
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
const errors=[],all=[];
const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
p.on('request',x=>{if(x.url().startsWith('http'))errors.push('External URL '+x.url())});
p.setDefaultTimeout(18000);
await p.addInitScript(()=>{let seed=4551;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);Date.now=()=>1798290023212;});
await p.goto(file);const click=sel=>p.locator(sel).first().click(), tap=sel=>p.locator(sel).first().tap();
const slot=pos=>'.slot[data-r="'+pos.r+'"][data-c="'+pos.c+'"]';
const check=async(label)=>{
  await p.waitForFunction(()=>!state.locked&&document.getElementById('game').classList.contains('on'));
  await p.waitForTimeout(220);
  const details=await p.evaluate(()=>{
    const err=[],B=$('board').getBoundingClientRect(),clickable=$('modal').hidden;
    if(pieces.childElementCount!==64||slots.childElementCount!==64)err.push('count '+pieces.childElementCount);
    if(C.runs(state.board).length)err.push('uncleared');
    const time=state.moves,score=state.score,collected=state.counts;
    let largest=0;
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){
      const btn=deck[r*8+c],item=state.grid[r*8+c],face=item.firstElementChild;
      const cx=B.left+B.width*(c+.5)/8,cy=B.top+B.height*(r+.5)/8;
      if(state.board[r*8+c].type!==item.dataset.type||!face.complete||!face.naturalWidth||face.src!==CANDY_ART[item.dataset.type])err.push('art ['+r+','+c+']');
      if(clickable&&document.elementFromPoint(cx,cy)!==btn)err.push('hit ['+r+','+c+']');
      for(const el of [item,btn,face]){
        const rect=el.getBoundingClientRect(),d=Math.hypot(rect.left+rect.width/2-cx,rect.top+rect.height/2-cy);
        largest=Math.max(largest,d);
        if(d>.12)err.push(el.className+' '+r+','+c+' d='+d);
        if(el===face&&(rect.width>=B.width/8||rect.height>=B.height/8))err.push('oversize');
      }
    }
    for(const x of [...document.querySelectorAll('#game header, #game .hud,#game .board-wrap, #game .tool-dock')]){
      const v=x.getBoundingClientRect();if(v.top<-.1||v.bottom>innerHeight+.1||v.left<-.1||v.right>innerWidth+.1)err.push('clipped '+x.className+' '+[v.left,v.right,v.top,v.bottom,document.documentElement.style.getPropertyValue('--scale')].join(','));
    }
    return {w:innerWidth,h:innerHeight,largest,time,score,collected,err:err.slice(0,3)};
  });
  all.push({label,...details});
  console.log(label,details.w+'x'+details.h,details.largest.toFixed(4),'px',details.time,details.score,details.collected);
  assert.deepEqual(details.err,[]);assert.deepEqual(errors,[]);return details;
};
await tap('#townDoor');await tap('#village');await tap('#how');await tap('#modalNext');await tap('#leaveTown');await tap('#start');
for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1366,768],[1920,1080],[844,390],[390,694]]){
 await p.setViewportSize({width,height});await p.waitForFunction(()=>Math.abs(+document.documentElement.style.getPropertyValue("--scale")-Math.min(innerWidth/390,innerHeight/694))<0.001);await check('viewport');
}
const play=(i)=>tap(slot({r:i>>3,c:i%8}));
await play(20);await play(28);const res=await check('intro');assert.equal(res.time,15);assert(res.score>=80);
await p.screenshot({path:'work/qa/intro.png'});
const invalid=await p.evaluate(()=>{for(let a=0;a<63;a++)if(a%8!==7&&!C.moves(state.board).some(([i,j])=>a===i&&j===i+1))return a});
await play(invalid);await play(invalid+1);const rollback=await check('invalid');assert.equal(rollback.time,15);
await tap('#pause');await tap('#restart');
const pos=async i=>{const a=await p.locator('.slot').nth(i).boundingBox();return [a.x+a.width/2,a.y+a.height/2]};
await p.mouse.move(...await pos(20));await p.mouse.down();await p.mouse.move(...await pos(28),{steps:5});await p.mouse.up();await p.setViewportSize({width:414,height:896});await check('swipe + resize');
for(const level of [2,3,4,5,6,7,8,9,10,11,12]){
 await p.evaluate(i=>startLevel(i),level);await check('order '+level);
 if(level===12||level===6)await p.screenshot({path:'work/qa/order'+level+'.png'});
}
await tap('#recipe');await p.screenshot({path:'work/qa/how.png'});await tap('#modalNext');await tap('#oven');await tap('#modalNext');
for(const id of ['row','paint','jar','plus']){
 await p.evaluate(()=>{startLevel(11);state.heat=50;updateHud()});
 await tap('[data-tool='+id+']');
 if (id!=='plus')await play(await p.evaluate(()=>state.board.findIndex(x=>x.type!==state.level.goalType)));
 await check(id);assert(await p.locator('[data-tool='+id+']').isDisabled());
}
for(const [a,b] of [['stripe','stripe'],['bomb','bomb'],['stripe','bomb'],['rainbow','stripe'],['rainbow','rainbow']]){
 await p.evaluate(([a,b])=>{startLevel(12);state.board[27].kind=a;state.board[28].kind=b;state.level={...state.level};renderBoard()},[a,b]);
 await play(27);await play(28);await check(a+'+'+b);
}
await p.evaluate(()=>startLevel(5));await tap('#hint');assert(await p.locator('.suggest').count()>=1);
await tap('#game [data-go=map]');await tap('#homePath');await tap('#map [data-go=home]');await tap('#home .audio');await tap('[data-set=sound]');
assert.equal(await p.evaluate(()=>progress.sound),false);await p.reload();assert.equal(await p.evaluate(()=>progress.sound),false);
assert.deepEqual(errors,[]);console.log('PASS',all.length,'boards, max',Math.max(...all.map(x=>x.largest)), 'CSS px');fs.writeFileSync('work/qa/measured.json',JSON.stringify(all,null,2));
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})

