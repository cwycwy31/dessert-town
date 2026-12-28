const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const p=await b.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000);
  await p.goto(pathToFileURL(path.resolve(process.argv[2]||'work/play/index.html')).href);
  const tap=s=>p.tap(s);
  await p.waitForSelector('#town.on');await tap('#wardrobe');await tap('#leaveCloset');
  await p.waitForFunction(()=>!$('walkMusic').paused);
  await p.evaluate(()=>{progress.sweets[0]=1;progress.book[0]=1;save();drawTown()});
  await p.waitForFunction(()=>parkMap.agents.size>0);
  await tap('#trade');await p.waitForFunction(()=>!$('bgMusic').paused);
  await p.waitForTimeout(2600);assert.equal(await p.evaluate(()=>progress.sold[0]),0);
  await tap('#game [data-go=map]');await p.waitForFunction(()=>progress.sold[0]===1);
  await tap('#town .audio');await tap('[data-set=music]');await tap('#modalNext');await p.reload();
  await p.waitForSelector('#town.on');assert(await p.evaluate(()=>!progress.music&&$('walkMusic').paused&&progress.coins===10));
  await p.evaluate(()=>{progress.built.fill(2);progress.market.field=2;leaveDistrict();visit()});
  for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1366,768]]){
   await p.setViewportSize({width,height});await p.waitForFunction(()=>Math.abs(document.querySelector('.app').getBoundingClientRect().width-390*Math.min(innerWidth/390,innerHeight/694))<.1);
   await p.evaluate(()=>{changeShop(0);recenter(true,false)});
   const bad=await p.evaluate(()=>['#counterDesk','#wardrobe','#budget','#townHome','#trade','#myBook','#village'].filter(s=>{
    const el=document.querySelector(s),r=el.getBoundingClientRect();
    return r.left<-.5||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+2
   }));
   assert.deepEqual(bad,[])
  }
  assert.deepEqual(errors,[]);console.log('PASS direct town entry, music, interrupted visits, no duplicate sale, six layouts')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
