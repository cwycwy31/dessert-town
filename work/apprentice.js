// Commission state comes from real star balances, stock and receipts. Only the
// first fulfilled order date and claimed gifts have to survive another day.
module.exports=function apprentice(P){
 const M=P.market;
 const gifts=[{row:1},{plus:1},{paint:2},{jar:2},{row:1,plus:1,paint:1,jar:1}];
 const key=j=>'opening'+j;
 function restore(p,old){
  const m=p.market;
  p.guide={quiet:old?.quiet===true,delivered:gifts.map((_,j)=>{
   if(!p.built[j]||!p.sold[j*2])return 0;
   // Old saves had sales totals, but no timestamp. Credit historical deliveries.
   if(!Array.isArray(old?.delivered))return m.guests[j]?m.day:-1;
   const n=old.delivered[j];
   return Number.isInteger(n)&&n>=-1&&n<=m.day?n:0
  })}
 }
 function current(p){
  const j=gifts.findIndex((_,k)=>!p.claimed[key(k)]);
  if(j<0)return {done:true,j:5};
  const i=2*j,m=p.market,stars=P.free(p),cost=P.costs[j][0],level=p.unlocked;
  const target={j,i,cost,stars,level};
  const step=(n,action)=>({...target,n,action});
  if(!p.built[j]){
   if(j&&!p.built[j-1])return step(1,'previous');
   if(stars>=cost)return step(2,'open');
   // Trial is optional and never counts as the permanent shop's delivery.
   if(j===0&&m.trial===1){
    const v=M.status(p,0);
    if(m.guests[0])return step(1,'trialClose');
    if(v.amount)return step(1,'trialSell');
    if(v.possible)return step(1,'trialBake')
   }
   if(p.stars[level]){
    const replay=Array.from({length:level},(_,n)=>n+1).find(n=>(p.stars[n]||0)<3);
    if(replay)target.level=replay;
   }
   return step(1,'star')
  }
  const when=p.guide.delivered[j];
  if(when)return step(5,when<m.day?'gift':'close');
  const v=M.status(p,j,i),n=p.sweets[i]?4:3;
  if(!v.left)return step(n,'full');
  if(!p.sweets[i]&&!v.possible)return step(3,'stock');
  if(M.menu(p,j)!==i)return step(n,'select');
  return step(n,v.amount?'sell':'bake')
 }
 function claim(p,j){
  const q=current(p);
  if(q.j!==j||q.action!=='gift')return false;
  p.claimed[key(j)]=1;
  for(const [item,qty] of Object.entries(gifts[j]))p.tools[item]=(p.tools[item]||0)+qty;
  return true
 }
 return {gifts,key,restore,current,claim}
};
