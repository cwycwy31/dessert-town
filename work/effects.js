const wings='<svg viewBox="0 0 40 36" class="wings"><path d="M19 20C-4 -14 -4 20 10 20C-3 32 19 38 20 21C22 38 43 32 30 20C46 19 42 -14 21 19Z" fill="#63e2e9" stroke="white" stroke-width="2.3"/><path d="M20 19Q6 3 7 12Q8 17 20 19Q36 15 32 9Q29 7 20 19M11 25Q18 22 18 22Q14 31 11 25M29 25Q22 22 22 22Q26 31 29 25" fill="#7352db" stroke="none"/><path d="M20 22v-9" stroke="#ffbc25" stroke-width="4"/></svg>';
const mixTable=[['条纹＋条纹','十字清除'],['条纹＋蛋糕','三行加三列'],['蛋糕＋蛋糕','大范围 7×7 爆破'],['彩虹＋条纹','同色糖触发条纹'],['彩虹＋蛋糕','同色糖触发爆浆'],['彩虹＋彩虹','扫过全盘'],['蝴蝶＋条纹','飞往目标清一行一列'],['蝴蝶＋蛋糕','两处目标各炸九格'],['蝴蝶＋蝴蝶','追踪六个目标'],['蝴蝶＋彩虹','追踪十个目标']];
function combos(){modal('组合配方','交换相邻的两颗特殊糖。','明白了',null,3,'','<div class="mix">'+mixTable.map(([a,z])=>'<span>'+a+'</span><b>'+z+'</b>').join('')+'</div>')}
let music,scoreAnim=0;
function initSettings(){
 progress.music??=true;progress.vibrate??=false;progress.reduce??=false;
 document.body.classList.toggle('gentle',progress.reduce);
 music=$('bgMusic');music.volume=.24;
 $('walkMusic').volume=.32;
 for(const type of ['pointerdown','touchend','click','keydown'])document.addEventListener(type,armSound,{capture:true,passive:true});
 document.addEventListener('visibilitychange',syncMusic);
 window.addEventListener('pagehide',()=>{music.pause();$('walkMusic').pause()});
 window.addEventListener('pageshow',syncMusic);
}
function settings(){
 modal('游戏设置','','完成',null,2,'','<div class="switches">'+Object.entries({music:'背景音乐',sound:'操作音效',vibrate:'触感震动',reduce:'减少动态效果'}).map(([k,t])=>'<button class="switch" data-set="'+k+'" role="switch" aria-checked="'+!!progress[k]+'">'+t+'<i></i></button>').join('')+'</div><small class="note">'+(navigator.vibrate?'震动效果取决于设备的系统设置。':'当前浏览器不支持震动。')+'</small>');
 if(view==='town'||view==='home')backupOptions();
 if(view==='town'){
  const guide=document.createElement('button');
  guide.className='switch';guide.type='button';guide.setAttribute('role','switch');
  guide.innerHTML='经营引导<i></i>';guide.setAttribute('aria-checked',!progress.guide.quiet);
  guide.onclick=()=>{
   progress.guide.quiet=!progress.guide.quiet;save();
   guide.setAttribute('aria-checked',!progress.guide.quiet);if(!tab){renderQuest();recenter(deskOpen)}
  };
  $('details').querySelector('.switches').append(guide)
 }
 document.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{
  const k=b.dataset.set;progress[k]=!progress[k];b.setAttribute('aria-checked',progress[k]);save();
  document.body.classList.toggle('gentle',progress.reduce);syncMusic();if(k==='sound'&&progress.sound)counterCue('cup');if(progress.vibrate&&k==='vibrate')vibe(24);pop();
 });
}
function vibe(ms){if(progress.vibrate&&!lowMotion.matches)try{navigator.vibrate?.(ms)}catch{}}
function scoreRoll(n){
 const el=$('score');if(el.dataset.end===String(n))return;
 el.dataset.end=n;cancelAnimationFrame(scoreAnim);
 if(!n||lowMotion.matches){el.textContent=fmt(n);return}
 const start=performance.now(),base=Number(el.textContent.replace(/\D/g,''))||0;
 const tick=t=>{const p=Math.min(1,(t-start)/285);el.textContent=fmt(Math.round(base+(n-base)*(1-(1-p)**3)));if(p<1)scoreAnim=requestAnimationFrame(tick)};
 scoreAnim=requestAnimationFrame(tick)
}
const colors={berry:'#ff5166',lemon:'#ffd219',mint:'#72ed61',candy:'#ea69fc',blueberry:'#6696ff',cookie:'#c97444'};
const dust=[],fxCanvas=document.createElement('canvas'),ctx=fxCanvas.getContext('2d');
fxCanvas.width=fxCanvas.height=816;fxCanvas.className='sugar';$('board').appendChild(fxCanvas);ctx.scale(2,2);
let dustFrame=0;
function drawBurst(t){
 ctx.clearRect(0,0,408,408);
 for(let j=dust.length-1;j>=0;j--){
  const p=dust[j],u=Math.max(0,(t-p.t)/p.life);if(u>=1){dust.splice(j,1);continue}
  ctx.save();ctx.translate(p.x+p.dx*(1-(1-u)**2),p.y+p.dy*u+88*u*u);ctx.rotate(u*p.rot);
  ctx.globalAlpha=Math.min(1,(1-u)*2.4);ctx.fillStyle=p.c;const k=p.r*(1-u*.65);
  if(p.star){ctx.beginPath();for(let a=0;a<8;a++){let r=a%2?k*.28:k*1.55;ctx.lineTo(Math.cos(a*.7854)*r,Math.sin(a*.7854)*r)}ctx.closePath();ctx.fill()}
  else{ctx.beginPath();ctx.roundRect(-k,-k*.52,k*2,k,k*.4);ctx.fill();ctx.fillStyle='#fff9';ctx.fillRect(-k*.58,-k*.4,k*.9,k*.25)}
  ctx.restore();
 }
 dustFrame=dust.length?requestAnimationFrame(drawBurst):0;
}
function sugarBurst(w,s,d,depth){
 if(lowMotion.matches)return;
 const now=performance.now(),rect=document.querySelector('.app').getBoundingClientRect(),big=!!w.effects.length||depth>1;
 let flights=0;
 for(const i of w.hits){
  const [r,c]=xy(i),x=(c+.5)*41,y=(r+.5)*41,t=s.lastBoard[i].type;
  const count=Math.max(2,Math.min(11,Math.floor(138/w.hits.size)));
  for(let j=0;j<count&&dust.length<235;j++){
   const a=(j/count*2*Math.PI)+i*.8,spd=(.4+Math.random()*.65)*(big?89:58);
   dust.push({x:x+40,y:y+40,dx:Math.cos(a)*spd,dy:Math.sin(a)*spd-59,r:2.2+Math.random()*3.9,c:j%3===0?'#fffcec':j%3===1?'#ffe248':colors[t]||'#ff829b',star:j%3===0,life:275+Math.random()*190,rot:Math.random()*10-5,t:now});
  }
  const target=$('targets').querySelector('[data-item="'+t+'"]:not(.done)');
  if(target&&flights<2&&!w.made.has(i)&&CANDY_ART[t]){
   const origin=deck[i].getBoundingClientRect(),end=target.getBoundingClientRect();
   const px=(origin.left+origin.width/2-rect.left)/rect.width*100,py=(origin.top+origin.height/2-rect.top)/rect.height*100;
   const tx=(end.left+14*rect.width/390-rect.left)/rect.width*100,ty=(end.top+end.height/2-rect.top)/rect.height*100;
   const dot=elt($('sparks'),'pickup',px,py);dot.style.backgroundImage='url('+CANDY_ART[t]+')';
   animate(dot,[{transform:'scale(.55)'},{left:Math.min(92,(px+tx)/2+12)+'%',top:((py+ty)*.5-4)+'%',transform:'scale(1.18)',offset:.54},{left:tx+'%',top:ty+'%',transform:'scale(.45)',opacity:.1}],510,flights++*32);
  }
 }
 if(!dustFrame)dustFrame=requestAnimationFrame(drawBurst);
 for(const fx of w.effects.filter(x=>x.axis==='fly').slice(0,10)){
  const [r,c]=xy(fx.i),[ry,cy]=xy(fx.to),e=elt($('fx'),'wingFlight',(c+.5)*12.5,(r+.5)*12.5);
  e.innerHTML=wings;animate(e,[{transform:'scale(.2)'},{top:Math.max(4,(r+ry+1)*6.25-18)+'%',left:((c+cy+1)*6.25)+'%',transform:'scale(1.3)',offset:.45},{top:(ry+.5)*12.5+'%',left:(cy+.5)*12.5+'%',transform:'scale(.5)',opacity:.25}],385);
 }
 if(big){
  vibe(w.effects.length?22:12);
  $('board').animate([{translate:'0 0'},{translate:'0 2.5px'},{translate:'0 -1.5px'},{translate:'0 1px'},{translate:'0 0'}],{duration:155});
  // Keep the HUD steady while the score rolls and the board reacts.
 }
}
function fallMotion(s,d,w){
 const drops=[];
 let longest=56;
 for(const i of d.moved){
  const el=s.grid[i],src=d.from[i],row=i>>3,c=i&7;
  const via=d.via?.[i],start=via??Math.floor(src/8);
  el.style.transition='none';setPos(el,i);
  const distance=Math.max(1,row-start);
  if(lowMotion.matches)continue;
  const delay=(c*7%5)*4,duration=Math.round(105+55*Math.sqrt(distance));
  const pos=y=>'translate('+c*100+'%,'+(y*100)+'%)';
  const frames=[{transform:pos(start),opacity:via!=null?0:1,easing:'cubic-bezier(.36,0,.84,.54)'},{transform:pos(row),opacity:1,offset:.76},{transform:pos(row-.104),offset:.88},{transform:pos(row)}];
  if(via!=null)frames.splice(1,0,{transform:pos(Math.min(row,start+.72)),opacity:1,offset:.52});
  drops.push(el.animate(frames,{duration,delay,fill:'backwards'}));
  if(!w.made.has(src))drops.push(landPop(el,duration,delay));
  longest=Math.max(longest,duration+delay);
 }
 if(!lowMotion.matches&&d.moved.length){
  setTimeout(()=>{if(state===s&&s.locked)tapSound('land')},longest*.76)
 }
 void pieces.offsetWidth;
 for(const i of d.moved)s.grid[i].style.transition='';
 if(!lowMotion.matches)for(const [i,x] of w.made){
  const to=d.from.indexOf(i),el=s.grid[to];if(!el)continue;
  el.firstElementChild.animate([{scale:'.4',filter:'brightness(3)'},{scale:'1.19',filter:'brightness(1.23)',offset:.57},{scale:'1',filter:'brightness(1)'}],{duration:285});
  const n=elt($('fx'),'birth',((i%8)+.5)*12.5,((i>>3)+.5)*12.5);
  animate(n,[{transform:'scale(.35)'},{transform:'scale(1.5)',opacity:0}],450);
 }
 // On throttled frames, a transform animation can outlive the logical step.
 // Release its overlay before the next input. setPos already owns the final position.
 return {duration:lowMotion.matches?12:longest+12,settle(){for(const a of drops)a?.cancel()}};
}

