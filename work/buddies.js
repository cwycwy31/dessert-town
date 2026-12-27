const friendNames=['草莓宝宝','奶油兔','巧克力熊'];
// Reuse the same articulated parts on the home screen, in the shop and during a level.
function buddyArt(k,sz,look=progress.aprons[k],mood='calm'){
 return '<span aria-hidden="true" class="baker b'+k+' apron'+look+' '+mood+'" style="font-size:'+sz+'px">'+
 '<i class="ear"></i><i class="ear right"></i><i class="foot"></i><i class="foot right"></i><i class="belly"></i><i class="pinafore"></i><i class="paw"></i><i class="paw right"></i>'+
 '<i class="face"><i class="blush"></i><i class="blush right"></i><i class="eye"></i><i class="eye right"></i><i class="smile"></i></i><i class="hat"></i><i class="bowTie"></i></span>';
}
function homeFriend(){
 $('wardrobe').innerHTML=buddyArt(progress.buddy,92)+'<b>伙伴衣橱</b>';
}
function panelBuddy(mood){
 $('modalIcon').style.setProperty('--icon','none');
 $('modalIcon').innerHTML=buddyArt(progress.buddy,98,undefined,mood);
}
function cheer(){
 const e=$('helper').firstElementChild;
 if(!e||lowMotion.matches)return;
 e.animate([{translate:'0 0'},{translate:'0 -9px',rotate:'9deg',scale:1.13},{translate:'0 0',rotate:'-6deg'},{rotate:'0deg'}],{duration:465});
}
function wardrobe(k=progress.buddy,look=progress.aprons[k]){
 const earned=P.friends(progress),learned=progress.book.filter(Boolean).length;
 const styles=['开心果围裙','莓果蝴蝶结','星光小礼服'];
 const list=friendNames.map((name,i)=>'<button class="petChoice" aria-pressed="'+(i===k)+'" data-pet="'+i+'">'+buddyArt(i,68)+'<b>'+name+'</b><small>'+(earned[i]?i===progress.buddy?'同行中':'可同行':i===1?'过 3 关或交付 2 种':'过 15 关或交付 8 种')+'</small></button>').join('');
 const fabrics=styles.map((name,i)=>'<button data-fabric="'+i+'" aria-pressed="'+(look===i)+'" class="cloth c'+i+'">'+name+'<small>'+(learned<[0,3,12][i]?'点亮 '+[0,3,12][i]+' 种甜点':'已解锁')+'</small></button>').join('');
 const can=earned[k]&&learned>=[0,3,12][look];
 modal('伙伴衣橱',earned[k]?friends[k].hello:friendNames[k]+'还在旅途上。',can?'一起出发':'先去收集',()=>{
  if(!can)return visit(1);
  if(P.dress(progress,k,look)){save();homeFriend();toast(friends[k].poke);pop(4)}
 },1,'','<div class="buddyRow">'+list+'</div><div class="buddyRow">'+fabrics+'</div><button class="chip" id="leaveCloset">返回首页</button>');
 $('modalIcon').style.setProperty('--icon','none');$('modalIcon').innerHTML=buddyArt(k,100,look,'win');
 for(const el of document.querySelectorAll('[data-pet]'))el.onclick=()=>wardrobe(+el.dataset.pet);
 for(const el of document.querySelectorAll('[data-fabric]'))el.onclick=()=>wardrobe(k,+el.dataset.fabric);
 $('leaveCloset').onclick=()=>$('modal').hidden=true;
}
safeBind('wardrobe',()=>wardrobe());
safeBind('helper',()=>{if(ready()){cheer();say(friends[progress.buddy].poke);pop()}});
safeBind('greet',()=>{
 pop(1);toast(friends[progress.buddy].hello);
 const tray=document.querySelector('.tray-dessert');
 if(!lowMotion.matches)tray.animate([{scale:1},{scale:1.22,translate:'0 -9px'},{scale:1}],{duration:430});
});
