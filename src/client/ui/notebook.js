;(()=>{
 let page=document.currentScript.dataset.page
 const storeKey='unwind.notes.v1',progressKey='unwind.course.v1'
 const pages=BOOKPAGES
 const labs=BOOKLABS
 const bookmarkKey='unwind.bookmarks'
 const validQuestion=id=>typeof id==='string'&&Object.hasOwn(pages,'learn-'+id)
 const context=()=>page==='interview'&&validQuestion(location.hash.slice(1))?location.hash.slice(1):''
 const chapterKey=s=>typeof s==='string'&&/^(isl-([1-9]|10)|bishop-([1-9]|1[0-4])|scratch-[1-7])$/.test(s)
 const chapterLabel=id=>({'isl':'ISL','bishop':'Bishop','scratch':'From Scratch'}[id.split('-')[0]]+' · Chapter '+id.split('-')[1])
 const describe=n=>n.chapter?chapterLabel(n.chapter):n.question?'Interview · '+pages['learn-'+n.question]:pages[n.page]
 const q=s=>document.querySelector(s)
 const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
 const blank=(p=page)=>({id:uid(),page:p,text:'',saved:false,review:false,time:Date.now()})
 let temporary=[],local=true,selected,source,filter=0
 const valid=n=>n&&typeof n.id==='string'&&/^[a-z0-9-]{1,80}$/.test(n.id)&&typeof n.page==='string'&&Object.hasOwn(pages,n.page)&&(!n.chapter||n.page==='reading'&&chapterKey(n.chapter))&&(!n.question||n.page==='interview'&&validQuestion(n.question))&&typeof n.text==='string'&&n.text.length<=50000&&typeof n.review==='boolean'&&typeof n.saved==='boolean'&&Number.isFinite(n.time)&&Math.abs(n.time)<8.64e15
 function entries(){
  if(!local)return temporary
  try{
   const data=JSON.parse(localStorage.getItem(storeKey)||'[]')
   if(!Array.isArray(data)||!data.every(valid))throw Error()
   return data
  }catch{local=false;return temporary}
 }
 function persist(items){
  temporary=items
  if(local)try{localStorage.setItem(storeKey,JSON.stringify(items))}catch{local=false}
  if(local){
   const saved=labs.filter(id=>items.some(n=>n.page===id&&n.saved))
   try{localStorage.setItem(bookmarkKey,JSON.stringify(saved))}catch{}
   window.dispatchEvent(new CustomEvent('unwind-saved',{detail:saved}))
  }
  render()
  return local
 }
 const dialog=document.createElement('dialog')
 dialog.id='noteBox';dialog.setAttribute('aria-labelledby','noteTitle')
 dialog.innerHTML=`<div class="noteHead"><a href="${window.unwindLink('notebook.html')}" class="textLink">Notebook ↗</a><button aria-label="Done, close notes" id="closeNote">Done</button></div>
 <h2 id="noteTitle"></h2>
 <textarea id="noteText" rows="8" maxlength="50000" placeholder="What clicked? What would you explain differently next time?" aria-label="Study note"></textarea>
 <div class="noteFlags"><label><input type="checkbox" id="saveTopic"> Save topic</label><label><input type="checkbox" id="flagTopic"> Review later</label></div>
 <div class="noteMsg" role="status"></div><div class="noteFooter"><button id="discardNote">Delete</button><button id="anotherNote">New note</button></div>
 <div class="confirmNote" hidden>Delete this entry? <button id="keepNote">Keep</button><button id="confirmDelete">Delete entry</button></div>`
 document.body.append(dialog)
 const msg=q('#noteBox .noteMsg'),input=q('#noteText'),saved=q('#saveTopic'),flag=q('#flagTopic')
 const list=q('#noteList'),links=[...document.querySelectorAll('[data-notes]')]
 function render(){
  const items=entries().sort((a,b)=>b.time-a.time)
  for(const b of links){
   if(list)continue
   const count=items.filter(n=>n.page===page&&(!context()||n.question===context())).length
   b.textContent=count?'Notes ('+count+')':'Take notes'
  }
  if(!list)return
  const term=q('#bookFind').value.trim().toLowerCase()
  const hits=items.filter(n=>(!filter||filter===1&&n.saved||filter===2&&n.review)&&(describe(n)+' '+n.text).toLowerCase().includes(term))
  list.replaceChildren()
  for(const n of hits){
   const item=document.createElement('article')
   const info=document.createElement('small')
   info.textContent=[new Date(n.time).toLocaleDateString(),n.saved?'Saved':'',n.review?'Review later':''].filter(Boolean).join(' · ')
   const h=document.createElement('h2')
   if(n.page==='notebook')h.textContent='Personal note'
   else{
    const link=document.createElement('a')
    link.href=window.unwindLink(n.page+'.html'+(n.question||n.chapter?'#'+(n.question||n.chapter):''));link.textContent=describe(n)+' ↗';h.append(link)
   }
   const p=document.createElement('p')
   p.textContent=n.text
   const b=document.createElement('button');b.className='textLink';b.textContent='Edit'
   b.setAttribute('aria-label','Edit entry for '+describe(n))
   b.onclick=()=>edit(n,b)
   item.append(info,h,p,b);list.append(item)
  }
  if(!hits.length)list.textContent=items.length?'No matches. Try another word or filter.':'Take notes as you study or start a personal note above. Saved topics and review flags will appear here too.'
  if(!local)q('#bookMessage').textContent='Storage is unavailable. Export this page’s entries before leaving.'
 }
 function edit(n,trigger){
  source=trigger;selected={...n}
  q('#noteTitle').textContent=describe(selected)
  input.value=selected.text;saved.checked=selected.saved;flag.checked=selected.review
  msg.textContent=local?'Autosaves on this device.':'Storage unavailable. Copy your notes before leaving.'
  q('.confirmNote').hidden=true
  q('#discardNote').disabled=!entries().some(x=>x.id===selected.id)
  if(!dialog.open)dialog.show()
  input.focus({preventScroll:true})
 }
 function storeNote(){
  const all=entries()
  const original=all.find(n=>n.id===selected.id)
  if(original&&original.time!==selected.time)selected.id=uid()
  selected={...selected,text:input.value,review:flag.checked,saved:saved.checked,time:Date.now()}
  const other=all.filter(n=>n.id!==selected.id)
  const keep=!!(selected.text.trim()||selected.review||selected.saved)
  if(keep)other.push(selected)
  const ok=persist(other)
  msg.textContent=ok?(keep?'Saved on this device.':'Empty note. Add text or save the topic to keep it.'):'Could not save. Copy this note before leaving.'
  q('#discardNote').disabled=!keep
 }
 function close(){
  dialog.close()
  if(source?.closest('details:not([open])'))source.closest('details').querySelector('summary').focus({preventScroll:true})
  else if(source?.isConnected)source.focus({preventScroll:true})
  else q('#bookFind')?.focus({preventScroll:true})
 }
 for(const el of [input,saved,flag])el.addEventListener('input',storeNote)
 q('#closeNote').onclick=close
 q('#anotherNote').onclick=()=>edit({...blank(list?page:selected.page),chapter:list?'':selected.chapter,question:list?'':selected.question},source)
 q('#discardNote').onclick=()=>{q('.confirmNote').hidden=false;q('#keepNote').focus()}
 q('#keepNote').onclick=()=>{q('.confirmNote').hidden=true;input.focus()}
 q('#confirmDelete').onclick=()=>{persist(entries().filter(n=>n.id!==selected.id));close()}
 const open=trigger=>{
  if(dialog.open){close();return}
  const ref=location.hash.slice(1)
  const chapter=page==='reading'&&chapterKey(ref)?ref:''
  const found=!list&&entries().filter(n=>n.page===page&&(n.chapter||'')===chapter&&(!context()||n.question===context())).sort((a,b)=>b.time-a.time)[0]
  edit(found||{...blank(),question:context(),chapter},trigger)
 }
 links.forEach(b=>b.onclick=()=>open(b))
 for(const b of document.querySelectorAll('[data-chapter-note]'))b.onclick=()=>{
  const chapter=b.dataset.chapterNote
  const found=entries().filter(n=>n.chapter===chapter).sort((a,b)=>b.time-a.time)[0]
  edit(found||{...blank(),chapter},b)
 }
 window.addEventListener('unwind-question',render)
 document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-keep-answer]')
  if(!btn||!context())return
  const text=q('#currentQ textarea').value.trim()
  const item=entries().find(n=>n.question===context()&&n.text===text)
  edit(item||{...blank(),text,question:context()},btn)
  if(text&&!item)storeNote()
 })
 // Bring existing lab bookmarks into the shared notebook, including older visits.
 function syncLabs(){
  let saved
  try{saved=JSON.parse(localStorage.getItem(bookmarkKey)||'[]')}catch{return}
  if(!Array.isArray(saved))return
  const items=entries()
  let changed=false
  for(const id of labs){
   const matching=items.filter(n=>n.page===id&&n.saved)
   if(saved.includes(id)&&!matching.length){items.push({...blank(id),saved:true});changed=true}
   if(!saved.includes(id)&&matching.length){
    matching.forEach(n=>n.saved=false)
    changed=true
   }
  }
  if(changed)persist(items.filter(n=>n.saved||n.review||n.text.trim()))
 }
 syncLabs()
 window.addEventListener('unwind-bookmark',syncLabs)
 document.addEventListener('keydown',e=>{
  if(dialog.open&&dialog.contains(e.target)&&e.key!=='Escape'){e.stopPropagation();return}
  if(e.key==='Escape'&&dialog.open){e.stopImmediatePropagation();e.preventDefault();close()}
 },true)
 addEventListener('storage',e=>{if(e.key===storeKey)render()})
 addEventListener('unwind-section',e=>{page=e.detail;render()})
 addEventListener('pageshow',render)
 render()
 if(!list)return
 const message=q('#bookMessage')
 const filters=[...document.querySelectorAll('#noteFilters button')]
 filters.forEach((b,i)=>b.onclick=()=>{
  filter=i;filters.forEach((x,j)=>x.setAttribute('aria-pressed',i===j));render()
 })
 q('#bookFind').oninput=render
 function download(name,text,type){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),15000)
 }
 function progress(){
  try{return JSON.parse(localStorage.getItem(progressKey)||'{}')||{}}catch{return {}}
 }
 q('#backup').onclick=()=>download('unwind-backup.json',JSON.stringify({format:'unwind-1',entries:entries(),progress:progress()},null,2),'application/json')
 q('#markdown').onclick=()=>download('unwind-notes.md','# Unwind study notes\n\n'+entries().map(n=>'## '+describe(n)+'\n\n'+[n.saved?'Saved':'',n.review?'Review later':''].filter(Boolean).join(' · ')+'\n\n'+n.text).join('\n\n'),'text/markdown')
 q('#restoreBackup').onclick=()=>q('#readBackup').click()
 q('#readBackup').onchange=async e=>{
  const f=e.target.files[0];e.target.value=''
  if(!f)return
  try{
   if(f.size>12e6)throw Error('size')
   const data=JSON.parse(await f.text())
   if(data.format!=='unwind-1'||!Array.isArray(data.entries)||!data.entries.every(valid))throw Error()
   const all=entries(),seen=new Map(all.map(n=>[n.id,n])),count=all.length
   for(const n of data.entries){
    const old=seen.get(n.id)
    const same=x=>['page','text','saved','review','question','chapter'].every(k=>x[k]===n[k])
    if(old&&(same(old)||all.some(same)))continue
    if(labs.includes(n.page)&&n.saved&&!n.review&&!n.text&&all.some(same))continue
    if(old)n.id=uid()
    all.push(n);seen.set(n.id,n)
   }
   const p=progress(),src=data.progress||{},lesson=id=>typeof id==='string'&&Object.hasOwn(pages,'learn-'+id)
   const merge=(a,b,test)=>[...new Set([a,b].flatMap(v=>Array.isArray(v)?v.filter(test):[]))]
   const ratings={}
   for(const from of [src.ratings,p.ratings])for(const [id,v] of Object.entries(from||{}))if(lesson(id)&&['ready','again'].includes(v))ratings[id]=v
   const inPath=id=>typeof id==='string'&&/^(isl|prml|scratch)-/.test(id)&&Object.hasOwn(pages,id)
   const cursors={}
   for(const from of [src.cursors,p.cursors])for(const [track,v] of Object.entries(from||{})){
    if(['isl','prml','scratch'].includes(track)&&inPath(v?.id)&&v.id.startsWith(track+'-')&&['explore','explain','derive','code','check'].includes(v.view))cursors[track]={id:v.id,view:v.view}
   }
   const record={study:merge(p.study,src.study,inPath),cursors,reading:merge(p.reading,src.reading,chapterKey),done:merge(p.done,src.done,lesson),applied:merge(p.applied,src.applied,k=>typeof k==='string'&&/^[1-9]$/.test(k)),ratings,last:lesson(p.last)?p.last:lesson(src.last)?src.last:null}
   if(!persist(all))return
   try{localStorage.setItem(progressKey,JSON.stringify(record))}catch{message.textContent='Notes imported. Progress could not be saved.';return}
   q('#bookFind').value='';filters[0].click()
   message.textContent='Added '+(all.length-count)+' entries and merged your study progress.'
  }catch{message.textContent='Could not read this file. Choose an Unwind JSON backup under 12 MB.'}
 }
})()
