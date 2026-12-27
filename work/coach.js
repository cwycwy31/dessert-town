const Q=P.quests;
const siteName=j=>j===5?'河畔农田':shops[j];
function guideLine(q){
 if(q.done)return ['小镇建成',''];
 const title=siteName(q.j),name=q.j===5||progress.built[q.j]?'升级':'开设';
 const pay=q.plan;
 const benefit=q.j===5?'每次多收 2 份':progress.built[q.j]?'烤位翻倍':'多一间店';
 const text={plant:['种下第一畦草莓','农田也会收获饼干粉'],grow:['草莓在长大','成熟后点农田收获'],harvest:['收获成熟的食材','送到草莓小屋'],bake:['烤一份草莓纸杯糕','点草莓小屋安排烘焙'],baking:['纸杯糕在烤箱里','出炉后顾客会自己来买'],sell:['顾客来买纸杯糕了','售出后收到 '+M.status(progress,0,0).price+' 金'],play:[name+title+' · '+benefit,'闯关带回 '+[q.need?q.need+' 星':'',q.rare?q.rare+' 颗紫莓糖':''].filter(Boolean).join('、')],income:[name+title,'还差 '+(pay.coins-progress.coins)+' 金，等顾客买走甜点'],upgrade:[name+title,projectBenefit(q.j)]};
 if(progress.sold[0]&&['plant','bake','income'].includes(q.action))return [name+title+' · 还差 '+(pay.coins-progress.coins)+' 金',q.action==='plant'?'种下草莓，补充食材':q.action==='bake'?'烘焙甜点，顾客会自己来买':'等顾客买走甜点'];
 if(q.action==='plant'&&progress.market.harvest)return ['种植草莓','烘焙纸杯糕赚金币'];
 return text[q.action]
}
function renderQuest(){
 const q=Q.current(progress),bar=$('trailBar'),[goal,note]=guideLine(q);
 bar.hidden=q.done||progress.guide.quiet;
 const target={plant:5,harvest:5,grow:5,bake:0,baking:0,sell:0}[q.action]??q.j;
 const wait=['grow','baking','sell','income'].includes(q.action);
 bar.dataset.step=q.action;
 bar.innerHTML=bar.hidden?'':'<button data-do="route" id="routeGo">'+miniature(target===5?15:target===0&&progress.built[0]===1&&q.action!=='upgrade'?5:target,43)+'<span><b>'+goal+'</b><small>'+note+'</small></span><strong>'+(wait?'':'›')+'</strong></button>';
 $('trade').innerHTML='<b>三消 · 第 '+nextStage()+' 关</b><small>赚星星和紫莓糖</small>';
 for(const node of document.querySelectorAll('.shopPlot,.orchard'))node.classList.toggle('target',!bar.hidden&&!wait&&q.action!=='play'&&node.dataset.do===(target===5?'farm':'house-'+target))
}
function followQuest(){
 const q=Q.current(progress);
 if(q.action==='play')return startLevel(nextStage());
 if(q.action==='upgrade')return inspectProject(q.j);
 if(['plant','harvest'].includes(q.action))return farmChoices();
 if(q.action==='grow')return inspectProject(5);
 if(['income','baking','sell'].includes(q.action))return changeShop(Math.max(0,progress.market.queue.findIndex((v,j)=>v.length||M.demand(progress,j)>=0)));
 changeShop(0,0)
}
function showSwipeCoach(){
 const s=state;
 if(!s||s.id!==1||s.turns||s.tool||progress.stars[1]||progress.guide.quiet||s.board[20].type!=='berry'||![26,27,29].every(i=>s.board[i].type==='berry'))return;
 clearTimeout(attention);clearTimeout(hintHandle);
 suggest(20,28);$('board').classList.add('learnSwap');
 say('把亮起的草莓向下滑，连成四颗');return true
}
