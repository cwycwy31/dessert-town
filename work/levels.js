const recipes=[
 ['草莓初遇',16,'berry',13],
 ['柠檬派对',18,'lemon',12,'blueberry',9],
 ['初次烘焙',17,'cookie',14,'bake',2],
 ['果酱花园',17,'jam',6,'mint',14],
 ['莓果风铃',20,'jam',10,'berry',15],
 ['双层夹心',21,'jam',14,'bake',4],
 ['蓝莓星河',20,'blueberry',21,'candy',17],
 ['紫莓漩涡',19,'jam',17,'candy',19],
 ['星光烘焙',22,'jam',21,'bake',5],
 ['蜜糖回廊',22,'jam',24,'lemon',19],
 ['焦糖之夜',21,'jam',28,'cookie',22],
 ['小镇盛宴',21,'jam',34,'berry',24]
];
const patterns={4:[18,21,27,36,42,45],5:[11,12,18,21,25,30,34,37,43,44],
 6:[18,21,42,45,19,20,26,29,34,37,43,44,27,36],
 8:[11,12,21,29,37,44,43,34,26,18,19,20,28,27,35,36,22],
 9:[9,14,49,54,18,21,42,45,27,28,35,36,10,13,17,22,41,46,50,53,19],
 10:[9,14,49,54,10,11,12,13,17,22,25,30,33,38,41,46,50,51,52,53],
 11:[10,13,50,53,17,22,41,46,18,19,20,21,26,29,34,37,42,43,44,45],
 12:[9,14,49,54,18,21,42,45,27,28,35,36,10,13,50,53,17,22,41,46,19,20,43,44]};
