// Offline orthographic model renderer. Units are town tiles, Z is height.
// The rasterizer and models live in the repo so all variants share one lighting rig.
const sharp=require('sharp'),fs=require('node:fs');
const {cos,sin,PI,hypot,min,max,sqrt,round,floor,abs}=Math;
const tau=PI*2,clip=(x,l=0,h=1)=>min(h,max(l,x)),unit=([a,b,c])=>{let k=hypot(a,b,c)||1;return [a/k,b/k,c/k]};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
let seed=1;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const light=unit([.03,.63,1.14]),eye=unit([sqrt(3/8),sqrt(3/8),.5]),right=unit([1,-1,0]),down=unit([1,1,-sqrt(6)]);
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
 // Project the actual silhouette along the same sunlight vector onto Z = 0.
 const X=[Math.SQRT1_2,-Math.SQRT1_2,Math.SQRT1_2*(light[1]-light[0])/light[2]];
 const Y=[.353553,.353553,-.353553*(light[0]+light[1])/light[2]];
 const side=300;
 const mask=raster(triangles,X,Y,[0,0,1],side,side,120,150,30,true).depth;
 const shadowPixels=Buffer.alloc(mask.length*4);
 for(let i=0;i<mask.length;i++)if(mask[i]>-100){
  shadowPixels.set([56,61,24,round(97-clip(mask[i]/120)*28)],i*4)
 }
 const shade=await sharp(shadowPixels,{raw:{width:side,height:side,channels:4}}).blur(3.2).webp({quality:75,alphaQuality:82}).toBuffer();
 return {name,w:w/res,h:h/res,x:cx/res,y:cy/res,data:data.toString('base64'),shade:shade.toString('base64')}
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
function bistro(){
 disc(0,0,.32,.095,.6,oak);disc(0,0,.6,.41,.112,plank);disc(0,0,.668,.384,.042,cream);
 disc(0,0,.737,.083,.12,caramel);bloom(0,0,.84,.148,red);
 for(const x of [-.57,.57]){
  disc(x,0,.19,.066,.35,oak);disc(x,0,.369,.198,.106,leaf);
  box(x*1.29,0,.548,.072,.34,.38,.034,leaf)
 }
}
function guest(t,step=1){
 const c=[0xffddc7,0xfff0db,0xc88955][t];
 ball(0,0,.39,.31,.31,.31,[0x71ad66,0xff916a,0x68bcd5][t]);
 for(const s of [-1,1]){
  ball(s*.14+s*step*.068,-s*.14+s*step*.068,.14+Math.max(.0,s*step*.051),.135,.135,.123,c,8);ball(-s*.23,s*.23,.97,.122,.122,t===1?.32:.14,c,9)
 }
 ball(0,0,.737,.41,.41,.35,c);
 for(let s of [-1,1]){ball(.259+s*.1,.259-s*.1,.77,.049,.049,.063,cocoa,8);ball(s*.23,-s*.23,.439,.11,.11,.142,c,7)}
 ball(.278,.278,.676,.04,.04,.03,oak,6);
 disc(0,0,.55,.302,.089,t===1?0xf1695c:0xfbbd43);
 box(-.221,-.223,.405,.217,.196,.356,.055,0xb66937);
 for(const s of [-1,1])ball(.224+s*.157,.224-s*.157,.69,.051,.047,.042,0xff9a88,6);
 if(!t)berry(0,0,1.09,.215);
 if(t===1)bloom(-.197,.238,1.106,.152,red);
 if(t===2){disc(0,0,1.042,.428,.076,honey);ball(0,0,1.102,.298,.298,.124,plank);disc(0,0,1.119,.281,.057,red)}
}

