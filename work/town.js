const shops=['草莓小屋','柠檬温室','星光工坊','蜂蜜小铺','庆典城堡'];
const dishes=['草莓纸杯糕','蓝莓夹心饼','柠檬慕斯','薄荷果冻','星光马卡龙','双莓蛋糕','蜂蜜脆饼','琥珀糖','彩虹小塔','庆典蛋糕'];
const counter=['我的小镇','甜点图鉴','背包商店','挑战','任务'];
const supplies=['鲜草莓','黄柠檬','薄荷叶','蓝莓','紫莓糖','饼干粉'];
const shopTool={row:'清一行',plus:'加三步',paint:'变目标',jar:'消同色'};
const pic=(i,size=60)=>'<i class="sculpt" style="--size:'+size+'px;background-position:'+(i%4*100/3)+'% '+(Math.floor(i/4)*100/3)+'%"></i>';
const button=(action,text,cls='treat')=>'<button class="'+cls+'" data-do="'+action+'">'+text+'</button>';
let tab=0,shop=0,order=0;
function visit(k=0){tab=k;show('town')}
safeBind('village',()=>visit());safeBind('visit',()=>visit());safeBind('events',()=>visit(3));safeBind('myRecipes',()=>visit(1));
safeBind('budget',()=>visit(2));safeBind('townMap',openMap);
function panelPic(i){$('modalIcon').style.setProperty('--icon','none');$('modalIcon').innerHTML=dessertArt(i,90)}
function changeShop(i,j){
 shop=i;order=j??availableOrders(i).sort((a,b)=>progress.sweets[b]-progress.sweets[a]||progress.sold[a]-progress.sold[b])[0]??2*i;visit()
}
function villageView(){
 const p=progress,n=p.built[shop],i=order,price=P.costs[shop][n],earlier=shop>0&&!p.built[shop-1],available=P.free(p);
 const upgrade=earlier?'先开'+shops[shop-1]:price?(n?'装彩灯':'开店')+' ★'+price:'已装饰';
 const houses=shops.map((title,j)=>{
  const open=p.built[j],light=open===2;
  return button('house-'+j,'<span class="model style'+(light?p.decor[j]:0)+'">'+pic(j+10,86)+'</span>'+(light?'<i class="lights">'+['✦ ✦ ✦','❀ ❀ ❀','❄ ❄ ❄'][p.decor[j]]+'</i>':'')+'<b>'+(open?'':svg('lock'))+title+'</b>','house h'+j+(shop===j?' picked':'')+(open?'':' empty'));
 }).join('');
 const heading='<div class="shopline"><div><small>'+['奶油广场','果酱花园','星光工坊','蜂蜜港湾','甜点盛典'][shop]+' · '+(n===2?'交单多赚 4 金':n?'装彩灯解锁新甜点':'尚未开张')+'</small><h2>'+shops[shop]+'</h2></div>'+(price?button('upgrade',upgrade):button('decor','换装饰','chip'))+'</div>';
 const ready=p.sweets[i]>0,need=P.recipes[i].some(j=>!p.stock[j]);
 const talking='<div class="orderSpeech">'+button('talk',buddyArt(progress.buddy,62),'host')+'<div><b>'+stories[i].name+'</b>　'+(n?stories[i].ask:'这里能做'+dishes[shop*2]+'。先用星星把店开起来吧！')+'</div></div>';
 const recipe='<div class="shopline recipe">'+dessertArt(i,68)+'<div class="formula"><b>'+dishes[i]+'</b><div>'+P.recipes[i].map(j=>'<span title="'+supplies[j]+'" class="'+(!p.stock[j]?'short':'')+'">'+image(C.TYPES[j])+(p.stock[j]>99?'99+':p.stock[j])+'</span>').join('')+'</div></div>'+button(!n?'play':ready?'serve':need?'stock':'bake',!n?'赚星星':ready?'交单 +'+P.price(p,i):need?'补食材':'烘焙')+'</div>';
 const switcher=availableOrders(shop).length>1?button('other','换一位顾客  ›','link'):button('book','查看全部配方  ›','link');
 return '<div class="villageMap">'+houses+'</div><div class="tray">'+heading+talking+recipe+'<div class="shopline"><small>每种食材消耗 1 份</small>'+switcher+'</div></div>';
}
function bookView(){return shelves()}
function storeView(){
 return '<h2>食材背包</h2><p>主线通关补齐六种食材，也可以用金币采购</p><div class="supply">'+supplies.map((t,i)=>'<div class="plate">'+image(C.TYPES[i])+'<b>'+t+' × '+progress.stock[i]+'</b>'+button('buy-'+i,'5 金买 2 份')+'</div>').join('')+'</div><h2>道具商店</h2><p>每局各限一次，先用库存，再用热力</p><div class="stock">'+Object.keys(shopTool).map((t,j)=>'<div class="shopline"><i style="background-image:var(--tool'+j+')"></i><b>'+shopTool[t]+' × '+(progress.tools[t]||0)+'</b>'+button('buy-'+t,P.toolPrices[t]+' 金购买')+'</div>').join('')+'</div>';
}
function drawTown(keep=false){
 const el=$('townContent'),y=keep?el.scrollTop:0;
 $('budget').innerHTML=svg('star')+' 可用 '+P.free(progress)+'　金币 '+progress.coins;
 $('townNav').innerHTML=counter.map((x,i)=>button('tab-'+i,pic([10,5,7,4,9][i],37)+x,'townTab'+(i===tab?' active':''))).join('');
 el.className=tab?'ledger':'';
 el.innerHTML=tab===0?villageView():tab===1?bookView():tab===2?storeView():tab===3?challengeView():taskView();el.scrollTop=y;
}
function readStory(i,justServed=false){
 const p=progress,j=P.shopOf(i);
 const text=p.sold[i]?stories[i].story:stories[i].ask;
 const can=P.unlocked(p,i),goPlay=p.built[j]>=P.tier(i)&&!can,label=can?'去接单':goPlay?'去闯关':'前往'+shops[j];
 modal(dishes[i],(justServed?'收到 '+P.price(p,i)+' 金币 · ':'')+stories[i].name+'\n'+(justServed?stories[i].thanks+'\n':'')+text,justServed?'继续营业':label,justServed?null:goPlay?openMap:()=>changeShop(j,can?i:undefined),1,'','<div class="records">'+P.recipes[i].map(k=>supplies[k]).join(' + ')+(can?'':'<br>'+lockHint(i))+'<br>制作 '+p.book[i]+' 份　售出 '+p.sold[i]+' 份</div>'+(justServed?'':button('book','返回图鉴','chip')));
 panelPic(i)
}
$('town').addEventListener('click',e=>{
 const code=e.target.closest('[data-do]')?.dataset.do;if(!code)return;
 const [a,k]=code.split('-'),v=Number(k),p=progress,i=order;
 pop();if(a==='tab')return visit(v);
 if(a==='house')return changeShop(v);
 if(a==='other'){
  const seq=availableOrders(shop);return changeShop(shop,seq[(seq.indexOf(i)+1)%seq.length]);
 }
 if(a==='shelf'){shelf=v;return drawTown()}
 if(a==='decor')return chooseDecor(shop);
 if(a==='book'){shelf=shop;return visit(1)}
 if(a==='stock')return visit(2);
 if(a==='play')return openMap();
 if(a==='dish')return readStory(v);
 if(a==='talk'){
  modal(stories[i].name,p.sold[i]?stories[i].thanks:stories[i].ask,'知道了',null);panelBuddy('poke');return;
 }
 if(a==='upgrade'){
  if(shop&&!p.built[shop-1])return changeShop(shop-1);
  const left=P.costs[shop][p.built[shop]]-P.free(p);
  if(!P.upgrade(p,shop)){toast('还需 '+left+' 颗星，去闯关或提升星级');return}
  order=shop*2+p.built[shop]-1;save();drawTown();celebrate();pop(4);toast('解锁了'+dishes[order]);return;
 }
 if(a==='bake'&&P.bake(p,i)){
  save();drawTown();pop(1);const made=p.book.filter(Boolean).length;
  toast(p.book[i]===1&&[3,12].includes(made)?'衣橱解锁 · '+(made===3?'莓果蝴蝶结':'星光小礼服'):friends[p.buddy].bake);return
 }
 if(a==='serve'&&P.serve(p,i,dateKey())){save();drawTown();readStory(i,true);pop(4);celebrate();return}
 if(a==='buy'){
  if(!P.buy(p,k)){toast('金币不够，完成订单或闯关赚金币');return}
  save();drawTown(true);toast('已放入背包');return;
 }
 playEvent(a,k);
});
$('details').addEventListener('click',e=>{if(e.target.closest('[data-do="book"]'))$('modal').hidden=true});
function victoryLink(newDish){
 if(newDish>=10){
  const slot=button('town',dessertArt(newDish,34)+' 收到配方 · '+dishes[newDish],'chip recipeGift');
  $('details').insertAdjacentHTML('beforeend',slot);
  $('details').lastElementChild.onclick=()=>{
   shelf=P.shopOf(newDish);visit(1);readStory(newDish);
  };return
 }

 const b=button('town',progress.built[0]?'回小镇交单':'用星星开店','chip');$('details').insertAdjacentHTML('beforeend',b);
 $('details').lastElementChild.onclick=()=>visit();
}
