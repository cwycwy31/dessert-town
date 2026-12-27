// Five-in-a-row focus and victory fireworks share the board's coordinate system.
function prism(s,w,i){
 const [r,c]=xy(i),dur=s.id===0?245:515;
 pop(4);vibe(12);
 const ring=elt($('fx'),'prism',(c+.5)*12.5,(r+.5)*12.5);
 animate(ring,[{scale:.1,opacity:0},{scale:.75,opacity:.88,offset:.42},{scale:1.5,rotate:'160deg',opacity:0}],dur);
 for(const j of [...w.hits].filter(j=>s.lastBoard[j].type===s.lastBoard[i].type).slice(0,8)){
  const [y,x]=xy(j),a=elt($('fx'),'sparkLine',(x+.5)*12.5,(y+.5)*12.5,'✦');
  animate(a,[{scale:1},{left:(c+.5)*12.5+'%',top:(r+.5)*12.5+'%',scale:1.7,opacity:.2}],dur*.79)
 }
}
async function playEncore(s,plan){
 const {ids,board,w,bonus}=plan;
 if(lowMotion.matches||!w){scoreRoll(s.score);return}
 const skip=$('skipEncore');
 let end,done=false;
 const skipped=new Promise(resolve=>end=resolve);
 skip.hidden=false;skip.onclick=()=>{done=true;end()};
 const pause=ms=>Promise.race([wait(ms),skipped]);
 say('余步庆典 · '+s.moves+' 步化作礼花');
 const label=elt($('fx'),'encoreBanner',50,46,'甜蜜收官！');
 animate(label,[{scale:.45,opacity:.1},{scale:1.1,opacity:1,offset:.25},{scale:1,offset:.7},{scale:1.12,opacity:0}],540);
 const step=Math.min(90,650/ids.length);
 pop(4);
 const start=performance.now();

 for(let n=0;n<ids.length;n++){
  if(n>0)await pause(Math.max(0,start+n*step-performance.now()));
  if(state!==s)return;
  if(done)break;
  $('moves').textContent=Math.max(0,s.moves-n-1);
  const i=ids[n],el=makePiece(board[i],i);
  s.grid[i].remove();s.grid[i]=el;
  el.firstElementChild.animate([{scale:.8,filter:'brightness(2)'},{scale:1.16,offset:.7},{scale:1}],{duration:190});
  if(n%3===1)pop(1,Math.min(5,n));
 }
 await pause(265);if(state!==s)return;
 $('moves').textContent=0;scoreRoll(s.score);
 if(!done){
  s.lastBoard=board;
  w.title='余步奖励 +'+fmt(bonus);
  flash(w,s,{delta:bonus,bonus:0},2);
  for(const i of w.hits)s.grid[i].classList.add('popping');
  pop(2);vibe(25);await pause(480);if(state!==s)return
 }
 skip.hidden=true;skip.onclick=null;
 $('fx').replaceChildren();renderBoard();$('moves').textContent=0;say('烘焙完成 · 余步奖励 +'+fmt(bonus));
}
