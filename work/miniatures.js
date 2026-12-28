// Offline orthographic model renderer. Units are town tiles, Z is height.
// The rasterizer and models live in the repo so all variants share one lighting rig.
const sharp=require('sharp'),fs=require('node:fs');
const {cos,sin,PI,hypot,min,max,sqrt,round,floor,abs}=Math;
const tau=PI*2,clip=(x,l=0,h=1)=>min(h,max(l,x)),unit=([a,b,c])=>{let k=hypot(a,b,c)||1;return [a/k,b/k,c/k]};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
let seed=1;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const light=unit([.09,.66,1.16]),eye=unit([sqrt(3/8),sqrt(3/8),.5]),right=unit([1,-1,0]),down=unit([1,1,-sqrt(6)]);
const triangles=[];
let matrix=(x,y,z)=>[x,y,z];
function group(x,y,z,rot,fn,tilt=0){
 const old=matrix;
 matrix=(u,v,h,n)=>{let a=u*cos(tilt)-h*sin(tilt),b=h*cos(tilt)+u*sin(tilt);
  return old(a*cos(rot)-v*sin(rot)+(n?0:x),a*sin(rot)+v*cos(rot)+(n?0:y),b+(n?0:z),n)
 };fn();matrix=old
}
function mesh(u,v,p,color){
 const verts=[];
 for(let j=0;j<=v;j++)for(let i=0;i<=u;i++){
  const [x,y,z,a,b,c]=p(i/u,j/v,i,j);
  verts.push([...matrix(x,y,z),...unit(matrix(a,b,c,true))]);
  if(i*j){
   const k=verts.length-1,l=k-u-1;
   triangles.push([verts[l-1],verts[l],verts[k],color],[verts[l-1],verts[k-1],verts[k],color])
  }
 }
}
function ball(x,y,z,a,b,c,color,n=14){
 mesh(n*2,n,(s,t)=>{let h=cos(PI*t),r=sin(PI*t),u=r*cos(tau*s),v=r*sin(tau*s);
  return [x+a*u,y+b*v,z+c*h,u/a,v/b,h/c]},color)
}
function box(x,y,z,w,d,h,r,color){
 const sides=[w/2,d/2,h/2];r=min(...sides,r)*.999;
 let slices=sides.map(t=>r<.008?[-t,t]:[-t,-t+r*.44,-t+r,t-r,t-r*.44,t]);
 for(let axis=0;axis<3;axis++)for(let sign of [-1,1]){
  const a=(axis+1)%3,b=(axis+2)%3;
  mesh(slices[a].length-1,slices[b].length-1,(s,t,i,j)=>{
   const v=[0,0,0];v[axis]=sign*sides[axis];v[a]=slices[a][i];v[b]=slices[b][j];
   const core=v.map((n,k)=>clip(n,-sides[k]+r,sides[k]-r)),n=unit(v.map((p,k)=>p-core[k]));
   if(!r)n[axis]=sign;
   return [x+core[0]+n[0]*r,y+core[1]+n[1]*r,z+core[2]+n[2]*r,...n]
  },color)
 }
}
function pot(x,y,z,shape,color,N=30){
 for(let j=1;j<shape.length;j++){
  const [a,h]=shape[j-1],[b,k]=shape[j];
  mesh(N,1,(s,t)=>{const r=t?b:a,l=cos(tau*s),q=sin(tau*s);return [x+l*r,y+q*r,z+(t?k:h),l*(k-h),q*(k-h),a-b]},color)
 }
}
const disc=(x,y,z,r,h,color)=>pot(x,y,z,[[r*.9,-h/2],[r,-h*.28],[r,h*.3],[r*.94,h/2],[0,h/2]],color);
function raster(items,X,Y,Z,w,h,cx,cy,res,shadow){
 const depth=new Float32Array(w*h).fill(-1e5),colors=shadow?null:new Uint32Array(w*h),normals=shadow?null:new Float32Array(w*h*3);
 const coord=new Map();
 function proj(v){
  let s=coord.get(v);if(s)return s;
  s=[cx+dot(v,X)*res,cy+dot(v,Y)*res,dot(v,Z)*res];coord.set(v,s);return s
 }
 for(const [a,b,c,color] of items){
  const [x,y,d]=proj(a),[xx,yy,e]=proj(b),[xxx,yyy,f]=proj(c);
  const ax=xx-x,ay=yy-y,bx=xxx-x,by=yyy-y,det=ax*by-ay*bx;
  if(abs(det)<1e-6)continue;
  const l=max(0,Math.ceil(min(x,xx,xxx))),r=min(w-1,floor(max(x,xx,xxx)));
  const top=max(0,Math.ceil(min(y,yy,yyy))),bot=min(h-1,floor(max(y,yy,yyy)));
  for(let j=top;j<=bot;j++)for(let i=l;i<=r;i++){
   const u=((i-x)*by-(j-y)*bx)/det,v=((j-y)*ax-(i-x)*ay)/det;
   if(u<-.00001||v<-.00001||u+v>1.00001)continue;
   const t=1-u-v,z=d*t+e*u+f*v,p=j*w+i;if(z<=depth[p])continue;
   depth[p]=z;
   if(!shadow){
    colors[p]=color;
    for(let k=0;k<3;k++)normals[3*p+k]=a[3+k]*t+b[3+k]*u+c[3+k]*v
   }
  }
 }
 return {depth,colors,normals}
}
const sr=unit([light[1],-light[0],0]),sd=unit([light[2]*light[0],light[2]*light[1],-(light[0]**2)-light[1]**2]);
async function bake(name,draw,size=5){
 seed=3284;triangles.length=0;draw();
 const res=94,sw=768;
 let lx=0,ly=0,hx=0,hy=0;
 for(const tri of triangles)for(const v of tri.slice(0,3)){
  const x=dot(v,right)*res,y=dot(v,down)*res;
  lx=min(lx,x);hx=max(hx,x);ly=min(ly,y);hy=max(hy,y)
 }
 const w=Math.ceil(hx-lx)+8,h=Math.ceil(hy-ly)+8,cx=4-lx,cy=4-ly;
 const shadow=raster(triangles,sr,sd,light,sw,sw,sw/2,sw/2,res,true).depth;
 const {depth,colors,normals}=raster(triangles,right,down,eye,w,h,cx,cy,res);
 const pixels=Buffer.alloc(w*h*4);
 const steps=Array.from({length:28},(_,i)=>{let r=2+res*.53*((i+1)/28)**2;return [round(r*cos(2.4*i)),round(r*sin(2.4*i))]});
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const p=y*w+x,d=depth[p];if(d< -5000)continue;
  const n=unit([normals[3*p],normals[3*p+1],normals[3*p+2]]);
  const pos=right.map((u,i)=>u*(x-cx)+down[i]*(y-cy)+eye[i]*d);
  const sx=round(sw/2+dot(pos,sr)),sy=round(sw/2+dot(pos,sd)),sz=dot(pos,light);
  const bright=max(0,dot(n,light)),ex=dot(n,right),ey=dot(n,down),ez=dot(n,eye);
  let occlusion=0,blocked=0;
  for(const [u,v] of steps){
   if(x+u<0||x+u>=w||y+v<0||y+v>=h)continue;
   const dz=depth[p+v*w+u]-d;if(abs(dz)>res)continue;
   occlusion+=max(0,(u*ex+v*ey+dz*ez)/sqrt(u*u+v*v+dz*dz)-.05)*(1-abs(dz)/res)
  }
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(shadow[(sy+i)*sw+sx+j]>sz+3.2)blocked++;
  const ao=1-clip(occlusion*.042,0,.42);
  const b=(.725+.085*n[2]+.31*bright*(1-blocked/25*.83)+.03*ex)*ao;
  const rim=(1-clip(ez))**3*.09,grain=(rand()-.5)*4;
  for(let k=0;k<3;k++){
   const base=(colors[p]>>>(16-k*8))&255;
   pixels[4*p+k]=clip(round((base*(b+(1-b)*[.04,0,.11][k])+rim*(255-base)+grain)),0,255)
  }
  pixels[4*p+3]=255
 }
 const width=Math.ceil(w*.78),height=Math.ceil(h*.78);
 const data=await sharp(pixels,{raw:{width:w,height:h,channels:4}}).resize(width,height,{fit:'fill'}).webp({quality:92,alphaQuality:95}).toBuffer();
 return {name,w:w/res,h:h/res,x:cx/res,y:cy/res,data:data.toString('base64')}
}


