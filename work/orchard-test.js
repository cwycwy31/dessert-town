const {chromium}=require('playwright'),path=require('node:path'),{pathToFileURL}=require('url'),a=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const p=await b.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8800);
 const url=process.argv[2]||'work/play/index.html';
 const raw=JSON.stringify({version:5,unlocked:21,stars:{1:2,20:3},coins:68,built:[2,2,1,1,1],best:{20:3748},layout:{version:1,items:[['shop0',-6,-4]]}});
 await p.addInitScript(s=>{if(!localStorage.getItem('dessert-town-v3-island'))localStorage.setItem('dessert-town-v3-island',s)},raw);
 await p.goto(url.startsWith('https://')?url:pathToFileURL(path.resolve(url)).href);
 const ready=()=>p.waitForFunction(()=>parkMap?.hits.length>12);
 await ready();const cdp=await p.context().newCDPSession(p);
 const at=key=>p.evaluate(k=>{
  const m=parkMap,pt=G.center(G.objectAt(m.items,k)),[x,y]=G.project(...pt,G.farm(k)?.24:2),r=m.stage.getBoundingClientRect();
  return [Math.round(r.left+(m.x+m.z*x)*r.width/390),Math.round(r.top+(m.y+m.z*y)*r.width/390)]
 },key);
 const touch=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pt?[{x:pt[0],y:pt[1],id:1}]:[]});
 const initial=await p.evaluate(()=>parkMap.x),point=await at('shop0');
 await touch('Start',point);await p.waitForTimeout(485);await touch('Move',[312,270]);await p.waitForFunction(x=>parkMap.x<x-12,initial,{timeout:3100});
 await touch('End');a((await p.evaluate(()=>parkMap.x))<initial-8);
 await p.tap('#cancelBuild');await p.tap('#townHome');
 a(await p.evaluate(()=>progress.unlocked===21&&progress.best[20]===3748&&progress.coins===68&&parkMap.scene.doors.size===1&&progress.built[4]===1));
 await p.screenshot({path:'work/qa/orchard-old.png'});
 const fields=await p.evaluate(()=>G.fields);
 // Use the original field menu on all four plots. Check each grows and is collected once.
 for(const [i,key] of fields.entries()){
  await p.touchscreen.tap(...await at(key));await p.waitForTimeout(200);
  if(await p.isVisible('[data-do=sow-'+i+']'))await p.tap('[data-do=sow-'+i+']');
  a.equal(await p.evaluate(k=>fieldState(k).crop,key),i+1,key)
 }
 await p.reload();await ready();
 a.deepEqual(await p.evaluate(()=>G.fields.map(k=>fieldState(k).crop)),[1,2,3,4]);
 await p.waitForFunction(()=>fieldState('farm3').ripe<=Date.now());await p.waitForTimeout(366);
 await p.screenshot({path:'work/qa/orchard-ripe.png'});
 for(const key of fields){await p.touchscreen.tap(...await at(key));await p.waitForTimeout(190)}
 a.deepEqual(await p.evaluate(()=>progress.stock),[3,3,3,3,0,12]);
 a.deepEqual(await p.evaluate(()=>G.fields.map(k=>fieldState(k).crop)),[0,0,0,0]);
 a.equal(await p.evaluate(()=>localStorage.getItem('dessert-town-v3-island')),raw);
 await p.reload();await ready();await p.tap('#trade');await p.waitForSelector('#game.on');
 a.equal(await p.evaluate(()=>state.id),21);a.deepEqual(errors,[]);
 console.log('PASS 320×568 edge scroll / four independent fields through reload and harvest / unchanged V3 storage / legacy level 21')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