const LEVELS=recipes.map(([name,moves,t,n,u,m],i)=>{
 const goals={[t]:n};if(u)goals[u]=m;
 return {id:i+1,moves,name,goals,goalType:t==='jam'?(u==='bake'?'berry':u):t};
});
// Explicit recipes: name, turn budget, primary and secondary objectives, terrain silhouette, obstacle pattern, optional mechanics.
const CHAPTERS=['草莓烘焙屋','冰淇淋雪镇','巧克力工坊','马卡龙大道','蜂蜜花园','梦幻甜点城堡'];
const outlines={
 full:[],petal:[0,1,6,7,8,15,48,55,56,57,62,63],
 gate:[2,3,4,5,11,12,51,52,58,59,60,61],
 ring:[0,7,27,28,35,36,56,63],
 twins:[3,4,11,12,19,20,27,28,35,36,43,44,51,52,59,60],
 stairs:[0,1,2,8,9,16,47,54,55,61,62,63],
 arch:[0,7,24,31,32,39,40,47,51,52,59,60],
 heart:[0,3,4,7,40,47,48,49,54,55,56,57,58,61,62,63],
 window:[9,14,18,21,42,45,49,54],
 canal:[24,25,26,27,28,29,30,31],
 flower:[0,7,18,21,42,45,56,63]
};
const layouts=[
 [18,21,42,45,19,20,43,44,26,29,34,37,27,28,35,36],
 [26,27,28,29,19,20,35,36,11,12,43,44,51,52,25,30],
 [9,14,49,54,17,22,41,46,10,13,50,53,18,21,42,45],
 [11,12,25,30,33,38,51,52,18,21,42,45,27,28,35,36],
 [17,18,21,22,41,42,45,46,25,26,29,30,33,34,37,38],
 [50,51,52,53,41,46,33,38,25,30,17,22,10,11,12,13]
];
const later=[
 ['雪花初凝',20,'ice',6,'mint',15,'full',0],
 ['冷萃清晨',21,'ice',8,'blueberry',16,'petal',2],
 ['冰糖小径',22,'ice',10,'jam',8,'ring',4],
 ['蜂蜜吐司',19,'honey',8,'lemon',14,'full',1],
 ['琥珀回廊',21,'honey',12,'bake',4,'gate',3],
 ['蜜糖双桥',22,'honey',12,'ice',8,'twins',4],
 ['烤箱来信',21,'box',6,'cookie',18,'full',0],
 ['酥皮高塔',22,'box',10,'berry',17,'arch',5],
 ['黄油方砖',22,'box',12,'honey',10,'petal',4],
 ['莓果封印',20,'lock',8,'berry',18,'heart',1],
 ['薄荷钥匙',21,'lock',10,'mint',19,'gate',2],
 ['花园茶会',23,'lock',10,'box',12,'ring',0,{jam:6}],
 ['可可苏醒',20,'choco',4,'cookie',16,'full',0],
 ['榛果漩涡',21,'choco',6,'blueberry',19,'flower',1],
 ['夜色融化',22,'choco',6,'ice',10,'heart',3,{honey:5}],
 ['樱桃快递',21,'fruit',2,'berry',14,'full',1],
 ['星光果篮',22,'fruit',3,'bake',4,'petal',2],
 ['曲奇车站',23,'fruit',3,'box',8,'full',5],
 ['雨后天窗',22,'jam',14,'mint',16,'window',4],
 ['两岸灯火',23,'jam',16,'lemon',16,'twins',1,{ice:5}],
 ['上下花园',22,'honey',14,'cookie',17,'canal',0,{lock:5}],
 ['蓝莓隧道',22,'fruit',2,'blueberry',17,'full',5,{portal:1}],
 ['旋转木马',22,'jam',18,'candy',16,'petal',3,{portal:1}],
 ['星光舞会',24,'fruit',3,'jam',16,'full',0,{portal:1,ice:4}],
 ['蜜港早市',22,'honey',18,'berry',19,'stairs',2,{box:4}],
 ['焦糖灯塔',22,'lock',12,'bake',5,'gate',1,{honey:5}],
 ['黄昏码头',23,'box',16,'lemon',20,'window',3,{ice:5}],
 ['漂流糖瓶',22,'choco',6,'honey',14,'ring',2,{portal:1}],
 ['冰沙渡口',22,'ice',12,'blueberry',21,'petal',1,{choco:3}],
 ['转角厨房',23,'fruit',3,'jam',16,'flower',0,{box:5}],
 ['远洋邮局',22,'fruit',3,'cookie',20,'gate',2,{portal:1,lock:5}],
 ['星屑航线',22,'jam',22,'bake',5,'stairs',4,{ice:6}],
 ['海盐奶盖',22,'honey',22,'mint',20,'arch',5,{choco:4}],
 ['月光灯船',23,'box',16,'lock',10,'twins',0,{honey:6}],
 ['彩糖船队',24,'jam',22,'candy',19,'canal',5,{ice:5}],
 ['灯火归港',24,'fruit',4,'bake',6,'full',4,{portal:1,choco:4}],
 ['庆典请柬',22,'ice',12,'cookie',22,'window',5,{lock:6}],
 ['糖霜花环',23,'jam',24,'berry',19,'ring',0,{box:6}],
 ['琉璃舞鞋',23,'fruit',3,'honey',20,'petal',3,{portal:1,ice:5}],
 ['玫瑰礼盒',22,'box',18,'candy',23,'heart',2,{lock:4}],
 ['流星糖雨',23,'jam',22,'bake',6,'gate',0,{portal:1,choco:3}],
 ['可可华尔兹',22,'choco',7,'blueberry',22,'twins',4,{honey:7}],
 ['金色阶梯',23,'lock',12,'lemon',24,'stairs',3,{box:8}],
 ['花火派对',24,'fruit',4,'mint',22,'flower',5,{ice:6,honey:5}],
 ['奶油喷泉',23,'honey',24,'bake',6,'window',1,{portal:1,lock:4}],
 ['王冠工坊',24,'box',18,'jam',22,'arch',4,{ice:4}],
 ['星河之约',25,'fruit',4,'cookie',24,'full',1,{portal:1,choco:6,box:4}],
 ['草莓城堡',26,'jam',30,'bake',7,'petal',0,{portal:1,ice:5,box:8}]
];
function recipe(spec,id){
 const [name,moves,t,n,u,m,shape,pattern,extra={}]=spec;
 return {id,name,moves,goals:{[t]:n,[u]:m},shape,pattern,extra,goalType:u};
}
later.forEach((spec,i)=>LEVELS.push(recipe(spec,13+i)));
// Belts shift existing pieces once per move. New candy always falls vertically.
for(const id of [34,35,36,50,60])LEVELS[id-1].extra.belt=1;
for(const id of [14,15,18,27,36,41,49,56,60])LEVELS[id-1].extra.frost=1;
const BONUS=recipe(['云端秘宴',20,'fruit',3,'bake',5,'heart',0,{portal:1,honey:6}],-1);
module.exports={LEVELS,CHAPTERS,BONUS,outlines,layouts,patterns};