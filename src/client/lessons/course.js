;(()=>{
 const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const ids=COURSEIDS,key='unwind.course.v1',sections=all('[data-current]')
 let session={},persistent=true
 function restore(){
  try{
   const x=JSON.parse(localStorage.getItem(key)||'{}')
   if(x&&typeof x==='object'&&!Array.isArray(x))session=x
  }catch{persistent=false}
  if(!Array.isArray(session.reading))session.reading=[]
  if(!Array.isArray(session.done))session.done=[]
  if(!Array.isArray(session.applied))session.applied=[]
  if(!session.ratings||typeof session.ratings!=='object')session.ratings={}
 }
 function write(){
  try{localStorage.setItem(key,JSON.stringify(session))}catch{persistent=false}
  paint()
 }
 function paint(){
  if(!persistent)for(const el of all('[data-storage]'))el.textContent='Storage unavailable. Progress lasts on this page only.'
  if(q('#readNext')){
   const boxes=all('[data-read]')
   for(const box of boxes){
    box.checked=session.reading.includes(box.dataset.read)
    box.closest('.chapterRead').classList.toggle('worked',box.checked)
   }
   const next=boxes.find(b=>!b.checked),count=boxes.filter(b=>b.checked).length
   q('#readScore').textContent=count+' of '+boxes.length+' questions worked'
   q('#readNext').textContent=next?(count?'Continue':'Start reading'):'Compare models'
   q('#readNext').href=next?'#'+next.dataset.read:window.unwindLink('book-lab.html')
  }
  const done=ids.filter(x=>session.done.includes(x))
  for(const a of all('[data-lesson]')){
   const passed=done.includes(a.dataset.lesson)
   a.classList.toggle('isDone',passed)
   const n=a.firstElementChild
   n.textContent=passed?'✓':String(ids.indexOf(a.dataset.lesson)+1).padStart(2,'0')
   if(passed)n.title='Check passed'
   else n.removeAttribute('title')
  }
  for(const section of sections){
   section.querySelector('.quizReminder').textContent=done.includes(section.dataset.current)?'✓ Knowledge check passed':'Try this lesson’s check ↑'
  }
  if(!q('#resume'))return
  q('[data-count]').textContent=done.length;q('.progressBox progress').value=done.length
  const units=all('.unit')
  let cleared=0
  for(const unit of units){
   const box=unit.querySelector('[data-pass]'),links=[...unit.querySelectorAll('.unitLink')]
   box.checked=session.applied.includes(box.dataset.pass)
   const number=links.filter(el=>el.classList.contains('isDone')).length
   unit.querySelector('.unitN').textContent=number+' / '+links.length
   const complete=box.checked&&number===links.length
   unit.classList.toggle('cleared',complete)
   if(box.checked)cleared++
  }
  const reviewCount=ids.filter(id=>session.ratings[id]==='again').length
  q('#reviewLink').hidden=!reviewCount
  if(reviewCount){
   q('#reviewLink').href=window.unwindLink('interview.html#review')
   q('#reviewLink').textContent='Review '+reviewCount+' question'+(reviewCount===1?'':'s')+' →'
  }
  q('#extraCount').textContent=cleared+' of '+units.length+' practical checkpoints'
  for(const item of all('.nextStudy'))item.classList.remove('nextStudy')
  const next=all('.unitLink,.milestone').find(el=>el.matches('.milestone')?!el.querySelector('input').checked:!el.classList.contains('isDone'))
  const link=q('#resume'),label=q('#taskNo'),heading=q('#nextName')
  if(next){
   next.classList.add('nextStudy')
   const isLab=next.matches('.unitLink')
   const idx=ids.indexOf(next.dataset.lesson)+1
   const chapter=units.indexOf(next.closest('.unit'))+1
   label.textContent=isLab?'Up next · Lesson '+idx:'Checkpoint · Chapter '+chapter
   heading.textContent=isLab?next.childNodes[1].textContent:next.querySelector('h3').textContent
   link.href=isLab?next.getAttribute('href'):'#'+next.id
   link.firstChild.data=!isLab?'Try checkpoint ':done.length||session.last?'Continue · Lesson '+idx+' ':'Start learning '
  }else{
   label.textContent='Learning path complete'
   heading.textContent='Defend a system design'
   link.href=window.unwindLink('design.html');link.firstChild.data='Start an interview '
  }

 }
 restore()
 paint()
 if(sections.length)addEventListener('unwind-section',e=>{
  session.last=e.detail.slice(6)
  write()
 })
 addEventListener('storage',e=>{if(e.key===key){restore();paint()}})
 addEventListener('pageshow',e=>{if(e.persisted){restore();paint()}})
 if(q('#expandUnits')){
  const units=all('.unit'),toggle=q('#expandUnits')
  const sync=()=>toggle.textContent=units.every(el=>el.open)?'Collapse all':'Expand all'
  const anchor=()=>{
   const dest=document.getElementById(location.hash.slice(1))
   const unit=dest?.closest('.unit')||q('.unitLink.nextStudy,.milestone.nextStudy')?.closest('.unit')
   if(unit){units.forEach(u=>u.open=u===unit);if(dest)requestAnimationFrame(()=>dest.scrollIntoView({block:'start'}))}
  }
  all('[data-pass]').forEach(b=>b.onchange=()=>{
   const checked=new Set(session.applied)
   if(b.checked)checked.add(b.dataset.pass)
   else checked.delete(b.dataset.pass)
   session.applied=[...checked];write()
  })
  for(const unit of units)unit.ontoggle=sync
  toggle.onclick=()=>{const open=!units.every(el=>el.open);units.forEach(el=>el.open=open);sync()}
  anchor();addEventListener('hashchange',anchor)
  q('#resume').addEventListener('click',e=>{if(location.hash&&e.currentTarget.hash===location.hash)anchor()})
 }
 if(q('#readNext')){
  function reveal(id){
   const target=document.getElementById(id)
   if(!target)return
   const chapter=target.closest('.chapterRead')
   if(chapter)chapter.open=true
   requestAnimationFrame(()=>target.scrollIntoView({block:'start'}))
  }
  const show=()=>reveal(location.hash.slice(1))
  all('[data-read]').forEach(b=>b.onchange=()=>{
   const keys=new Set(session.reading)
   b.checked?keys.add(b.dataset.read):keys.delete(b.dataset.read)
   session.reading=[...keys];write()
  })
  all('.chapterRead').forEach(d=>d.querySelector('summary').addEventListener('click',()=>{
   history.replaceState(null,'',d.open?location.pathname+location.search:'#'+d.id)
  }))
  all('.readingNav a,#readNext').forEach(el=>el.onclick=()=>{if(location.hash&&location.hash===el.hash)show()})
  addEventListener('hashchange',show)
  show()
 }
 const market=q('#marketRisk')
 if(market){
  const [training,test]=JSON.parse(market.dataset.counts)
  const rules=[['Always Up',1,1],['Always Down',0,0],['Copy yesterday',0,1],['Reverse yesterday',1,0]]
  const rate=(errors,n)=>(100*errors/n).toFixed(1)+'%'
  function measure(rows,[name,...guesses]){
   const misses=rows.map(([n,up],i)=>guesses[i]?n-up:up)
   const days=rows[0][0]+rows[1][0],wrong=misses[0]+misses[1]
   return {name,guesses,misses,days,wrong,pct:rate(wrong,days)}
  }
  const train=rules.map(r=>measure(training,r)),held=rules.map(r=>measure(test,r))
  const trace=q('#riskTrace'),result=q('#riskTest'),reveal=q('#scoreRisk')
  const bar=x=>`<i aria-hidden="true"><b style="width:${100*x.wrong/x.days}%"></b></i>`
  const buttons=train.map((x,i)=>{
   const b=document.createElement('button')
   b.type='button'
   b.innerHTML=`<span>${x.name}</span>${bar(x)}<span>${x.wrong} misses</span><strong>${x.pct}</strong>`
   b.onclick=()=>choose(i)
   q('.riskGrid').append(b)
   return b
  })
  let pick,opened=false
  function choose(i){
   pick=i
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
   const rule=train[i]
   trace.innerHTML=`<strong>${rule.name} · training errors</strong>`+
    training.map(([n],j)=>`<div>After ${j?'a rise':'a drop or flat day'}, guess ${rule.guesses[j]?'Up':'Down'}. ${rule.misses[j]} of ${n} guesses miss.</div>`).join('')+
    `<b>${rule.misses.join(' + ')} = ${rule.wrong} misses · ${rule.wrong} ÷ ${rule.days} ≈ ${rule.pct}</b>`
   if(opened)compare()
  }
  function compare(){
   const x=held[pick]
   result.innerHTML=`<strong>Test result · ${x.days} unseen days in 2005</strong>
    <div>Your rule, ${x.name}, missed ${x.wrong} of ${x.days} days (${x.pct}).</div>`+
    held.map((row,i)=>`<div class="scoreLine" ${pick===i?'data-picked':''}><span>${row.name}</span>${bar(row)}<b>${row.wrong} misses</b></div>`).join('')+
    `<div>Reverse had the fewest training mistakes. In 2005, Always Up beat it by just one day. That’s weak evidence for a lasting advantage.</div>`
  }
  reveal.onclick=()=>{
   opened=!opened
   reveal.textContent=opened?'Start over':'Test on 2005 →'
   reveal.setAttribute('aria-expanded',String(opened))
   q('#pairedDays').hidden=!opened
   q('#pairedDays').open=false
   if(opened){
    compare()
    if(result.getBoundingClientRect().bottom>innerHeight)reveal.scrollIntoView({block:'start',behavior:'instant'})
   }else{
    result.replaceChildren();choose(0)
    if(market.getBoundingClientRect().top<80)market.scrollIntoView({block:'start',behavior:'instant'})
   }
  }
  market.hidden=false
  choose(0)
 }
 if(q('#riskDemo')){
  const n=q('#nRisk'),m=q('#mRisk')
  const presets=all('[data-risk]')
  const integer=v=>v.toLocaleString('en-US')
  const pct=v=>Number(v.toFixed(2))+'%'
  function update(){
   const rules=10**m.valueAsNumber,count=n.valueAsNumber
   const log=Math.log(2*rules/.05),raw=100*Math.sqrt(log/(2*count))
   const gap=Math.min(100,raw),low=Math.max(0,30-gap),high=Math.min(100,30+gap)
   const range=pct(low)+' to '+pct(high)
   q('#nVal').textContent=integer(count)
   m.setAttribute('aria-valuetext',integer(rules)+(rules===1?' rule':' rules'))
   q('#mVal').textContent=integer(rules)
   for(const b of presets)b.setAttribute('aria-pressed',String(b.dataset.risk===n.value+','+m.value))
   const result='Gap bound ≈ '+gap.toFixed(2)+' percentage points'
   q('#riskResult').textContent=result
   q('.riskBar i').style.width=gap+'%'
   q('#riskReading').textContent=`Training error · 30% (${integer(3*count/10)} of ${integer(count)} guesses miss)`
   const band=q('.riskBand i')
   band.style.left=low+'%'
   band.style.width=(high-low)+'%'
   q('#riskLimits').textContent=high-low===100?'The black mark is the training error. The blue band covers 0% to 100%, so this bound tells us nothing about the population error.':
    'The black mark is the training error. The blue band gives the range for the unknown population error, about '+range+'.'
   q('#riskArithmetic').innerHTML=`<ol>
    <li>Allow a 5% chance of failure. Count both directions of error for ${integer(rules)} ${rules===1?'rule':'rules'}.<br>2 × ${integer(rules)} ÷ 0.05 = ${integer(40*rules)}.</li>
    <li>Take the natural logarithm. This makes the bound grow slowly as we add rules.<br>ln(${integer(40*rules)}) ≈ ${log.toFixed(4)}.</li>
    <li>Divide by twice the sample size, then take the square root.<br>√(${log.toFixed(4)} ÷ ${integer(2*count)}) ≈ ${(raw/100).toFixed(5)}.</li>
    <li>That’s about ${raw.toFixed(2)} percentage points. ${raw>100?'Cap the gap at 100 points. ':''}Start at the observed training error of 30%. Go down and up by ${Number(gap.toFixed(2))} percentage points, stopping at 0% and 100%. This gives about ${range}.</li>
   </ol>`
  }
  presets.forEach(b=>b.onclick=()=>{[n.value,m.value]=b.dataset.risk.split(',');update()})
  n.oninput=m.oninput=update
  q('#resetRisk').onclick=()=>{n.value=n.defaultValue;m.value=m.defaultValue;update()}
  update()
 }
 for(const section of sections){
  const {q,all}=window.scopeLesson(section),here=section.dataset.current
  const parts=all('.proofPart'),nextProof=q('#proofNext'),prevProof=q('#proofPrev')
  let stage=0
  const nav=all('.proofSteps a'),board=q('.board')
  q('.boardNav').hidden=false
  function showProof(){
   const full=stage===parts.length
   board.classList.toggle('oneProof',!full)
   parts.forEach((p,i)=>{
    p.hidden=!full&&stage!==i
    if(stage===i)nav[i].setAttribute('aria-current','step')
    else nav[i].removeAttribute('aria-current')
   })
   q('#proofCount').textContent=full?'All steps':(stage+1)+' of '+parts.length
   prevProof.disabled=stage===0
   nextProof.textContent=full?'Start over':stage===parts.length-1?'Read all':'Next step →'
  }
  // The chapter router also calls this on reload and history traversal.
  section.showProof=target=>{
   if(target==='derive'){stage=0;showProof();return}
   const index=target==='derive-all'?parts.length:parts.findIndex(p=>p.dataset.local===target)
   if(index===-1)return
   stage=index
   showProof()
   return {board,part:parts[stage]||parts[0]}
  }
  const go=index=>section.goTo(index===parts.length?'derive-all':parts[index].dataset.local)
  nextProof.onclick=()=>go((stage+1)%(parts.length+1))
  prevProof.onclick=()=>go(Math.max(0,stage-1))
  showProof()
  const answer=+q('#check fieldset').dataset.correct,buttons=all('#check fieldset button')
  const response=q('#check .response')
  if(session.done.includes(here))response.textContent='You passed this check earlier. Try it again from memory.'
  buttons.forEach((b,i)=>b.onclick=()=>{
   const correct=i===answer
   buttons.forEach(e=>e.setAttribute('aria-pressed',e===b))
   q('#check').dataset.result=correct?'right':'wrong'
   response.textContent=correct?'Correct. '+q('.explanation p').textContent:'Try again. '+b.dataset.hint
   q('.explanation').open=false;q('.explanation').hidden=correct
   if(!correct)session.ratings[here]='again'
   if(correct&&!session.done.includes(here))session.done.push(here)
   write()
  })
  const dia=q('#experimentDialog'),link=q('#taskLink'),frame=q('#experimentDialog iframe')
  const toggle=q('#taskToggle'),prompt=q('#taskPrompt')
  function showTask(open){
   prompt.hidden=!open
   toggle.setAttribute('aria-expanded',open)
   if(open)prompt.scrollTop=0
  }
  toggle.onclick=()=>showTask(prompt.hidden)
  link.onclick=e=>{
   if(e.ctrlKey||e.shiftKey||e.metaKey||!dia.showModal)return
   e.preventDefault()
   // Give native modal restoration an explicit invoker even on pointer activation.
   link.focus({preventScroll:true})
   prompt.querySelector('p').textContent=q('.tryLab > p').textContent
   showTask(false)
   q('#openFull').href=link.href;frame.src=link.href
   dia.showModal()
  }
  q('#leaveLab').onclick=()=>dia.close()
  frame.addEventListener('load',()=>{
   // WebKit can isolate adjacent file URLs. In that case the persistent
   // return button and the browser’s native dialog handling stay available.
   if(!dia.open||location.protocol==='file:')return
   const doc=frame.contentDocument
   doc?.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.defaultPrevented&&!doc.querySelector('dialog[open], details[open].jump'))dia.close()
   })
  })
  dia.onclose=()=>{
   // A queued close may arrive after a quick Tab or a second activation.
   if(dia.open)return
   frame.src='about:blank'
   if(document.activeElement===document.body)link.focus({preventScroll:true})
  }
 }
 if(!q('#deck'))return
 const deck=JSON.parse(q('#deck').textContent),select=q('#focusSet'),out=q('#currentQ'),review=id=>session.ratings[id]==='again'
 // Only an explicit notebook save persists an answer beyond the open deck.
 const drafts=new Map()
 function practice({idea,check,question,answer,trap,why}){
  const make=(parent,tag,text)=>{
   const el=document.createElement(tag)
   if(text)el.textContent=text
   parent.append(el)
   return el
  }
  const list=make(out,'fieldset')
  list.className='answerReview'
  make(list,'legend','What did you cover?')
  for(const point of [idea,check]){
   const label=make(list,'label')
   make(label,'input').type='checkbox'
   label.append(point)
  }
  const extra=make(out,'details')
  extra.className='followup lpCheck'
  const toggle=make(extra,'summary','Try a follow-up')
  const group=make(extra,'fieldset')
  make(group,'legend',question)
  const explanation=make(extra,'div')
  explanation.className='response'
  explanation.setAttribute('role','status')
  // Keep the order stable across attempts without favoring the first option.
  const choices=question.length%2?[answer,trap]:[trap,answer]
  for(const option of choices){
   const button=make(group,'button',option)
   button.type='button'
   button.setAttribute('aria-pressed','false')
   button.onclick=()=>{
    for(const b of group.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button))
    const hit=option===answer
    extra.dataset.result=hit?'right':'wrong'
    explanation.textContent=(hit?'Correct. ':'Look again. ')+why
    if(explanation.getBoundingClientRect().bottom>innerHeight)
     explanation.scrollIntoView({block:'nearest'})
   }
  }
  extra.ontoggle=()=>{
   if(extra.open&&group.getBoundingClientRect().bottom>innerHeight)toggle.scrollIntoView({block:'start'})
  }
 }
 let cards=[],pos=0
 function draw(focus=true){
  const item=cards[pos],end=pos===cards.length
  q('.setCount').textContent=deck.filter(x=>review(x[0])).length+' marked for review'
  select.querySelector('[value=review]').textContent='Needs review ('+deck.filter(x=>review(x[0])).length+')'
  q('#previousQ').disabled=pos===0;q('#skipQ').disabled=end
  q('#randomize').disabled=cards.length<2
  out.replaceChildren()
  function add(tag,text,cl=''){
   const el=document.createElement(tag);el.textContent=text;el.className=cl;out.append(el);return el
  }
  if(end){
   add('h2',cards.length?'End of this set':'Nothing marked yet')
   add('p',cards.length?'Try the questions you marked again, or pick a new chapter.':'Choose a chapter and mark a question for review after reading the answer.')
   add('button','Practice all questions','action').onclick=()=>{select.value='all';load()}
   history.replaceState(null,'',location.pathname+location.search)
  }else{
   const [id,title,unit,question,answer,drill]=item
   history.replaceState(null,'','#'+id)
   add('div','Question '+(pos+1)+' of '+cards.length+'  /  '+title,'folio')
   add('h2',question)
   const notes=add('textarea','')
   notes.rows=4;notes.placeholder='Outline your answer here or say it aloud.'
   notes.value=drafts.get(id)||''
   notes.oninput=()=>notes.value?drafts.set(id,notes.value):drafts.delete(id)
   notes.setAttribute('aria-label','Your answer (optional)')
   notes.setAttribute('aria-describedby','draftInfo')
   add('small','Drafts stay while you switch questions. Save to keep them after leaving.','draftInfo').id='draftInfo'
   const actions=add('div','','answerActions')
   const reveal=add('button','Reveal answer','action primary')
   const keep=add('button','Save to notebook','textLink')
   actions.append(reveal,keep)
   keep.dataset.keepAnswer=''
   reveal.onclick=()=>{
    reveal.remove()
    const heading=add('h3','One strong answer')
    heading.tabIndex=-1
    add('p',answer)
    add('a','Review the lesson ↗','textLink').href=window.unwindLink('learn-'+id+'.html')
    practice(drill)
    const row=add('div','','selfRow')
    const mark=(label,value)=>{
     const b=document.createElement('button')
     b.className='action';b.textContent=label
     b.onclick=()=>{session.ratings[id]=value;write();pos++;draw()}
     row.append(b)
    }
    mark('Review again','again');mark('I explained it','ready')
    heading.focus({preventScroll:true})
    // Keep the draft in view when there is space to compare both answers.
    const room=heading.getBoundingClientRect().top-q('#mast').getBoundingClientRect().bottom-16
    const below=row.getBoundingClientRect().bottom+16-innerHeight
    window.scrollBy(0,Math.min(room,Math.max(0,below)))
   }
   q('#skipQ').textContent=pos+1===cards.length?'Finish':'Next →'
  }
  window.dispatchEvent(new Event('unwind-question'))
  if(focus){q('#promptCard').focus({preventScroll:true});q('#promptCard').scrollIntoView({block:'start'})}
 }
 function load(initial=false){
  cards=deck.filter(([id,t,i])=>select.value==='all'||(select.value==='review'?review(id):i===+select.value))
  pos=initial?Math.max(0,cards.findIndex(c=>'#'+c[0]===location.hash)):0
  draw(!initial)
 }
 select.onchange=()=>load()
 q('#skipQ').onclick=()=>{pos++;draw()}
 q('#previousQ').onclick=()=>{pos--;draw()}
 q('#randomize').onclick=()=>{
  for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]]}
  pos=0;draw()
 }
 function openQuestion(id){
  select.value='all'
  cards=deck.slice()
  pos=Math.max(0,cards.findIndex(c=>c[0]===id))
  q('.questionIndex').open=false
  draw()
 }
 // Keep the index addressable without JS. Once the deck is interactive, a
 // native fragment match would open the collapsed index and bury the prompt.
 for(const a of all('.questionIndex a')){
  const id=a.id
  a.removeAttribute('id')
  a.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   e.preventDefault();openQuestion(id)
  }
 }
 function fromHash(){
  if(location.hash==='#review'){select.value='review';load()}
  else openQuestion(location.hash.slice(1))
 }
 addEventListener('hashchange',fromHash)
 if(location.hash)addEventListener('pageshow',()=>{
  q('.questionIndex').open=false
  q('#promptCard').scrollIntoView({block:'start'})
 },{once:true})
 if(location.hash==='#review')select.value='review'
 load(true)
}
)()
;(()=>{
 const root=document.querySelector('#designLab')
 if(!root)return
 const q=id=>document.getElementById(id),rounds=[...root.querySelectorAll('.round')],last=rounds.length-1
 const checklist=[...root.querySelectorAll('.rubric input')]
 let index=0
 function update(){
  const score=checklist.filter(el=>el.checked).length
  q('caseProgress').value=score
  q('selfScore').textContent=score+' of '+last
  q('gaps').replaceChildren()
  checklist.forEach((el,i)=>{
   if(el.checked)return
   const b=document.createElement('button')
   b.className='textLink'
   b.textContent='Revisit '+(i===last-1?'the final constraint':'round '+(i+1))+' →'
   b.onclick=()=>show(i)
   q('gaps').append(b)
  })
 }
 function show(n,focus=true){
  index=n
  rounds.forEach((r,i)=>r.hidden=i!==index)
  q('backRound').disabled=n===0
  q('nextRound').textContent=n===last?'Return to first round':n===last-1?'See debrief →':'Next round →'
  if(focus){
   const target=rounds[index].querySelector('h2')
   target.tabIndex=-1;target.focus({preventScroll:true})
   rounds[index].scrollIntoView({block:'start'})
  }
 }
 q('backRound').onclick=()=>show(Math.max(0,index-1))
 q('nextRound').onclick=()=>show(index===last?0:index+1)
 checklist.forEach(el=>el.onchange=update)
 update();show(0,false)
})()

