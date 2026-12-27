// Partner UI. Gates are on the same resolve path as board cascades, with no parallel board writes.
const flavorText={berry:'炸开目标附近的 3×3',lemon:'横扫一整行',mint:'冲开一整列',blueberry:'冻结并清除一种颜色'};
let restTimer,smileTimer,gulpTimer;
function resetImpact(){
 clearTimeout(restTimer);clearTimeout(smileTimer);clearTimeout(gulpTimer);
 for(const n of [$('helper'),$('helperAura'),$('streak'),$('partner')])n.getAnimations?.().forEach(a=>a.cancel());
 $('partner').className='';$('partner').removeAttribute('style');$('helperAura').replaceChildren();
}
function buildMeters(){
 const bar=$('meters');
 bar.innerHTML=C.flavors.map(t=>'<button class="tank" data-jar="'+t+'" style="--juice:'+hues[t]+'">'+image(t)+'<span><b>0</b>/12</span><i><em></em></i></button>').join('');
 $('streak').innerHTML='<small>最高连击</small><b>× 0</b>';
 refreshMeters(state);
}
function refreshMeters(s){
 for(const el of $('meters').children){
  const t=el.dataset.jar,n=s.energy[t];
  el.querySelector('b').textContent=Math.min(12,n);
  el.querySelector('em').style.width=Math.min(100,100*n/C.limit)+'%';
  el.classList.toggle('charged',n>=12);
  if(n>12)el.dataset.extra='+'+(n-12);else delete el.dataset.extra;
  el.setAttribute('aria-label',C.boostNames[t]+'，已收集 '+n+' 颗，点按查看规则');
 }
}
$('meters').onclick=e=>{
 if(!ready()||!e.target.closest('[data-jar]'))return;
 const k=e.target.closest('[data-jar]').dataset.jar;
 const rows=C.flavors.map(t=>'<div class="flavorRule '+(t===k?'focusRule':'')+'">'+image(t)+'<div><b>'+C.boostNames[t]+'</b><small>'+flavorText[t]+'</small></div><strong style="color:'+hues[t]+'">'+state.energy[t]+' / 12</strong></div>').join('');
 modal('伙伴合击','每种攒满 12 颗就自动出招，不扣步数。','继续游戏',null,1,'',rows+'<p class="chargeNote">多出的蓄力保留到下一步。每步每色最多出招一次，技能可为本步还没出招的颜色蓄力。每局重新收集，紫莓糖和饼干仍可积攒热力。</p>');
 panelBuddy('win');
};
function setStreak(s,n){
 const tag=$('streak');
 tag.querySelector('small').textContent=n>1?'连消':'最高连击';
 tag.querySelector('b').textContent='× '+(n>1?n:s.maxChain);
 tag.className=n>=7?'magical':n>=4?'blazing':n>=2?'lively':'';
 if(n>1&&!lowMotion.matches)tag.animate([{scale:.77,rotate:'6deg'},{scale:1.22,rotate:'-9deg',offset:.34},{scale:1,rotate:'-4deg'}],{duration:320});
}
function settleCompanion(s,depth){
 clearTimeout(restTimer);
 restTimer=setTimeout(()=>{
  if(state!==s||s.locked||s.finished)return;
  setStreak(s,0);$('partner').className='';
  if(!s.tool&&s.selected==null&&s.queue.length)say('下次消除继续释放技能');
 },depth>=2?1750:820);
}
function floatSnack(s,w,i,delay){
 const t=s.lastBoard[i]?.type;if(!CANDY_ART[t]||w.made.has(i))return;
 const area=document.querySelector('.app').getBoundingClientRect(),factor=390/area.width;
 const cell=deck[i].getBoundingClientRect(),face=$('helper').getBoundingClientRect();
 const x=(cell.left+cell.width*.5-area.left)*factor,y=(cell.top+cell.height*.5-area.top)*factor;
 const tx=(face.left+face.width*.5-area.left)*factor-x,ty=(face.top+face.height*.58-area.top)*factor-y;
 const e=elt($('sparks'),'snack',x/3.9,y/(area.height*factor)*100);
 e.style.backgroundImage='url('+CANDY_ART[t]+')';
 const tilt=(i%2?1:-1)*(20+i%27);
 const path=(x,y,k,rot)=>'translate3d('+x+'px,'+y+'px,0) scale('+k+') rotate('+rot+'deg)';
 const anim=e.animate([{transform:path(0,0,.52,0),opacity:0},{transform:path(tilt*.45,-11,.98,-tilt),opacity:1,offset:.16},{transform:path(tx*.56+tilt,ty*.42,.81,tilt),opacity:1,offset:.62},{transform:path(tx,ty,.34,0),opacity:.93}],{duration:325,delay,fill:'both',easing:'cubic-bezier(.34,.1,.82,.65)'});
 anim.onfinish=()=>e.remove();
}
function react(s,w,d,depth){
 clearTimeout(restTimer);clearTimeout(smileTimer);clearTimeout(gulpTimer);
 refreshMeters(s);setStreak(s,depth);
 const stage=$('partner'),hue=hues[hitColor(w,s)];
 stage.style.setProperty('--pulse',hue);
 if(lowMotion.matches){stage.className=depth>1?'delighted':'';return}
 const strong=w.effects.length>0||depth>=3,hero=$('helper').firstElementChild;
 const lift=Math.min(strong?9:5,Math.max(1,Math.floor((stage.clientHeight-hero.clientHeight)/2-2)));
 const ids=[...w.hits].filter(i=>CANDY_ART[s.lastBoard[i].type]&&!w.made.has(i));
 const feed=ids.slice(0,Math.min(6,depth+2));
 feed.forEach((i,n)=>floatSnack(s,w,i,15+n*25));
 stage.className=depth>=4?'starstruck':'excited';
 if(hero)hero.animate([{translate:'0 0',scale:'1 1'},{translate:'0 3px',scale:'1.1 .88',offset:.15},{translate:'0 '+(-lift)+'px',scale:'.96 1.09',rotate:(depth%2?6:-6)+'deg',offset:.51},{translate:'0 0',scale:'1 1'}],{duration:310});
 for(const t of C.flavors){
  if(!d.picked[t]||w.spent?.has(t))continue;
  const el=$('meters').querySelector('[data-jar="'+t+'"]');
  el.animate([{translate:'0 0'},{translate:'0 -3px',scale:1.05},{translate:'0 0'}],{duration:230,delay:120});
 }
 if(depth>=2||d.lit.length){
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
  if(feed.length)tapSound('gulp',depth);
  hero?.animate([{scale:1},{scale:'1.14 .82',offset:.36},{scale:1}],{duration:205});
 },315);
 smileTimer=setTimeout(()=>{if(state===s&&!s.finished)stage.className=''},860);
}
function castRay(i,t){
 const root=document.querySelector('.app').getBoundingClientRect(),unit=390/root.width;
 const a=$('helper').getBoundingClientRect(),b=deck[i].getBoundingClientRect();
 const x=a.left+a.width/2,y=a.top+a.height*.38,dx=b.left+b.width/2-x,dy=b.top+b.height/2-y;
 const ray=elt($('sparks'),'skillRay',100*(x-root.left)/root.width,100*(y-root.top)/root.height);
 ray.style.width=Math.hypot(dx,dy)*unit+'px';ray.style.rotate=Math.atan2(dy,dx)+'rad';ray.style.color=hues[t];
 animate(ray,[{transform:'scaleX(.01)',opacity:.4},{transform:'scaleX(1)',opacity:1,offset:.67},{transform:'scaleX(1) scaleY(.2)',opacity:0}],232);
}
async function castPreview(s,w,depth){
 const {flavor:t,aim}=w,area=$('partner'),tray=$('meters').querySelector('[data-jar="'+t+'"]');
 clearTimeout(gulpTimer);clearTimeout(smileTimer);clearTimeout(restTimer);
 area.style.setProperty('--pulse',hues[t]);area.className='charging';
 say(C.boostNames[t]+' · 蓄力！');
 if(lowMotion.matches){refreshMeters(s);return}
 const delay=s.id===0?72:depth>5?110:168;
 tapSound('wind',depth);
 tray.animate([{scale:1},{scale:1.08,translate:'0 -4px'},{scale:1}],{duration:280});
 for(const i of aim.range){
  const tile=elt($('fx'),'aimTile',12.5*(i%8),12.5*(i>>3));
  if(t==='blueberry'){tile.classList.add('frostPulse');tile.textContent='❄'}
  tile.style.color=hues[t];
  animate(tile,[{opacity:0,scale:.74},{opacity:1,scale:1,offset:.36},{opacity:.82},{opacity:0,scale:.85}],delay+245);
 }
 await wait(delay);if(state!==s)return;
 refreshMeters(s);area.className='starstruck';say(C.boostNames[t]+'！');
 castRay(aim.i,t);
 if(t==='blueberry'){
  const [r,c]=xy(aim.i);
  for(const i of aim.range.slice(0,16)){
   const [y,x]=xy(i);if(i===aim.i)continue;
   const shard=elt($('fx'),'snowLine',(c+.5)*12.5,(r+.5)*12.5);
   shard.style.width=Math.hypot(x-c,y-r)*12.5+'%';shard.style.rotate=Math.atan2(y-r,x-c)+'rad';
   animate(shard,[{scale:'0 1'},{scale:'1 1',opacity:.9,offset:.66},{scale:'1 .1',opacity:0}],197,34);
  }
 }
 await wait(s.id===0?107:146);
}
