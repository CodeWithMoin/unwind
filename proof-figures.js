// Proof controls are isolated per step. Keep the last input when reading all steps.
;(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const number=(n,d=0)=>(Object.is(n,-0)?0:n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
 function sales([n,x,y,xx,xy,yy,dots],stage){
  // Centered sums are in thousands of dollars and thousands of units sold.
  const slope=1000*xy/xx,best=(yy-xy**2/xx)*1e6/n
  const flat=Math.sqrt(yy*1e6/n)
  // Snap the minimum to its displayed tick while fitting with full precision.
  const bAt=v=>!stage||v===+slope.toFixed(2)?slope:v
  const loss=v=>Math.sqrt(best+(stage?xx/n*(bAt(v)-slope)**2:v*v))
  const render=v=>{
   const shift=stage?0:v,b=bAt(v)
   const intercept=1000*y+shift-b*x
   const hint=stage===0?(v===0?'Signed misses cancel. Individual misses remain.':
    'The line sits '+number(Math.abs(v))+' units too '+(v>0?'high. Lower it.':'low. Raise it.')):
    stage===1?(b===slope?'Weighted miss is zero. This tilt gives the lowest RMSE.':
     b<slope?'Tilt up to reduce the error.':'Tilt down to reduce the error.'):
     'At the shared budget each line predicts '+number(1000*y,1)+' sales.'
   const values=[[stage===2?'Actual RMSE':'RMSE · units',number(loss(v))],stage===2?['Equal RMSE',number(flat)]:stage===1?
    ['Intercept',number(intercept)]:['Mean miss',number(-shift)]]
   if(stage===1)values.push(['Weighted miss',number((slope-b)*xx/(n*x),2)])
   return {values,hint,display:stage?(b!==v?'≈ ':'')+number(v,2):number(v)}
  }
  function companion(el){
   const X=u=>25+310*u/300,Y=u=>91-80*u/30000
   el.innerHTML=`<div class="proofKey">${stage===2?'Sales · same budget':'Sales vs TV budget'}</div>
   <svg viewBox="0 0 360 118" aria-hidden="true">
    <path d="M25 7V91H335" fill="none" stroke="#cfcbbd"/>
    <g fill="#2659a0" fill-opacity=".55">${dots.map(([u,t])=>`<circle cx="${X(stage===2?x:u)}" cy="${Y(1000*t)}" r="2.25"/>`).join('')}</g>
    <line x1="25" x2="335" stroke="#23241f" stroke-width="2.5"/>
    <circle cx="${X(x)}" cy="${Y(y*1000)}" fill="#b63920" stroke="white" stroke-width="1.5" r="5"/>
    <text x="25" y="109">$0</text><text x="335" y="109" text-anchor="end">$300k</text>
   </svg>`
   const line=el.querySelector('line')
   return v=>{
    const b=bAt(v),a=y*1000-b*x+(stage?0:v)
    line.setAttribute('y1',Y(a))
    line.setAttribute('y2',Y(a+300*b))
   }
  }
  const source=stage===2?'Solid curve · real budgets. Dashed · equal budgets. Both show RMSE.':'Red dot · average of 200 markets. Background dots rounded.'
  return {source,render,companion,lines:stage===2?[loss,()=>flat]:[loss],axis:stage?[0,47.54,95]:[-5000,0,5000],
   label:stage===2?'Actual':'RMSE',legend:stage===2?'Equal':'',bounds:[3000,6200]}
 }
 function defaultRisk([a,b],stage){
  const fitted=a+b*1.8
  const snap=v=>!stage&&v===+fitted.toFixed(2)?fitted:stage===1&&v===+b.toFixed(2)?b:v
  const score=v=>stage===1?a+1.8*snap(v):snap(v)
  const prob=v=>1/(1+Math.exp(-score(v)))
  const loss=v=>Math.log1p(Math.exp(-score(v)))
  const repay=v=>Math.log1p(Math.exp(score(v)))
  const gradient=v=>1.8*(prob(v)-1)
  const axis=[[-4,0,4],[4,6,8],[0,5,10]][stage]
  const source=[
   'ISL Default · The sigmoid turns a score into a probability. Values shown rounded.',
   'Red segment · Slope of log loss. The intercept stays near −10.65.',
   'Default chances · $800 maps to −1 and $1,800 to +1. Intercept fixed at zero.'
  ][stage]
  const showP=p=>number(100*p,p>.999?3:1)+'%'
  const render=v=>{
   const p=prob(v)
   const values=[
    [['Default chance',showP(p)],['If default',number(loss(v),3)],['If repaid',number(repay(v),3)]],
    [['Default chance',showP(p)],['Log loss',number(loss(v),3)],['Gradient',number(gradient(v),3)]],
    [['Correct at 50%',v===0?'1 of 2':'2 of 2'],['Mean log loss',number(loss(v),5)]]
   ][stage]
   const hint=[
    'Default · sigmoid('+number(score(v),3)+') ≈ '+number(p,4)+'\nLoss if it defaults ≈ −ln('+number(p,4)+') ≈ '+number(loss(v),3)+'\nLoss if repaid ≈ −ln('+number(1-p,4)+') ≈ '+number(repay(v),3),
    'Gradient ≈ ('+p.toFixed(3)+' − 1) × 1.8. Other cards can push in the opposite direction.',
    v===0?'Both get 50%. We flag both at a tie.':'Each gives '+showP(p)+' to the right outcome. Only 100% certainty would give zero loss.'
   ][stage]
   return {values,hint,display:(snap(v)!==v?'≈ ':'')+number(v,stage===2?1:2)}
  }
  const companion=el=>curve(el,{axis,bounds:[0,1],lines:stage===2?[prob,v=>1-prob(v)]:[prob],
   label:stage===2?'P at $1,800':'Default chance',legend:stage===2?'P at $800':''})
  return {render,companion,source,axis,tangent:stage===1?v=>[snap(v),gradient(v)]:null,label:stage?'Log loss':'Loss · default',legend:stage?'':'Loss · repaid',
   lines:stage?[loss]:[loss,repay],bounds:[0,[4.1,3.6,.73][stage]]}
 }
 //THEORY_BOARDS
 const factories={'linear-regression':sales,'logistic-regression':defaultRisk,...foundationFigures,...modelFigures,
  ...ensembleFigures,...evaluationFigures,...structureFigures,...mathFigures,...inferenceFigures,...appliedFigures}
 function curve(el,{axis,bounds,label,legend,lines,tangent}){
  const [lo,mid,hi]=axis,[floor,ceil]=bounds
  const X=v=>32+296*(v-lo)/(hi-lo)
  const Y=v=>91-80*(v-floor)/(ceil-floor)
  const path=f=>Array.from({length:121},(_,i)=>{
   const x=lo+i*(hi-lo)/120
   return (i?'L':'M')+X(x).toFixed(2)+' '+Y(f(x)).toFixed(2)
  }).join(' ')
  el.innerHTML=`<div class="proofKey"><span>${label}</span>${legend?'<span>'+legend+'</span>':''}</div>
    <svg viewBox="0 0 360 118" aria-hidden="true" focusable="false">
     <path d="M32 8V91H328 M180 8V91" fill="none" stroke="#cfcbbd"/>
     ${axis.map(v=>`<text x="${X(v)}" y="109" text-anchor="middle" fill="currentColor">${v}</text>`).join('')}
     ${lines.map((f,i)=>`<path d="${path(f)}" stroke="${i?'var(--heat)':'var(--ice)'}" fill="none" stroke-width="2.4" ${i?'stroke-dasharray="5 4"':''}/>`).join('')}
     ${tangent?'<line class="slopeMark" stroke="var(--heat)" stroke-width="2.5" stroke-linecap="round"/>':''}
     <line class="proofGuide" y2="91" stroke="#79796d" stroke-dasharray="3 3"/>
     ${lines.map((f,i)=>`<circle fill="${i?'var(--heat)':'var(--ice)'}" stroke="white" stroke-width="1.5" r="${i?3.8:5.5}"/>`).join('')}
    </svg>`
  const guide=el.querySelector('.proofGuide'),tick=el.querySelector('.slopeMark'),marks=[...el.querySelectorAll('circle')]
  return v=>{
   const [pos,m]=tangent?tangent(v):[v,0]
   const x=X(pos)
   if(tick){
    const y=lines[0](v)
    const start=Math.max(lo-pos,-.6,(ceil-y)/m),stop=Math.min(hi-pos,.6,(floor-y)/m)
    tick.setAttribute('x1',X(pos+start));tick.setAttribute('y1',Y(y+m*start))
    tick.setAttribute('x2',X(pos+stop));tick.setAttribute('y2',Y(y+m*stop))
   }
   guide.setAttribute('x1',x);guide.setAttribute('x2',x)
   guide.setAttribute('y1',Y(lines[0](v)))
   marks.forEach((m,i)=>{m.setAttribute('cx',x);m.setAttribute('cy',Y(lines[i](v)))})
  }
 }
 function mount(box){
  const root=box.closest('[data-current]'),id=root.dataset.current
  const stage=[...root.querySelectorAll('.proofFigure')].indexOf(box)
  const [name,min,max,step,start,end,example]=JSON.parse(box.dataset.config)
  const config=factories[id](JSON.parse(root.querySelector('.proofFigure').dataset.stats),stage)
  const choices=config.choices
  const key=id+'--scene'+stage
  box.innerHTML=`${config.draw?'<div class="proofWork"></div>':'<div class="proofPair"><div class="proofData"></div><div class="proofChart"></div></div>'}
   <div class="figureSource">${config.source}</div>
   ${choices?`<div id="${key}-label">${name}</div><div class="proofOptions" role="group" aria-labelledby="${key}-label">${choices.map(c=>`<button type="button">${c}</button>`).join('')}</div>`:
    `<label for="${key}">${name}<output aria-live="off" for="${key}"></output></label>`}
   <input type="range" id="${key}" ${choices?'hidden':''} min="${min}" max="${max}" step="${step}">
   <div class="proofValues"></div><div class="proofHint" ${choices?'role="status"':''}></div>
   ${choices?'':'<div class="proofActions"><button>'+example+'</button><button>Reset</button></div>'}`
  const el=s=>box.querySelector(s),range=el('input')
  const plot=config.draw?null:curve(el('.proofChart'),config)
  const companion=config.draw?null:config.companion(el('.proofData'))
  const [preset,reset]=box.querySelectorAll('.proofActions button')
  const buttons=[...box.querySelectorAll('.proofOptions button')]
  function show(v){
   range.value=v
   const x=range.valueAsNumber,{values,hint,display}=config.render(x)
   if(config.draw)el('.proofWork').innerHTML=config.draw(x)
   else{plot(x);companion(x)}
   if(choices)buttons.forEach((button,i)=>button.setAttribute('aria-pressed',x===min+i*step?'true':'false'))
   else el('output').textContent=display
   el('.proofValues').innerHTML=values.map(([label,n])=>`<span>${label}<b>${n}</b></span>`).join('')
   el('.proofHint').textContent=hint
   range.setAttribute('aria-valuetext',display+'. '+values.map(a=>a.join(' ')).join('. ')+'. '+hint)
  }
  let timer,observer,edited=false
  function stop(){
   edited=true
   observer?.disconnect()
   cancelAnimationFrame(timer)
  }
  function begin(){
   if(edited||reduce.matches)return
   const epoch=performance.now()
   function animate(now){
    if(edited||reduce.matches||!box.getClientRects().length){show(end);return}
    const t=Math.max(0,Math.min(1,(now-epoch-450)/(config.duration||1550)))
    const f=config.duration?Math.min(1,Math.floor(t*(end-start+1))/(end-start)):t*t*(3-2*t)
    const next=start+(end-start)*f
    if(range.valueAsNumber!==next)show(next)
    if(t<1)timer=requestAnimationFrame(animate)
   }
   timer=requestAnimationFrame(animate)
  }
  range.onpointerdown=range.onkeydown=range.onfocus=stop
  range.oninput=()=>{stop();show(range.valueAsNumber)}
  if(choices)buttons.forEach((button,i)=>{
   button.onfocus=stop
   button.onclick=()=>{stop();show(min+i*step)}
  })
  else{
   preset.onclick=()=>{stop();show(end)}
   reset.onclick=()=>{stop();show(start)}
  }
  box.hidden=false
  show(reduce.matches?end:start)
  if(!reduce.matches&&'IntersectionObserver' in window){
   observer=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.intersectionRatio>=.45)){
     observer.disconnect()
     begin()
    }
   },{threshold:.45})
   observer.observe(box)
  }
 }
 document.querySelectorAll('.proofFigure').forEach(mount)
})()
