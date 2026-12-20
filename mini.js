// Small teaching datasets are local to each example, independent of the larger labs.
;for(const root of document.querySelectorAll('[data-current]')){
 const {q}=window.scopeLesson(root)
 const load=()=>{
 const box=q('#mini')
 if(!box)return
 const id=root.dataset.current
 const fmt=(n,d=2)=>+n.toFixed(d)
 const pc=n=>fmt(100*n,1)+'%'
 const bars=(names,nums,scale,units='')=>names.map((name,i)=>`<div class="mRow"><span>${name}</span><i><b style="width:${Math.max(0,Math.min(100,100*nums[i]/scale))}%"></b></i><strong>${fmt(nums[i],3)}${units}</strong></div>`).join('')
 const svg=(s,label)=>`<svg viewBox="0 0 420 144" role="img" aria-label="${label}">${s}</svg>`
 const dots=(list,active=()=>true)=>'<div class="tokens">'+list.map((x,i)=>`<span class="${active(i)?'inside':''}" data-kind="${x}">${x}</span>`).join('')+'</div>'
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
  const result=numberTarget?'Regression · The mean is '+money(mean)+'. Try to minimize the error.':
   'Classification · '+votes+' of 3 above '+money(v)+'. The majority says '+(votes>=2?'yes.':'no.')
  const note=numberTarget?'The line is your guess for all three. Square each miss, average them, then take the square root. This gives an error of '+money(Math.sqrt(loss))+'.':
   'The line is the cutoff. Average pay stays at '+money(mean)+'. '+(mean>v&&votes<2?'The average clears it even though most workers do not.':'Move the line past a worker’s pay to change their answer.')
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
 'center-and-spread':['Worker C’s pay',93,400,1,93,189,'',typical],
 vectors:['Distance',1,10,1,2,5,' km',v=>[bars(['Collection','Distance','Two stops'],[4,v*3,4],30,' min'),4+v*3+4+' minutes in total. Each kilometre adds 3 minutes.','The other measurements stay fixed.']],
 distributions:['Deliveries',10,100,10,50,20,'',n=>{
  const p=[.9**n]
  for(let k=1;k<=20;k++)p.push(p[k-1]*(n-k+1)/(9*k))
  const m=Math.max(...p)
  return [svg(p.map((v,i)=>`<rect x="${i*20+2}" y="${118-v*105/m}" width="15" height="${v*105/m}" fill="${i===n/10?'#b63920':'#2659a0'}"/>${i%5===0?'<text text-anchor="middle" x="'+(i*20+9)+'" y="138">'+i+'</text>':''}`).join(''),'Binomial probabilities for zero through twenty failures. Mean '+n/10),n/10+' expected failures. Chance of none is '+(.9**n<.001?'under 0.1%':pc(.9**n))+'.','Failures per batch, 0 to 20. Taller bars mean higher probability. The red bar marks the mean.']
 }],
 likelihood:['On-time orders',1,30,1,1,3,'',v=>[bars(['Observed rate','Posterior mean'],[100,100*(2+v)/(v+4)],100,'%'),v+' successes, no late orders. Posterior prediction is '+(2+v)+' / '+(v+4)+'.','The prior contributes two successes and two failures to this calculation.']],
 gradients:['Weight',0,5,.1,0,1,'',v=>{
  const y=w=>126-4.35*(2*w-5)**2
  return [svg(`<path d="M20 126H400" stroke="#999"/><path d="M20 ${y(0)}Q210 ${126+4.35*25} 400 ${y(5)}" fill="none" stroke="#2659a0" stroke-width="3"/><circle cx="${20+76*v}" cy="${y(v)}" r="7" fill="#b63920"/><text x="206" y="142" text-anchor="middle">2.5</text>`,'Squared loss as weight increases, minimized at 2.5'),'Loss '+fmt((2*v-5)**2)+' · Gradient '+fmt(4*(2*v-5))+'. '+(v===2.5?'Minimum reached.':v<2.5?'Increase the weight.':'Decrease the weight.'),'Move across the bowl. Lower height means a smaller squared miss.']
 }],
 uncertainty:['Trips',100,2000,100,100,400,'',v=>{
  const e=1.96*Math.sqrt(.16/v)
  return [bars(['Margin of error'],[100*e],10,' pp'),'Approximate 95% interval from '+pc(.8-e)+' to '+pc(.8+e)+'.','Measured accuracy stays at 80%. The margin is in percentage points.']
 }],
 'linear-regression':['Slope',0,3,.1,.3,1.5,'',v=>{
  const ys=[2,5,5],pred=[4-v,4,4+v],loss=ys.reduce((s,y,i)=>s+(pred[i]-y)**2,0)
  return [svg(`<path d="M50 ${137-17*pred[0]}L370 ${137-17*pred[2]}" stroke="#23241f" stroke-width="3"/>`+ys.map((y,i)=>`<path d="M${50+i*160} ${137-17*y}V${137-17*pred[i]}" stroke="#b63920" stroke-width="2"/><circle fill="#2659a0" cx="${50+i*160}" cy="${137-17*y}" r="6"/><text x="${50+i*160}" y="139" text-anchor="middle">${20+i}°</text>`).join(''),'Line through mean. Vertical gaps represent misses.'),'Sum of squared misses = '+fmt(loss)+'. '+(v===1.5?'This slope minimizes the sum.':'Can you make the sum smaller?'),'The line pivots around the average day, 21 °C and 4 liters.']
 }],
 'ridge-and-lasso':['Penalty',0,1,.05,0,.2,'',v=>[
  bars(['Ridge · strong','Lasso · strong','Ridge · weak','Lasso · weak'],[.8/(1+v),Math.max(0,.8-v),.1/(1+v),Math.max(0,.1-v)],.8),
  v>=.1?'Lasso dropped the weaker feature. Ridge keeps a small weight.':'Both methods retain both inputs.','Centered orthogonal features with unit variance.']],
 'logistic-regression':['Urgency probability',0,100,1,5,30,'%',v=>[
  bars(['Review cost','Skip cost'],[1-v/100,4*v/100],4),v===20?'Both actions have the same expected cost.':v>20?'Review is cheaper.':'Skipping is cheaper.','Expected cost per ticket at the selected probability.']],
 'nearest-neighbors':['Neighbors',1,5,2,1,5,'',k=>{
  const list=['B','A','A','B','A'],a=list.slice(0,k).filter(q=>q==='A').length
  return [dots(list,i=>i<k),a+' votes for A, '+(k-a)+' for B. Choose '+(a>k-a?'A':'B')+'.','The closest example is on the left. Only outlined neighbors vote.']
 }],
 'decision-trees':['Late parcels isolated',0,6,1,0,4,'',v=>{
  const remain=6-v,acc=v+Math.max(4,remain)
  return [dots(['L','L','L','L','L','L','T','T','T','T'],i=>i<v),v===2?'6 of 10 correct. Either prediction ties in the second group.':v===0?'6 of 10 correct before any split.':acc+' of 10 correct using the majority in each group.','Outlined group · '+v+' late. Others · '+remain+' late and 4 on time. This changes the hypothetical split.']
 }],
 'random-forests':['First tree score',0,1,.01,.25,.99,'',v=>{
  const mean=(v+.6)/3
  return [bars(['Tree 1','Tree 2','Tree 3','Mean'],[v,.3,.3,mean],1),'Mean score '+fmt(mean,3)+' predicts '+(v>=.9?'late':'on time')+'. The majority vote predicts on time.','Scores of 0.5 or more count as late.']
 }],
 'k-means':['Update round',0,1,1,0,1,'',v=>[
  svg([1,3,9,11].map(n=>`<circle cx="${30+30*n}" cy="50" r="7" fill="#2659a0"/><text x="${30+30*n}" y="34" text-anchor="middle">${n} m</text>`).join('')+[1+v,9+v].map(n=>`<path d="M${20+30*n} 90h20m-10 -10v20" stroke="#b63920" stroke-width="4"/><text x="${30+30*n}" y="123" text-anchor="middle">${n} m</text>`).join(''),'Benches above, cluster centers below'),
  'Sum of squared distances = '+(v?4:8)+' m².',v?'Each cross is at the average of its two benches.':'Each cross starts at the first bench in its group.']],
 'pca-svd':['Axis angle',0,90,1,90,45,'°',a=>{
  const x=Math.cos(a*Math.PI/180),y=Math.sin(a*Math.PI/180),d=(x+y)*37
  return [svg(`<path d="M${210-68*x} ${72+68*y}l${136*x} ${-136*y}" stroke="#24251e" stroke-width="2"/>`+[-1,0,1].map(n=>`<path d="M${210+37*n} ${72-37*n}L${210+x*d*n} ${72-y*d*n}" stroke="#b63920"/><circle cx="${210+37*n}" cy="${72-37*n}" r="6" fill="#2659a0"/><circle cx="${210+x*d*n}" cy="${72-y*d*n}" r="3" fill="#b63920"/>`).join(''),'Projection of the three centered points on the selected axis'),pc((x+y)**2/2)+' of variance retained.','Blue dots are centered readings. Red points are projections.']
 }]
 }
 //EXAMPLES
 const [label,min,max,step,start,end,unit,compute,challenge]=examples[id]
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
  function choose(numeric,v){
   stop()
   numberTarget=numeric
   Array.from(choice.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(!numeric))))
   box.querySelector('label').firstChild.textContent=numeric?'Your guess':'Pay cutoff'
   previous=undefined
   show(v)
  }
  Array.from(choice.children).forEach((b,i)=>b.onclick=()=>choose(i===0,range.valueAsNumber))
  reset.addEventListener('click',()=>choose(false,end))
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
 let frame,first,previous
 function show(v){
  if(v===previous)return
  previous=v;range.value=v
  const [picture,result,note]=compute(v)
  q('#picture').innerHTML=picture
  if(pay&&box.querySelector('.twice'))box.querySelector('.twice').setAttribute('aria-pressed',String(v===378))
  q('#verdict').textContent=result
  q('#miniNote').textContent=note
  const display=pay?money(v):typeof unit==='function'?unit(v):v+unit
  q('#valueMini').textContent=display
  range.setAttribute('aria-valuetext',display+'. '+result)
 }
 function stop(){cancelAnimationFrame(frame)}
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
   if(entries[0].isIntersecting){observer.disconnect();frame=requestAnimationFrame(animate)}
  })
  observer.observe(box)
  box.addEventListener('focusin',()=>{observer.disconnect();stop()})
 }
 box.addEventListener('pointerdown',stop)
 range.onkeydown=stop
 range.oninput=()=>{stop();show(range.valueAsNumber)}
 reset.onclick=()=>{stop();show(end)}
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
  range.addEventListener('input',clear)
  reset.addEventListener('click',clear)
  buttons.forEach((b,i)=>b.onclick=()=>{
   stop();show(preset);select(i)
   response.textContent=(i===right?'Right. ':'Look again. ')+explanation
  })
 }
 }
 load()
}
