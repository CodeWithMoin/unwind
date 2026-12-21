;(()=>{
 const papers=[...document.querySelectorAll('.paper')]
 const rail=document.querySelector('.bookRail'),toggle=rail.querySelector('.railToggle')
 const rows=[...rail.querySelectorAll('[data-row]')]
 const branches=[...rail.querySelectorAll('.branch')],search=rail.querySelector('input')
 const parts=[...document.querySelectorAll('[data-part]')]
 const motion=matchMedia('(prefers-reduced-motion:reduce)')
 const byKey=new Map(rows.map(a=>[a.dataset.row,a]))
 function menu(open){
  toggle.setAttribute('aria-expanded',open)
  rail.classList.toggle('expanded',open)
  if(open)search.focus({preventScroll:true})
 }
 toggle.onclick=()=>menu(!rail.classList.contains('expanded'))
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&rail.classList.contains('expanded')&&!search.value){
   menu(false);toggle.focus()
  }
 })
 document.addEventListener('click',e=>{if(!rail.contains(e.target))menu(false)})
 const openStates=new Set()
 let filtering=false
 search.oninput=()=>{
  const query=search.value.trim().toLowerCase()
  if(query&&!filtering){
   openStates.clear()
   for(const d of branches)if(d.open)openStates.add(d)
  }
  filtering=!!query
  for(const d of branches){
   const group=d.querySelector('summary').textContent.toLowerCase()
   const matches=[...d.querySelectorAll('[data-row]')]
   for(const a of matches)a.hidden=!query.split(/\s+/).every(t=>(group+' '+a.textContent.toLowerCase()+' '+a.dataset.row.replaceAll('-',' ')).includes(t))
   d.hidden=matches.every(a=>a.hidden)
   d.open=filtering?!d.hidden:openStates.has(d)
  }
  rail.querySelector('#noLesson').hidden=branches.some(d=>!d.hidden)
 }
 search.onkeydown=e=>{
  if(e.key==='Enter'){e.preventDefault();rows.find(a=>!a.hidden)?.click()}
 }
 function progress(){
  let state={}
  try{state=JSON.parse(localStorage.getItem('unwind.course.v1')||'{}')||{}}catch{}
  const completed=new Set([...(Array.isArray(state.done)?state.done:[]).map(x=>'learn-'+x),...(Array.isArray(state.study)?state.study:[])])
  for(const [key,a] of byKey){
   const ok=completed.has(key)
   if(ok&&!a.classList.contains('passed')){
    a.firstElementChild.textContent='✓'
    a.firstElementChild.setAttribute('aria-label','Passed')
    a.classList.add('passed')
   }
  }
 }
 progress()
 addEventListener('storage',progress)
 addEventListener('pageshow',progress)
 document.addEventListener('click',e=>{if(e.target.closest('fieldset button'))progress()})
 let current,queued=false,arriving=false,timer,lastWidth=innerWidth
 function mark(el,active){
  if(active)el.setAttribute('aria-current','location')
  else el.removeAttribute('aria-current')
 }
 function select(paper){
  if(current===paper)return
  current=paper
  const chosen=byKey.get(paper.dataset.key)
  for(const a of rows)mark(a,a===chosen)
  const list=rail.querySelector('.branches')
  if(!filtering){
   chosen.closest('details').open=true
   const rect=chosen.getBoundingClientRect(),bounds=list.getBoundingClientRect()
   if(rect.top<bounds.top||rect.bottom>bounds.bottom)list.scrollTop+=rect.top-bounds.top-list.clientHeight/3
  }
  toggle.querySelector('span').textContent=chosen.textContent.slice(chosen.firstElementChild.textContent.length)
  for(const link of parts)link.href='#'+paper.id+(link.dataset.part?'--'+link.dataset.part:'')
  if(parts.length)document.querySelector('.practiceLink').href=window.unwindLink('interview.html#'+paper.id)
  paper.remember?.()
  dispatchEvent(new CustomEvent('unwind-section',{detail:paper.dataset.key}))
 }
 function spy(){
  queued=false
  const line=Math.max(156,innerHeight*.27)
  if(lastWidth!==innerWidth){
   // Text reflow can leave the viewport an entire lesson away. Preserve the
   // active anchor before a resize-induced scroll overwrites browser history.
   lastWidth=innerWidth
   if(current&&current.id===location.hash.slice(1).split('--')[0]){
    const rect=current.getBoundingClientRect()
    if(rect.top>line||rect.bottom<=line){navigate(location.hash);return}
   }
  }
  if(!arriving){
   const visible=scrollY+innerHeight>=document.documentElement.scrollHeight-2?papers.at(-1):papers.filter(el=>el.getBoundingClientRect().top<=line).at(-1)||papers[0]
   if(visible!==current){
    select(visible)
    const stage=visible.querySelector('.reviewCard:not([hidden])')?'review':visible.querySelector('.classroom')?.dataset.stage
    history.replaceState(history.state,'','#'+visible.id+(stage&&stage!=='explore'?'--'+stage:''))
   }
  }
  const active=parts.filter(a=>document.getElementById(a.hash.slice(1))?.getBoundingClientRect().top<=line).at(-1)||parts[0]
  for(const a of parts)mark(a,a===active)
 }
 function settle(){
  clearTimeout(timer)
  timer=setTimeout(()=>{arriving=false;spy()},180)
 }
 addEventListener('resize',()=>{if(!queued){queued=true;requestAnimationFrame(spy)}})
 addEventListener('scroll',()=>{
  if(arriving)settle()
  if(!queued){queued=true;requestAnimationFrame(spy)}
 },{passive:true})
 function navigate(hash,push=false){
  const [id,part]=hash.slice(1).split('--')
  const paper=papers.find(p=>p.id===id)||(!id?papers[0]:null)
  if(!paper)return
  menu(false)
  if(filtering&&push){search.value='';search.oninput()}
  if(push&&hash!==location.hash)history.pushState(null,'',hash)
  // Only animated jumps cross intermediate lessons. An instant link must not
  // keep the old chapter selected throughout a subsequent manual scroll.
  clearTimeout(timer)
  arriving=push&&!motion.matches
  select(paper)
  const step=paper.showProof?.(part)
  if(step){
   arriving=false
   // A search result can open a later step in a different chapter. Place
   // keyboard readers at that step unless they have already moved elsewhere.
   if(push||document.activeElement===document.body){
    step.part.tabIndex=-1
    step.part.focus({preventScroll:true})
   }
   step.board.scrollIntoView({block:'start',behavior:'instant'})
   spy()
   return
  }
  const panel=paper.querySelector('.classroom')
  if(part==='review'&&paper.openReview)paper.openReview()
  else if(panel){
   const card=paper.querySelector('.reviewCard')
   if(card)card.hidden=true
   if(part&&panel.dataset.stage!==part)paper.changeView(part)
  }
  const target=panel&&part?paper.querySelector('.stepTabs'):document.getElementById(hash.slice(1))||paper
  if(push&&!(panel&&part)){
   target.tabIndex=-1
   target.focus({preventScroll:true})
  }
  if(!id)window.scrollTo(0,0)
  else if(!panel||!part||target.getBoundingClientRect().top<76||target.getBoundingClientRect().top>innerHeight*.48||innerWidth<=850)
   target.scrollIntoView({block:'start',behavior:push&&!motion.matches?'smooth':'instant'})
  spy();if(arriving)settle()
 }
 for(const paper of papers)paper.goTo=stage=>navigate('#'+paper.id+'--'+stage,true)
 document.addEventListener('click',e=>{
  const a=e.target.closest('a')
  if(!a||e.defaultPrevented||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||a.pathname!==location.pathname||a.origin!==location.origin||!a.hash)return
  if(!papers.some(p=>p.id===a.hash.slice(1).split('--')[0]))return
  e.preventDefault()
  if(a.closest('#sitedialog'))a.closest('dialog').close()
  // A student's tap on the next tab can come while the heading is still
  // near the bottom of the screen. Back should return to that tab's lesson.
  const from=a.closest('.stepTabs')?.closest('.paper')
  if(from&&from.id!==location.hash.slice(1).split('--')[0]){
   const stage=from.querySelector('.reviewCard:not([hidden])')?'review':from.querySelector('.classroom').dataset.stage
   history.replaceState(history.state,'','#'+from.id+(stage==='explore'?'':'--'+stage))
  }
  navigate(a.hash,true)
 })
 // History traversal restores the old scroll position between popstate and
 // hashchange. Do not let that interim position rewrite the destination.
 addEventListener('popstate',()=>{
  arriving=true
  settle()
 })
 addEventListener('hashchange',()=>navigate(location.hash))
 select(papers.find(p=>p.id===location.hash.slice(1).split('--')[0])||papers[0])
 if(location.hash){
  navigate(location.hash)
  // Browsers apply the initial fragment after deferred scripts, including hidden tabs.
  addEventListener('load',()=>requestAnimationFrame(()=>navigate(location.hash)),{once:true})
 }
 else spy()
})()
