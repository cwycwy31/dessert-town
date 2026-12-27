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
 if(!k)order=M.menu(progress,shop);
 show('town');if(!k)recenter(deskOpen,false)
}
safeBind('village',()=>{if(!$('shopMenu').hidden){$('shopMenu').hidden=true;return}pop();deskOpen=false;drawTown();recenter();$('shopMenu').hidden=false});
safeBind('closeBusiness',()=>{$('shopMenu').hidden=true});
safeBind('ledgerBack',()=>visit());
safeBind('townDay',salesHistory);
safeBind('visit',()=>visit());safeBind('events',()=>visit(3));safeBind('myRecipes',()=>visit(1));
safeBind('budget',()=>visit(2));
function panelPic(i){$('modalIcon').style.setProperty('--icon','none');$('modalIcon').innerHTML=dessertArt(i,90)}
function changeShop(i,j){
 shop=i;
 if(j!=null&&M.select(progress,i,j))save();
 order=M.menu(progress,i);deskOpen=true;
 if(view==='town'&&tab===0&&parkMap){drawTown();recenter(true)}
 else visit(0,true)
}
function bookView(){return shelves()}
function storeView(){
 return '<h2>食材背包</h2><p>主线通关补齐六种食材，也可以用金币采购</p><div class="supply">'+supplies.map((t,i)=>'<div class="plate">'+image(C.TYPES[i])+'<b>'+t+' × '+progress.stock[i]+'</b>'+button('buy-'+i,'5 金买 2 份')+'</div>').join('')+'</div><h2>道具商店</h2><p>每局各限一次，先用库存，再用热力</p><div class="stock">'+Object.keys(shopTool).map((t,j)=>'<div class="shopline"><i style="background-image:var(--tool'+j+')"></i><b>'+shopTool[t]+' × '+(progress.tools[t]||0)+'</b>'+button('buy-'+t,P.toolPrices[t]+' 金购买')+'</div>').join('')+'</div>';
}
function drawTown(keep=false){
 const el=$('townContent'),y=keep?el.scrollTop:0;
 $('town').classList.toggle('inPark',tab===0);
 $('budget').innerHTML=svg('star')+' '+P.free(progress)+'<i class="coinMark" aria-hidden="true"></i>'+fmt(progress.coins);
 $('budget').classList.toggle('largeCount',progress.coins>=10000);
 $('budget').setAttribute('aria-label','可用 '+P.free(progress)+' 星，'+progress.coins+' 金币。打开食材背包');
 homeFriend();
 $('townDay').innerHTML='<b>甜点小镇</b><small>第 '+progress.market.day+' 天 · 账本 ›</small>';
 $('menuLinks').innerHTML=tab?'':counter.map((x,i)=>button('tab-'+i,pic([10,5,7,4,9][i],41)+['店铺','图鉴','背包','挑战','任务'][i],'townTab')).join('')+button('finish','营业结算','bookTill');
 $('townNav').innerHTML=tab===0?'':counter.map((x,i)=>button('tab-'+i,pic([10,5,7,4,9][i],37)+x,'townTab'+(i===tab?' active':''))).join('');
 if(!tab){el.className='park';refreshDistrict(el);return}
 el.className='ledger';
 el.innerHTML=tab===1?bookView():tab===2?storeView():tab===3?challengeView():taskView();el.scrollTop=y;
}
function readStory(i,justServed=false,paid=0){
 const p=progress,j=P.shopOf(i);
 const text=p.sold[i]?stories[i].story:stories[i].ask;
 const can=P.unlocked(p,i),goPlay=p.built[j]>=P.tier(i)&&!can,label=can?'去接单':goPlay?'去闯关':'前往'+shops[j];
 modal(dishes[i],(justServed?'收到 '+paid+' 金币 · ':'')+stories[i].name+'\n'+(justServed?stories[i].thanks+'\n':'')+text,justServed?'继续营业':label,justServed?null:goPlay?openMap:()=>changeShop(j,can?i:undefined),1,'','<div class="records">'+P.recipes[i].map(k=>supplies[k]).join(' + ')+(can?'':'<br>'+lockHint(i))+'<br>制作 '+p.book[i]+' 份　售出 '+p.sold[i]+' 份</div>'+(justServed?'':button('book','返回图鉴','chip')));
 panelPic(i);
 if(justServed&&!p.guide.quiet&&Q.current(p).action==='close'){
  $('details').insertAdjacentHTML('beforeend','<button class="chip" data-guide="stay">继续经营</button>');
  $('modalNext').textContent='查看账本，收银打烊';
  $('modalNext').onclick=tradingReport
 }
}
$('town').addEventListener('click',e=>{
 const code=e.target.closest('[data-do]')?.dataset.do;if(!code)return;
 const [a,k]=code.split('-'),v=Number(k),p=progress,i=order;
 townTap(a);
 const menu=!$('shopMenu').hidden;
 $('shopMenu').hidden=true;
 if(a==='tab')return menu&&!v?changeShop(shop):visit(v);
 if(a==='house')return changeShop(v);
 if(a==='route')return followQuest();
 if(a==='journal')return showJournal();
 if(a==='toggleGuide')return toggleGuide();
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
 if(a==='upgrade'){
  if(shop&&!p.built[shop-1])return changeShop(shop-1);
  const left=P.costs[shop][p.built[shop]]-P.free(p);
  if(!P.upgrade(p,shop)){toast('还需 '+left+' 颗星，去闯关或提升星级');return}
  order=shop*2+p.built[shop]-1;M.select(p,shop,order);deskOpen=true;save();drawTown();recenter(true);shopEffect(shop,dishes[order]+'上架');celebrate();counterCue('coins');return;
 }
 if(a==='buy'){
  if(!M.buy(p,k)){toast('金币不够，完成订单或闯关赚金币');return}
  save();drawTown(true);toast('已放入背包');return;
 }
 playEvent(a,k);
});
$('details').addEventListener('click',e=>{if(e.target.closest('[data-do="book"]'))$('modal').hidden=true});
function victoryLink(newDish){
 const opening=guideVictory();
 if(newDish>=10){
  const slot=button('town',dessertArt(newDish,34)+' 收到配方 · '+dishes[newDish],'chip recipeGift');
  $('details').insertAdjacentHTML('beforeend',slot);
  $('details').lastElementChild.onclick=()=>{
   shelf=P.shopOf(newDish);visit(1);readStory(newDish);
  };return
 }

 if(opening)return;
 const b=button('town',progress.built[0]?'回小镇交单':'用星星开店','chip');$('details').insertAdjacentHTML('beforeend',b);
 $('details').lastElementChild.onclick=()=>{if(!progress.built[0])shop=0;visit(0,true)};
}
