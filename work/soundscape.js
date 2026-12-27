// Only start playback inside a user gesture. Both tracks remember their own position.
let audioArmed=false,fxReady=null,lastCue=-100;
const counterClips={cup:[0,.51,.22,1],coins:[0,.49,.23,1.22],leaves:[.75,.9,.23,1],oven:[1.87,1.28,.19,.79],till:[1.87,1.11,.13,1.21]};
function armSound(){
 audioArmed=true;syncMusic();
 if(progress.sound)warmCounter()
}
function warmCounter(){
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  if(!fxReady){
   const raw=atob('@@FOLEY@@'),bytes=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
   fxReady=new Promise(resolve=>audio.decodeAudioData(bytes.buffer,resolve,()=>resolve(null)))
  }
 }catch{}
}
function counterCue(kind){
 if(!progress.sound||document.hidden)return;
 warmCounter();
 const at=performance.now();
 if(!fxReady||at-lastCue<65)return;
 lastCue=at;
 fxReady.then(buf=>{
  if(!buf||!progress.sound||document.hidden||performance.now()-at>520||view==='game')return;
  const play=(k,delay=0)=>{
   const [offset,duration,volume,rate]=counterClips[k],src=audio.createBufferSource(),gain=audio.createGain(),t=audio.currentTime+delay;
   src.buffer=buf;src.playbackRate.value=rate;
   gain.gain.setValueAtTime(volume,t);gain.gain.setTargetAtTime(.0001,t+duration/rate-.06,.013);
   src.connect(gain);gain.connect(audio.destination);src.start(t,offset,duration);
   src.onended=()=>{src.disconnect();gain.disconnect()}
  };
  play(kind);if(kind==='coins')play('till',.17)
 }).catch(()=>{})
}
function syncMusic(){
 const track=view==='game'?music:$('walkMusic');
 for(const a of [music,$('walkMusic')]){
  if(a!==track||!audioArmed||!progress.music||document.hidden){a.pause();continue}
  if(a.paused){
   if(!a.hasAttribute('src'))a.src=a.dataset.file;
   const task=a.play();if(task)task.catch(()=>{})
  }
 }
}
function townTap(action){
 if(['serve','bake','quick','farm','upgrade'].includes(action))return;
 if(action==='house'||action==='trial')counterCue('cup');
 else pop()
}
