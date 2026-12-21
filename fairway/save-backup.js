// Only game-owned keys. Never collect other same-origin application data.
export const isSaveKey=key=>key==='links.club.v1'||key==='links.career.last'||key==='links.last-course.v1'||
 /^(?:links\.(?:career\.v1\.p|records\.v1\.|daily\.v1\.|trace\.v1\.)|fairway\.v5\.)/.test(key)
export function collectSave(storage,now=new Date()){
 const entries=Object.create(null)
 for(let i=0;i<storage.length;i++){
  const k=storage.key(i)
  if(k&&isSaveKey(k)){
   const value=storage.getItem(k)
   if(value!==null)entries[k]=value
  }
 }
 return {format:'on-par-links-save',schema:1,exportedAt:now.toISOString(),entries}
}
export function exportSave(status){
 try{
  const backup=collectSave(localStorage)
  if(!Object.keys(backup.entries).length){status.textContent='No saved progress to export on this device yet.';return}
  const url=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}))
  const link=document.createElement('a')
  link.download='On-Par-Links-save-'+backup.exportedAt.slice(0,10)+'.json'
  link.href=url
  document.body.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
  status.textContent='Save export requested. Keep the file somewhere safe.'
 }catch{status.textContent='Could not export the save. Your progress was not changed.'}
}
