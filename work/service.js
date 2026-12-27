// Production uses saved timestamps. A sale only happens after a visible visit to the shop.
function stopService(){
 if(!parkMap)return;
 cancelAnimationFrame(parkMap.frame);parkMap.frame=0;parkMap.last=0
}
function coinFlight(x,y,price){
 const wallet=$('budget'),m=parkMap,box=wallet.getBoundingClientRect(),town=$('town').getBoundingClientRect(),k=390/town.width;
 const tx=(box.right-town.left)*k-20,ty=(box.top-town.top)*k+18;
 const xx=clampView(m.x+x*m.z,18,350),yy=clampView(m.y+(y-26)*m.z,152,($('counterDesk').offsetTop-14));
 if(!lowMotion.matches){
  const coin=document.createElement('span');coin.className='saleGold';coin.innerHTML='<i class="coinMark"></i> +'+price;$('town').append(coin);
  coin.animate([{transform:'translate('+xx+'px,'+yy+'px)'},{offset:.42,transform:'translate('+xx+'px,'+(yy-31)+'px)'},{transform:'translate('+tx+'px,'+ty+'px) scale(.55)',opacity:.3}],{duration:940,easing:'ease-in'}).finished.finally(()=>coin.remove())
 }
 if(lowMotion.matches)toast('售出一份　+'+price+' 金');
 counterCue('coins')
}
function openStreet(m){
 if(!m||m.frame||view!=='town'||tab||document.hidden)return;
 if(!m.agents)Object.assign(m,{agents:new Map(),leaving:new Set(),clock:0,next:[0,0,0,0,0]});
 const frame=t=>{
  if(parkMap!==m)return;
  m.frame=-1;
  if(view!=='town'||tab||document.hidden){m.frame=0;return}
  if(!$('modal').hidden||!$('shopMenu').hidden){m.last=0;m.frame=requestAnimationFrame(frame);return}
  m.clock+=m.last?Math.min(120,t-m.last):0;m.last=t;
  if(!m.tick||t-m.tick>140){m.tick=t;refreshProduction(m)}
  for(const guest of m.leaving)walk(m,guest);
  if(!lowMotion.matches)stroll(m);else if(m.resident){m.resident.el.remove();m.resident=null}
  for(let j=0;j<5;j++){
   if(!progress.built[j])continue;
   const guest=m.agents.get(j);
   if(guest)walk(m,guest);
   else if(m.next[j]<=m.clock){
    const product=M.demand(progress,j);
    if(product!==-1)arrive(m,j,product)
   }
  }
  m.frame=requestAnimationFrame(frame)
 };
 m.frame=requestAnimationFrame(frame)
}
function refreshProduction(m){
 const p=progress,now=Date.now(),finished=M.settle(p,now),ripe=!!p.market.crop&&p.market.ripe<=now;
 if(finished.length||ripe!==m.ripe){
  if(finished.length){save();counterCue('oven')}
  if(ripe)counterCue('leaves');
  drawTown()
 }
 updateTimers(now)
}
function updateTimers(now=Date.now()){
 const m=progress.market;
 const seconds=t=>Math.max(1,Math.ceil((t-now)/1000))+' 秒';
 for(const el of document.querySelectorAll('[data-grow]'))el.textContent=seconds(m.ripe);
 for(const el of document.querySelectorAll('[data-oven]')){
  const job=m.queue[el.dataset.oven][0];
  el.textContent=job?seconds(job.end)+' 出炉':'烤箱空闲'
 }
}
function arrive(m,j,i){
 const entry=progress.market.guests[j]%2?'west':'bridge';
 const path=streetPath(entry,'shop'+j),el=document.createElement('span');
 el.className='pedestrian customer';el.dataset.dest=j;
 el.innerHTML=buddyArt((j+progress.market.guests[j]+1)%3,30,j%3)+'<i>'+dessertArt(i,21)+'</i>';
 $('visitors').append(el);
 const g={j,i,el,path,born:m.clock};m.agents.set(j,g);walk(m,g)
}
function walk(m,g){
 const {j,i,path,el}=g;
 const duration=lowMotion.matches?490:Math.max(1150,path.length*10);
 const t=Math.max(0,(m.clock-g.born)/duration);
 const [x,y]=path.at(Math.min(1,t));
 const door=j===0?18:9,near=g.leaving?Math.max(0,1-6*t):Math.max(0,6*t-5);
 el.style.transform='translate('+(x+door*near)+'px,'+(y-6*near)+'px)';
 el.style.zIndex=510+Math.round(y);
 el.style.opacity=lowMotion.matches?0:Math.max(0,Math.min(1,t*8,(1-t)*18));
 if(t<1)return;
 if(g.leaving){el.remove();m.leaving.delete(g);return}
 m.agents.delete(j);m.leaving.add(g);
 g.leaving=true;g.path=streetPath('shop'+j,'east');g.born=m.clock+230;el.lastChild.remove();
 const paid=M.sale(progress,i,dateKey());
 m.next[j]=m.clock+Math.max(450,M.status(progress,j,i).interval-duration);
 if(paid){save();drawTown();coinFlight(x,y,paid)}
}
document.addEventListener('visibilitychange',()=>document.hidden?stopService():openStreet(parkMap));
window.addEventListener('pagehide',stopService);
window.addEventListener('pageshow',()=>openStreet(parkMap));

function stroll(m){
 if(!m.resident){
  const el=document.createElement('span');
  el.className='pedestrian resident';el.innerHTML=buddyArt(2,26);
  $('visitors').append(el);
  m.resident={el,path:streetPath('hill','garden')}
 }
 const {el,path}=m.resident,t=((m.clock+4800)%26000)/13000,[x,y]=path.at(t>1?2-t:t);
 el.style.transform='translate('+x+'px,'+y+'px) scaleX('+(t>1?-1:1)+')';
 el.style.zIndex=500+Math.round(y)
}
