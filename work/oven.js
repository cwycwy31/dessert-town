(function(root){
'use strict';
const TYPES=['berry','lemon','mint','blueberry','candy','cookie'];
const COST={paint:14,row:22,plus:32,jar:42};
const {LEVELS,CHAPTERS,BONUS,outlines,layouts,patterns}=require('./levels');function setup(s){
 const {level:l,board:b}=s;
 s.belt=[];s.beltTurn=0;
 s.honey=Array(64).fill(0);s.cargo=[];s.portal=!!l.extra?.portal;s.tracks=[];s.spread=0;s.chocHit=false;
 for(const i of outlines[l.shape||'full'])b[i]={void:true,type:''};
 const ports=s.portal?[26,29,34,37]:[];
 for(let c=0;c<8;c++)s.tracks.push(Array.from({length:8},(_,r)=>r*8+(s.portal&&r>=4&&(c===2||c===5)?7-c:c)));
 if(!l.shape)return;
 const config={...s.goals,...l.extra},taken=new Set(ports);
 const fruitCandidates=[2,5,1,6,3,4,0,7];
 if(config.fruit)for(const c of fruitCandidates){
  const track=s.tracks[c];let last=track.findIndex(i=>b[i].void);if(last<0)last=8;
  if(last<6)continue;
  s.cargo.push(track[0]);taken.add(track[0]);if(s.cargo.length===config.fruit)break;
 }
 function places(k){
  return [...new Set([...layouts[(l.pattern+k)%6],...layouts[(l.pattern+2+k)%6],...Array.from({length:64},(_,i)=>(i*19+3)%64)])].filter(i=>!taken.has(i)&&!b[i].void);
 }
 for(const [n,key] of ['box','choco','ice','lock','jam','honey'].entries()){
  let amt=config[key];if(!amt)continue;
  const cells=places(n),layered=['box','jam','honey'].includes(key),cnt=key==='ice'&&config.frost?Math.ceil(amt*.7):layered&&amt>7?Math.ceil(amt*.65):amt;
  for(let j=0;j<cnt;j++){
   const i=cells[j];if(i==null)throw Error('配置过满 '+l.id);
   const hp=j<amt-cnt?2:1;taken.add(i);
   if(key==='jam'||key==='honey')s[key][i]=hp;
   else if(key==='box'||key==='choco')b[i]={wall:key,hp,type:''};
   else b[i][key]=hp;
  }
 }
 if(config.belt){
  // Choose a continuous ring, clear of inactive cells and portal mouths.
  for(let width=6;width>=3&&!s.belt.length;width--){
   for(const r of [2,4,1,5,3,0,6]){
    for(let c=1;c+width<=7;c++){
     const top=Array.from({length:width},(_,k)=>r*8+c+k),ring=top.concat(top.map(i=>i+8).reverse());
     if(ring.every(i=>!fixed(b[i])&&!ports.includes(i))){s.belt=ring;break}
    }
    if(s.belt.length)break;
   }
  }
 }
}
function shiftBelt(s){
 if(!s.belt.length||s.beltTurn===s.turns)return false;
 s.beltTurn=s.turns;
 if(s.belt.some(i=>fixed(s.board[i])))return false;
 const ring=s.belt.map(i=>s.board[i]);ring.unshift(ring.pop());
 s.belt.forEach((i,n)=>{s.board[i]=ring[n]});return true;
}
function neighbors(i){return [i-8,i+8,i-1,i+1].filter(j=>j>=0&&j<64&&Math.abs((j&7)-(i&7))<=1)}
function damage(s,w,count){
 const adjacent=new Set(w.hits);for(const i of w.hits)for(const j of neighbors(i))adjacent.add(j);
 w.fixed=new Set();w.broken=[];
 for(const i of adjacent){
  const x=s.board[i];if(!x||x.void)continue;
  if(x.wall){
   count(x.wall);if(x.wall==='choco')s.chocHit=true;
   if(--x.hp===0){w.hits.add(i);w.broken.push(i)}
   else w.fixed.add(i);
  }
  if(x.ice>1){x.ice--;count('ice');w.fixed.add(i);w.broken.push(i)}
  else if((x.lock&&w.hits.has(i))||x.ice){count(x.lock?'lock':'ice');delete x.ice;delete x.lock;w.broken.push(i)}
  if(s.honey[i]){s.honey[i]--;count('honey');w.broken.push(i)}
 }
}
function fall(s,b,from,moved,count,w){
 const via={},out=[];
 for(const path of s.tracks){
  let part=[];
  const compact=()=>{
   if(!part.length)return;
   let wr=part.length-1;
   for(let j=wr;j>=0;j--){
    const i=part[j];if(!b[i])continue;
    const target=part[wr--];if(i!==target){
     b[target]=b[i];b[i]=null;from[target]=i;moved.push(target);
     if((i&7)!==(target&7))via[target]=3.45;
    }
   }
   const empty=wr+1;
   for(let j=0;j<empty;j++){
    const i=part[j];b[i]={type:TYPES[Math.floor(s.random()*6)]};
    from[i]=(j-empty)*8+(i&7);if(part[0]>=8)via[i]=(part[0]>>3)-.78;
    if(s.portal&&(i>>3)>=4&&((i&7)===2||(i&7)===5))via[i]=3.45;moved.push(i);
   }
   part=[];
  };
  for(const i of path){
   if(b[i]&&fixed(b[i]))compact();else part.push(i)
  }compact();
  const cargo=s.cargo.find(i=>path.includes(i));if(cargo===undefined)continue;
  const j=path.indexOf(cargo);
  let end=j;while(end<7&&!b[path[end+1]].void)end++;
  let steps=path.slice(j,end+1).filter(i=>w.hits.has(i)&&!w.fixed.has(i)).length;
  let k=j;while(steps>0&&k<end&&!fixed(b[path[k+1]])){k++;steps--}
  if(k===end)count('fruit');else out.push(path[k]);
 }
 s.cargo=out;return via;
}
function afterTurn(s){
 const b=s.board;let spread=-1;
 if(!s.chocHit&&s.turns!==s.lastSpread&&s.spread<6){
  const options=[];
  b.forEach((x,i)=>{if(x.wall==='choco')for(const j of neighbors(i)){
   if(!fixed(b[j])&&!b[j].kind&&!s.jam[j]&&!s.honey[j]&&!s.cargo.includes(j)&&!s.belt.includes(j))options.push(j)
  }});
  if(options.length){spread=options[Math.floor(s.random()*options.length)];b[spread]={wall:'choco',type:'',hp:1};s.spread++}
 }
 s.chocHit=false;s.lastSpread=s.turns;return spread;
}


const DAILY={id:0,moves:0,name:'每日冲刺',goals:{berry:6},goalType:'berry'};
const ENDLESS={...DAILY,id:-2,name:'无限烘焙'};
function eventLevel(seed){const l=LEVELS[12+seed%24];return {...l,id:-3,moves:l.moves+1}}
function rng(seed){let s=seed>>>0;return()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
const at=(r,c)=>r*8+c, row=i=>i>>3, col=i=>i&7;
const pair=(a,b)=>Math.abs(row(a)-row(b))+Math.abs(col(a)-col(b))===1;
function swap(b,i,j){[b[i],b[j]]=[b[j],b[i]]}
const color=x=>!x||x.ice>1||x.void||x.wall||x.kind==='rainbow'?'':x.type;
const solid=x=>!!(x?.void||x?.wall);
const fixed=x=>solid(x)||x?.ice>0||x?.lock>0;
function square(b,i){
 if(i<0||row(i)>=7||col(i)===7)return false;
 const t=color(b[i]);return t&&color(b[i+1])===t&&color(b[i+8])===t&&color(b[i+9])===t;
}
function createBoard(random){
 const b=[];
 for(let i=0;i<64;i++){
  const opts=TYPES.filter(t=>!((i>=16&&b[i-8].type===t&&b[i-16].type===t)||(col(i)>1&&b[i-1].type===t&&b[i-2].type===t)||(i>=9&&col(i)&&b[i-1].type===t&&b[i-8].type===t&&b[i-9].type===t)));
  const t=opts[Math.floor(random()*opts.length)];
  b.push({type:t});
 }
 return b;
}
function runs(b){
 const all=[];
 for(const step of [1,8])for(let l=0;l<8;l++){
  let start=0,last='',offset=step===1?l*8:l;
  for(let k=0;k<=8;k++){
   const t=k===8?'':color(b[offset+k*step]);if(last===t)continue;
   if(last&&k-start>=3)all.push({axis:step===1?'h':'v',ids:Array.from({length:k-start},(_,j)=>offset+(start+j)*step)});
   start=k;last=t;
  }
 }
 for(let i=0;i<55;i++)if(square(b,i))all.push({axis:'sq',ids:[i,i+1,i+8,i+9]});
 return all;
}
function forms(b,i){
 const t=color(b[i]);if(!t)return false;
 const c=col(i),r=row(i),eq=j=>color(b[j])===t;
 if(square(b,i)||c&&square(b,i-1)||square(b,i-8)||c&&square(b,i-9))return true;
 return (c>=2&&eq(i-1)&&eq(i-2))||(c<=5&&eq(i+1)&&eq(i+2))||(c>0&&c<7&&eq(i-1)&&eq(i+1))||
 (r>=2&&eq(i-8)&&eq(i-16))||(r<=5&&eq(i+8)&&eq(i+16))||(r>0&&r<7&&eq(i-8)&&eq(i+8));
}
function moves(b,one=false){
 const res=[];
 for(let a=0;a<64;a++){
  if(fixed(b[a]))continue;
  if(b[a].kind){res.push([a,a]);if(one)return res}
  for(const z of [a+1,a+8]){
   if(z>=64||!pair(a,z)||fixed(b[z]))continue;
   let ok=b[a].kind||b[z].kind;
   if(!ok&&b[a].type!==b[z].type){swap(b,a,z);ok=forms(b,a)||forms(b,z);swap(b,a,z)}
   if(ok){res.push([a,z]);if(one)return res}
  }
 }
 return res;
}
function ensurePlayable(b,random=Math.random){
 if(!runs(b).length&&moves(b,true).length)return b;
 const open=b.map((x,i)=>fixed(x)?-1:i).filter(i=>i>=0);
 for(let n=0;n<56;n++){
  const tmp=b.slice();for(let i=open.length-1;i>0;i--)swap(tmp,open[i],open[Math.floor(random()*(i+1))]);
  if(!runs(tmp).length&&moves(tmp,true).length)return tmp;
 }
 for(let i=0;i<64;i++){
  const tmp=createBoard(random).map((x,j)=>fixed(b[j])?b[j]:x);
  if(!runs(tmp).length&&moves(tmp,true).length)return tmp;
 }
 const tmp=createBoard(rng(333)).map((x,i)=>solid(b[i])?b[i]:{...b[i],type:x.type});
 if(!moves(tmp,true).length&&open.length)tmp[open[0]].kind='butterfly';
 return tmp;
}
function init(id,seed){
 const level=id===-3?eventLevel(seed):id===-2?ENDLESS:id===-1?BONUS:id>0?LEVELS[id-1]:DAILY,random=rng(seed);
 let board=createBoard(random);
 // A visible strawberry four in the first order, with no pre-existing match.
 if(id===1){
  for(let k=0;k<100;k++){
   for(const i of [26,27,29,20])board[i]={type:'berry'};
   board[28]={type:'candy'};
   if(!runs(board).length){
    swap(board,20,28);const trial=runs(board);swap(board,20,28);
    if(trial.length===1&&trial[0].ids.length===4)break;
   }
   board=createBoard(random);
  }
 }
 board=ensurePlayable(board,random);
 const jam=Array(64).fill(0),p=patterns[id];
 if(p)for(let i=0;i<level.goals.jam;i++)jam[p[i%p.length]]++;
 const s={id,level,board,jam,seed,random,goals:{...level.goals},counts:{},moves:level.moves,score:0,heat:0,used:new Set(),maxChain:0,orders:0,turns:0,specials:0};setup(s);s.board=ensurePlayable(s.board,s.random);return s;
}
// Inspect the post-swap board. All wave targets are a set so overlapping effects score only once.
function wave(b,a=-1,z=-1,force=null,s=null){
 const lines=runs(b),hits=new Set(),made=new Map(),fired=new Set(),effects=[];
 const A=b[a],Z=b[z];let title='';
 const add=i=>{if(b[i]&&!b[i].void)hits.add(i)};
 const place=(i,kind,orientation)=>made.set(i,{kind,type:b[i].type,orientation});
 const where=ids=>[z,a,ids[Math.floor(ids.length/2)],...ids].find(i=>ids.includes(i)&&!b[i].kind&&!made.has(i));
 for(const line of lines)line.ids.forEach(add);
 for(const line of lines)if(line.ids.length>=5){const i=where(line.ids);if(i!=null)place(i,'rainbow')}
 for(const h of lines)for(const v of lines){
  if(h.axis!=='h'||v.axis!=='v'||h.ids.length>=5||v.ids.length>=5)continue;
  const i=h.ids.find(i=>v.ids.includes(i));
  if(i!=null&&!b[i].kind&&!made.has(i))place(i,'bomb');
 }
 for(const line of lines)if(line.axis==='sq'&&!line.ids.some(i=>made.has(i))){
  const i=where(line.ids);if(i!=null)place(i,'butterfly');
 }
 for(const line of lines)if(line.axis!=='sq'&&line.ids.length===4&&!line.ids.some(i=>made.has(i))){
  const i=where(line.ids);if(i!=null)place(i,'stripe',line.axis);
 }
 function ray(i,axis,w=0){
  effects.push({i,axis,w});
  for(let j=0;j<64;j++)if(Math.abs(axis==='h'?row(j)-row(i):col(j)-col(i))<=w)add(j);
 }
 function blast(i,w){
  effects.push({i,axis:'burst',w});
  for(let j=0;j<64;j++)if(Math.abs(row(j)-row(i))<=w&&Math.abs(col(j)-col(i))<=w)add(j);
 }
 function every(t){for(let j=0;j<64;j++)if(b[j].type===t)add(j)}
 function dominant(){const freq={};for(const x of b)freq[x.type]=(freq[x.type]||0)+1;return TYPES.reduce((x,y)=>(freq[x]||0)>=(freq[y]||0)?x:y)}
 const landed=new Set();
 function flutter(i,n,payload=null){
  for(let f=0;f<n;f++){
   let best=-1,highest=-Infinity;
   b.forEach((x,k)=>{
    if(x.void||landed.has(k)||hits.has(k)||i===k)return;
    const wanted=t=>s&&s.goals[t]>(s.counts[t]||0);
    const score=(wanted(x.type)?80:0)+(wanted('jam')&&s.jam[k]?115+s.jam[k]:0)+(x.wall||x.lock||x.ice||s?.honey?.[k]?105:0)+(x.kind?25:0)+(s?.cargo?.includes(k-8)?120:0)+((k*19+i*7)%64)/64;
    if(score>highest){highest=score;best=k}
   });
   if(best<0)break;
   landed.add(best);add(best);effects.push({i,axis:'fly',to:best});
   if(payload==='stripe')ray(best,f%2?'v':'h');if(payload==='bomb')blast(best,1);
  }
 }
 function fire(i,x,focus){
  if(x.kind==='butterfly')flutter(i,2);
  if(x.kind==='stripe')ray(i,x.orientation);
  if(x.kind==='bomb')blast(i,2);
  if(x.kind==='rainbow'){every(focus||dominant());effects.push({i,axis:'rainbow'})}
 }
 if(force){
  if(force.power){const {range,i,axis}=force.power;range.forEach(add);effects.push({i,axis,w:axis==='burst'?1:0})}
  if(force.salute)for(const i of force.salute)add(i);
  if(force.tool==='row')ray(force.i,'h');
  if(force.tool==='jar'){every(b[force.i].type);effects.push({i:force.i,axis:'rainbow'})}
 }
 if(a>=0&&z>=0&&(A.kind||Z.kind)){
  if(a!==z&&A.kind&&Z.kind){
   add(a);add(z);fired.add(a);fired.add(z);
   if(A.kind==='butterfly'||Z.kind==='butterfly'){
    const other=A.kind==='butterfly'?Z:A;
    const count={butterfly:6,rainbow:10,stripe:2,bomb:2}[other.kind];
    title={butterfly:'蝶群齐飞',rainbow:'彩虹蝶舞',stripe:'飞行条纹',bomb:'飞行蛋糕'}[other.kind];
    flutter(z,count,other.kind);
   }else if(A.kind==='rainbow'&&Z.kind==='rainbow'){title='彩虹全消';for(let j=0;j<64;j++)add(j);effects.push({i:z,axis:'rainbow'})}
   else if(A.kind==='rainbow'||Z.kind==='rainbow'){
    const other=A.kind==='rainbow'?Z:A;
    title='彩虹连爆';effects.push({i:z,axis:'rainbow'});
    b.forEach((x,i)=>{if(x.type===other.type){add(i);fire(i,other)}});
   }else if(A.kind==='bomb'&&Z.kind==='bomb'){blast(z,3);title='巨型爆破'}
   else{const w=A.kind==='bomb'||Z.kind==='bomb'?1:0;ray(z,'h',w);ray(z,'v',w);title=w?'三重十字':'十字连消'}
  }else{
   const i=Z.kind?z:a;
   add(i);fired.add(i);fire(i,b[i],a===z?null:b[i===a?z:a].type);
  }
 }
 for(const i of hits)if(b[i].kind&&!fired.has(i)){fired.add(i);fire(i,b[i])}
 if(!hits.size)return null;
 if(!title&&made.size)title=Array.from(made.values()).some(x=>x.kind==='rainbow')?'五连彩虹糖':Array.from(made.values()).some(x=>x.kind==='bomb')?'爆浆蛋糕':Array.from(made.values()).some(x=>x.kind==='butterfly')?'甜心蝴蝶':'四连条纹糖';
 if(!title&&fired.size>1)title='连环引爆 × '+fired.size;
 return {hits,made,fired,effects,title};
}
function advance(s,w,depth){
 const b=s.board.slice(),from=Array.from({length:64},(_,i)=>i),moved=[];
 let n=0,jams=0,bonus=0;
 const count=(t,k=1)=>{s.counts[t]=(s.counts[t]||0)+k};
 damage(s,w,count);for(const k of w.fixed)w.hits.delete(k);
 for(const i of w.hits){
  if(s.jam[i]>0){s.jam[i]--;jams++;count('jam')}
  if(w.made.has(i)){b[i]=w.made.get(i);count('bake');s.specials++;continue}
  const t=b[i].type;if(t)count(t);b[i]=null;n++;
 }
 if(!s.id||s.id===-2){
  const t=Object.keys(s.goals)[0];if((s.counts[t]||0)>=s.goals[t]){
   s.orders++;bonus=400+100*Math.min(6,s.orders);s.counts={};s.goals={[TYPES[s.orders%6]]:6+Math.min(5,s.orders)};
  }
 }
 const delta=(n*10+35*jams+50*w.made.size+30*w.fired.size)*Math.min(depth,5)+bonus;
 s.heat=Math.min(50,s.heat+n);s.score+=delta;s.maxChain=Math.max(depth,s.maxChain);
 const via=fall(s,b,from,moved,count,w);
 s.board=b;
 return {from,moved,delta,n,jams,bonus,via};
}
// Build the victory show without advancing the live board or its random stream.
function encore(s){
 if(s.id<=0||!completed(s)||s.moves<=0)return null;
 const board=s.board.map(x=>({...x})),open=[];
 for(let i=0;i<64;i++)if(!fixed(board[i]))open.push(i);
 const sortKey=i=>(i*29+(s.seed&63))%64;
 open.sort((i,j)=>Number(!!board[i].kind)-Number(!!board[j].kind)||sortKey(i)-sortKey(j));
 const ids=open.slice(0,s.moves);
 ids.forEach((i,n)=>{if(!board[i].kind)board[i]={type:board[i].type,kind:n%4===3?'bomb':'stripe',orientation:n%2?'v':'h'}});
 const w=wave(board,-1,-1,{salute:ids},s);
 const bonus=100*s.moves+(w?w.hits.size*10:0);
 return {ids,board,w,bonus};
}
function completed(s){return s.id!==0&&s.id!==-2&&Object.entries(s.goals).every(([t,n])=>(s.counts[t]||0)>=n)}
// Evaluate potential and earned stars against the original move budget, even after +3.
function starStatus(s){
 if(s.id<=0)return null;
 const two=Math.ceil(s.level.moves*.12),three=Math.ceil(s.level.moves*.32);
 const potential=s.moves>=three?3:s.moves>=two?2:1;
 const reserve=[0,0,two,three][potential];
 return {two,three,potential,budget:Math.max(0,s.moves-reserve),earned:completed(s)?potential:0}
}
function rating(s,w){
 let val=w.hits.size*1.35+w.made.size*13;
 const collected={};let jam=0;
 for(const i of w.hits){
   if(s.jam[i]){jam++;val+=s.jam[i]*6+(row(i)===0||row(i)===7||col(i)===0||col(i)===7?3:0)}
   for(const j of [i,...neighbors(i)]){const x=s.board[j];if(x.wall||x.ice||s.honey[j])val+=4;if(x.lock&&j===i)val+=17}
   if(s.cargo.some(p=>(i&7)===(p&7)&&i>=p))val+=12;
   if(!w.made.has(i)){const t=s.board[i].type;collected[t]=(collected[t]||0)+1}
 }
 for(const [t,g] of Object.entries(s.goals)){
   const amt=t==='jam'?jam:t==='bake'?w.made.size:(collected[t]||0);
   val+=Math.min(amt,Math.max(0,g-(s.counts[t]||0)))*(t==='jam'?9:t==='bake'?17:5);
 }
 return val;
}
function ranked(s){
 return moves(s.board).map(([a,b])=>{
  swap(s.board,a,b);const w=wave(s.board,a,b,null,s);const value=rating(s,w);swap(s.board,a,b);
  return {a,b,value};
 }).sort((a,b)=>b.value-a.value);
}
const api={starStatus,shiftBelt,encore,ENDLESS,eventLevel,afterTurn,BONUS,TYPES,LEVELS,CHAPTERS,DAILY,COST,init,ranked,advance,runs,completed,moves,swap,wave,ensurePlayable,pair,createBoard,fixed,solid};
if(typeof module!=='undefined')module.exports=api;else root.DessertCore=api;
})(globalThis);
