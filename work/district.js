const M=P.market,G=TownGrid;
let parkMap=null,deskOpen=false;
const clampView=(n,a,b)=>Math.min(b,Math.max(n,a));
const labels={tree0:'苹果树',tree1:'樱花树',tree2:'松树',bed:'花坛',lane:'石板路',farm:'农田',farm1:'农田',farm2:'农田',farm3:'农田'};
const labelOf=k=>G.shop(k)?shops[+k[4]]:labels[k];
function leaveDistrict(){
 const m=parkMap;if(!m)return;
 stopService();clearTimeout(m.long);cancelAnimationFrame(m.edge);m.observer.disconnect();parkMap=null;
 $('town').classList.remove('placing');$('village').classList.remove('active');
 $('townContent').replaceChildren()
}
function worldTile(m,p){return G.unproject((p.x-m.x)/m.z,(p.y-m.y)/m.z)}
function camera(m){
 const [u,v]=worldTile(m,{x:195,y:m.h/2});
 const [x,y]=G.project(clampView(u,-15,16),clampView(v,-15,16));
 m.x=195-x*m.z;m.y=m.h/2-y*m.z;m.dirty=true
}
function focusTile(m,p,y){const [x,t]=G.project(...p);m.x=195-x*m.z;m.y=y-t*m.z;camera(m)}
function recenter(focus=false){
 const m=parkMap;if(!m)return;
 const e=G.objectAt(m.items,focus?(shop===5?activeField:'shop'+shop):'shop0');
 if(focus&&e){
  const end=$('counterDesk').offsetTop;
  m.z=Math.min(1.23,Math.max(.78,(end-75)/262));focusTile(m,G.center(e),(end+65)/2+(shop===5?0:39)*m.z)
 }else{
  m.z=clampView(m.h/800,.931,1.06);focusTile(m,e?G.center(e):[-3.5,-2.5],m.h*.418);
  m.x-=46;camera(m)
 }
}
function zoomMap(m,z,p){
 const ratio=clampView(z,.65,2.15)/m.z;
 m.x=p.x+(m.x-p.x)*ratio;m.y=p.y+(m.y-p.y)*ratio;m.z*=ratio;camera(m)
}
function updateLayout(m){
 m.scene=G.plan(m.items);m.roads=m.baseRoads=paintRoads(m.scene,m.baseRoads);
 m.dirty=true;m.agents.clear();m.leaving.clear();m.people=[];m.walk=null
}
function mountPark(el){
 el.innerHTML='<canvas id="townStage" aria-label="小镇地图，长按移动，双指缩放"></canvas><aside id="counterDesk"></aside><aside id="buildShelf" hidden></aside><div id="editBar" hidden></div>';
 const stage=$('townStage'),items=G.restore(progress.orchard);
 const m=parkMap={x:195,y:320,z:1,stage,items,ctx:stage.getContext('2d',{alpha:false}),probe:document.createElement('canvas').getContext('2d',{willReadFrequently:true}),grass:meadow(),fixed:[],people:[],agents:new Map(),leaving:new Set(),next:[0,0,0,0,0],clock:0,h:0,hits:[]};
 for(let i=-48;i<48;i+=2)for(let j=-48;j<48;j+=2){
  if(i>-18&&j>-18&&i<17&&j<17)continue;
  const v=Math.abs(i*13+j*11+i*j*5);if(v%5===0||v%7===1||v%11<2)continue;
  m.fixed.push(isoItem(['tree'+[0,2,0,2,1][v%5],i,j],-1,i+.61+Math.sin(i+2*j)*.24,j+.65+Math.sin(7*i-j)*.28,{f:.61+v%33*.011}))
 }
 function resize(){
  if(m!==parkMap)return;
  const old=m.h;m.h=el.clientHeight||740;
  m.scale=clampView((devicePixelRatio||1)*window.innerWidth/390,1.4,2.65);
  stage.width=Math.round(390*m.scale);stage.height=Math.round(m.h*m.scale);
  m.y+=(m.h-old)*.5;m.dirty=true
 }
 resize();m.observer=new ResizeObserver(resize);m.observer.observe(el);
 updateLayout(m);prepareModels();bindGestures(m);recenter(deskOpen)
}
function refreshDistrict(el){
 if(!parkMap)mountPark(el);
 const m=parkMap;
 $('counterDesk').innerHTML=deskOpen?shopDesk():'';
 $('counterDesk').hidden=!deskOpen;
 if(deskOpen&&shop<5&&!progress.built[shop]){
  const pick=$('counterDesk').querySelector('[data-do^=upgrade]');
  if(pick)pick.textContent='选址'
 }
 m.dirty=true;updateTimers();openStreet(m)
}
function closeDrawers(m){
 deskOpen=false;$('counterDesk').hidden=true;$('counterDesk').replaceChildren();
 m.catalog=false;$('buildShelf').hidden=true;$('village').classList.remove('active');m.dirty=true
}
function showCatalog(){
 const m=parkMap;if(!m)return;
 if(m.edit)endEdit(m);
 const old=m.catalog;closeDrawers(m);if(old)return;
 m.catalog=true;$('village').classList.add('active');
 const choices=['lane','tree0','bed','tree1','tree2','shop0',...G.fields];
 $('buildShelf').hidden=false;
 $('buildShelf').innerHTML='<div class="buildTop"><small>点选或拖出 · 长按场景中的物件可移动</small><button id="closeShelf" aria-label="收起">×</button></div><div class="buildList">'+choices.map(k=>{
  const r=TownArt[modelName(k)];
  return '<button data-place="'+k+'">'+(r?'<img draggable="false" alt="" src="data:image/webp;base64,'+r.data+'">':'<i class="roadSample"></i>')+'<span>'+(G.farm(k)?'田 '+(G.fields.indexOf(k)+1):labelOf(k))+'</span></button>'
 }).join('')+'</div>';
 $('closeShelf').onclick=()=>closeDrawers(m);
 $('buildShelf').querySelectorAll('[data-place]').forEach(btn=>{
  const choose=()=>selectAsset(m,btn.dataset.place);
  btn.onclick=choose;
  btn.onpointerdown=e=>{
   if(e.button)return;
   const start=e.clientY;
   btn.setPointerCapture(e.pointerId);
   btn.onpointermove=ev=>{
    if(ev.pointerId!==e.pointerId||start-ev.clientY<17)return;
    btn.onpointermove=null;btn.onclick=null;choose();
    if(!m.edit)return;
    m.stage.setPointerCapture(e.pointerId);m.begin(ev,true)
   }
  };
  btn.onpointerup=btn.onpointercancel=()=>btn.onpointermove=null
 })
}
function selectAsset(m,k){
 closeDrawers(m);
 const e=G.objectAt(m.items,k);
 if(G.unique(k)&&e){m.z=Math.min(m.z,1.25);focusTile(m,G.center(e),m.h*.47);beginEdit(m,k,m.items.indexOf(e));return}
 beginEdit(m,k,-1)
}
function beginEdit(m,k,index){
 closeDrawers(m);
 const [a,b]=G.sizes[k],p=worldTile(m,{x:195,y:m.h*.56});
 const item=index<0?[k,Math.round(p[0]-a/2),Math.round(p[1]-b/2)]:m.items[index].slice();
 m.edit={index,item};
 const bar=$('editBar');bar.hidden=false;
 bar.innerHTML='<div><b>'+labelOf(k)+'</b><small id="validText"></small></div>'+(index>=0&&!G.unique(k)?'<button id="removeProp">收回</button>':'')+'<button id="cancelBuild">取消</button><button id="placeHere">确认</button>';
 $('cancelBuild').onclick=()=>endEdit(m);
 $('placeHere').onclick=()=>commitEdit(m);
 if($('removeProp'))$('removeProp').onclick=()=>commitEdit(m,true);
 $('town').classList.add('placing');
 if(k==='lane'){
  m.edit.tiles=index<0?[]:[item.slice(1)];m.edit.erasing=index>=0;
  if(index>=0)$('removeProp').hidden=true
 }else if(index<0){
  const [type,u,v]=item;
  find:for(let r=0;r<=7;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
   if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;
   m.edit.item=[type,u+i,v+j];
   if(G.plan(withEdit(m)).ok)break find
  }
  const [x,y]=G.project(...G.center(m.edit.item));
  if(x*m.z+m.x<43||x*m.z+m.x>347||y*m.z+m.y<130||y*m.z+m.y>m.h-177)focusTile(m,G.center(m.edit.item),m.h*.43)
 }
 validateEdit(m)
}
function withEdit(m,remove=false){
 const list=m.items.slice(),{index,item}=m.edit;
 if(item[0]==='lane'){
  const {tiles,erasing}=m.edit;
  if(erasing)return list.filter(e=>e[0]!=='lane'||!tiles.some(p=>G.same(p,e.slice(1))));
  for(const p of tiles)if(!list.some(e=>e[0]==='lane'&&G.same(p,e.slice(1))))list.push(['lane',...p]);
  return list
 }
 if(remove)list.splice(index,1);else if(index<0)list.push(item);else list[index]=item;
 return list
}
function validateEdit(m){
 const e=m.edit,items=withEdit(m),t=G.plan(items);
 const road=e.item[0]==='lane';
 if(road&&t.ok&&items.length===m.items.length){t.ok=false;t.reason=e.erasing?'划过石板即可收回':'在空地上划出道路'}
 if(road&&e.erasing&&e.tiles.some(p=>t.roads?.has(G.key(...p)))){t.ok=false;t.reason='店门需要连通 · 可先铺绕路'}
 e.valid=t.ok;
 $('placeHere').disabled=!t.ok;
 $('validText').textContent=!t.ok?t.reason:road?(e.erasing?'确认收回选中的石板':'沿网格拖动铺路'):'拖动或点地面选址';
 $('editBar').classList.toggle('invalid',!t.ok);
 m.roads=t.ok?(m.previewCanvas=paintRoads(t,m.previewCanvas)):m.baseRoads;m.dirty=true
}
function endEdit(m){
 m.edit=null;m.dirty=true;m.roads=m.baseRoads;
 $('editBar').hidden=true;$('editBar').replaceChildren();$('town').classList.remove('placing')
}
function commitEdit(m,remove=false){
 const e=m.edit;if(!e||m!==parkMap||(!remove&&!e.valid)||remove&&(e.index<0||G.unique(e.item[0])))return;
 const items=withEdit(m,remove);
 if(!G.plan(items).ok)return;
 const next=JSON.parse(JSON.stringify(progress));
 next.orchard={version:2,items};
 try{P.write(localStorage,progressKey,next)}catch{return toast('保存失败，请检查存储空间')}
 progress=next;m.items=items;endEdit(m);updateLayout(m);drawTown();pop(1)
}

