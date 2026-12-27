// The shop drawer and the end-of-day till both use the same inventory as the recipe book.
function shopDesk(){
 const p=progress,j=shop,m=p.market,v=M.status(p,j),i=v.i,level=p.built[j],cost=P.costs[j][level],trial=!level&&M.active(p,j);
 const close=deskOpen?'<button class="fold" aria-label="收起店铺" data-do="fold">×</button>':'';
 const title=trial?'草莓餐车':shops[j],sprite=miniature(trial?7:!level&&!j?5:j,58);
 const badge=(hint,cta)=>'<div class="welcome">'+sprite+'<div class="deskName"><b>'+title+'</b><small>'+hint+'</small></div>'+cta+close+'</div>';
 if(!v.cap){
  const perks='<div class="openingPerk">'+dessertArt(2*j,33)+'<span><b>'+dishes[2*j]+'</b> · 标准价 '+P.price(p,2*j)+' 金 / 份<small>每天独立接客 2 位 · 委托奖 '+giftName(j)+'</small></span></div>';
  const permit=cost+' 星开店 · 已有 '+P.free(p)+' 星';
  if(j&&!p.built[j-1])return badge('先开设'+shops[j-1],button('house-'+(j-1),'去看看'))+perks;
  if(!j&&!m.trial&&!P.free(p))return badge('1 星修好，永久开店',button('play','赚星星'))+perks+button('trial','也可先用餐车免费试卖一天 ›','tryCart');
  if(cost>P.free(p))return badge(permit,button('play','去闯关'))+perks;
  return badge('消耗 '+cost+' 星 · 永久营业',button('upgrade','开店 · '+cost+' 星'))+perks;
 }
 const guests='已接待 '+m.guests[j]+' / '+v.cap+' 位';
 if(!deskOpen)return badge(guests+' · '+(trial?'试营业':M.rates[v.mode]+'价'),button('house-'+j,'进店经营'));
 const upgrade=level===2?button('decor','装饰','houseLink'):level?button('upgrade','升级 · '+cost+' 星','houseLink'):P.free(p)?button('upgrade','开店 · 1 星','houseLink'):button('play','闯关开店','houseLink');
 const cta=!v.left?button('finish','营业结算'):v.amount?button('serve','交单 +'+v.price):v.possible?button('bake','烘焙 1 份'):button('stock','补食材');
 const ing=P.recipes[i].map(k=>'<span class="'+(p.stock[k]?'':'short')+'">'+image(C.TYPES[k])+p.stock[k]+'</span>').join('');
 return '<div class="deskTop"><b>'+title+'</b><small>'+guests+'</small>'+upgrade+close+'</div>'+
  '<div class="signature">'+button('talk',dessertArt(i,55),'dishTalk')+'<div class="deskName"><b>'+dishes[i]+' × '+p.sweets[i]+'</b><small>'+v.price+' 金 / 份'+(v.hot?' · 今日热卖':'')+'</small><div class="recipeStock">'+ing+'</div></div>'+cta+'</div>'+
  '<div class="deskOps">'+(trial?button('talk','顾客心愿','op')+button('book','看图鉴','op'):button('menu','换招牌','op')+button('rates',M.rates[v.mode]+'价','op'))+
   button('batch','批量备货','op')+(trial?button('finish','结算','op'):button('expand',m.seats[j]===2?'座位已满':'加座','op'))+'</div>'
}
function shopEffect(j,label){
 if(!parkMap)return;
 const el=document.createElement('span'),[x,y]=plots[j];
 el.textContent=label;el.className='floatReceipt';el.style.cssText=position(x,y-90,990);
 $('frontages').appendChild(el);
 const motion=el.animate([{opacity:1,transform:'translateY(0)'},{opacity:1,offset:.65},{opacity:0,transform:'translateY('+(lowMotion.matches?0:-29)+'px)'}],{duration:1050,easing:'ease-out'});
 motion.onfinish=()=>el.remove();
}
function marketDialog(title,desc,actions,label='返回店铺',fn=null,id=shop){
 modal(title,desc,label,fn,1,'','<div class="shopOptions">'+actions+'</div>');
 $('modalIcon').style.setProperty('--icon','none');$('modalIcon').innerHTML=miniature(id,91);
}
const offer=(code,left,right,current=false)=>'<button data-biz="'+code+'" aria-pressed="'+current+'"><span>'+left+'</span><b>'+right+'</b></button>';
function priceChoices(){
 const p=progress,j=shop,m=p.market,locked=m.guests[j]>0;
 const rows=M.rates.map((label,n)=>{
  const rates=m.rates.slice();rates[j]=n;
  const v=M.status({...p,market:{...m,rates}},j);
  return offer('rate-'+n,label+'价 · '+v.price+' 金 / 份','每天 '+v.cap+' 位',m.rates[j]===n);
 }).join('');
 marketDialog('调整定价',locked?'今天已经接客，明天开张前可以改价。':'价格越低，愿意光顾的客人越多。\n每天第一单卖出前都能改价。',rows);
}
function menuChoices(){
 const p=progress,j=shop;
 const rows=M.options(p,j).map(i=>{
  const v=M.status(p,j,i);
  return offer('choose-'+i,dessertArt(i,36)+dishes[i],(v.hot?'热卖 ':'')+v.price+' 金',i===order);
 }).join('');
 marketDialog('今日招牌','打烊时自动卖出招牌甜点。热卖单价已加 2 金，换招牌后原有库存会保留。',rows+offer('book','打开甜点图鉴','解锁配方'));
}
function batchChoices(){
 const v=M.status(progress,shop),i=v.i;
 const rows=Array.from({length:Math.min(6,v.possible)},(_,k)=>offer('make-'+(k+1),'烘焙 '+(k+1)+' 份','备好 '+(progress.sweets[i]+k+1)+' 份')).join('');
 marketDialog(dishes[i],'每份各用一份'+P.recipes[i].map(k=>supplies[k]).join('、')+'。\n库存 '+progress.sweets[i]+' 份，今天还能接待 '+v.left+' 位。',rows+offer('stock','采购食材','去背包'));
 panelPic(i)
}
function moreSeats(){
 const p=progress,j=shop,c=M.seatCost(p,j),n=p.market.seats[j];
 marketDialog('露天座位 · '+n+' / 2',c?'每添一张桌子，每天多接待 1 位顾客。\n现有 '+p.coins+' 金币。':'两张露天桌都已摆好，每天多接待 2 位。',c?offer('seats','添置桌椅',c+' 金'):'','返回店铺',null,14);
}