// Play once while the figure is visible. Elapsed time excludes offscreen
// pauses, background tabs and a student's own changes to the controls.
window.autoplayLesson=(target,delay,duration,draw)=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 if(reduced.matches||!window.IntersectionObserver){
  draw(1)
  return ()=>{}
 }
 let frame,last,elapsed=0,visible=false,done=false
 function tick(now){
  if(done)return
  if(last!=null)elapsed+=now-last
  last=now
  const t=Math.max(0,Math.min(1,(elapsed-delay)/duration))
  draw(t)
  if(t===1)cancel()
  else frame=requestAnimationFrame(tick)
 }
 function sync(){
  if(done)return
  cancelAnimationFrame(frame)
  last=null
  if(visible&&!document.hidden)frame=requestAnimationFrame(tick)
 }
 function cancel(){
  done=true
  cancelAnimationFrame(frame)
  observer.disconnect()
  document.removeEventListener('visibilitychange',sync)
  reduced.removeEventListener('change',preference)
 }
 function preference(){
  if(reduced.matches){cancel();draw(1)}
 }
 const observer=new IntersectionObserver(entries=>{
  visible=entries.at(-1).intersectionRatio>=.45
  sync()
 },{threshold:.45})
 observer.observe(target)
 document.addEventListener('visibilitychange',sync)
 reduced.addEventListener('change',preference)
 return cancel
}
