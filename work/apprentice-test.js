const P=require('./pantry'),Q=P.quests,M=P.market,a=require('node:assert/strict');
// Play through all construction without granting any currency or supplies.
for(const stars of [1,2,3]){
 let p=P.migrate(),level=1;
 for(let count=0;count<500&&!Q.current(p).done;count++){
  const q=Q.current(p);
  switch(q.action){
   case 'plant':a(M.plant(p,0,1));break;
   case 'harvest':a(M.collect(p));break;
   case 'bake':a(M.enqueue(p,0,1,1));M.settle(p);break;
   case 'income':case 'sell':a(M.sale(p,0,123));break;
   case 'play':{
    const id=level<=60?level++:Object.keys(p.stars).map(Number).find(k=>p.stars[k]<3)||60;
    a(id<=p.unlocked);P.win(p,{id,score:200,specials:1,maxChain:1},level>60?3:stars,123);break
   }
   case 'upgrade':a(P.upgrade(p,q.j));break;
   default:throw Error(q.action)
  }
  p=P.migrate(p);a(p.coins>=0&&p.stock.every(x=>x>=0))
 }
 a(Q.current(p).done);a.deepEqual(p.built,[2,2,2,2,2]);a.equal(p.market.field,2);
 console.log('PASS complete development, stars per level',stars,'wins',p.stats.wins,'sales',p.sold[0]);
}
