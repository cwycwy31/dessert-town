const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const p=await b.newPage({viewport:{width:375,height:712},isMobile:true,hasTouch:true});
  p.setDefaultTimeout(6500);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   const start=AudioBufferSourceNode.prototype.start;
   window.played=[];
   AudioBufferSourceNode.prototype.start=function(time,offset,duration){
    window.played.push([offset,duration,this.buffer?.duration]);return start.apply(this,arguments)
   }
  });
  await p.goto(pathToFileURL(path.resolve(process.argv[2]||'work/play/index.html')).href);
  const tap=q=>p.tap(q),town=()=>p.waitForFunction(()=>view==='town'&&tab===0&&$('greenway')?.width===2200);
  assert(await p.evaluate(()=>view==='home'&&!parkMap&&$('walkMusic').paused&&$('bgMusic').paused));
  assert.match(await p.innerText('#homeTask'),/13/);
  await tap('#townDoor');await town();
  const atlas=await p.evaluate(async()=>{
   const facades=[...document.querySelectorAll('#frontages .shopPlot [data-frame]')];
   const url=getComputedStyle(facades[0],':before').backgroundImage;
   const sheet=new Image();sheet.src=url.slice(5,-2);
   await sheet.decode();
   return [facades.map(f=>+f.dataset.frame),sheet.naturalWidth,sheet.naturalHeight,
    marketFrames.every(([x,y,w,h])=>x>=0&&y>=0&&x+w<=sheet.naturalWidth&&y+h<=sheet.naturalHeight)]
  });
  assert.deepEqual(atlas,[[5,1,2,3,4],1254,1254,true]);
  assert.equal(await p.locator('.seedBed .soil').count(),4);
  assert.equal(await p.locator('.seedBed img').count(),0);
  await tap('[data-do=house-0]');
  await p.waitForFunction(()=>$('walkMusic').currentTime>.04&&!$('walkMusic').paused&&window.played.length>0);
  assert(await p.evaluate(()=>$('walkMusic').duration>=48&&$('walkMusic').duration<49&&$('bgMusic').paused));
  await tap('[data-do=trial]');await p.waitForTimeout(120);await tap('[data-do=bake]');await p.waitForTimeout(120);await tap('#guest0');
  assert(await p.evaluate(()=>played.some(a=>a[0]===1.87&&a[2]>3.4)&&progress.coins===12));
  await tap('#leaveTown');await tap('#start');await p.waitForFunction(()=>!$('bgMusic').paused&&$('bgMusic').currentTime>0);
  assert(await p.evaluate(()=>view==='game'&&state.id===1&&$('walkMusic').paused));
  await tap('#pause');await tap('#modalMap');assert(await p.isVisible('#home.on'));
  await p.waitForFunction(()=>$('bgMusic').paused&&!$('walkMusic').paused);
  await tap('#homePath');await p.evaluate(()=>startLevel(1));await tap('#game [data-go=map]');
  assert(await p.evaluate(()=>view==='map'));
  await tap('#map [data-go=home]');await tap('#townDoor');await town();
  await tap('#town .audio');await tap('[data-set=music]');await tap('[data-set=sound]');await tap('#modalNext');
  await p.reload();await tap('#townDoor');await town();await tap('[data-do=house-0]');await p.waitForTimeout(250);
  assert(await p.evaluate(()=>!progress.sound&&!progress.music&&!played.length&&$('walkMusic').paused));
  await tap('#town .audio');await tap('[data-set=music]');await p.waitForFunction(()=>!$('walkMusic').paused);
  assert(await p.evaluate(()=>!progress.sound&&!played.length));
  await tap('#modalNext');
  for(const [width,height] of [[320,568],[390,844],[430,932],[1366,768]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(150);
   await p.evaluate(()=>visit());
   const ok=await p.evaluate(()=>{
    const boxes=['wardrobe','townDay','budget','village','trade','leaveTown'].map(id=>$(id).getBoundingClientRect());
    return boxes.every(r=>r.bottom<=innerHeight+1&&r.top>=0&&r.left>=0&&r.right<=innerWidth+1)&&boxes[3].right<=boxes[4].left+.01&&boxes[4].right<=boxes[5].left+.01
   });assert(ok,'dock overflow at '+width)
  }
  assert.deepEqual(errors,[]);console.log('PASS home-first, both return routes, shop cues, MP3/WAV playback, mute persistence, 4 dock sizes');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
