const C=require("./oven"),assert=require("node:assert/strict");
const N=64,IDS=Array.from({length:60},(_,i)=>i+1),SEEDS=[1,2026,0x5eed];
const LEVELS=Array.isArray(C.LEVELS)?C.LEVELS:Object.values(C.LEVELS);
assert.equal(LEVELS.length,60,"C.LEVELS must contain 60 levels");
const lids=LEVELS.map(l=>l&&l.id);
if(lids.some(x=>x!==undefined)) assert.deepEqual(lids.slice().sort((a,b)=>a-b),IDS,"level ids");
const entries=o=>o instanceof Map?[...o.entries()]:Object.entries(o);
const clone=o=>o instanceof Map?new Map(o):{...o};
const put=(o,k,v)=>{if(o instanceof Map)o.set(k,v);else o[k]=v;};
function filled(b,msg){
  assert(Array.isArray(b)&&b.length===N,`${msg}: board length`);
  for(let i=0;i<N;i++) assert(b[i]!==null&&b[i]!==undefined,`${msg}: hole at ${i}`);
}
function checkSwap(b,m,msg){
  const [a,d]=m,cp=b.slice(),before=b.slice();
  C.swap(cp,a,d);
  assert.equal(cp.length,N,`${msg}: swap length`);
  if(a===d) assert.deepEqual(cp,b,`${msg}: self swap`);
  else{
    assert.deepEqual(cp[a],b[d],`${msg}: swap target ${a}`);
    assert.deepEqual(cp[d],b[a],`${msg}: swap target ${d}`);
    for(let i=0;i<N;i++) if(i!==a&&i!==d) assert.deepEqual(cp[i],b[i],`${msg}: swap touched ${i}`);
  }
  assert.deepEqual(b,before,`${msg}: swap changed source array`);
}
function checkOpening(s,msg){
  assert(s&&typeof s==="object",`${msg}: state`);
  filled(s.board,msg);
  assert(s.goals&&typeof s.goals==="object",`${msg}: goals`);
  const ge=entries(s.goals);
  assert(ge.length>0,`${msg}: goals empty`);
  for(const [k,g] of ge) assert(Number.isInteger(g)&&g>0,`${msg}: goal ${String(k)}`);
  assert(s.counts&&typeof s.counts==="object",`${msg}: counts`);
  assert.equal(entries(s.counts).length,0,`${msg}: counts not empty`);
  assert.equal(C.completed(s),false,`${msg}: completed at start`);
  const r=C.runs(s.board);
  assert(Array.isArray(r)&&r.length===0,`${msg}: opening runs`);
  assert.equal(C.wave(s.board,-1,-1,null,s),null,`${msg}: opening chain`);
}
function legalMoves(s,msg){
  const ms=C.moves(s.board);
  assert(Array.isArray(ms)&&ms.length>0,`${msg}: no legal moves`);
  for(const m of ms){
    assert(Array.isArray(m)&&m.length===2,`${msg}: bad move`);
    const [a,b]=m;
    assert(Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&a<N&&b>=0&&b<N,`${msg}: move range ${m}`);
  }
  return ms;
}
function checkAdvance(info,msg){
  assert(info&&typeof info==="object",`${msg}: advance result`);
  assert(Array.isArray(info.from)&&info.from.length===N,`${msg}: from length`);
  assert(Array.isArray(info.moved),`${msg}: moved array`);
  assert(info.via&&typeof info.via==="object",`${msg}: via`);
  if(Array.isArray(info.via)) assert.equal(info.via.length,N,`${msg}: via length`);
  for(let i=0;i<N;i++){
    const f=info.from[i];
    assert(Number.isInteger(f)&&f<N,`${msg}: from[${i}]`);
  }
  const seen=new Set();
  for(const j of info.moved){
    assert(Number.isInteger(j)&&j>=0&&j<N,`${msg}: moved ${j}`);
    assert(!seen.has(j),`${msg}: duplicate moved ${j}`);
    seen.add(j);
  }
}
function checkCompleted(s,msg){
  const saved=s.counts,base=clone(s.goals);
  s.counts=base;
  assert.equal(C.completed(s),true,`${msg}: all goals complete`);
  for(const [k,g] of entries(s.goals)){
    const c=clone(base);
    put(c,k,g-1);
    s.counts=c;
    assert.equal(C.completed(s),false,`${msg}: goal ${String(k)} one short`);
  }
  s.counts=saved;
}
let states=0,checkedMoves=0,rounds=0;
for(const id of IDS) for(const seed of SEEDS){
  const msg=`level ${id} seed ${seed}`;
  const s=C.init(id,seed),twin=C.init(id,seed);
  checkOpening(s,msg);
  assert.deepEqual(s.board,twin.board,`${msg}: deterministic board`);
  assert.deepEqual(s.goals,twin.goals,`${msg}: deterministic goals`);
  assert.equal(entries(twin.counts).length,0,`${msg}: deterministic counts`);
  states++;
  const ms=legalMoves(s,msg);
  checkedMoves+=ms.length;
  checkSwap(s.board,ms.find(m=>m[0]!==m[1])||ms[0],msg);
  const ordered=ms.slice().sort((x,y)=>(x[0]===x[1]?1:0)-(y[0]===y[1]?1:0));
  let pick=null,fallback=null;
  for(const m of ordered){
    const b=s.board.slice();
    C.swap(b,m[0],m[1]);
    const r=C.runs(b);
    assert(Array.isArray(r),`${msg}: runs must be an array`);
    const probe={...s,board:b,counts:clone(s.counts)};
    const w=C.wave(probe.board,m[0],m[1],null,probe);
    assert(w,`${msg}: legal move ${m} produced no wave`);
    if(!fallback) fallback=m;
    if(!pick&&m[0]!==m[1]&&r.length>0) pick=m;
  }
  pick=pick||fallback;
  C.swap(s.board,pick[0],pick[1]);
  let w=C.wave(s.board,pick[0],pick[1],null,s);
  assert(w,`${msg}: initial clear`);
  for(let depth=0;w;depth++){
    assert(depth<32,`${msg}: chain exceeds 32`);
    const info=C.advance(s,w,depth);
    filled(s.board,`${msg} depth ${depth}`);
    checkAdvance(info,`${msg} depth ${depth}`);
    rounds++;
    w=C.wave(s.board,-1,-1,null,s);
  }
  assert.equal(w,null,`${msg}: chain ended without null`);
  checkCompleted(s,msg);
}
console.log(`OK: ${IDS.length} levels x ${SEEDS.length} seeds, ${states} openings, ${checkedMoves} moves, ${rounds} chain steps`);
