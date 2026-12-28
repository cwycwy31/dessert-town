// Real Chrome screencast of the touch regression. The overlay only marks contacts.
const fs=require('fs');
module.exports=async function record(b,p,cdp){
 const out=await b.newPage({viewport:{width:780,height:1640}});
 await out.evaluate(()=>{
  const canvas=document.createElement('canvas');canvas.width=780;canvas.height=1640;
  const c=canvas.getContext('2d',{alpha:false});
  window.frame=-1;window.draw=async (jpeg,i)=>{
   const img=new Image();img.src='data:image/jpeg;base64,'+jpeg;await img.decode();
   if(i>frame){frame=i;c.drawImage(img,0,0,780,1640)}
  };
  const stream=canvas.captureStream(30),mime='video/mp4;codecs=avc1.42e02a';
  if(!MediaRecorder.isTypeSupported(mime))throw Error('This Chrome does not support H.264 capture');
  const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:4400000}),parts=[];
  rec.ondataavailable=e=>parts.push(e.data);
  window.start=()=>rec.start();
  window.finish=()=>new Promise(resolve=>{
   rec.onstop=()=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.readAsDataURL(new Blob(parts,{type:'video/mp4'}))};
   rec.stop()
  })
 });
 await p.bringToFront();
 await p.evaluate(()=>{
  const tips=new Map();
  addEventListener('pointerdown',e=>{
   const el=document.createElement('div');
   el.style.cssText='position:fixed;pointer-events:none;z-index:99999;border:2px solid white;box-shadow:0 1px 5px #492803aa;background:#ffffff44;width:30px;height:30px;border-radius:50%;translate:-50% -50%';
   el.style.left=e.clientX+'px';el.style.top=e.clientY+'px';document.body.append(el);tips.set(e.pointerId,el)
  },true);
  addEventListener('pointermove',e=>{const el=tips.get(e.pointerId);if(el){el.style.left=e.clientX+'px';el.style.top=e.clientY+'px'}},true);
  for(const type of ['pointerup','pointercancel'])addEventListener(type,e=>{const el=tips.get(e.pointerId);if(el){tips.delete(e.pointerId);el.animate([{opacity:1},{opacity:0}],{duration:161}).finished.then(()=>el.remove())}},true)
 });
 let n=0,busy=0;
 cdp.on('Page.screencastFrame',async e=>{
  cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});
  if(busy>1)return;
  busy++;try{await out.evaluate(([jpg,i])=>draw(jpg,i),[e.data,n++])}catch{}finally{busy--}
 });
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:94,maxWidth:780,maxHeight:1640,everyNthFrame:1});
 await out.waitForFunction(()=>frame>0);await out.evaluate(()=>start());
 const start=Date.now();
 return async()=>{
  await cdp.send('Page.stopScreencast');
  const data=Buffer.from(await out.evaluate(()=>finish()),'base64');
  fs.writeFileSync('work/qa/orchard.mp4',data);
  const check=await out.evaluate(()=>frame);
  console.log('Recorded MP4',n,check,Date.now()-start,data.length);
  await out.close()
 }
}
