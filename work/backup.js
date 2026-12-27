// Exported saves contain game progress only, never DOM state or executable data.
function backupOptions(){
 $('details').insertAdjacentHTML('beforeend','<div class="backup"><button class="chip" id="exportSave">导出存档</button><button class="chip" id="importSave">恢复存档</button><input hidden id="fileSave" type="file" accept=".json,application/json"></div>');
 const input=$('fileSave');
 $('exportSave').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify({game:'dessert-town',data:progress})],{type:'application/json'}));
  const a=document.createElement('a');a.download='甜点小镇-'+dateKey()+'.json';a.href=url;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
 };
 $('importSave').onclick=()=>input.click();
 input.onchange=async()=>{
  const f=input.files[0];if(!f)return;
  try{
   if(f.size>1000000)throw Error();
   const obj=JSON.parse(await f.text()),data=obj.data;
   if(obj.game!=='dessert-town'||![3,4,5].includes(data?.version)||!Number.isInteger(data.unlocked)||!data.stars||!Array.isArray(data.built))throw Error();
   if(!['home','town'].includes(view)||!input.isConnected||$('modal').hidden)return;
   const restored=P.migrate(data);
   modal('恢复这份存档？','存档进度 · 第 '+restored.unlocked+' 关　金币 '+restored.coins+'\n确认后会替换本机当前进度。','确认恢复',()=>{
    try{P.write(localStorage,progressKey,restored)}catch{toast('无法保存，恢复未完成');return}
    progress=restored;document.body.classList.toggle('gentle',progress.reduce);syncMusic();shop=0;leaveDistrict();visit();toast('存档已恢复')
   },2,'','<button id="cancelLoad" class="chip">保留当前进度</button>');
   $('cancelLoad').onclick=settings;
  }catch{toast('未识别这份存档，原进度已保留')}
  finally{input.value=''}
 }
}
