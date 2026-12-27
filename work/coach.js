const Q=P.quests;
const chapterNames=['阿莓的第一单','小柠的下午茶','阿星的灯会','阿蜜的航行','小虹的庆典'];
const giftName=j=>j===4?'四种道具各 1 个':Object.entries(Q.gifts[j]).map(([k,n])=>shopTool[k]+' ×'+n).join('、');
const giftArt=j=>'<span class="giftArt" style="background-image:var(--tool'+[0,1,2,3,1][j]+')"></span>';
function questText(q){
 const {j,i,cost,stars,level,action}=q,p=progress;
 const shopName=shops[j],cake=dishes[i],who=stories[i].name;
 const price=M.status(p,j,i).price;
 const missing=P.recipes[i].filter(k=>!p.stock[k]).map(k=>supplies[k]).join('、');
 const replay=!!p.stars[level],play=replay?'重玩第 '+level+' 关提星':'通过第 '+level+' 关';
 switch(action){
  case 'star':return [j?'开设'+shopName:'修好草莓小屋',j?'还差 '+(cost-stars)+' 星，开店可卖'+cake:play+'赚星星，开店卖纸杯糕',replay?'去提星':'去闯关'];
  case 'previous':return ['先开设'+shops[j-1],'相邻摊位开张后才能继续。','去看看'];
  case 'open':return ['开设'+shopName,cost+' 星开店，开始卖'+cake,'去开店'];
  case 'select':return ['换回'+cake,who+'在等这份甜点。其他库存会保留。','换招牌'];
  case 'bake':return ['做一份'+cake,who+'在等，点下方「烘焙 1 份」','去烘焙'];
  case 'sell':return ['把'+cake+'交给'+who,'已装盒，交单收入 '+price+' 金','去交单'];
  case 'close':return ['第一单已送达','收银打烊后领「'+giftName(j)+'」','去结算'];
  case 'gift':return [shopName+'开张礼',giftName(j)+' · 三消时免费用','领取'];
  case 'full':return ['今天已满客','先打烊，明天再招待'+who+'。','去打烊'];
  case 'stock':return ['补齐烘焙食材','缺'+missing+'。通关补齐全部食材。','去闯关'];
  case 'trialBake':return ['试卖一份纸杯糕','用赠送的食材烘焙，试营业一天。','去烘焙'];
  case 'trialSell':return ['招待餐车的客人','点交单收款，再用星星开永久店铺。','去交单'];
  case 'trialClose':return ['结束试营业','先结算餐车收入，再闯关开永久店铺。','去结算']
 }
}
function currentTarget(q){
 const a=q.action;
 if(['stock','star'].includes(a))return $('routeGo');
 if(['close','trialClose','full','gift'].includes(a))return $('routeGo');
 const j=a==='previous'?q.j-1:q.j;
 if(!deskOpen||shop!==j)return document.querySelector('#frontages [data-do="house-'+j+'"]');
 if(a==='select')return $('routeGo');
 const code={open:'upgrade',bake:'bake',trialBake:'bake',sell:'serve',trialSell:'serve'}[a];
 return document.querySelector('#counterDesk [data-do="'+code+'"]')
}
function renderQuest(){
 const q=Q.current(progress),bar=$('trailBar'),old=bar.dataset.step;
 document.querySelectorAll('#town .nextAction').forEach(e=>e.classList.remove('nextAction'));
 bar.hidden=q.done||progress.guide.quiet;
 $('townContent').classList.toggle('onTrail',!bar.hidden);
 if(bar.hidden){bar.replaceChildren();delete bar.dataset.step;return}
 const {j,i,n,action:a}=q,[title,line,label]=questText(q),isTill=['close','full','trialClose'].includes(a);
 const target=currentTarget(q),here=!!target&&$('counterDesk').contains(target);
 const key=j+'-'+a;
 const tag=a==='gift'?'委托完成':chapterNames[j]+' · '+n+'/5';
 bar.dataset.step=key;
 bar.innerHTML='<button class="logPage" data-do="journal" aria-label="查看开店手记和后续奖励">'+
  (a==='gift'?giftArt(j):dessertArt(q.i,41))+'<span><small>'+tag+'  ›</small><b>'+title+'</b><em>'+line+'</em></span></button>'+
  '<button id="routeGo" data-do="'+(isTill?'finish':here?'journal':'route')+'" class="'+(here?'subtle':'')+'">'+(here?'步骤':label)+'</button>';
 const next=currentTarget(q);
 if(here){
  $('routeGo').hidden=true;
  if(a==='bake')bar.querySelector('em').textContent=stories[i].name+'在等，食材已经备齐';
 }
 next?.classList.add('nextAction');
 if(old&&old!==key&&!lowMotion.matches)bar.animate([{translate:'0 -6px',opacity:.6},{translate:'0 0',opacity:1}],{duration:240});
}
function followQuest(){
 const q=Q.current(progress);
 if(q.done)return visit(4);
 const {j,i,action:a}=q;
 if(a==='gift')return claimOpening(j);
 if(a==='star'||a==='stock')return startLevel(q.level);
 if(['close','trialClose','full'].includes(a)){
  if(tab!==0)visit();
  return tradingReport()
 }
 if(a==='previous')return changeShop(j-1);
 changeShop(j,a==='select'?i:undefined);
}
function claimOpening(j){
 if(!Q.claim(progress,j))return;
 save();counterCue('coins');celebrate();
 const next=Q.current(progress);
 if(!next.done)shop=next.j;
 visit();
 const after=next.done?'五家店都完成了第一单！去挑战云端秘宴吧。':'下一位客人是'+stories[next.i].name+'。\n'+stories[next.i].ask;
 modal(shops[j]+'开张啦','已放入背包 · '+giftName(j)+'\n'+after,next.done?'查看挑战':'查看下一单',()=>next.done?visit(3):showJournal(),1,'','<button class="chip" data-guide="stay">留在小镇</button>');
 $('modalIcon').style.setProperty('--icon','none');$('modalIcon').innerHTML=miniature(j,90)
}
function stepsFor(q){
 const {j,i,cost,stars}=q,p=progress;
 return [
  '闯关攒星 · '+(p.built[j]?cost:Math.min(stars,cost))+' / '+cost,
  '开设'+shops[j]+'，每天独立接客',
  '烘焙'+dishes[i],
  '完成'+stories[i].name+'的订单',
  '打烊领道具 · '+giftName(j)
 ]
}
function showJournal(){
 const q=Q.current(progress);if(q.done)return visit(4);
 const {j,i,n}=q,complete=q.action==='gift',muted=progress.guide.quiet;
 const atCounter=tab===0&&deskOpen&&shop===j&&$('counterDesk').contains(currentTarget(q));
 const rows=stepsFor(q).map((s,k)=>'<li class="'+(complete||k<n-1?'checked':k===n-1?'now':'')+'"><i>'+(complete||k<n-1?'✓':k+1)+'</i>'+s+'</li>').join('');
 modal(chapterNames[j],stories[i].ask,atCounter?'返回店铺':questText(q)[2],()=>{
  if(atCounter){
   currentTarget(q).focus({preventScroll:true});return
  }
  followQuest()
 },1,'','<ol class="steps">'+rows+'</ol><div class="logLinks"><button data-guide="all">全部委托</button><button data-guide="toggle">'+(muted?'恢复引导':'收起引导')+'</button><button data-guide="stay">返回</button></div>');
 panelPic(i)
}


