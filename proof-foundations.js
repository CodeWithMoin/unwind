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
    hint:v===3.95?'Same mix, same precision. Try making defaults rarer.':v<3.95?'Fewer defaults mean fewer true alerts. Most cards repay, so even a small false alarm rate matters.':'Defaults are more common. True alerts make up a larger share, even with the same detection rates.'}
  }
  return {source,draw,render,choices:stage===0?['Defaults','Alerts']:null}
 }
 const foundationFigures={'conditional-probability':cardGroups,'frame-the-problem':wageDecision,'center-and-spread':wageLoss}
