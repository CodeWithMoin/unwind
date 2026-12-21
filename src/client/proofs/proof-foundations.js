// Same module scope as proof-figures.js after building. Count in thousands of dollars.
 const total=items=>items.reduce((sum,item)=>sum+item,0)
 const pay=x=>'$'+number(x,Number.isInteger(x)?0:2)+'k'
 function wageDecision(original,stage){
  const mean=total(original)/original.length
  const source=['ISL Wage · Pay rounded to thousands. Only C changes here.',
   '“Above” means strictly greater. A tie at the cutoff counts as no.',
   'Example costs · Right calls cost zero. A missed yes means predicting no for C.'][stage]
  function draw(v){
   const wages=stage?original:[...original.slice(0,2),v]
   const avg=total(wages)/wages.length,cut=stage===1?v:100
   const yes=wages.map(w=>w>cut)
   const row=(title,entries)=>`<tr><th scope="row">${title}</th>${entries.map(x=>`<td class="${x==='Yes'||+x>0?'emphasis':''}">${x}</td>`).join('')}</tr>`
   return `<table class="proofLedger"><thead><tr><th scope="col">Worker</th>${['A','B','C'].map(name=>`<th scope="col">${name}</th>`).join('')}</tr></thead>
    <tbody>${row('Pay',wages.map(pay))}${row('Above '+pay(cut)+'?',yes.map(y=>y?'Yes':'No'))}
    ${stage===2?row('Cost if yes',yes.map(y=>y?0:1))+row('Cost if no',yes.map(y=>y?v:0)):''}</tbody></table>
    ${stage===0?`<div class="proofSum">(88 + 93 + ${v}) ÷ 3 ≈ ${number(avg,2)}</div>`:''}`
  }
  function render(v){
   if(stage===0){
    const avg=(original[0]+original[1]+v)/3
    return {display:pay(v),values:[['Equal share',pay(avg)],['Over $100k',(v>100?1:0)+' of 3']],
     hint:avg>100?'The average exceeds $100k, even though only C earns that much.':avg===100?'At $119k the average is exactly $100k. Try one more step.':
      'The average stays below $100k. What happens at $120k?'}
   }
   if(stage===1){
    const votes=original.filter(w=>w>v).length
    return {display:pay(v),values:[['Mean > cutoff?',mean>v?'Yes':'No'],['Majority above?',votes>=2?'Yes':'No']],
     hint:(mean>v)!==(votes>=2)?'They disagree. One high salary moves the average, but it still has one vote.':
      'They agree here. The mean is '+pay(mean)+'. The middle wage is $93k.'}
   }
   return {display:number(v),values:[['Always yes', '1 + 1 = 2'],['Always no','1 × '+v+' = '+v]],
    hint:v===2?'Tie. Two false alarms cost as much as one miss.':v>2?'Say yes. Two false alarms now cost less than missing C.':'Say no. One missed yes costs less than two false alarms.'}
  }
  return {source,draw,render}
 }
 function wageLoss(wages,stage){
  const mean=total(wages)/wages.length
  const value=v=>v===123.33?mean:v
  const distance=v=>wages.map(w=>Math.abs(w-v))
  const squares=v=>distance(v).map(d=>d*d)
  const best=total(squares(mean))
  const num=x=>number(x,Number.isInteger(x)?0:2)
  const label=v=>v===123.33?'$123⅓k':pay(v)
  const source=['ISL Wage · Pay and distance in $1,000s. Squared distances in ($1,000)².',
   'A plus means a larger miss after the raise. Each change is in $1,000s.',
   'The bar splits total squared error into the minimum and the cost of choosing a different guess.'][stage]
  function draw(v){
   const g=value(v)
   if(stage===2){
    const excess=wages.length*(g-mean)**2
    const share=n=>100*n/total(squares(200))
    return `<div class="proofSum">${num(best)} + ${num(excess)} ≈ ${num(best+excess)}</div>
     <div class="penaltyBar" aria-hidden="true"><i style="width:${share(best)}%"></i><i style="width:${share(excess)}%"></i></div>
     <div class="proofKey"><span>Minimum</span><span>Extra penalty</span></div>`
   }
   const d=distance(g),sq=squares(g),after=distance(g+1)
   const change=i=>after[i]-d[i]
   return `<table class="proofLedger">
    <thead><tr><th scope="col">Pay</th><th scope="col">${stage?label(g):'Miss by'}</th>
    <th scope="col">${stage?label(g+1):'Squared'}</th>${stage?'<th scope="col">Net</th>':''}</tr></thead>
    <tbody>${wages.map((w,i)=>`<tr><th scope="row">${pay(w)}</th><td>${num(d[i])}</td>
     <td>${num(stage?after[i]:sq[i])}</td>${stage?`<td class="${change(i)<0?'emphasis':''}">${change(i)<0?'−1':'+1'}</td>`:''}</tr>`).join('')}</tbody></table>`
  }
  function render(v){
   const g=value(v),sum=total(distance(g)),sq=total(squares(g))
   if(stage===1){
    const after=total(distance(g+1)),diff=after-sum
    return {display:label(v),values:[['Before',num(sum)],['After',num(after)],['Change',(diff>0?'+':'')+num(diff)]],
     hint:diff<0?'The raise helps more workers than it hurts. Total distance falls.':'More distances grow than shrink. The rise starts at the median.'}
   }
   if(stage===2)return {display:label(v),values:[['Minimum',num(best)],['Extra penalty',num(sq-best)]],
    hint:g===mean?'The penalty is zero. Individual wages still differ from the mean.':'Extra penalty = 3 × (guess − mean)². Try the mean.'}
   return {display:label(v),values:[['Total distance',num(sum)],['Total squared',num(sq)]],
    hint:g===mean?'The mean minimizes the squared total. Try $93k.':g===93?'The median minimizes total distance. Reset to compare the mean.':'Try the median and then the mean. Which total is smaller each time?'}
  }
  return {source,draw,render}
 }
 const percent=(rate,d=1)=>number(100*rate,d)+'%'
 function cardGroups(bins,stage){
  const [defaults,paid]=bins.map(total),n=defaults+paid
  const [caught,falseHits]=bins.map(row=>total(row.slice(4)))
  const recall=caught/defaults,fpr=falseHits/paid
  const source=['ISL Default · Held-out cards. Start at 49. Follow the highlight to the total at the end of the row or column.',
   'Same 2,000 cards at every cutoff. Each row counts a share of the full set.',
   'Hypothetical population · Expected counts rounded for display. Precision uses the unrounded counts.'][stage]
  function counts(v){
   if(stage===2)return [100*v*recall,(10000-100*v)*fpr]
   return bins.map(row=>total(row.slice(stage===0?4:v/5)))
  }
  function draw(v){
   const [hit,alarm]=counts(v),alerts=hit+alarm
   if(stage===0){
    const mark=on=>on?' class="emphasis"':''
    return `<table class="proofLedger"><thead><tr><th scope="col">Outcome</th><th scope="col">Alert</th><th scope="col">No alert</th><th scope="col">All</th></tr></thead>
     <tbody><tr><th scope="row">Default</th><td class="emphasis numerator"><strong>${hit}</strong></td><td${mark(!v)}>${defaults-hit}</td><td${mark(!v)}>${defaults}</td></tr>
     <tr><th scope="row">Repaid</th><td${mark(v)}>${alarm}</td><td>${number(paid-alarm)}</td><td>${number(paid)}</td></tr>
     <tr><th scope="row">All</th><td${mark(v)}>${alerts}</td><td>${number(n-alerts)}</td><td>${number(n)}</td></tr></tbody></table>`
   }
   if(stage===1)return `<table class="proofLedger"><thead><tr><th scope="col">Alerts</th><th scope="col">Cards</th><th scope="col">Share</th></tr></thead><tbody>
    <tr><th scope="row">True</th><td>${hit} / 2,000</td><td class="emphasis">${percent(hit/n,2)}</td></tr>
    <tr><th scope="row">All</th><td>${number(alerts)} / 2,000</td><td class="emphasis">${percent(alerts/n,2)}</td></tr>
    </tbody></table>`
   return `<table class="proofLedger"><thead><tr><th scope="col">Group</th><th scope="col">Cards</th><th scope="col">Alert rate</th><th scope="col">Alerts</th></tr></thead><tbody>
    <tr><th scope="row">Default</th><td>${number(100*v)}</td><td>${percent(recall)}</td><td class="emphasis">${number(hit)}</td></tr>
    <tr><th scope="row">Repaid</th><td>${number(10000-100*v)}</td><td>${percent(fpr)}</td><td>${number(alarm)}</td></tr></tbody></table>
    <div class="penaltyBar" aria-hidden="true"><i style="width:${100*hit/alerts}%"></i><i style="width:${100*alarm/alerts}%"></i></div>
    <div class="proofKey"><span>True alerts</span><span>False alarms</span></div>`
  }
  function render(v){
   const [hit,alarm]=counts(v),alerts=hit+alarm
   if(stage===0)return {display:v?'Alerts':'Defaults',values:[['Correct alerts',hit+' / '+(v?alerts:defaults)],[v?'Precision':'Recall',percent(hit/(v?alerts:defaults))]],
    hint:v?'Of 104 alerts, 55 are false alarms. Fewer than half are correct.':'Of 79 defaults, 30 go unnoticed. We caught more than half.'}
   if(stage===1)return {display:v+'%',values:[['True ÷ all alerts',hit+' / '+number(alerts)],['Precision',alerts?percent(hit/alerts):'Undefined']],
    hint:alerts?`${percent(hit/n,2)} ÷ ${percent(alerts/n,2)} = ${percent(hit/alerts)} after rounding. Both shares use the same 2,000 cards.`:'Nobody was flagged. Zero out of zero tells us nothing about how reliable an alert is.'}
   const precision=hit/alerts
   return {display:number(v,2)+'%',values:[['Original precision',percent(caught/(caught+falseHits))],['New precision',percent(precision)]],
    hint:v===3.95?'Same mix, same precision. Try making defaults rarer.':v<3.95?`The larger group matters. ${number(10000-100*v)} repayers × (55 ÷ 1,921) ≈ ${number(alarm)} false alarms, against ${number(hit)} true alerts.`:'Defaults are more common. True alerts make up a larger share, even with the same detection rates.'}
  }
  return {source,draw,render,choices:stage===0?['Defaults','Alerts']:null}
 }
 function surveyMix([[others,paidOther],[grads,paidGrad]],stage){
  const n=others+grads
  const mean=p=>p*paidGrad+(1-p)*paidOther
  const source=['ISL Wage · Weight per worker = target count ÷ surveyed count. The survey stays fixed.',
   'Hypothetical error within one group. Both estimates use the same 60% and 40% shares.',
   'Equivalent count for independent workers with equal wage variance. This only measures how concentrated the weights are.'][stage]
  function figures(v){
   const target=stage===2?v:stage===1 ? .6*n:Math.round(n*v/100)
   const w1=target/grads,w0=(n-target)/others
   const eff=n*n/(grads*w1*w1+others*w0*w0)
   return {target,w0,w1,eff}
  }
  function draw(v){
   const {target,w1,w0,eff}=figures(v)
   if(stage===1)return `<table class="proofLedger"><thead><tr><th scope="col">Group</th><th scope="col">Survey</th><th scope="col">What if?</th></tr></thead>
    <tbody><tr><th scope="row">Degree</th><td>${pay(paidGrad)}</td><td class="emphasis">${pay(paidGrad-v)}</td></tr>
     <tr><th scope="row">Other</th><td>${pay(paidOther)}</td><td>${pay(paidOther)}</td></tr></tbody></table>
    <div class="proofSum">60% × ${pay(v)} = ${pay(.6*v)}</div>`
   if(stage===2)return `<table class="proofLedger"><thead><tr><th scope="col">Group</th><th scope="col">Survey</th><th scope="col">Weight each</th></tr></thead><tbody>
    <tr><th scope="row">Degree</th><td>${number(grads)}</td><td>${number(w1,3)}×</td></tr>
    <tr><th scope="row">Other</th><td>${number(others)}</td><td>${number(w0,3)}×</td></tr></tbody></table>
    <div class="proofKey"><span>Effective sample</span>${percent(eff/n)} of 3,000</div>
    <div class="penaltyBar" aria-hidden="true"><i style="width:${100*eff/n}%"></i></div>`
   return `<table class="proofLedger"><thead><tr><th scope="col">Group</th><th scope="col">Survey</th><th scope="col">Target</th><th scope="col">Each</th></tr></thead>
    <tbody><tr><th scope="row">Degree</th><td>${number(grads)}</td><td class="emphasis">${number(target)}</td><td>${number(w1,2)}×</td></tr>
     <tr><th scope="row">Other</th><td>${number(others)}</td><td class="emphasis">${number(n-target)}</td><td>${number(w0,2)}×</td></tr></tbody></table>
    <div class="penaltyBar" aria-hidden="true"><i style="width:${v}%"></i><i style="width:${100-v}%"></i></div>
    <div class="proofKey"><span>Degree ${pay(paidGrad)}</span><span>Other ${pay(paidOther)}</span></div>`
  }
  function render(v){
   const {target,w1,w0,eff}=figures(v)
   if(stage===1)return {display:pay(v),values:[['Survey estimate',pay(mean(.6))],['If corrected',pay(mean(.6)-.6*v)]],
    hint:v?`The degree group is ${pay(v)} too high. That puts the overall estimate ${pay(.6*v)} too high, even with the right group sizes.`:'The estimate works here because each group average is right. Now add a survey error.'}
   if(stage===2)return {display:number(v),values:[['Workers surveyed',number(n)],['Effective count','≈ '+number(eff)]],
    hint:v===grads?'Everyone counts once. The full sample contributes equally.':v===n||v===0?'Only one group counts. Its survey size is the effective count.':
      `All 3,000 rows stay. With these weights the mean is about as precise as a simple average of ${number(eff)} equally weighted workers.`}
   return {display:v+'%',values:[['Survey mean',pay(mean(grads/n))],['New estimate',pay(mean(target/n))]],
    hint:`${number(target)} ÷ ${number(grads)} ≈ ${number(w1,2)} per degree holder. Only the shares changed. Nobody got a raise.`}
  }
  return {source,draw,render}
 }
 function distanceParts([cars,scale],stage){
  const [[hp,lb],...rest]=cars,names=['Mustang','Mercedes']
  const [hpSD,lbSD]=scale
  const gaps=rest.map(([h,w])=>[Math.abs(hp-h),Math.abs(lb-w)])
  const source=['ISL Auto · Squared distances. The longer bar sets the scale each time. Buttons show pounds per unit.',
   'Population standard deviations from the 391 training cars. The calculation uses unrounded values.',
   'Squared distance = standardized hp gap² + multiplier × standardized weight gap². Totals use unrounded parts.'][stage]
  const parts=v=>gaps.map(([h,w])=>stage?[(h/hpSD)**2,(stage===2?v:1)*(w/lbSD)**2]:[h*h,(w/10**v)**2])
  const fmt=x=>number(x,Number.isInteger(x)?0:3)
  function draw(v){
   if(stage===1){
    const ratio=lb/10**v,dx=gaps[0][1]/10**v,spread=lbSD/10**v
    return `<table class="proofLedger"><thead><tr><th scope="col">Weight</th><th scope="col">Pounds</th><th scope="col">New units</th></tr></thead><tbody>
    <tr><th scope="row">Chevrolet</th><td>${number(lb)}</td><td>${fmt(ratio)}</td></tr>
    <tr><th scope="row">Gap</th><td>335</td><td>${fmt(dx)}</td></tr>
    <tr><th scope="row">Spread</th><td>${fmt(lbSD)}</td><td>${fmt(spread)}</td></tr>
    <tr><th scope="row">Gap ÷ spread</th><td class="emphasis">${number(gaps[0][1]/lbSD,4)}</td><td class="emphasis">${number(dx/spread,4)}</td></tr></tbody></table>`
   }
   const d=parts(v),max=Math.max(...d.map(total))
   return d.map(([h,w],i)=>`<div class="distanceLine"><strong>${names[i]}</strong><span>${stage?fmt(h)+' + '+fmt(w):gaps[i][0]+'² + '+number(gaps[i][1]/10**v,v)+'²'}</span></div>
    <div class="penaltyBar" aria-hidden="true"><i style="width:${100*h/max}%"></i><i style="width:${100*w/max}%"></i></div>`).join('')+
    '<div class="proofKey"><span>Horsepower</span><span>Weight</span></div>'
  }
  function render(v){
   const d=parts(v).map(total),winner=names[Number(d[0]>d[1])]
   const values=d.map((n,i)=>[names[i],stage===1?number(Math.sqrt(n),4):fmt(n)])
   if(stage===0)return {display:number(10**v)+' lb',values,
    hint:winner+' wins. '+(v===0?'The Mustang’s 335-pound gap dominates. Try measuring weight in larger units.':'The Mustang’s weight gap counts less now. Its bar nearly disappears when one unit means 1,000 lb.')}
   if(stage===1)return {display:number(10**v)+' lb',values,
    hint:'The Mustang’s weight gap stays at 0.3946 standard deviations. With horsepower, the full distance is √[(335/848.984)² + (1/38.469)²] ≈ 0.3954.'}
   return {display:number(v,1)+'×',values,
    hint:`${winner} wins. ${v<12.3?'Beyond 12.26×, the smaller weight gap starts to matter more than the smaller horsepower gap.':'The closer weight now matters more. Pick a multiplier by checking predictions on validation data.'}`}
  }
  return {source,draw,render,choices:stage<2?['1 lb','10 lb','100 lb','1,000 lb']:null}
 }
 function knownBy(days,stage){
  const [prev,actual]=days[4]
  const ret=x=>(x>0?'+':'−')+number(Math.abs(x),3)+'%'
  const dir=x=>x>0?'Up':'Down'
  const source=['ISL Smarket · Trading days 4 and 5 of 2005. The guess is fixed before day 5 opens.',
   'Hypothetical delay. Each cell shows the day the row starts and the day its answer arrives.',
   'Hypothetical 30-day wait. The line marks the end of day 120. Any part to its right still lies in the future.'][stage]
  function draw(v){
   if(stage===0)return `<div class="deadlineClock">
    <div><span>Day 4 close</span><strong>${ret(prev)}</strong></div>
    <div class="deadlineGuess"><span>Day 5 guess</span><strong>${dir(prev)}</strong></div>
    <div class="${v?'arrived':'waiting'}"><span>Day 5 close</span><strong>${v?ret(actual):'Pending'}</strong></div></div>`
   if(stage===1)return `<div class="waitingGrid">${days.map((_,i)=>`<div class="${i+v<8?'arrived':'waiting'}">
    <span>${i+1} → ${i+1+v}</span><strong>${i+v<8?'Ready':'Wait'}</strong></div>`).join('')}</div>`
   const finished=Math.min(30,120-v)
   return `<div class="deadlineAxis"><span>60</span><span>90</span><span>120</span><span>150</span></div>
    <div class="waitTrack" aria-hidden="true">
     <i class="complete" style="left:${100*(v-60)/90}%;width:${100*finished/90}%"></i>
     <i class="pending" style="width:${100*(30-finished)/90}%"></i>
    </div>
    <div class="proofKey"><span>${finished} days seen</span><span>${30-finished} still to go</span></div>
    <div class="proofSum">Day ${v} + 30 → Day ${v+30}</div>`
  }
  function render(v){
   if(stage===0)return {display:v?'After close':'Before open',values:[['Guess',dir(prev)],['Answer',v?dir(actual):'Unknown']],
    hint:v?'We guessed Up. Day 5 ended Down. Using this final return as an input would let the model peek at its answer.':'Only day 4 has ended. The sign of its return gives us a guess. We cannot check it yet.'}
   if(stage===1)return {display:String(v),values:[['Ready to train',(8-v)+' of 8'],['Still waiting',String(v)]],
    hint:v===8?'Even day 1 needs the close of day 9. No row is ready yet.':`Day ${8-v} + ${v} = day 8. ${v?'The next row needs the close of day 9, which hasn’t happened yet.':'All eight days have ended. No extra wait is needed.'}`}
   const ready=v<=90
   return {display:'Day '+v,values:[['Answer arrives','Day '+(v+30)],['Use for training?',ready?'Yes':'No']],
    hint:ready?(v===90?'Exactly on time. Day 120 just closed. Try day 91.':'This row is ready. Day 90 is the last one with a full 30 days of follow-up.'):
     (v===91?'One day too soon. The answer arrives tonight, after training.':'Still pending. Do not turn an unfinished observation into a negative example.')}
  }
  return {source,draw,render,choices:stage===0?['Before open','After close']:null}
 }
 const foundationFigures={'split-without-leakage':knownBy,'prepare-features':distanceParts,'sampling-and-selection':surveyMix,'conditional-probability':cardGroups,'frame-the-problem':wageDecision,'center-and-spread':wageLoss}
