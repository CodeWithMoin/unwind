// Keep the original single-file lessons intact. Patch their assembled site copies.
module.exports=function patchLegacy(s,id){
 if(s.includes('id="legacyStatus"'))return s
 const learning=id==='learning'
 const topic=learning?'Neural networks':'Attention'
 const focusFix=`
 #app .sr-only{position:absolute!important;width:1px;height:1px;padding:0;overflow:hidden;white-space:nowrap;clip-path:inset(50%);margin:-1px;border:0}
 #app [tabindex="0"]:focus-visible,#app button:focus-visible,.navlab summary:focus-visible{outline:3px solid #83defe}
 #app #plot:focus-visible{outline-offset:-6px}
 #app #matrix button:focus-visible{outline:2px solid white;outline-offset:1px;z-index:4}
 #about a{text-decoration:underline;text-underline-offset:3px}
 #app #words button.blocked{opacity:.81}
 #app #words button.blocked b{color:#e1edff}
 #app #words button.blocked span{text-decoration:line-through}
 @media(prefers-contrast:more){#app{--muted:#cdd6e1}#app #words button.blocked{opacity:1}}
 `
 s=s.replace('</style>',focusFix+'</style>')
 .replace('<body>','<body><a class="skipto" href="#experimentMain">Skip to experiment</a><a class="skipto" href="#notes">Skip to lesson notes</a>')
 .replace('<main>','<main id="experimentMain" tabindex="-1">'+(learning?'':'<h1 class="sr-only">How attention works</h1>')+'<div id="legacyStatus" role="status" class="sr-only"></div>')
 .replace('<footer>', '<div role="region" aria-label="Lab controls" style="display:contents"><footer role="group">')
 .replace('</footer>', '</footer></div>')
 .replace('<aside>', '<aside aria-label="Experiment controls">')
 .replace('<nav>', '<nav aria-label="Experiments">')
 .replace('aria-label="Switch experiment"','aria-label="'+topic+' · Switch experiment"')
 .replace('id="notes">','id="notes" role="region" aria-label="Lesson notes" tabindex="-1">')
 .replace('<dialog id="about">','<dialog id="about" aria-label="About '+topic+'">')
 .replace('<dialog id="math">','<dialog id="math" aria-label="Follow one connection">')
 .replace("e.code==='Space'){e.preventDefault()", "e.code==='Space'&&!e.target.closest('button,summary,a,input,select,textarea')){e.preventDefault()")
 .replace('film=on;$(', "if(!on&&document.activeElement.closest('#filmList,#filmBar'))$('guided').focus({preventScroll:true});film=on;$(")
 .replace(" film=on\n", " if(!on&&document.activeElement.closest('#filmList,#filmBar'))$('guided').focus({preventScroll:true})\n film=on\n")
 .replace("$('skip').title=i===5?", "$('skip').setAttribute('aria-label',i===5?'Finish story':'Next chapter');$('skip').title=i===5?")
 .replace(" $('number').textContent='0'+(i+1)+' / 07';", " $('skip').setAttribute('aria-label',i===6?'Finish story':'Next chapter');$('number').textContent='0'+(i+1)+' / 07';")
 .replace("document.addEventListener('click',e=>{if(!picker.contains(e.target))picker.open=false})","document.addEventListener('click',e=>{if(!picker.contains(e.target)||e.target.closest('nav a'))picker.open=false})")
 if(learning){
  s=s.replace('<h1>Unwind</h1>','<h1>Unwind<span class="sr-only" style="display:block"> · Neural networks</span></h1>')
   .replace("saved={nn,epoch,goal,playing}","saved={nn,epoch,goal,playing,probe}")
   .replace("view(saved.goal);transition=goal","view(saved.goal);transition=goal;probe=saved.probe")
   .replace("const el=$('probe');el.hidden=false;el.style.left=limit(X+16+186<width?X+16:X-202,8,width-195)+'px';el.style.top=limit(Y-45,8,height-101)+'px'",`
 const el=$('probe');el.hidden=false
 const w=el.offsetWidth,h=el.offsetHeight
 const shift=width-X>=w+24?16:X>=w+24?-w-16:null
 const top=shift===null?(Y>height/2?Y-h-18:Y+18):Y-h/2
 el.style.left=limit(X+(shift??-w/2),8,width-w-8)+'px'
 el.style.top=limit(top,8,height-h-8)+'px'`)
   .replace("$('winner').textContent='Class '+(a>b?'A':'B')","$('winner').textContent=Math.abs(b-.5)<.0005?'Even odds':'Class '+(a>b?'A':'B')")
   .replace("$('winner').style.color=col","$('winner').style.color=Math.abs(b-.5)<.0005?'var(--ink)':col")
   .replace('<canvas id="backdrop">','<canvas id="backdrop" aria-hidden="true">')
   .replace('<canvas id="plot" aria-label="Model decision boundary and training points. Click to test a new point.">','<canvas id="plot" tabindex="0" role="img" aria-label="Model boundary and training points. In input space, press Enter or move with the arrow keys to test a point. Escape clears it.">')
   .replace('Click the input plot to classify a new point.', 'Click the input plot to classify a new point. You can also focus it and use the arrow keys. Escape clears your point.')
   .replace('id="input" class="selected"', 'id="input" aria-pressed="true" class="selected"')
   .replace('id="latent">','id="latent" aria-pressed="false">')
   .replace(" goal=n;removeProbe();", " goal=n;$('input').setAttribute('aria-pressed',!goal);$('latent').setAttribute('aria-pressed',!!goal);removeProbe();")
   .replace("for(let id of ['dataset','settings','labBar','overlay'])","$('views').inert=film;canvas.tabIndex=film?-1:0;for(let id of ['dataset','settings','labBar','overlay'])")
   .replace("forEach((el,i)=>el.classList.toggle('selected',i===settings.shape))","forEach((el,i)=>{el.classList.toggle('selected',i===settings.shape);el.setAttribute('aria-pressed',i===settings.shape)})")
   .replace("$('clearProbe').onclick=()=>{removeProbe();draw()}",`
 $('clearProbe').onclick=()=>{removeProbe();draw();canvas.focus({preventScroll:true})}
 canvas.addEventListener('keydown',e=>{
  if(film||e.ctrlKey||e.altKey||e.metaKey)return
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(e.key))return
  e.preventDefault();e.stopPropagation()
  const status=$('legacyStatus')
  if(goal||transition){status.textContent='Switch to input space to test a point.';return}
  const step=e.shiftKey?.01:.05
  const {x=0,z=0}=probe||{}
  const a=limit(x+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft')), (.5-cx)/radius,(width-cx-.5)/radius)
  const b=limit(z+step*((e.key==='ArrowUp')-(e.key==='ArrowDown')), (cy-height+.5)/radius,(cy-.5)/radius)
  probe={x:a,z:b};draw()
  status.textContent='Point '+a.toFixed(2)+', '+b.toFixed(2)+'. '+$('winner').textContent+'. '+$('ac').textContent+', '+$('bc').textContent
 })
 `)
   .replace('function removeProbe(){probe=null;', "function removeProbe(){$('legacyStatus').textContent='';probe=null;")
   .replace("if(e.key==='Escape'){if(film)stopStory();else{removeProbe();draw()}}", "if(e.key==='Escape'){if(film)stopStory();else{if(document.activeElement===$('clearProbe'))canvas.focus({preventScroll:true});removeProbe();draw()}}")
   .replace("transition=chapter===4?fade((p-.08)/.58):chapter===5?1-fade(p/.32):0", "transition=chapter===4?fade((p-.08)/.58):chapter===5?1-fade(p/.32):0;if(matchMedia('(prefers-reduced-motion: reduce)').matches)transition=Math.round(transition)")
 }else{
  s=s.replace('<div id="words" aria-label=', '<div id="words" role="group" aria-label=')
   .replace('<div id="matrix" hidden>', '<div id="matrix" role="group" aria-label="Attention matrix. Move among cells with the arrow keys and select with Enter." hidden>')
   .replace('<div id="takeaway">','<div id="takeaway" role="status">')
   .replace("el.setAttribute('aria-label','Query '+tokens[i]+', position '+(i+1)+', '+el.lastChild.textContent)", "el.setAttribute('aria-description','Use position '+(i+1)+' as the query')")
   .replace("b.setAttribute('aria-label',b.title);b.dataset.key=j;", "b.setAttribute('aria-label',b.textContent+' · '+b.title+' · row '+(i+1)+', column '+(j+1));b.dataset.key=j;")
   .replace("b.style.color=barred?'#6c7482':amount>.65?'#08111c':'#e3e8ee'",`
   const alpha=.055+amount**.62*.75
   const rgb=col.split(',').map((v,k)=>(Number(v)*alpha+[14,26,38][k]*(1-alpha))/255)
   const luminance=rgb.reduce((sum,v,k)=>sum+[.2126,.7152,.0722][k]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4),0)
   b.style.color=barred?'#adb7c6':luminance>.179?'#000':'#fff'`)
   .replace(' m.replaceChildren(frag)',`
 const prev=document.activeElement
 const focusIdx=m.contains(prev)?Array.from(m.children).indexOf(prev):-1
 m.replaceChildren(frag)
 const items=Array.from(m.querySelectorAll('button'))
 const setTab=node=>items.forEach(el=>el.tabIndex=el===node?0:-1)
 const active=m.children[focusIdx]||m.querySelector('[data-row="'+state.q+'"][data-key="'+inspectIndex()+'"]')
 setTab(active)
 if(focusIdx>=0)active.focus({preventScroll:true})
 m.onfocusin=e=>setTab(e.target)
 m.onkeydown=e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return
  const idx=items.indexOf(e.target)
  if(idx<0||!e.key.startsWith('Arrow'))return
  const x=idx%(n+1),y=Math.floor(idx/(n+1))
  const col=clamp(x+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),0,n)
  const row=clamp(y+(e.key==='ArrowDown')-(e.key==='ArrowUp'),0,n-1)
  e.stopPropagation();e.preventDefault()
  items[row*(n+1)+col].focus({preventScroll:true})
 }`)
 }
 return s
}
