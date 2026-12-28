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
 c.fillStyle='#b4d772';c.fillRect(-s,-s,2*s,2*s);
 for(let i=0;i<4800;i++){
  const x=(random()-.5)*2*s,y=(random()-.5)*2*s,r=random()*2+.15;
  const grad=c.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,i%2?'#fff78939':'#63ad582c');grad.addColorStop(1,i%2?'#fbf98900':'#7cb95000');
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
  if(n%37===0)for(let k=0;k<4;k++)oval(random()*.48,random()*.32,.058,.078,k?'#fff5c7':'#ffbc3f');
  c.restore()
 }
 // Micro clusters of daisies, clover and broad patches of lower grass.
 for(let i=0;i<680;i++){
  const x=random()*2*s-s,y=random()*2*s-s,col=i%3?'#fcf5da':'#ffcc52';
  for(let j=0;j<6;j++){
   const a=x+random()*.89,b=y+random()*.75;
   oval(a,b,.085,.082,'#78b349');
   if(j%2===1)continue;
   for(let f=0;f<5;f++)oval(a+.064*Math.cos(f*1.257),b-.063+.064*Math.sin(f*1.257),.053,.048,col);
   oval(a,b-.063,.04,.04,'#ffb328')
  }
 }
 terrainCache=el;return el
}
// Paint adjoining cobbled lanes from the topology, including isolated laid stones.
function paintRoads(scene,el=document.createElement('canvas')){
 const pixels=44;if(el.width!==36*pixels)el.width=el.height=36*pixels;
 const c=el.getContext('2d');c.setTransform(pixels,0,0,pixels,18*pixels,18*pixels);c.clearRect(-18,-18,36,36);
 c.lineCap=c.lineJoin='round';
 const path=new Path2D();
 for(const [a,b] of scene.links){path.moveTo(a[0]+.5,a[1]+.5);path.lineTo(b[0]+.5,b[1]+.5)}
 for(const [a,b] of scene.doors.values()){path.moveTo(a+.5,b+.5);path.lineTo(a-.073,b+.5)}
 for(const [x,y] of scene.roads.values()){path.moveTo(x+.491,y+.5);path.lineTo(x+.51,y+.5)}
 for(const [color,width] of [['#638f4280',1.29],['#90ac50',1.18],['#c89152',1.094],['#f3c17d',1.044],['#e7b470',.911]]){
  c.strokeStyle=color;c.lineWidth=width;c.stroke(path)
 }
 for(const [x,y] of scene.roads.values()){
  let seed=((x+18)*73856093^(y+18)*19349663)>>>0;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const flag=(u,v,w,h)=>{
   const radius=.071+random()*.042;
   c.fillStyle='#cf9356';rectPath(c,u,v+.024,w,h,radius);c.fill();
   c.fillStyle=['#ffdda7','#ffe2ab','#f6ce8a','#f5c989','#fad799'][Math.floor(random()*5)];
   rectPath(c,u,v,w,h,radius);c.fill();
   c.strokeStyle='#ffe9beae';c.lineWidth=.021;c.stroke()
  };
  for(let i=0;i<2;i++){
   const w=random()*.284+.363;
   flag(x+.02,y+i*.5+.021,w-.04,.427);flag(x+w+.02,y+i*.5+.021,1-w-.04,.427)
  }
  for(const [a,b] of [[1,0],[-1,0],[0,-1],[0,1]]){
   if(scene.roads.has(G.key(x+a,y+b)))continue;
   for(let i=0;i<9;i++){
    const d=.576+random()*.201,e=random()-.5;
    c.fillStyle=i%2?'#94b957':'#ffe5ae';
    c.beginPath();c.ellipse(x+.5+a*d+b*e,y+.5+b*d-a*e,.028+random()*.032,.027,0,0,7);c.fill()
   }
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
 c.drawImage(m.roads,-18,-18,36,36);
 if(m.edit){
  const [min,max]=TownGrid.bounds;c.strokeStyle='#fcffe682';c.lineWidth=.039;
  c.beginPath();for(let k=min;k<=max;k++){
   c.moveTo(k,min);c.lineTo(k,max);c.moveTo(min,k);c.lineTo(max,k)
  }c.stroke();c.lineWidth=.14;c.strokeStyle='#fff6d1';c.strokeRect(min,min,max-min,max-min);
  const [k,x,y]=m.edit.item,[a,b]=TownGrid.sizes[k];
  const ok=m.edit.valid;c.fillStyle=ok?'#4ed960a8':'#f3413dc4';c.strokeStyle=ok?'#116b39':'#b82326';c.lineWidth=.069;
  for(const [u,v] of m.edit.tiles||[[x,y]])for(let i=u;i<u+a;i++)for(let j=v;j<v+b;j++){c.fillRect(i,j,1,1);c.strokeRect(i,j,1,1)}
 }
 c.restore()
}
