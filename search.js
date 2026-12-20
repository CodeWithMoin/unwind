(()=>{
const dialog=document.getElementById('sitedialog'),q=document.getElementById('findtext'),hits=document.getElementById('hits')
const links=INDEXHERE
let cursor=0,find
function show(){
 find??=(FINDER)(links,TOKENIZER)
 const rows=find(q.value)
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


