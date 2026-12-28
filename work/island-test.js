const assert=require('node:assert/strict'),G=require('./island'),P=require('./pantry'),C=require('./oven');
const base=G.initial(),p=G.plan(base);
assert(p.ok);assert.equal(G.sizes.shop0[0],4);
for(let mask=0;mask<16;mask++){
 const list=G.initial([1,...Array.from({length:4},(_,i)=>mask>>i&1)]);
 const g=G.plan(list);assert(g.ok,g.reason);
 for(const [,door] of g.doors){
  const path=G.route(g,door);
  assert.deepEqual(path.at(-1),door.map(v=>v+.5));
  for(let i=0;i<path.length;i++){
   const [u,v]=path[i].map(Math.floor);
   if(G.water(u,v))assert.equal(u,5);
   if(i)assert.equal(Math.abs(u+.5-path[i-1][0])+Math.abs(v+.5-path[i-1][1]),1)
  }
 }
}
let legal=0;
for(let u=-15;u<=15;u++)for(let v=-15;v<=15;v++){
 const a=G.unproject(...G.project(u+.5,v+.5));assert.deepEqual(a,[u+.5,v+.5]);
 const plan=G.plan([['shop0',u,v],...base.slice(1)]);
 if(plan.ok){
  legal++;assert(![v,v+1,v+2,v+3].some(k=>G.water(u,k)));
  for(const [,door] of plan.doors)assert(G.route(plan,door).length)
 }
}
assert(legal>40);
for(const e of [['bed',-4,-1],['tree0',5,8],['bed',-1,-1],['lane',15,7],['farm',11,0],['bed',15,1],['shop0',0,11],['chair',1,2]])assert(!G.plan([...base,e]).ok,JSON.stringify(e));
const restored=P.migrate({version:5,built:[1],stars:{1:2,6:1},unlocked:7,coins:44,layout:{version:1,items:base}});
assert.deepEqual(G.restore(restored.layout,restored.built),base);assert.deepEqual(P.migrate(restored),restored);
assert.deepEqual(G.restore({version:1,items:[['farm',1,2]]},[1]),base);
assert.equal(C.LEVELS.length,60);assert.equal(restored.unlocked,7);
console.log('PASS 16 store combinations, 961 projections, '+legal+' legal shop locations, dry footprints, doors, bridge and save recovery');
