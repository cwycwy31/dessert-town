// Build the network edition from the exact offline release. Keep progress keys and game rules.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),sharp=require('sharp');
const out=path.resolve('docs');
fs.mkdirSync(out,{recursive:true});
const raw=fs.readFileSync('work/play/index.html','utf8');
const sprites=require('./sprites.json');
const large={atlas:'map',roads:'roads',patisserie:'patisserie',village:'village',market:'market'};
const sizes={berry:128,mint:128,lemon:128,blueberry:128,candy:128,cookie:128,street:360,home:800,order:560,top:680,side:48,bar:460,tool0:110,tool1:110,tool2:110,tool3:110,cake1:180,cake2:180,cake3:180};
const loader=`<style>
#gameBoot{position:fixed;inset:0;z-index:2147483646;background:#fff6dd;display:flex;flex-direction:column;justify-content:center;align-items:center;color:#80391e;font:600 15px system-ui;text-align:center}
#gameBoot strong{font:900 38px system-ui;color:#ae392a;letter-spacing:2px}
#gameBoot p{margin:14px 0;line-height:1.55;padding:0 22px}
#gameBoot i{width:48px;height:4px;background:#d7473e;border-radius:3px;animation:popBerry 1s ease-in-out infinite}
#gameBoot a{color:#fff;background:#c04a18;padding:10px 30px;border-radius:36px;text-decoration:none}
@keyframes popBerry{to{transform:translateY(-9px) rotate(9deg)}}@media(prefers-reduced-motion:reduce){#gameBoot i{animation:none}}
</style></head><body><div id="gameBoot" role="status"><strong>甜点小镇</strong><i></i><p id="bootLine">正在准备甜点…</p><a id="bootRetry" hidden href="./?play=6">重新加载</a><noscript>请用支持 JavaScript 的浏览器打开</noscript></div>
<script>
(function(){
 var box=document.getElementById("gameBoot"),tip=document.getElementById("bootLine"),retry=document.getElementById("bootRetry");
 function warn(text){if(box){tip.textContent=text;retry.hidden=false;retry.href=location.pathname+'?play='+Date.now()}}
 var slow=setTimeout(function(){warn('网络有点慢，可以继续等，也可以重新加载。')},9000);
 function fault(e){if(e.message){clearTimeout(slow);warn('游戏启动失败，请在 Safari 或 Chrome 中重试。')}}
 window.addEventListener('error',fault);
 window.townReady=function(){
  clearTimeout(slow);window.removeEventListener('error',fault);box.remove();box=null;
 };
 if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(){this.textContent='';this.append.apply(this,arguments)};
})();
</script>`;
async function build(){
 const urls=new Map();
 for(const [key,old] of Object.entries(sprites)){
  if(['foot','ribbon','top','side'].includes(key)){urls.set(old,'');continue}
  let img=sharp(Buffer.from(old.split(',')[1],'base64'));
  if(sizes[key])img=img.resize({width:sizes[key],withoutEnlargement:true});
  const data=await img.webp({quality:key==='street'?57:key==='home'?80:86,effort:5}).toBuffer();
  urls.set(old,'data:image/webp;base64,'+data.toString('base64'));
 }
 for(const [k,filename] of Object.entries(large)){
  const buf=fs.readFileSync('work/'+filename+'.webp');
  const name=filename+'-v5.webp';
  fs.writeFileSync(path.join(out,name),buf);
  // The shop and trees are mandatory on the first interactive frame. Keep the
  // original atlas dimensions so source rectangles stay pixel-aligned.
  const src='data:image/webp;base64,'+buf.toString('base64');
  const cover=k==='market'?await sharp(buf).webp({quality:81,alphaQuality:88,effort:5}).toBuffer():null;
  urls.set(src,cover?'data:image/webp;base64,'+cover.toString('base64'):name);
 }
 fs.copyFileSync('work/cafe.wav',path.join(out,'cafe-v5.wav'));
 fs.copyFileSync('work/terrace.mp3',path.join(out,'terrace-v6.mp3'));
 let html=raw.replace(/data:audio\/mpeg;base64,[A-Za-z0-9+/=]+/,'terrace-v6.mp3').replace(/<audio id="bgMusic" preload="none" loop src="[^"]+"><\/audio>/,'<audio id="bgMusic" preload="none" loop data-file="cafe-v5.wav"></audio>')
 .replace(/data:image\/[a-z]+;base64,[A-Za-z0-9+/=]+/g,s=>{if(!urls.has(s))throw Error('asset missing');return urls.get(s)})
 .replace(/<\/head>\s*<body>/,'').replace('<style>:root{',()=>loader+'<style>:root{')
 .replace('const w=innerWidth,h=innerHeight,k=',"const w=innerWidth||document.documentElement.clientWidth||390,h=innerHeight||document.documentElement.clientHeight||694,k=")
 .replace(/audio\?\?=new/g,'if(!audio)audio=new')
 .replace(/progress\.(music|vibrate|reduce)\?\?=(true|false)/g,'if(progress.$1==null)progress.$1=$2')
 .replace("initSettings();buildBoardDom();show('home');audioButton();","initSettings();buildBoardDom();show('home');audioButton();window.townReady();");
 if(html.includes('market-v5.webp')||!html.includes('window.townReady();')||!html.includes('terrace-v6.mp3')||html.includes('data:audio')||html.includes('??='))throw Error('build mismatch');
 fs.writeFileSync(path.join(out,'index.html'),html);
 console.log('HTML',Buffer.byteLength(html),'gzip',zlib.gzipSync(html).length);
}
build().catch(e=>{console.error(e.message);process.exit(1)});
