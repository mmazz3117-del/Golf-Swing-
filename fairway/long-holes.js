import {catalog} from './courses.js?v=11.1'

// Longest par 5 on each of six courses. Use the scorecard yardage, which
// follows doglegs, and avoid fetching six course maps on the welcome screen.
const holes=[
 ['cape',15,650],
 ['torrey',13,621],
 ['kawana',11,619],
 ['andrews',14,614],
 ['portrush',7,607],
 ['banff',7,602]
]

export function longHoles(container,open){
 const details=document.createElement('details')
 details.innerHTML=`<summary>
  <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 23Q10 2 26 13" stroke-dasharray="2 3"/>
   <path d="M24 25V6l6 2-6 3M19 24c-5 2-2 4 5 4s9-3 4-4M2 26h5l-2.5 4z"/><circle cx="4.5" cy="22" r="2.8"/></svg>
  <span><b>Long par 5s</b>${holes.length} courses · Up to ${holes[0][2]} yd</span>
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
 </summary>`
 for(const [id,number,yards] of holes){
  const course=catalog.find(c=>c.id===id)
  if(!course)continue
  const button=document.createElement('button')
  button.type='button'
  button.innerHTML=`<span><b>${course.name}</b>Hole ${number} · ${course.town.split(', ').at(-1)}</span>
   <em>${yards} yd</em><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>`
  button.onclick=()=>open(course,number)
  details.append(button)
 }
 container.replaceChildren(details)
}
