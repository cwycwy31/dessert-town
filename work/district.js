// Town coordinates use an oblique projection: an east/west tile is 2 × its depth.
// Static terrain is painted only when the scene is mounted; buildings and visitors
// remain independent, depth-sorted objects during camera moves.
const M=P.market;
const parcSize=1100;
let parkMap=null;
const waterline=x=>183+14*Math.sin(x/86+.45)+x*.105;
const position=(x,y,z=Math.round(y)+500)=>'left:'+x+'px;top:'+y+'px;z-index:'+z;
const atGround=(x,y,id,w,cls='')=>'<div class="landProp '+cls+'" style="'+position(x,y)+'">'+miniature(id,w)+'</div>';
const clampView=(v,l,h)=>Math.min(Math.max(v,l),h);
let deskOpen=false;
function leaveDistrict(){
 if(!parkMap)return;
 stopService();parkMap.observer?.disconnect();
 parkMap.animate?.cancel();parkMap=null;
 $('townContent').replaceChildren();
}
function boothModels(){
 const p=progress;
 return plots.map(([x,y,w],j)=>{
  const level=p.built[j],s=level===2?p.decor[j]:0;
  if(!level){
   const visible=p.built[j-1]&&(j!==1||p.built[0]>=2);
   if(!visible)return atGround(x-26,y-13,j%2?10:8,62)+atGround(x+20,y-4,j===1||j===4?9:10,73)+atGround(x-12,y+7,11,38);
   return '<button data-do="house-'+j+'" class="shopPlot emptyLot" style="'+position(x,y)+';--w:89px" aria-label="建设'+shops[j]+'">'+miniature(11,46)+'<span class="plotSign">＋</span><b>'+shops[j]+'</b></button>'
  }
  const size=w*(level===2?1:.84),q=p.market.queue[j],v=M.demand(p,j);
  const label=q.length?'<span data-oven="'+j+'"></span>':v>=0?dessertArt(v,24)+' × '+p.sweets[v]:shops[j];
  let yard='';
  if(j===0&&level===1)yard+=atGround(x+23,y+10,7,55,'shopCart');
  if(level===2)yard+=atGround(x+(x>0?1:-1)*53,y-17,13,52,'streetLamp');
  for(let t=0;t<p.market.seats[j];t++)yard+=atGround(x+(x>0?1:-1)*(t?32:59),y+(t?21:4),14,31,'patio');
  if(level===2)yard+=atGround(x+(x>0?1:-1)*44,y+3,15,27);
  return yard+'<button type="button" data-do="house-'+j+'" class="shopPlot trading paint'+s+(j===shop&&deskOpen?' focusShop':'')+'" style="'+position(x,y+5)+';--w:'+size+'px" aria-label="'+shops[j]+' '+level+' 级"><span class="shopBody">'+miniature(j===0&&level===1?5:j,size)+(level===2?'<span class="bunting"></span>':'')+(q.length?'<span class="chimney"></span>':'')+'</span><b class="stockSign'+(!p.sold[0]&&j===0?' starting':'')+'">'+label+'</b></button>'
 }).join('')
}
function setCamera(smooth=false){
 const m=parkMap;if(!m)return;
 const h=m.root.clientHeight;
 const limit=parcSize*m.z/2;
 m.x=clampView(m.x,390-limit,limit);
 m.y=clampView(m.y,h-67-limit,limit);
 const style='translate3d('+m.x+'px,'+m.y+'px,0) scale('+m.z+')';
 m.plane.style.transition=smooth&&!lowMotion.matches?'transform .35s cubic-bezier(.22,.74,.3,1)':'none';
 m.plane.style.transform=style;
 $('zoomIn').disabled=m.z>=1.8;$('zoomOut').disabled=m.z<=.78;
}
function recenter(focus=false,smooth=true){
 const m=parkMap;if(!m)return;
 const panel=$('counterDesk'),end=panel.offsetTop,offset=$('trailBar').hidden||deskOpen?0:77,mid=(69+offset+end-32)/2;
 if(focus&&deskOpen){
  const [x,y]=shop===5?pixel('garden'):plots[shop];
  m.z=Math.min(1.16,Math.max(.87,(end-70-offset)/218));m.x=195-x*m.z;m.y=mid-(y-33)*m.z
 }else{
  m.z=clampView((end-75-offset)/(progress.built[1]?450:384),.96,1.17);
  m.x=195;m.y=mid+(progress.built[1]?18:-35)*m.z;
 }
 setCamera(smooth)
}
function zoomMap(zoom,cx=195,cy=($('counterDesk').offsetTop+100)/2,smooth=true){
 const m=parkMap;if(!m)return;
 const to=clampView(zoom,.78,1.8);
 m.x=cx+(m.x-cx)*to/m.z;m.y=cy+(m.y-cy)*to/m.z;m.z=to;setCamera(smooth)
}
function cameraGestures(m){
 const scene=m.stage,ptr=new Map();
 let moved=false,blockUntil=0;
 const pt=e=>{const r=scene.getBoundingClientRect(),k=390/r.width;return {x:(e.clientX-r.left)*k,y:(e.clientY-r.top)*k}};
 const pair=()=>{
  const [a,b]=ptr.values();
  if(!b)return a;
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}
 };
 scene.addEventListener('pointerdown',e=>{
  if(e.button!==0||ptr.size>1)return;
  moved=ptr.size>0;if(!moved)blockUntil=0;
  ptr.set(e.pointerId,pt(e));e.target.setPointerCapture?.(e.pointerId)
 });
 scene.addEventListener('pointermove',e=>{
  if(!ptr.has(e.pointerId))return;
  const old=pair(),v=pt(e);
  if(!moved&&Math.hypot(v.x-old.x,v.y-old.y)<5)return;
  moved=true;ptr.set(e.pointerId,v);const cur=pair();
  m.x+=cur.x-old.x;m.y+=cur.y-old.y;
  if(cur.d&&old.d)zoomMap(m.z*cur.d/old.d,cur.x,cur.y,false);
  else setCamera();
 });
 const up=e=>{if(ptr.delete(e.pointerId)&&moved)blockUntil=performance.now()+350};
 for(const type of ['pointerup','pointercancel','lostpointercapture'])scene.addEventListener(type,up);
 scene.addEventListener('click',e=>{
  if(e.detail&&performance.now()<blockUntil){e.stopPropagation();return}
  if(!$('shopMenu').hidden){$('shopMenu').hidden=true;e.stopPropagation();return}
  if(!e.target.closest('button')&&deskOpen){deskOpen=false;drawTown();recenter()}
 },true);
 scene.addEventListener('wheel',e=>{e.preventDefault();const a=pt(e);zoomMap(m.z*Math.exp(-.0017*e.deltaY),a.x,a.y,false)},{passive:false});
}
function mountPark(el){
 const root=el;
 root.innerHTML='<div id="parkSurface" aria-label="可拖动的街区地图"><div id="parkPlane"><canvas id="greenway" aria-hidden="true"></canvas><div id="landmarks"></div><div id="frontages"></div><div id="visitors"></div><div id="farmPlot"></div></div></div>'+
 '<div id="trailBar" aria-live="polite"></div><div id="lens"><button id="zoomIn" aria-label="放大地图">+</button><button id="zoomOut" aria-label="缩小地图">−</button><button id="locatePark" aria-label="全镇视角"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></svg></button></div><div id="counterDesk"></div>';
 parkMap={x:195,y:310,z:1,root,stage:$('parkSurface'),plane:$('parkPlane')};
 const m=parkMap;
 $('landmarks').innerHTML=atGround(0,3,6,63,'fountain')+
 atGround(42,15,12,32)+atGround(-39,13,13,50,'streetLamp')+
 atGround(-127,321,12,47)+atGround(102,51,11,28)+
 Array.from({length:19},(_,k)=>'<i class="current" style="'+position(k*29-260,waterline(k*29-260)+17*Math.sin(k*5.4),10)+';animation-delay:-'+k*.8+'s"></i>').join('');
  $('zoomIn').onclick=()=>zoomMap(m.z+.23);$('zoomOut').onclick=()=>zoomMap(m.z-.23);
 $('locatePark').onclick=()=>{deskOpen=false;drawTown();recenter()};
 cameraGestures(m);
 if(window.ResizeObserver){
  let lastH=root.clientHeight;
  m.observer=new ResizeObserver(()=>{if(m===parkMap&&lastH!==root.clientHeight){lastH=root.clientHeight;recenter(deskOpen,false)}});
  m.observer.observe(root)
 }
}
function refreshDistrict(el){
 const first=!parkMap;
 if(first)mountPark(el);
 const m=progress.market;
 if(parkMap.stage.dataset.lots!==progress.built.join('')){
  parkMap.stage.dataset.lots=progress.built.join('');
  $('landmarks').querySelectorAll('.treeArt').forEach(t=>t.remove());
  paintGround($('greenway'))
 }
 parkMap.ripe=!!m.crop&&m.ripe<=Date.now();
 $('frontages').innerHTML=boothModels();
 refreshOrchard();
 $('counterDesk').innerHTML=deskOpen?shopDesk():'';
 el.classList.toggle('expanded',deskOpen);
 renderQuest();updateTimers();
 $('lens').hidden=deskOpen;
 if(first)recenter(deskOpen,false);
 openStreet(parkMap)
}
function refreshOrchard(){
 const m=progress.market,fruit=m.crop-1,ripe=parkMap.ripe;
 let beds='';
 const rows=m.field===2?3:2;
 for(let x=0;x<rows;x++)for(let y=0;y<2;y++){
  const dx=(x-y)*29,dy=(x+y)*14;
  beds+='<span class="seedBed" style="left:'+(dx+65-(rows-2)*14)+'px;top:'+(dy+25-(rows-2)*7)+'px">'+gardenBed(m.crop,ripe,fruit)+'</span>'
 }
 const [x,y]=pixel('garden');
 $('farmPlot').innerHTML='<button class="orchard '+(ripe?'ripe':'')+'" data-do="farm" style="'+position(x-65,y-80,500+y)+'">'+beds+'<b>'+(!m.crop?'播种':ripe?'收获 × '+M.cropYield(progress):'<span data-grow></span>')+'</b></button>'
}
