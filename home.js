(()=>{
 const q=s=>document.querySelector(s),qa=s=>Array.from(document.querySelectorAll(s))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let on=!reduced.matches,filter='all',saved=new Set(),store=true
 try{saved=new Set(JSON.parse(localStorage.getItem('unwind.bookmarks')||'[]'))}catch{store=false}
 function sync(){
  document.getElementById('library').dataset.section=filter
  let count=0
  for(const card of qa('.tile')){
   const isSaved=saved.has(card.dataset.key),b=card.querySelector('button')
   b.setAttribute('aria-pressed',isSaved)
   b.title=isSaved?'Remove saved lab':'Save lab'
   card.hidden=filter==='saved'?!isSaved:filter!=='all'&&filter!==card.dataset.tag
   if(!card.hidden)count++
  }
  qa('#filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.show===filter))
  q('#none').hidden=!!count
 }
 qa('#filters button').forEach(b=>b.onclick=()=>{filter=b.dataset.show;sync();q('#notice').textContent=''})
 qa('.tile button').forEach(b=>b.onclick=()=>{
  const id=b.closest('.tile').dataset.key,active=saved.has(id)
  if(active)saved.delete(id);else saved.add(id)
  try{localStorage.setItem('unwind.bookmarks',JSON.stringify([...saved]))}catch{store=false}
  window.dispatchEvent(new Event('unwind-bookmark'))
  sync()
  if(filter==='saved')q('[data-show="saved"]').focus({preventScroll:true})
  const notice=q('#notice')
  notice.textContent=active?'Removed from saved labs.':store?'Saved on this device.':'Saved for this visit. This browser blocks local storage.'
  for(const animation of notice.getAnimations()){animation.currentTime=0;animation.play()}
 })
 function refresh(){
  try{saved=new Set(JSON.parse(localStorage.getItem('unwind.bookmarks')||'[]'));sync()}catch{}
 }
 addEventListener('storage',e=>{if(e.key==='unwind.bookmarks')refresh()})
 addEventListener('pageshow',e=>{if(e.persisted)refresh()})
 addEventListener('unwind-saved',e=>{saved=new Set(e.detail);sync()})
 sync()
 const plan=STUDY_PLAN
 const study=q('.copy .primary')
 function resume(){
  let state
  try{state=JSON.parse(localStorage.getItem('unwind.course.v1'))}catch{}
  const passed=new Set(Array.isArray(state?.done)?state.done:[])
  const checkpoints=new Set(Array.isArray(state?.applied)?state.applied:[])
  function show(href,label){
   study.href=window.unwindLink(href)
   study.firstChild.textContent=label+' '
  }
  let n=0
  for(const [index,chapter] of plan.entries()){
   for(const id of chapter){
    n++
    if(!passed.has(id))return show('learn-'+id+'.html',n===1?'Start lesson 1':'Continue · Lesson '+n)
   }
   const number=index+1
   if(!checkpoints.has(String(number)))return show('course.html#milestone-'+number,'Checkpoint '+number)
  }
  show('design.html','Try an interview')
 }
 resume()
 addEventListener('pageshow',resume)
 addEventListener('storage',e=>{if(!e.key||e.key==='unwind.course.v1')resume()})
 if(typeof constellation==='undefined'||typeof atlasWords==='undefined')return
 const cloud=constellation(q('#stars'),atlasPoints,atlasWords,{cover:true,select:i=>location.href=window.unwindLink('embeddings.html')+'#words/'+atlasWords[i]})
 cloud.focus([atlasWords.indexOf('moon')],true,false,true)
 function toggle(){
  q('#motion').hidden=reduced.matches
  q('#motion').setAttribute('aria-label',on?'Pause rotation':'Resume rotation')
  q('#motion').innerHTML='<svg viewBox="0 0 20 20" fill="currentColor"><path d="'+(on?'M5 3h3v14H5zM12 3h3v14h-3z':'M5 3v14l12-7z')+'"/></svg>';cloud.spin(on)
 }
 q('#motion').onclick=()=>{on=!on;toggle()};reduced.onchange=()=>{on=!reduced.matches;toggle()};toggle()
})()
