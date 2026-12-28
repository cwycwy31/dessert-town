// Paint terrain in tile space, then use the same 2:1 projection as the mesh camera.
const groundSize=35;
const rectPath=(c,x,y,w,h,r)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)};
let terrainCache;
function meadow(){
 if(terrainCache)return terrainCache;
 const el=document.createElement('canvas'),scale=32,s=groundSize;
 el.width=el.height=2*s*scale;
 const c=el.getContext('2d');c.scale(scale,scale);c.translate(s,s);
 let seed=42422;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const oval=(x,y,w,h,color)=>{
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()
 };
 c.fillStyle='#b9d975';c.fillRect(-s,-s,2*s,2*s);
 for(let i=0;i<4800;i++){
  const x=(random()-.5)*2*s,y=(random()-.5)*2*s,r=random()*2+.15;
  const grad=c.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,i%2?'#fbf9892b':'#7cb95026');grad.addColorStop(1,i%2?'#fbf98900':'#7cb95000');
  c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2)
 }
 for(let n=0;n<15500;n++){
  const x=(random()-.5)*2*s,y=(random()-.5)*2*s;
  c.save();c.translate(x,y);c.rotate(-.8);
  oval(0,0,.085,.038,'#6b9d473b');
  if(n%5===0)for(let v of [-1,0,1]){
   c.fillStyle=v?'#81b651':'#73af45';c.beginPath();c.moveTo(.02,0);
   c.lineTo(v*.11,-.14);c.lineTo(v*.065,.018);c.fill()
  }
  if(n%17===0)for(let k=0;k<4;k++)oval(random()*.48,random()*.32,.058,.078,k?'#fff5c7':'#ffbc3f');
  c.restore()
 }
 // A shallow scalloped bank keeps the channel fully inside its reserved cells.
 const bank=(x,edge)=>edge+.055*Math.sin(x*1.8)+.048*Math.sin(x*3);
 for(const [grow,color] of [[.27,'#87bf62'],[.167,'#e8c268'],[.086,'#ffdf96'],[0,'#96e8d8'],[-.15,'#66d3d1'],[-.38,'#53c0ce']]){
  c.beginPath();
  for(let x=-s;x<s+.1;x+=.1)c.lineTo(x,bank(x,7-grow));
  for(let x=s;x>-s-.1;x-=.1)c.lineTo(x,bank(x,10+grow));
  c.fillStyle=color;c.fill()
 }
 for(let i=0;i<500;i++){
  const x=(random()-.5)*2*s,y=7.23+2.54*random();
  oval(x,y,random()*.18+.03,.021,i%2?'#baf2dc8a':'#289eac5c');
  if(i%13===0&&absDist(x-5.5)>1.5){
   oval(x,y,.18,.15,'#439f9a');oval(x,y-.046,.162,.15,'#84c954');
   if(i%3)oval(x,y-.09,.082,.082,'#fffadb')
  }
 }
 terrainCache=el;return el
}
function absDist(x){return Math.abs(x)}
function paintRoads(scene,el=document.createElement('canvas')){
 const pixels=36;if(el.width!==36*pixels)el.width=el.height=36*pixels;
 const c=el.getContext('2d');c.resetTransform();c.clearRect(0,0,el.width,el.height);c.scale(pixels,pixels);c.translate(18,18);
 c.lineCap=c.lineJoin='round';
 const path=new Path2D();
 for(const [a,b] of scene.links){
  path.moveTo(a[0]+.5,a[1]+.5);path.lineTo(b[0]+.5,b[1]+.5)
 }
 for(const [k,[a,b]] of scene.doors){
  path.moveTo(a+.5,b+.5);
  path.lineTo(a+(k==='farm'?.5:-.15),b+(k==='farm'?-.1:0))
 }
 for(const [color,width] of [['#63964f77',1.18],['#b47e46',1.03],['#e9b978',.96],['#f8d699',.84]]){
  c.strokeStyle=color;c.lineWidth=width;c.stroke(path)
 }
 for(const [x,y] of scene.roads.values()){
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
   const n=Math.abs(46*x+13*y+3*i+7*j);
   c.fillStyle=['#ffdfa8','#ffe5ad','#f5cc90','#ffe0a0','#f6d29b'][n%5];
   rectPath(c,x+i*.424+.092,y+j*.424+.092,.384,.384,.082);c.fill()
  }
 }
 return el
}
function paintTerrain(c,m,t){
 const {project}=TownGrid;
 c.save();
 c.transform(22,11,-22,11,0,0);
 // Mirror the outer margins at wide zoom so the bank never ends in the viewport.
 const [a,b]=worldTile(m,{x:195,y:m.h/2}),extent=(390/4+m.h/2)/(22*m.z);
 const s=groundSize;
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  if(Math.abs(a-i*2*s)>s+extent||Math.abs(b-j*2*s)>s+extent)continue;
  c.save();c.translate(i*2*s,j*2*s);c.scale(i?-1:1,j?-1:1);c.drawImage(m.grass,-s,-s,2*s,2*s);c.restore()
 }
 if(!lowMotion.matches)for(let i=-15;i<16;i++) {
  c.fillStyle='#e0fff6ad';c.fillRect(i+Math.sin(t/1250+i)*.32,8.5+1.1*Math.sin(i*12.6+i*3.3),.38,.04)
 }
 c.drawImage(m.roads,-18,-18,36,36);
 if(m.edit){
  const [min,max]=TownGrid.bounds;c.strokeStyle='#fcffe682';c.lineWidth=.039;
  c.beginPath();for(let k=min;k<=max;k++){
   c.moveTo(k,min);c.lineTo(k,max);c.moveTo(min,k);c.lineTo(max,k)
  }c.stroke();c.lineWidth=.14;c.strokeStyle='#fff6d1';c.strokeRect(min,min,max-min,max-min);
  const [k,x,y]=m.edit.item,[a,b]=TownGrid.sizes[k];
  const ok=m.edit.valid;c.fillStyle=ok?'#42d14ddd':'#f3413de0';c.strokeStyle=ok?'#116b39':'#b82326';c.lineWidth=.069;
  for(let i=x;i<x+a;i++)for(let j=y;j<y+b;j++){c.fillRect(i,j,1,1);c.strokeRect(i,j,1,1)}
 }
 c.restore()
}
