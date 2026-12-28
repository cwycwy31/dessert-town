const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
const p=await browser.newPage({viewport:{width:390,height:750},hasTouch:true}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,250))});p.setDefaultTimeout(4000);
await p.goto(pathToFileURL(path.resolve(process.argv[2]||'work/play/index.html')).href);
const snap=async name=>{await p.waitForTimeout(320);await p.screenshot({path:'work/qa/'+name+'.png'})};
await p.tap('#town .audio');await p.tap('.townLinks button:first-child');await snap('path');
await p.tap('[data-id="2"]');assert(await p.isVisible('#toast'));await p.tap('#next');assert.equal(await p.locator('.stage').count(),10);await p.tap('#locate');
await p.tap('[data-id="1"]');await snap('preview');await p.tap('#modalNext');await snap('newGame');
await p.evaluate(()=>{progress.reduce=true});
for(let i=1;i<=60;i++){
 await p.evaluate(async i=>{startLevel(i);
 const s=state,m=C.ranked(s)[0];if(!m)throw Error('no move '+i);await exchange(m.a,m.b);
 if(s.grid.filter(Boolean).length!==64||s.grid.some((e,k)=>e.dataset.type!==s.board[k].type)||C.runs(s.board).length||!C.moves(s.board,true).length||s.locked)throw Error('state '+i);
 },i);
 if([17,34,57,60].includes(i))await snap('level'+i);
}assert.deepEqual(errors,[]);console.log('60 levels mounted, moves, gravity and sync PASS')
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)})
