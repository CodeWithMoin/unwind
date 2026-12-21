// Small teaching datasets are local to each example, independent of the larger labs.
;for(const root of document.querySelectorAll('[data-current]')){
 const {q}=window.scopeLesson(root)
 const load=()=>{
 const box=q('#mini')
 if(!box)return
 const id=root.dataset.current
 const fmt=(n,d=2)=>+n.toFixed(d)
 const pc=n=>fmt(100*n,1)+'%'
 // ISLR 1.4 Wage, age 72. Rounded to the nearest thousand for mental math.
 const wages=[88,93,189]
 let numberTarget=false
 const money=x=>'$'+fmt(x,1)+'k'
 function payRows(amounts,cutoff){
  return '<div class="payKey"><span>Worker · pay</span><span>'+(numberTarget?'Miss by':'Above?')+'</span></div><div class="payRows">'+amounts.map((v,i)=>{
   const answer=numberTarget?money(Math.abs(v-cutoff)):v>cutoff?'Yes':'No'
   return `<div class="payWorker"><span>${String.fromCharCode(65+i)} · ${money(v)}</span>
    <i><b style="width:${v/2}%"></b><em style="left:${cutoff/2}%"></em></i>
    <strong class="${numberTarget?'':v>cutoff?'payYes':'payNo'}">${answer}</strong></div>`
  }).join('')+'</div>'
 }
 function target(v){
  const mean=wages.reduce((a,b)=>a+b)/3
  const votes=wages.filter(w=>w>v).length
  const loss=wages.reduce((s,w)=>s+(w-v)**2,0)/3
  const closest=v===Math.round(mean)
  const result=numberTarget?'Regression · Your guess is '+money(v)+'. '+(closest?'Lowest error in $1k steps. ':'')+'The mean is '+money(mean)+'.':
   'Classification · '+votes+' of 3 above '+money(v)+'. Predict '+(votes>=2?'yes.':'no.')
  const note=numberTarget?'The line is your guess for all three. Square the misses, average them, then take the square root. This gives an error of '+money(Math.sqrt(loss))+'.':
   'Only the yes or no votes count. '+(mean>v&&votes<2?'The $189k wage pulls the average to '+money(mean)+', above the line. One yes still loses to two no votes.':'Each bar past the line gives one yes. Two yes votes win.')
  return [payRows(wages,v),result,note]
 }
 function typical(v){
  const values=[wages[0],wages[1],v]
  const average=(values[0]+values[1]+v)/3
  const center=values[1]
  const dot=(amount,kind)=>`<span class="${kind}" style="left:${amount/4}%"></span>`
  const rows=values.map((w,i)=>`<div class="payWorker"><span>${String.fromCharCode(65+i)} · ${money(w)}</span><i><b style="width:${w/4}%"></b>${dot(center,'medianMark')}${dot(average,'meanMark')}</i></div>`).join('')
  return [`<div class="payMeans"><b>Median ${money(center)}</b><b>Mean ${money(average)}</b></div>${rows}`,
   'Split '+money(181+v)+' three ways → '+money(average)+' each.',
   (v===189?'Original rounded wages.':v===378?'Doubling C’s pay raises the mean by $63k.':'Mean '+(v>189?'up ':'down ')+money(Math.abs(v-189)/3)+' from the original.')+' B stays in the middle at $93k.']
 }
 // label, min, max, step, starting value, worked value, units, renderer
 const examples={
 'frame-the-problem':['Pay cutoff',70,200,1,80,100,'',target],
 'center-and-spread':['Worker C’s pay',93,400,1,93,189,'',typical]
 }
 //EXAMPLES
 const [label,min,max,step,start,end,unit,compute,challenge,choiceSet,playback]=examples[id]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 box.innerHTML='<div id="picture"></div><p id="verdict"></p><small id="miniNote"></small><label for="miniRange">'+label+'<output for="miniRange" id="valueMini"></output></label><div class="miniRow"><input id="miniRange" type="range"><button type="button">Reset</button></div>'
 for(const el of box.querySelectorAll('[id]')){
  el.dataset.local=el.id;el.id=id+'--'+el.id
 }
 for(const el of box.querySelectorAll('[for]'))el.setAttribute('for',id+'--miniRange')
 const range=box.querySelector('input'),reset=box.querySelector('button')
 const pay=compute===target||compute===typical
 if(pay)box.insertAdjacentHTML('afterbegin','<div class="paySource">ISL · Wage · three workers aged 72 · rounded pay</div>')
 if(compute===target){
  const choice=document.createElement('div')
  choice.className='payChoice'
  choice.setAttribute('role','group')
  choice.setAttribute('aria-label','What should the model predict?')
  choice.innerHTML='<button type="button" aria-pressed="false">How much?<span>Predict a number</span></button><button type="button" aria-pressed="true">Above the cutoff?<span>Predict yes or no</span></button>'
  q('#picture').before(choice)
  // A pay guess and a yes/no cutoff have different meanings. Keep both.
  const settings=[end,end]
  const preset=document.createElement('button')
  preset.type='button'
  preset.className='twice payPreset'
  preset.textContent='Try a $90k cutoff'
  preset.onclick=()=>{
   stop()
   show(numberTarget?Math.round(wages.reduce((a,b)=>a+b)/wages.length):90)
  }
  box.querySelector('.miniRow').after(preset,q('#verdict'),q('#miniNote'))
  q('#verdict').setAttribute('role','status')
  function choose(numeric,resetAll=false){
   stop()
   if(resetAll)settings.fill(end)
   else settings[Number(numberTarget)]=range.valueAsNumber
   numberTarget=numeric
   preset.textContent=numeric?'Try $123k, close to the mean':'Try a $90k cutoff'
   Array.from(choice.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(!numeric))))
   box.querySelector('label').firstChild.textContent=numeric?'Your guess':'Pay cutoff'
   previous=undefined
   show(settings[Number(numeric)])
  }
  Array.from(choice.children).forEach((b,i)=>b.onclick=()=>choose(i===0))
  reset.addEventListener('click',()=>choose(false,true))
 }
 if(compute===typical){
  const twice=document.createElement('button')
  twice.type='button'
  twice.className='twice'
  twice.textContent='Double C’s original pay → $378k'
  twice.onclick=()=>{stop();show(378)}
  box.append(twice)
 }
 Object.assign(range,{min,max,step})
 let frame,first,previous,timer,play,choice=choiceSet?.[2]??choiceSet?.[1][0]
 function show(v){
  if(v===previous)return
  previous=v;range.value=v
  if(play&&timer==null)play.textContent=v===Number(range.max)?'Replay':'Play'
  const [picture,result,note]=compute(v,choice)
  q('#picture').innerHTML=picture
  if(compute===typical)box.querySelector('.twice').setAttribute('aria-pressed',String(v===378))
  q('#verdict').textContent=result
  q('#miniNote').textContent=note
  const display=pay?money(v):typeof unit==='function'?unit(v):v+unit
  q('#valueMini').textContent=display
  range.setAttribute('aria-valuetext',display+'. '+result)
 }
 function stop(){
  cancelAnimationFrame(frame)
  clearInterval(timer);timer=undefined
  if(play)play.textContent=range.value===range.max?'Replay':'Play'
 }
 function begin(){
  if(!playback){frame=requestAnimationFrame(animate);return}
  if(range.value===range.max)show(start)
  play.textContent='Pause'
  timer=setInterval(()=>{
   show(range.valueAsNumber+step)
   if(range.value===range.max)stop()
  },playback.interval)
 }
 if(playback){
  play=document.createElement('button')
  play.type='button'
  play.className='miniPlay'
  play.onclick=()=>{
   if(timer!=null){stop();return}
   range.dispatchEvent(new Event('input'))
   begin()
  }
  reset.after(play)
 }
 function animate(now){
  if(reduced.matches){show(end);return}
  first??=now
  const t=Math.min(1,Math.max(0,(now-first-650)/1650))
  const offset=step*Math.round((end-start)*t*t*(3-2*t)/step)
  show(fmt(start+offset,4))
  if(t<1)frame=requestAnimationFrame(animate)
 }
 box.hidden=false
 show(reduced.matches?end:start)
 if(!reduced.matches){
  const observer=new IntersectionObserver(entries=>{
   if(entries[0].isIntersecting){observer.disconnect();begin()}
  })
  observer.observe(box)
  box.addEventListener('focusin',e=>{observer.disconnect();if(e.target!==play)stop()})
 }
 box.addEventListener('pointerdown',e=>{if(e.target!==play)stop()})
 range.onkeydown=stop
 range.oninput=()=>{stop();show(range.valueAsNumber)}
 reset.onclick=()=>{stop();if(!choiceSet)show(end)}
 if(challenge){
  // Keep the slider beside the visual when the explanatory text wraps on a phone.
  const controls=box.querySelector('.miniRow')
  controls.after(q('#verdict'),q('#miniNote'))
  const [question,answers,right,preset,explanation]=challenge
  const test=document.createElement('div')
  test.className='miniPredict'
  test.innerHTML=`<div>${question}</div><div role="group" aria-label="${question}">${answers.map(answer=>`<button type="button" aria-pressed="false">${answer}</button>`).join('')}</div><div role="status"></div>`
  box.append(test)
  const buttons=Array.from(test.querySelectorAll('button'))
  const response=test.lastElementChild
  const select=index=>buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
  function clear(){select(-1);response.textContent=''}
  let selectChoice
  if(choiceSet){
   const [title,values,initial=values[0]]=choiceSet
   const options=document.createElement('div')
   options.className='miniChoices'
   options.setAttribute('role','group')
   options.setAttribute('aria-label',title)
   options.innerHTML='<span>'+title+'</span>'+values.map(v=>'<button type="button">'+v+'</button>').join('')
   q('#picture').before(options)
   const items=Array.from(options.querySelectorAll('button'))
   selectChoice=v=>{
    choice=v
    if(playback?.maxFor)range.max=playback.maxFor(v)
    items.forEach((item,i)=>item.setAttribute('aria-pressed',String(values[i]===v)))
   }
   selectChoice(choice)
   items.forEach((item,i)=>item.onclick=()=>{
    stop();clear();selectChoice(values[i]);previous=undefined;show(range.valueAsNumber)
   })
   reset.addEventListener('click',()=>{selectChoice(initial);previous=undefined;show(end)})
  }
  range.addEventListener('input',clear)
  reset.addEventListener('click',clear)
  buttons.forEach((b,i)=>b.onclick=()=>{
   stop()
   if(selectChoice&&challenge[5]!=null){selectChoice(challenge[5]);previous=undefined}
   show(preset);select(i)
   response.textContent=(i===right?'Right. ':'Look again. ')+explanation
  })
 }
 }
 load()
}
