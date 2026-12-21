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
  return {render,companion,lines:stage===2?[loss,()=>flat]:[loss],axis:stage?[0,47.54,95]:[-5000,0,5000],
   label:stage===2?'Actual':'RMSE',legend:stage===2?'Equal':'',bounds:[3000,6200]}
 }
 const factories={'linear-regression':sales}
 function curve(el,{axis,bounds,label,legend,lines}){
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
     <line y2="91" stroke="#79796d" stroke-dasharray="3 3"/>
     ${lines.map((f,i)=>`<circle fill="${i?'var(--heat)':'var(--ice)'}" stroke="white" stroke-width="1.5" r="${i?3.8:5.5}"/>`).join('')}
    </svg>`
  const guide=el.querySelector('line'),marks=[...el.querySelectorAll('circle')]
  return v=>{
   const x=X(v)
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
  const key=id+'--scene'+stage
  box.innerHTML=`<div class="proofPair"><div class="proofData"></div><div class="proofChart"></div></div>
   <div class="figureSource">${stage===2?'Blue shows actual budgets. Dashed shows equal budgets.':'Red dot · average of 200 markets. Background dots rounded.'}</div>
   <label for="${key}">${name}<output aria-live="off" for="${key}"></output></label>
   <input type="range" id="${key}" min="${min}" max="${max}" step="${step}">
   <div class="proofValues"></div><div class="proofHint"></div>
   <div class="proofActions"><button>${example}</button><button>Reset</button></div>`
  const el=s=>box.querySelector(s),range=el('input')
  const plot=curve(el('.proofChart'),config),companion=config.companion(el('.proofData'))
  const [preset,reset]=box.querySelectorAll('button')
  function show(v){
   range.value=v
   const x=range.valueAsNumber,{values,hint,display}=config.render(x)
   plot(x);companion(x)
   el('output').textContent=display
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
    const t=Math.max(0,Math.min(1,(now-epoch-450)/1550))
    show(start+(end-start)*t*t*(3-2*t))
    if(t<1)timer=requestAnimationFrame(animate)
   }
   timer=requestAnimationFrame(animate)
  }
  range.onpointerdown=range.onkeydown=range.onfocus=stop
  range.oninput=()=>{stop();show(range.valueAsNumber)}
  preset.onclick=()=>{stop();show(end)}
  reset.onclick=()=>{stop();show(start)}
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
