const a=require('node:assert/strict'),G=require('./island'),P=require('./pantry'),C=require('./oven');
const start=G.initial(),scene=G.plan(start);
a(scene.ok);a.equal(scene.doors.size,1);a.equal(start.filter(e=>G.farm(e[0])).length,4);
a.equal(G.route(scene,[15,1],[-15,-8]).length,42);
const counts=[];
for(let index=0;index<5;index++){
 const items=start.map(e=>e.slice());let n=0;
 for(let u=-15;u<=15;u++)for(let v=-15;v<=15;v++){
  a.deepEqual(G.unproject(...G.project(u+.5,v+.5)),[u+.5,v+.5]);
  items[index]=[items[index][0],u,v];const g=G.plan(items);
  if(!g.ok)continue;
  n++;
  const door=g.doors.get('shop0'),path=G.route(g,door);
  a(path.length>1);a.deepEqual(path.at(-1),door.map(x=>x+.5));
  for(let i=1;i<path.length;i++){
   const [x,y]=path[i];a.equal(Math.abs(x-path[i-1][0])+Math.abs(y-path[i-1][1]),1);
   a([undefined,'lane'].includes(g.cells.get(G.key(Math.floor(x),Math.floor(y)))?.[0]))
  }
 }
 counts.push(n);a(n>90)
}
for(const bad of [['tree0',-1,-3],['bed',3,0],['lane',-6,-2],['farm',8,9],['lane',4,4],['tree1',-16,-5],['shop1',0,0],['__proto__',3,2]])a(!G.plan([...start,bad]).ok,JSON.stringify(bad));
a(!G.plan(start.slice(1)).ok);
const full=G.stroke([-3,5],[9,-4]);a.equal(full.length,22);
for(let i=1;i<full.length;i++)a.equal(full[i].reduce((s,x,k)=>s+Math.abs(x-full[i-1][k]),0),1);
const p=P.migrate({version:5,stars:{1:3},unlocked:13,coins:54,built:[2,1],layout:{version:1,items:[['shop0',-5,-3]]},orchard:{version:2,items:start},plots:[{crop:2,ripe:123}]});
a.deepEqual(G.restore(p.orchard),start);a.deepEqual(P.migrate(p),p);
a.deepEqual(G.restore({version:2,items:[['farm',0,0]]}),start);a.equal(p.unlocked,13);a.equal(p.built[1],1);a.equal(C.LEVELS.length,60);
console.log('PASS 4,805 footprint checks, projection and road connectivity. Legal counts',counts);
