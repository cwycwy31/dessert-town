const Q=P.quests;
const siteName=j=>j===5?'河畔农田':shops[j];
function showSwipeCoach(){
 const s=state;
 if(!s||s.id!==1||s.turns||s.tool||progress.stars[1]||progress.guide.quiet||s.board[20].type!=='berry'||![26,27,29].every(i=>s.board[i].type==='berry'))return;
 clearTimeout(attention);clearTimeout(hintHandle);
 suggest(20,28);$('board').classList.add('learnSwap');
 say('把亮起的草莓向下滑，连成四颗');return true
}
