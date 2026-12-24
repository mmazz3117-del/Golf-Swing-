// Descriptive only: never changes a shot's power, aim, flight or score.
// A two-tap meter cycles up and down; swipe distance is not timing.
export function shotFeedback({power,goal,alignment=0,bonus=0,penalty=null}){
 const tolerance=Math.max(.008,goal*.04)
 const delta=power-goal
 const powerCue=delta<-tolerance?'Below the power mark':delta>tolerance?'Above the power mark':'On the power mark'
 const direction=Math.abs(alignment)>.0031?(alignment>0?'Pushed right':'Pulled left'):'On line'
 const accurate=powerCue==='On the power mark'&&direction==='On line'
 const pct=n=>Math.round(n*100)+'%'
 const numbers='Power '+pct(power)+' / target '+pct(goal)
 const cue=bonus?'Perfect strike · +'+bonus+' yd':powerCue==='On the power mark'&&direction!=='On line'?direction:powerCue==='On the power mark'?'On the power mark':powerCue+(direction==='On line'?'':' · '+direction)
 return {cue,numbers,powerCue,direction,accurate:accurate&&!penalty,bonus}
}
// Wind direction is expressed relative to the selected shot direction,
// not the rotated camera. An arrow in the HUD still points with the wind.
export function windAdvice([wx,wz],dir){
 const cross=wx*Math.cos(dir)-wz*Math.sin(dir),along=wx*Math.sin(dir)+wz*Math.cos(dir)
 if(Math.hypot(wx,wz)<.1)return 'No wind'
 const side=Math.abs(cross)>=.7?(cross>0?'Aim left':'Aim right'):''
 const pace=Math.abs(along)>=.7?(along>0?'Tailwind':'Headwind'):''
 return [side,pace].filter(Boolean).join(' · ')||'Light wind'
}
export function lessonAssessment(id,outcome={}){
 if(outcome.holed)return {passed:true,tip:'You finished in the cup. Well played!'}
 if(id==='putt'||id==='round')return {passed:false,tip:'Keep playing to finish the hole.'}
 if(outcome.penalty)return {passed:false,tip:'Try a safer line and leave room for wind and rollout.'}
 const strike=outcome.strike
 if(strike&&!strike.accurate)return {passed:false,tip:strike.powerCue!=='On the power mark'?'Try matching the white mark more closely.': 'Keep the swipe straight through the ball.'}
 if(id==='aim'&&!['Fairway','Green'].includes(outcome.landed))return {passed:false,tip:'Aim for the short grass. Check the gold carry marker and wind first.'}
 if(id==='approach'&&outcome.landed!=='Green')return {passed:false,tip:'Try a club and landing point that stop the ball on the green.'}
 return {passed:!!strike?.accurate,tip:strike?.accurate?'Nicely struck. Try again or move to the next lesson.':'Try another shot or move on when you are ready.'}
}

export const shotFeedbackKey='links.shot-feedback.v1'
export function shotFeedbackEnabled(storage,training=false){
 if(training)return true
 try{return storage.getItem(shotFeedbackKey)!=='off'}catch{return true}
}
export function setShotFeedback(storage,on){
 try{storage.setItem(shotFeedbackKey,on?'on':'off');return true}catch{return false}
}
