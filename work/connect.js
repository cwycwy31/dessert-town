const cell=(r,c)=>8*r+c,xy=i=>[Math.floor(i/8),((i%8)+8)%8];
function buildBoardDom(){
 for(let i=0;i<64;i++){
  const [r,c]=xy(i),b=document.createElement('button');b.type='button';b.className='slot';b.dataset.r=r;b.dataset.c=c;
  b.addEventListener('click',e=>{if(e.detail===0)pick(i)});
  b.addEventListener('keydown',e=>{
   const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8}[e.key];
   if(!d)return;e.preventDefault();if(deck[i+d]&&C.pair(i,i+d))deck[i+d].focus();
  });
  b.addEventListener('pointerdown',e=>{
   if(!ready()||drag||!e.isPrimary||e.button!==0)return;
   drag={x:e.clientX,y:e.clientY,id:e.pointerId};b.setPointerCapture(e.pointerId);
  });
  b.addEventListener('pointermove',e=>touchSlide(b,i,e));
  b.addEventListener('pointerup',e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const d=drag;drag=null;if(!ready())return;
   const dx=e.clientX-d.x,dy=e.clientY-d.y;
   if(Math.max(Math.abs(dx),Math.abs(dy))<$('board').getBoundingClientRect().width*.03||state.tool){pick(i);return}
   const z=i+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*8);
   if(deck[z]&&C.pair(i,z))exchange(i,z);
  });
  b.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null});
  b.addEventListener('pointercancel',()=>drag=null);
  slots.appendChild(b);deck.push(b);
 }
}
function pieceHTML(x){if(C.solid(x))return x.wall?extraIcon(x.wall):'';return '<img alt="" draggable="false" src="'+CANDY_ART[x.type]+'">'+(x.kind?'<i class="mark">'+(x.kind==='stripe'?(x.orientation==='h'?'↔':'↕'):x.kind==='bomb'?'✹':x.kind==='butterfly'?wings:'✦')+'</i>':'')}
function setPos(el,i){
 const [r,c]=xy(i);el.dataset.r=r;el.dataset.c=c;el.style.transform='translate('+c*100+'%,'+r*100+'%)';
}
function makePiece(x,i){
 const el=document.createElement('div');el.className='piece '+(x.kind||x.wall||(x.void?'absent':''));el.dataset.type=x.type;el.dataset.axis=x.orientation||'';el.innerHTML=pieceHTML(x);
 setPos(el,i);pieces.appendChild(el);return el;
}
function renderBoard(){
 pieces.replaceChildren();state.grid=state.board.map(makePiece);syncLabels();highlight();
}
function syncLabels(){
 state.board.forEach((x,i)=>{
  const [r,c]=xy(i),b=deck[i],k=state.jam[i],tag={stripe:x.orientation==='h'?'横条纹':'竖条纹',bomb:'爆浆蛋糕',butterfly:'甜心蝴蝶',rainbow:'彩虹糖'};
  b.classList.toggle('missing',!!x.void);b.disabled=!!x.void;b.dataset.jam=k;b.setAttribute('aria-label',(r+1)+' 行 '+(c+1)+' 列 '+(tag[x.kind]||'')+(names[x.type]||names[x.wall]||'空位')+(k?'，'+k+' 层果酱':''));
 });
 paintOverlays();
}
function highlight(){
 state.grid.forEach((e,i)=>{const on=i===state.selected;e.classList.toggle('sel',on);deck[i].classList.toggle('chosen',on);deck[i].setAttribute('aria-pressed',on)});
}
function clearHints(){
 $('board').classList.remove('learnSwap');
 clearTimeout(hintHandle);clearTimeout(attention);deck.forEach(b=>b.classList.remove('suggest'));
}
function suggest(a,z){for(const i of [a,z])deck[i].classList.add('suggest')}
function idle(){
 clearTimeout(attention);if(!state?.id||state.id>3)return;
 if(ready()&&state.selected==null&&showSwipeCoach())return;
 attention=setTimeout(()=>{if(ready()&&state.selected==null&&!state.tool&&state.turns<3){const m=C.ranked(state)[0];if(m){suggest(m.a,m.b);hintHandle=setTimeout(clearHints,2600)}}},9700);
}
function resetPick(){clearHints();state.selected=null;state.tool=null;highlight();updateHud()}
function pick(i){
 if(!ready())return;clearHints();
 const s=state,a=s.selected;
 if(C.fixed(s.board[i])&&(!s.tool||s.tool!=='row')){explain(i);return}
 if(s.tool){applyTool(s.tool,i);return}
 if(a===i&&s.board[i].kind){exchange(i,i);return}
 if(a!=null&&C.pair(a,i)){exchange(a,i);return}
 pop();s.selected=a===i?null:i;highlight();
 if(s.selected!==null&&s.board[i].kind)say('再点引爆，或与相邻甜点交换');
 else if(a===i){say('滑动或点选相邻甜点');idle()}
}
function elt(parent,cls,x,y,text=''){
 const e=document.createElement('i');e.className=cls;e.style.left=x+'%';e.style.top=y+'%';e.textContent=text;parent.appendChild(e);return e;
}
const lowMotion={get matches(){return progress.reduce||matchMedia('(prefers-reduced-motion: reduce)').matches}};
function animate(e,frames,ms,delay=0){
 if(lowMotion.matches||!e.animate){e.remove();return}
 const anim=e.animate(frames,{duration:ms,delay,fill:'both',easing:'cubic-bezier(.15,.63,.42,.98)'});anim.onfinish=()=>e.remove();
}
function flash(w,s,d,depth){
 const host=$('fx');sugarBurst(w,s,d,depth);
 for(const {i,axis,w:width} of w.effects.slice(0,12)){
  const [r,c]=xy(i);
  if(axis==='h'||axis==='v'){
   const line=elt(host,'beam '+axis,axis==='v'?12.5*(c+.5):50,axis==='h'?12.5*(r+.5):50);
   line.style.setProperty('--thickness',(width?30:8)+'%');
   animate(line,[{opacity:0,transform:'translate(-50%,-50%) scale(.1)'},{opacity:.93,offset:.28,transform:'translate(-50%,-50%) scale(1)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.14)'}],310);
  }else if(axis!=='fly'){
   const halo=elt(host,'halo '+axis,(c+.5)*12.5,(r+.5)*12.5);
   halo.style.width=(axis==='rainbow'?110:(2*width+1)*13)+'%';
   animate(halo,[{transform:'translate(-50%,-50%) scale(0)'},{transform:'translate(-50%,-50%) scale(1)',opacity:0}],405);
  }
 }
 hitEffects(w,s,d,depth);
}
function celebrate(){
 const host=$('sparks');
 for(let i=0;i<40;i++){
  const chip=elt(host,'confetti',i%2?2:98,68),x=(i%2?1:-1)*(52+(i*113)%316),y=-(210+(i*71)%258);
  chip.style.background=['#ffe364','#ff688f','#75e4b6','#87ccff','#ffecdb'][i%5];
  animate(chip,[{transform:'rotate(0)'},{transform:'translate('+x*.65+'px,'+y+'px) rotate(350deg)',offset:.46},{transform:'translate('+x+'px,190px) rotate(770deg)',opacity:0}],1080+(i%5)*80,i%9*23);
 }
}
async function exchange(a,z){
 const s=state;if(!ready()||(!s.id&&s.deadline<=performance.now())){tick();return}
 if(C.fixed(s.board[a])||C.fixed(s.board[z])){explain(C.fixed(s.board[a])?a:z);return}
 resetPick();s.locked=true;C.swap(s.board,a,z);const step=C.wave(s.board,a,z,null,s);
 const A=s.grid[a],Z=s.grid[z];
 if(a!==z){
  tapSound('slide');setPos(A,z);setPos(Z,a);
  if(!lowMotion.matches)for(const item of [A,Z])item.firstElementChild.animate([{scale:1},{scale:1.12},{scale:1}],{duration:205});
  await wait(lowMotion.matches?10:135);if(state!==s)return;
 }
 if(!step){
  pop(3);C.swap(s.board,a,z);setPos(A,a);setPos(Z,z);say('没有连成三个，不扣步数');
  await wait(165);if(state===s)finishTurn(s);return;
 }
 C.swap(s.grid,a,z);if(s.id&&s.id!==-2)s.moves--;s.turns++;updateHud();await resolve(s,step);
}
async function resolve(s,step){
 let depth=0;
 while(step&&state===s&&depth<32){
  depth++;
  const before=s.board;s.lastBoard=before;
  const d=C.advance(s,step,depth);
  const rainbow=Array.from(step.made.entries()).find(([i,x])=>x.kind==='rainbow');
  if(rainbow&&!lowMotion.matches){prism(s,step,rainbow[0]);await wait(s.id===0?80:245);if(state!==s)return}
  for(const i of step.hits)s.grid[i].classList.add('popping');flash(step,s,d,depth);
  tapSound(step.effects.length?'burst':'hit',depth,step.hits.size);
  react(s,step,d,depth);


  if(d.bonus)say('完成第 '+s.orders+' 单，奖励 '+d.bonus+' 分');
  else if(step.title)say(step.title);
  else if(depth===1)say(goalCue(s));
  else if(depth===2)say('再来一次！');
  else if(depth===4)say('好棒的连消！');
  else if(depth===7)say('太厉害了！');
  updateHud();await wait(lowMotion.matches?18:step.effects.some(e=>e.axis==='fly')?240:step.effects.length?150:116);if(state!==s)return;
  const surviving=s.grid.slice();
  for(const i of step.hits){surviving[i].remove();surviving[i]=null}
  for(const [i,x] of step.made)surviving[i]=makePiece(x,i);
  s.grid=d.from.map((src,i)=>src<0?makePiece(s.board[i],i):surviving[src]);
  const motion=fallMotion(s,d,step);
  syncLabels();
  await wait(motion.duration);motion.settle();if(state!==s)return;
  step=C.wave(s.board,-1,-1,null,s);
  if(!step&&C.shiftBelt(s)){
   const ring=s.belt.map(i=>s.grid[i]);ring.unshift(ring.pop());
   s.belt.forEach((i,k)=>{s.grid[i]=ring[k];setPos(ring[k],i)});
   syncLabels();await wait(lowMotion.matches?12:180);if(state!==s)return;
   step=C.wave(s.board,-1,-1,null,s);
  }
 }
 if(state!==s)return;
 const spread=C.afterTurn(s);
 if(spread>=0){s.grid[spread].remove();s.grid[spread]=makePiece(s.board[spread],spread);s.grid[spread].classList.add('growing');syncLabels();say('巧克力蔓延了，试试在旁边消除')}
 if(step||!C.moves(s.board,true).length){
  // Daily boards share their seed across restarts. Campaign shuffles are fresh.
  state.board=s.id>0?C.ensurePlayable(state.board):C.ensurePlayable(state.board,s.random);
  renderBoard();toast('无可行动作，已重新整理');
 }
 if(s.id===1&&!progress.stars[1]&&s.turns>1&&!C.completed(s))say(goalCue(s));
 if(depth)settleCompanion(s,depth);
 await finishTurn(s);
}
async function finishTurn(s){
 if(state!==s||s.finished)return;
 s.locked=false;
 if(s.id===-2)endlessUpdate(s);
 else if(s.id<0){if(finishEvent(s))return}
 else if(!s.id){tick();if(s.finished)return}
 else if(C.completed(s)){
  s.finished=true;const id=s.id,grade=C.starStatus(s),starCount=grade.earned;refreshGrade(s);
  const showPlan=C.encore(s);if(showPlan)s.score+=showPlan.bonus;
  const newDish=progress.stars[id]?-1:P.recipes.findIndex((v,i)=>P.gate(i)===id);
  const prize=P.win(progress,s,starCount,dateKey());save();
  if(showPlan){await playEncore(s,showPlan);if(s!==state)return}
  const last=id===total,award=starCount===3?'三星满分':('再省 '+((starCount===1?grade.two:grade.three)-s.moves)+' 步可多得一星');
  modal(last?'烘焙大师！':id%10===0?'新街区解锁！':'订单出炉！',fmt(s.score)+' 分\n'+(last?'已完成全部 '+total+' 份订单':id%10===0?'接下来去'+C.CHAPTERS[id/10]:award),last?'每日冲刺':'下一关',()=>last?show('home')||dailyInfo():startLevel(id+1),starCount,'map','<div class="records">'+prize+(showPlan?'<br>余步庆典 +'+fmt(showPlan.bonus)+' 分':'')+'<br>最佳连锁 × '+s.maxChain+'　制作特殊糖 '+s.specials+' 颗</div>');
  panelBuddy('win');$('modalText').textContent=friends[progress.buddy].win+'\n'+$('modalText').textContent;
  victoryLink(newDish);
  const row=document.createElement('div');row.className='wonStars';
  row.setAttribute('aria-label','获得 '+starCount+' 星');
  row.innerHTML=[1,2,3].map(k=>'<i class="'+(k<=starCount?'earned':'')+'">'+svg('star')+'</i>').join('');
  $('modalText').prepend(row);
  if(!lowMotion.matches)row.querySelectorAll('.earned').forEach((e,i)=>e.animate([{scale:.2,rotate:'-24deg',opacity:0},{scale:1.16,rotate:'5deg',offset:.68},{scale:1,rotate:'0deg'}],{duration:310,delay:i*145,fill:'backwards'}));
  celebrate();pop(4);return;
 }else if(s.moves<=0){
  s.finished=true;const left=Object.keys(s.goals).filter(k=>s.goals[k]>(s.counts[k]||0)).map(k=>(s.goals[k]-(s.counts[k]||0))+(['jam','ice','honey','lock','box'].includes(k)?' 层':' 颗')+names[k]).join('、');
  modal('还差一点！',friends[progress.buddy].lose+'\n'+fmt(s.score)+' 分 · 最佳连锁 × '+s.maxChain+'\n还差 '+left+'。\n'+(levelTip(s)||'制作四连，留着条纹糖连环引爆。'),'重新开始',()=>startLevel(s.id),1,'map');panelBuddy('lose');return;
 }
 if(s.pauseAfter){s.pauseAfter=false;pause();return}
 if(s.turns===1&&s.id===1&&!progress.guide.quiet){
  const i=s.board.findIndex(x=>x.kind);
  if(i>=0){suggest(i,i);say('双击亮起的特殊糖，引爆它');hintHandle=setTimeout(()=>{clearHints();if(state===s&&ready()&&s.selected==null&&!s.tool)say(goalCue(s))},5200)}
  else say(goalCue(s))
 }
 idle();
}
function endRush(){
 const s=state;if(!s||s.finished||s.id)return;
 s.finished=true;stopTimer();const old=progress.daily[s.seed]||0;progress.daily[s.seed]=Math.max(old,s.score);progress.highest=Math.max(progress.highest,s.score);save();
 modal(s.score>old?'刷新今日纪录！':'冲刺结束',fmt(s.score)+' 分　完成 '+s.orders+' 单\n最高连锁 × '+s.maxChain+'　今日最佳 '+fmt(progress.daily[s.seed]),'再来一局',()=>startLevel(0),3,'map');
 if(s.score>old){pop(4);celebrate()}
}
function hintMove(s){
 if(s.id&&s.id<=3)return C.ranked(s)[0];
 const list=C.moves(s.board),i=(s.seed+s.turns*13)%list.length;
 const [a,b]=list[i];return {a,b};
}
safeBind('hint',()=>{
 if(!ready())return;resetPick();
 const m=hintMove(state);if(!m)return;
 suggest(m.a,m.b);say(m.a===m.b?'点两次亮起的特殊糖':'交换这两颗发光的甜点');
 hintHandle=setTimeout(()=>{clearHints();if(ready())say('两颗特殊糖相邻时，试试交换')},3200);
});
function pay(s,k){
 if(progress.tools[k]){progress.tools[k]--;save()}else s.heat-=C.COST[k];
 s.used.add(k)
}
const cues={row:'点选一行，用擀面杖清掉它',paint:'点一颗普通糖，变成目标颜色',jar:'点一种颜色，清除全部同色糖'};
// A long press is a read-only preview. Discard the follow-up click on release.
const toolDock=document.querySelector('#game .tool-dock');
let toolHold=null,peekTimer,peekFade,ignoreToolClick=false;
function clearToolPreview(){
 clearTimeout(peekTimer);clearTimeout(peekFade);
 toolHold=null;$('toolTip').hidden=true
}
function toolInfo(b){
 const id=b.dataset.tool;
 if(!id)return '提示 · 标出可以交换的两颗甜点';
 const text={row:'清掉选中行的甜点',jar:'清掉全盘同色甜点',
  plus:state.id===-2?'换一份加分订单':state.id?'立即增加 3 步':'立即增加 5 秒',
  paint:paintTarget()?'把普通甜点变成目标颜色':'把普通甜点变成横条纹糖'};
 return b.title+' · '+text[id]
}
toolDock.addEventListener('contextmenu',e=>e.preventDefault());
toolDock.addEventListener('pointerdown',e=>{
 const b=e.target.closest('button');
 if(!e.isPrimary||e.button!==0||!b||b.disabled||!ready())return;
 clearToolPreview();ignoreToolClick=false;
 toolHold={id:e.pointerId,x:e.clientX,y:e.clientY};
 b.setPointerCapture(e.pointerId);
 peekTimer=setTimeout(()=>{
  if(!ready())return;
  ignoreToolClick=true;$('toolTip').textContent=toolInfo(b);$('toolTip').hidden=false
 },380)
});
toolDock.addEventListener('pointermove',e=>{
 if(toolHold?.id===e.pointerId&&Math.hypot(e.clientX-toolHold.x,e.clientY-toolHold.y)>12){
  ignoreToolClick=true;clearToolPreview()
 }
});
toolDock.addEventListener('lostpointercapture',e=>{
 if(e.pointerId!==toolHold?.id)return;
 clearTimeout(peekTimer);toolHold=null;
 if(!$('toolTip').hidden)peekFade=setTimeout(clearToolPreview,1250)
});
toolDock.addEventListener('click',e=>{
 if(ignoreToolClick&&e.detail){e.stopImmediatePropagation();e.preventDefault()}
},true);
for(const b of tools)b.onclick=()=>{
 const id=b.dataset.tool,s=state;if(!ready()||s.used.has(id))return;
 const was=s.tool;resetPick();
 if(!progress.tools[id]&&s.heat<C.COST[id]){say(b.title+'还差 '+(C.COST[id]-s.heat)+' 点热力');return}
 if(id==='plus'){
  if(s.id===-2){const t=Object.keys(s.goals)[0];s.goals={[C.TYPES[(C.TYPES.indexOf(t)+1)%6]]:6};s.counts={};say('换了一份加分订单')}else if(s.id){s.moves+=3;say('额外获得 3 步')}else{s.deadline+=5000;tick();say('增加 5 秒')}
  pay(s,id);pop(1);
 }else{s.tool=id===was?null:id;say(s.tool?(id==='paint'&&!paintTarget()?'点一颗普通糖，做成横条纹':cues[id]):'已取消道具')}
 updateHud();
};
function paintTarget(){
 return Object.keys(state.goals).find(t=>C.TYPES.includes(t)&&(state.counts[t]||0)<state.goals[t]);
}
function applyTool(id,i){
 const s=state,t=paintTarget();
 if(id==='paint'&&(s.board[i].type===t||s.board[i].kind)){say('请选另一种普通甜点');return}
 if(!s.id&&s.deadline<=performance.now()){tick();return}
 pay(s,id);resetPick();s.locked=true;
 if(id==='paint'){
  if(t){s.board[i]={type:t};say('变成了'+names[t])}
  else{
   s.board[i]={type:s.board[i].type,kind:'stripe',orientation:'h'};s.specials++;s.counts.bake=(s.counts.bake||0)+1;
   say('做好一颗横条纹糖');updateHud();
  }
  s.grid[i].remove();s.grid[i]=makePiece(s.board[i],i);syncLabels();pop(1);
 }
 resolve(s,C.wave(s.board,-1,-1,{tool:id,i},s));
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ready()){if(state.tool||state.selected!=null){resetPick();say('已取消选择')}else pause()}});
initSettings();buildBoardDom();show('home');audioButton();
