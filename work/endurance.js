const C=require('./oven'),assert=require('node:assert/strict'),fs=require('fs');
let rows=[],passed=0;
for(let id=1;id<=60;id++){
 let wins=0,turns=0,max=0;
 for(let trial=1;trial<=Number(process.argv[2]||25);trial++){
  const s=C.init(id,trial*3577+id);
  assert(!C.runs(s.board).length&&C.moves(s.board,true).length);assert(s.cargo.length===(s.goals.fruit||0));
  while(s.moves>0&&!C.completed(s)){
   let w;
   if(s.moves<=2&&s.heat>=32&&!s.used.has('plus')){s.moves+=3;s.heat-=32;s.used.add('plus')}
   if(s.heat>=42&&s.moves<=7&&!s.used.has('jar')){
    const target=C.TYPES.find(t=>(s.goals[t]||0)>(s.counts[t]||0));let value=-1;
    for(const t of C.TYPES){const i=s.board.findIndex(x=>!C.fixed(x)&&x.type===t);if(i<0)continue;
     const q=C.wave(s.board,-1,-1,{tool:'jar',i},s),v=[...q.hits].reduce((n,j)=>n+1+(s.board[j].type===target?4:0)+(s.jam[j]||s.board[j].lock?14:0),0);if(v>value){value=v;w=q}}
    s.used.add('jar');s.heat-=42;
   }else{
    const q=C.ranked(s)[0];assert(q);C.swap(s.board,q.a,q.b);w=C.wave(s.board,q.a,q.b,null,s);s.moves--;s.turns++;
   }
   assert(w);const spent=new Set();for(let d=1;w;d++){
    assert(d<=32);const before=s.board.slice(),v=C.advance(s,w,d);assert(s.board.length===64&&s.board.every(Boolean));assert.equal(new Set(v.from.filter(i=>i>=0)).size,v.from.filter(i=>i>=0).length);
    for(const i of v.moved)if(v.via[i]==null)assert.equal(v.from[i]&7,i&7);
    w=C.wave(s.board,-1,-1,null,s);if(!w&&C.shiftBelt(s))w=C.wave(s.board,-1,-1,null,s);
    if(!w&&d<32&&s.queue.length)w=C.takeBoost(s,spent)
    max=Math.max(max,d)
   }
   C.afterTurn(s);s.board=C.ensurePlayable(s.board,s.random);
   assert(!C.runs(s.board).length&&C.moves(s.board,true).length)
  }
  if(C.completed(s)){wins++;turns+=s.turns}
 }
 if(wins)passed++;rows.push([id,wins,Math.round(turns/Math.max(1,wins)),max]);if(id%12===0)console.log(id,'wins',rows.slice(-12).map(x=>x[1]).join(','));
}
console.log('Levels solved:',passed);
fs.writeFileSync('work/qa/levels.json',JSON.stringify(rows));

