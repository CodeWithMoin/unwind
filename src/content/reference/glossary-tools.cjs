// Work from the same Auto rows and Default scores as the model evaluation lessons.
const cars=require('../examples/mini-evaluation.cjs'),cards=require('../examples/mini-audit.cjs')
const groups={
 auto:['residual','mae','mean-squared-error','rmse','r2','residual-sum-of-squares'],
 default:['accuracy','precision','recall','f1-score','threshold','confusion-matrix','false-positive','false-negative','specificity','false-positive-rate','class-imbalance']
}
function preview(key){
 const group=Object.keys(groups).find(id=>groups[id].includes(key))
 if(!group)return ''
 const auto=group==='auto'
 return `<details class="refCalc" data-example="${group}" hidden>
 <summary>${auto?'Score a guess for 3 cars':'Try a cutoff on 2,000 cards'}</summary>
 <div class="refSheet">
 <p>${auto?'Three 112 hp cars from ISL’s Auto data. Predict the same mileage for all three. Do MAE and RMSE favor the same guess?':'ISL’s simulated Default data. A model trained on 8,000 other cards flags a card if its score reaches the cutoff. Who gets missed?'}</p>
 <div class="refKnobs"></div>
 <div class="refOutput"></div>
 <div class="refFinding" role="status"></div>
 <a href="learn-${auto?'regression-metrics':'thresholds-roc-and-precision-recall'}.html">${auto?'Why the mean and median win different scores':'Compare cutoffs, costs and review limits'} →</a>
 </div></details>`
}
function attach(auto,bank){
 const sum=a=>a.reduce((s,x)=>s+x,0)
 const fmt=x=>Number(x.toFixed(2)).toString().replace('-','−')
 const signed=x=>(x>0?'+':'')+fmt(x)
 const pc=n=>n===null?'Undefined':(Math.round(n*1000+1e-10)/10).toFixed(1)+'%'
 function mileage(guess,key){
  const {mpg,metric}=auto
  const {residuals,errors,squares,mae,rmse}=metric(guess)
  const mean=sum(mpg)/mpg.length
  const rss=sum(squares),ref=sum(metric(mean).squares)
  const header=['Actual','Gap','Size','Square']
  const rows=mpg.map((x,i)=>[x,signed(residuals[i]),fmt(errors[i]),fmt(squares[i])])
  const scores=[
   ['mae','MAE',fmt(sum(errors))+' ÷ 3',fmt(mae)+' mpg'],
   ['residual-sum-of-squares','RSS','Sum of squares',fmt(rss)+' mpg²'],
   ['mean-squared-error','MSE',fmt(rss)+' ÷ 3',fmt(rss/3)+' mpg²'],
   ['rmse','RMSE','√MSE',fmt(rmse)+' mpg'],
   ['r2','R²','1 − '+fmt(rss)+' / '+fmt(ref),fmt(1-rss/ref)]
  ]
  const note=guess===19?'The median wins on MAE. Try the mean. Does the largest miss shrink enough to lower RMSE?':
   guess===mean?'The mean wins on RMSE among constant guesses. R² is 0 because this is the mean baseline. Try 19 to lower MAE.':
   guess===20?'For the first car, 18 − 20 = −2 mpg. The guess was too high. Try the mean to reduce the sum of squares.':
   'R² falls below zero because the squared misses add up to more than the mean’s. Hitting one car exactly can still be a poor fit.'
  const focus={
   r2:'The baseline guesses the mean (59/3 mpg). Its squared gaps add to ('+metric(mean).squares.map(x=>fmt(x*9)).join(' + ')+') / 9 ≈ '+fmt(ref)+'. R² compares your total to that baseline.',
   rmse:'Average the three squares, then take the square root to get back to mpg.',
   'mean-squared-error':'Add the three squares and divide by three. Doubling one gap quadruples its square.',
   'residual-sum-of-squares':'Add the three squares to get RSS. One big gap can dominate the sum.',
   mae:'Average the sizes of the three gaps. A high guess and a low guess cannot cancel out.'
  }
  return {header,rows,scores,note,caption:focus[key]||'Gap = actual − guess. A positive residual means you guessed too low. Size ignores the sign.'}
 }
 function alerts(t,key){
  const {tp,fp,fn,tn,n,precision,recall,accuracy,fpr}=bank.threshold(t)
  const header=['Actual','Flag','Pass']
  const rows=[['Default',tp,fn],['Repaid',fp,tn]]
  const scores=[
   ['accuracy','Accuracy',(tp+tn)+' / 2000',pc(accuracy)],
   ['precision','Precision',tp+' / '+n,pc(precision)],
   ['recall','Recall',tp+' / 79',pc(recall)],
   ['f1-score','F1','2 × '+tp+' / '+(n+79),pc(2*tp/(n+79))],
   ['false-positive-rate','False alarms',fp+' / 1921',pc(fpr)],
   ['specificity','Specificity',tn+' / 1921',pc(tn/1921)]
  ]
  const note=!n?'No flags. Accuracy exceeds 96% even though all 79 defaults slip through. Precision has no denominator.':
   !t?'Every card gets flagged. Recall is perfect, but reviewing all 2,000 cards catches just 79 defaults.':
   n+' flags include '+fp+' false alarms. '+fn+' of 79 defaults get through. '+(t>20?'Try 20% to catch more.':'Try 50% to reduce the queue.')
  const focus={
   accuracy:'Count the correct decisions on the diagonal. How much does the larger group matter?',
   precision:n?'Read down the Flag column. Of '+n+' flags, '+tp+' were defaults. Read across the Default row to see all 79 cases ('+tp+' caught + '+fn+' missed).':'The Flag column is empty. Precision is undefined because there are no flags to check.',
   recall:'Read across the Default row. Of 79 defaults, '+tp+' were flagged.',
   'f1-score':'F1 counts correct flags twice and divides by all flags plus all actual defaults.',
   'false-positive-rate':'Of 1,921 cards that repaid, '+fp+' were flagged in error.',
   specificity:'Of 1,921 cards that repaid, '+tn+' passed correctly.',
   'false-negative':'Read the top right cell. These cards passed the check but defaulted.',
   'false-positive':'Read the bottom left cell. These cards triggered an alert but repaid.'
  }
  return {header,rows,scores,note,caption:focus[key]||'Rows show what happened. The Flag column counts predicted positives. Only 79 cards actually defaulted.'}
 }
 for(const widget of document.querySelectorAll('.refCalc')){
  const key=widget.closest('.refterm').id,isAuto=widget.dataset.example==='auto'
  const knobs=widget.querySelector('.refKnobs'),out=widget.querySelector('.refOutput')
  const note=widget.querySelector('.refFinding')
  const presets=isAuto?[[19,'19'],[sum(auto.mpg)/3,'Mean'],[20,'20'],[22,'22']]:[[0,'0%'],[20,'20%'],[50,'50%'],[100,'100%']]
  const initial=isAuto?20:50
  knobs.innerHTML=`<div class="refValue"><b>${isAuto?'One guess':'Alert cutoff'}</b><span></span></div>
   <div class="refChoices">${presets.map(([v,label])=>`<button type="button" value="${v}">${label}</button>`).join('')}</div>
   ${isAuto?'':'<input type="range" aria-label="Alert cutoff in percent" min="0" max="100" step="5">'}`
  const slider=knobs.querySelector('input')
  function render(v){
   const {header,rows,scores,caption,note:message}=isAuto?mileage(v,key):alerts(v,key)
   knobs.querySelector('span').textContent=isAuto?(v===sum(auto.mpg)/3?'59/3 ≈ ':'')+fmt(v)+' mpg':v+'%'
   for(const b of knobs.querySelectorAll('button'))b.setAttribute('aria-pressed',+b.value===v)
   if(slider){slider.value=v;slider.setAttribute('aria-valuetext',v+' percent')}
   const emph=(i,j)=>isAuto?j===(key==='residual'?1:key==='mae'?2:3):
     key==='precision'?j===1:key==='recall'?i===0:key==='accuracy'?j===i+1:
     key==='specificity'||key==='false-positive-rate'?i===1:
     key==='false-positive'&&i===1&&j===1||key==='false-negative'&&i===0&&j===2
   out.innerHTML=`<table aria-label="${isAuto?'Mileage errors':'Card outcomes'}"><thead><tr>${header.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r,i)=>`<tr><th scope="row">${r[0]}</th>${r.slice(1).map((x,j)=>`<td class="${emph(i,j+1)?'picked':''}">${x}${isAuto?'':`<span>${[['caught','missed'],['false flags','correct']][i][j]}</span>`}</td>`).join('')}</tr>`).join('')}</tbody></table>
    <p>${caption}</p><table aria-label="Scores"><thead><tr><th scope="col">Score</th><th scope="col">How</th><th scope="col">Result</th></tr></thead>
    <tbody>${scores.map(([id,title,math,value])=>`<tr class="${id===key?'picked':''}"><th scope="row">${title}</th><td>${math}</td><td>${value}</td></tr>`).join('')}</tbody></table>`
   note.textContent=message
  }
  if(slider)slider.oninput=()=>render(+slider.value)
  for(const b of knobs.querySelectorAll('button'))b.onclick=()=>render(+b.value)
  widget.ontoggle=()=>{if(widget.open&&!out.childElementCount)render(initial)}
  widget.hidden=false
 }
}
const script=`<script>(${attach})((${cars.calculate})(${JSON.stringify({mpg:cars.data.mpg})}),(${cards.calculate})(${JSON.stringify({bins:cards.data.bins})}))</script>`
module.exports={preview,script}
