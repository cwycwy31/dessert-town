'use strict';
const C=window.DessertCore, $=id=>document.getElementById(id);
const names={berry:'草莓',lemon:'柠檬',mint:'薄荷糖',blueberry:'马卡龙',cookie:'饼干',candy:'紫莓糖',jam:'果酱',bake:'特殊糖',fruit:'樱桃',ice:'冰块',lock:'锁链',honey:'蜂蜜',box:'饼干箱',choco:'巧克力'};
const total=C.LEVELS.length,progressKey='dessert-town-orchard',wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const P=window.Pantry;
let progress;
try{
 const src=[progressKey,'dessert-town-v3-island','dessert-town-progress'].find(k=>localStorage.getItem(k)||localStorage.getItem(k+'-backup'));
 progress=src?P.read(localStorage,src,total):P.migrate()
}catch{progress=P.migrate()}
function save(){try{P.write(localStorage,progressKey,progress)}catch{toast('浏览器未能保存，请勿关闭本页')}}
let state=null,view='',drag=null,chapter=0,audio=null,toastHandle,hintHandle,countdownHandle,attention;
const slots=$('slots'),pieces=$('piecesLayer'),deck=[],tools=[...document.querySelectorAll('[data-tool]')];
const svg=k=>'<svg aria-hidden="true"><use href="#'+k+'"/></svg>';
const image=t=>'<img alt="'+names[t]+'" draggable="false" src="'+CANDY_ART[t]+'">';
const icon=t=>extraIcon(t)||(t==='jam'?'<i class="jamicon"></i>':t==='bake'?'<i class="bakeicon">✦</i>':image(t));
const scoreStars=()=>C.LEVELS.reduce((s,l)=>s+(progress.stars[l.id]||0),0);
const fmt=n=>Number(n).toLocaleString('zh-CN');
const dateKey=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
function fit(){
 const w=innerWidth,h=innerHeight,k=Math.min(w/390,h/694);
 document.documentElement.style.setProperty('--scale',k);
 document.documentElement.style.setProperty('--height',Math.min(900,Math.max(694,h/k))+'px');
}
window.addEventListener('resize',fit);window.visualViewport?.addEventListener('resize',fit);fit();
function safeBind(id,fn){$(id).addEventListener('click',fn)}
function toast(t){clearTimeout(toastHandle);$('toast').hidden=false;$('toast').textContent=t;toastHandle=setTimeout(()=>$('toast').hidden=true,1450)}
window.addEventListener('error',()=>toast('发生异常，请重新打开游戏'));
function pop(type=0,depth=1){
 if(!progress.sound)return;
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
  const [f,dur,end,volume]=[[420,.07,225,.044],[320+Math.min(5,depth)*82,.131,880+depth*60,.061],[180,.21,55,.093],[115,.115,73,.04],[540,.25,1540,.067]][type];
  osc.type='sine';osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+dur);
  gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,t+dur);
  osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+dur);
 }catch{}
}
function audioButton(){
 for(const b of document.querySelectorAll('.audio')){
  b.innerHTML='<svg class="gear" aria-hidden="true" viewBox="0 0 24 24"><path d="M10 2h4l.6 2.5 2.2.9 2.1-1.3 2.9 3-1.4 2.1.9 2.3 1 .2v2l-1.6.5-.9 2.2 1.2 2-2.9 2.6-2.2-1.4-2 .8-.4 1.6h-3.6l-.5-1.8-2.2-.9-2 1.2-2.7-2.7 1.3-2.2-.9-2.1-1.5-.5V10l2-.5.9-2.1-1-1.8L6 3.3l1.7 1.2 1.9-.7z"/><circle cx="12" cy="12" r="3.2"/></svg>';b.setAttribute('aria-label','游戏设置');b.onclick=settings;
 }
}
function renderMap(){drawIsland()}
function show(id){
 stopService();
 $('shopMenu').hidden=true;
 if(id!=='town'||tab!==0)leaveDistrict();
 resetImpact();clearInterval(countdownHandle);clearHints();dust.length=0;
 if(dustFrame){cancelAnimationFrame(dustFrame);dustFrame=0;ctx.clearRect(0,0,408,408)}
 $('sparks').replaceChildren();$('fx').replaceChildren();
 view=id;syncMusic();drag=null;$('modal').hidden=true;$('toast').hidden=true;
 document.querySelectorAll('.screen').forEach(el=>el.classList.toggle('on',el.id===id));
 if(id!=='game')state=null;
 $('skipEncore').hidden=true;$('skipEncore').onclick=null;
 if(id==='home')drawHome();
 if(id==='map')renderMap();

 if(id==='town')drawTown();
}
function modal(title,body,label,action,art=1,extras='',details=''){
 clearTimeout(toastHandle);$('toast').hidden=true;
 if(state&&!state.finished){stopTimer();clearHints();drag=null}
 $('shopMenu').hidden=true;
 $('modalIcon').innerHTML='';$('modalIcon').style.setProperty('--icon','var(--cake'+art+')');$('modalTitle').textContent=title;$('modalText').textContent=body;
 $('details').innerHTML=details;delete $('modalNext').dataset.do;$('modalNext').textContent=label;
 $('modalNext').onclick=()=>{$('modal').hidden=true;action?.();if(ready()){startTimer();idle()}};
 $('extra').hidden=!extras;$('restart').hidden=extras==='map';$('modalMap').textContent=returnLabel();
 $('modal').hidden=false;$('modalNext').focus({preventScroll:true});audioButton();
}
const howto='<div class="manual"><p><i class="ex stripe">↔</i><span><b>四个连成一线</b> · 清一行或一列</span></p><p><i class="ex bomb">✹</i><span><b>T 形或 L 形</b> · 引爆周围 5×5</span></p><p><i class="ex rainbow"></i><span><b>五个连成一线</b> · 消除交换的颜色</span></p><p><i class="jamicon"></i><span><b>果酱</b> · 在粉色格消除，深色要两次</span></p><p>'+svg('flame')+'<span><b>热力</b> · 每消一颗加一点，攒够换道具</span></p></div>';
function help(){if(view==='game'&&!ready())return;modal('甜点图鉴','滑动一格或点相邻两颗。双击特殊糖引爆。','知道了',null,2,'',howto+'<div class="guideRow">'+wings+'同色 2×2 生成蝴蝶，飞向目标</div><button class="chip" id="mixed">查看十种组合技</button>');$('mixed').onclick=combos}
function dailyInfo(){
 const best=progress.daily[dateKey()]||0;
 modal('每日冲刺','60 秒内尽量多得分。完成小订单有额外奖励，连续消除最高享 5 倍分。\n每天一张新棋盘，当天可反复挑战。','开始挑战',()=>startLevel(0),3,'','<div class="records">今日最高 <b>'+fmt(best)+'</b>　历史最高 <b>'+fmt(progress.highest)+'</b></div><button id="closeRush">稍后再玩</button>');
 $('closeRush').onclick=()=>$('modal').hidden=true;
}
function pause(){
 if(!ready())return;
 modal('休息一下',state.id===-2?'无限烘焙 · 已完成 '+state.orders+' 单':state.id?(state.id>0?'第 '+state.id+' 关 · ':'')+state.level.name+'　剩 '+state.moves+' 步':'今日冲刺 · 已完成 '+state.orders+' 单','继续游戏',null,2,'all','<div class="records">最高连锁 × '+state.maxChain+'　 制作 '+state.specials+' 颗特殊糖</div><button class="audio chip" aria-label="游戏设置"></button>');
 if(state.id===-2){$('details').insertAdjacentHTML('beforeend','<button class="chip" id="bank">结算本局</button>');$('bank').onclick=closeEndless}
}
safeBind('homePath',openMap);
function openMap(){chapter=Math.floor((progress.unlocked-1)/10);show('map')}
safeBind('how',help);safeBind('guide',help);safeBind('recipe',help);
safeBind('prev',()=>{chapter--;renderMap()});safeBind('next',()=>{chapter++;renderMap()});
function demoMove(){
 if(view!=='town')return;
 startLevel(1);
 const s=state;s.locked=true;say('草莓向下一格，看看会发生什么');
 setTimeout(()=>{if(state===s){s.locked=false;exchange(20,28)}},520);
}
safeBind('demo',demoMove);
let demoY=null;
$('demo').onpointerdown=e=>{demoY=e.clientY;$('demo').setPointerCapture(e.pointerId)};
$('demo').onpointerup=e=>{if(demoY!==null&&Math.abs(demoY-e.clientY)>12)demoMove();demoY=null};
safeBind('start',()=>{if(view==='home')visit()});
document.querySelectorAll('.rush').forEach(b=>b.onclick=dailyInfo);
function returnLabel(){return state?.from==='map'?'返回关卡':state?.from==='town'?'回到小镇':state?.from==='event'?'返回挑战':'回到首页'}
function returnFromLevel(){
 const from=state?.from;
 if(from==='event')return visit(3);
 if(from==='town')return visit(0,!!state?.fromDesk);
 if(from==='map')show('map');else visit()
}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>b.dataset.go==='map'?returnFromLevel():visit());
safeBind('modalMap',returnFromLevel);
safeBind('restart',()=>startLevel(state.id));safeBind('pause',pause);
safeBind('oven',()=>{
 if(!ready())return;
 modal('烤箱热力','每消一颗加 1 点热力，上限 50。长按道具看用途。角标显示所需热力，× 代表库存。每种每局限用一次，优先用库存。','继续游戏',null,1,'','<div class="manual costs">'+tools.map(b=>'<p><i style="background-image:var(--tool'+tools.indexOf(b)+')"></i><span>'+b.textContent.trim()+'　'+C.COST[b.dataset.tool]+' 点</span></p>').join('')+'</div>');
});
function ready(){return view==='game'&&state&&!state.locked&&!state.finished&&$('modal').hidden}
function stopTimer(){
 clearInterval(countdownHandle);
 if(state?.ticking){state.remaining=Math.max(0,state.deadline-performance.now());state.ticking=false}
}
function tick(){
 const s=state;if(!s?.ticking)return;
 s.remaining=Math.max(0,s.deadline-performance.now());$('moves').textContent=Math.ceil(s.remaining/1000)+'s';
 $('moves').classList.toggle('urgent',s.remaining<=10000);
 if(s.remaining<=0&&!s.locked)endRush();
}
function startTimer(){
 const s=state;if(!s||s.id||s.ticking||s.finished||document.hidden||!$('modal').hidden)return;
 s.ticking=true;s.deadline=performance.now()+s.remaining;countdownHandle=setInterval(tick,100);tick();
}
document.addEventListener('visibilitychange',()=>{
 if(!state||state.id||state.finished)return;
 if(document.hidden){stopTimer();state.hiddenPause=true}
 else if(state.hiddenPause){state.hiddenPause=false;if(ready())pause();else if(state.locked)state.pauseAfter=true}
});
function startLevel(id){
 clearToolPreview();
 const from=view==='game'&&state?state.from:view==='map'?'map':view==='town'?(tab===3?'event':'town'):'home';
 const fromDesk=view==='game'?state.fromDesk:view==='town'&&deskOpen;
 const viaMap=from==='map';
 show('game');pop();$('helper').innerHTML=buddyArt(progress.buddy,85);
 const seed=id&&id!==-3?(Date.now()+id)>>>0:dateKey();
 state={...C.init(id,seed),viaMap,from,fromDesk,selected:null,locked:false,finished:false,tool:null,remaining:60000,deadline:0,ticking:false};
 if(id>0)chapter=Math.floor((id-1)/10);
 $('game').dataset.chapter=id>0?chapter:0;
 $('game').style.setProperty('--roadPos',Math.max(0,(chapter-1)*25)+'%');
 $('game').querySelector('[data-go]').setAttribute('aria-label',returnLabel());
 $('unit').textContent=id===-2?'已完成':id?'剩余步数':'倒计时';$('more').textContent=id===-2?'换订单':id?'加三步':'加五秒';
 $('paintText').textContent=paintTarget()?'变目标':'造条纹';
 $('levelTitle').innerHTML=(id===-3?'<small>今日限定</small>':id>0?'<small>第 '+id+' 关</small>':'')+state.level.name;
 $('moves').classList.remove('urgent');$('moves').classList.toggle('endless',id===-2);
 $('score').dataset.end='';scoreRoll(0);renderBoard();$('streak').hidden=true;updateHud();startTimer();
 say(id===1?'交换亮起的两颗，做出四连':!id?'凑齐订单加分，连锁有倍数':state.goals.jam?'在粉色格消除，清掉果酱':state.goals.bake?'制作特殊糖，完成两项目标':goalCue(state));
 if(id===1){suggest(20,28);hintHandle=setTimeout(clearHints,6500)}
 if(id===2)say('同色 2 × 2，做只甜心蝴蝶');if(id!==1&&levelTip(state))say(levelTip(state));if(state.board.some(x=>x.ice>1))say('双层冰要敲两次，先在旁边消除');if(state.belt.length)say('传送带每步按箭头移动一格');if(id===-2)say('不限步数，每三单奖励 2 金币');idle();
}
function say(msg){if($('combo').textContent!==msg)$('combo').textContent=msg}
function updateHud(){
 const s=state;
 refreshGrade(s);
 $('paintText').textContent=paintTarget()?'变目标':'造条纹';
 $('moves').textContent=s.id===-2?s.orders+' 单':s.id?s.moves:Math.ceil(s.remaining/1000)+'s';
 if(s.id&&s.id!==-2)$('moves').classList.toggle('urgent',s.moves<=3);
 $('score').style.fontSize=s.score>=10000000?'11px':s.score>=1000000?'12px':s.score>=100000?'14px':'';scoreRoll(s.score);$('heat').textContent=s.heat+' / 50';$('oven').setAttribute('aria-label','热力 '+s.heat+' / 50，点按查看说明');$('heatBar').style.width=s.heat*2+'%';
 const targets=$('targets');
 if(targets.dataset.keys!==s.id+JSON.stringify(s.goals)){
  targets.dataset.keys=s.id+JSON.stringify(s.goals);
  targets.innerHTML=Object.keys(s.goals).map(t=>'<div class="target" data-item="'+t+'">'+icon(t)+'<span><small>'+(!s.id||s.id===-2?'加分订单':names[t])+'</small><b></b></span></div>').join('');
 }
 for(const el of targets.children){
  const t=el.dataset.item,n=s.goals[t],k=Math.min(n,s.counts[t]||0);
  el.classList.toggle('done',k===n);const label=el.querySelector('b');
  if(label.dataset.value!==String(k)){
   label.dataset.value=k;
   if(k===n)label.textContent='✓ 完成';
   else label.innerHTML=k+'<em>/'+n+'</em>';
  }
 }
 for(const b of tools){
  const t=b.dataset.tool,used=s.used.has(t),qty=progress.tools[t]||0,cost=qty?0:C.COST[t];
  b.classList.toggle('stocked',!!qty&&!used);
  b.disabled=used;b.classList.toggle('cold',!used&&s.heat<cost);b.classList.toggle('hot',!used&&s.heat>=cost);
  b.firstElementChild.dataset.count=used?'✓':qty?'×'+qty:cost;
  b.title=b.textContent.trim();
  b.setAttribute('aria-label',b.title+'，'+(used?'已用':qty?'库存 '+qty:'需要 '+cost+' 热力'));
  b.classList.toggle('armed',s.tool===t);b.setAttribute('aria-pressed',s.tool===t);
 }
}

