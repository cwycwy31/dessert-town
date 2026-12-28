// Shop and farm share the same construction costs as the guidance and reward screen.
let activeField='farm';
function fieldState(k=activeField){
 return k==='farm'?progress.market:progress.plots[G.fields.indexOf(k)-1]
}
// Both the original and the three separately located beds use the same
// planting/harvest code, timers, yields and inventory limits.
function useField(op){
 const p=progress,bed=fieldState();
 if(bed===p.market)return op(p);
 const market={...p.market,...bed},result=op({...p,market});
 if(result){bed.crop=market.crop;bed.ripe=market.ripe;p.market.harvest=market.harvest}
 return result
}
function projectBenefit(j){
 if(j===5)return '每次收获 3 → 5 份，成熟更快';
 if(!progress.built[j])return '解锁'+dishes[j*2]+'和独立烤箱';
 return '烤位 2 → 4，每份多赚 4 金'
}
function inspectProject(j){
 if(j>0&&j<5)return visit();
 if(j===5){deskOpen=true;shop=5;drawTown();recenter(true)}
 else changeShop(j)
}
function buildProject(j){
 const p=progress;
 if(j>0&&j<5)return;
 if(!P.upgrade(p,j))return;
 save();deskOpen=false;drawTown();recenter(false);
 counterCue('coins');toast(siteName(j)+' · '+(j===5?'每次收获 5 份':p.built[j]===2?'双层烤箱开工了':'可以开工了'));
}
function construction(j){
 const plan=P.project(progress,j);
 if(!plan)return j===5?'':button('house-'+(j-1),'先去'+shops[j-1]);
 const {stars,coins,sugar,can}=plan,p=progress;
 const need=P.free(p)<stars||p.stock[4]<sugar;
 const line=(icon,x,v)=>'<span class="'+(v<x?'short':'')+'">'+icon+v+'/'+x+'</span>';
 return '<div class="buildStrip"><div><b>'+projectBenefit(j)+'</b><div>'+line(svg('star'),stars,P.free(p))+line('<i class="coinMark"></i>',coins,p.coins)+(sugar?line(image(C.TYPES[4]),sugar,p.stock[4]):'')+'</div></div>'+
 (can?button('upgrade-'+j,j!==5&&!p.built[j]?'开店':'升级'):need?button('play','去闯关'):'<small>还差 '+(coins-p.coins)+' 金</small>')+'</div>'
}
const closeDesk='<button class="fold" aria-label="收起" data-do="fold">×</button>';
function shopDesk(){
 const p=progress,j=shop,m=p.market;
 if(j===5)return farmDesk();
 const v=M.status(p,j),i=v.i,level=p.built[j],q=m.queue[j];
 const header='<div class="deskTop"><b>'+shops[j]+'</b><small>'+(level?'Lv.'+level:'待建')+'</small>'+closeDesk+'</div>';
 if(!level)return header+construction(j);
 const ingredients=P.recipes[i].map(k=>'<span>'+image(C.TYPES[k])+p.stock[k]+'</span>').join('');
 const lack=P.recipes[i].find(k=>!p.stock[k]);
 const action=v.possible?button('bake','烘焙 1 份'):q.length>=M.capacity(p,j)?'<small>烤位已满</small>':M.stock(p,j)+q.length>=M.shelves(p,j)?'<small>货架已满</small>':lack===4?button('play','找紫莓糖'):button('plant','去种植');
 if(j===0&&!p.sold[0]&&!p.guide.quiet&&level===1&&v.possible){
  return header+'<div class="signature">'+dessertArt(i,52)+'<div class="deskName"><b>'+dishes[i]+'</b><div class="recipeStock">'+ingredients+'</div></div>'+action+'</div><div class="firstNote">出炉后自动上架 · 每份 '+v.price+' 金</div>'
 }
 const slots=Array.from({length:M.capacity(p,j)},(_,k)=>q[k]?dessertArt(q[k].i,26):'<i class="emptySlot"></i>').join('');
 return header+'<div class="signature">'+dessertArt(i,48)+'<div class="deskName"><b>'+dishes[i]+' × '+p.sweets[i]+'</b><div class="recipeStock">'+ingredients+'<span>'+v.price+' 金/份</span></div></div>'+action+'</div>'+
 '<div class="ovenLine">'+slots+'<small data-oven="'+j+'"></small>'+(v.possible>1?button('batch','排满 '+v.possible+' 份','op'):'')+'</div>'+
 '<div class="deskOps">'+(M.options(p,j).length>1?button('menu','换招牌','op'):'')+button('rates',M.rates[v.mode]+'价','op')+
 (m.seats[j]<2?button('expand','加座','op'):'')+(level===2?button('decor','外观','op'):'')+'</div>'+(level===1?construction(j):'')
}
function farmDesk(){
 const p=progress,m={...p.market,...fieldState()};
 const top='<div class="deskTop"><b>农田</b><small>Lv.'+m.field+' · 同收饼干粉 × '+M.cropYield(p)+'</small>'+closeDesk+'</div>';
 const opts=m.crop?'<div class="fieldCrop">'+image(C.TYPES[m.crop-1])+supplies[m.crop-1]+(m.ripe>Date.now()?'<span data-grow></span>':button('collect','收获'))+'</div>':
 '<div class="plantChoices">'+supplies.slice(0,4).map((t,i)=>button('sow-'+i,image(C.TYPES[i])+'<span>'+t+' × '+p.stock[i]+'</span>','seedChoice')).join('')+'</div>';
 return top+opts+(m.field<2?construction(5):'')
}
function farmChoices(k='farm'){
 activeField=k;
 const m={...progress.market,...fieldState()};
 if(m.crop&&m.ripe<=Date.now())return harvest();
 if(!m.crop&&Q.current(progress).action==='plant'&&!m.harvest&&!progress.guide.quiet)return sow(0);
 inspectProject(5)
}
function sow(k){
 if(!useField(p=>M.plant(p,k))){toast('这两样食材已满');return}
 save();if(deskOpen){deskOpen=false;drawTown();recenter()}else drawTown();counterCue('leaves')
}
function harvest(){
 const r=useField(p=>M.collect(p));if(!r)return;
 save();if(deskOpen){deskOpen=false;drawTown();recenter()}else drawTown();counterCue('leaves');
 toast(supplies[r[0]]+' +'+r[1]+'　饼干粉 +'+r[2])
}
function marketDialog(title,desc,actions,label='返回店铺',fn=null,id=shop){
 modal(title,desc,label,fn,1,'','<div class="shopOptions">'+actions+'</div>');
 $('modalIcon').style.setProperty('--icon','none');$('modalIcon').innerHTML=miniature(id,91);
}
const offer=(code,left,right,current=false)=>'<button data-biz="'+code+'" aria-pressed="'+current+'"><span>'+left+'</span><b>'+right+'</b></button>';
function salesHistory(){
 const p=progress,m=p.market;
 const rows=m.till.map((n,j)=>p.built[j]?'<div class="cashLine"><span>'+shops[j]+' · '+m.guests[j]+' 位</span><b>'+n+' 金</b></div>':'').join('');
 marketDialog('营业账本','累计营收 '+fmt(m.total)+' 金　累计获得 '+scoreStars()+' 星',rows+'<div class="cashLine">建设与采购 <b>−'+m.spent+' 金</b></div>','回到小镇',null,6)
}
function businessAction(a,k){
 const p=progress,j=shop,m=p.market;
 if(a==='farm'){farmChoices();return true}
 if(a==='plant'){inspectProject(5);return true}
 if(a==='collect'){harvest();return true}
 if(a==='sow'){sow(+k);return true}
 if(a==='fold'){deskOpen=false;drawTown();recenter();return true}
 if(a==='bake'||a==='batch'){
  const i=M.menu(p,j),count=a==='batch'?M.status(p,j).possible:1;
  if(M.enqueue(p,i,count)){
   save();counterCue('oven');if(!p.sold[0])deskOpen=false;drawTown();if(!deskOpen)recenter()
  }
  return true
 }
 if(a==='menu'){
  marketDialog('选择招牌','顾客优先购买招牌，售完再选其他甜点。',M.options(p,j).map(i=>{
   const v=M.status(p,j,i);
   return offer('choose-'+i,dessertArt(i,34)+dishes[i]+' × '+p.sweets[i],(v.hot?'热卖 ':'')+v.price+' 金',i===order)
  }).join(''));return true
 }
 if(a==='rates'){
  marketDialog('定价','价格影响顾客来店的频率。',M.rates.map((t,n)=>{
   const rates=m.rates.slice();rates[j]=n;
   const v=M.status({...p,market:{...m,rates}},j);
   return offer('rate-'+n,t+' · '+v.price+' 金 / 份','间隔 '+(v.interval/1000).toFixed(1)+' 秒',m.rates[j]===n)
  }).join(''));return true
 }
 if(a==='expand'){
  const cost=M.seatCost(p,j);
  marketDialog('添置露天桌','多一张桌，顾客来的频率提高 35%。',offer('seats','加一桌',cost+' 金'),'返回店铺',null,14);return true
 }
 return false
}
$('details').addEventListener('click',e=>{
 const code=e.target.closest('[data-biz]')?.dataset.biz;if(!code||view!=='town'||tab||$('modal').hidden)return;
 const [a,k]=code.split('-');
 if(a==='rate')M.rate(progress,shop,+k);
 if(a==='seats'&&!M.expand(progress,shop)){toast('营业赚取更多金币');return}
 $('modal').hidden=true;save();
 if(a==='choose')changeShop(shop,+k);else drawTown()
});