const cream=0xffedbd,milk=0xfff6dc,caramel=0xbe683d,honey=0xffc257,plank=0xd9904e,oak=0x905035,cocoa=0x6c3926,moss=0x669c37,leaf=0x96c942,red=0xf5483d;
function berry(x,y,z,r,color=red){
 group(x,y,z,0,()=>{
  ball(0,0,0,r,r,r*1.08,color,18);
  for(let i=0;i<7;i++)group(0,0,r*1.014,i*tau/7,()=>ball(r*.36,0,.02,r*.48,r*.21,r*.11,i%2?moss:leaf,8),-.38);
  ball(0,0,r*.98,r*.12,r*.14,r*.34,moss,7);
  if(r>.29)for(let h of [-.32,.14,.54])for(let a=0;a<12;a++){
   const v=a*tau/12+h,k=r*sqrt(1-(h/1.08)**2);
   ball(k*cos(v),k*sin(v),h*r,r*.046,r*.046,r*.079,honey,5)
  }
 })
}
function bloom(x,y,z,r,c){
 for(let a=0;a<5;a++)ball(x+cos(a*tau/5)*r*.61,y+sin(a*tau/5)*r*.61,z,r*.47,r*.47,r*.39,c,5);
 ball(x,y,z+r*.12,r*.45,r*.45,r*.42,honey,6)
}
function frame(door){
 const width=door?.55:.95;
 // Glazed shopfront, timber mouldings, deep sill and a striped valance.
 box(1.57,0,1.13,.11,width*2+.18,1.66,.055,oak);
 box(1.65,0,1.13,.08,width*2,1.48,.035,0x673e38);
 box(1.7,0,1.18,.035,width*1.84,1.25,.01,0x963d26);
 box(1.73,0,1.24,.043,width*1.72,1.02,.015,0xffc36a);
 for(let t of [-1,0,1])box(1.775,t*width*.87,1.22,.06,.065,1.21,.02,caramel);
 box(1.77,0,1.47,.06,width*1.87,.055,.022,caramel);
 box(1.78,0,.56,.24,width*2.22,.14,.05,plank);
 if(door){
  box(1.78,0,.43,.115,width*2,.42,.04,caramel);
  box(1.78,0,1.07,.08,.52,1.45,.04,0xcc7841);
  box(1.84,0,1.32,.04,.36,.58,.03,0xffdd86);
  ball(1.87,-.18,.81,.065,.06,.06,honey,8);
  box(1.82,0,.11,.41,1.26,.21,.06,plank)
 }else{
  for(let i=-2;i<=2;i++){
   ball(1.82,i*.32,.76,.15,.15,.135,milk,7);
   ball(1.82,i*.32,.89,.076,.076,.069,red,7)
  }
 }
 const cols=door?7:9;
 for(let i=0;i<cols;i++){
  const step=(width*2+.43)/cols,color=i%2?milk:0xf15e51;
  group(1.79,step*(i-(cols-1)*.5),2.07,0,()=>box(0,0,0,.68,step+.01,.13,.056,color),-.48);
  ball(2.07,step*(i-(cols-1)*.5),1.9,.082,.56*step,.134,color,9)
 }
}
const roofs=[[0xe84640,0xf35447,0xff6d55,0x9e3831],[0x6aa654,0x80bc69,0x9fce72,0x44764b],[0x7970bf,0x9883d1,0xafa2e2,0x574895],[0xf49329,0xffad40,0xffc852,0xc6782b],[0xd65c83,0xf7789a,0xff9bb2,0xaf4567]];
function bakery(j=0,large=false,style=0){
 const palette=style===2?[0x83b7cf,0xbee2e9,0xfffaf1]:roofs[style===1?4:j];
 box(0,0,.15,3.42,3.42,.28,.13,0xd49660);
 box(0,0,1.32,3.13,3.13,2.39,.25,cream);
 box(0,0,.39,3.23,3.23,.31,.1,0xe89d69);
 for(let i of [-1,1])for(let k of [-1,1]){
  box(i*1.45,k*1.45,1.29,.26,.26,2.18,.088,plank);
  box(i*1.45,k*1.45,.45,.35,.35,.39,.1,caramel)
 }
 frame(true);
 group(0,0,0,PI/2,()=>frame(false));
 for(let side of [-1,1]){
  const x=1.45,y=side*1.12;
  disc(x,y,.35,.28,.5,caramel);ball(x,y,.72,.34,.32,.37,leaf,9);
  bloom(x+.11,y,.99,.19,milk)
 }
 box(0,0,2.38,3.66,3.65,.29,.14,oak);
 box(0,0,2.53,3.82,3.82,.26,.12,milk);
 // Rounded hip roof with overlapping confectionery tiles.
 for(let i=0;i<5;i++){
  let w=3.8-i*.52,h=2.75+i*.225;
  box(0,0,h,w,w,.45,.215,palette[i%2]);
  for(let a=0;a<2;a++)for(let t=0;t<9-i;t++){
   const count=9-i;
   group(0,0,0,a*PI/2,()=>box(w*.5-.145,(t-(count-1)/2)*(w-.32)/count,h+.015,.36,(w-.31)/count,.35,.164,palette[1+(t+i)%2]))
  }
 }
 for(let a=0;a<2;a++)for(let t=-4;t<=4;t++)group(0,0,0,a*PI/2,()=>ball(1.84,t*.404,2.49,.105,.239,.18,milk,9));
 box(-1,-.8,3.44,.59,.62,1.28,.099,caramel);
 box(-1,-.8,4.03,.74,.76,.24,.082,cream);box(-1,-.8,4.143,.46,.48,.066,.035,oak);
 for(let k=0;k<8;k++)ball(.59*cos(k*PI/4)+.04,.59*sin(k*PI/4)+.04,3.82,.35,.35,.27,milk,10);
 if(style===1){
  for(let k=0;k<7;k++)bloom(cos(k*2.4)*.47,sin(k*2.4)*.47,4+k*.063,.47,k%2?0xffadb4:0xffd8d2)
 }else if(style===2){
  ball(0,0,4.09,.53,.53,.5,milk);ball(0,0,4.73,.43,.43,.42,milk);
  disc(0,0,4.42,.486,.117,red);for(let s of [-1,1])ball(.3+s*.11,.3-s*.11,4.75,.062,.062,.066,cocoa,8);
  ball(.32,.32,4.62,.094,.094,.088,honey,8);
  for(let a=0;a<2;a++)group(0,0,0,a*PI/2,()=>{for(let k=-2;k<=2;k++)ball(1.79,k*.69,2.92,.22,.42,.19,milk,9)})
 }else if(j===1){
  group(0,0,4.27,.35,()=>ball(0,0,0,.48,.55,.74,0xffcc30),-.64);ball(.21,-.25,4.91,.16,.39,.087,leaf,9)
 }else if(j===2){
  for(let i=0;i<5;i++){
   const a=i*tau/5;group(Math.sin(a)*.31,-Math.sin(a)*.31,4.27+Math.cos(a)*.44,-PI/4,()=>ball(0,0,0,.275,.29,.4,0xffcb2a),a)
  }
  ball(0,0,4.27,.41,.41,.41,0xffd344)
 }else if(j===3){
  for(let i=0;i<5;i++)disc(0,0,3.97+i*.235,.666-i*.098,.21,i%2?0xffbd32:honey);
  ball(.48,.39,4.26,.127,.123,.137,cocoa,8)
 }else if(j===4){
  for(let x of [-.39,.39])pot(x,-x,3.92,[[0,0],[.38,.01],[.09,1.05],[0,1.16]],0xfb709f,16);
  ball(0,0,4.4,.26,.26,.61,0xffdf95,9)
 }else berry(.04,.04,4.26,.62);
 if(large){
  for(let k of [-1,1])berry(.86,k*.72,3.57,.31,0xf04442);
  box(0,0,.21,3.51,3.49,.18,.09,0xffbd57);
  for(let y of [-1.73,1.73]){
   disc(1.46,y,1.07,.065,1.74,oak);disc(1.46,y,1.69,.16,.13,caramel);
   ball(1.46,y,1.97,.205,.205,.29,0xffd55f,10)
  }
 }
}

