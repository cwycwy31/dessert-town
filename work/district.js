// Town coordinates use an oblique projection: an east/west tile is 2 × its depth.
// Static terrain is painted only when the scene is mounted; buildings and visitors
// remain independent, depth-sorted objects during camera moves.
const M=P.market;
const plots=[[-86,78,131],[107,88,110],[-104,-79,106],[102,-85,101],[-6,-192,122]];
function miniature(id,size){
 return id<6?paintedHouse(id,size):paintedProp(id,size)
}
const parcSize=1100;
let parkMap=null;
const waterline=x=>183+14*Math.sin(x/86+.45)+x*.105;
const position=(x,y,z=Math.round(y)+500)=>'left:'+x+'px;top:'+y+'px;z-index:'+z;
const atGround=(x,y,id,w,cls='')=>'<div class="landProp '+cls+'" style="'+position(x,y)+'">'+miniature(id,w)+'</div>';
const clampView=(v,l,h)=>Math.min(Math.max(v,l),h);
let deskOpen=false;
function leaveDistrict(){
 if(!parkMap)return;
 parkMap.observer?.disconnect();
 parkMap.animate?.cancel();parkMap=null;
 $('townContent').replaceChildren();
}
function boothModels(){
 const p=progress;
 return plots.map(([x,y,w],j)=>{
  const open=M.active(p,j),old=!p.built[j]&&j===0,level=p.built[j],s=level===2?p.decor[j]:0;
  const sign=old?(open?'草莓餐车':'草莓小屋'):shops[j];
  const next=!open&&(j===0||!!p.built[j-1]);
  const tag=!open&&j>0?svg('lock'):'';
  const light=level===2?'<span class="bunting"></span>':'';
  let yard='';
  if(open){
   if(level===2&&!p.market.seats[j])yard+=atGround(x+(j%2===0?-43:43),y+2,15,20);
   for(let t=0;t<p.market.seats[j];t++)yard+=atGround(x+(x>0?1:-1)*(t?29:53),y+(t?47:23),14,31,'patio');
  }
  if(old)yard+=atGround(x+38,y+13,7,p.market.trial===1?55:39,'starterCart');
  const size=w*(level===2?1.02:old?.94:open?.94:.84);
  return yard+'<button type="button" data-do="house-'+j+'" class="shopPlot paint'+s+(open?' trading':' closed')+(j===shop&&deskOpen?' focusShop':'')+'" style="'+position(x,y+12)+';--w:'+size+'px" aria-label="'+shops[j]+'，'+(open?'营业中':'未开业')+'"><span class="shopBody">'+miniature(old?5:j,size)+light+(open?'<span class="chimney"></span>':'')+'</span>'+(next||j===shop&&deskOpen||open&&!j?'<b>'+tag+sign+'</b>':'')+'</button>'
 }).join('');
}
const streetRoutes=[
 [[-193,102],[-140,86],[-80,76],[-38,60],[-12,27],[26,24],[58,45],[111,58],[197,101]],
 [[205,-115],[120,-76],[82,-74],[46,-59],[31,-33],[0,-24],[-54,-44],[-135,-92],[-203,-124]],
 [[-43,236],[-22,188],[7,137],[31,92],[35,57],[14,29],[-27,20],[-69,68],[-119,80]],
 [[-161,83],[-167,6],[-162,-61],[-142,-94],[-83,-63],[-33,-35],[-3,-22],[50,-62],[64,-92],[40,-146]]
];
function walkers(){
 const people=2+Math.ceil(progress.built.filter(Boolean).length/2);
 return Array.from({length:people},(_,i)=>{
  const path=streetRoutes[i%4],start=path[i%path.length];
  return '<span class="pedestrian" style="'+position(...start)+'" data-walk="'+(i%4)+'">'+buddyArt(i%3,24+(i%3)*2,(i*7)%3)+'</span>'
 }).join('');
}
function moveWalkers(){
 if(lowMotion.matches)return;
 parkMap.root.querySelectorAll('[data-walk]').forEach((e,i)=>{
  const points=streetRoutes[+e.dataset.walk],time=16700+(i%5)*1630;
  e.style.left=e.style.top='0';
  e.animate(points.map(([x,y])=>({transform:'translate('+x+'px,'+y+'px)',zIndex:500+y})),{duration:time,iterations:Infinity,delay:-time*((i*.237+.12)%1),direction:'alternate'});
 });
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
 $('riverTrip').hidden=false;
 const panel=$('counterDesk'),end=panel.offsetTop,offset=$('trailBar').hidden?0:77,mid=(69+offset+end-32)/2;
 if(focus&&deskOpen){
  const [x,y]=plots[shop];
  m.z=Math.min(1.16,Math.max(.87,(end-70-offset)/218));m.x=195-x*m.z;m.y=mid-(y-33)*m.z
 }else{
  m.z=clampView((end-108-offset)/512,.78,1.1);
  m.x=195;m.y=mid+61*m.z;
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
 root.innerHTML='<div id="parkSurface" aria-label="可拖动的街区地图"><div id="parkPlane"><canvas id="greenway" aria-hidden="true"></canvas><div id="landmarks"></div><div id="frontages"></div><div id="visitors"></div><div id="farmPlot"></div>'+walkers()+'</div></div>'+
 '<div id="trailBar" aria-live="polite"></div><div id="districtHUD"></div><button id="riverTrip" data-do="river"></button><div id="lens"><button id="zoomIn" aria-label="放大地图">+</button><button id="zoomOut" aria-label="缩小地图">−</button><button id="locatePark" aria-label="全镇视角"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></svg></button></div><div id="counterDesk"></div>';
 parkMap={x:195,y:310,z:1,root,stage:$('parkSurface'),plane:$('parkPlane')};
 const m=parkMap;
 $('landmarks').innerHTML=atGround(0,16,6,63,'fountain')+atGround(-87,282,7,83)+
  '<button class="marketStop" data-do="stock" style="'+position(-87,286)+'">食材市集</button>'+
  Array.from({length:12},(_,i)=>{const x=i*36-189;return '<i class="glint" style="'+position(x,waterline(x)+Math.sin(i)*20,2)+';animation-delay:-'+(i*1.213)+'s"></i>'}).join('');
 paintGround($('greenway'));
 $('zoomIn').onclick=()=>zoomMap(m.z+.23);$('zoomOut').onclick=()=>zoomMap(m.z-.23);
 $('locatePark').onclick=()=>{deskOpen=false;drawTown();recenter()};
 cameraGestures(m);moveWalkers();
 if(window.ResizeObserver){
  let lastH=root.clientHeight;
  m.observer=new ResizeObserver(()=>{if(m===parkMap&&lastH!==root.clientHeight){lastH=root.clientHeight;recenter(deskOpen,false)}});
  m.observer.observe(root)
 }
}
function refreshDistrict(el){
 const first=!parkMap;
 if(first)mountPark(el);
 const m=progress.market,f=M.forecast(progress);
 $('frontages').innerHTML=boothModels();
 refreshVisitors();
 refreshOrchard();
 $('districtHUD').innerHTML=(f.add||f.earned)?button('finish','结算 · '+(f.add+f.earned)+' 金','salesBadge'):'';
 $('counterDesk').innerHTML=deskOpen?shopDesk():'';
 el.classList.toggle('expanded',deskOpen);
 renderQuest();
 if($('routeGo')?.dataset.do==='finish')$('districtHUD').replaceChildren();
 $('riverTrip').style.bottom=$('lens').style.bottom=(el.clientHeight-$('counterDesk').offsetTop+4)+'px';
 if(first)recenter(deskOpen,false);
}

function refreshVisitors(){
 const p=progress,el=$('visitors'),m=p.market;
 plots.forEach(([x,y],j)=>{
  const v=M.status(p,j),node=$('guest'+j),visitId=[m.day,m.guests[j],v.i].join('.');
  if(!v.amount){node?.remove();return}
  if(node?.dataset.ticket===visitId)return;
  node?.remove();
  const dir=x>0?-1:1,face=(m.day+j+m.guests[j])%3;
  el.insertAdjacentHTML('beforeend','<button id="guest'+j+'" data-ticket="'+visitId+'" data-do="quick-'+j+'" class="buyer" style="'+position(x+dir*47,y+10,850+j)+'" aria-label="卖出一份'+dishes[v.i]+'，收取 '+v.price+' 金币">'+buddyArt(face,29,j%3,'poke')+'<i>'+dessertArt(v.i,24)+'</i></button>');
  if(!lowMotion.matches)$('guest'+j).animate([{opacity:0,transform:'translate('+dir*26+'px,19px)'},{opacity:1,transform:'translate(0,0)'}],{duration:530,easing:'ease-out'});
 })
}
function refreshOrchard(){
 const m=progress.market,fruit=m.crop-1,ripe=!!m.crop&&m.day>m.sown;
 const hint=ripe?'采收'+supplies[fruit]:m.crop?'种植中 · '+supplies[fruit]:'河畔农园';
 $('riverTrip').innerHTML='<svg viewBox="0 0 24 24"><path d="M4 20L16 8M8 16C4 4 16 4 21 3C20 9 19 20 8 16Z"/></svg>'+hint;
 let beds='';
 for(let x=0;x<2;x++)for(let y=0;y<2;y++){
  const dx=(x-y)*32,dy=(x+y)*16;
  beds+='<span class="seedBed" style="left:'+(dx+65)+'px;top:'+(dy+25)+'px">'+miniature(15,53)+(m.crop?image(C.TYPES[fruit]):'')+'</span>';
 }
 $('farmPlot').innerHTML='<button class="orchard '+(ripe?'ripe':'')+'" data-do="farm" style="'+position(30,202)+'">'+beds+'<b>'+(!m.crop?'播种':ripe?'收获 × 3':'打烊后成熟')+'</b></button>'
}
function toOrchard(){
 deskOpen=false;drawTown();
 const m=parkMap;
$('riverTrip').hidden=true;
 m.z=1.19;m.x=196;m.y=(114+$('counterDesk').offsetTop)/2-230*m.z;setCamera(true);
}
