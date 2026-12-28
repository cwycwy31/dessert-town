const M=P.market,G=TownGrid;
let parkMap=null,deskOpen=false;
const clampView=(n,a,b)=>Math.min(b,Math.max(n,a));
const labels={tree0:'苹果树',tree1:'樱花树',tree2:'松树',bed:'花坛',fence:'木栅栏',rail:'横栅栏',lane:'道路',farm:'河畔农田'};
const labelOf=k=>G.shop(k)?shops[+k[4]]:labels[k];
function leaveDistrict(){
 const m=parkMap;if(!m)return;
 stopService();clearTimeout(m.long);m.observer.disconnect();parkMap=null;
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
 const e=G.objectAt(m.items,focus?(shop===5?'farm':'shop'+shop):'shop0');
 if(focus&&e){
  const end=$('counterDesk').offsetTop;
  m.z=Math.min(1.23,Math.max(.78,(end-75)/262));focusTile(m,G.center(e),(end+65)/2+(shop===5?0:39)*m.z)
 }else{
  m.z=1;focusTile(m,e?G.center(e):[-3,-1],m.h*.44);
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
 const stage=$('townStage'),items=G.restore(progress.layout,progress.built);
 const m=parkMap={x:195,y:320,z:1,stage,items,ctx:stage.getContext('2d',{alpha:false}),probe:document.createElement('canvas').getContext('2d',{willReadFrequently:true}),grass:meadow(),fixed:[],people:[],agents:new Map(),leaving:new Set(),next:[0,0,0,0,0],clock:0,h:0,hits:[]};
 for(let i=-48;i<48;i+=2)for(let j=-48;j<48;j+=2){
  if(i>-18&&j>-18&&i<17&&j<17||j>=5&&j<=10)continue;
  const v=Math.abs(i*13+j*11+i*j*5);if(v%5===0)continue;
  m.fixed.push(isoItem(['tree'+[0,2,0,2,1][v%5],i,j],-1,i+.5,j+.5,{f:.82+v%33*.008}))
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
 const choices=['shop0','farm','tree0','bed','lane','tree1','tree2','fence','rail'];
 for(let j=1;j<5;j++)if(progress.built[j]||progress.built[j-1])choices.push('shop'+j);
 $('buildShelf').hidden=false;
 $('buildShelf').innerHTML='<div class="buildTop"><b>自由建造</b><small>长按场景中的物件可移动</small><button id="closeShelf" aria-label="收起">×</button></div><div class="buildList">'+choices.map(k=>{
  const r=TownArt[modelName(k)];
  return '<button data-place="'+k+'">'+(r?'<img draggable="false" alt="" src="data:image/webp;base64,'+r.data+'">':'<i class="roadSample"></i>')+'<span>'+labelOf(k)+'</span><small>'+(G.unique(k)&&G.objectAt(m.items,k)?'移动':G.sizes[k].join(' × '))+'</small></button>'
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
 if(G.shop(k)&&!e&&!P.project(progress,+k[4])?.can){changeShop(+k[4]);return}
 if(G.unique(k)&&e){focusTile(m,G.center(e),m.h*.47);beginEdit(m,k,m.items.indexOf(e));return}
 beginEdit(m,k,-1)
}
function beginEdit(m,k,index){
 closeDrawers(m);
 const [a,b]=G.sizes[k],p=worldTile(m,{x:195,y:m.h*.53});
 const item=index<0?[k,Math.round(p[0]-a/2),Math.round(p[1]-b/2)]:m.items[index].slice();
 m.edit={index,item};
 const bar=$('editBar');bar.hidden=false;
 bar.innerHTML='<div><b>'+labelOf(k)+'</b><small id="validText"></small></div>'+(index>=0&&!G.unique(k)?'<button id="removeProp">收回</button>':'')+'<button id="cancelBuild">取消</button><button id="placeHere">确认</button>';
 $('cancelBuild').onclick=()=>endEdit(m);
 $('placeHere').onclick=()=>commitEdit(m);
 if($('removeProp'))$('removeProp').onclick=()=>commitEdit(m,true);
 $('town').classList.add('placing');
 if(index<0){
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
 if(remove)list.splice(index,1);else if(index<0)list.push(item);else list[index]=item;
 return list
}
function validateEdit(m){
 const t=G.plan(withEdit(m)),e=m.edit;e.valid=t.ok;
 $('placeHere').disabled=!t.ok;
 const purchase=e.index<0&&G.shop(e.item[0])?P.project(progress,+e.item[0][4]):null;
 $('validText').textContent=!t.ok?t.reason:purchase?purchase.stars+' 星 · '+purchase.coins+' 金 · 紫莓糖 × '+purchase.sugar:'拖动或点地面选址';
 $('editBar').classList.toggle('invalid',!t.ok);
 m.roads=t.ok?(m.previewCanvas=paintRoads(t,m.previewCanvas)):m.baseRoads;m.dirty=true
}
function endEdit(m){
 m.edit=null;m.dirty=true;m.roads=m.baseRoads;
 $('editBar').hidden=true;$('editBar').replaceChildren();$('town').classList.remove('placing')
}
function commitEdit(m,remove=false){
 const e=m.edit;if(!e||m!==parkMap||remove&&(e.index<0||G.unique(e.item[0])))return;
 const items=withEdit(m,remove);
 if(!G.plan(items).ok)return;
 const k=e.item[0],next=JSON.parse(JSON.stringify(progress));
 if(e.index<0&&G.shop(k)&&!P.upgrade(next,Number(k[4])))return toast('建造资源不足');
 next.layout={version:1,items};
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
 function offset(p){
  const [a,b]=worldTile(m,p),[x,y]=G.center(m.edit.item);return [x-a,y-b]
 }
 el.oncontextmenu=e=>e.preventDefault();
 m.begin=(e,fromShelf=false)=>{
  if(e.button>0||ptr.size>=2)return;
  clearTimeout(m.long);const p=local(e);ptr.set(e.pointerId,p);el.setPointerCapture(e.pointerId);
  if(ptr.size===2){gesture='zoom';return}
  const id=pickIso(m,p);
  press={p,id,dragged:false,offset:[0,0]};
  gesture='tap';
  if(fromShelf){gesture='move';press.dragged=true;moveItem(p,[0,0]);return}
  if(m.edit){
   const [x,y]=G.project(...G.center(m.edit.item)),size=G.sizes[m.edit.item[0]];
   const dx=(p.x-m.x)/m.z-x,dy=(p.y-m.y)/m.z-y;
   const hit=Math.abs(dx)<(size[0]+size[1])*11+10&&dy<21*size[0]&&dy>-(size[0]===4?155:92);
   if(hit){press.offset=offset(p);gesture='move'}
   return
  }
  if(id>=0)m.long=setTimeout(()=>{
   if(m!==parkMap||ptr.size!==1||press.dragged||!$('modal').hidden)return;
   beginEdit(m,m.items[id][0],id);press.offset=offset(p);press.held=true;gesture='move';vibe(18);pop()
  },390)
 };
 el.onpointerdown=e=>m.begin(e);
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
  if(gesture==='move'){moveItem(p,press.offset);return}
  gesture='pan';m.x+=p.x-old.x;m.y+=p.y-old.y;camera(m)
 };
 const up=e=>{
  clearTimeout(m.long);
  if(!ptr.delete(e.pointerId)||ptr.size||gesture==='zoom'||!press||e.type!=='pointerup')return;
  if(press.held||press.dragged)return;
  if(m.edit){if(gesture!=='move')moveItem(local(e),[0,0]);return}
  const id=press.id,k=m.items[id]?.[0];
  if(m.catalog&&k){beginEdit(m,k,id);return}
  closeDrawers(m);
  if(k==='farm')farmChoices();
  else if(G.shop(k))changeShop(+k[4]);
  else if(k&&k!=='lane')beginEdit(m,k,id)
 };
 for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,up);
 el.addEventListener('wheel',e=>{e.preventDefault();zoomMap(m,m.z*Math.exp(-.0017*e.deltaY),local(e))},{passive:false})
}
