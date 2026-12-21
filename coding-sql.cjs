// Mirror the workbook's two different cutoff conventions. qa/coding-sql.py
// checks the row decisions against both the SQLite answers and the Python oracle.
function calculate(data){
 function trace(user,cutoff,from,to,inclusive=false){
  const revisions=data.event_versions.filter(r=>r[2]===user).map(([id,event,,time,received,kind,cents])=>{
   const visible=received<cutoff||inclusive&&received===cutoff
   return {id,event,time,received,kind,cents,visible}
  })
  const last=new Map()
  for(const r of revisions){
   if(!r.visible)continue
   const prev=last.get(r.event)
   if(!prev||r.received>prev.received||r.received===prev.received&&r.id>prev.id)last.set(r.event,r)
  }
  const rows=revisions.map(r=>{
   const latest=last.get(r.event)===r
   const why=!r.visible?'Too late':!latest?'Replaced':r.kind!=='purchase'?r.kind==='void'?'Voided':'View only':
    r.time<from?'Too early':r.time>=to?'Past end':'Count'
   return {...r,latest,why}
  })
  const kept=rows.filter(r=>r.why==='Count')
  return {rows,orders:kept.length,spend:kept.reduce((s,r)=>s+r.cents,0),
   since:kept.length?cutoff-Math.max(...kept.map(r=>r.time)):null}
 }
 function history(index){
  const [request,user,t]=data.predictions[index]
  return {request,user,t,...trace(user,t,t-48,t)}
 }
 function cohort(t,group){
  const rows=data.assignments.filter(r=>r[1]===group).map(([user,,start])=>({
   user,start,end:start+168,mature:start+168<=t,...trace(user,t,start,start+168,true)
  }))
  const ready=rows.filter(r=>r.mature)
  const buyers=ready.filter(r=>r.orders).length
  return {rows,users:ready.length,buyers,orders:ready.reduce((s,r)=>s+r.orders,0),
   revenue:ready.reduce((s,r)=>s+r.spend,0),rate:ready.length?+(buyers/ready.length).toFixed(4):null}
 }
 return {history,cohort}
}
function run(ui,sql){
 const {sheet,table,buttons,pick,stats}=ui
 const history=sheet('sql-history')
 const labels=['Arrived','Latest','Count']
 const before=[
  'The revision arriving at hour 3 is too late for a prediction at hour 3. Only the original 500 cents was known.',
  'At hour 4 the 600-cent correction is now visible. It replaces the first amount. Adding both would double count one purchase.',
  'The purchase happened exactly 48 hours ago. The start of this window counts.',
  'Only one hour changed. A purchase at hour 0 is now outside the last 48 hours.',
  'Event 12 happened earlier but its record arrives at the prediction hour. The model cannot use it yet.',
  'Now both events 12 and 13 are available. The most recent purchase happened at 168, even though its record arrived first.',
  'A later cancellation would erase a purchase if you read the final database. At hour 10 the cancellation was still in the future.',
  'Keep this request even though the user has no events. An unknown last purchase time is different from zero hours ago.',
  'Two versions of event 41 arrived together. The larger revision number wins. A page view is not a purchase.',
  'The event happened at 190 but arrived at 216. At the exact scoring hour it is still hidden.',
  'One hour later the same purchase counts. Its age uses the event time, so it is 27 hours old.',
  'At 101 both purchases fit. A later correction will change the event time. Try request 113.',
  'The visible correction moves event 72 to hour 20. Filtering the time window first would accidentally keep the old version.'
 ]
 history.controls.innerHTML=`<div class="runNav"><button aria-label="Previous request">←</button><span></span><button aria-label="Next request">→</button></div>
  <div class="runMenu" aria-label="Example requests" role="group">${buttons(['Hour 3','Hour 4','48h edge','Tie','Correction'])}</div>
  <div class="runSteps" role="group" aria-label="Trace a purchase">${buttons(labels.map((s,i)=>(i+1)+'. '+s))}</div>`
 const nav=history.q('.runNav'),steps=history.q('.runSteps'),examples=history.q('.runMenu')
 let index=0,stage=0
 const cases=[0,1,2,8,12]
 function show(){
  const {user,t,request,rows,orders,spend,since}=sql.history(index)
  nav.querySelector('span').textContent=`Request ${request} · User ${user}`
  nav.firstElementChild.disabled=index===0
  nav.lastElementChild.disabled=index===12
  pick(steps,stage);pick(examples,cases.indexOf(index))
  const expl=[
   `Predict at the start of hour ${t}. An arrival during hour ${t} is too late. Only hours ${t-1} and earlier count.`,
   'One event can have corrections. Keep the last visible version of each event. If arrival times tie, use the larger revision number.',
   `Count purchases from hour ${t-48} up to, but excluding, hour ${t}. Check the time of purchase after resolving corrections.`
  ][stage]
  const status=r=>stage===0?r.visible?'Seen':'Too late':stage===1?r.latest?'Latest':r.visible?'Replaced':'Too late':r.why
  const trace=rows.map(r=>[r.event+' / '+r.id,r.time,r.received,r.kind==='purchase'?r.cents:r.kind,`<span class="rowDecision ${['Count','Seen','Latest'].includes(status(r))?'yes':''}">${status(r)}</span>`])
  const kept=rows.filter(r=>stage===0?r.visible:r.latest).length
  history.output.innerHTML=`<p class="runRule">${expl}</p>${index<=1?`<div class="runClock"><span>Hour 0<b>Buy for $5</b></span><span>Hour 1<b>$5 arrives</b></span>${index===0?'<span class="scoring">Hour 3 start<b>Use $5</b></span><span class="later">Hour 3<b>Update to $6</b></span>':'<span>Hour 3<b>Update to $6</b></span><span class="scoring">Hour 4 start<b>Use $6</b></span>'}</div>`:''}`+
   (trace.length?table(['Event / rev','When','Arrived','Cents','Keep?'],trace,'Purchase history at hour '+t):'<p>No records for this user.</p>')+
   (stage===2?stats([['Orders',orders],['Cents',spend],['Hours ago',since??'NULL']]):'')
  history.note.textContent=stage===0?`${kept} of ${rows.length} records available. Next, keep one version per event.`:
    stage===1?`${kept} distinct events visible. Now check their type and time.`:before[index]
  history.next.textContent=stage<2?'Next · '+labels[stage+1]+' →':index===12?'Start over':'Next request →'
 }
 function go(i,s){index=i;stage=s;show()}
 nav.firstElementChild.onclick=()=>go(index-1,stage)
 nav.lastElementChild.onclick=()=>go(index+1,stage)
 ui.on(examples,i=>go(cases[i],stage))
 ui.on(steps,i=>go(index,i))
 history.next.onclick=()=>stage===2?go((index+1)%13,0):go(index,stage+1)
 history.reset.onclick=()=>go(0,0)
 show()

 const cohort=sheet('sql-cohort')
 cohort.controls.innerHTML=`<div class="runSteps" role="group" aria-label="Report hour">${buttons(['Hour 216','Hour 240'])}</div>
  <div class="runMenu" role="group" aria-label="Experiment arm">${buttons(['Group A','Group B'])}</div>`
 let report=216,arm='A',selected=1
 const reports=cohort.q('.runSteps'),arms=cohort.q('.runMenu')
 function reportView(){
  const {rows,users,buyers,orders,revenue,rate}=sql.cohort(report,arm)
  pick(reports,report===216?0:1);pick(arms,arm==='A'?0:1)
  const rates=['A','B'].map(g=>{const a=sql.cohort(report,g);return `<span>Group ${g} · ${a.buyers}/${a.users} buyers<b>${(100*a.buyers/a.users).toFixed(1)}%</b></span>`}).join('')
  const who=rows.find(r=>r.user===selected)
  const people=rows.map(r=>[`<button data-user="${r.user}" aria-pressed="${r===who}">User ${r.user}</button>`,r.start,r.end,
   r.mature?r.orders:'Wait',r.mature?r.spend:'—'])
  const activity=who.rows.map(r=>`Event ${r.event}, revision ${r.id} · ${r.why.toLowerCase()} (event ${r.time}, arrival ${r.received})`)
  const message=!who.mature?`Their seven days end at hour ${who.end}. Leave them out of both counts until then.`:
   !who.rows.length?'No purchase. This user still counts in the denominator.':
   `Use records received by ${report}, including that hour. Count purchases from ${who.start} up to, but excluding, ${who.end}.`
  cohort.output.innerHTML=`<div class="runClock">${rates}</div><p class="runRule">Each window lasts 168 hours. Pick a user to see why an order counts. “Wait” means their week is still going.</p>`+
   table(['Group '+arm,'Start','End','Orders','Cents'],people,'Observation windows')+
   stats([['Buyers',buyers+' / '+users],['Orders',orders],['Cents',revenue]])+
   `<div class="runUser"><b>User ${selected}</b> · Hours ${who.start} through ${who.end-1}<div class="weekTrack"><span style="left:${100*who.start/264}%;width:${100*168/264}%"></span><i style="left:${100*report/264}%"></i></div><div class="weekLabels"><span>0</span><span>Red line · Report at ${report}</span><span>264</span></div>${message}${who.mature&&activity.length?`<ul>${activity.map(a=>`<li>${a}</li>`).join('')}</ul>`:''}</div>`
  cohort.note.textContent=`Group ${arm} · Buyer rate ${(100*buyers/users).toFixed(1)}% (${rate}). ${arm==='A'?
   report===216?'Two orders came from one buyer. Try hour 240.':'A cancellation removes one order and a late arrival adds another buyer.':
   report===216?'User 7 needs one more hour. User 5’s purchase arrived exactly at the report hour and counts.':'User 7 now qualifies. User 6 still needs more time.'}`
  for(const b of cohort.output.querySelectorAll('[data-user]'))b.onclick=()=>{
   selected=+b.dataset.user
   reportView()
   cohort.q('[data-user="'+selected+'"]').focus({preventScroll:true})
  }
  cohort.next.textContent='Compare hour '+(456-report)+' →'
 }
 ui.on(reports,i=>{report=i?240:216;reportView()})
 ui.on(arms,i=>{arm=i?'B':'A';selected=i?7:1;reportView()})
 cohort.next.onclick=()=>{report=456-report;reportView()}
 cohort.reset.onclick=()=>{arm='A';report=216;selected=1;reportView()}
 reportView()
}
module.exports={calculate,run}
