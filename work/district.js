// Town coordinates use an oblique projection: an east/west tile is 2 × its depth.
// Static terrain is painted only when the scene is mounted; buildings and visitors
// remain independent, depth-sorted objects during camera moves.
const M=P.market;
const plots=[[-99,81,124],[99,81,118],[-103,-59,113],[103,-59,111],[0,-165,130]];
const districtArt=[
 [9,5,301,306],[323,6,297,307],[642,6,277,302],[948,4,302,313],
 [2,314,307,315],[316,331,309,286],[637,331,294,286],[954,323,296,305],
 [7,637,301,288],[317,625,307,302],[651,628,263,297],[945,672,304,230],
 [13,966,297,279],[400,931,140,311],[633,931,305,311],[945,951,304,284]
];
function miniature(id,size,cls=''){
 const [x,y,w,h]=districtArt[id],k=size/Math.max(w,h);
 return '<i aria-hidden="true" class="miniature '+cls+'" style="width:'+w*k+'px;height:'+h*k+'px;background-size:'+1254*k+'px '+1254*k+'px;background-position:-'+x*k+'px -'+y*k+'px"></i>';
}
const parcSize=1100;
let parkArt=null,parkMap=null;
const waterline=x=>171+.21*x+22*Math.sin(x/77+.75);
function paintGround(canvas,img){
 const g=canvas.getContext('2d'),n=parcSize,r=n/2;
 canvas.width=canvas.height=n*2;g.scale(2,2);g.translate(r,r);
 let seed=42954;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const ellipse=(x,y,w,h,color)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()};
 const stroke=(path,c,size)=>{g.strokeStyle=c;g.lineWidth=size;g.stroke(path)};
 const diamond=(x,y,w,h,c)=>{
  const p=new Path2D();p.moveTo(x-w,y);p.lineTo(x,y-h);p.lineTo(x+w,y);p.lineTo(x,y+h);p.closePath();g.fillStyle=c;g.fill(p);return p
 };
 function sprite(id,x,y,size){
  const [sx,sy,w,h]=districtArt[id],k=size/Math.max(w,h);
  ellipse(x+size*.035,y-1,w*k*.45,w*k*.13,'#4a701b42');
  g.drawImage(img,sx,sy,w,h,x-w*k/2,y-h*k,w*k,h*k)
 }
 const lawn=g.createLinearGradient(-180,-310,140,380);
 lawn.addColorStop(0,'#8cc96c');lawn.addColorStop(.49,'#bee078');lawn.addColorStop(1,'#96d474');
 g.fillStyle=lawn;g.fillRect(-r,-r,n,n);
 for(let k=0;k<1900;k++){
  const x=rand()*n-r,y=rand()*n-r;
  ellipse(x,y,15+rand()*50,6+rand()*21,rand()>.55?'#feffa913':'#5f9c3510');
 }
 for(let k=0;k<11000;k++){
  const x=rand()*n-r,y=rand()*n-r;
  ellipse(x,y,1+rand()*1.7,rand()*1.35,rand()>.6?'#6e9a362f':'#f7ffc347');
  if(k%9===0)for(let j=0;j<3;j++)ellipse(x+rand()*9,y+rand()*6,1.4,1,['#fff9d8','#f8a69c','#ffdb5a'][k%5%3])
 }
 const river=new Path2D();river.moveTo(-r-6,waterline(-r-6));
 for(let x=-r;x<=r+10;x+=4)river.lineTo(x,waterline(x));
 g.lineJoin=g.lineCap='round';
 for(const [c,w] of [['#7bac49',96],['#d4e784',92],['#bf8652',87],['#edb973',81],['#f8db9a',77],['#cbf5c2',73],['#8ce4d7',66],['#61d3d4',54],['#44c1d1',38]])stroke(river,c,w);
 for(let k=0;k<610;k++){
  const x=rand()*n-r,y=waterline(x)+(rand()-.5)*60;
  ellipse(x,y,rand()*6+1,.45+rand()*.4,rand()<.7?'#e0fff6a0':'#14879942');
  if(k%9===0){ellipse(x,y,3.6,1.9,'#71b662');ellipse(x-1,y-1,2.8,1.25,'#afdf7b')}
 }
 const paths=new Path2D();
 const line=arr=>arr.forEach(([x,y],i)=>i?paths.lineTo(x,y):paths.moveTo(x,y));
 line([[0,-121],[199,-5],[0,116],[-199,-5],[0,-121]]);
 line([[-234,-144],[0,0],[234,139]]);
 line([[220,-132],[0,0],[-271,167]]);
 line([[0,-120],[0,116],[-32,207],[-140,279],[-224,330]]);
 line([[-140,279],[46,386],[246,278],[113,214],[44,262],[-32,207]]);
 line([[-299,-65],[-199,-5],[-327,69],[-452,-5]]);
 line([[202,-5],[328,-78],[446,-9],[306,73],[202,-5]]);
 line([[-299,-65],[-272,-221],[3,-369],[237,-227],[220,-132]]);
 const townRoad=p=>{
  for(const [c,w] of [['#79a94762',32],['#ffedb0',29],['#d7aa71',26],['#f2ce91',24],['#ffe2ab',19]])stroke(p,c,w);
  g.setLineDash([5,7]);stroke(p,'#fff2c590',9);g.setLineDash([]);
 };
 townRoad(paths);
 // A second bank follows the water; the bridge deck is raised above both banks.
 const bridge=(x,y,angle)=>{
  g.save();g.translate(x,y);g.rotate(angle);
  g.fillStyle='#347c7255';g.fillRect(-21,-45,54,111);
  g.fillStyle='#af6638';g.fillRect(-24,-54,48,109);
  for(let i=-6;i<=6;i++){
   g.fillStyle=i%2?'#e5a866':'#f8c37d';g.fillRect(-21,i*8.4-4,42,7.6);
   g.fillStyle='#ffda91';g.fillRect(-21,i*8.4-4,42,1);
  }
  for(let s of [-1,1]){
   g.fillStyle='#9e5432';g.fillRect(s*22-2,-59,5,108);
   g.fillStyle='#ffcb7b';g.fillRect(s*22-1,-60,4,108);
   for(const i of [-1,0,1]){
    g.fillStyle='#ae663b';g.fillRect(s*22-4,i*50-12,8,15);
    ellipse(s*22,i*50-12,5,3,'#ffce85');
   }
  }
  g.restore()
 };
 bridge(-24,waterline(-24),.33);bridge(-193,waterline(-193),.98);
 ellipse(0,6,66,39,'#99aa54');ellipse(0,4,66,39,'#fff4bd');
 ellipse(0,4,61,35,'#eec183');ellipse(0,4,58,33,'#ffdda5');
 for(let i=0;i<30;i++){const a=i*Math.PI/15;ellipse(Math.cos(a)*53,4+Math.sin(a)*30,3,1.8,'#fff0bd')}
 ellipse(0,4,44,25,'#f4c688');ellipse(0,4,41,23,'#ffedbf');
 // Rounded, bevelled building plots with diagonal paving and planted borders.
 for(const [x,y] of plots){
  const tile=diamond(x,y,79,42,'#7ca548');
  stroke(tile,'#84af4a',9);g.save();g.translate(0,-4);
  const p=diamond(x,y,79,42,'#fff0ad');stroke(p,'#fff4bc',7);
  const inner=diamond(x,y,71,37,'#e8b77c');stroke(inner,'#e8b77c',9);
  g.clip(inner);
  for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++)diamond(x+(a-b)*12,y+(a+b)*6,11.7,5.7,['#ffe4af','#ffdfa2','#f7ce91'][(a+b+12)%3]);
  g.restore()
 }
 const props=[];
 const place=(...a)=>props.push(a);
 for(let i=0;i<900;i++){
  const x=rand()*(n+20)-r-10,y=rand()*(n+30)-r;
  if(Math.abs(y-waterline(x))<49||Math.abs(x)<181&&y>-218&&y<146)continue;
  if(Math.abs(x)<80&&y>-266&&y<0)continue;
  if(g.isPointInStroke(paths,(x+r)*2,(y+r)*2))continue;
  if(Math.abs(x)<80&&y>183&&y<315)continue;
  if(Math.abs(x)<206&&y>192&&y<310)continue;
  const which=[8,9,10,10,11,11,8][Math.floor(rand()*7)];
  place(which,x,y,(which===11?21:44)+rand()*33);
 }
 for(let x=-500;x<501;x+=14+rand()*27){
  let y=waterline(x)+(rand()>.5?56:-44);
  if(Math.abs(x+25)>45&&Math.abs(x+195)>65)place(11,x,y,17+rand()*20)
 }
 for(const side of [-1,1]){
  for(const [i,x,y,z] of [[9,154,-177,77],[10,109,-189,68],[11,69,-150,36],[8,171,54,52],[9,168,113,68],[11,139,125,27],[13,48,40,42],[11,51,-36,23],[13,46,-23,39],[15,82,-135,35],[10,202,-20,67],[11,161,-15,31],[12,85,9,30],[15,146,30,28]])place(i,side*x,y,z);
 }
 for(let j=0;j<3;j++)for(let i=0;i<3;i++)place(15,-125+(i-j)*29,197+(i+j)*15,38);
 for(let x=0;x<3;x++)place(8,150+x*28,319-x*18,60);
 place(9,56,313,65);place(12,6,275,49);place(14,95,330,65);
 props.sort((a,b)=>a[2]-b[2]);for(const item of props)sprite(...item);
}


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
  const sign=open?shops[j]:j===0?(p.market.trial===1?'草莓餐车':p.market.trial?'待开业':'草莓小屋'):shops[j];
  const tag=!open&&j>0?svg('lock'):'';
  const light=level===2?'<div class="garland">'+['✦　✦　✦','✿　✿　✿','❄　❄　❄'][s]+'</div>':'';
  let yard='';
  if(open){
   yard+=atGround(x-47,y+12,11,26);
   yard+=atGround(x+48,y+11,15,25);
   if(level===2)yard+=atGround(x+(j%2?50:-50),y-10,[13,9,10][s],55);
   for(let t=0;t<p.market.seats[j];t++)yard+=atGround(x+(t?55:-55),y+30,14,40,'patio');
  }
  if(old)yard+=atGround(x+42,y+21,7,p.market.trial===1?67:42,'starterCart');
  const size=w*(level===2?1.08:old?.84:open?1:.89);
  return yard+'<button type="button" data-do="house-'+j+'" class="shopPlot paint'+s+(open?' trading':' closed')+(j===shop&&deskOpen?' focusShop':'')+'" style="'+position(x,y+12)+';--w:'+size+'px" aria-label="'+shops[j]+'，'+(open?'营业中':'未开业')+'"><span class="shopBody">'+miniature(old?5:j,size)+light+(open?'<span class="chimney"></span>':'')+'</span><b>'+tag+sign+'</b></button>'
 }).join('');
}
const streetRoutes=[
 [[-191,-6],[-94,52],[0,115],[100,55],[187,0]],
 [[190,0],[99,-57],[42,-23],[0,-33],[-46,-22],[-103,-57],[-190,0]],
 [[200,121],[90,56],[42,33],[0,41],[-42,30],[-99,55],[-193,6]],
 [[-49,246],[-17,162],[0,115],[0,44],[51,16],[43,-20],[0,-34],[0,-125]]
];
function walkers(){
 const people=3+progress.built.filter(Boolean).length;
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
 m.y=clampView(m.y,h-148-limit,limit+46);
 const style='translate3d('+m.x+'px,'+m.y+'px,0) scale('+m.z+')';
 m.plane.style.transition=smooth&&!lowMotion.matches?'transform .35s cubic-bezier(.22,.74,.3,1)':'none';
 m.plane.style.transform=style;
 $('zoomIn').disabled=m.z>=1.8;$('zoomOut').disabled=m.z<=.78;
}
function recenter(focus=false,smooth=true){
 const m=parkMap;if(!m)return;
 $('riverTrip').hidden=false;
 const panel=$('counterDesk'),end=panel.offsetTop,mid=(107+end)/2;
 if(focus&&deskOpen){
  const [x,y]=plots[shop];
  m.z=1.16;m.x=195-x*m.z;m.y=mid-(y-33)*m.z
 }else{
  m.z=clampView((end-110)/444,.81,1.08);
  m.x=195;m.y=mid+51*m.z;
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
  if(!e.target.closest('button')&&deskOpen){deskOpen=false;drawTown();recenter()}
 },true);
 scene.addEventListener('wheel',e=>{e.preventDefault();const a=pt(e);zoomMap(m.z*Math.exp(-.0017*e.deltaY),a.x,a.y,false)},{passive:false});
}
function mountPark(el){
 const root=el;
 root.innerHTML='<div id="parkSurface" aria-label="可拖动的街区地图"><div id="parkPlane"><canvas id="greenway" aria-hidden="true"></canvas><div id="landmarks"></div><div id="frontages"></div><div id="visitors"></div><div id="farmPlot"></div>'+walkers()+'</div></div>'+
 '<div id="districtHUD"></div><button id="riverTrip" data-do="river"></button><div id="lens"><button id="zoomIn" aria-label="放大地图">+</button><button id="zoomOut" aria-label="缩小地图">−</button><button id="locatePark" aria-label="全镇视角"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></svg></button></div><div id="counterDesk"></div>';
 parkMap={x:195,y:310,z:1,root,stage:$('parkSurface'),plane:$('parkPlane')};
 const m=parkMap;
 $('landmarks').innerHTML=atGround(0,16,6,81,'fountain')+atGround(-87,282,7,83)+
  '<button class="marketStop" data-do="stock" style="'+position(-87,286)+'">食材市集</button>'+
  Array.from({length:12},(_,i)=>{const x=i*36-189;return '<i class="glint" style="'+position(x,waterline(x)+Math.sin(i)*20,2)+';animation-delay:-'+(i*1.213)+'s"></i>'}).join('');
 if(!parkArt){
  parkArt=new Image();
  parkArt.src=getComputedStyle(document.documentElement).getPropertyValue('--market').trim().replace(/^url\(["']?|["']?\)$/g,'')
 }
 const paint=()=>{if(parkMap===m&&parkArt.naturalWidth)paintGround($('greenway'),parkArt)};
 if(parkArt.complete)paint();else parkArt.addEventListener('load',paint,{once:true});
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
 $('districtHUD').innerHTML=button('summary','<span>第 '+m.day+' 天</span><small>已接待 '+f.visitors+' 位</small>','dayBadge')+
  button('finish','<span>营业结算</span><small>'+(f.add?'待售 +'+f.add+' 金':'今日收入 '+f.earned+' 金')+'</small>','salesBadge');
 $('counterDesk').innerHTML=shopDesk();
 el.classList.toggle('expanded',deskOpen);
 $('riverTrip').style.bottom=$('lens').style.bottom=(el.clientHeight-$('counterDesk').offsetTop+10)+'px';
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
 $('riverTrip').innerHTML=miniature(15,28)+hint;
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
 m.z=1.23;m.x=210;m.y=(110+$('counterDesk').offsetTop)/2-239*m.z;setCamera(true);
}
