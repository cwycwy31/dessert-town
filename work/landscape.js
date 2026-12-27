// A seeded, painted backdrop. Everything is drawn in the same units as the interactive shops.
function paintGround(canvas){
 const n=parcSize,r=n/2,g=canvas.getContext('2d');
 canvas.width=canvas.height=n*2;g.scale(2,2);g.translate(r,r);
 let seed=1837;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const oval=(x,y,w,h,c)=>{g.beginPath();g.ellipse(x,y,w,h,0,0,2*Math.PI);g.fillStyle=c;g.fill()};
 const stroke=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(p)};
 const line=(d,c,w)=>stroke(new Path2D(d),c,w);
 g.lineJoin=g.lineCap='round';
 g.fillStyle='#bade82';g.fillRect(-r,-r,n,n);
 for(let k=0;k<590;k++)oval(rand()*n-r,rand()*n-r,rand()*34+10,rand()*16+6,k%2?'#faf7970d':'#6fbc7208');
 // Paths join the square to the residential lane, orchard and river landing.
 const ways=new Path2D('M-540 -150Q-358 -195 -193 -124T-65 -43Q25 0 125 63T279 104L520 15 M-473 191Q-294 145 -212 110Q-159 89 -97 79Q-17 68 6 -3Q41 -73 106 -76T306 -173L491 -292 M-262 -153Q-105 -228 -12 -187Q57 -164 52 -125Q49 -83 106 -76 M-25 -193Q-145 -169 -167 -74T-176 87 M1 17Q64 46 28 108Q11 137 -12 171L-37 222Q-51 252 -96 273Q-170 303 -58 358T227 336 M-56 249Q-5 283 89 268Q169 255 205 308 M54 74Q143 139 192 93 M-10 -190Q40 -228 -7 -329L-111 -412');
 function paths(){
  stroke(ways,'#97c56d',28);stroke(ways,'#f4d29a',26);stroke(ways,'#ffedc6',23);
  g.setLineDash([1.4,16,1,24]);stroke(ways,'#e5b77e55',2);g.setLineDash([]);
 }
 paths();
 for(const [x,y,w] of plots){
  oval(x,y-3,w*.53,w*.218,'#efcb94');
  oval(x,y-5,w*.53,w*.217,'#ffedc6')
 }
 oval(0,1,48,27,'#f1cc94');oval(0,-1,48,27,'#ffedc6');
 const river=new Path2D();river.moveTo(-r-10,waterline(-r-10));
 for(let x=-r;x<=r+10;x+=3)river.lineTo(x,waterline(x));
 for(const [c,w] of [['#93c86a',81],['#f4cc8e',76],['#ffeab5',72],['#a0eddf',67],['#62d2d8',59],['#51c6d9',40]])stroke(river,c,w);
 for(let k=0;k<148;k++){
  const x=rand()*n-r,y=waterline(x)+(rand()-.5)*58;
  oval(x,y,rand()*6+1,.5+rand()*.6,rand()<.6?'#d6fcf791':'#318c982b');
  if(k%17===0){oval(x,y,5,2.1,'#73a989');oval(x-1,y-1,4,1.5,'#b6d19d');oval(x,y-2,1.8,1.7,'#fff6da')}
 }
 g.save();g.translate(-23,waterline(-23));g.rotate(.42);
 g.fillStyle='#337e7350';g.fillRect(-19,-40,47,103);
 for(let i=-6;i<=6;i++){
  g.fillStyle=i%2?'#cc9767':'#e3b283';g.fillRect(-21,i*7.8-4,42,7.8);
  g.fillStyle='#ffdb9e';g.fillRect(-21,i*7.8-4,42,1.1)
 }
 for(const s of [-1,1]){
  g.fillStyle='#966a49';g.fillRect(s*21-2,-54,4,104);
  g.fillStyle='#efc592';g.fillRect(s*21-1.5,-54,3,104);
  for(const i of [-1,0,1]){g.fillStyle='#99674b';g.fillRect(s*21-3.5,i*46-10,7,13);oval(s*21,i*46-10,4.5,2,'#f2cba1')}
 }
 g.restore();
 function tufts(x,y){
  g.save();g.translate(x,y);
  line('M-4 -3l2 3m2 -4v3m4 -1 2 -2','#68a84861',1.4);
  if(rand()<.22){oval(-4,-4,1.9,1.6,'#fff8d8');oval(2,-3,1.6,1.7,'#e3ab64')}g.restore()
 }
 const occupied=(x,y)=>Math.abs(y-waterline(x))<46||plots.some(([a,b,w])=>Math.abs(x-a)<w*.58&&y>b-w&&y<b+w*.2)||g.isPointInStroke(ways,(x+r)*2,(y+r)*2);
 g.lineWidth=31;
 for(let k=0;k<1160;k++){
  const x=rand()*n-r,y=rand()*n-r;
  if(!occupied(x,y)&&Math.hypot(x,y)>47)tufts(x,y)
 }
 const grove=[[-130,-224,1.17,2],[-95,-232,.77,0],[85,-193,1.09,1],[122,-179,.72,2],[-198,-54,.86,0],[-132,-23,.69,3],[193,-85,1,2],[58,5,.67,3],[176,51,1.2,1],[-172,90,1.2,1],[-158,105,.63,2],[-142,250,1.05,3],[164,335,.9,3],[177,309,.8,2],[-23,357,.92,1],[-48,349,.61,2]];
 for(let x=-515;x<535;x+=43)for(let y=-470;y<520;y+=49){
  const a=x+rand()*30,b=y+rand()*33;
  if(Math.abs(a)<208&&b>-290&&b<429||occupied(a,b)||rand()<.44||grove.some(([x,y])=>Math.hypot(a-x,b-y)<41))continue;
  grove.push([a,b,.68+rand()*.73,[0,2,0,3,0,2,1][Math.floor(rand()*7)]])
 }
 grove.sort((a,b)=>a[1]-b[1]);
 const canopy=grove.map(([x,y,s,k])=>{
  const id=[10,9,11,8][k],size=(k===2?45:54)*s;
  oval(x,y,size*.38,size*.13,'#57763435');
  return groveArt(x,y,size,id)
 });
 $('landmarks').insertAdjacentHTML('beforeend',canopy.join(''));

}
