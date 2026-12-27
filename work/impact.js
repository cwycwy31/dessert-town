// Short, original Web Audio effects. Sounding events use the same clock as the hit.
function tapSound(event,depth=1,strength=1){
 if(!progress.sound||document.hidden)return;
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  const t=audio.currentTime,f=1+Math.min(8,Math.max(0,depth-1))*.087;
  const tone=(from,to,duration,gain,delay=0,bend,kind='sine')=>{
   const osc=audio.createOscillator(),amp=audio.createGain(),start=t+delay;
   osc.type=kind;osc.frequency.setValueAtTime(from,start);
   if(bend)osc.frequency.exponentialRampToValueAtTime(bend,start+duration*.22);
   osc.frequency.exponentialRampToValueAtTime(to,start+duration);
   amp.gain.setValueAtTime(.0001,start);
   amp.gain.exponentialRampToValueAtTime(gain,start+.004);
   amp.gain.exponentialRampToValueAtTime(.0001,start+duration);
   osc.connect(amp);amp.connect(audio.destination);
   osc.onended=()=>{osc.disconnect();amp.disconnect()};
   osc.start(start);osc.stop(start+duration+.005);
  };
  if(event==='slide'){tone(470,170,.072,.077,0,650);return}
  if(event==='land'){tone(375,183,.076,.044,0,525);tone(513,283,.06,.029,.027,628);return}
  if(event==='gulp'){tone(415*f,1080*f,.093,.042,0,760*f);return}
  if(event==='wind'){tone(290,1400,.22,.052,0,432);tone(745,1570,.175,.028,.037);return}
  tone(430*f,230*f,.094,.114,0,734*f);
  tone(979*f,674*f,.106,.052,.008,1350*f);
  tone(1520*f,1170*f,.081,.022,.013,1760*f,'triangle');
  if(strength>3||depth>1)tone(900*f,1230*f,.128,.043,.041,1450*f);
  if(event==='burst'){
   tone(196,52,.235,.142,.005,143,'triangle');
   tone(880*f,480*f,.115,.042,.059,1015*f);
  }
 }catch{}
}
function hitColor(w,s){
 if(w.flavor)return w.flavor;
 const freq={};
 for(const i of w.hits){
  const t=s.lastBoard[i]?.type;if(t)freq[t]=(freq[t]||0)+1;
 }
 return Object.keys(freq).sort((a,b)=>freq[b]-freq[a])[0]||'berry';
}
const hues={berry:'#fa3553',lemon:'#ed920d',mint:'#00ac7e',blueberry:'#2489f5',cookie:'#ba6426',candy:'#ae50e9'};
function hitEffects(w,s,d,depth){
 if(lowMotion.matches||!w.hits.size)return;
 const host=$('fx'),ids=[...w.hits],color=hues[hitColor(w,s)];
 if(w.flavor){
  const [y,x]=xy(w.aim.i);
  if(w.flavor==='berry'){
   for(let k=0;k<2;k++){
    const ring=elt(host,'rubyRing',(x+.5)*12.5,(y+.5)*12.5);
    animate(ring,[{scale:.16,opacity:1},{scale:1.09,opacity:.86,offset:.49},{scale:1.55,opacity:0}],354,k*70);
   }
  }
  if(w.flavor==='lemon'||w.flavor==='mint'){
   const up=w.flavor==='mint';
   for(const [i,delta] of [0,24,48].entries()){
    const jet=elt(host,'sliceJet',up?(x+.5)*12.5+(i-1)*3:-12,up?112:(y+.5)*12.5+(i-1)*3);
    jet.style.setProperty('--juice',color);if(up)jet.style.rotate='-90deg';
    animate(jet,up?[{top:'110%'},{top:'-10%'}]:[{left:'-10%'},{left:'110%'}],258,delta)
   }
  }
 }
 const cx=ids.reduce((a,k)=>a+(k&7)+.5,0)/ids.length,cy=ids.reduce((a,k)=>a+(k>>3)+.5,0)/ids.length;
 // Local pops precede the larger shock ring. Use only a bounded set of elements.
 const ordered=ids.slice().sort((a,b)=>Math.hypot((a&7)+.5-cx,(a>>3)+.5-cy)-Math.hypot((b&7)+.5-cx,(b>>3)+.5-cy));
 for(const [idx,i] of ordered.slice(0,16).entries()){
  const mark=elt(host,'bite',(i%8+.5)*12.5,((i>>3)+.5)*12.5);
  mark.style.setProperty('--hue',w.flavor?color:hues[s.lastBoard[i].type]||color);
  animate(mark,[{opacity:.75,scale:.38},{opacity:1,scale:.94,offset:.29},{opacity:.62,scale:1.1,offset:.53},{opacity:0,scale:1.44}],245,Math.min(idx*8,58));
 }
 if(depth>=2||ids.length>4){
  const shock=elt(host,'snapWave',cx*12.5,cy*12.5);
  shock.style.setProperty('--hue',color);
  animate(shock,[{opacity:1,scale:.27},{opacity:.75,scale:.88,offset:.34},{opacity:0,scale:1.75}],310);
 }
 const colorScore=depth>=7?'#a440de':depth>=4?'#f43465':depth>=2?'#0879e8':color;
 const n=elt(host,'rewardPop',Math.min(85,Math.max(15,cx*12.5)),Math.min(94,Math.max(12,cy*12.5)),'+'+fmt(d.delta));
 n.style.color=colorScore;n.style.fontSize=(21+Math.min(7,depth)*1.25)+'px';
 animate(n,[{opacity:0,transform:'translate(-50%,-20%) scale(.55)'},{opacity:1,transform:'translate(-50%,-55%) scale(1.27)',offset:.18},{opacity:1,transform:'translate(-50%,-74%) scale(1)',offset:.55},{opacity:0,transform:'translate(-50%,-164%) scale(.94)'}],530,26);
 if(!w.effects.length&&depth===1)vibe(7);
}
function landPop(el,ms,delay){
 if(!el.firstElementChild)return;
 const duration=Math.min(104,ms*.4);
 return el.firstElementChild.animate([{scale:'1 1',offset:0},{scale:'1.105 .88',offset:.32},{scale:'.986 1.055',offset:.71},{scale:'1 1'}],{delay:delay+ms*.73-duration*.28,duration,easing:'ease-out'});
}
function touchSlide(b,i,e){
 const a=drag;if(!a||!ready()||state.tool||a.id!==e.pointerId||!e.isPrimary)return;
 const dx=e.clientX-a.x,dy=e.clientY-a.y,ax=Math.abs(dx),ay=Math.abs(dy);
 if(Math.max(ax,ay)<$('board').getBoundingClientRect().width*.048||Math.abs(ax-ay)<2)return;
 const z=i+(ax>ay?Math.sign(dx):Math.sign(dy)*8);
 if(!deck[z]||!C.pair(i,z))return;
 drag=null;exchange(i,z);
}
