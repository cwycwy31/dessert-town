// Shared rules for the offline save, economy and reward checks. No DOM dependencies.
(function(root){
'use strict';
const costs=[[0,1],[4,4],[8,6],[12,8],[16,10]];
const recipes=[[0,5],[3,5],[1,4],[2,1],[3,4],[0,3],[2,5],[1,5],[0,1,2],[0,3,4,5]];
// Index 0..9 retains the legacy orders. Each shop has ten additional recipes.
for(const group of [
 '045 015 035 014 025 0245 024 013 0125 0135',
 '145 123 125 14 124 234 1345 25 12 135',
 '345 0345 1234 2345 34 45 0235 134 24 235',
 '245 35 135 345 15 1245 145 05 015 0234',
 '0123 1235 034 02 234 235 0134 245 124 0345'
])for(const r of group.split(' '))recipes.push(Array.from(r,Number));
const shopOf=i=>i<10?i>>1:Math.floor(i/10)-1;
const gate=i=>i<10?0:shopOf(i)*12+[2,3,4,5,6,7,8,9,10,12][i%10];
const tier=i=>i<10?(i%2)+1:i%10<5?1:2;
const toolPrices={row:16,plus:24,paint:12,jar:28};
const natural=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const object=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
const list=(length,fn)=>Array.from({length},(_,i)=>fn(i));
const bag=(o,n,max=999999)=>list(n,i=>Math.min(max,natural(o?.[i])));
const record=o=>Object.fromEntries(Object.entries(object(o)).filter(([k,v])=>/^[a-zA-Z0-9_-]{1,25}$/.test(k)&&v>0&&Number.isSafeInteger(v)));
function migrate(old={},total=60){
 old=object(old);
 const p={version:5,stars:{},best:record(old.best),highest:natural(old.highest),daily:record(old.daily),unlocked:Math.max(1,Math.min(total,natural(old.unlocked)))};
 for(let i=1;i<=total;i++){
  if(!natural(old.stars?.[i]))continue;
  p.stars[i]=Math.min(3,old.stars[i]);p.unlocked=Math.min(total,Math.max(i+1,p.unlocked));
 }
 for(const k of ['sound','music','vibrate','reduce'])p[k]=typeof old[k]==='boolean'?old[k]:k==='music'||k==='sound';
 const gift=old.version>=3?0:Object.keys(p.stars).length;
 p.stock=bag(old.stock,6).map(n=>n+gift);p.sweets=bag(old.sweets,60);p.built=bag(old.built,5,2);
 p.book=bag(old.book,60);p.sold=bag(old.sold,60);
 p.decor=bag(old.decor,5,2);p.aprons=bag(old.aprons,3,2);p.buddy=Math.min(2,natural(old.buddy));p.tools=record(old.tools);
 p.coins=natural(old.coins)+gift*5;p.stats=record(old.stats);p.claimed=record(old.claimed);
 p.market=api.market.restore(old.market,p,old.version!==5);
 api.quests.restore(p,old.guide);
 if(old.orchard?.version===2&&Array.isArray(old.orchard.items)&&old.orchard.items.length<=961)
  p.orchard={version:2,items:old.orchard.items.map(row=>Array.isArray(row)?row.slice(0,3):[])};
 p.plots=Array.from({length:3},(_,i)=>{
  const src=old.plots?.[i],crop=Math.min(4,natural(src?.crop));
  return {crop,ripe:crop?Math.min(natural(src?.ripe),Date.now()+4800):0}
 });
 if(old.layout?.version===1&&Array.isArray(old.layout.items)&&old.layout.items.length<=155)
  p.layout={version:1,items:old.layout.items.map(row=>Array.isArray(row)?row.slice(0,3):[])};
 p.today=record(old.today);p.endless=natural(old.endless);p.bonus=natural(old.bonus);
 return p;
}
function read(storage,key,total){
 for(const k of [key,key+'-backup'])try{
  const obj=JSON.parse(storage.getItem(k));
  if(obj?.stars&&typeof obj.stars==='object'&&natural(obj.unlocked)){
   if(obj.version!==5)try{if(!storage.getItem(key+'-before-v5'))storage.setItem(key+'-before-v5',JSON.stringify(obj))}catch{}
   return migrate(obj,total)
  }
 }catch{}
 return migrate({},total);
}
function write(storage,key,p){
 const data=JSON.stringify(p);
 storage.setItem(key,data);
 // The primary write above is the commit. A full quota may prevent a duplicate.
 try{storage.setItem(key+'-backup',data)}catch{}
}
const sum=a=>a.reduce((n,x)=>n+x,0);
const stars=p=>sum(Object.values(p.stars));
const free=p=>Math.max(0,stars(p)-p.market.invested);
function project(p,j){
 const l=j===5?p.market.field:p.built[j];
 if(l==null||l>=2||j>0&&j<5&&!p.built[j-1])return null;
 const stars=j===5?2:costs[j][l],coins=j===5?24:!j?10:(l?30:18)+j*12,sugar=j===5?0:1+Math.floor(j/2);
 return {j,stars,coins,sugar,can:free(p)>=stars&&p.coins>=coins&&p.stock[4]>=sugar}
}
function upgrade(p,j){
 const plan=project(p,j);
 if(!plan?.can)return false;
 p.market.invested+=plan.stars;p.market.spent+=plan.coins;p.stock[4]-=plan.sugar;p.coins-=plan.coins;
 if(j===5)p.market.field++;else p.built[j]++;
 return true
}
const unlocked=(p,i)=>!!recipes[i]&&((p.built[shopOf(i)]>=tier(i)&&(!gate(i)||!!p.stars[gate(i)])));
const friends=p=>[true,!!p.stars[3]||p.sold.filter(Boolean).length>=2,!!p.stars[15]||p.sold.filter(Boolean).length>=8];
function dress(p,k,n){
 if(!friends(p)[k]||![0,1,2].includes(n)||p.book.filter(Boolean).length<[0,3,12][n])return false;
 p.buddy=k;p.aprons[k]=n;return true;
}
function decorate(p,k,n){
 if(![0,1,2].includes(n)||p.built[k]!==2)return false;
 p.decor[k]=n;return true;
}
function day(p,key){if(p.today.date!==key)p.today={date:key};return p.today}
function add(o,k,n=1){o[k]=(o[k]||0)+n}
const price=(p,i)=>10+shopOf(i)*3+(p.built[shopOf(i)]===2?4:0)+(i>=10?recipes[i].length+Math.floor(i%10/3):0);
function buy(p,k){
 const slot=String(k).match(/^[0-5]$/),cost=slot?5:toolPrices[k];
 if(!Number.isInteger(cost)||p.coins<cost)return false;
 if(slot)p.stock[k]+=2;else add(p.tools,k);
 p.coins-=cost;return true;
}
function win(p,s,num,date){
 const {id,score}=s,first=!p.stars[id],old=p.stars[id]||0;
 p.stars[id]=Math.max(num,old);p.best[id]=Math.max(p.best[id]||0,score);
 p.unlocked=Math.max(p.unlocked,Math.min(60,id+1));
 const qty=Math.max(0,Math.min(first?2:1,api.market.rareCap-p.stock[4]));
 const coins=(qty?0:3);
 p.coins+=coins;p.stock[4]+=qty;
 const t=day(p,date);add(t,'wins');add(t,'specials',s.specials);
 add(p.stats,'wins');add(p.stats,'specials',s.specials);
 p.stats.chain=Math.max(s.maxChain,p.stats.chain||0);
 return '星星 +'+Math.max(0,num-old)+(qty?'　紫莓糖 +'+qty:'　糖罐已满 · 金币 +3');
}
function rewards(p,key){
 const t=day(p,key),rows=[];
 const task=(id,title,n,goal,value,daily=false)=>rows.push({id,title,n:n||0,goal,value,daily,got:!!(daily?t:p.claimed)[id]});
 task('a','通过 2 个主线关卡',t.wins,2,10,true);
 task('b','在过关时累计制作 5 颗特殊糖',t.specials,5,12,true);
 task('c','招待一位顾客',t.orders,1,8,true);
 task('d','冲刺达到 1,000 分',p.daily[key],1000,15,true);
 task('pro','连锁高手',p.stats.chain,5,15);
 task('chef','甜点大厨',p.book.filter(Boolean).length,10,50);
 task('maker','烘焙能手',p.stats.specials,60,24);
 task('host','人气店长',sum(p.sold),20,30);
 task('builder','全镇亮灯',sum(p.built),10,60);
 task('collection','全镇甜点图鉴',p.book.filter(Boolean).length,60,120);
 for(let i=0;i<6;i++)task('area'+i,'第 '+(i+1)+' 区通关礼',list(10,j=>!!p.stars[i*10+j+1]).filter(Boolean).length,10,30+i*10);
 return rows;
}
function claim(p,id,key){
 const t=rewards(p,key).find(v=>v.id===id);
 if(!t||t.got||t.n<t.goal)return false;
 (t.daily?p.today:p.claimed)[id]=1;p.coins+=t.value;return true;
}
const api={shopOf,gate,tier,friends,dress,decorate,migrate,read,write,free,project,upgrade,unlocked,price,buy,win,rewards,claim,day,recipes,toolPrices,costs,sum};
api.market=require('./business')(api);
api.quests=require('./apprentice')(api);
if(typeof module!=='undefined')module.exports=api;else root.Pantry=api;
})(globalThis);