function tree(t){
 const colors=[[0x5e9b42,0x77b342,0x8aca48,0xb9dc55],[0xcf757c,0xf99598,0xffb0a8,0xffc8b3],[0x3e8762,0x539b5d,0x73b765,0x9ccb66]][t];
 disc(0,0,.71,.172,1.41,oak);
 if(t===2){
  for(let i=0;i<3;i++){
   const r=.98-i*.176;
   pot(0,0,.53+i*.615,[[0,0],[r*.91,.08],[r,.23],[r*.9,.45],[r*.5,1.09],[r*.17,1.34],[0,1.37]],colors[i+1],12);
  }
  return
 }
 ball(0,0,1.78,.99,.98,.98,colors[0]);
 for(let k=0;k<10;k++){
  const a=k*2.4,r=.69-(k>6?.28:0);
  ball(cos(a)*r,sin(a)*r,1.38+k*.11,.55,.55,.54,colors[k<4?1:2],11)
 }
 ball(.03,.05,2.46,.78,.77,.68,colors[2]);
 for(let i=0;i<24;i++){
  const a=i*2.4,h=rand()*1.5+1.46,r=sqrt(max(.1,1.12-(h-1.83)**2));
  const x=r*cos(a),y=r*sin(a);
  if(t)bloom(x,y,h,.14,i%3?0xffd9cc:milk);
  else if(i%3===0)ball(x,y,h,.164,.164,.17,red,9);
  else ball(x,y,h,.18,.18,.17,colors[3],8)
 }
}
function flowers(t){
 const w=t?1.79:.92;
 box(0,0,.125,w,.89,.24,.11,plank);box(0,0,.255,w+.08,.95,.13,.06,cream);
 box(0,0,.318,w-.08,.8,.12,.06,cocoa);
 for(let i=0;i<(t?13:6);i++){
  const x=(rand()-.5)*(w-.2),y=(rand()-.5)*.62,z=.49+rand()*.16;
  ball(x,y,z-.08,.23,.2,.22,i%2?leaf:moss,6);
  if(i%2||i%3===0)bloom(x,y,z+.08,.154,[milk,0xff535c,0xffbe28][i%3])
 }
}
function crop(t){
 box(0,0,.055,.996,.996,.125,.055,0xa75e35);
 box(0,0,.119,.89,.89,.063,.031,0xc4864b);
 for(let i=-1;i<2;i++)box(i*.27,0,.16,.24,.88,.12,.06,0x96512d);
 if(t<0)return;
 for(let x of [-.2,.22])for(let y of [-.21,.21]){
  for(let i=0;i<5;i++)group(x,y,.2,i*tau/5,()=>ball(.115,0,0,t?.187:.119,.104,.084,i%3?leaf:moss,6),.7);
  if(t>0)ball(x,y,.41,.123,.133,.17,[0,red,honey,0x6afaa4,0x535caa][t],8)
 }
}
function bridge(front=false){
 for(let i=-7;i<=7;i++){
  let y=i*.302,h=.13+.19*cos(i*.19);
  if(!front)box(0,y,h,1.94,.31,.19,.05,i%2?0xd08a4a:0xe9a960);
  for(let x of [front?.92:-.92]){
   if(i%3===0||abs(i)===7){
    box(x,y,h+.3,.165,.18,.86,.04,oak);
    box(x,y,h+.73,.213,.212,.136,.04,0xffdb85)
   }
   box(x,y,h+.586,.14,.35,.113,.047,0xad622f);
   box(x,y,h+.32,.087,.34,.085,.037,0xb87b44)
  }
 }
}
function fence(){
 for(let y of [-.79,.79]){box(0,y,.355,.163,.158,.71,.045,0xf8dfb0);ball(0,y,.715,.092,.092,.069,milk,6)}
 for(let z of [.25,.53])box(0,0,z,.099,1.76,.126,.033,0xffedce)
}
function bistro(){
 disc(0,0,.32,.095,.6,oak);disc(0,0,.6,.41,.112,plank);disc(0,0,.668,.384,.042,cream);
 disc(0,0,.737,.083,.12,caramel);bloom(0,0,.84,.148,red);
 for(const x of [-.57,.57]){
  disc(x,0,.19,.066,.35,oak);disc(x,0,.369,.198,.106,leaf);
  box(x*1.29,0,.548,.072,.34,.38,.034,leaf)
 }
}
function guest(t){
 const c=[0xffddc7,0xfff0db,0xc88955][t];
 ball(0,0,.39,.31,.31,.31,[0x71ad66,0xff916a,0x68bcd5][t]);
 for(const s of [-1,1]){
  ball(s*.14,-s*.14,.14,.135,.135,.123,c,8);ball(-s*.23,s*.23,.97,.122,.122,t===1?.32:.14,c,9)
 }
 ball(0,0,.737,.41,.41,.35,c);
 for(let s of [-1,1]){ball(.259+s*.1,.259-s*.1,.77,.049,.049,.063,cocoa,8);ball(s*.23,-s*.23,.439,.11,.11,.142,c,7)}
 ball(.278,.278,.676,.04,.04,.03,oak,6);
 if(!t)berry(0,0,1.09,.215);
}
const models={};
for(let k=0;k<5;k++)for(let u=0;u<2;u++)models['shop'+k+u]=()=>bakery(k,u);
for(let t=0;t<3;t++){models['tree'+t]=()=>tree(t);models['guest'+t]=()=>guest(t)}
for(let t=-1;t<=4;t++)models['crop'+(t+1)]=()=>crop(t);
for(let s=1;s<=2;s++)models['style'+s]=()=>bakery(0,true,s);
Object.assign(models,{bed:()=>flowers(1),bistro,bridge,bridgeNear:()=>bridge(true),fence,rail:()=>group(0,0,0,-PI/2,fence)});
(async()=>{
 const result={};
 for(let [key,f] of Object.entries(models))result[key]=await bake(key,f);
 fs.writeFileSync('work/miniatures.json',JSON.stringify(result));
 console.log('Baked',Object.keys(result).length,'models');
})().catch(e=>{console.error(e);process.exitCode=1})
