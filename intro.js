// Original ISL examples only. The code editor always renders through the sandboxed path.js chart.
;(()=>{
const blue='#205894',red='#b43b1c',green='#126857',ink='#33332c'
const colors=[blue,red,green,'#7b4691','#935e06']
const fmt=(n,places=1)=>String(+n.toFixed(places))
const label=(x,y,t,c=ink,size=12)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="middle">${t}</text>`
const line=(x,y,x2,y2,c='#d5d4c9',extra='')=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${c}" ${extra}/>`
const svg=(title,content,h=180)=>`<svg class="introPlot" role="img" aria-label="${title}" viewBox="0 0 360 ${h}">${content}</svg>`
const headline=(title,stat)=>`<div class="readout"><span>${title}</span><strong>${stat}</strong></div>`
const key=text=>`<div class="chartNote">${text}</div>`
const motion=matchMedia('(prefers-reduced-motion:reduce)')

// Keep existing notebook/progress keys and resolve earlier bookmarks, including tab fragments.
function migrate(){
 const [id,stage]=location.hash.slice(1).split('--')
 const lesson=[...document.querySelectorAll('[data-old-id]')].find(p=>p.dataset.oldId===id)
 if(lesson)history.replaceState(history.state,'','#'+lesson.id+(stage?'--'+stage:''))
}
migrate()
addEventListener('hashchange',migrate)

function wage({rows,count,total,guess,bars},[age,radius],step){
 const x=a=>41+(a-18)*5,y=w=>160-w*.93
 const first=Math.max(rows[0][0],age-radius),last=Math.min(rows.at(-1)[0],age+radius)
 const within=a=>a>=first&&a<=last
 const matching=rows.filter(([a])=>within(a)),exact=rows.find(([a])=>a===age)
 const baseline=step===0
 const points=rows.map(([a,n,s])=>`<circle cx="${x(a)}" cy="${y(s/n)}" r="${!baseline&&within(a)?3.6:2.6}" fill="${blue}"><title>Age ${a} · ${n} ${n===1?'worker':'workers'} · $${fmt(s/n)}k average</title></circle>`).join('')
 // The data skip ages 78 and 79. Keep a gap in the local curve when a
 // window is empty. Mark the fallback separately from observed averages.
 let curve='',join=false
 for(let a=rows[0][0];a<=rows.at(-1)[0];a++){
  const group=rows.filter(([b])=>Math.abs(a-b)<=radius)
  if(!group.length){join=false;continue}
  const average=group.reduce((s,r)=>s+r[2],0)/group.reduce((s,r)=>s+r[1],0)
  curve+=(join?'L':'M')+x(a)+' '+y(average)
  join=true
 }
 const trend=baseline?line(41,y(bars[0][1]),351,y(bars[0][1]),red,'stroke-width="2"'):
  `<path class="sweep" fill="none" stroke="${red}" stroke-width="2" d="${curve}" pathLength="1"/>
   ${count?'':line(41,y(guess),351,y(guess),red,'stroke-dasharray="4 3" stroke-width="2"')}
   ${line(x(age),y(guess),x(age),160,ink,'stroke-dasharray="3 3"')}
   <circle cx="${x(age)}" cy="${y(guess)}" r="5" fill="white" stroke="${red}" stroke-width="2.8"/>`
 const window=baseline?'All ages':radius?`Ages ${first}–${last}`:'Age '+age
 const amount=baseline?bars[0][1]:guess
 const size=baseline?'3,000 workers':!count?'no matches':count===1?'1 worker':count+' workers'
 const summary=window+' · '+size+' → $'+fmt(amount)+'k'+(baseline||count?'':' fallback')
 const single=exact?'Age '+age+' alone gives $'+fmt(exact[2]/exact[1])+'k from '+exact[1]+(exact[1]===1?' worker.':' workers.'):'No worker was '+age+'.'
 const own=exact?.[1]||0,neighbors=count-own
 const blend=own&&neighbors?`<div class="blend">
   <b>Who sets the prediction?</b>
   <div class="mixAges" aria-hidden="true"><i style="width:${100*own/count}%"></i></div>
   <p>${own} of ${count} are exactly ${age}. Their pay gets ${fmt(100*own/count)}% of the weight. The other ${neighbors} average $${fmt((total-exact[2])/neighbors,2)}k.</p>
   <p>(${own} × $${fmt(exact[2]/own,2)}k + ${neighbors} × $${fmt((total-exact[2])/neighbors,2)}k) ÷ ${count} ≈ <strong>$${fmt(guess,2)}k</strong></p>
  </div>`:''
 const evidence=!baseline&&count?['How did we get $'+fmt(guess)+'k?',
  `<p>${radius?single+' ':''}Add everyone’s pay in the band and divide by the number of workers.</p>${blend}
  <table class="wages"><caption>Pay in thousands of dollars</caption><thead><tr><th>Age</th><th>Workers</th><th>Total pay</th><th>Mean</th></tr></thead><tbody>
   ${matching.map(([a,n,s])=>`<tr class="${a===age?'selected':''}"><th scope="row">${a}</th><td>${n}</td><td>${fmt(s,2)}</td><td>${fmt(s/n,2)}</td></tr>`).join('')}
  </tbody></table><p>$${fmt(total,2)}k ÷ ${count} ≈ $${fmt(guess,2)}k per worker. Totals use the original values before rounding.</p>`]:null
 return {
  caption:'Wage · 3,000 workers',summary,evidence,
  body:headline(`${window} · ${size}`,'$'+fmt(amount)+'k')+
   `<div class="wageMeaning">${baseline?'One prediction for everyone':!count?'No matches · overall mean used':radius?'Average in this band → prediction for age '+age:'Observed average → prediction for a new worker aged '+age}</div>`+
   svg('Average yearly pay by age. '+summary,
    [0,50,100,150].map(w=>line(40,y(w),351,y(w))+label(18,y(w)+4,w?'$'+w+'k':'$0')).join('')+
    [20,30,40,50,60,70,80].map(a=>label(x(a),176,a)).join('')+
    (baseline?'':`<rect fill="#fae3cd" x="${x(first)-4}" y="11" width="${x(last)-x(first)+8}" height="149"/>`)+points+trend)+
   key('Age in years　·　<span class="blueText">● Age average</span>　<span class="redText">━ '+(baseline?'Overall mean':count?'Prediction':'Fallback mean')+'</span>'),
  math:['$335,111k ÷ 3,000 ≈ $111.7k per worker.',
   count?`${window} → $${fmt(total,2)}k ÷ ${count} ≈ $${fmt(guess,2)}k.`:'There are zero matches. We cannot divide by zero. Our fallback is the overall mean of $111.7k.',
   count?`Guess $${fmt(guess+1,2)}k instead of $${fmt(guess,2)}k. Squared error rises by ${count} × 1² = ${count} in squared $k units.`:'The overall mean minimizes squared error across all 3,000 workers. With nobody at this age, we cannot check the error for this age alone.']
 }
}

function market({up,days,percent,prediction,groups},[rose,cutoff],step){
 const down=days-up
 const decisions=groups.map(([n,u])=>u/n*100>=cutoff)
 const right=groups.map(([n,u],i)=>decisions[i]?u:n-u)
 const correct=right[0]+right[1]
 const evidence=['How often is the rule right?',
  `<p>The blue share counts Up labels in one row. Accuracy counts correct guesses across both rows.</p>
   <table class="wages"><caption>Practice on the same 998 days</caption>
    <thead><tr><th>Yesterday</th><th>Guess</th><th>Correct</th></tr></thead><tbody>
    ${groups.map(([n],i)=>`<tr class="${i===rose?'selected':''}"><th scope="row">${i?'Up':'Down or flat'}</th><td>${decisions[i]?'Up':'Down'}</td><td>${right[i]} of ${n}</td></tr>`).join('')}
    </tbody></table>
   <p>${right[0]} + ${right[1]} = ${correct} correct out of 998. That’s ${fmt(100*correct/998)}% training accuracy. Lesson 5 tests the 50% rule on new days.</p>`]
 const strip=(i,[n,u])=>`<div data-pick="${i}" class="marketRow ${i===rose?'selected':''}">
  <div class="marketLabel"><b>${i?'Up':'Down or flat'} yesterday</b><span>${n} days</span></div>
  <div class="splitBar"><div style="width:${100*u/n}%">${u} Up next</div><div>${n-u} Down next</div></div></div>`
 const gauge=svg(`${fmt(percent)} percent Up. Your cutoff is ${cutoff} percent.`,
   line(20,31,340,31,'#d4d2c7','stroke-width="5"')+
   line(20,31,20+3.2*percent,31,blue,'stroke-width="5"')+
   `<circle cx="${20+3.2*percent}" cy="31" r="5" fill="${blue}"/>`+
   '<g class="cutMark">'+line(20+3.2*cutoff,20,20+3.2*cutoff,41,ink,'stroke-width="2"')+
   label(20+3.2*cutoff,14,cutoff+'% cutoff')+'</g>'+label(20,50,'0%')+label(340,50,'100%'),54)
 return {
  caption:'Smarket · 2001–04',
  summary:'Past Up share '+fmt(percent)+'% → guess '+prediction,evidence,
  body:groups.map((g,i)=>strip(i,g)).join('')+gauge+
   headline(`Past Up share · ${fmt(percent)}%`,`Guess ${prediction}`)+
   (step===0||step===3?`<table class="wages"><caption>First five days · matching rows shaded</caption><thead><tr><th>Yesterday</th><th>Today</th><th>Use?</th></tr></thead><tbody>
    ${[.381,.959,1.032,-.623, .614].map((v,i)=>{
     const match=Number(v>0)===rose
     return `<tr class="${match?'selected':''}"><td>${v}%</td><td>${i===2?'Down':'Up'}</td><td>${match?'Yes':'No'}</td></tr>`
    }).join('')}</tbody></table>`:''),

  math:['491 down or flat + 507 up = 998 previous days.',
   `${up} up + ${down} down = ${days}. The Up share is ${up} ÷ ${days} ≈ ${fmt(percent)}%.`,
   `${fmt(percent)}% ${percent>=cutoff?'≥':'<'} ${cutoff}% → ${prediction}.`]
 }
}

function matrix({X,y,miss,bars,guesses,three,full},[row,w],step){
 const [age,year]=X[row-1],a=(age-40)*w,b=(year-2006)*1.2
 const signed=x=>(x<0?'− ':'+ ')+Math.abs(x).toFixed(2)
 const score=(name,value,start)=>`<div class="weightScore"><span>${name}</span><span><i style="width:${value*2}%"></i><em style="left:${start*2}%"></em></span><b>$${value.toFixed(2)}k</b></div>`
 const base=[22.451437221998347,40.84363333764524]
 const diffs=[three-base[0],full-base[1]]
 const change=x=>'$'+Math.abs(x).toFixed(2)+'k '+(x<0?'lower':'higher')
 const comment=w===.7?'The marks show the original errors at $700 per year. Try $2,000.':
  `Compared with $700 per year, error is ${change(diffs[0])} here and ${change(diffs[1])} across the survey.`
 const split=guesses.map((pred,i)=>`<tr class="${row===i+1?'selected':''}"><th>${i+1}</th><td>${y[i].toFixed(2)}</td><td>${pred.toFixed(2)}</td><td>${(y[i]-pred).toFixed(2)}</td></tr>`).join('')
 return {
  caption:'Wage · first three rows',
  summary:`Row ${row} → $${fmt(bars[0][1],2)}k predicted, $${bars[1][1]}k actual`,
  body:`<table class="wages"><thead><tr><th>Row</th><th>Age</th><th>Year</th><th>Pay ($k)</th></tr></thead>
   <tbody>${X.map(([x,t],i)=>`<tr data-pick="${i+1}" class="${i===row-1?'selected':''}"><th>${i+1}</th><td>${x}</td><td>${t}</td><td>${y[i]}</td></tr>`).join('')}</tbody></table>
   <div class="dotProduct">${['Start','Age','Year'].map((t,i)=>`<div style="--i:${i}">${t}<small>${['in $k',`(${age} − 40) × ${fmt(w)}`,`(${year} − 2006) × 1.2`][i]}</small><b>${['110.27',signed(a),signed(b)][i]}</b></div>`).join('')}</div>`+
   headline('Predicted pay','$'+bars[0][1].toFixed(2)+'k')+
   `<div class="weightResults"><b>Prediction error · lower is better</b>
    ${score('These 3',three,base[0])}${score('All 3,000',full,base[1])}
    <p>${comment}</p><div>${[.7,2].map(v=>`<button data-weight="${v}" aria-pressed="${w===v}">${v===.7?'Original · $700':'Try $2,000'}</button>`).join('')}</div></div>`,
  evidence:['How are these errors measured?',`<table class="wages"><caption>Pay in $k · miss = actual − guess</caption><thead><tr><th>Row</th><th>Actual</th><th>Guess</th><th>Miss</th></tr></thead><tbody>${split}</tbody></table>
  <p>Square each miss to keep high and low guesses from cancelling. Average those squares, then take the square root to get back to pay units. This is root mean squared error (RMSE).</p>
  <p>√((${guesses.map((v,i)=>'('+(y[i]-v).toFixed(2)+')²').join(' + ')}) / 3) ≈ $${three.toFixed(2)}k.</p>
  <p>We repeat this over all 3,000 original wages, including these three, before rounding. Both are training scores. The smaller set uses wages rounded to $10. A fresh test set would tell us more about new workers.</p>`],
  math:[`Row ${row} of X is [${age}, ${year}]. Its matching y is ${bars[1][1]}.`,
    `110.27 + ${w} × (${age} − 40) + 1.20 × (${year} − 2006) = ${fmt(bars[0][1],2)}.`,
    `ŷ = [${guesses.map(v=>fmt(v,2)).join(', ')}]. Here the residual is ${bars[1][1]} − ${fmt(bars[0][1],2)} = ${fmt(miss,2)}.`]
 }
}

function testDays({hits,training,correct,baseline,bars,actualUp},[rule,n]){
 const wins=hits.filter((hit,i)=>hit&&!actualUp[i]).length
 const losses=hits.filter((hit,i)=>!hit&&actualUp[i]).length
 const same=n-wins-losses
 const names=['Always Up','Reversal','QDA']
 const explain=['Guess Up every day, ignoring yesterday.',
  'At a 50% cutoff, guess Down after a rise and Up otherwise.',
  'QDA uses the size and sign of the last two changes.'][rule]
 const tags=hits.map((hit,i)=>rule&&hit===actualUp[i]?'same':hit?'gain':'loss')
 const legend=rule?
   `<span class="blueText">■ ${wins} gained</span>　<span class="redText">× ${losses} lost</span>　<span>▧ ${same} same guess</span>`:
   `<span class="blueText">■ ${correct} correct</span>　<span class="redText">× ${n-correct} wrong</span>`
 const help=rule?`Start with ${baseline} correct for Always Up. Add ${wins} days it missed and subtract ${losses} days it got right. ${names[rule]} gets ${correct} right. Gray days cancel out because both rules made the same guess.`:
   `There were ${baseline} Up days in this period. Always Up gets every one of those right and misses every Down day.`
 const lead=correct-baseline
 const signed=v=>v>0?'+'+v:String(v)
 // Keep the time and score scales fixed. Future outcomes stay out of the line.
 let diff=0
 const x=i=>31+i*303/252,y=d=>72-4.5*d
 const trace=hits.map((hit,i)=>{
  diff+=Number(hit)-Number(actualUp[i])
  return 'L'+x(i+1)+' '+y(diff)
 }).join('')
 const axis=label(14,y(10)+4,'+10')+label(14,y(0)+4,'0')+label(14,y(-4)+4,'−4')+
  [10,0,-4].map(d=>line(31,y(d),334,y(d),d===0?'#8a887d':'#e4e1d7')).join('')+
  [0,63,126,189,252].map(i=>label(x(i),107,i)).join('')
 const prefixes=[210,231,252].map(t=>t<=n?hits.slice(0,t).reduce((s,hit,i)=>s+Number(hit)-Number(actualUp[i]),0):null)
 const trend=rule?`<div class="leadChart"><div><b>Extra correct vs Always Up · ${n} days</b> <strong>${signed(lead)}</strong></div>`+
   svg(`After ${n} trading days, ${names[rule]} has ${signed(lead)} extra correct days compared with Always Up.`,axis+
    `<path d="M31 72${trace}" fill="none" stroke="${blue}" stroke-width="2" stroke-linejoin="round"/>
     <line class="dayLine" y1="6" y2="90" x1="31" x2="31" stroke="${ink}" stroke-dasharray="3 3"/><circle cx="${x(n)}" cy="${y(lead)}" r="4" fill="${red}"/><circle class="trackDay" cx="31" cy="72" r="4" fill="white" stroke="${ink}" stroke-width="2"/>`,112).replace('<svg ','<svg data-lead-map="" ')+
    `<p class="leadTextDay"></p><div class="leadCuts">${[210,231,252].map((t,i)=>`<button data-range="${t}" aria-pressed="${n===t}">${t} days<span>${prefixes[i]===null?'Extend':prefixes[i]===0?'Tied':Math.abs(prefixes[i])+(prefixes[i]>0?' ahead':' behind')}</span></button>`).join('')}</div></div>`:''
 const counts=rule?`${wins} gains, ${losses} losses, ${same} agreements`:`${correct} correct, ${n-correct} wrong`
 return {
  caption:'Smarket · 2005',
  summary:`${names[rule]} · ${correct} / ${n} correct · ${fmt(bars[1][1])}% accuracy`,
  body:headline(names[rule]+' · test accuracy',fmt(bars[1][1])+'%')+
   key(explain)+
   `<div class="daysGrid" role="img" aria-label="${counts}. Each row shows 21 trading days.">${hits.map((v,i)=>`<i class="${v?'hit':'miss'} ${tags[i]}" style="--i:${Math.floor(i/21)}" data-day="${i+1}"></i>`).join('')}</div>`+
   key(legend)+
   `<div class="inspectDay"><input type="range" aria-label="Inspect trading day" min="1" max="${n}" value="1"><span></span></div>`+trend,
  evidence:!rule?['Why does this baseline work?',`<p>${help} During training, it got 507 of 998 right (50.8%).</p>`]:['Compare with Always Up',
   `<p>${help}</p><table class="wages"><thead><tr><th>Period</th><th>Always Up</th><th>${names[rule]}</th></tr></thead><tbody>
   <tr><th>Train · 2001–04</th><td>50.8%</td><td>${fmt(bars[0][1])}%</td></tr>
   <tr><th>Test · 2005</th><td>${fmt(100*baseline/n)}%</td><td>${fmt(bars[1][1])}%</td></tr>
   </tbody></table>`],
  math:[`${training} ÷ 998 ≈ ${fmt(bars[0][1])}% right in 2001–04.`,
   `${correct} ÷ ${n} ≈ ${fmt(bars[1][1])}% right on the selected days in 2005.`,
   `(${wins} gains − ${losses} losses) ÷ ${n} × 100 ≈ ${fmt(100*(correct-baseline)/n)} percentage points.`]
 }
}

function clusters({points,rounds,labels},[k,reveal],frame,unused,selected=2){
 const index=Math.floor(frame/2),moving=frame%2===1
 const {centers,groups,next}=rounds[index],final=index===rounds.length-1
 const x=a=>195+a*2.25,y=b=>69-b*2.25
 const newCenters=moving?next:centers
 const nChanged=groups.filter((g,i)=>g!==rounds[index-1]?.groups[i]).length
 const status=final?'Settled · no changes':moving?'Move to each group’s mean':index?`${nChanged} switched groups`:'Join the closest center'
 const links=points.map(([a,b],i)=>{
  const [c,d]=newCenters[groups[i]]
  return line(x(a),y(b),x(c),y(d),colors[groups[i]],'opacity=".34"')
 }).join('')
 const dots=points.map(([a,b],i)=>`<circle data-probe="${i+1}" cx="${x(a)}" cy="${y(b)}" r="4.4" fill="${colors[groups[i]]}" stroke="#fffdf8" stroke-width=".9"/>`).join('')
 const diamonds=newCenters.map(([a,b],i)=>{
  const [c,d]=centers[i]
  const shift=moving?`style="--dx:${x(c)-x(a)}px;--dy:${y(d)-y(b)}px" class="shift"`:''
  return `<g ${shift}><path d="M${x(a)} ${y(b)-11}l11 11 -11 11 -11 -11z" fill="white" stroke="${colors[i]}" stroke-width="2.5"/>${label(x(a),y(b)+4,i+1,ink,11)}</g>`
 }).join('')
 const members=centers.map((_,i)=>groups.reduce((s,g)=>s+(g===i),0))
 const lists=reveal?centers.map((_,g)=>{
  const counts={}
  labels.forEach((t,i)=>{if(groups[i]===g)counts[t]=(counts[t]||0)+1})
  return `<p><b style="color:${colors[g]}">Group ${g+1}</b>　${Object.entries(counts).map(([t,n])=>t+' × '+n).join(', ')}</p>`
 }).join(''):''
 const i=selected-1,[px,py]=points[i],g=groups[i]
 const distances=newCenters.map(([a,b])=>Math.hypot(a-px,b-py))
 const nearest=distances.indexOf(Math.min(...distances))
 const [cx,cy]=newCenters[nearest],[ax,ay]=newCenters[g]
 const shift=nearest!==g
 const moved=index>0&&rounds[index-1].groups[i]!==g
 const ring=line(x(px),y(py),x(ax),y(ay),ink,'stroke-width="1.8"')+
  (shift?line(x(px),y(py),x(cx),y(cy),ink,'stroke-width="2" stroke-dasharray="4 3"'):'')+
  `<circle cx="${x(px)}" cy="${y(py)}" r="8" fill="none" stroke="white" stroke-width="4"/><circle cx="${x(px)}" cy="${y(py)}" r="8" fill="none" stroke="${ink}" stroke-width="2"/>`
 const detail=shift?`Group ${nearest+1} is now closer (${fmt(distances[nearest],2)} vs ${fmt(distances[g],2)}). Press → to switch.`:
  moved&&!moving?`Switched from group ${rounds[index-1].groups[i]+1} to ${g+1}.`:
  `Group ${g+1} is closest.`
 const name='Sample '+selected+(reveal?' · '+labels[i]:'')+' · Group '+(g+1)
 const [a,b]=rounds[0].next[0]
 const compare=distances.map((d,j)=>`<span class="${j===nearest?'closest':''}">G${j+1}<b>${fmt(d,2)}</b></span>`).join('')
 const math=`Distance from sample ${selected} to center ${nearest+1} ≈ √((${fmt(px,2)} − (${fmt(cx,2)}))² + (${fmt(py,2)} − (${fmt(cy,2)}))²) ≈ ${fmt(distances[nearest],2)}. Rounded coordinates.`
 return {
  caption:'NCI60 · 64 cell lines',
  summary:`Round ${index+1} · ${status}`,
  body:`<div class="round"><b>Round ${index+1} of ${rounds.length}</b> ${status}</div>`+
   svg('K-means on two PCA coordinates. '+status+'. Group sizes '+members.join(', '),links+dots+diamonds+`<g pointer-events="none">${ring}</g>`,220)+
   `<div class="groupCounts">${members.map((n,i)=>`<button type="button" data-probe="${groups.indexOf(i)+1}" style="color:${colors[i]}" aria-pressed="${i===g}" aria-label="G${i+1} · ${n} samples. Inspect group ${i+1}">G${i+1} · <b>${n}</b></button>`).join('')}</div>`+
   key('◇ Center　● Sample　·　G1 = group 1 and its size')+
   `<div class="cellFollow"><b>${name}</b> (${members[g]} samples) · ${detail}</div><div class="sampleRange"><span>1</span>Slide to inspect a sample<span>64</span></div>`,
  probe:{name:'Inspect cell sample',min:1,max:points.length,value:selected,description:name+'. '+detail},
  evidence:['Compare distances to all '+k+' centers',`<div class="centerGaps">${compare}</div><p>${math}</p><p>Distances use only the two map coordinates. They retain about 18% of the variation across 6,830 measurements.</p>`],
  labels:lists,
  math:['6,830 gene readings per cell line → 2 coordinates per dot. K-means sees only these two numbers.',
   math,
   `In round 1, group 1 averages ${fmt(a)} horizontally and ${fmt(b)} vertically. All centers stop moving in round ${rounds.length}.`]
 }
}

// Label inspection must keep the current K and pause at exactly the same frame.
clusters.trial=(data,[k])=>({values:[k,1],why:`Revealing types keeps all ${k} groups unchanged at this step. A dot can still switch when a center moves. Only the two map coordinates decide which group it joins.`})
const examples=window.lessonCharts?.({blue,red,green,ink,fmt,label,line,svg,headline,key})||{
 'wage-regression':[wage,'',['Rise','Fall']],
 'market-classification':[market,'', ['Up','Down']],
 'gene-expression-clustering':[clusters,'If we reveal the recorded types, will any dots change groups?', ['Yes','No'],1,[4,1],'We only peek at labels after K-means has finished. They never enter its distance calculation.'],
 'rows-and-features':[matrix,'From the starting values, will setting the age weight to zero make row 2’s guess rise or fall?', ['Rise','Fall'],0,[2,0],'Row 2 is younger than 40. Removing the original $11.2k subtraction raises the prediction.'],
 'testing-on-future-days':[testDays,'Across all of 2005, does Reversal beat Always Up?', ['Yes','No'],1,[1,252],'Reversal gains 70 correct days but loses 71. It finishes one behind Always Up.']
}
window.introLesson=(root,{q,apply})=>{
 if(!examples[root.id])return
 const [draw,prompt,answers,correct,values,why]=examples[root.id]
 const isMap=draw===clusters, playback=isMap||draw.playback
 const replayLabel=playback?.label||'K-means step'
 const view=document.createElement('div')
 view.className='introView'
 view.innerHTML=`<div class="picture"></div>${playback?`<div class="transport">
  <button data-move="-1" aria-label="Previous ${replayLabel}">←</button>
  <button class="playMap">Play</button><button data-move="1" aria-label="Next ${replayLabel}">→</button></div>
  <div class="groupLabels"></div>`:''}`
 q('#visual').before(view)
 const evidence=document.createElement('details')
 evidence.className='chartMath'
 evidence.innerHTML='<summary></summary><div></div>'
 view.append(evidence)
 const challenge=document.createElement('div')
 challenge.className='prediction'
 challenge.innerHTML=`<b>Predict first · optional</b> <span>${prompt}</span><div>${answers.map(t=>`<button aria-pressed="false">${t}</button>`).join('')}</div><p role="status"></p>`
 q('#roomControls').after(challenge)
 const choices=challenge.querySelectorAll('button'),feedback=challenge.querySelector('p')
 // Per-question snapshot. It lives only as long as the current experiment.
 const compare=document.createElement('div')
 compare.className='answerCompare'
 compare.hidden=true
 compare.innerHTML='<div class="answerChange" role="status"></div><div class="compareKeys"><button type="button">My settings</button><button type="button">Worked example</button><button type="button">Go to chart</button></div>'
 challenge.after(compare)
 const [mine,example,inspect]=compare.querySelectorAll('button')
 let snapshot,solved
 function capture(){
  const fields=Array.from(root.querySelectorAll('.knob')).map(el=>({
   label:el.querySelector('.pathFlex').firstElementChild.textContent,
   value:el.querySelector('button[aria-pressed="true"]')?.textContent??el.querySelector('output').textContent
  }))
  return {params:params.slice(),fields,day,frame,probeValue}
 }
 function clearCompare(){
  if(!snapshot)return
  snapshot=solved=null
  compare.hidden=true
  feedback.hidden=false
 }
 function displayCompare(active){
  if(!snapshot||!solved)return
  const changes=solved.fields.flatMap((field,i)=>{
   const prev=snapshot.fields[i]
   return field.value===prev.value?[]:[field.label+' · '+(active?prev.value+' → '+field.value:prev.value)]
  })
  if(!changes.length){compare.hidden=true;return}
  compare.hidden=false
  mine.setAttribute('aria-pressed',!active)
  example.setAttribute('aria-pressed',active)
  feedback.hidden=!active
  const message=compare.querySelector('.answerChange')
  message.replaceChildren()
  const title=document.createElement('b')
  title.textContent=active?'Changed for this example':'Your settings restored'
  message.append(title)
  for(const text of changes){
   const line=document.createElement('span')
   line.textContent=text
   message.append(line)
  }
 }
 function finishCompare(){
  if(!snapshot)return
  solved=capture()
  displayCompare(true)
 }
 function switchTo(active){
  const choice=active?solved:snapshot
  if(!choice)return
  stopWidening()
  replay?.stop()
  pause()
  probeValue=choice.probeValue
  day=choice.day
  view.classList.add('adjusting')
  apply(choice.params)
  if(playback){
   pause()
   frame=Math.min(last,choice.frame)
   render()
  }
  displayCompare(active)
 }
 mine.onclick=()=>switchTo(false)
 example.onclick=()=>switchTo(true)
 inspect.onclick=()=>{
  const chart=q('.experiment')
  chart.tabIndex=-1
  chart.focus({preventScroll:true})
  chart.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'})
 }
 let marketQuestion,weightQuestion,daysQuestion,currentTrial
 function askDays(){
  const [rule,n]=params
  const other=rule===1?2:1,name=other===1?'Reversal':'QDA'
  daysQuestion={other,n,name}
  challenge.querySelector('span').textContent=`Over the first ${n} trading days of 2005, would ${name} get more days right than Always Up? A tie counts as no.`
 }
 function answerDays(i){
  const {other,n,name}=daysQuestion
  apply([other,n])
  const won=data.hits.filter((hit,j)=>hit&&!data.actualUp[j]).length
  const lost=data.hits.filter((hit,j)=>!hit&&data.actualUp[j]).length
  const result=won===lost?'ties':won>lost?'leads by '+(won-lost):'trails by '+(lost-won)
  feedback.textContent=(i===(won>lost?0:1)?'Right. ':'Look again. ')+
   `${name} gains ${won} and loses ${lost}, so it ${result} after ${n} days. ${other===1?'Compare 210, 231 and 252 days.':'Decide the test period before looking at results.'}`
 }
 function askWeight(){
  const [row,w]=params
  const age=data.X[row-1][0]
  const target=w===0 ? .7 : 0
  const delta=(age-40)*(target-w)
  weightQuestion={row,age,target,delta,w}
  challenge.querySelector('span').textContent=`Keep row ${row}. If we change the age weight from $${Math.round(w*1000)} to $${Math.round(target*1000)}, will its predicted pay rise or fall?`
 }
 function answerWeight(i){
  const {row,age,target,delta,w}=weightQuestion
  const rise=delta>0
  apply([row,target])
  feedback.textContent=(rise===(i===0)?'Right. ':'Look again. ')+
   `At ${age}, we are ${Math.abs(age-40)} years ${age<40?'below':'above'} 40. The age adjustment goes from ${fmt((age-40)*w,2)} to ${fmt((age-40)*target,2)} thousand dollars. The prediction ${rise?'rises':'falls'} by $${fmt(Math.abs(delta),2)}k.`
 }
 function askMarket(){
  const [rose,cutoff]=params
  const target=data.percent>=cutoff?55:45
  const up=data.percent>=target
  marketQuestion={rose,target,up}
  challenge.querySelector('span').textContent=`Keep the highlighted row. If the cutoff ${target>cutoff?'rises':'falls'} to ${target}%, what will we predict?`
 }
 function answerMarket(i){
  const {rose,target,up}=marketQuestion
  const previous=params[1]
  apply([rose,target])
  const mark=q('.cutMark')
  if(previous!==target&&!motion.matches&&mark?.animate){
   mark.animate([{transform:'translateX('+3.2*(previous-target)+'px)'},{transform:'translateX(0)'}],{duration:500,easing:'ease-out'})
  }
  feedback.textContent=(up===(i===0)?'Right. ':'Look again. ')+
   `The same ${fmt(data.percent)}% ${up?'clears':'falls short of'} ${target}%. The guess is ${data.prediction}. Only the cutoff changed.`
 }
 let wageQuestion,widening
 function askWage(){
  const [age,start]=params
  const {rows,count,guess,total}=data
  const direction=start<=5?1:-1
  // Avoid asking for a change too small to see at the displayed precision.
  for(const distance of [5,4,3,2,1,6,7,8,9,10]){
   const end=start+distance*direction
   if(end<0||end>10)continue
   const band=rows.filter(([a])=>Math.abs(a-age)<=end)
   const n=band.reduce((s,r)=>s+r[1],0),sum=band.reduce((s,r)=>s+r[2],0)
   if(!n||fmt(sum/n)===fmt(guess))continue
   const up=sum/n>guess
   const change=Math.abs(n-count)
   const groupMean=(sum-total)/(n-count)
   const span=Math.max(18,age-end)+'–'+Math.min(80,age+end)
   const workers=n=>n===1?'1 worker':n+' workers'
   const hint=count?`${direction>0?'Add':'Remove'} ${workers(change)} averaging $${fmt(groupMean)}k.`:'Replace the all-ages fallback with nearby workers.'
   const prompt=`Keep age ${age}. ${hint} Will $${fmt(guess)}k rise or fall for ages ${span}?`
   const why=`It ${up?'rises':'falls'} to $${fmt(sum/n)}k for ${workers(n)}. `+
    (!count?'We now have people near this age.':direction>0?
     `The extra wages average ${up?'more':'less'} than $${fmt(guess)}k, pulling the prediction ${up?'up':'down'}.`:
     `Removing wages that average ${up?'less':'more'} than $${fmt(guess)}k shifts the remaining average ${up?'up':'down'}.`)
   challenge.querySelector('span').textContent=prompt
   wageQuestion={age,start,end,direction,up,why}
   return
  }
 }
 function finishWage(){
  stopWidening()
  apply([wageQuestion.age,wageQuestion.end])
  feedback.textContent=wageQuestion.reply
  finishCompare()
 }
 function answerWage(i){
  const trial=wageQuestion
  trial.reply=(trial.up===(i===0)?'Right. ':'Look again. ')+trial.why
  if(motion.matches)return finishWage()
  view.classList.add('adjusting')
  let radius=trial.start
  q('#experimentSeat').setAttribute('aria-busy','true')
  apply([trial.age,radius])
  feedback.textContent='Watch the shaded band '+(trial.direction>0?'widen':'narrow')+' around age '+trial.age+'.'
  widening=setInterval(()=>{
   radius+=trial.direction
   if(radius===trial.end)finishWage()
   else apply([trial.age,radius])
  },420)
 }
 function stopWidening(){
  if(!widening)return
  clearInterval(widening)
  widening=null
  q('#experimentSeat').removeAttribute('aria-busy')
 }
 if(draw===wage){
  // Stop immediately, even if a pointer lands on the existing slider value.
  const interrupt=()=>{
   if(!widening)return
   stopWidening()
   clearCompare()
   feedback.textContent=''
   choices.forEach(b=>b.setAttribute('aria-pressed','false'))
   askWage()
  }
  root.addEventListener('pointerdown',e=>{if(!challenge.contains(e.target))interrupt()})
  root.addEventListener('keydown',e=>{
   if(/^(Arrow|Home|End|Page)/.test(e.key))interrupt()
  })
  motion.addEventListener('change',()=>{
   if(widening&&motion.matches)finishWage()
  })
 }
 choices.forEach((btn,i)=>btn.onclick=()=>{
  // Inspecting another car, day or playback frame need not move a model
  // slider. A new attempt from My settings must start from that inspection.
  if(!snapshot||mine.getAttribute('aria-pressed')==='true')snapshot=capture()
  compare.hidden=true
  feedback.hidden=false
  replay?.stop()
  if(draw.seek)probeValue=draw.keepSelection&&probe&&!probe.hidden?probe.valueAsNumber:undefined
  stopWidening()
  choices.forEach(b=>b.setAttribute('aria-pressed',String(btn===b)))
  if(draw===market){answerMarket(i);return finishCompare()}
  if(draw===wage)return answerWage(i)
  if(draw===matrix){answerWeight(i);return finishCompare()}
  if(draw===testDays){answerDays(i);return finishCompare()}
  if(isMap)holdMap=true
  const trial=currentTrial||draw.trial?.(data,params)
  const reply=(i===(trial?.correct??correct)?'Right. ':'Look again. ')+(trial?.why??why)
  view.classList.remove('adjusting')
  apply(trial?.values??values)
  feedback.textContent=reply
  finishCompare()
 })
 const maths=[...root.querySelectorAll('.mathPart')].map(p=>p.appendChild(document.createElement('output')))
 const mobile=document.createElement('div')
 mobile.className='selectionSummary'
 mobile.setAttribute('aria-hidden','true')
 q('#roomControls').before(mobile)
 const play=q('.playMap')
 let probe,probeValue,holdMap=false,probePanel
 function inspectFold(e){
  const btn=e.target.closest('[data-income-fold]')
  if(!btn)return
  const pos=+btn.dataset.incomeFold
  const k=btn.dataset.size
  if(pos!==3)q('.modeChoices').children[pos].click()
  const slider=q('.knob input')
  slider.value=k
  slider.dispatchEvent(new Event('input'))
  q('[data-income-fold="'+pos+'"]').focus({preventScroll:true})
 }
 q('#roomReset').addEventListener('click',()=>{probeValue=undefined;holdMap=false})
 let day=1
 function inspectDay(number){
  const slider=q('.inspectDay input')
  day=Math.min(number,data.hits.length)
  slider.value=day
  q('.daysGrid .inspected')?.classList.remove('inspected')
  const dot=q('[data-day="'+day+'"]')
  dot.classList.add('inspected')
  const actual=data.actualUp[day-1],hit=data.hits[day-1]
  const outcome=params[0]?(hit===actual?(hit?'both right':'both wrong'):hit?'gain':'loss'):(hit?'correct':'wrong')
  const text='Day '+day+' · guessed '+(hit===actual?'Up':'Down')+' · actual '+(actual?'Up':'Down')+' · '+outcome
  const marker=q('.trackDay')
  let extra=''
  if(marker){
   const lead=data.hits.slice(0,day).reduce((s,hit,i)=>s+Number(hit)-Number(data.actualUp[i]),0)
   marker.setAttribute('cx',31+day*303/252)
   marker.setAttribute('cy',72-4.5*lead)
   for(const key of ['x1','x2'])q('.dayLine').setAttribute(key,31+day*303/252)
   q('.leadTextDay').textContent=`Day ${day} · ${lead===0?'tied':Math.abs(lead)+' correct '+(Math.abs(lead)===1?'day':'days')+(lead>0?' ahead':' behind')}. Select a point to inspect it.`
   extra=' · running difference '+(lead>0?'+':'')+lead
  }
  q('.inspectDay span').textContent=text+extra
  slider.setAttribute('aria-valuetext',text+extra)
 }
 if(draw===testDays)q('#roomReset').addEventListener('click',()=>{day=1})
 let data,params,stage,step,frame=0,last=0,timer,visible=false,auto=false
 function resetAnswer(){
  clearCompare()
  currentTrial=null
  feedback.textContent=''
  choices.forEach(b=>b.setAttribute('aria-pressed','false'))
 }
 const replay=draw.mount?.({root,view,apply:inputs=>{
  resetAnswer()
  apply(inputs)
 },motion,inputs:()=>params,stage:()=>stage})
 // The standard buttons and range controls remain the keyboard equivalents.
 if(isMap){
  // The chapter builds its segmented controls after this view mounts.
  root.addEventListener('click',e=>{if(e.target.closest('.modeChoices'))holdMap=true},true)
  const switcher=document.createElement('button')
  switcher.className='mapSwitch'
  switcher.textContent='Find a dot about to switch →'
  switcher.onclick=()=>{
   for(let j=1;j<data.rounds.length;j++){
    const position=data.rounds[j].groups.findIndex((g,i)=>g!==data.rounds[j-1].groups[i])
    if(position<0)continue
    probeValue=position+1
    pause()
    frame=2*j-1
    render()
    break
   }
  }
  q('.transport').after(switcher)
 }
 q('.picture').onclick=e=>{
  if(isMap&&e.target.closest('svg')&&!e.target.closest('[data-probe]')){
   const plot=e.target.closest('svg')
   const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(plot.getScreenCTM().inverse())
   const dots=Array.from(plot.querySelectorAll('circle[data-probe]'))
   const ds=dots.map(d=>Math.hypot(pt.x-d.cx.baseVal.value,pt.y-d.cy.baseVal.value))
   const min=Math.min(...ds)
   if(min<=15){
    probe.value=dots[ds.indexOf(min)].dataset.probe
    probe.dispatchEvent(new Event('input'))
   }
   return
  }
  const preset=e.target.closest('button[data-weight]')
  if(preset){
   const slider=q('.knob input[type=range]')
   slider.value=preset.dataset.weight
   slider.dispatchEvent(new Event('input'))
   q('button[data-weight="'+preset.dataset.weight+'"]').focus({preventScroll:true})
   return
  }
  const point=e.target.closest('[data-probe]')
  if(point?.tagName==='BUTTON'){
   if(isMap)pause()
   probeValue=Number(point.dataset.probe)
   render()
   q('button[data-probe="'+probeValue+'"]')?.focus({preventScroll:true})
   return
  }
  if(point&&probe){
   probe.value=point.dataset.probe
   probe.dispatchEvent(new Event('input'))
   return
  }
  const timeline=e.target.closest('svg[data-lead-map]')
  if(timeline){
   const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(timeline.getScreenCTM().inverse())
   inspectDay(Math.max(1,Math.round((pt.x-31)*252/303)))
   return
  }
  const cell=e.target.closest('[data-day]')
  if(cell){inspectDay(+cell.dataset.day);return}
  const controlPlot=e.target.closest('svg[data-pca-angle],svg[data-tree-cut]')
  if(controlPlot){
   const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(controlPlot.getScreenCTM().inverse())
   const slider=q('.knob input')
   if(controlPlot.hasAttribute('data-pca-angle')){
    if(Math.hypot(pt.x-182,pt.y-117)<4)return
    slider.value=(Math.atan2(117-pt.y,pt.x-182)*180/Math.PI+180)%180
   }else{
    if(pt.y>198)return
    slider.value=70+(197-pt.y)/2.8
   }
   slider.dispatchEvent(new Event('input'))
   return
  }
  const scenario=e.target.closest('button[data-scenario]')
  if(scenario&&draw.scenarios){
   const id=scenario.dataset.scenario
   const scenarioValue=draw.scenarios[id]
   if(!scenarioValue)return
   const next=typeof scenarioValue==='function'?scenarioValue(params):{values:scenarioValue}
   replay?.stop()
   resetAnswer()
   if(next.probe!==undefined)probeValue=next.probe
   apply(next.values)
   q('button[data-scenario="'+id+'"]')?.focus({preventScroll:true})
   return
  }
  const pick=e.target.closest('[data-pick]')
  if(pick)q('.modeChoices').children[Number(pick.dataset.pick)-(draw===matrix?1:0)].click()
  const range=e.target.closest('[data-range]')
  if(range){
   const slider=q('.knob input')
   const button=range.tagName==='BUTTON'
   const value=range.dataset.range
   if(draw===testDays)day=+value
   slider.value=value
   slider.dispatchEvent(new Event('input'))
   if(button)q('button[data-range="'+value+'"]')?.focus({preventScroll:true})
  }
  const map=e.target.closest('svg[data-market-map],svg[data-pair-map],svg[data-kernel-map]')
  if(map){
   const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(map.getScreenCTM().inverse())
   const market=map.hasAttribute('data-market-map')
   if(pt.x<80||pt.x>(market?296:280)||pt.y<(market?17:20)||pt.y>(market?233:220))return
   const controls=q('.knobs').querySelectorAll('input')
   if(map.hasAttribute('data-kernel-map')){
    controls[0].value=-4+(pt.x-80)*6/200
    controls[0].dispatchEvent(new Event('input'))
    return
   }
   controls[0].value=market?(pt.x-188)/36:(pt.x-80)/40
   controls[1].value=market?(125-pt.y)/36:(220-pt.y)/40
   view.classList.add('adjusting')
   resetAnswer()
   apply(Array.from(controls,s=>s.valueAsNumber))
   return
  }
  if(draw!==wage){
   const plot=e.target.closest('svg[data-span]')
   if(!plot)return
   const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(plot.getScreenCTM().inverse())
   if(pt.x<30||pt.x>351||pt.y>190)return
   const slider=q('.knob input')
   slider.value=Number(plot.dataset.span)*(pt.x-36)/308
   slider.dispatchEvent(new Event('input'))
   return
  }
  const plot=e.target.closest('svg')
  if(!plot)return
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(plot.getScreenCTM().inverse())
  if(pt.x<35||pt.x>356)return
  const slider=q('.knob input')
  slider.value=Math.round((pt.x-41)/5+18)
  slider.dispatchEvent(new Event('input'))
 }
 function render(){
  const screen=draw(data,params,isMap?frame:step,frame,probeValue,q('.classroom').lessonExample)
  // Keep this range mounted while the picture updates so dragging and
  // keyboard focus survive. It inspects the fit without changing its inputs.
  if(screen.probe){
   const {name,min,max,value,description}=screen.probe
   if(!probe){
    probe=document.createElement('input')
    probe.type='range'
    probe.className='chartProbe'
    probe.oninput=()=>{
     probeValue=probe.valueAsNumber
     if(isMap)pause()
     if(draw.seek){
      pause()
      frame=draw.seek(data,probeValue)
     }
     render()
    }
    q('.picture').after(probe)
   }
   Object.assign(probe,{min,max,value})
   probe.setAttribute('aria-label',name)
   probe.setAttribute('aria-valuetext',description)
  }
  if(probe)probe.hidden=!screen.probe
  if(screen.afterProbe){
   if(!probePanel){
    probePanel=document.createElement('div')
    probePanel.onclick=inspectFold
    probe.after(probePanel)
   }
   probePanel.innerHTML=screen.afterProbe
  }
  mobile.textContent=screen.summary
  evidence.hidden=!screen.evidence
  if(screen.evidence){
   evidence.firstChild.textContent=screen.evidence[0]
   evidence.lastChild.innerHTML=screen.evidence[1]
  }
  q('#roomCaption').textContent=screen.caption
  const previous=draw.animate&&!motion.matches?q('.picture').firstElementChild:null
  q('.picture').innerHTML=screen.body
  if(previous)draw.animate(previous,q('.picture').firstElementChild)
  if(draw===testDays){
   inspectDay(day)
   q('.inspectDay input').oninput=e=>inspectDay(e.target.valueAsNumber)
  }
  maths.forEach((el,i)=>{if(el.textContent!==screen.math[i])el.textContent=screen.math[i]})
  let result=screen.detail||data.result
  if(playback){
   if(isMap)q('.groupLabels').innerHTML=screen.labels
   play.parentElement.hidden=last===0||(!isMap&&step>=0)
   play.textContent=timer?'Pause':frame===last?'Replay':'Play'
   for(const b of view.querySelectorAll('[data-move]'))b.disabled=b.dataset.move==='1'?frame===last:frame===0
   if(!playback.last&&frame<last&&step<0)result=screen.summary+'. '+(frame%2?'Now compare distances again.':'Next, each diamond moves to the average position of its dots.')
  }else if(draw===wage&&step===0)result='Ignoring age gives everyone the same prediction. The flat line is our starting point.'
  if(q('#readingResult').textContent!==result)q('#readingResult').textContent=result
 }
 function pause(){
  clearInterval(timer)
  timer=null
  auto=false
 }
 function start(){
  pause()
  if(draw.seek)probeValue=undefined
  if(frame===last)frame=0
  timer=setInterval(()=>{
   if(++frame>=last)pause()
   render()
  },typeof playback.delay==='function'?playback.delay(last):playback.delay||1100)
  render()
 }
 if(playback){
  play.onclick=()=>{if(timer){pause();render()}else start()}
  for(const b of view.querySelectorAll('[data-move]'))b.onclick=()=>{
   pause()
   if(draw.seek)probeValue=undefined
   frame=Math.min(last,Math.max(0,frame+Number(b.dataset.move)))
   render()
  }
 }
 const observer=new IntersectionObserver(entries=>{
  visible=entries.at(-1).intersectionRatio>=.28
  view.classList.toggle('watching',visible)
  replay?.visibility(visible)
  if(!visible&&timer){pause();auto=true;render()}
  if(visible&&auto)start()
 },{threshold:[0,.28]})
 observer.observe(q('.experiment'))
 return {
  stage(name){
   if(stage&&stage!==name)replay?.stop()
   if(widening)finishWage()
   pause();view.classList.remove('adjusting');view.hidden=name==='code';stage=name
  },
  touched(){resetAnswer();replay?.stop();stopWidening();marketQuestion=null;wageQuestion=null;weightQuestion=null;daysQuestion=null;view.classList.add('adjusting')},
  paint(out,inputs,tab,part){
   pause()
   data=out;params=inputs;step=tab==='derive'?part:-1
   replay?.update()
   if(draw.question&&!currentTrial){
    currentTrial=draw.question(data,params,q('.classroom').lessonExample)
    challenge.querySelector('span').textContent=currentTrial.prompt
   }
   if(draw===market&&!marketQuestion)askMarket()
   if(draw===matrix&&!weightQuestion)askWeight()
   if(draw===testDays&&!daysQuestion)askDays()
   if(draw===wage&&!wageQuestion)askWage()
   if(playback){
    last=playback.last?playback.last(out):out.rounds.length*2-(isMap?2:1)
    const follow=stage==='explore'&&draw.seek&&probeValue!==undefined
    if(isMap&&holdMap){
     holdMap=false
     frame=Math.min(frame,last)
     render()
     return
    }
    auto=!follow&&last>0&&stage==='explore'&&(!isMap||!inputs[1])&&!motion.matches
    frame=follow?draw.seek(data,probeValue):auto?0:isMap?(step===1?0:last):(step===0||step===1?Math.min(step,last):last)
    if(auto&&visible){start();return}
   }
   render()
  }
 }
}
})()
