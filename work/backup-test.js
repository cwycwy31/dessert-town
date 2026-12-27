const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({downloadsPath:path.resolve('work/qa'),executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
const p=await b.newPage({viewport:{width:320,height:568},hasTouch:true,acceptDownloads:true}),errors=[];
p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5000);
await p.goto(pathToFileURL(path.resolve(process.argv[2]||'work/play/index.html')).href);
await p.evaluate(()=>{localStorage.setItem(progressKey,JSON.stringify({unlocked:12,stars:{1:3,12:3},best:{1:1400},sound:false}))});
await p.reload();assert(await p.evaluate(()=>progress.unlocked===13&&progress.stock[3]===2&&!progress.sound));
await p.tap('#start');await p.tap('#town .audio');await p.waitForTimeout(300);await p.screenshot({path:'work/qa/settings.png'});
const dl=p.waitForEvent('download');await p.tap('#exportSave');const file=await (await dl).path();
await p.evaluate(()=>{progress.coins=99;save()});
await p.setInputFiles('#fileSave',file);await p.tap('#cancelLoad');assert.equal(await p.evaluate(()=>progress.coins),99);
await p.setInputFiles('#fileSave',file);await p.waitForSelector('#cancelLoad');await p.tap('#modalNext');await p.reload();
assert(await p.evaluate(()=>progress.coins===10&&progress.unlocked===13&&progress.stock[1]===2));
const v3={version:3,stars:{1:3,12:3},unlocked:13,coins:27,tools:{paint:1},stock:[1,2,3,4,5,6],built:[2,1,0,0,0],sweets:[1],book:[5,2],sold:[4,2],claimed:{area0:1},best:{12:7140},sound:false};
await p.tap('#start');await p.tap('#town .audio');
await p.setInputFiles('#fileSave',{name:'prev.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({game:'dessert-town',data:v3}))});
await p.waitForSelector('#cancelLoad');await p.tap('#modalNext');await p.reload();
assert(await p.evaluate(()=>progress.version===5&&progress.book.length===60&&progress.book[1]===2&&progress.sold[0]===4&&progress.sweets[0]===1&&progress.coins===27&&progress.stock[5]===6&&progress.built[1]===1&&progress.best[12]===7140&&progress.tools.paint===1&&progress.claimed.area0===1&&!progress.sound));
await p.tap('#start');await p.tap('#village');await p.tap('#homePath');await p.waitForTimeout(350);await p.screenshot({path:'work/qa/path2.png'});
for(const [w,h] of [[320,568],[390,844],[430,932],[1366,768]]){
 await p.setViewportSize({width:w,height:h});await p.waitForFunction(()=>Math.abs(document.querySelector('.app').getBoundingClientRect().width-390*Math.min(innerWidth/390,innerHeight/694))<.1);
 const bad=await p.evaluate(()=>{
  const err=[];for(let tab=0;tab<5;tab++){
   visit(tab);
   const body=$('townContent');if(body.scrollWidth>body.clientWidth+2||!tab&&body.scrollHeight>body.clientHeight+3)err.push([tab,body.scrollWidth,body.scrollHeight]);
   if(!tab){const houses=[...document.querySelectorAll('.shopPlot')].map(e=>e.getBoundingClientRect());
    if(houses.length<2||houses.slice(0,2).some(r=>r.bottom>$('counterDesk').getBoundingClientRect().top||r.top<$('town').querySelector('header').getBoundingClientRect().bottom))err.push('house overflow')}
  }return err;
 });assert.deepEqual(bad,[]);
}
assert.deepEqual(errors,[]);console.log('Legacy saves, export, cancel, restore, small and large town layout PASS')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)})
