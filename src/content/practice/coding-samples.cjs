function calculate(){
 function folds(mode,gap){
  const times=mode===0?[4,1,2,4,5,3]:[1,3,2]
  const ticks=Array.from(new Set(times)).sort((a,b)=>a-b)
  const tests=ticks.slice(mode===0?-2:-1)
  const group=t=>times.flatMap((v,i)=>v===t?[i]:[])
  return {times,ticks,valid:ticks.length-tests.length>gap,steps:tests.map(t=>{
   const first=ticks.indexOf(t)
   const rows=ticks.map((time,i)=>({time,ids:group(time),role:i<first-gap?'Train':i<first?'Gap':i===first?'Test':'Later'}))
   const ids=name=>rows.filter(r=>r.role===name).flatMap(r=>r.ids)
   return {rows,test:ids('Test'),train:ids('Train')}
  })}
 }
 function paired(mode){
  const y=[1,1,1],old=[1,1,0],next=mode===0?[0,0,1]:mode===1?old:[1,1,1],users=['a','a','b']
  const gains=y.map((v,i)=>Number(next[i]===v)-Number(old[i]===v))
  const avg=arr=>arr.reduce((a,b)=>a+b,0)/arr.length
  const grouped={a:avg(gains.slice(0,2)),b:gains[2]}
  const samples=['aa','ab','ba','bb'].map(s=>({name:s,value:avg([...s].map(id=>grouped[id]))}))
  return {y,old,next,users,gains,grouped,samples,byUser:avg(Object.values(grouped)),byRow:avg(gains)}
 }
 return {folds,paired}
}
function run(ui,calc){
 const {exercise,table,group,range,stats,fmt}=ui
 exercise('time-folds',{mode:0,gap:1,fold:0},
  group('mode','Times',['Repeated time','Three rows'])+
  range('gap','Times to skip before testing',0,3,1)+group('fold','Test window',['First fold','Next fold']),
  (state,a)=>{
   const {mode,gap}=state
   const fold=mode?0:state.fold
   const menu=a.q('[data-key="fold"]')
   menu.hidden=!!mode
   ui.pick(menu,fold)
   if(mode)state.fold=0
   const {times,steps,valid}=calc.folds(mode,gap)
   const current=steps[fold]||steps[0]
   const line=current.rows.map(r=>`<div class="${r.role==='Train'?'left':r.role==='Test'?'right':'no'}"><small>t=${r.time}</small><b>${r.role}</b><small>${r.ids.map(i=>'#'+i).join(' ')}</small></div>`).join('')
   const origin=times.map((time,i)=>`<div><small>#${i}</small><b>t=${time}</b></div>`).join('')
   const order=`<p class="runRule compact">Original rows · # is a row ID. t is its time.</p><div class="runTokens foldTokens">${origin}</div><p class="runRule compact">Sorted by time · move equal times together. ${gap?'Skip '+gap+' time'+(gap===1?'':'s')+' before testing.':'Use all earlier times.'}</p>`
   const output=`<div class="runCalculation">Train · ${current.train.map(i=>'#'+i).join(' and ')}<br>Test · ${current.test.map(i=>'#'+i).join(' and ')}</div>`
   const note=!valid?'This request leaves no training rows in the first fold. Reject the entire split plan and shorten the gap.':
    mode?'Three times give us one test fold in this example. Sort by time but return the original row numbers.':
    fold?'Time 4 has two rows. They move together, whether they are training data or part of the gap.':'Test just #0 and #3. Both are at time 4. Using one to train would reveal information that wasn’t available earlier.'
   const label=mode?'See repeated time →':fold?'Return to fold 1 →':'Advance one time →'
   return [order+`<div class="runTokens foldTokens">${line}</div>`+(valid?output:'<p class="runRule bad">Invalid split plan</p>'),note,!valid?'Shorten the gap →':label]
  },s=>!calc.folds(s.mode,s.gap).valid?{gap:0,fold:0}:s.mode?{mode:0,fold:0}:{fold:1-s.fold})
 exercise('paired-bootstrap',{mode:0,draw:1},
  group('mode','Candidate model',['Swap errors','Same model','All correct'])+
  group('draw','Draw two users with replacement',['a, a','a, b','b, a','b, b']),
  ({mode,draw})=>{
   const {y,old,next,users,gains,grouped,samples,byUser,byRow}=calc.paired(mode)
   const rows=y.map((label,i)=>[users[i],label,old[i],next[i],gains[i]])
   const sample=samples[draw],pct=v=>fmt(100*v)+' pp'
   const perUser=`<div class="runCalculation">User a · (${gains[0]} + ${gains[1]}) / 2 = ${grouped.a}<br>User b · ${grouped.b}<br>Each user votes once · (${grouped.a} + ${grouped.b}) / 2 = ${byUser}<br>Draw ${[...sample.name].join(', ')} · (${[...sample.name].map(k=>grouped[k]).join(' + ')}) / 2 = <b>${sample.value}</b></div>`
   const dist=`<p class="runRule compact">All four equally likely draws · change in percentage points (pp)</p><div class="runTokens">${samples.map((r,i)=>`<div class="${i===draw?'left':'no'}">${[...r.name].join(', ')}<b>${pct(r.value)}</b></div>`).join('')}</div>`
   const note=mode===0?'A row average counts a twice. Give each user one vote and the change is zero. The four possible draws span −100 to +100 points. Two people are too few to claim a reliable win.':
    mode===1?'The models agree on every row. Every paired draw has exactly zero change.':'Only b benefits. A sample containing a twice misses this benefit entirely. Keep each person’s old and new predictions together.'
   return [table(['User','Truth','Old','New','Change'],rows,'Change in correctness per row')+perUser+dist+
    stats([['Per row',pct(byRow)],['Per user',pct(byUser)],['This draw',pct(sample.value)]]),note,'Next possible draw →']
  },s=>({draw:(s.draw+1)%4}))
}
module.exports={calculate,run}
