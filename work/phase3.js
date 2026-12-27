const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
const p=await browser.newPage({viewport:{width:390,height:720},hasTouch:true}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,230))});p.setDefaultTimeout(3500);
await p.addInitScript(()=>{Date.now=()=>1798290023212});
await p.goto(pathToFileURL(path.resolve(process.argv[2]||'work/play/index.html')).href);
const snap=async name=>{await p.waitForTimeout(320);await p.screenshot({path:'work/qa/'+name+'.png'})};
const tap=k=>p.tap('[data-do="'+k+'"]');
await snap('fresh');await p.tap('#start');
await p.evaluate(async()=>{progress.reduce=true;for(let i=0;i<16&&!state.finished;i++){const m=C.ranked(state)[0];await exchange(m.a,m.b)}});
await snap('result');await tap('town');await snap('town-new');await tap('upgrade');await snap('town');
await tap('bake');await tap('serve');await snap('order');await p.tap('[data-guide=stay]');
await p.tap('#village');await tap('tab-1');await snap('book');await tap('dish-0');await p.tap('#modalNext');
await p.tap('#village');await tap('tab-2');await snap('store');await tap('buy-paint');await p.reload();await p.waitForTimeout(300);
assert(await p.evaluate(()=>progress.tools.paint===1&&progress.built[0]===1&&progress.sold[0]===1&&progress.stock[0]===1&&progress.stars[1]>0));
await p.tap('#start');await p.tap('[data-tool=paint]');await p.evaluate(()=>pick(state.board.findIndex(x=>x.type!==paintTarget())));await p.waitForFunction(()=>!state.locked);assert(await p.evaluate(()=>!progress.tools.paint&&state.used.has('paint')));
await p.evaluate(()=>{for(let i=1;i<=60;i++)P.win(progress,{id:i,score:1234,specials:2,maxChain:2},3,dateKey());for(let i=0;i<5;i++)for(let j=0;j<2;j++){if((!P.unlocked(progress,2*i+j)&&!P.upgrade(progress,i))||!P.bake(progress,2*i+j)||!P.serve(progress,2*i+j,dateKey()))throw Error('recipe')};changeShop(4,9)});
await snap('alltown');await p.tap('#village');await tap('tab-1');await snap('allbook');
assert.deepEqual(errors,[]);console.log('Won, built, baked, delivered, stocked, saved, reloaded, used tool, 10 recipes PASS');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)})
