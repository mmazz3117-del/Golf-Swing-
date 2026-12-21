export const roundDifficulties={
 amateur:{name:'Amateur',wind:.60,breakStrength:.57,detail:'Gentler wind and flatter putts'},
 club:{name:'Club',wind:1,breakStrength:1,detail:'The familiar On Par Links settings'},
 pro:{name:'Pro',wind:1.48,breakStrength:1.40,detail:'Stronger wind and more break'}
}
export const difficultyId=id=>Object.hasOwn(roundDifficulties,id)?id:'club'
export const roundSettings=(saved,requested)=>difficultyId(saved?.difficulty??(
 saved?.shots||saved?.complete||saved?.scores?.length||saved?.balls?.some(b=>b?.shots)?'club':requested))
export function chooseDifficulty(venue,begin){
 const dialog=document.createElement('dialog')
 dialog.className='roundPrompt difficultyPrompt'
 dialog.setAttribute('aria-labelledby','difficultyTitle')
 const title=document.createElement('h2');title.id='difficultyTitle';title.textContent='Choose difficulty'
 const course=document.createElement('p');course.textContent=venue
 const list=document.createElement('div');list.className='difficultyChoices'
 for(const [id,{name,detail}] of Object.entries(roundDifficulties)){
  const button=document.createElement('button');button.type='button'
  const label=document.createElement('strong');label.textContent=name
  const info=document.createElement('span');info.textContent=detail
  button.append(label,info)
  if(id==='club')button.autofocus=true
  button.onclick=()=>{dialog.close();begin(id)}
  list.append(button)
 }
 const cancel=document.createElement('button');cancel.textContent='Cancel';cancel.onclick=()=>dialog.close()
 dialog.append(title,course,list,cancel);document.body.append(dialog)
 dialog.onclose=()=>dialog.remove()
 dialog.showModal()
}