function salesHistory(){
 const p=progress,m=p.market,last=m.last;
 const list=last.day?last.till.map((n,j)=>n?'<div class="cashLine"><span>'+shops[j]+' · '+last.guests[j]+' 位</span><b>'+n+' 金</b></div>':'').join('')+
 '<div class="cashLine"><span>昨日结余</span><b>'+(P.sum(last.till)-last.spent)+' 金</b></div>':
 '<small>通关赚星星开店，河畔农园可以免费种食材。<br>热卖甜点每份多赚 2 金，打烊时刷新。</small>';
 marketDialog(last.day?'第 '+last.day+' 天 · 昨日报表':'小镇经营手册','累计营业额 '+fmt(m.total)+' 金 · 开店 '+p.built.filter(Boolean).length+' / 5\n选招牌、定价、备货后，点顾客交单，也可以在营业结算时一并卖出。',list+offer('river','河畔农园','过桥看看'),'回到小镇',null,6);
}
function tradingReport(){
 const p=progress,m=p.market,day=m.day,f=M.forecast(p),last=m.last;
 const due=f.add+f.earned,valid=due>0;
 const rows=f.rows.filter(v=>v.cap).map(v=>{
  const j=v.j;
  return offer('store-'+j,(p.built[j]?shops[j]:'餐车')+' · '+m.guests[j]+' 人',v.amount?'待售 '+v.amount+' 份 +'+v.expected+' 金':v.left?'去备货':'已满客');
 }).join('');
 const cash=(title,n)=>'<div class="cashLine"><span>'+title+'</span><b>'+n+' 金</b></div>';
 const prev=last.day?'<small>昨日接待 '+P.sum(last.guests)+' 位，收入 '+P.sum(last.till)+' 金</small>':'';
 const body=valid?(f.waiting?'打烊时再售 '+f.waiting+' 份，收取 '+f.add+' 金。':'今天已接待 '+f.visitors+' 位客人。')+'\n剩余库存留到明天，客流会刷新。':rows?'先备好招牌甜点，再结算今天的收入。':'点店铺开店，备好甜点就能接待顾客。';
 marketDialog('第 '+day+' 天 · 营业账本',body,
  '<div class="tillRows">'+rows+'</div>'+cash('已入账',f.earned)+cash('采购与加座',m.spent)+cash('预计今日结余',due-m.spent)+prev+
  (valid?offer('close-'+day,'收银并打烊','进入第 '+(day+1)+' 天'):''),'继续经营',null,7);
 const q=Q.current(p);
 if(!p.guide.quiet&&q.action==='close'){
  $('modalText').textContent='打烊领「'+giftName(q.j)+'」。'+(f.waiting?'\n还会卖出 '+f.waiting+' 份招牌，收取 '+f.add+' 金。':'');
  const close=$('details').querySelector('[data-biz^="close-"]');
  if(close)close.classList.add('recommendedClose')
 }
}
function endBusinessDay(day){
 const receipt=M.close(progress,dateKey(),day);
 if(!receipt)return;
 save();deskOpen=false;order=M.menu(progress,shop);drawTown();recenter();counterCue('coins');
 const income=P.sum(receipt.till);
 toast('打烊啦！接待 '+P.sum(receipt.guests)+' 位，收入 '+income+' 金')
}
function prepareBatch(qty){
 if(!M.bake(progress,order,qty)){toast('食材不足，请先补货');return}
 save();drawTown();counterCue('oven');shopEffect(shop,'出炉 × '+qty)
}
function farmChoices(){
 const p=progress,m=p.market,fruit=m.crop-1;
 if(!m.crop){
  const items=supplies.slice(0,4).map((s,k)=>offer('sow-'+k,image(C.TYPES[k])+s,'库存 '+p.stock[k])).join('');
  marketDialog('河畔农园','选一种食材免费播种。\n完成一天营业后，可以收获 3 份。',items,'返回农园',null,15);
 }else if(m.day===m.sown){
  marketDialog(supplies[fruit]+'正在生长','今天打烊后再来采收吧。',offer('town','回到店铺','去营业'),'返回农园',null,15);
 }else if(M.collect(p)){
  save();drawTown();counterCue('leaves');toast('收获了 3 份'+supplies[fruit]+'，已放入背包')
 }
}
function businessAction(a,k){
 const p=progress,j=shop;
 switch(a){
  case 'demand':changeShop(Number(k));break;
  case 'quick':{
   const idx=Number(k),paid=M.sale(p,M.menu(p,idx),dateKey());
   if(paid){save();drawTown();shopEffect(idx,'+'+paid+' 金');counterCue('coins')}
   break;
  }
  case 'river':toOrchard();break;
  case 'farm':farmChoices();break;
  case 'summary':salesHistory();break;
  case 'finish':tradingReport();break;
  case 'fold':deskOpen=false;drawTown();recenter();break;
  case 'trial':
   if(M.trial(p)){save();changeShop(0);shopEffect(0,'试卖一天')}
   break;
  case 'bake':prepareBatch(1);break;
  case 'serve':{
   const paid=M.sale(p,order,dateKey());
   if(paid){save();drawTown();counterCue('coins');shopEffect(j,'+'+paid+' 金');readStory(order,true,paid)}
   break;
  }
  case 'menu':menuChoices();break;
  case 'rates':priceChoices();break;
  case 'expand':moreSeats();break;
  case 'batch':batchChoices();break;
  default:return false
 }
 return true
}
$('details').addEventListener('click',e=>{
 const code=e.target.closest('[data-biz]')?.dataset.biz;
 if(!code||view!=='town'||tab!==0||$('modal').hidden)return;
 const [a,k]=code.split('-'),n=Number(k),p=progress,j=shop;
 if(a==='rate'&&!M.rate(p,j,n)){toast('已接客，明天可调整定价');return}
 if(a==='seats'&&!M.expand(p,j)){toast('金币不足，交付订单即可赚取');return}
 $('modal').hidden=true;
 if(a==='sow')counterCue('leaves');else if(a==='seats')counterCue('cup');else if(!['make','close'].includes(a))pop();
 if(a==='close')return endBusinessDay(n);
 if(a==='town')return recenter();
 if(a==='river')return toOrchard();
 if(a==='sow'){if(M.plant(p,n)){save();drawTown();toast(supplies[n]+'已种下，打烊后回来采收吧')}return}
 if(a==='book'){shelf=j;return visit(1)}
 if(a==='stock')return visit(2);
 if(a==='store')return changeShop(n);
 if(a==='choose')return changeShop(j,n);
 if(a==='make')return prepareBatch(n);
 save();drawTown();
 shopEffect(j,a==='seats'?'座位 +1':M.rates[n]+'价')
});
