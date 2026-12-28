const isoImages=new Map(),tileHeight=11*Math.sqrt(6),unitPx=22*Math.SQRT2;
function prepareModels(){
 if(isoImages.size)return;
 for(const [k,r] of Object.entries(TownArt)){
  const img=new Image();img.src='data:image/webp;base64,'+r.data;
  img.onload=()=>{if(parkMap)parkMap.dirty=true};isoImages.set(k,img)
 }
}
function modelName(k,style){
 if(TownGrid.shop(k)){
  const s=style??progress.decor[+k[4]];
  return s?'style'+s:k+(progress.built[+k[4]]===2?'1':'0')
 }
 return k==='farm'?'crop2':k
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
  if(!withinScene(m,u,v))return;
  const img=isoImages.get(name),data=TownArt[name];
  if(!img?.naturalWidth||!data)return;
  const [x,y]=TownGrid.project(u,v,h),w=unitPx*f;
  stack.push({img,x:x-data.x*w,y:y-data.y*w,w:data.w*w,h:data.h*w,index,depth,ghost,name});
  if(shade){shadows.push([x,y,shade]);if(name.startsWith('tree'))shadows.push([x,y,.53])}
 }
 const edit=m.edit;
 function emit(it){
  const {e,k,index,u,v,depth}=it,ghost=!!it.ghost;
  if(index>=0&&index===edit?.index&&!ghost||!withinScene(m,u,v))return;
  if(k==='farm'){
   const p=progress.market,ripe=p.crop&&p.ripe<=Date.now(),kind=p.crop?ripe?p.crop+1:1:0;
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)
    put('crop'+kind,u+a,v+b,0,1,index,u+v+a+b,0,ghost);
   for(let k=-1;k<=1;k++){
    if(k!==0)put('rail',u+k*.8,v-1.36,.12,.77,index,u+v+k*.8-1.23,0,ghost)
   }
   if(p.field===2)put('fence',u-1.42,v,.15,1.25,index,u+v+.1,0,ghost);
   const pt=TownGrid.project(u,v);shadows.push([pt[0],pt[1],2.35]);return
  }
  if(k==='lane'){
   if(m.catalog||edit){const [x,y]=TownGrid.project(u,v);c.fillStyle='#c47c37';c.beginPath();c.arc(x,y,5,0,7);c.fill()}
   return
  }
  put(modelName(k),u,v,0,it.f||1,index,depth,TownGrid.shop(k)?3.25:k==='bed'?1.05:k==='rail'||k==='fence'?.56:1.27*(it.f||1),ghost);
  if(TownGrid.shop(k)){
   const j=+k[4],seats=progress.market.seats[j];
   for(let n=0;n<seats;n++)put('bistro',u-.78+n*1.13,v+1.68,.045,.74,index,depth+2,.57,ghost)
  }
 }
 for(const it of m.fixed)if(Math.abs(22*(it.u-it.v)*m.z+m.x-195)<195+80*m.z)emit(it);
 for(let i=0;i<m.items.length;i++)emit(isoItem(m.items[i],i));
 const [bu,bv]=TownGrid.bridge;put('bridge',bu,bv,0,1,-1,bu+bv-2,0);
 put('bridgeNear',bu,bv,0,1,-1,bu+bv+2.3,0);
 if(!edit)for(const p of m.people)put('guest'+p.look,p.u,p.v,p.h,1.02,-1,p.u+p.v+.27,.57);
 if(edit)emit(isoItem(edit.item,edit.index,undefined,undefined,{ghost:true}));
 for(const [x,y,size] of shadows){
  c.save();c.translate(x+1.4,y-.5);c.scale(size,size*.47);
  const g=c.createRadialGradient(0,0,1,0,0,28);
  g.addColorStop(0,'#573819b3');g.addColorStop(.58,'#68502a6b');g.addColorStop(1,'#76531d00');
  c.fillStyle=g;c.fillRect(-28,-28,56,56);c.restore()
 }
 stack.sort((a,b)=>Number(a.ghost)-Number(b.ghost)||a.depth-b.depth);
 for(const o of stack){
  c.globalAlpha=o.ghost?(edit.valid?.8:.43):1;
  c.drawImage(o.img,o.x,o.y,o.w,o.h);
  if(o.index>=0)hits.push(o)
 }
 c.globalAlpha=1;
 if(edit){
  const [k,x,y]=edit.item,[w,h]=TownGrid.sizes[k];
  c.lineJoin='round';c.beginPath();for(const p of [[x,y],[x+w,y],[x+w,y+h],[x,y+h]])c.lineTo(...TownGrid.project(...p));
  c.closePath();c.strokeStyle='#fffde3';c.lineWidth=5/m.z;c.stroke();
  c.lineWidth=3/m.z;c.strokeStyle=edit.valid?'#24a340':'#ef3829';c.stroke();
 }else{
  m.items.forEach((e,i)=>{
   let label='';
   if(e[0]==='farm'&&progress.market.crop)label=progress.market.ripe<=Date.now()?'可收获':Math.ceil((progress.market.ripe-Date.now())/1000)+' 秒';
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
