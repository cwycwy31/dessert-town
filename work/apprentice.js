// A pointer to one real action, derived from the farm, sales and construction state.
module.exports=function apprentice(P){
 const M=P.market;
 function restore(p,old){
  p.guide={quiet:old?.quiet===true,delivered:p.built.map((_,j)=>Number.isInteger(old?.delivered?.[j])?old.delivered[j]:p.sold[2*j]?1:0)}
 }
 function current(p){
  const j=[0,5,1,2,3,4].find(k=>P.project(p,k)&&(k===0||k===5||!p.built[k]))??[1,2,3,4].find(k=>P.project(p,k));
  if(j===undefined)return {done:true,action:'run'};
  const m=p.market,plan=P.project(p,j),need=Math.max(0,plan.stars-P.free(p)),rare=Math.max(0,plan.sugar-p.stock[4]);
  const step=action=>({j,plan,need,rare,action});
  if(!p.sold[0]&&j===0&&!p.guide.quiet){
   if(p.sweets[0])return step('sell');
   if(m.queue[0].some(t=>t.i===0))return step('baking');
   if(M.status(p,0,0).possible)return step('bake');
   if(!m.queue[0].length&&!M.stock(p,0))return step(!m.crop?'plant':m.ripe>Date.now()?'grow':'harvest')
  }
  if(plan.can)return step('upgrade');
  if(need||rare)return step('play');
  if(m.queue.some(q=>q.length)||p.sweets.some(Boolean))return step('income');
  if(M.status(p,0,0).possible)return step('bake');
  return step(!m.crop?'plant':m.ripe>Date.now()?'grow':'harvest')
 }
 return {restore,current}
}
