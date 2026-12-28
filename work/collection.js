const lines=[
 '莓果甜甜圈 莓心曲奇 草莓卷 草莓松饼 莓香泡芙 玫瑰可颂 粉兔麻薯 草莓奶冻 莓果华夫饼 草莓三明治',
 '糖霜柠檬圈 青柠雪葩 柠檬派 焦糖布丁 薄荷马卡龙 薄荷冰沙 柠檬闪电泡芙 抹茶卷 柠檬冰棒 柠檬夹心饼',
 '蓝莓玛芬 葡萄派 蓝莓芭菲 薰衣草雪糕 蓝莓果冻 星星饼干 蓝莓甜甜圈 蓝莓芝士塔 梦幻旋糖 蓝莓松饼',
 '核桃布朗尼 巧克力曲奇 可可牛角包 熔岩蛋糕 花蜜糖罐 可可香蕉棒 可可闪电泡芙 小熊饼干 蜂蜜吐司 可可冰淇淋',
 '彩虹千层 彩虹甜甜圈 彩虹棒棒糖 西瓜冰棒 彩虹马卡龙 天鹅泡芙 水果圣代 星愿砂糖饼 缤纷礼盒 皇冠蛋糕'
];
const letters=[
 ['今天店里开张，想带一份','邻居们分着吃完，门口多了一排花。','街坊们把第一份点心分给路过的小朋友。'],
 ['去果园野餐，帮我装一份','果香和午后的风真配。','果农把空篮子装满雏菊，放在店铺窗前。'],
 ['茶会就差一份','大家连盘里的碎屑都吃完啦。','花园亮起一串小灯，茶会一直开到傍晚。'],
 ['跑完最后一站，想吃','今天的脚步都轻快了。','邮差坐在长椅上，把最后一封感谢信交给店主。'],
 ['修灯前想和同伴分享','灯修好了，来看看吧！','晚上，灯匠把一盏星形小灯挂在店铺门口。'],
 ['送给帮忙浇水的朋友，想订','大家都说甜度刚好。','花匠在窗台种下了粉红色的天竺葵。'],
 ['明早出航，船员们点名要','带着这份甜就不怕风浪！','船长带着点心出海，在远处吹响了汽笛。'],
 ['要在集市上招待朋友，来份','大家想下次还来你家买！','糖匠摆出一盘试吃，蜂蜜集市排起了长队。'],
 ['彩排结束想犒劳大伙，来份','这一口比掌声还甜。','巡游队把点心送给了沿街摇旗的小观众。'],
 ['今晚的舞台上还缺一份','有你在，庆典就圆满了！','舞台的最后一束光照向了忙碌的小店。']
];
for(const line of lines)for(const name of line.split(' ')){
 const who=(dishes.length-10)%10,guest=stories[who],words=letters[who];
 dishes.push(name);
 stories.push({name:guest.name,ask:words[0]+name+'。',thanks:words[1],story:name+'送到了。'+words[2]});
}
// Exact atlas gutters, measured by row. Keep whole icons at their natural aspect ratio.
const pastryEdges=[
 [2,195,367,559,730,901,1100,1267,1442,1620,1773],
 [3,195,359,549,723,900,1073,1264,1451,1595,1772],
 [3,202,391,552,711,902,1074,1261,1440,1590,1771],
 [2,189,366,551,727,898,1057,1267,1442,1614,1772],
 [5,185,374,533,703,888,1066,1248,1424,1587,1773]
];
const limits=[
 [[5,181],[22,181],[5,182],[3,181],[5,184],[9,181],[7,184],[4,182],[4,182],[3,184]],
 [[189,368],[186,375],[184,360],[200,359],[197,361],[183,375],[190,363],[184,362],[186,372],[209,358]],
 [[373,553],[376,553],[361,553],[366,562],[373,544],[380,547],[380,546],[366,544],[375,554],[364,549]],
 [[555,714],[554,714],[560,713],[564,715],[545,715],[552,716],[565,705],[560,712],[553,713],[551,710]],
 [[714,886],[721,885],[718,886],[716,886],[719,883],[716,885],[708,886],[717,886],[716,884],[710,886]]
];
function dessertArt(i,size=70){
 if(i<10)return pic(i,size);
 const k=i-10,r=Math.floor(k/10),c=k%10,bounds=pastryEdges[r];
 const x=bounds[c]+1,[y,end]=limits[r][c],width=bounds[c+1]-x-1,height=end-y,factor=size/Math.max(width,height);
 return '<i class="delicacy" style="width:'+size+'px;height:'+size+'px"><i style="width:'+width*factor+'px;height:'+height*factor+'px;background-size:'+1774*factor+'px '+887*factor+'px;background-position:-'+x*factor+'px -'+y*factor+'px"></i></i>';
}
function lockHint(i){
 const field=shops[P.shopOf(i)];
 return [progress.built[P.shopOf(i)]<P.tier(i)?field+(P.tier(i)===2?'升至 2 级':'开店'):'',P.gate(i)&&!progress.stars[P.gate(i)]?'通过第 '+P.gate(i)+' 关':''].filter(Boolean).join(' · ');
}
function availableOrders(j){return dishes.map((_,i)=>i).filter(i=>P.shopOf(i)===j&&P.unlocked(progress,i))}
let shelf=0;
function shelves(){
 const p=progress,ids=dishes.map((_,i)=>i).filter(i=>P.shopOf(i)===shelf);
 return '<h2>甜点图鉴　'+p.book.filter(Boolean).length+' / 60</h2><p>通过主线获得配方 · 亲手烘焙点亮图鉴</p><div class="shelfTabs">'+shops.map((x,i)=>button('shelf-'+i,pic(i+10,39)+'<small>'+x.slice(0,2)+'</small>','tabShop'+(i===shelf?' chosen':''))).join('')+'</div><div class="shelf">'+ids.map(i=>button('dish-'+i,dessertArt(i,70)+'<b>'+dishes[i]+'</b><small>'+(p.sold[i]?'读故事 · 已售 '+p.sold[i]:p.book[i]?'已制作':P.unlocked(p,i)?'可以烘焙':lockHint(i))+'</small>','plate '+(P.unlocked(p,i)?'':'unknown'))).join('')+'</div>';
}
function chooseDecor(j){
 modal(shops[j]+' · 装饰','选择喜欢的外观，随时可以更换。','完成',null,1,'','<div class="styles">'+['蜜糖灯串','樱花小院','冬日雪屋'].map((label,i)=>'<button class="themePick style'+i+'" data-style="'+i+'" aria-pressed="'+(progress.decor[j]===i)+'">'+miniature(j,74,i)+label+'</button>').join('')+'</div>');
 $('modalIcon').style.setProperty('--icon','none');$('modalIcon').innerHTML=miniature(j,90);
 for(const b of document.querySelectorAll('[data-style]'))b.onclick=()=>{
  if(!P.decorate(progress,j,Number(b.dataset.style)))return;
  save();drawTown();pop();for(const e of document.querySelectorAll('[data-style]'))e.setAttribute('aria-pressed',e===b);
  $('modalIcon').innerHTML='<span class="style'+progress.decor[j]+'">'+miniature(j,90)+'</span>';
 };
}
