// Coordinates are the north-west corner of a footprint, measured in tiles.
// One tile projects to a 44 × 22 diamond. Rendering, picking and routing share this transform.
const TownGrid=(()=>{
 const bounds=[-15,16],river=[7,10],root=[5,6],bridge=[5.5,8.5],key=(u,v)=>u+64*v;
 const project=(u,v,h=0)=>[(u-v)*22,(u+v)*11-h*11*Math.sqrt(6)];
 const unproject=(x,y)=>[(x+2*y)/44,(2*y-x)/44];
 const sizes={farm:[3,3],tree0:[2,2],tree1:[2,2],tree2:[2,2],bed:[2,1],fence:[1,2],rail:[2,1],lane:[1,1]};
 for(let i=0;i<5;i++)sizes['shop'+i]=[4,4];
 const shop=k=>/^shop[0-4]$/.test(k);
 const unique=k=>shop(k)||k==='farm';
 function center([k,u,v]){const [a,b]=sizes[k];return [u+a/2,v+b/2]}
 function entrance([k,u,v]){return k==='farm'?[u+1,v+3]:[u+4,v+2]}
 const neighbours=[[1,0],[0,1],[-1,0],[0,-1]];
 const inside=(u,v)=>u>=bounds[0]&&u<bounds[1]&&v>=bounds[0]&&v<bounds[1];
 const water=(u,v)=>v>=river[0]&&v<river[1];
 const crossing=(u,v)=>u===5&&water(u,v);
 const reserved=(u,v)=>u>=4&&u<=6&&v>=6&&v<=10;
 const sizeLimit=155;
 function plan(items){
  function reject(reason){return {ok:false,reason}}
  if(!Array.isArray(items)||items.length>sizeLimit)return reject('已达到场景容量');
  const cells=new Map(),doors=new Map(),pins=[],ids=new Set();
  for(const e of items){
   if(!Array.isArray(e)||e.length!==3)return reject('布局数据有误');
   const [k,x,y]=e;
   if(typeof k!=='string'||!Object.prototype.hasOwnProperty.call(sizes,k)||!Number.isInteger(x)||!Number.isInteger(y))return reject('无效地块');
   if(unique(k)&&ids.has(k))return reject('已有这座建筑');
   ids.add(k);
   const [a,b]=sizes[k];
   for(let i=0;i<a;i++)for(let j=0;j<b;j++){
    const u=x+i,v=y+j,t=key(u,v);
    if(!inside(u,v))return reject('超出可建范围');
    if(reserved(u,v))return reject('请给桥头留出通道');
    if(water(u,v))return reject('不能建在河里');
    if(cells.has(t))return reject('与其他物件重叠');
    cells.set(t,e)
   }
   if(unique(k))doors.set(k,entrance(e));
   if(k==='lane')pins.push([x,y])
  }
  const blocked=(u,v)=>cells.has(key(u,v))&&cells.get(key(u,v))[0]!=='lane';
  const pass=(u,v)=>inside(u,v)&&!blocked(u,v)&&(!water(u,v)||crossing(u,v));
  for(const [u,v] of doors.values())if(!pass(u,v))return reject('请为入口留出一格陆地');
  const roads=new Map(),links=[],joins=new Set();
  function link(a,b){
   const x=key(...a),y=key(...b),id=minKey(x,y);
   roads.set(x,a);roads.set(y,b);
   if(!joins.has(id)){joins.add(id);links.push([a,b])}
  }
  function minKey(x,y){return Math.min(x,y)+':'+Math.max(x,y)}
  for(let v=6;v<12;v++)link([5,v],[5,v+1]);
  // Route to the closest connected road. Previous footprints are never baked into terrain.
  for(const first of [...pins,...doors.values()]){
   const prev=new Map([[key(...first),null]]),todo=[first];let found=null;
   for(let i=0;i<todo.length;i++){
    const p=todo[i],t=key(...p);if(roads.has(t)){found=p;break}
    const [x,y]=p;
    for(const [dx,dy] of neighbours){
     const u=x+dx,v=y+dy,n=key(u,v);
     if(prev.has(n)||!pass(u,v))continue;
     prev.set(n,p);todo.push([u,v])
    }
   }
   if(!found)return reject('道路无法连到桥头');
   for(let a=found,b=prev.get(key(...found));b;a=b,b=prev.get(key(...a)))link(a,b)
  }
  for(const [a,b] of links)if(blocked(...a)||blocked(...b))return reject('桥头道路需要留空');
  const graph=new Map();
  for(const [a,b] of links)for(const [x,y] of [[a,b],[b,a]]){
   const t=key(...x);if(!graph.has(t))graph.set(t,[]);graph.get(t).push(y)
  }
  return {ok:true,cells,doors,links,roads,graph}
 }
 function route(scene,to,from=[5,12]){
  const todo=[from],prev=new Map([[key(...from),null]]);
  for(const p of todo){
   if(key(...p)===key(...to))break;
   for(const q of scene.graph.get(key(...p))||[]){
    if(!prev.has(key(...q))){prev.set(key(...q),p);todo.push(q)}
   }
  }
  if(!prev.has(key(...to)))return [];
  const path=[];for(let p=to;p;p=prev.get(key(...p)))path.unshift(p.map(x=>x+.5));
  return path
 }
 const plots=[[-5,-3],[-13,-4],[-3,-11],[6,-11],[-4,11]];
 function initial(built=[1]){
  const list=[['shop0',-5,-3],['farm',1,-3],['lane',5,2],['lane',-9,2],['lane',5,-6],
   ['bed',-4,1],['bed',3,1],['bed',1,5],['bed',-1,-5],['fence',0,-3],['rail',2,-4],
   ['tree2',-10,-8],['tree0',-7,-10],['tree1',-11,-12],['tree2',-9,-13],['tree2',-13,-9],['tree0',-5,-13],['tree0',-12,-15],['tree2',-5,-15],['tree1',-8,-2],['tree0',-7,-6],['tree2',-5,-8],['tree1',-2,-7],['tree0',2,-7],
   ['tree2',-10,0],['tree2',6,-4],['tree1',7,1],['tree0',-3,4],['tree2',-6,4],
   ['tree0',9,4],['tree2',1,11],['tree1',8,11],['tree0',4,13],['bed',6,11]];
  for(let j=1;j<5;j++)if(built[j])list.push(['shop'+j,...plots[j]]);
  return list
 }
 function restore(raw,built){
  if(raw?.version===1&&plan(raw.items).ok){
   const ids=new Set(raw.items.map(e=>e[0]));
   if(ids.has('farm')&&plots.every((_,j)=>!!built[j]===ids.has('shop'+j)))return raw.items.map(e=>e.slice())
  }
  return initial(built)
 }
 function objectAt(list,k){return list.find(e=>e[0]===k)}
 return {sizes,unique,shop,center,entrance,project,unproject,plan,route,initial,restore,objectAt,key,bounds,river,bridge,water,inside,reserved}
})();
if(typeof module!=='undefined')module.exports=TownGrid;
