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
 const grass=g.createLinearGradient(20,-360,-60,298);
 grass.addColorStop(0,'#adcaab');grass.addColorStop(.5,'#d3dbad');grass.addColorStop(1,'#bed3a7');
 g.fillStyle=grass;g.fillRect(-r,-r,n,n);
 for(let k=0;k<1250;k++)oval(rand()*n-r,rand()*n-r,rand()*35+6,rand()*21+4,k%2?'#fcf4b525':'#7aa38915');
 // Paths join the square to the residential lane, orchard and river landing.
 const ways=new Path2D('M-540 -150Q-358 -195 -193 -124T-65 -43Q25 0 125 63T279 104L520 15 M-473 191Q-294 145 -212 110Q-159 89 -97 79Q-17 68 6 -3Q41 -73 106 -76T306 -173L491 -292 M-262 -153Q-105 -228 -12 -187Q57 -164 52 -125Q49 -83 106 -76 M-25 -193Q-145 -169 -167 -74T-176 87 M1 17Q64 46 28 108Q11 137 -12 171L-37 222Q-51 252 -96 273Q-170 303 -58 358T227 336 M-56 249Q-5 283 89 268Q169 255 205 308 M54 74Q143 139 192 93 M-10 -190Q40 -228 -7 -329L-111 -412');
 function paths(){
  stroke(ways,'#91aa826b',28);stroke(ways,'#efdbb8',26);stroke(ways,'#f7e9cd',22);
  g.setLineDash([1.4,8,2.1,14]);stroke(ways,'#e1caa241',14);g.setLineDash([]);
 }
 paths();
 for(const [x,y,w] of plots){
  oval(x,y-5,w*.56,w*.245,'#a4b48570');oval(x,y-7,w*.56,w*.23,'#f0dcbb');
  oval(x,y-8,w*.54,w*.216,'#f9edcf')
 }
 oval(0,1,52,31,'#d9c7a8');oval(0,0,51,30,'#f8ebd1');
 oval(0,1,40,24,'#d9c7a8');oval(0,1,38,22,'#f8ebd1');
 for(let i=0;i<28;i++)oval(45*Math.cos(i*Math.PI/14),27*Math.sin(i*Math.PI/14),2.5,1.2,'#ead5b3');
 const river=new Path2D();river.moveTo(-r-10,waterline(-r-10));
 for(let x=-r;x<=r+10;x+=3)river.lineTo(x,waterline(x));
 for(const [c,w] of [['#aabb8a',83],['#e6ceab',77],['#fae8c4',73],['#bfdfcd',69],['#94cfc7',63],['#86c4c2',46]])stroke(river,c,w);
 for(let k=0;k<360;k++){
  const x=rand()*n-r,y=waterline(x)+(rand()-.5)*58;
  oval(x,y,rand()*6+1,.5+rand()*.6,rand()<.7?'#f2fff7a1':'#559a9639');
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
  line('M-4 -3l2 3m2 -4v3m4 -1 2 -2','#7d9d706b',1.4);
  if(rand()<.22){oval(-4,-4,1.9,1.6,'#fff8d8');oval(2,-3,1.6,1.7,'#e3ab64')}g.restore()
 }
 function tree(x,y,s,k){
  const [lo,mid,hi]=[['#658e79','#83ac85','#a7c583'],['#ba8278','#e5a697','#f5c6ad'],['#658a73','#7ca488','#96bc97'],['#899b5e','#a7b768','#c3ce81']][k];
  g.save();g.translate(x,y);g.scale(s,s);
  oval(4,1,22,8,'#66896643');
  line('M0 1V-23M0 -8L9 -19M0 -12L-12 -20','#946845',4);
  line('M-1 0V-17','#c6935e',1.5);
  for(const [a,b,z] of [[-9,-26,13],[8,-28,13],[0,-39,15]]){
   oval(a,b,z,z*.99,lo);oval(a-1,b-3,z*.98,z*.92,mid);
   oval(a-4,b-7,z*.71,z*.6,hi);
   for(let i=0;i<11;i++)oval(a+rand()*17-10,b+rand()*13-13,1.5+rand()*2,1+rand()*.9,rand()>.5?'#fff7c448':'#49764f20')
  }
  if(k===3)for(const [a,b] of [[-13,-30],[7,-41],[12,-24]]){oval(a,b,3.6,3.8,'#d77750');oval(a-1,b-1,1.3,1.3,'#fbb575')}
  g.restore()
 }


 const occupied=(x,y)=>Math.abs(y-waterline(x))<46||plots.some(([a,b,w])=>Math.abs(x-a)<w*.58&&y>b-w&&y<b+w*.2)||g.isPointInStroke(ways,(x+r)*2,(y+r)*2);
 g.lineWidth=31;
 for(let k=0;k<1500;k++){
  const x=rand()*n-r,y=rand()*n-r;
  if(!occupied(x,y)&&Math.hypot(x,y)>47)tufts(x,y)
 }
 const grove=[[-130,-224,1.17,2],[-95,-232,.77,0],[85,-193,1.09,1],[122,-179,.72,2],[-192,-54,.86,0],[-132,-20,.65,3],[193,-85,1,2],[58,5,.67,3],[176,51,1.2,1],[-172,90,1.2,1],[-174,130,.53,0],[-142,250,1.05,3],[139,329,1.1,3],[155,290,.86,2],[48,359,1.1,1],[-6,353,.83,2]];
 for(let x=-515;x<535;x+=43)for(let y=-470;y<520;y+=49){
  const a=x+rand()*30,b=y+rand()*33;
  if(Math.abs(a)<194&&b>-274&&b<365||occupied(a,b)||rand()<.39)continue;
  grove.push([a,b,.68+rand()*.73,[0,2,0,3,0,2,1][Math.floor(rand()*7)]])
 }
 grove.sort((a,b)=>a[1]-b[1]);grove.forEach(v=>tree(...v));
 for(let i=0;i<60000;i++)oval(rand()*n-r,rand()*n-r,.58,.45,rand()<.5?'#fff9e32b':'#623b2310');
}
