function challengeView(){
 const p=progress,key=dateKey(),d=P.day(p,key),n=p.sold.filter(Boolean).length;
 const mode=(i,k,title,desc,action)=>'<div class="fest">'+pic(i,58)+'<div><b>'+title+'</b><small>'+desc+'</small></div>'+button('mode-'+k,action)+'</div>';
 return '<h2>小镇游乐会</h2><p>今日挑战和冲刺每天更换棋盘，可重复游玩</p>'+
 mode(4,1,'每日冲刺','60 秒抢单<br>今日最高 '+fmt(p.daily[key]||0)+' 分','冲刺')+
 mode(2,2,'今日限定 · '+C.eventLevel(key).name,(d.challenge?'今日已领　最佳 '+fmt(d.challenge)+' 分':'首次过关送 18 金币'),'挑战')+
 mode(7,3,'无限烘焙','不限步数，每 3 单赚 2 金<br>最佳 '+fmt(p.endless)+' 分','开局')+
 mode(9,4,n>=3?'隐藏关 · 云端秘宴':'神秘邀请函',n>=3?(p.bonus?'最佳 '+fmt(p.bonus)+' 分':'首次通过送 50 金币'):'交付 3 种甜点解锁　'+n+'/3',n>=3?'赴宴':'做甜点')+
 button('tab-4','查看每日任务与成就','chip');
}
function taskView(){
 const rows=P.rewards(progress,dateKey());
 const list=a=>'<div class="tasklist">'+a.map(x=>'<div class="fest"><div><b>'+x.title+'</b><small>'+Math.min(x.n,x.goal)+' / '+x.goal+'　奖励 '+x.value+' 金币</small><progress max="'+x.goal+'" value="'+Math.min(x.n,x.goal)+'"></progress></div>'+(x.got?'<b class="done">已领取</b>':x.n>=x.goal?button('claim-'+x.id,'领取'):'')+'</div>').join('')+'</div>';
 return '<h2>每日任务</h2>'+list(rows.slice(0,4))+'<h2 class="subtitle">小镇成就</h2>'+list(rows.slice(4,10))+'<h2 class="subtitle">街区奖励</h2>'+list(rows.slice(10));
}
function playEvent(a,k){
 if(a==='claim'){
  if(P.claim(progress,k,dateKey())){save();drawTown(true);toast('金币已放入背包');pop(4)}
  else drawTown(true);
  return;
 }
 if(a!=='mode')return;
 if(k==='1')return dailyInfo();
 if(k==='4'&&progress.sold.filter(Boolean).length<3)return visit(1);
 const id=Number(k)-5,level=id===-3?C.eventLevel(dateKey()):id===-1?C.BONUS:C.ENDLESS;
 const desc=id===-2?'不限步数，按顺序收集指定甜点。每完成三单自动获得 2 金币。暂停可结算本局。':level.moves+' 步内完成 '+Object.entries(level.goals).map(([t,n])=>names[t]+' × '+n).join('、')+'。\n'+[...Object.keys(level.goals),...Object.keys(level.extra||{})].map(k=>tileHelp[k]).filter(Boolean).join('。');
 modal(level.name,desc,'开始挑战',()=>startLevel(id),2,'','<button id="closeMode" class="chip">返回</button>');
 $('closeMode').onclick=()=>$('modal').hidden=true;
}
function endlessUpdate(s){
 const n=Math.floor(s.orders/3),delta=n-(s.paid||0);
 if(delta>0){s.paid=n;progress.coins+=delta*2;toast('无限烘焙　金币 +'+2*delta)}
 if(progress.endless<s.score||delta){progress.endless=Math.max(progress.endless,s.score);save()}
}
function closeEndless(){
 const s=state;if(!s||s.finished||s.id!==-2)return;
 endlessUpdate(s);s.finished=true;
 modal('无限烘焙结算',fmt(s.score)+' 分 · 完成 '+s.orders+' 单\n本局获得 '+(s.paid||0)*2+' 金币　最高 '+fmt(progress.endless)+' 分','返回挑战',()=>visit(3),3);celebrate()
}
function finishEvent(s){
 const win=C.completed(s);
 if(!win&&s.moves>0)return false;
 const d=P.day(progress,dateKey());s.finished=true;
 let coins=0;
 if(win){
  if(s.id===-1){coins=progress.bonus?3:50;progress.bonus=Math.max(s.score,progress.bonus)}
  else if(s.seed===d.date){coins=d.challenge?2:18;d.challenge=Math.max(s.score,d.challenge||0)}
  else coins=2;
  progress.coins+=coins;save();celebrate();pop(4)
 }
 modal(win?'挑战成功！':'再试一次？',s.level.name+'　'+fmt(s.score)+' 分\n'+(win?'获得 '+coins+' 金币':'试试把两颗特殊糖留在一起。'),'再来一局',()=>startLevel(s.id),win?3:1,'map');return true;
}
