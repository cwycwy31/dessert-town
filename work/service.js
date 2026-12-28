// Visible customers and ledger transactions travel the exact route built by the editor.
function stopService(){
 if(!parkMap)return;
 cancelAnimationFrame(parkMap.frame);parkMap.frame=0;parkMap.last=0
}
function coinFlight(x,y,price){
 const wallet=$('budget'),m=parkMap,box=wallet.getBoundingClientRect(),town=$('town').getBoundingClientRect(),k=390/town.width;
 const tx=(box.right-town.left)*k-20,ty=(box.top-town.top)*k+18;
 const xx=clampView(m.x+x*m.z,18,350),yy=clampView(m.y+(y-26)*m.z,110,m.h-140);
 if(!lowMotion.matches){
  const coin=document.createElement('span');coin.className='saleGold';coin.textContent='+'+price;$('town').append(coin);
  coin.animate([{transform:'translate('+xx+'px,'+yy+'px)'},{offset:.42,transform:'translate('+xx+'px,'+(yy-31)+'px)'},{transform:'translate('+tx+'px,'+ty+'px) scale(.55)',opacity:.3}],{duration:940,easing:'ease-in'}).finished.finally(()=>coin.remove())
 }else toast('售出一份　+'+price+' 金');
 counterCue('coins')
}
function updateTimers(now=Date.now()){
 const m=fieldState();
 const seconds=t=>Math.max(1,Math.ceil((t-now)/1000))+' 秒';
 for(const el of document.querySelectorAll('[data-grow]'))el.textContent=seconds(m.ripe);
 for(const el of document.querySelectorAll('[data-oven]')){
  const job=progress.market.queue[el.dataset.oven][0];el.textContent=job?seconds(job.end)+' 出炉':'烤箱空闲'
 }
}
function walkPath(path,pos,look,reverse=false){
 const i=Math.min(path.length-2,Math.floor(pos)),t=clampView(pos-i,0,1);
 const [u,v]=path[i].map((x,k)=>x+(path[i+1][k]-x)*t);
 const dx=path[i+1][0]-path[i][0],dy=path[i+1][1]-path[i][1];
 const facing=((dx===1?0:dy===1?1:dx===-1?2:3)+(reverse?2:0))%4;
 return {u,v,look,facing,step:Math.floor(pos*3)%2,h:.063*Math.abs(Math.sin(pos*5))}
}
function openStreet(m){
 if(!m||m.frame||view!=='town'||tab||document.hidden)return;
 const frame=t=>{
  if(parkMap!==m)return;
  if(view!=='town'||tab||document.hidden){stopService();return}
  m.frame=requestAnimationFrame(frame);
  const paused=m.edit||m.catalog||!$('modal').hidden||!$('shopMenu').hidden;
  if(!m.dirty&&t-m.tick<(paused||lowMotion.matches?200:32))return;
  m.tick=t;
  if(!paused){
   m.clock+=m.last?Math.min(200,t-m.last):0;m.last=t;
   const now=Date.now(),p=progress;
   if(!m.nextDue||now>=m.nextDue){
    const ready=M.settle(p,now),ripe=G.fields.map(k=>{const b=fieldState(k);return b.crop&&b.ripe<=now?1:0}).join('');m.nextDue=now+185;
    if(ready.length||ripe!==m.ripe){
     m.ripe=ripe;
     if(ready.length){save();counterCue('oven')}
     drawTown()
    }
    updateTimers(now)
   }
   m.people=[];
   if(!lowMotion.matches){
    if(!m.walk){
     const door=m.scene.doors.get('shop0');
     const walk=G.route(m.scene,door);
     const crossing=G.route(m.scene,[15,1],[-15,-8]);
     m.walk=[walk,crossing]
    }
    m.walk.forEach((path,i)=>{
     const len=path.length-1;if(len<1)return;
     const at=m.clock/(i?615:720)+(i?25.8:10.1);
     m.people.push(walkPath(path,len-Math.abs(len-at%(2*len)),i?1:2,at%(2*len)>len))
    })
   }
   for(let j=0;j<1;j++){
    if(!p.built[j])continue;
    const g=m.agents.get(j);
    if(!g&&m.next[j]<=m.clock){
     const product=M.demand(p,j);
     if(product<0)continue;
     const path=G.route(m.scene,m.scene.doors.get('shop'+j));
     if(path.length<2)continue;
     m.agents.set(j,{path,product,start:m.clock,look:(p.market.guests[j]+j+1)%3})
    }else if(g){
     const len=g.path.length-1,time=Math.max(0,m.clock-g.start);
     const at=time/(lowMotion.matches?450:clampView(len*190,1500,6500))*len;
     if(at>=len){
      if(g.out){m.agents.delete(j);continue}
      const paid=M.sale(p,g.product,dateKey());
      g.out=true;g.start=m.clock+280;g.path.reverse();
      m.next[j]=m.clock+M.status(p,j,g.product).interval;
      if(paid){save();drawTown();coinFlight(...G.project(...g.path[0]),paid)}
     }else if(!lowMotion.matches&&time>0)m.people.push(walkPath(g.path,at,g.look))
    }
   }
  }else m.last=0;
  drawIso(m,t)
 };
 m.frame=requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>document.hidden?stopService():openStreet(parkMap));
window.addEventListener('pagehide',stopService);
window.addEventListener('pageshow',()=>openStreet(parkMap));
