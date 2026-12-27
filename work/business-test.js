const assert=require('node:assert/strict'),P=require('./pantry'),M=P.market,{edges,pixel,streetPath,plots}=require('./streets');
for(let j=0;j<plots.length;j++)for(const origin of ['bridge','west','east','hill']){
 const p=streetPath(origin,'shop'+j);
 assert.deepEqual(p.at(0),pixel(origin));assert(Math.hypot(...p.at(1).map((x,i)=>x-plots[j][i]))<.001);
 let prev=p.at(0);
 for(let i=1;i<=100;i++){
  const pos=p.at(i/100);assert(Math.hypot(...pos.map((x,k)=>x-prev[k]))<=p.length/100+.01);prev=pos
 }
 for(let k=1;k<p.route.length;k++)assert(edges.some(e=>e.includes(p.route[k])&&e.includes(p.route[k-1])))
}
const p=P.migrate();p.stock.fill(10);
const v=M.status(p,0);assert.equal(v.price,10);assert.equal(v.possible,2);
assert(!M.expand(p,0));assert(!M.buy(p,'4'));assert(!M.select(p,0,3));assert(!M.rate(p,0,5));
assert(M.rate(p,0,2));const high=M.status(p,0);assert(high.price>v.price&&high.interval>v.interval);
assert(M.rate(p,0,0));assert(M.status(p,0).interval<v.interval);
assert(M.rate(p,0,1));
for(let n=0;n<3;n++){
 assert(M.enqueue(p,0,2,1));M.settle(p);assert.equal(p.sweets[0],2*(n+1))
}
assert(!M.enqueue(p,0));assert.equal(M.demand(p,0),0);
for(let i=0;i<6;i++)assert.equal(M.sale(p,0,1),10);
assert.equal(M.sale(p,0,1),0);assert.equal(M.demand(p,0),-1);
assert(M.expand(p,0));assert.equal(p.coins,36);assert(M.status(p,0).interval<v.interval);
p.stars={1:3};assert(P.upgrade(p,0));assert(P.upgrade(p,5));assert.equal(P.free(p),0);
assert(!P.upgrade(p,5));assert.equal(p.coins,2);assert.equal(M.cropYield(p),5);
assert(M.enqueue(p,1,1,1));M.settle(p);assert.equal(M.demand(p,0),1);
assert(M.select(p,0,1));assert(M.enqueue(p,0,1,1));M.settle(p);
assert.equal(M.demand(p,0),1);M.sale(p,1,1);assert.equal(M.demand(p,0),0);
assert.equal(p.market.total,p.market.till[0]);assert.equal(p.coins,p.market.total-p.market.spent);
p.stock.fill(36);assert(!M.plant(p,0));assert(!M.buy(p,'2'));
console.log('PASS road routing, all price tiers, shelf limits, upgrades, seats, ingredient caps, automatic substitutions and ledger');
