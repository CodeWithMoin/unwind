for(const box of document.querySelectorAll('.checkin')){
 const buttons=box.querySelectorAll('button'),answer=Number(box.dataset.answer)
 buttons.forEach((button,i)=>button.onclick=()=>{
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  const p=box.querySelector('p')
  p.querySelector('strong').textContent=i===answer?'That’s right.':'The answer here is “'+buttons[answer].textContent+'”.'
  p.hidden=false
 })
}
