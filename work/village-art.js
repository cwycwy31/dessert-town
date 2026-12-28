// Keep the shop and appearance chooser in the exact same projection as the town.
function miniature(id,size,style){
 const name=id===14?'bistro':id===6?'guest2':id===5?'crop2':modelName('shop'+id,style);
 const model=TownArt[name];
 return '<img class="miniature" aria-hidden="true" alt="" width="'+size+'" height="'+size+'" src="data:image/webp;base64,'+model.data+'">'
}
