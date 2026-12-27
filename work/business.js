// All inventory changes happen here. A timestamp may finish a bake, never sell it.
module.exports=function business(P){
 const row=f=>Array.from({length:5},(_,j)=>f(j));
 const n=(x,max=1e9)=>Number.isSafeInteger(x)&&x>0?Math.min(x,max):0;
 const nums=(a,max)=>row(j=>n(a?.[j],max));
 const rates=['亲民','标准','精品'];
 const storage=36,rareCap=24;
 const duration=(p,j)=>p.built[j]===2?2200:3600;
 const capacity=(p,j)=>p.built[j]*2;
 const shelves=(p,j)=>p.built[j]*6;
 const stock=(p,j)=>P.sum(p.sweets.filter((_,i)=>P.shopOf(i)===j));
 const cropYield=p=>p.market.field===2?5:3;
 const growTime=p=>p.market.field===2?3200:4800;
 function restore(old,p,legacy){
  const m=old||{},last=m.last||{},crop=n(m.crop,4),now=Date.now();
  const time=(x,limit)=>Math.min(n(x,9e15),now+limit);
  const paid=legacy?P.sum(p.built.map((l,j)=>P.sum([[1,2],[4,4],[8,6],[12,8],[16,10]][j].slice(0,l)))):n(m.invested,180);
  p.built[0]=Math.max(1,p.built[0]);
  return {v:2,invested:paid,field:m.field===2?2:1,crop,
   ripe:crop?(legacy?0:time(m.ripe,4800)):0,harvest:n(m.harvest),
   seats:nums(m.seats,2),rates:row(j=>[0,1,2].includes(m.rates?.[j])?m.rates[j]:1),
   menu:row(j=>Number.isInteger(m.menu?.[j])&&P.recipes[m.menu[j]]&&P.shopOf(m.menu[j])===j?m.menu[j]:2*j),
   guests:nums(m.guests),till:nums(m.till),spent:n(m.spent),total:n(m.total),
   day:Math.max(1,n(m.day)),last:{day:n(last.day),guests:nums(last.guests),till:nums(last.till),spent:n(last.spent)},
   queue:row(j=>Array.isArray(m.queue?.[j])?m.queue[j].slice(0,capacity(p,j)).filter(t=>Number.isInteger(t?.i)&&P.recipes[t.i]&&P.shopOf(t.i)===j).map(t=>({i:t.i,end:time(t.end,16000)})):[])}
 }
 const active=(p,j)=>!!p.built[j];
 const menu=(p,j)=>P.unlocked(p,p.market.menu[j])?p.market.menu[j]:2*j;
 const options=(p,j)=>P.recipes.flatMap((_,i)=>P.shopOf(i)===j&&P.unlocked(p,i)?[i]:[]);
 function select(p,j,i){
  if(!Number.isInteger(i)||P.shopOf(i)!==j||!P.unlocked(p,i))return false;
  p.market.menu[j]=i;return true
 }
 function rate(p,j,v){
  if(!active(p,j)||![0,1,2].includes(v))return false;
  p.market.rates[j]=v;return true
 }
 function status(p,j,i=menu(p,j)){
  const m=p.market,mode=m.rates[j],q=m.queue[j],choices=options(p,j);
  const hot=choices.length>1&&choices[Math.floor(m.guests[j]/4)%choices.length]===i;
  const price=Math.round(P.price(p,i)*[.82,1,1.35][mode])+(hot?3:0);
  const possible=Math.max(0,Math.min(capacity(p,j)-q.length,shelves(p,j)-stock(p,j)-q.length,...P.recipes[i].map(k=>p.stock[k])));
  const interval=Math.round([3100,4800,7900][mode]/(1+.35*m.seats[j]+(hot?.25:0)));
  return {i,j,mode,hot,price,possible,interval}
 }
 function enqueue(p,i,qty=1,now=Date.now()){
  if(!Number.isInteger(i)||!P.unlocked(p,i)||!Number.isInteger(qty)||qty<1)return false;
  const j=P.shopOf(i),q=p.market.queue[j];
  if(status(p,j,i).possible<qty)return false;
  for(let k=0;k<qty;k++){
   for(const id of P.recipes[i])p.stock[id]--;
   q.push({i,end:Math.max(now,q.at(-1)?.end||0)+duration(p,j)})
  }
  return true
 }
 function settle(p,now=Date.now()){
  const ready=[];
  for(const q of p.market.queue)while(q.length&&q[0].end<=now){
   const {i}=q.shift();p.sweets[i]++;p.book[i]++;ready.push(i)
  }
  return ready
 }
 function plant(p,k,now=Date.now()){
  const m=p.market;
  if(m.crop||!Number.isInteger(k)||k<0||k>3||p.stock[k]>=storage&&p.stock[5]>=storage)return false;
  m.crop=k+1;m.ripe=now+growTime(p);return true
 }
 function collect(p,now=Date.now()){
  const m=p.market;
  if(!m.crop||now<m.ripe)return false;
  const yieldNow=k=>Math.max(0,Math.min(cropYield(p),storage-p.stock[k]));
  const k=m.crop-1,a=yieldNow(k),b=yieldNow(5);
  p.stock[k]+=a;p.stock[5]+=b;m.crop=0;m.ripe=0;m.harvest++;
  return [k,a,b]
 }
 function demand(p,j){
  const i=menu(p,j);
  return p.sweets[i]?i:options(p,j).find(k=>p.sweets[k])??-1
 }
 function sale(p,i,key){
  if(!Number.isInteger(i)||!P.unlocked(p,i)||!p.sweets[i])return 0;
  const j=P.shopOf(i),v=status(p,j,i),m=p.market;
  p.sweets[i]--;p.sold[i]++;p.coins+=v.price;
  const today=P.day(p,key);today.orders=(today.orders||0)+1;
  m.guests[j]++;m.till[j]+=v.price;m.total+=v.price;
  if(i===2*j&&!p.guide.delivered[j])p.guide.delivered[j]=1;
  return v.price
 }
 const seatCost=(p,j)=>[24+6*j,54+10*j][p.market.seats[j]]||0;
 function expand(p,j){
  const cost=seatCost(p,j);if(!cost||!p.built[j]||p.coins<cost)return false;
  p.coins-=cost;p.market.spent+=cost;p.market.seats[j]++;return true
 }
 function buy(p,k){
  const before=p.coins;
  if(/^[0-5]$/.test(k)&&(k==4||p.stock[k]>storage-2))return false;
  if(!P.buy(p,k))return false;
  p.market.spent+=before-p.coins;
  return true
 }
 return {restore,plant,collect,active,menu,options,select,rate,status,seatCost,expand,buy,sale,rates,enqueue,settle,demand,capacity,duration,shelves,stock,cropYield,growTime,storage,rareCap}
}
