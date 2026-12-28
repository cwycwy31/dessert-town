// Ground coordinates refer to the north-west corner of each footprint.
const TownGrid=(()=>{
 const bounds=[-15,16],gate=[4,15],key=(u,v)=>u+64*v;
 const project=(u,v,h=0)=>[(u-v)*22,(u+v)*11-h*11*Math.sqrt(6)];
 const unproject=(x,y)=>[(x+2*y)/44,(2*y-x)/44];
 const fields=['farm','farm1','farm2','farm3'];
 const sizes={shop0:[5,5],tree0:[2,2],tree1:[2,2],tree2:[2,2],bed:[2,1],lane:[1,1]};
 for(const k of fields)sizes[k]=[2,2];
 const shop=k=>k==='shop0',farm=k=>fields.includes(k),unique=k=>shop(k)||farm(k);
 const center=([k,u,v])=>[u+sizes[k][0]/2,v+sizes[k][1]/2];
 const inside=(u,v)=>u>=-15&&u<16&&v>=-15&&v<16;
 const neighbours=[[1,0],[0,1],[-1,0],[0,-1]];
 const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
 const objectAt=(list,k)=>list.find(e=>e[0]===k);
 // Supercover strokes remain orthogonally connected even across skipped pointer events.
 function stroke(a,b){
  const path=[a];let [x,y]=a;
  const dx=Math.abs(b[0]-x),dy=Math.abs(b[1]-y);
  let i=0,j=0;
  while(i<dx||j<dy){
   if((2*i+1)*dy<(2*j+1)*dx){x+=Math.sign(b[0]-x);i++}
   else{y+=Math.sign(b[1]-y);j++}
   path.push([x,y])
  }
  return path
 }
 function plan(items){
  const reject=reason=>({ok:false,reason});
  if(!Array.isArray(items)||items.length>961)return reject('超出地图范围');
  const cells=new Map(),doors=new Map(),ids=new Set(),roads=new Map();
  for(const e of items){
   if(!Array.isArray(e)||e.length!==3)return reject('布局数据有误');
   const [k,u,v]=e;
   if(typeof k!=='string'||!Object.prototype.hasOwnProperty.call(sizes,k)||!Number.isInteger(u)||!Number.isInteger(v))return reject('无效地块');
   if(unique(k)&&ids.has(k))return reject('不能重复摆放');
   ids.add(k);
   const [w,h]=sizes[k];
   for(let i=u;i<u+w;i++)for(let j=v;j<v+h;j++){
    if(!inside(i,j))return reject('超出可建范围');
    const id=key(i,j);
    if(cells.has(id))return reject(cells.get(id)[0]==='lane'?'这里已经铺了路':'与其他物件重叠');
    if(same([i,j],gate)&&k!=='lane')return reject('请留出小镇入口');
    cells.set(id,e)
   }
   if(shop(k))doors.set(k,[u+w,v+2]);
   if(k==='lane')roads.set(key(u,v),[u,v]);
  }
  if(!['shop0',...fields].every(k=>ids.has(k)))return reject('缺少店铺或农田');
  const free=(u,v)=>inside(u,v)&&(!cells.has(key(u,v))||roads.has(key(u,v)));
  const first=doors.get('shop0');
  if(same(first,gate))return reject('店门和小镇入口之间要留出道路');
  if(!free(...first))return reject('请为店门留出一格');
  // Dial's shortest-path algorithm. Painted tiles stay put. Only the access path
  // linking the front door to town is regenerated, with a preference for paving.
  const cost=new Map([[key(...first),0]]),prev=new Map(),q=[[first]];
  let joined=false;
  outer:for(let d=0;d<q.length;d++){
   for(const p of q[d]||[]){
    if(cost.get(key(...p))!==d)continue;
    if(same(p,gate)){joined=true;break outer}
    for(const [dx,dy] of neighbours){
     const a=p[0]+dx,b=p[1]+dy,id=key(a,b);
     if(!free(a,b))continue;
     const n=d+(roads.has(id)?1:7);
     if((cost.get(id)??Infinity)<=n)continue;
     cost.set(id,n);prev.set(id,p);if(!q[n])q[n]=[];q[n].push([a,b])
    }
   }
  }
  if(!joined)return reject('道路无法连到店门');
  for(let p=gate;p;p=prev.get(key(...p)))roads.set(key(...p),p);
  const links=[],graph=new Map();
  for(const [id,[x,y]] of roads){
   const list=[];graph.set(id,list);
   for(const [a,b] of neighbours){
    const t=roads.get(key(x+a,y+b));if(!t)continue;
    list.push(t);if(a+b>0)links.push([[x,y],t])
   }
  }
  return {ok:true,cells,doors,roads,links,graph}
 }
 function route(scene,to,from=gate){
  const todo=[from],prev=new Map([[key(...from),null]]);
  if(!to||!scene.graph.has(key(...from)))return [];
  for(const p of todo){
   if(same(p,to))break;
   for(const r of scene.graph.get(key(...p))||[]){
    if(!prev.has(key(...r))){prev.set(key(...r),p);todo.push(r)}
   }
  }
  if(!prev.has(key(...to)))return [];
  const path=[];for(let p=to;p;p=prev.get(key(...p)))path.unshift(p.map(x=>x+.5));
  return path
 }
 function initial(){
  const list=[['shop0',-6,-5],['farm',2,0],['farm1',5,0],['farm2',2,3],['farm3',5,3],
   ['bed',-5,0],['bed',0,-4],['bed',10,4],['bed',0,5],['bed',-8,-6],
   ['tree0',-9,-5],['tree1',-9,-2],['tree0',-6,4],['tree1',-3,5],['tree2',-4,7],
   ['tree2',-9,-11],['tree0',-3,-11],['tree1',1,-8],['tree0',4,-6],
   ['tree0',7,-2],['tree2',10,-2],['tree1',12,4],['tree0',12,7],['tree2',11,11],
   ['tree0',1,9],['tree1',0,13],['tree2',8,13],['tree0',-13,-10],
   ['tree2',-12,-13],['tree0',-9,-14],['tree1',-6,-14],['tree2',-1,-14],
   ['tree0',-13,-2],['tree1',-13,2],['tree1',13,10],['tree2',14,13]];
  const used=new Set();
  const paved=(...pts)=>{
   for(let i=1;i<pts.length;i++)for(const p of stroke(pts[i-1],pts[i])){
    const t=key(...p);if(!used.has(t)){list.push(['lane',...p]);used.add(t)}
   }
  };
  paved([-1,-3],[-1,2],[-10,2],[-10,-7],[-12,-7],[-12,-8],[-15,-8]);
  paved([-1,2],[9,2],[9,1],[15,1]);
  paved([4,-2],[4,8],[5,8],[5,10],[4,10],gate);
  return list
 }
 function restore(raw){return raw?.version===2&&plan(raw.items).ok?raw.items.map(e=>e.slice()):initial()}
 return {sizes,unique,shop,farm,fields,center,project,unproject,plan,route,initial,restore,objectAt,key,bounds,gate,inside,stroke,same}
})();
if(typeof module!=='undefined')module.exports=TownGrid;
