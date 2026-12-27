// Companion reactions are visual only. No board mutations or automatic powers.
let restTimer,smileTimer,gulpTimer;
function resetImpact(){
 clearTimeout(restTimer);clearTimeout(smileTimer);clearTimeout(gulpTimer);
 for(const n of [$('helper'),$('helperAura'),$('streak'),$('partner')])n.getAnimations?.().forEach(a=>a.cancel());
 $('partner').className='';$('partner').removeAttribute('style');$('helperAura').replaceChildren();
}
function setStreak(s,n){
 const tag=$('streak');
 tag.hidden=n<2;
 if(n<2)return;
 tag.querySelector('b').textContent='×'+n;
 tag.className=n>=7?'magical':n>=4?'blazing':n>=2?'lively':'';
 if(n>1&&!lowMotion.matches)tag.animate([{scale:.77,rotate:'6deg'},{scale:1.13,rotate:'-4deg',offset:.34},{scale:1,rotate:'0deg'}],{duration:320});
}
function settleCompanion(s,depth){
 clearTimeout(restTimer);
 restTimer=setTimeout(()=>{
  if(state!==s||s.locked||s.finished)return;
  setStreak(s,0);$('partner').className='';
 },depth>=2?1750:820);
}
function react(s,w,d,depth){
 clearTimeout(restTimer);clearTimeout(smileTimer);clearTimeout(gulpTimer);
 setStreak(s,depth);
 const stage=$('partner'),hue=hues[hitColor(w,s)];
 stage.style.setProperty('--pulse',hue);
 if(lowMotion.matches){stage.className=depth>1?'delighted':'';return}
 const strong=w.effects.length>0||depth>=3,hero=$('helper').firstElementChild;
 const lift=Math.min(strong?7:4,Math.max(1,Math.floor((stage.clientHeight-hero.clientHeight)/2-3)));
 if(hero)hero.animate([{translate:'0 0',scale:'1 1'},{translate:'0 3px',scale:'1.1 .88',offset:.15},{translate:'0 '+(-lift)+'px',scale:'.96 1.09',rotate:(depth%2?6:-6)+'deg',offset:.51},{translate:'0 0',scale:'1 1'}],{duration:310});
 if(depth>=2||strong){
  const ring=elt($('helperAura'),'hugWave',50,50);
  ring.style.color=hue;
  animate(ring,[{scale:.42,opacity:1},{scale:1,opacity:.76,offset:.48},{scale:1.38,opacity:0}],430);
  for(let i=0;i<(strong?6:3);i++){
   const k=elt($('helperAura'),'heartChip',50,50,i%2?'✦':'♥');
   k.style.color=i%2?'#fff9aa':hue;
   const dx=(i%2?1:-1)*(37+Math.random()*23),dy=(Math.random()*68-48);
   animate(k,[{transform:'scale(.25)',opacity:.5},{transform:'translate('+dx+'px,'+dy+'px) scale(1.15)',opacity:1,offset:.5},{transform:'translate('+dx*1.17+'px,'+(dy-20)+'px)',opacity:0}],510,i*16);
  }
 }
 gulpTimer=setTimeout(()=>{
  if(state!==s||s.finished)return;
  stage.className=depth>2?'delighted':'munch';
  if(depth>1)tapSound('gulp',depth);
  hero?.animate([{scale:1},{scale:'1.14 .82',offset:.36},{scale:1}],{duration:205});
 },315);
 smileTimer=setTimeout(()=>{if(state===s&&!s.finished)stage.className=''},860);
}
