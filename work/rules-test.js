const C=require('./oven'),P=require('./pantry'),assert=require('node:assert/strict');
const disk=new Map(),memory={setItem:(k,v)=>disk.set(k,v),getItem:k=>disk.get(k)},key='dessert';
const date=20261231,tomorrow=20270101;
memory.setItem(key,JSON.stringify({unlocked:12,stars:{1:2,12:3},best:{12:4500},sound:false}));
let p=P.read(memory,key,60);
assert.equal(p.unlocked,13);assert.equal(p.stock[5],2);assert(!p.sound);
P.write(memory,key,p);memory.setItem(key,'{corrupt');assert.deepEqual(P.read(memory,key),p);
assert.deepEqual(P.migrate(p),p);assert(!P.upgrade(p,1));assert(P.upgrade(p,0));
const M=P.market;assert(!M.enqueue(p,30));assert(M.enqueue(p,0,1,1));M.settle(p);P.write(memory,key,p);p=P.read(memory,key);
assert.equal(p.stock[0],1);assert.equal(p.sweets[0],1);assert(M.sale(p,0,date));assert(!M.sale(p,0,date));
assert(P.claim(p,'c',date));assert(!P.claim(p,'c',date));P.write(memory,key,p);
assert(!P.claim(P.read(memory,key),'c',date));assert(!P.claim(p,'c',tomorrow));
assert(M.enqueue(p,0,1,1));M.settle(p);assert(!M.enqueue(p,0));assert(M.sale(p,0,tomorrow));assert(P.claim(p,'c',tomorrow));
assert(!P.claim(p,'c',tomorrow));p.coins=11;assert(!P.buy(p,'paint'));assert.equal(p.coins,11);assert(P.buy(p,'0'));assert.equal(p.coins,6);
const win=i=>({id:i,score:3234,maxChain:5,specials:3});
const initial=P.free(p);P.win(p,win(1),1,tomorrow);assert.equal(P.free(p),initial);
P.win(p,win(1),3,tomorrow);assert.equal(P.free(p),initial+1);
assert(P.claim(p,'a',tomorrow));assert(P.claim(p,'pro',tomorrow));assert(!P.claim(p,'area0',tomorrow));
for(let i=2;i<=12;i++)P.win(p,win(i),2,tomorrow);
assert(P.claim(p,'area0',tomorrow));assert(!P.claim(p,'area0',tomorrow));assert.equal(p.best[12],4500);
assert(!P.buy(p,'-1'));assert(!P.buy(p,'constructor'));
const dead=Array.from({length:64},(_,i)=>({type:C.TYPES[((i>>3)*2+(i&7))%6]}));
assert.equal(C.moves(dead).length,0);const rescued=C.ensurePlayable(dead);
assert(C.moves(rescued,true).length&&!C.runs(rescued).length);
const clear=ids=>({hits:new Set(ids),made:new Map(),fired:new Set(),effects:[]});
let s=C.init(34,191);let d=C.advance(s,clear([37]),1);
assert.equal(d.from[37],26);assert.equal(d.via[37],3.45);
s=C.init(2,48);s.board[24]={void:true,type:''};d=C.advance(s,clear([56]),1);
assert(d.from[32]<0);assert.equal(d.from[16],16);
s=C.init(2,4);s.board[10]={wall:'box',hp:2,type:''};
C.advance(s,clear([9]),1);assert.equal(s.board[10].hp,1);C.advance(s,clear([9]),1);assert.equal(s.counts.box,2);
s=C.init(25,32);assert(C.afterTurn(s)>=0);assert.equal(C.afterTurn(s),-1);s.turns++;
C.advance(s,clear([s.board.findIndex(x=>x.wall==='choco')]),1);assert.equal(C.afterTurn(s),-1);
for(const id of [-3,-2,-1,0])for(let n=0;n<48;n++){
 s=C.init(id,20270101+n);assert(!C.runs(s.board).length&&C.moves(s.board,true).length);
 assert.equal(s.cargo.length,s.goals.fruit||0);assert.deepEqual(s.board,C.init(id,s.seed).board);
}
console.log('Migration, recovery, orders, chapter and calendar claims, tools, no moves, portals, blockers and event starts PASS')