function bindGestures(m){
 const el=m.stage,ptr=new Map();
 let press,gesture;
 const local=e=>{const r=el.getBoundingClientRect(),k=390/r.width;return {x:(e.clientX-r.left)*k,y:(e.clientY-r.top)*k}};
 const pair=()=>{let [a,b]=ptr.values();return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(4,Math.hypot(b.x-a.x,b.y-a.y))}};
 function moveItem(p,offset){
  if(!m.edit)return;
  const [k,u,v]=m.edit.item,[w,h]=G.sizes[k],[a,b]=worldTile(m,p);
  const x=Math.round(a-w/2+offset[0]),y=Math.round(b-h/2+offset[1]);
  if(x===u&&y===v)return;
  m.edit.item=[k,x,y];validateEdit(m)
 }
 function pave(p,start){
  const e=m.edit;if(!e?.tiles)return;
  const tile=worldTile(m,p).map(Math.floor);
  if(!start&&G.same(press.last,tile))return;
  if(start&&!e.valid)e.tiles=[];
  for(const t of G.stroke(start?tile:press.last||tile,tile)){
   if(G.same(e.tiles.at(-2),t)){e.tiles.pop();continue}
   if(!e.tiles.some(point=>G.same(t,point)))e.tiles.push(t)
  }
  press.last=tile;e.item=['lane',...tile];validateEdit(m)
 }
 function offset(p){
  const [a,b]=worldTile(m,p),[x,y]=G.center(m.edit.item);return [x-a,y-b]
 }
 el.oncontextmenu=e=>e.preventDefault();
 m.begin=(e,fromShelf=false)=>{
  if(e.button>0||ptr.size>=2)return;
  clearTimeout(m.long);const p=local(e);ptr.set(e.pointerId,p);el.setPointerCapture(e.pointerId);
  if(ptr.size===2){cancelAnimationFrame(m.edge);gesture='zoom';return}
  const id=pickIso(m,p);
  press={p,id,dragged:false,offset:[0,0]};
  gesture='tap';
  if(m.edit?.tiles){gesture=fromShelf?'firstStone':'pave';press.dragged=true;pave(p,true);return}
  if(fromShelf){gesture='move';press.dragged=true;moveItem(p,[0,0]);return}
  if(m.edit){
   const [x,y]=G.project(...G.center(m.edit.item)),size=G.sizes[m.edit.item[0]];
   const dx=(p.x-m.x)/m.z-x,dy=(p.y-m.y)/m.z-y;
   const hit=Math.abs(dx)<(size[0]+size[1])*11+10&&dy<21*size[0]&&dy>-(size[0]===5?205:95);
   if(hit){press.offset=offset(p);gesture='move'}
   return
  }
  if(id>=0)m.long=setTimeout(()=>{
   if(m!==parkMap||ptr.size!==1||press.dragged||!$('modal').hidden)return;
   beginEdit(m,m.items[id][0],id);press.offset=offset(p);press.held=true;gesture=m.edit.tiles?'pave':'move';press.last=m.edit.tiles?.[0];vibe(18);pop()
  },390)
 };
 el.onpointerdown=e=>m.begin(e);
 function followEdge(){
  if(!m.edit||ptr.size!==1||gesture!=='move'||parkMap!==m||!press.dragged)return;
  const p=ptr.values().next().value;
  const edge=(x,lo,hi)=>x<lo?lo-x:x>hi?hi-x:0;
  const dx=edge(p.x,24,366),dy=edge(p.y,80,m.h-99);
  if(!dx&&!dy)return;
  const now=performance.now(),dt=press.lastFrame?Math.min(66,now-press.lastFrame):18;
  press.lastFrame=now;
  m.x+=dt*clampView(dx*.007,-.26,.26);m.y+=dt*clampView(dy*.005,-.26,.26);
  camera(m);moveItem(p,press.offset);m.edge=requestAnimationFrame(followEdge)
 }
 el.onpointermove=e=>{
  const old=ptr.get(e.pointerId);if(!old)return;
  const p=local(e);
  if(ptr.size===2){
   const a=pair();ptr.set(e.pointerId,p);const b=pair();
   m.x+=b.x-a.x;m.y+=b.y-a.y;zoomMap(m,m.z*b.d/a.d,b);return
  }
  if(gesture==='zoom')return;
  if(!press.dragged&&Math.hypot(p.x-press.p.x,p.y-press.p.y)<5)return;
  clearTimeout(m.long);press.dragged=true;ptr.set(e.pointerId,p);
  if(gesture==='firstStone'){m.edit.tiles=[];pave(p,true);return}
  if(gesture==='pave'){pave(p,false);return}
  if(gesture==='move'){moveItem(p,press.offset);cancelAnimationFrame(m.edge);followEdge();return}
  gesture='pan';m.x+=p.x-old.x;m.y+=p.y-old.y;camera(m)
 };
 const up=e=>{
  clearTimeout(m.long);cancelAnimationFrame(m.edge);
  if(!ptr.delete(e.pointerId)||ptr.size||gesture==='zoom'||!press||e.type!=='pointerup')return;
  if(press.held||press.dragged)return;
  if(m.edit){if(gesture!=='move')moveItem(local(e),[0,0]);return}
  const id=press.id,k=m.items[id]?.[0];
  if(m.catalog&&k){beginEdit(m,k,id);return}
  closeDrawers(m);
  if(G.farm(k))farmChoices(k);
  else if(G.shop(k))changeShop(+k[4]);
  else if(k&&k!=='lane')beginEdit(m,k,id)
 };
 for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,up);
 el.addEventListener('wheel',e=>{e.preventDefault();zoomMap(m,m.z*Math.exp(-.0017*e.deltaY),local(e))},{passive:false})
}
