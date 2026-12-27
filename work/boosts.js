module.exports=function boosts({TYPES,wave}){
// The counters follow real removals, not the HUD's goal counts (which reset on a rush order).
const flavors=['berry','lemon','mint','blueberry'];
const boostNames={berry:'草莓爆浆',lemon:'柠檬横扫',mint:'薄荷冲天',blueberry:'蓝莓冰晶'};
const limit=12;
function absorb(s,items,spent){
 const lit=[];
 for(const key of flavors){
  if(!items[key]||spent?.has(key))continue;
  s.energy[key]+=items[key];
  if(s.energy[key]>=limit&&!s.queue.includes(key)){s.queue.push(key);lit.push(key)}
 }
 return lit;
}
function aimBoost(s,key){
 const b=s.board;
 // Only the visible primary area is previewed. Specials inside it can amplify the hit.
 const wanted=k=>(s.goals[k]||0)>(s.counts[k]||0);
 const weights=b.map((x,i)=>{
  if(x.void)return 0;
  const below=s.cargo.some(p=>i>p&&(p&7)===(i&7));
  return 1+(wanted(x.type)?2:0)+(x.kind?1:0)+(s.jam[i]||x.wall||x.ice||x.lock||s.honey[i]?2:0)+(below?1:0);
 });
 let best=null;
 const consider=(cells,i,axis)=>{
  const range=cells.filter(j=>!b[j].void);
  if(!range.length)return;
  const merit=range.reduce((n,j)=>n+weights[j],0)+((i*43+s.turns*29+s.seed)%73)/100;
  if(!best||merit>best.merit)best={range,i,axis,merit};
 };
 if(key==='berry'){
  for(let y=1;y<7;y++)for(let x=1;x<7;x++){
   const i=y*8+x;if(!b[i].void)consider([-9,-8,-7,-1,0,1,7,8,9].map(d=>d+i),i,'burst');
  }
 }else if(key==='blueberry'){
  for(const t of TYPES){
   const cells=b.flatMap((x,i)=>x.type===t&&x.kind!=='rainbow'?[i]:[]);
   if(cells.length)consider(cells,cells[cells.length>>1],'rainbow');
  }
 }else{
  const h=key==='lemon';
  for(let i=0;i<8;i++){
   const cells=Array.from({length:8},(_,j)=>h?i*8+j:j*8+i).filter(j=>!b[j].void);
   if(cells.length)consider(cells,cells[cells.length>>1],h?'h':'v');
  }
 }
 return best;
}
function takeBoost(s,spent=new Set()){
 const flavor=s.queue.find(t=>!spent.has(t));
 if(!flavor||s.energy[flavor]<limit)return null;
 const aim=aimBoost(s,flavor);if(!aim)return null;
 const step=wave(s.board,-1,-1,{power:aim},s);
 if(!step)return null;
 spent.add(flavor);s.queue.splice(s.queue.indexOf(flavor),1);s.energy[flavor]-=limit;
 if(s.energy[flavor]>=limit)s.queue.push(flavor);
 s.castCount++;
 return Object.assign(step,{flavor,aim,spent:new Set(spent),title:boostNames[flavor]});
}
return {flavors,boostNames,limit,absorb,takeBoost};
}
