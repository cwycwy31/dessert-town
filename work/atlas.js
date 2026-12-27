const points=[[424,1903],[355,1752],[461,1580],[324,1396],[293,1262],[477,1124],[325,990],[146,851],[355,714],[416,564],[186,438],[397,313]];
// Centers measured on the five painted roads in roads.webp, in a single-panel coordinate space.
const bends=[[100,848],[178,770],[234,698],[172,621],[84,549],[153,473],[232,404],[156,336],[95,275],[180,211]];
const icons={fruit:'🍒',box:'🍪',ice:'❄',lock:'⛓',honey:'⬢',choco:'🍫'};
const tileHelp={belt:'箭头上的甜点每走一步移动一格',frost:'双层冰要敲两次，先从旁边消除',ice:'冰块不能移动，在旁边消除或直接击中',lock:'锁住的糖不能交换，让它参与消除',jam:'在果酱格消除，深色格需要两次',box:'在饼干箱旁消除，或用特效击碎',honey:'在蜂蜜格上或旁边消除',choco:'在旁边消除，否则巧克力会蔓延',fruit:'消除樱桃下方的糖，送到底部',portal:'同色门相通，甜点从对应出口落下',bake:'四连、五连、方形、转角可合成特殊糖'};
function extraIcon(t){return icons[t]?'<i class="tileIcon '+t+'">'+icons[t]+'</i>':''}
function levelTip(s){return tileHelp[Object.keys(s.goals).find(k=>tileHelp[k])]||''}
function explain(i){const x=state.board[i];say(tileHelp[x.wall||(x.ice?'ice':x.lock?'lock':'')]||'这里没有可以交换的糖果')}
function paintOverlays(){
 const root=$('overlays');root.replaceChildren();
 const layer=(i,cls,html='')=>{const e=elt(root,'tile '+cls,(i%8)*12.5,(i>>3)*12.5);e.innerHTML=html;return e};
 state.board.forEach((x,i)=>{
  if(x.void)return;
  if(x.wall)layer(i,'wallTag',x.hp>1?'×'+x.hp:'');
  if(state.honey[i])layer(i,'glaze','<small>'+('⬢'.repeat(state.honey[i]))+'</small>');
  if(x.ice)layer(i,'iceLayer'+(x.ice===2?' frosted':''),x.ice===2?'❄²':'❄');if(x.lock)layer(i,'tied','<b>▣</b>');
 });
 for(const [n,i] of state.belt.entries()){
  const d=state.belt[(n+1)%state.belt.length]-i;
  layer(i,'beltTrack',({1:'▸','-1':'◂',8:'▾','-8':'▴'})[d]);
 }
 if(state.portal)for(const i of [26,29,34,37])layer(i,'portal '+(i===26||i===37?'blue':'violet')+(i>31?' exit':''),'▼');
 for(const i of state.cargo)layer(i,'fruitLayer','<span>🍒</span>');
}
function drawIsland(){
 chapter=Math.min(C.CHAPTERS.length-1,Math.max(0,chapter));
 const start=10*chapter,page=C.LEVELS.slice(start,start+10);
 const path=chapter?bends:points.filter((p,j)=>j!==3&&j!==9);
 const [width,height]=chapter?[324,971]:[724,2172];
 const top=progress.unlocked;
 const map=$('mapScroll'),box=$('levels');
 $('chapter').textContent=C.CHAPTERS[chapter];
 $('mapStars').textContent='第 '+(chapter+1)+' 区　★ '+page.reduce((n,l)=>n+(progress.stars[l.id]||0),0)+' / 30';
 $('island').dataset.region=chapter;box.replaceChildren();
 $('island').style.setProperty('--roadPos',((chapter-1)*25)+'%');
 page.forEach((l,j)=>{
  const [x,y]=path[j],b=document.createElement('button'),num=progress.stars[l.id]||0;
  const locked=l.id>top,current=l.id===top&&num===0;
  b.className='stage level'+(locked?' locked':num?' baked':' nextStage');b.dataset.id=l.id;
  b.style.left=100*x/width+'%';b.style.top=y/height*100+'%';
  b.setAttribute('aria-label','第 '+l.id+' 关 '+l.name+(locked?' 尚未解锁':' '+num+' 星'));
  b.innerHTML='<i class="levelFace">'+l.id+'</i>'+(locked?'<i class="padlock">'+svg('lock')+'</i>':'<span class="medals">'+[1,2,3].map(n=>'<i class="'+(num>=n?'got':'')+'">'+svg('star')+'</i>').join('')+'</span>')+(current?'<i class="you"><b></b></i><span class="stageName">'+l.name+'</span>':'');
  b.onclick=()=>locked?toast('完成第 '+(l.id-1)+' 关即可解锁'):previewLevel(l.id);
  box.appendChild(b);
 });
 for(let i=0;i<18;i++){
  const e=elt(box,'firefly',3+(i*37)%93,6+(i*53)%90);
  e.style.animationDelay=-(i*.347)+'s';e.style.animationDuration=(3+i%4)+'s';
 }
 $('prev').disabled=chapter===0;$('next').disabled=chapter===C.CHAPTERS.length-1;
 const focus=Math.min(9,Math.max(0,top-start-1));
 map.scrollTop=path[focus][1]*$('island').offsetHeight/height-map.clientHeight*.56;
}
function previewLevel(id){
 const l=C.LEVELS[id-1],goals=Object.entries(l.goals);
 const detail='<div class="orderTiles">'+goals.map(([k,n])=>'<div>'+icon(k)+'<b>'+names[k]+' × '+n+'</b></div>').join('')+'</div>';
 const tips=[...new Set([...Object.keys(l.goals),...Object.keys(l.extra||{})].map(k=>tileHelp[k]).filter(Boolean))];
 modal('第 '+id+' 关 · '+l.name,l.moves+' 步内完成订单'+(progress.best[id]?'　最佳 '+fmt(progress.best[id])+' 分':''),'开始烘焙',()=>startLevel(id),1+(id-1)%3,'',detail+'<div class="levelTips">'+(tips.join('<br>')||'交换相邻甜点，横竖三连消除')+'</div><button id="closeStage" class="chip">继续看地图</button>');
 $('closeStage').onclick=()=>$('modal').hidden=true;
}
safeBind('locate',openMap);

const mapScroll=$('mapScroll');
let mapDrag=null;
mapScroll.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)mapDrag={id:e.pointerId,y:e.clientY,scroll:mapScroll.scrollTop}});
mapScroll.addEventListener('pointermove',e=>{
 if(!mapDrag||mapDrag.id!==e.pointerId)return;
 const dy=e.clientY-mapDrag.y;
 if(Math.abs(dy)>5){mapScroll.setPointerCapture(e.pointerId);mapScroll.scrollTop=mapDrag.scroll-dy/(document.querySelector('.app').getBoundingClientRect().width/390)}
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(event,()=>mapDrag=null);

