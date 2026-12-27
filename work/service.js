// One live shift at a time. The only transfer of goods and coins is M.sale.
// A customer must reach the counter before their order is charged.
let service=null;
function tradePlan(p,f){
 const q=Q.current(p),m=p.market;
 if(service)return ['暂停营业','待接待 '+f.waiting+' 位','pause'];
 if(deskOpen&&!f.waiting)return ['全镇视角','收起店铺','fold'];
 if(f.waiting)return ['自动接客',f.waiting+' 份 · 预计 +'+f.add+' 金','open'];
 if(f.earned)return ['收银打烊','已售 '+f.visitors+' 份 · '+f.earned+' 金','close'];
 if(q.action==='gift')return ['领开张礼',giftName(q.j),'gift'];
 const next=f.rows.filter(r=>r.left).sort((a,b)=>Number(!!b.possible)-Number(!!a.possible)||b.price-a.price)[0];
 if(next)return [next.possible?'准备营业':'补充食材',dishes[next.i]+' · '+next.price+' 金/份',next.possible?'bake':'supply',next.j];
 if(P.free(p))return ['修好小屋','用 1 星开第一家店','shop',0];
 if(!m.trial)return ['餐车试卖','免费试营业一天','trial',0];
 return ['闯关赚星','1 星可开草莓小屋','play']
}
function drawShift(f=M.forecast(progress)){
 const [title,detail,action]=tradePlan(progress,f),btn=$('trade');
 btn.dataset.action=action;
 btn.classList.toggle('running',!!service);
 btn.querySelector('b').textContent=title;btn.querySelector('small').textContent=detail;
 const board=$('districtHUD');
 if(!board)return;
 const active=f.rows.some(r=>r.cap);
 board.innerHTML=active&&(!deskOpen||f.earned>0)?button('finish','接待 '+f.visitors+' 位　营收 '+f.earned+' 金','salesBadge'):''
}
function stopService(){
 if(!service)return;
 const prev=service;service=null;
 clearTimeout(prev.timer);prev.motion?.cancel();prev.guest?.classList.remove('checkingOut');
 if(view==='town'&&tab===0&&parkMap)drawShift()
}
function serveNext(run){
 if(run!==service)return;
 if(!parkMap||view!=='town'||tab||progress.market.day!==run.day||document.hidden||!$('modal').hidden)return stopService();
 const f=M.forecast(progress),count=f.rows.length;
 const row=Array.from({length:count},(_,k)=>f.rows[(run.first+k)%count]).find(v=>v.amount);
 if(!row)return stopService();
 const {j,i}=row,guest=$('guest'+j);
 if(!guest)return stopService();
 run.guest=guest;guest.classList.add('checkingOut');
 const duration=lowMotion.matches?180:900,dir=plots[j][0]>0?1:-1;
 if(!lowMotion.matches){
  run.motion=guest.animate([{transform:'translate(0,0)'},{transform:'translate('+dir*9+'px,-7px)',offset:.38},{transform:'translate('+dir*20+'px,-4px)',offset:.75},{opacity:.2,transform:'translate('+dir*19+'px,-15px)'}],{duration})
 }
 run.timer=setTimeout(()=>{
  if(service!==run)return;
  const m=progress.market;
  if(document.hidden||run.day!==m.day||guest!==$('guest'+j)||M.menu(progress,j)!==i||!$('modal').hidden)return stopService();
  const paid=M.sale(progress,i,dateKey());
  if(!paid)return stopService();
  run.first=(j+1)%count;
  save();drawTown();shopEffect(j,'+'+paid+' 金');counterCue('coins');
  run.timer=setTimeout(()=>serveNext(run),lowMotion.matches?10:330)
 },duration)
}
safeBind('trade',()=>{
 if(view!=='town'||tab||!$('modal').hidden)return;
 $('shopMenu').hidden=true;
 const [, ,action,j]=tradePlan(progress,M.forecast(progress));
 if(action==='fold')return businessAction('fold');
 if(action==='pause')return stopService();
 if(action==='trial')return businessAction('trial');
 if(action==='shop'||action==='bake')return changeShop(j);
 if(action==='supply')return visit(2);
 if(action==='gift')return claimOpening(Q.current(progress).j);
 if(action==='play')return startLevel(nextStage());
 if(action==='close')return tradingReport();
 deskOpen=false;drawTown();recenter(false,false);
 service={first:0,day:progress.market.day};
 drawShift();serveNext(service)
});
$('town').addEventListener('click',e=>{
 if(service&&e.target.closest('button:not(#trade)'))stopService()
},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopService()});
window.addEventListener('pagehide',stopService);
