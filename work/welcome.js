// The first action always leads to a real, playable order. A side trip to town is optional.
function nextStage(){
 const top=progress.unlocked;
 if(!progress.stars[top])return top;
 return C.LEVELS.find(l=>(progress.stars[l.id]||0)<3)?.id||top
}
function drawHome(){
 const id=nextStage(),l=C.LEVELS[id-1],won=!!progress.stars[id],q=Q.current(progress);
 const fresh=id===1&&!won,run=$('start'),tip=$('homeTask'),stars=scoreStars();
 $('homeStars').querySelector('b').textContent=stars+' / '+total*3;
 $('homeStars').setAttribute('aria-label','累计 '+stars+' 星，查看进度');
 $('playStage').textContent='第 '+id+' 关';
 run.querySelector('b').textContent=fresh?'开始游戏':won?'再挑战':'继续闯关';
 $('townDoor').firstElementChild.innerHTML=miniature(0,40);
 $('trayOrder').innerHTML=dessertArt(q.done?9:q.i,44);
 const pending=!q.done&&!progress.guide.quiet&&!['stock','star'].includes(q.action);
 if(pending){
  const [title,,label]=questText(q);
  tip.innerHTML=dessertArt(q.i,34)+'<b>'+title+'</b><span>'+label+' ›</span>';
  tip.onclick=()=>{visit();followQuest()};
 }else{
  const order=Object.entries(l.goals).map(([k,n])=>names[k]+' × '+n).join('　');
  const goal=fresh?'收集 '+l.goals.berry+' 颗草莓':order;
  const note=fresh?'拿第一颗星，修好草莓小屋':won?'再试一次，刷新星级':l.moves+' 步内完成订单';
  tip.innerHTML=icon(Object.keys(l.goals)[0])+'<div><b>'+goal+'</b><small>'+note+'</small></div>';
  tip.onclick=()=>previewLevel(id)
 }
}
safeBind('homeStars',()=>{
 const stars=scoreStars(),passed=C.LEVELS.filter(l=>progress.stars[l.id]);
 const saved=passed.filter(l=>progress.stars[l.id]===3).length;
 modal('我的星星','已通关 '+passed.length+' / '+total+'　三星通关 '+saved+' 关','返回首页',null,1,'',
  '<div class="records">累计 '+stars+' 星　可用于开店 '+P.free(progress)+' 星<br>重玩关卡只补发新得到的星。</div><button id="findStars" class="chip">去选关</button>');
 $('findStars').onclick=openMap
});
safeBind('townDoor',()=>visit());
safeBind('leaveTown',()=>show('home'));
function goalCue(s){
 const entries=Object.entries(s.goals).filter(([t,n])=>(s.counts[t]||0)<n);
 if(!entries.length)return '目标完成！';
 const [t,n]=entries[0],left=n-(s.counts[t]||0);
 if(!s.id||s.id===-2)return '再收集 '+left+' 颗'+names[t]+'，完成加分订单';
 if(t==='bake')return '再合成 '+left+' 颗特殊糖';
 if(t==='fruit')return '把剩下的 '+left+' 颗樱桃送到底部';
 if(!C.TYPES.includes(t))return names[t]+'还剩 '+left+'，试试在旁边消除';
 return '还差 '+left+' 颗'+names[t]+(entries.length===1?'就能过关':'')
}
// The bar measures remaining moves, not points. The same thresholds are used for settlement.
function refreshGrade(s){
 const grade=C.starStatus(s),button=$('starGuide');
 button.hidden=!grade;
 if(!grade)return;
 const {potential,earned,budget,two,three}=grade;
 const n=earned||potential,word=['','一','二','三'][n]+'星';
 const caption=earned?'已获'+word:n===1?'通关拿一星':budget?budget+' 步内拿'+word:'再走降为'+(n===3?'二':'一')+'星';
 const row=$('starRow');
 if(row.dataset.stars!==String(n)){
  row.dataset.stars=n;
  row.innerHTML=[1,2,3].map(k=>'<i class="'+(k<=n?'on':'')+'">'+svg('star')+'</i>').join('')
 }
 const track=$('starTrack'),size=x=>Math.min(100,x/s.level.moves*100)+'%';
 track.style.setProperty('--two',size(two));track.style.setProperty('--three',size(three));
 track.firstChild.style.width=size(s.moves);
 $('starRule').textContent=caption;
 button.setAttribute('aria-label',caption+'，查看得星规则')
}
safeBind('starGuide',()=>{
 if(!ready())return;
 const s=state,{two,three,potential}=C.starStatus(s);
 const rules=[0,two,three].map((n,i)=>'<div class="'+(potential===i+1?'possible':'')+'">'+svg('star').repeat(i+1)+'<b>'+(n?'通关剩 '+n+' 步或更多':'完成全部目标')+'</b></div>').join('');
 modal('第 '+s.id+' 关 · 星级','还剩 '+s.moves+' 步。完成目标时剩的步数决定星级。','继续游戏',null,1,'','<div class="gradeTable">'+rules+'</div><p class="note">本关历史最佳 '+(progress.stars[s.id]||0)+' 星，重玩只补发新增星星。</p>')
});
