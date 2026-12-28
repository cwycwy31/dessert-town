const shops=['草莓小屋','柠檬温室','星光工坊','蜂蜜小铺','庆典城堡'];
const dishes=['草莓纸杯糕','蓝莓夹心饼','柠檬慕斯','薄荷果冻','星光马卡龙','双莓蛋糕','蜂蜜脆饼','琥珀糖','彩虹小塔','庆典蛋糕'];
const counter=['我的小镇','甜点图鉴','背包商店','挑战','任务'];
const supplies=['鲜草莓','黄柠檬','薄荷叶','蓝莓','紫莓糖','饼干粉'];
const shopTool={row:'清一行',plus:'加三步',paint:'变目标',jar:'消同色'};
const pic=(i,size=60)=>'<i class="sculpt" style="--size:'+size+'px;background-position:'+(i%4*100/3)+'% '+(Math.floor(i/4)*100/3)+'%"></i>';
const button=(action,text,cls='treat')=>'<button class="'+cls+'" data-do="'+action+'">'+text+'</button>';
let tab=0,shop=0,order=0;
function visit(k=0,open=false){
 tab=k;deskOpen=k===0&&open;
 if(!k&&shop<5)order=M.menu(progress,shop);
 show('town');if(!k)recenter(deskOpen,false)
}
safeBind('village',showCatalog);
safeBind('townHome',()=>{const m=parkMap;if(!m)return;closeDrawers(m);recenter()});
safeBind('warehouse',()=>visit(2));
safeBind('closeBusiness',()=>{$('shopMenu').hidden=true});
safeBind('ledgerBack',()=>visit());

safeBind('visit',()=>visit());safeBind('events',()=>visit(3));safeBind('myRecipes',()=>visit(1));

function panelPic(i){$('modalIcon').style.setProperty('--icon','none');$('modalIcon').innerHTML=dessertArt(i,90)}
function changeShop(i,j){
 if(i!==0&&i!==5)return visit();
 shop=i;
 if(j!=null&&M.select(progress,i,j))save();
 order=M.menu(progress,i);deskOpen=true;
 if(view==='town'&&tab===0&&parkMap){drawTown();recenter(true)}
 else visit(0,true)
}
function bookView(){return shelves()}
function storeView(){
 return '<h2>食材背包</h2><div class="supply">'+supplies.map((t,i)=>'<div class="plate">'+image(C.TYPES[i])+'<b>'+t+' × '+progress.stock[i]+'</b>'+(i===4?button('play','闯关获取'):button('buy-'+i,'5 金买 2 份'))+'</div>').join('')+'</div><h2>道具商店</h2><p>每局各限一次，先用库存，再用热力</p><div class="stock">'+Object.keys(shopTool).map((t,j)=>'<div class="shopline"><i style="background-image:var(--tool'+j+')"></i><b>'+shopTool[t]+' × '+(progress.tools[t]||0)+'</b>'+button('buy-'+t,P.toolPrices[t]+' 金购买')+'</div>').join('')+'</div>';
}
function drawTown(keep=false){
 const el=$('townContent'),y=keep?el.scrollTop:0;
 $('town').classList.toggle('inPark',tab===0);
 $('budget').textContent=fmt(progress.coins);
 $('budget').classList.toggle('largeCount',fmt(progress.coins).length>6);
 $('starsHeld').textContent=P.free(progress);
 const level=P.sum(progress.built)+progress.market.field-1;
 $('wardrobe').innerHTML='<span>Lv.</span>'+level;
 $('wardrobe').setAttribute('aria-label','小镇等级 '+level+'，查看伙伴');
 $('trade').innerHTML='<b>三消 · 第 '+nextStage()+' 关</b><small>'+svg('star')+' '+image('candy')+'</small>';
 $('trade').setAttribute('aria-label','三消第 '+nextStage()+' 关，奖励星星和紫莓糖');
 $('townNav').innerHTML=tab===0?'':counter.map((x,i)=>button('tab-'+i,pic([10,5,7,4,9][i],37)+x,'townTab'+(i===tab?' active':''))).join('');
 if(!tab){el.className='park';refreshDistrict(el);return}
 el.className='ledger';
 el.innerHTML=tab===1?bookView():tab===2?storeView():tab===3?challengeView():taskView();el.scrollTop=y;
}
function readStory(i){
 const p=progress,j=P.shopOf(i),can=P.unlocked(p,i),level=p.built[j]>=P.tier(i);
 if(j!==0){modal(dishes[i],stories[i].story,'返回图鉴',null,1,'','<div class="records">制作 '+p.book[i]+' 份　售出 '+p.sold[i]+' 份</div>');panelPic(i);return}
 modal(dishes[i],stories[i].name+'\n'+(p.sold[i]?stories[i].story:stories[i].ask),
 can?'设为招牌':level?'去选关':'前往'+shops[j],!can&&level?openMap:()=>changeShop(j,can?i:undefined),1,'',
 '<div class="records">'+P.recipes[i].map(k=>supplies[k]).join(' + ')+(can?'':'<br>'+lockHint(i))+'<br>制作 '+p.book[i]+' 份　售出 '+p.sold[i]+' 份</div>'+button('book','返回图鉴','chip'));
 panelPic(i)
}
$('town').addEventListener('click',e=>{
 const code=e.target.closest('[data-do]')?.dataset.do;if(!code)return;
 const [a,k]=code.split('-'),v=Number(k),p=progress,i=order;
 townTap(a);
 const menu=!$('shopMenu').hidden;
 $('shopMenu').hidden=true;
 if(a==='tab')return menu&&!v?changeShop(shop===5?0:shop):visit(v);
 if(a==='house')return changeShop(v);
 if(a==='route')return followQuest();
 if(businessAction(a,k))return;
 if(a==='shelf'){shelf=v;return drawTown()}
 if(a==='decor')return chooseDecor(shop);
 if(a==='book'){shelf=shop;return visit(1)}
 if(a==='stock')return visit(2);
 if(a==='play')return startLevel(nextStage());
 if(a==='dish')return readStory(v);
 if(a==='talk'){
  modal(stories[i].name,p.sold[i]?stories[i].thanks:stories[i].ask,'知道了',null);panelBuddy('poke');return;
 }
 if(a==='upgrade')return buildProject(v);
 if(a==='buy'){
  if(!M.buy(p,k)){toast('请检查背包容量和金币');return}
  save();drawTown(true);toast('已放入背包');return;
 }
 playEvent(a,k);
});
$('details').addEventListener('click',e=>{if(e.target.closest('[data-do="book"]'))$('modal').hidden=true});
function victoryLink(newDish){
 const q=Q.current(progress),go=$('modalNext'),extra=$('details'),id=state.id;
 $('extra').hidden=true;
 const local=q.action==='upgrade'&&(q.j===0||q.j===5);
 go.textContent=local?(q.j===5||progress.built[q.j]?'回镇升级 · ':'回镇开店 · ')+siteName(q.j):'回到小镇';
 go.onclick=()=>{visit();if(local)inspectProject(q.j)};
 if(newDish>=10)extra.insertAdjacentHTML('beforeend','<div>新配方 · '+dishes[newDish]+'</div>');
 if(id<total){
  extra.insertAdjacentHTML('beforeend','<button class="chip" id="another">继续闯关</button>');
  $('another').onclick=()=>startLevel(id+1)
 }
}
