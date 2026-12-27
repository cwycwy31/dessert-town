// Source rectangles in the 1254px market atlas. Rows are not equally spaced.
// Keep the castle flag, roof tops and cart wheels in their own clipping boxes.
const marketFrames=[
 [16,7,284,302],[327,9,289,305],[648,7,264,305],[957,9,281,307],
 [7,312,301,319],[317,332,305,288],[639,330,288,290],[953,328,292,300],
 [10,638,296,284],[326,629,292,294],[664,628,240,294],[950,682,289,218],
 [21,969,289,272],[405,930,119,311],[636,932,295,304],[947,961,299,268]
];
function miniature(id,size){
 const [x,y,w,h]=marketFrames[id],edge=Math.max(w,h);
 // Preserve each object's proportions, center it on its plot, and align its feet.
 const style='width:'+size+'px;height:'+size+'px;--mw:'+100*w/edge+'%;--mh:'+100*h/edge+
  '%;--ms:'+125400/w+'% '+125400/h+'%;--mp:'+100*x/(1254-w)+'% '+100*y/(1254-h)+'%';
 return '<span class="miniature facade" aria-hidden="true" data-frame="'+id+'" style="'+style+'"></span>'
}
function groveArt(x,y,size,id){
 return '<span class="treeArt" style="left:'+x+'px;top:'+y+'px">'+miniature(id,size)+'</span>'
}

// Empty beds show soil. A filled bed uses only the currently sown ingredient.
function gardenBed(planted,ripe,fruit){
 if(ripe&&fruit===0)return miniature(15,54);
 return '<svg class="soil" viewBox="0 0 60 60" aria-hidden="true">'+
  '<path fill="#af6337" d="m2 29 28-14 28 14v10L30 53 2 39Z"/>'+
  '<path fill="#d89455" d="m2 29 28 14v10L2 39Z"/>'+
  '<path fill="#995f38" stroke="#f6bb79" stroke-width="3" d="m2 29 28-14 28 14-28 14Z"/>'+
  (planted?'<path fill="#83b744" d="M29 33Q8 35 8 21Q27 19 29 33M31 34Q33 20 52 22Q50 35 31 34"/>':
   '<path stroke="#c48858" stroke-width="2" d="m15 30 13-7m-5 11 14-7m-5 10 12-6"/>')+
  '</svg>'+(planted?image(C.TYPES[fruit]):'')
}