// The bakery has a pastry counter on the south side, an arched mint front
// door to the east and a real ridgeline running parallel to the entry road.
function bakery(up=false,style=0){
 const trim=0xffedc9,redwood=0xa65331,blue=0x4e9f98,hue=style===1?0xe26d88:style===2?0x6095b1:0xd9533f;
 box(0,0,.12,4.59,4.55,.25,.117,0xc57848);box(0,0,.24,4.5,4.47,.17,.066,0xf2bc7a);
 box(0,0,1.49,4.16,4.13,2.58,.23,cream);
 for(let j=-2;j<=2;j++){
  box(2.08,j*.8,.48,.18,.79,.31,.043,plank);
  box(j*.8,2.06,.48,.79,.17,.31,.043,plank)
 }
 for(const x of [-1,1])for(const y of [-1,1]){
  box(1.9*x,1.89*y,1.48,.29,.31,2.41,.086,0xbb7140);
  box(1.9*x,1.89*y,.44,.41,.41,.42,.104,redwood)
 }
 // Timber fascia, gable infill, and a recessed round attic window.
 for(let i=-10;i<=10;i++){
  const h=1.79-abs(i)*.154;
  box(0,i*.192,2.55+h/2,4.104,.195,h,.031,i%2?0xffda98:0xffe3aa)
 }
 box(2.12,0,2.67,.22,4.3,.166,.051,caramel);
 for(const [x,r,c] of [[2.105,.496,oak],[2.145,.433,trim],[2.185,.34,0x497575]])
  group(x,0,3.32,0,()=>disc(0,0,0,r,.104,c),PI/2);
 for(let i of [-1,1])box(2.25,0,3.32,.072,i<0?.65:.062,i>0?.65:.062,.03,plank);
 // Rounded glazed entry, brass knob and pastry shop sign.
 for(const [a,r,c] of [[2.102,.69,caramel],[2.158,.575,0x794633],[2.193,.516,blue]]){
  box(a,0,1.02,.14,2*r,1.49,.048,c);group(a,0,1.713,0,()=>disc(0,0,0,r,.137,c),PI/2)
 }
 box(2.297,0,1.62,.07,.73,.764,.035,trim);box(2.33,0,1.62,.045,.638,.66,.019,0x3e7378);
 box(2.35,0,1.61,.045,.635,.042,.016,trim);box(2.35,0,1.61,.045,.044,.67,.017,trim);
 for(const x of [-1,1]){box(2.27,x*.234,.868,.051,.382,.472,.022,0x3b807e);box(2.308,x*.234,.866,.035,.302,.373,.015,0x72b8a5)}
 ball(2.359,-.38,1.13,.078,.08,.087,0xffc146);
 box(2.35,0,.135,.592,1.67,.269,.091,plank);box(2.259,0,.268,.433,1.46,.126,.056,trim);
 box(2.24,-1.28,2.43,.81,.094,.09,.028,oak);
 box(2.585,-1.28,2.24,.057,.064,.362,.019,oak);
 ball(2.56,-1.27,1.86,.157,.398,.412,redwood);
 ball(2.64,-1.27,1.855,.115,.339,.334,honey);
 berry(2.752,-1.221,1.852,.181);
 for(let i of [-1,1]){
  const u=i*1.33;
  disc(2.18,u,.48,.284,.45,0xc76539);disc(2.18,u,.67,.318,.113,plank);
  for(let n=0;n<6;n++)ball(2.18+.15*cos(n*2),u+.15*sin(n*2),.79+.043*n,.183,.201,.198,n%2?moss:leaf,8);
  for(let n=0;n<4;n++)bloom(2.283+.16*cos(n*1.6),u+.16*sin(n*1.6),1.019+.062*n,.127,n%2?red:milk)
 }
 group(0,0,0,PI/2,()=>{
  box(2.074,0,1.444,.187,3.15,1.527,.077,oak);
  box(2.171,0,1.48,.069,2.974,1.327,.033,0x49706d);
  for(let j=-3;j<=3;j+=2)box(2.208,j*.472,1.46,.092,.075,1.39,.023,trim);
  box(2.25,0,1.497,.065,2.89,.068,.032,trim);
  box(2.266,0,.839,.449,3.253,.179,.082,plank);
  for(let i=-3;i<=3;i++){
   ball(2.276,i*.397,1.033,.169,.183,.17,i%2?milk:0xd98c3e,9);
   if(i%2)ball(2.276,i*.397,1.197,.086,.089,.09,red,7)
  }
  for(let i=-5;i<=5;i++){
   const c=i%2?trim:hue;
   group(2.304,i*.317,2.296,0,()=>box(0,0,0,.88,.336,.165,.074,c),-.505);
   ball(2.66,i*.317,2.023,.09,.176,.164,c,8)
  }
 });

 // Overlapping rows of rolled ceramic tiles and cream bargeboards.
 for(const side of [-1,1]){
  group(0,0,4.398,side*PI/2,()=>{
   {
    group(0,0,0,0,()=>{
     box(1.524,0,0,3.221,4.86,.237,.105,oak);
     for(let j=0;j<6;j++)for(let k=-5;k<=5;k++){
      const colors=style===1?[0xd85b76,0xef8192,0xf59095]:style===2?[0x82b9ce,0xb7d7e7,milk]:[0xd6503b,0xe65f43,0xf57750];
      const c=colors[(j+floor(rand()*2))%3];
      group(.305+j*.508,k*.426,.184,0,()=>box(0,0,0,.693,.46,.236,.105,c),.147)
     }
     box(1.51,-side*2.357,.09,3.339,.249,.322,.113,trim);
     box(3.114,0,.028,.19,4.84,.271,.08,trim);
     for(let k=-5;k<=5;k++)ball(3.081,k*.414,-.04,.117,.212,.261,milk,9)
    },-.633)
   }
  })
 }
 for(let i=-5;i<=5;i++)box(i*.441,0,4.661,.511,.447,.349,.165,hue);
 box(-1.36,-.63,4.309,.733,.72,1.458,.087,redwood);
 for(let i=0;i<4;i++)box(-1.36,-.63,4.52+i*.169,.75,.734,.155,.038,i===3?trim:caramel);
 box(-1.36,-.63,5.129,.84,.83,.153,.045,trim);box(-1.36,-.63,5.21,.523,.581,.074,.033,oak);
 for(let i=0;i<8;i++)ball(.527*cos(i*PI/4),.527*sin(i*PI/4),4.718,.301,.31,.245,milk,9);
 berry(0,0,5.098,.629);
 if(up)for(const y of [-1,1]){
  berry(.94,y*.812,4.474,.298);
  disc(2.181,1.88*y,1.12,.064,1.852,oak);
  ball(2.181,1.88*y,2.108,.182,.182,.253,0xffdb70,10)
 }
}
function tree(t){
 const blossom=t===1;
 const colors=blossom?[0xcf7167,0xed8980,0xf7a799,0xffc5a4,0xffdab6]:
  t===2?[0x236650,0x368456,0x53a053,0x92ba4d,0xa6c95e]:[0x4a7f33,0x6a9933,0x81b239,0x9fc644,0xc7d756];
 pot(0,0,0,[[.264,0],[.205,.243],[.134,1.388],[.095,1.91]],oak,12);
 for(let i=0;i<5;i++)group(0,0,.201,i*tau/5,()=>{
  ball(.17,0,-.07,.289,.115,.105,oak,7);
  group(0,0,.617,0,()=>ball(.306,0,0,.631,.084,.081,oak,7),.79)
 });
 const pine=t===2;
 if(pine){
  for(let j=0;j<3;j++){
   const r=1.074-.205*j;
   pot(0,0,.57+.607*j,[[0,0],[r*.93,.067],[r,.192],[r*.89,.38],[r*.418,1.06],[r*.143,1.28],[0,1.34]],colors[j+1],17);
   for(let a=0;a<11;a++)group(0,0,.825+.607*j,a*tau/11+j*.4,()=>group(r*.827,0,0,0,()=>ball(0,0,0,.248,.166,.156,colors[j+1],7),-.621))
  }
 }
 for(let tier=0;tier<(pine?0:4);tier++){
  const n=10-tier*2,R=(pine?.706:.837)-tier*(pine?.201:.117);
  for(let i=0;i<n;i++){
   const a=tau*i/n+tier*2.48,r=R*(.88+.248*rand()),x=r*cos(a),y=r*sin(a);
   const z=1.251+tier*(pine?.51:.348)+rand()*.177;
   const d=(pine?.418:.553)-tier*(pine?.047:.034);
   const color=colors[Math.min(3,Math.floor(tier*.66+rand()*1.435))];
   group(x,y,z,a,()=>{
    ball(0,0,0,d,d*(.84+rand()*.36),pine?.545:d*.887,color,9);
    for(let j=0;j<3;j++){
     const a=rand()*2.28-1.14,b=rand()*.97+.18,R=d*cos(b);
     const xx=cos(a)*R,yy=sin(a)*R,zz=sin(b)*d*.824;
     if(!t&&j===1&&i%2===1&&tier<3){
      ball(xx+.042,yy,zz-.045,.137,.14,.144,0xf1442b,9);
      ball(xx+.042,yy+.066,zz+.085,.073,.122,.041,moss,7)
     }else if(blossom&&j<2)bloom(xx,yy,zz,.107,j?milk:0xffd9d3);
     else group(xx,yy,zz,a,()=>ball(0,0,0,.145,.085,.049,colors[Math.min(4,tier+1+j%2)],6),-.712)
    }
   })
  }
 }
 if(!pine)ball(0,0,2.398,.704,.671,.47,colors[3]);
 for(let i=0;i<12;i++){
  let a=i*tau/12;ball(.392*cos(a),.392*sin(a),.158,.215,.215,.124,i%3?moss:leaf,7);
  if(i%4===0)bloom(.457*cos(a),.457*sin(a),.278,.103,milk)
 }
}
function planter(){
 box(0,0,.139,1.947,.904,.243,.074,0xbc6d3a);box(0,0,.272,1.98,.937,.136,.056,trimColor);
 box(0,0,.334,1.848,.767,.084,.04,cocoa);
 for(let i=0;i<15;i++){
  const x=(i%5-2)*.32+.092*rand(),y=(floor(i/5)-1)*.247,z=.544+.183*rand();
  ball(x,y,z-.084,.223,.216,.233,i%3?moss:leaf,7);
  bloom(x,y,z+.116,.166,[red,milk,0xffb526,0xff7781][i%4])
 }
}
const trimColor=0xf6ca87;

