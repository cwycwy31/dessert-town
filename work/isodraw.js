const isoImages=new Map(),tileHeight=11*Math.sqrt(6),unitPx=22*Math.SQRT2;
function prepareModels(){
 if(isoImages.size)return;
 for(const [k,r] of Object.entries(TownArt)){
  for(const part of ['data','shade']){
   const img=new Image();img.onload=()=>{if(parkMap)parkMap.dirty=true};
   img.src='data:image/webp;base64,'+r[part];isoImages.set(part==='data'?k:k+'Shadow',img)
  }
 }
}
function modelName(k,style){
 if(TownGrid.shop(k)){
  const s=style??progress.decor[+k[4]];
  return s?'style'+s:k+(progress.built[+k[4]]===2?'1':'0')
 }
 return TownGrid.farm(k)?'crop'+(-TownGrid.fields.indexOf(k)):k
}
function isoItem(e,index,x,y,extra={}){
 const [k]=e,[w,h]=TownGrid.sizes[k]||[.6,.6];
 const [u,v]=x===undefined?TownGrid.center(e):[x,y];
 return {e,k,index,u,v,depth:u+v+(w+h)*.12,w,h,...extra}
}
function withinScene(m,x,y,dy=160){
 const [px,py]=TownGrid.project(x,y);
 return px*m.z+m.x>=-110*m.z&&px*m.z+m.x<=390+110*m.z&&py*m.z+m.y>=-60*m.z&&py*m.z+m.y<=m.h+dy*m.z
}
function drawIso(m,t){
 const c=m.ctx,scale=m.scale;
 c.setTransform(scale,0,0,scale,0,0);c.fillStyle='#a7cf6f';c.fillRect(0,0,390,m.h);
 c.translate(m.x,m.y);c.scale(m.z,m.z);
 paintTerrain(c,m,t);
 const stack=[],hits=[],shadows=[];
 function put(name,u,v,h=0,f=1,index=-1,depth=u+v,shade=1,ghost=false){
  if(!withinScene(m,u,v,205))return;
  const img=isoImages.get(name),data=TownArt[name];
  if(!img?.naturalWidth||!data)return;
  const [x,y]=TownGrid.project(u,v,h),w=unitPx*f;
  const [a,b]=G.sizes[m.items[index]?.[0]]||[.48,.48];
  stack.push({img,x:x-data.x*w,y:y-data.y*w,w:data.w*w,h:data.h*w,index,depth,ghost,name,u,v,a,b});
  if(shade)shadows.push({img:isoImages.get(name+'Shadow'),x,y,w,contact:shade,ghost});
 }
 const edit=m.edit;
 function emit(it){
  const {e,k,index,u,v,depth}=it,ghost=!!it.ghost;
  if(k==='lane'||index>=0&&index===edit?.index&&!ghost||!withinScene(m,u,v,215))return;
  if(G.farm(k)){
   const p=fieldState(k),ripe=p.crop&&p.ripe<=Date.now(),kind=p.crop?ripe?p.crop+1:1:-G.fields.indexOf(k);
   put('crop'+kind,u,v,0,1,index,depth,1.46,ghost);return
  }
  const shrink=it.f||(k.startsWith('tree')?.796+.131*Math.abs(Math.sin(index*7)):1);
  put(modelName(k),u,v,0,shrink,index,depth,G.shop(k)?3.22:k==='bed'?1.09:.95*(it.f||1),ghost);
  if(G.shop(k))for(let n=0;n<progress.market.seats[0];n++)
    put('bistro',u-1.23+n*1.28,v+2.23,.042,.76,index,depth+3,.43,ghost)
 }
 for(const it of m.fixed)if(Math.abs(22*(it.u-it.v)*m.z+m.x-195)<195+80*m.z)emit(it);
 for(let i=0;i<m.items.length;i++)emit(isoItem(m.items[i],i));
 if(!edit)for(const p of m.people)put('walk'+p.look+p.facing+p.step,p.u,p.v,p.h,1.09,-1,p.u+p.v+.27,.57);
 if(edit)emit(isoItem(edit.item,edit.index,undefined,undefined,{ghost:true}));
 for(const {img,x,y,w,contact,ghost} of shadows){
  c.globalAlpha=ghost?.58:1;
  if(img?.naturalWidth)c.drawImage(img,x-4*w,y-5*w,10*w,10*w);
  const size=contact;
  c.save();c.translate(x+1.4,y-.5);c.scale(size,size*.47);
  const g=c.createRadialGradient(0,0,1,0,0,28);
  g.addColorStop(0,'#49301ec4');g.addColorStop(.59,'#59402156');g.addColorStop(1,'#5e511c00');
  c.fillStyle=g;c.fillRect(-28,-28,56,56);c.restore()
 }
 // Resolve overlap on the two ground axes, not the pixel height of the roof.
 stack.sort((a,b)=>Number(a.ghost)-Number(b.ghost)||a.depth-b.depth);
 const ordered=[],seen=new Set();
 function drawBehind(p){
  if(seen.has(p))return;seen.add(p);
  for(const q of stack){
   if(q.ghost||seen.has(q)||p.x>=q.x+q.w||q.x>=p.x+p.w||p.y>=q.y+q.h||q.y>=p.y+p.h)continue;
   if((q.u+q.a*.5<=p.u-p.a*.5||q.v+q.b*.5<=p.v-p.b*.5)&&
      !(p.u+p.a*.5<=q.u-q.a*.5||p.v+p.b*.5<=q.v-q.b*.5))drawBehind(q)
  }
  ordered.push(p)
 }
 stack.forEach(drawBehind);
 for(const o of ordered){
  c.globalAlpha=o.ghost?(edit.valid?.8:.43):1;
  c.drawImage(o.img,o.x,o.y,o.w,o.h);
  if(o.index>=0)hits.push(o)
 }
 c.globalAlpha=1;
 if(edit){
  const [k,x,y]=edit.item,[w,h]=TownGrid.sizes[k];
  if(k!=='lane'){
  c.lineJoin='round';c.beginPath();for(const p of [[x,y],[x+w,y],[x+w,y+h],[x,y+h]])c.lineTo(...TownGrid.project(...p));
  c.closePath();c.strokeStyle='#fffde3';c.lineWidth=5/m.z;c.stroke();
  c.lineWidth=3/m.z;c.strokeStyle=edit.valid?'#24a340':'#ef3829';c.stroke()}
 }else{
  m.items.forEach((e,i)=>{
   let label='';
   if(G.farm(e[0])){
    const p=fieldState(e[0]);
    if(p.crop&&p.ripe>Date.now())label=Math.ceil((p.ripe-Date.now())/1000)+' 秒'
   }
   if(TownGrid.shop(e[0])){
    const j=+e[0][4],q=progress.market.queue[j][0],stock=M.stock(progress,j);
    if(q)label='烘焙 '+Math.max(1,Math.ceil((q.end-Date.now())/1000))+' 秒';
    else if(stock)label='在售 × '+stock;
   }
   if(label){
    const [x,y]=TownGrid.project(...TownGrid.center(e));c.save();c.translate(x,y+27);c.scale(1/m.z,1/m.z);
    c.fillStyle='#fff4d9';c.font='bold 13px system-ui';const w=c.measureText(label).width+18;rectPath(c,-w/2,-12,w,24,8);c.fill();c.textAlign='center';c.fillStyle='#793c1b';c.fillText(label,0,5);c.restore()
   }
  })
 }
 m.hits=hits;m.dirty=false
}
function pickIso(m,point){
 const [u,v]=worldTile(m,point),[x,y]=TownGrid.project(u,v);
 for(let i=m.hits.length-1;i>=0;i--){
  const o=m.hits[i],a=(x-o.x)/o.w,b=(y-o.y)/o.h;
  if(a<0||b<0||a>=1||b>=1)continue;
  const probe=m.probe;probe.clearRect(0,0,1,1);probe.drawImage(o.img,Math.floor(o.img.width*a),Math.floor(o.img.height*b),1,1,0,0,1,1);
  if(probe.getImageData(0,0,1,1).data[3]>45)return o.index
 }
 const e=m.scene.cells.get(TownGrid.key(Math.floor(u),Math.floor(v)));
 return e?m.items.indexOf(e):-1
}
