// Each junction and plot occupies a 16 × 8 ground grid. Roads and customers use the same edges.
const streetGrid={
 quay:[-8,44],bridge:[0,32],south:[0,17],west:[-15,15],east:[15,15],lane:[0,6],
 garden:[5,13],shop0:[-5,12],shop1:[6,-4],shop2:[-6,-5],shop3:[6,-19],shop4:[-5,-20],
 left:[-5,16],right:[5,16],lawn:[-3,0],bank:[3,0],north:[0,-9],gate:[0,-15],hill:[0,-29],
 fork:[-11,-1],crest:[11,0]
};
const pixel=name=>[streetGrid[name][0]*16,streetGrid[name][1]*8];
const plots=[138,110,109,115,121].map((w,j)=>[...pixel('shop'+j),w]);
const streets=['west left south right east','left shop0','right garden','south lane lawn north bank lane','lawn shop2 fork west','bank shop1 crest east','north gate hill','gate shop3','gate shop4','south bridge quay'];
const edges=streets.flatMap(s=>s.split(' ').slice(1).map((v,i)=>[s.split(' ')[i],v]));
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function streetPath(from,to){
 const todo=new Set(Object.keys(streetGrid)),dist={[from]:0},via={};
 while(todo.size){
  const u=[...todo].sort((a,b)=>(dist[a]??Infinity)-(dist[b]??Infinity))[0];todo.delete(u);
  if(u===to)break;
  for(const [a,b] of edges){
   const v=u===a?b:u===b?a:null;if(!v||!todo.has(v))continue;
   const d=dist[u]+distance(pixel(u),pixel(v));
   if(d<(dist[v]??Infinity)){dist[v]=d;via[v]=u}
  }
 }
 if(!Number.isFinite(dist[to]))throw Error('未接通道路 '+to);
 const route=[to];while(route[0]!==from)route.unshift(via[route[0]]);
 const points=route.map(pixel);
 return {route,length:dist[to],at(u){
  let d=Math.max(0,u)*dist[to];
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],len=distance(a,b);
   if(d<=len)return a.map((x,k)=>x+(b[k]-x)*d/len);
   d-=len
  }
  return points.at(-1)
 }}
}
if(typeof module!=='undefined')module.exports={plots,edges,pixel,streetPath};