function garden(t){
 // Raised beds have a narrow earthen border and four pinned timber corners.
 box(0,0,.061,1.997,1.997,.134,.065,0x946039);
 box(0,0,.137,1.936,1.935,.184,.089,0x784426);
 for(let i of [-1,1]){
  for(const k of [0,1])group(0,0,0,k*PI/2,()=>box(.942*i,0,.186,.104,1.874,.243,.049,0xd39353));
  for(let k of [-1,1]){box(.891*i,.891*k,.186,.168,.171,.354,.043,oak);box(.891*i,.891*k,.365,.172,.17,.044,.017,0xffd99b)}
 }
 for(let j=-1;j<=1;j++){
  box(j*.564,0,.229,.488,1.68,.204,.097,0xa06036);
  for(let i=0;i<13;i++)ball(j*.564+(rand()-.5)*.378,(rand()-.5)*1.537,.334,.046,.041,.018,rand()>.5?0x844420:0xc48046,5);
  for(let i=-1;i<=1;i++){
   const x=j*.554,y=i*.549;
   const baby=t<=0,sz=(t===-1?.119:t===-2?.162:t===-3?.181:t===0?.137:.192);
   for(let k=0;k<7;k++)group(x,y,.316,tau*k/7+i*1.01,()=>{
    group(0,0,0,0,()=>ball(sz*.69,0,0,sz,sz*.56,sz*.294,[0x4a932f,0x86be33,0xbdcf43,0x478838][k%4],7),.46+(k%2)*.627)
   });
   if(t>1){
    if(t===2)berry(x+.047,y+.034,.592,.162);
    if(t===3){
     group(x,y,.561,.42,()=>ball(0,0,0,.149,.137,.216,0xffcc27,11),.587);
     ball(x+.09,y,.724,.131,.065,.039,moss,6)
    }
    if(t===4)for(let k=0;k<7;k++){
     group(x,y,.404+k*.038,k*2.42,()=>group(0,0,0,0,()=>{
      ball(.122,0,0,.189,.108,.044,k%3?0x41af68:0x94d954,9);
      ball(.133,0,.04,.138,.008,.012,0xc7ec77,5)
     },.495+.088*k))
    }
    if(t===5)for(let k=0;k<4;k++){
     const u=x+.119*cos(k*2.17),v=y+.119*sin(k*2.17),z=.483+k*.064;
     ball(u,v,z,.124,.125,.115,k%2?0x5551a0:0x685dbb,8);
     ball(u,v,z+.112,.033,.033,.012,0x3b387b,5)
    }
   }else if(t===-3||t===-2&&i===j)bloom(x,y,.524,.102,t===-3?milk:0xffdc54);
  }
 }
}
const models={shop00:()=>bakery(),shop01:()=>bakery(true),style1:()=>bakery(true,1),style2:()=>bakery(true,2),bed:planter,bistro};
for(let i=0;i<3;i++){
 models['tree'+i]=()=>tree(i);models['guest'+i]=()=>guest(i);
 for(let a=0;a<4;a++)for(let s=0;s<2;s++)models['walk'+i+a+s]=()=>group(0,0,0,a*PI/2-PI/4,()=>guest(i,s*2-1))
}
for(let i=-3;i<=5;i++)models['crop'+i]=()=>garden(i);
(async()=>{
 const result={};
 for(const [name,draw] of Object.entries(models))result[name]=await bake(name,draw);
 fs.writeFileSync('work/miniatures.json',JSON.stringify(result));
 console.log('Rendered',Object.keys(result).length,'orthographic models');
})().catch(e=>{console.error(e);process.exitCode=1})
