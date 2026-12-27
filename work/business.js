// Economic rules for one player-controlled trading day. No timers or random state.
module.exports=function business(P){
 const indexes=f=>Array.from({length:5},(_,n)=>f(n));
 const int=(v,max=99999999)=>Number.isSafeInteger(v)&&v>0?Math.min(v,max):0;
 const rates=['亲民','标准','精品'];
 const row=(a,max)=>indexes(i=>int(a?.[i],max));
 function restore(old){
  const m=old||{},last=m.last||{};
  return {v:1,day:Math.max(1,int(m.day)),trial:int(m.trial,2),
   crop:int(m.crop,4),sown:int(m.sown),seats:row(m.seats,2),rates:indexes(j=>[0,1,2].includes(m.rates?.[j])?m.rates[j]:1),
   menu:indexes(j=>P.recipes[m.menu?.[j]]&&P.shopOf(m.menu[j])===j&&Number.isInteger(m.menu[j])?m.menu[j]:2*j),
   guests:row(m.guests,6),till:row(m.till),spent:int(m.spent),total:int(m.total),
   last:{day:int(last.day),guests:row(last.guests,6),till:row(last.till),spent:int(last.spent)}};
 }
 const active=(p,j)=>!!p.built[j]||(j===0&&p.market.trial===1);
 function trial(p){
  if(p.market.trial||p.built[0]||P.free(p))return false;
  p.market.trial=1;p.stock[0]+=2;p.stock[5]+=2;return true;
 }
 const menu=(p,j)=>P.unlocked(p,p.market.menu[j])?p.market.menu[j]:2*j;
 const options=(p,j)=>P.recipes.flatMap((_,i)=>P.shopOf(i)===j&&P.unlocked(p,i)?[i]:[]);
 function feature(p,j){
  const a=options(p,j);return a.length?a[(p.market.day-1+j)%a.length]:-1;
 }
 function select(p,j,i){
  if(!Number.isInteger(i)||j!==P.shopOf(i)||!P.unlocked(p,i))return false;
  p.market.menu[j]=i;return true;
 }
 function rate(p,j,n){
  if(!p.built[j]||p.market.guests[j]||![0,1,2].includes(n))return false;
  p.market.rates[j]=n;return true
 }
 function status(p,j,i=menu(p,j)){
  const m=p.market,mode=p.built[j]?m.rates[j]:1;
  const cap=!active(p,j)?0:!p.built[j]?2:3-mode+m.seats[j];
  const left=Math.max(0,cap-m.guests[j]),hot=feature(p,j)===i;
  const price=Math.round(P.price(p,i)*[.78,1,1.45][mode])+(hot?2:0);
  const amount=P.unlocked(p,i)?Math.min(left,p.sweets[i]):0;
  const possible=Math.min(...P.recipes[i].map(k=>p.stock[k]));
  return {i,j,mode,cap,left,price,hot,amount,possible,expected:price*amount};
 }
 function bake(p,i,qty){
  if(!Number.isInteger(i)||!P.unlocked(p,i)||!Number.isInteger(qty)||qty<1||qty>6)return false;
  if(P.recipes[i].some(k=>p.stock[k]<qty))return false;
  for(let n=0;n<qty;n++)P.bake(p,i);
  return true;
 }
 const seatCost=(p,j)=>[18+6*j,38+10*j][p.market.seats[j]]||0;
 function expand(p,j){
  const cost=seatCost(p,j);if(!cost||!p.built[j]||p.coins<cost)return false;
  p.coins-=cost;p.market.spent+=cost;p.market.seats[j]++;return true;
 }
 // One small field. The next successful close ripens it, even if the player leaves the game.
 function plant(p,k){
  const m=p.market;
  if(m.crop||!Number.isInteger(k)||k<0||k>3)return false;
  m.crop=k+1;m.sown=m.day;return true
 }
 function collect(p){
  const m=p.market;
  if(!m.crop||m.sown>=m.day)return false;
  p.stock[m.crop-1]+=3;m.crop=0;m.sown=0;return true
 }
 function buy(p,k){
  const before=p.coins;if(!P.buy(p,k))return false;
  if(/^[0-5]$/.test(k))p.market.spent+=before-p.coins;
  return true
 }
 function sale(p,i,key){
  if(!Number.isInteger(i)||!P.unlocked(p,i))return 0;
  const j=P.shopOf(i),v=status(p,j,i);
  if(!v.amount||!P.serve(p,i,key))return 0;
  p.coins+=v.price-P.price(p,i);
  if(p.built[j]&&i===2*j&&!p.guide.delivered[j])p.guide.delivered[j]=p.market.day;
  p.market.guests[j]++;p.market.till[j]+=v.price;p.market.total+=v.price;
  return v.price
 }
 function forecast(p){
  const rows=indexes(j=>status(p,j));
  return {rows,add:rows.reduce((s,v)=>s+v.expected,0),earned:P.sum(p.market.till),visitors:P.sum(p.market.guests),waiting:rows.reduce((s,v)=>s+v.amount,0)}
 }
 function close(p,key,day){
  const m=p.market,f=forecast(p);
  if(day!==m.day||(!f.add&&!f.earned))return null;
  for(const v of f.rows)for(let n=0;n<v.amount;n++)sale(p,v.i,key);
  m.last={day:m.day,till:m.till.slice(),guests:m.guests.slice(),spent:m.spent};
  m.day++;m.till=row();m.guests=row();m.spent=0;if(m.trial===1)m.trial=2;
  return m.last;
 }
 return {restore,plant,collect,active,trial,menu,options,feature,select,rate,status,bake,seatCost,expand,buy,sale,forecast,close,rates};
};
