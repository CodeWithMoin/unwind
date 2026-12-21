;(()=>{
 const rooms=document.querySelectorAll('.paper')
 if(rooms.length)rooms.forEach(mount)
 else mount(document)
 function mount(root){
 const {q,all}=root===document?{q:s=>root.querySelector(s),all:s=>[...root.querySelectorAll(s)]}:window.scopeLesson(root)
 const track=q('[data-path]').dataset.path,ids=(PATHIDS)[track],key='unwind.course.v1',current=q('[data-lesson-id]')?.dataset.lessonId

 const views=['explore','explain','derive','code','check']
 const node=(name,text,cl='')=>{
  const el=document.createElement(name)
  if(text!==undefined)el.textContent=text
  if(cl)el.className=cl
  return el
 }
 let temporary={},local=true
 function saved(){
  if(!local)return temporary
  try{
   const data=JSON.parse(localStorage.getItem(key)||'{}')
   return data&&typeof data==='object'&&!Array.isArray(data)?data:{}
  }catch{local=false;return temporary}
 }
 const completed=s=>new Set((Array.isArray(s.study)?s.study:[]).filter(id=>ids.includes(id)))
 function write(patch){
  const s={...saved(),...patch}
  temporary=s
  try{if(local)localStorage.setItem(key,JSON.stringify(s))}catch{local=false}
  refresh()
 }
 function refresh(){
  const record=saved(),done=completed(record)
  const resume=record.cursors?.[track]||{}
  for(const a of all('[data-unit]')){
   const id=a.dataset.unit
   const passed=done.has(id)
   a.classList.toggle('passed',passed)
   if(passed)a.firstChild.textContent='✓'
   if(current===id)a.setAttribute('aria-current','page')
  }
  if(current){
   q('.savedCheck').textContent=(!local?'Storage unavailable. ':'')+(done.has(current)?'✓ Check passed':'Check to finish this lesson')
   return
  }
  const state=ids.includes(resume.id)&&!done.has(resume.id)?resume.id:ids.find(x=>!done.has(x))
  q('#totalProgress').textContent=done.size+' of '+ids.length+' checks passed'
  q('progress').value=done.size
  const first=q('.resumePath')
  for(const d of all('.pathChapter')){
   const rows=d.querySelectorAll('.stepRow')
   d.querySelector('summary b').textContent=[...rows].filter(a=>a.classList.contains('passed')).length+' / '+rows.length
  }
  if(!local)q('.pathStorage').textContent='Storage unavailable. Checks cannot be saved here.'
  if(state){
   const a=q('[data-unit="'+state+'"]')
   const {chapter,position:lesson}=a.dataset
   const stage=resume.id===state&&views.includes(resume.view)?'#'+resume.view:''
   q('#upLabel').textContent='Chapter '+chapter+'　/　Lesson '+lesson
   q('#upTitle').textContent=a.childNodes[1].textContent
   first.href=window.unwindLink(state+'.html'+stage)
   first.firstChild.data=(done.size||resume.id?'Continue learning':'Start learning')+' '
   q('.suggested')?.classList.remove('suggested')
   a.classList.add('suggested')
  }else{
   q('#upLabel').textContent='All checks passed'
   q('#upTitle').textContent='Explain what you learned'
   first.href=window.unwindLink('interview.html');first.firstChild.data='Practice an interview '
  }
 }
 refresh()
 addEventListener('pageshow',e=>{if(e.persisted)refresh()})
 addEventListener('storage',e=>{if(e.key===key)refresh()})
 if(!current){
  const chapters=all('.pathChapter'),btn=q('#allChapters')
  function openChapter(){
   const target=document.getElementById(location.hash.slice(1))
   const focus=target?.matches('.pathChapter')?target:q('.suggested')?.closest('.pathChapter')
   if(focus)chapters.forEach(el=>el.open=el===focus)
   if(target)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}))
  }
  openChapter()
  addEventListener('hashchange',openChapter)
  chapters.forEach(d=>d.ontoggle=()=>btn.textContent=chapters.every(el=>el.open)?'Collapse all':'Expand all')
  btn.onclick=()=>{const value=!chapters.every(el=>el.open);chapters.forEach(d=>d.open=value)}
  return
 }
 const {controls,displayValues,correct,hints,review}=JSON.parse(q('#stepData').textContent)
 const values=controls.map(c=>c[4])
 const start=q('.classroom').lessonExample
 const lessonView=window.introLesson?.(root,{q,apply})
 const source=q('#codeInput'),initialSource=source.value
 const template=FRAMECONTENT
 let stage=0,part=0,changed=false,stamp=0,frame,autoTimer,frameReady
 const num=n=>Number.isInteger(n)&&Math.abs(n)<1e6?String(n):Math.abs(n)>0&&(Math.abs(n)<.001||Math.abs(n)>=1e5)?n.toExponential(2):String(+n.toFixed(3))
 function graph({series,x,y}){
  const box=q('#visual')
  const points=series.flatMap(s=>s.points)
  if(!points.length||points.length>3000||!points.every(p=>p.length===2&&p.every(Number.isFinite)))throw Error('A plot needs pairs of finite numbers.')
  const narrow=matchMedia('(max-width:560px)').matches
  const w=narrow?340:510,h=narrow?192:214,left=48,right=w-24,top=21,bottom=h-34
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 '+w+' '+h)
  svg.setAttribute('role','img')
  svg.setAttribute('aria-label',String(y)+' by '+x+'. '+series.map(s=>s.name+' has '+s.points.length+' points').join('. '))
  function mark(type,attrs,txt){
   const el=document.createElementNS(svg.namespaceURI,type)
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
   if(txt!==undefined)el.textContent=txt
   svg.append(el)
  }
  function scale(j,a,b){
   const dim=points.map(p=>p[j])
   let min=Math.min(...dim),max=Math.max(...dim)
   if(min===max){min--;max++}
   const size=max-min
   const convert=n=>a+(n-min)*(b-a)/size
   const ticks=Number.isInteger(size)&&dim.every(Number.isInteger)&&size<=7?size:(narrow?3:4)
   for(let k=0;k<=ticks;k++){
    const v=min+k*size/ticks,t=convert(v)
    const label=String(Number(v.toPrecision(3)))
    mark('line',j?{x1:left,x2:right,y1:t,y2:t,stroke:'#e1dfd5'}:{y1:top,y2:bottom,x1:t,x2:t,stroke:'#edeae1'})
    mark('text',{x:j?left-9:t,y:j?t+4:bottom+18,'text-anchor':j?'end':'middle'},label.length>7?v.toExponential(1):label)
   }
   return convert
  }
  const X=scale(0,left,right),Y=scale(1,bottom,top)
  const legend=node('div',undefined,'plotKey')
  const colors=['#235aa0','#bb3a1a','#107363','#695087']
  let labels=[]
  for(const [i,s] of series.entries()){
   const color=colors[i%colors.length],line=s.type!=='dots'
   const key=node('span',String(s.name))
   key.style.setProperty('--series',color)
   if(line)key.className='lineKey'
   legend.append(key)
   const coords=s.points.map(([a,b])=>[X(a),Y(b)])
   if(line&&coords.length>1)mark('polyline',{points:coords.join(' '),stroke:color,pathLength:1,'stroke-width':2.4,fill:'none','stroke-linejoin':'round'})
   if(s.type!=='line'||coords.length===1)for(const [cx,cy] of coords){
    mark('circle',{cx,cy,r:coords.length>32?3:5,fill:color,stroke:'#fffef9','stroke-width':1.4})
   }
   labels.push(s.name+' · '+s.points.map(([a,b])=>'('+num(a)+', '+num(b)+')').join('　'))
  }
  const data=node('details',undefined,'pointsList')
  data.append(node('summary','View coordinates'))
  for(const label of labels)data.append(node('p',label))
  const axes=node('div',undefined,'axisNames')
  axes.append(node('span','↑ '+y),node('span',x+' →'))
  box.append(axes,svg,legend,data)
 }
 function drawTable({columns,rows,row}){
  const table=node('table')
  const head=node('tr')
  columns.forEach(col=>head.append(node('th',col)))
  table.append(head)
  rows.forEach((cells,index)=>{
   const tr=node('tr')
   if(row===index){tr.className='picked';tr.setAttribute('aria-current','true')}
   cells.forEach(cell=>tr.append(node('td',String(cell))))
   table.append(tr)
  })
  q('#visual').append(table)
 }
 function paint(out){
  if(!out||!Array.isArray(out.bars)||!out.bars.length||out.bars.length>10||!out.bars.every(a=>Array.isArray(a)&&typeof a[0]==='string'&&Number.isFinite(a[1]))||typeof out.result!=='string')throw Error('Return bars with labels and finite numbers, and a result sentence.')
  if(lessonView&&stage!==3){
   lessonView.paint(out,values.slice(),views[stage],part)
   return
  }
  const box=q('#visual'),bars=q('.roomBars')
  const prev=Array.from(box.children)
  box.replaceChildren()
  try{
   if(out.plot)graph(out.plot)
   if(out.table)drawTable(out.table)
  }catch(e){box.replaceChildren(...prev);throw e}
  bars.classList.toggle('compact',!!box.children.length)
  const numbers=out.bars.map(a=>a[1])
  const lo=Math.min(0,...numbers),hi=Math.max(0,...numbers)
  const scale=x=>100*(x-lo)/(hi-lo||1)
  const zero=scale(0)
  while(bars.children.length>numbers.length)bars.lastChild.remove()
  out.bars.forEach(([label,value],i)=>{
   let item=bars.children[i]
   if(!item){
    item=node('div',undefined,'quantity')
    const track=node('div',undefined,'track')
    track.setAttribute('aria-hidden','true');track.append(node('i'),node('em'))
    item.append(node('span'),node('b'),track)
    bars.append(item)
   }
   item.firstChild.textContent=label
   item.querySelector('b').textContent=num(value)
   const fill=item.querySelector('i')
   fill.style.left=Math.min(zero,scale(value))+'%'
   fill.style.width=Math.abs(scale(value)-zero)+'%'
   item.querySelector('em').style.left=zero+'%'
  })
  q('#readingResult').textContent=out.result
 }

 function status(text,error=false){
  q('#codeStatus').textContent=text
  q('#codeStatus').classList.toggle('problem',error)
 }
 const controlGroup=node('div',undefined,'knobs')
 const controlsUI=controls.map(([label,min,max,step,initial,unit='',choices],i)=>{
  const group=node('div',undefined,'knob')
  const id=root.id+'--choice'+i
  const labelRow=node('div',undefined,'pathFlex')
  const labelText=node(choices&&choices.length<=5?'span':'label',label),feedback=node('output')
  labelRow.append(labelText,feedback);group.append(labelRow)
  const input=node('input')
  function change(value){
   q('.classroom').classList.remove('enterPlot')
   stamp++
   lessonView?.touched()
   values[i]=+value.toPrecision(10)
   update()
   render()
  }
  const index=()=>Math.round((values[i]-min)/step)
  const buttons=[]
  if(choices&&choices.length<=5){
   const grid=node('div',undefined,'modeChoices')
   grid.setAttribute('role','group');grid.setAttribute('aria-label',label)
   feedback.hidden=true
   choices.forEach((name,k)=>{
    const b=node('button',name)
    b.onclick=()=>change(min+k*step)
    grid.append(b);buttons.push(b)
   })
   group.append(grid)
  }else{
   Object.assign(input,{type:'range',id,min,max,step})
   labelText.htmlFor=id;feedback.setAttribute('for',id)
   input.oninput=()=>change(input.valueAsNumber)
   group.append(input)
  }
  function update(){
   feedback.textContent=displayValues?.[i]?.[index()]??(choices?choices[index()]:num(values[i])+unit)
   input.value=values[i]
   input.setAttribute('aria-valuetext',feedback.textContent)
   buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===index()))
  }
  update()
  controlGroup.append(group)
  return update
 })
 function render(){
  q('#fnCall').textContent='run('+values.join(', ')+')'
  if(changed&&stage===3){
   status('Inputs changed. Run code to update the chart.')
   return
  }
  q('#roomCaption').textContent='Worked example'
  paint(start(...values))
 }
 function apply(inputs){
  stamp++
  inputs.forEach((value,i)=>{values[i]=value;controlsUI[i]()})
  render()
 }
 q('#roomReset').onclick=()=>{
  lessonView?.touched()
  if(review&&!q('#review').hidden){apply(review);return}
  stamp++
  controls.forEach((c,i)=>{values[i]=c[4];controlsUI[i]()})
  if(changed&&stage===3)run()
  else render()
 }
 function isolated(sourceText){
  if(!frame){
   frame=document.createElement('iframe')
   frame.hidden=true;frame.title='Calculation sandbox'
   frame.setAttribute('sandbox','allow-scripts')
   frameReady=new Promise(resolve=>frame.onload=resolve)
   frame.srcdoc=template;document.body.append(frame)
  }
  const params=values.slice()
  return new Promise((resolve,reject)=>{
   const channel=new MessageChannel()
   const timer=setTimeout(()=>{channel.port1.close();reject(Error('The isolated editor is unavailable. Try a different browser.'))},3500)
   channel.port1.onmessage=e=>{
    channel.port1.close();clearTimeout(timer)
    try{
     if(e.data.error)throw Error(e.data.error)
     resolve(JSON.parse(e.data.value))
    }catch(err){reject(err)}
   }
   frameReady.then(()=>frame.contentWindow.postMessage({source:sourceText,values:params},'*',[channel.port2]))
  })
 }
 async function run(){
  const revision=++stamp
  status('Calculating…')
  try{
   const data=await isolated(source.value)
   if(revision!==stamp||stage!==3)return
   paint(data)
   q('#roomCaption').textContent=changed?'Your code':'Worked example'
   status('Chart updated for '+q('#fnCall').textContent+'.')
  }catch(err){
   if(revision===stamp)status('Chart unchanged. '+String(err.message).slice(0,260),true)
  }
 }
 q('#runCode').onclick=run
 source.oninput=()=>{
  stamp++
  changed=source.value!==initialSource
  status('Run code to apply your changes.')
 }
 source.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run()}}
 q('#restoreCode').onclick=()=>{
  stamp++;changed=false;source.value=initialSource;render();status('Original code restored.')
 }
 const explanation=q('#reason p').textContent
 const choices=all('.answerChoice')
 choices.forEach((b,i)=>b.onclick=()=>{
  choices.forEach(el=>el.setAttribute('aria-pressed',el===b))
  const right=i===correct,fb=q('#answerFeedback')
  fb.textContent=right?'Correct. '+explanation:hints?.[i]||'Try again. Revisit the example or reveal the reasoning.'
  fb.dataset.right=right
  q('#reason').open=false;q('#reason').hidden=right
  if(right)write({study:[...new Set([...(Array.isArray(saved().study)?saved().study:[]),current])]})
 })
 const next=q('#stepNext'),back=q('#stepBack')
 const action=lessonView?['Why it works','See the math','Try the code','Check yourself']:['Explain it','See the math','Try the code','Check yourself']
 function mathStep(n,focus=false){
  part=n
  const parts=all('.mathPart')
  parts.forEach((p,k)=>p.hidden=n!==3&&k!==n)
  q('#fullMath').textContent=n===3?'One step at a time':'See all steps'
  next.firstChild.data=(n<2?'Next step':action[2])+' '
  if(focus&&lessonView)render()
  if(focus){
   const el=parts[n===3?0:n]
   el.tabIndex=-1;el.focus({preventScroll:true})
   if(el.getBoundingClientRect().top<72||el.getBoundingClientRect().bottom>innerHeight)el.scrollIntoView({block:'start'})
  }
 }
 q('#fullMath').onclick=()=>mathStep(part===3?0:3,true)
 function show(view,active=false){
  stamp++
  if(review)q('#review').hidden=true
  stage=Math.max(0,views.indexOf(view))
  const tab=views[stage]
  const panel=q('#'+tab)
  all('.stepPanel').forEach(el=>el.hidden=el!==panel)
  all('[data-view]').forEach((el,k)=>{
   if(k===stage)el.setAttribute('aria-current','step')
   else el.removeAttribute('aria-current')
  })
  q('.classroom').dataset.stage=tab
  lessonView?.stage(tab)
  clearTimeout(autoTimer)
  q('.classroom').classList.add('enterPlot')
  autoTimer=setTimeout(()=>q('.classroom').classList.remove('enterPlot'),900)
  const first=stage===0,last=stage===4
  back.hidden=first;next.hidden=last;q('.onward').hidden=!last
  if(!last){
   next.href='#'+root.id+'--'+views[stage+1]
   next.firstChild.data=action[stage]+' '
  }
  if(stage===2)mathStep(0)
  if(stage===3)status(changed?'Run code to apply your edits.':'The original calculation is shown. Try changing a value.')
  q(first?'#roomControls':'#secondControls').append(controlGroup)
  if(stage===3&&changed){
   q('#roomCaption').textContent='Original example'
   paint(start(...values))
  }else render()
  if(active){
   const heading=panel.querySelector('h2')
   heading.tabIndex=-1;heading.focus({preventScroll:true})
  }
  if(active)root.remember()
 }
 root.remember=()=>write({cursors:{...saved().cursors,[track]:{id:current,view:views[stage]}}})
 if(review){
  const restore=()=>{
   lessonView?.touched()
   apply(review)
  }
  root.openReview=()=>{
   if(stage!==0)show('explore')
   q('#review').hidden=false
   restore()
  }
 }
 root.changeView=view=>{if(views.includes(view))show(view,true)}
 back.onclick=()=>{
  if(stage===2&&part>0){mathStep(part-1,true);return}
  root.goTo(views[stage-1])
 }
 next.onclick=e=>{
  if(stage===2&&part<2){e.preventDefault();mathStep(part+1,true)}
 }
 show('explore')
 }
})()