function journalTasks(){
 const q=Q.current(progress);
 const list=shops.map((name,j)=>{
  const done=progress.claimed[Q.key(j)],active=q.j===j;
  const detail=active?questText(q)[0]:dishes[j*2]+' · '+(progress.built[j]?'已开店':P.costs[j][0]+' 星开店');
  const chip=done?'<span class="paid">已领取</span>':active?button(q.action==='gift'?'route':'journal',q.action==='gift'?'领奖':'查看','questLink'):'<span class="later">待接单</span>';
  return '<div class="logRow '+(active?'ongoing':'')+'">'+miniature(j,47)+'<div><b>'+chapterNames[j]+'</b><small>'+name+' · '+giftName(j)+'</small><small>'+detail+'</small></div>'+chip+'</div>'
 }).join('');
 return '<h2>开店手记 · '+q.j+' / 5</h2><p>'+(q.done?'五位邻居的委托都完成啦！':'按顺序完成委托，领取三消道具。')+'</p>'+list+
 (q.done?button('tab-3','去挑战云端秘宴','questLink'):button('toggleGuide',progress.guide.quiet?'恢复小镇引导':'收起小镇引导','link'))+'<h2 class="subtitle">每日任务</h2>'
}
function toggleGuide(){
 progress.guide.quiet=!progress.guide.quiet;
 save();drawTown(true);if(!tab)recenter(deskOpen);
 toast(progress.guide.quiet?'已收起，可从「管理 → 任务」恢复':'已恢复小镇引导')
}
$('details').addEventListener('click',e=>{
 const id=e.target.closest('[data-guide]')?.dataset.guide;
 if(!id||$('modal').hidden)return;
 $('modal').hidden=true;
 if(id==='all')visit(4);
 if(id==='settle')tradingReport();
 if(id==='toggle')toggleGuide()
});
function showSwipeCoach(){
 const s=state;
 if(!s||s.id!==1||s.turns||s.tool||progress.stars[1]||progress.guide.quiet||s.board[20].type!=='berry'||![26,27,29].every(i=>s.board[i].type==='berry'))return;
 clearTimeout(attention);clearTimeout(hintHandle);
 suggest(20,28);$('board').classList.add('learnSwap');
 say('把亮起的草莓向下滑，连成四颗');return true
}
function guideVictory(){
 const q=Q.current(progress);
 if(q.done||progress.guide.quiet||q.action!=='open')return false;
 if(!state.viaMap)$('extra').hidden=true;
 const primary=$('modalNext'),regular=primary.onclick,details=$('details');
 const extra=button('continue','继续闯关','chip');
 details.insertAdjacentHTML('beforeend',extra);
 details.lastElementChild.onclick=regular;
 primary.textContent='去开'+shops[q.j];
 primary.dataset.do='town';
 primary.onclick=()=>{$('modal').hidden=true;changeShop(q.j)};
 $('modalText').textContent='用 '+q.cost+' 星开设'+shops[q.j]+'，接第一单。\n'+$('modalText').textContent.split('\n').slice(1,2).join('');
 return true
}
