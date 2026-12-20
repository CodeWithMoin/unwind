(()=>{
const dialog=document.getElementById('sitedialog'),q=document.getElementById('findtext'),hits=document.getElementById('hits')
const links=INDEXHERE
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,' ').trim()
let cursor=0
function show(){
 const t=clean(q.value).replace(/neighbours?/g,'neighbors').replace(/over fitting/g,'overfitting').replace(/under fitting/g,'underfitting'),tokens=t.split(' ').filter(w=>w&&!['a','the','is','do','i','how','and','can','of','why','when','are','my','what','to','in','it','for','an','does','work','help','me','explain','working','am','would','should','model','models','please','with','go','wrong'].includes(w))
 const rows=links.map(([title,sub,path,extra,tag])=>{
 const name=clean(title),body=clean(sub+' '+extra+' '+tag)
 let n=t&&name===t?90:t&&name.includes(t)?42:0,found=0
 for(const word of tokens){
 if(name.includes(word))n+=10,found++
 else if(body.includes(word))n+=3,found++
 }
 if(tokens.length&&found===tokens.length){
  if(tag==='Interactive lab')n+=5
  if(tag==='Experiment'&&clean(extra).startsWith(tokens.join(' ')+' '))n+=18
  if(tag.startsWith('Troubleshoot')&&/fail|bad|why|poor|error|low|problem|wrong|overfit|underfit/.test(t))n+=18
  if(tag==='Worked example'&&/overfit|test|training/.test(t))n+=35
  if(clean(tag).startsWith('troubleshoot')&&t.includes('tree')&&tag.includes('Decision tree'))n+=32
 }
 if(found<tokens.length)n*=.15
 return {title,sub,path,tag,n:found>=Math.ceil(tokens.length*.6)?n:0}
 }).filter(r=>!tokens.length||r.n>0).sort((a,b)=>b.n-a.n).slice(0,t?30:10)
 hits.replaceChildren();cursor=0;hits.scrollTop=0
 for(const r of rows){
  const a=document.createElement('a');a.href=window.unwindLink(r.path);a.innerHTML='<small></small><strong></strong><p></p>'
  a.firstChild.textContent=r.tag;a.children[1].textContent=r.title;a.lastChild.textContent=r.sub
  a.onclick=()=>dialog.close()
  hits.append(a)
 }
 document.getElementById('nfound').textContent=rows.length+(rows.length===1?' result':' results')+(rows.length?'. '+rows[0].title:'')
 if(!rows.length)hits.innerHTML='<div class="empty">No matching lesson yet.<p>Try “too many mistakes”, “scaling” or “decision tree”.</p></div>'
 else hits.firstChild.classList.add('sel')
}
function open(){
 if(dialog.open)return
 const menu=document.querySelector('details.jump[open]')
 if(menu){menu.open=false;menu.querySelector('summary').focus({preventScroll:true})}
 dialog.showModal();q.value='';show();q.focus()
}
document.querySelectorAll('[data-find],.mobileSearch').forEach(b=>b.onclick=open)
q.oninput=show
dialog.querySelector('button').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
q.onkeydown=e=>{
 const rows=hits.querySelectorAll('a');if(!rows.length||e.isComposing)return
 if(e.key==='Enter'){e.preventDefault();rows[cursor].click()}
 if(['ArrowUp','ArrowDown'].includes(e.key)){
 e.preventDefault();rows[cursor].classList.remove('sel');cursor=(cursor+(e.key==='ArrowUp'?-1:1)+rows.length)%rows.length;rows[cursor].classList.add('sel');rows[cursor].scrollIntoView({block:'nearest'})
 document.getElementById('nfound').textContent=(cursor+1)+' of '+rows.length+'. '+rows[cursor].innerText
 }
}
document.addEventListener('keydown',e=>{
 if((e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.key==='k'&&(e.metaKey||e.ctrlKey))&&!document.querySelector('dialog[open]')){e.preventDefault();open()}
})
})()

;(()=>{
 const menu=document.querySelector('details.jump')
 if(!menu)return
 const summary=menu.querySelector('summary')
 const close=()=>{menu.open=false}
 document.addEventListener('click',e=>{if(!menu.contains(e.target)||e.target.closest('a,button'))close()})
 document.addEventListener('focusin',e=>{if(!menu.contains(e.target))close()})
 document.addEventListener('keydown',e=>{
  if(!menu.open)return
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();summary.focus();return}
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return
  const links=Array.from(menu.querySelectorAll('nav a,nav button')).filter(el=>el.offsetWidth)
  if(!links.length)return
  const i=links.indexOf(document.activeElement)
  e.preventDefault();e.stopPropagation()
  links[i<0?0:(i+(e.key==='ArrowUp'?-1:1)+links.length)%links.length].focus()
 },true)
})()


