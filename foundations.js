// ISL Chapter 2. Each picture and its math are computed from the untouched lesson result.
window.lessonCharts=({blue,red,ink,fmt,label,line,svg,headline,key})=>{
const dot=(x,y,c,r=4,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="2"/>`
const number=n=>Number(n.toFixed(1)).toLocaleString('en-US')
const short=n=>String(Number(n.toPrecision(3)))
const grid=(ticks,y,format=v=>v)=>ticks.map(v=>line(39,y(v),347,y(v))+label(18,y(v)+4,format(v))).join('')
// First record and exact sales-bin counts by TV range in Advertising.csv.
// Keep raw budgets and units separate from the thousands used in the chart.
const examples=[[2,44500,10400],[7,57500,11800],[8,120200,13200],[4,151500,18500],[1,230100,22100],[18,281400,24400]]
const bins=[[3,26,7,0,0,0],[0,16,17,1,0,0],[0,0,21,10,0,0],[0,0,15,13,4,0],[0,0,13,16,13,1],[0,0,5,6,8,5]]
function sales({rows,n,total,met,average,rate,guess},[band,binary],step){
 const [id,tv,actual]=examples[band],data=bins[band]
 const classify=step===2||step!==0&&step!==1&&!!binary
 const y=v=>163-v*(classify?1.45:5.8),x=i=>61+52*i
 const values=rows.map(([count,sum,yes])=>classify?100*yes/count:sum/count)
 const range='$'+50*band+'k to under $'+50*(band+1)+'k'
 const summary=classify?fmt(rate)+'% hit target':number(Math.round(average))+' units'
 const bands=svg('TV budget in thousands versus '+(classify?'percentage reaching target':'average sales in thousands')+'. '+summary,
   grid(classify?[0,25,50,75,100]:[0,5,10,15,20,25],y,v=>v+(classify?'%':'k'))+
   values.map((v,i)=>`<g class="unfold" style="--i:${i}" data-range="${i}">
    <rect x="${x(i)-22}" y="9" width="44" height="154" fill="${i===band?'#fae0cc':'transparent'}"/>
    ${line(x(i),y(0),x(i),y(v),i===band?red:blue,'stroke-width="2"')}
    ${dot(x(i),y(v),i===band?red:blue,i===band?6:4)}
    ${label(x(i),step===0&&i===band?y(v)+19:y(v)-12,fmt(v)+(classify?'%':'k'),i===band?red:ink)}
    ${label(x(i),179,50*i+'+',i===band?red:ink)}</g>`).join('')+
   (classify?line(39,y(50),347,y(50),ink,'stroke-dasharray="4 4" pointer-events="none"'):'')+
   (step===0?dot(x(band)+12,y(actual/1000),'white',5,ink):''),186)
 const tally=svg('Counts of markets by units sold. '+met+' of '+n+' reached 15,000.',
   data.map((count,j)=>{
    const y=17+j*25
    return `<g class="unfold" style="--i:${j}">${label(43,y+5,j*5+'k–&lt;'+(j+1)*5+'k',ink,15)}
     ${Array.from({length:count},(_,i)=>dot(94+i*8.4,y,j>=3?blue:'#a39e90',3.4)).join('')}
     ${label(335,y+5,count,j>=3?blue:ink,15)}</g>`
   }).join('')+line(5,79.5,348,79.5,ink,'stroke-dasharray="4 3"'),159)
 const stageNote=step===0?`○ Market ${id} sold ${number(actual)} units. The solid dot is its group’s mean.`:
  step===1?`${number(total*1000)} units ÷ ${n} markets ≈ ${summary} per market.`:
  step===2?'Units sold · each dot is one market. Blue dots reached 15,000.':
  classify?'TV budget in $k · dashed line is the 50% cutoff':'TV budget in $k · each range spans $50k'
 return {
  caption:'Advertising · 200 markets',
  summary:range+' → '+summary,
  body:headline(step===0?'Market '+id+' sales':n+' markets',step===0?number(actual)+' units':summary)+
   (step===2?tally:bands)+key(stageNote),
  evidence:['Look inside the selected range',
   `<p>${range} in TV spending. Each dot below represents one market. Blue marks sales of 15,000 units or more.</p>`+
   (step===2?'':tally)+
   `<p>${met} of ${n} markets met the target. That is ${fmt(rate)}%, so at a 50% cutoff we predict “${guess}”. A large sale lifts the average but still counts as only one Yes.</p>
    <p>Market ${id} spent $${number(tv)} and sold ${number(actual)} units. The group average predicts ${number(Math.round(average))} units. This row helped form the average, so its miss is a training error.</p>`],
  detail:step===0?`Market ${id} spent $${number(tv)} on TV and sold ${number(actual)} units. The other ${n-1} markets in this band had similar budgets.`:
    step===1?'The average uses every sale in this band. It estimates the number of units for a similar market.':
    step===2?`Count the blue dots. ${met} of ${n} met the target, so the predicted answer is ${guess}.`:null,
  math:[`Market ${id} · X = $${number(tv)}, Y = ${number(actual)} units. This budget falls in the ${range} group.`,
   `${number(total*1000)} units ÷ ${n} markets ≈ ${number(Math.round(average))} units per market.`,
   `${met} ÷ ${n} ≈ ${fmt(rate)}%. At a 50% cutoff → ${guess}.`]
 }
}
function income({income,train,validation,fitted,neighborsByPerson,folds,bars,sweep},[k,offset],step,frame,person=5){
 const [learn,test]=bars.map(a=>a[1])
 const y=v=>174-v*1.84,x=i=>37+i*10.6
 const at=person-1,q=validation[at],near=neighborsByPerson[at],guess=fitted[q],observed=income[q]
 const square=(observed-guess)**2,cv=folds.reduce((a,b)=>a+b,0)/3
 const detail=`Person ${q+1} · guess ${fmt(guess,2)} · actual ${observed} · miss² ${fmt(square,2)}`
 // Consecutive blocks of K training rows exchange one member exactly
 // halfway between the departing and entering rows. At a tie, keep the left.
 const mean=start=>train.slice(start,start+k).reduce((s,i)=>s+income[i],0)/k
 let stairs='M'+x(0)+' '+y(mean(0))
 for(let i=0;i<train.length-k;i++)stairs+=' H'+x((train[i]+train[i+k])/2)+' V'+y(mean(i+1))
 stairs+=' H'+x(29)
 const pickNeighbors=step===0,showOne=step===1
 const hints=['Blue marks the incomes used for the ringed person.','The thick red gap is one miss. Square its length.','Average the ten squared gaps for validation MSE.']
 const total=test*10
 const rows=sweep.map(scores=>[...scores,scores.reduce((a,b)=>a+b,0)/3])
 const best=[0,1,2,3].map(col=>rows.reduce((a,b,i)=>b[col]<rows[a][col]?i:a,0))
 const selected=(k-1)/2
 const labels=['1, 4, 7…','2, 5, 8…','3, 6, 9…','Mean']
 const overview=`<div class="foldCompare">
  <div><strong>Which K predicts best?</strong><span>Lower error wins</span></div>
  <p>Hide 10 people at a time. For each split we try K = 1, 3, …, 19. Select a winner to see its predictions.</p>
  <div class="incomeFolds">${best.map((j,i)=>`<button type="button" data-income-fold="${i}" data-size="${2*j+1}" aria-pressed="${j===selected&&(i===3||i===offset)}">
    <small>${labels[i]}</small><b>K = ${2*j+1}</b><span>${fmt(rows[j][i],2)}</span></button>`).join('')}</div>
  <p>${best[offset]===best[3]?'This split and the average agree. Try hiding a different set of people.':
    `This split favours K = ${2*best[offset]+1}. Across all three, K = ${2*best[3]+1} has the smallest mean error.`} The average uses each person once for validation.</p>
 </div>`
 const describe=`${k} nearest · ${near.map(i=>income[i]).join(' + ')}`
 return {
  caption:'Income · 30 simulated people',
  summary:`Training MSE ${fmt(learn,2)} · Validation MSE ${fmt(test,2)}`,
  probe:{name:'Inspect hidden person',min:1,max:10,value:person,description:detail},
  body:`<div class="scorePair errors"><span>Training MSE <b>${fmt(learn,2)}</b></span><span>Validation MSE <b>${fmt(test,2)}</b></span></div>`+
   svg('Predicted income by education. '+detail+'. '+describe,
    grid([10,30,50,70,90],y)+
    [10,13,16,19,22].map(v=>label(x((v-10)*29/12),186,v)).join('')+
    (pickNeighbors?near.map((i,j)=>`<g class="unfold" style="--i:${j}">${line(x(i),y(income[i]),x(q),y(guess),blue,'stroke-dasharray="3 3"')}</g>`).join(''):
    `<path class="sweep" pathLength="1" d="${stairs}" fill="none" stroke="${ink}" stroke-width="1.8"/>`)+
    train.map(i=>dot(x(i),y(income[i]),near.includes(i)||step===2?blue:'#91aac7',near.includes(i)?4.3:3)).join('')+
    validation.map((i,j)=>`<g data-probe="${j+1}" opacity="${(pickNeighbors||showOne)&&i!==q?.24:1}">
     ${pickNeighbors?'':line(x(i),y(fitted[i]),x(i),y(income[i]),red,'stroke-width="'+(i===q?3:1.7)+'"')}
     ${dot(x(i),y(income[i]),'white',3.7,red)}${dot(x(i),y(income[i]),'transparent',12)}</g>`).join('')+
    dot(x(q),y(observed),'none',8,ink)+
    (pickNeighbors?'':dot(x(q),y(guess),ink,3.5)),194)+
   key('Years of education · income on vertical axis<br><span class="blueText">● Training</span>　<span class="redText">○ Hidden</span>　'+(pickNeighbors?'┄ Neighbors':'━ KNN guess'))+
   (hints[step]?key(hints[step]):'')+
   `<div class="probeText"><b>Inspect hidden person ${person} of 10</b><br><span>${detail}</span></div>`,
  afterProbe:overview,
  evidence:['Trace the error and compare all three splits',
   `<p>${describe}. Divide their sum by ${k} to predict ${fmt(guess,2)}. For a tie, use the person with less education first.</p>
    <p>For person ${q+1}, the squared miss is about ${fmt(square,2)}. Across ten hidden people, the sum is ${fmt(total,2)}. Divide by 10 to get ${fmt(test,2)}.</p>
    <table class="wages"><caption>Hold out every third person · K = ${k}</caption>
     <thead><tr><th>First hidden row</th><th>Validation MSE</th></tr></thead><tbody>
     ${folds.map((error,i)=>`<tr class="${i===offset?'selected':''}"><th scope="row">${i+1}</th><td>${fmt(error,2)}</td></tr>`).join('')}
     </tbody></table>
    <p>Each person sits out once. The average of the three scores is <b>${fmt(cv,2)}</b>. This is three-fold cross-validation. If you use it to choose K, evaluate that choice on fresh data.</p>
    <table class="wages incomeGrid"><caption>Validation MSE · lowest in each column marked ✓</caption>
    <thead><tr><th>K</th><th>1, 4…</th><th>2, 5…</th><th>3, 6…</th><th>Mean</th></tr></thead>
    <tbody>${rows.map((scores,j)=>`<tr class="${j===selected?'activeK':''}"><th>${2*j+1}</th>${scores.map((s,i)=>`<td>${best[i]===j?'✓ ':''}${fmt(s,2)}</td>`).join('')}</tr>`).join('')}</tbody></table>`],
  math:[`The ring marks person ${q+1}. ${describe}.`,
    `Person ${q+1} at K = ${k}. Average ≈ ${fmt(guess,2)}. Squared error = (${observed} − ${fmt(guess,2)})² ≈ ${fmt(square,2)}.`,
    `Ten squared misses total ${fmt(total,2)}. Divide by 10 → ${fmt(test,2)} validation MSE.`]
 }
}
income.question=({sweep},[k,split])=>{
 const target=k===5?1:5,from=sweep[(k-1)/2][split],to=sweep[(target-1)/2][split]
 return {
  prompt:`Keep these ten people hidden. Will moving from K = ${k} to ${target} raise or lower validation error?`,
  values:[target,split],correct:to>from?0:1,
  why:`It ${to>from?'rises':'falls'} from ${fmt(from,2)} to ${fmt(to,2)}. ${target===1?'Each guess now rests on a single neighbor.':k===1?'Averaging several neighbors helps here, even though training error rises.':'Changing how many people we average changes the red gaps. Compare all three splits below.'}`
 }
}
function repeat({distribution,center,bars},[n,percent],step,frame,index){
 const [bias,variance,noise,risk]=bars.map(a=>a[1])
 const x=v=>49+(v-46)*36,y=p=>144-p*110
 const w=percent/100
 // At zero weight every sample maps to a single atom with probability 1.
 const buckets=percent?distribution:[[46,1]]
 const high=Math.min(index??Math.ceil(n/2),n)
 const sample=46+8*high/n,[guess,probability]=distribution[high]
 const chance=p=>p<.0001?'less than 0.01%':fmt(100*p,2)+'%'
 const description=`${high} of ${n} earn 54. Sample mean ${fmt(sample,2)}. Predict ${fmt(guess,2)}.`
 const axis=line(49,y(0),337,y(0))+
   [46,48,50,52,54].map(v=>label(x(v),161,v)).join('')+
   [0,.5,1].map(p=>line(49,y(p),337,y(p))+label(22,y(p)+4,(100*p)+'%')).join('')
 const truth=line(x(50),22,x(50),144,ink,'stroke-dasharray="3 3"')+label(x(50),14,'True mean 50')
 const plot=step===0?
   [46,54].map(v=>line(x(v),y(0),x(v),y(.5),blue,'stroke-width="16"')+
     line(x(v),70,x(50),70,red,'stroke-width="2"')+label((x(v)+x(50))/2,61,'4 away',red)).join(''):
   buckets.map(([v,p],i)=>`<g class="unfold" style="--i:${Math.min(i,8)}">${line(x(v),y(0),x(v),y(p),blue,`stroke-width="${percent?Math.min(18,190*w/n):18}"`)}</g>`).join('')+
   (step===1?line(x(center),48,x(50),48,red,'stroke-width="3"')+label(274,47,'Bias '+fmt(center-50,2),red):'')+
   line(x(center),25,x(center),144,red,'stroke-width="1.75"')+dot(x(center),144,red,4)+
   (step===1?'':dot(x(guess),y(percent?probability:1),'white',4,ink))
 const legend=step===0?'Each income has a 50% chance. Both miss 50 by 4.':
  step===1?'Red marks the average guess. The gap to 50 gives the bias.':
  'Blue bars show the chance of each prediction.<br><span class="redText">● Average across samples</span>　○ One sample'
 const text=step===0?'Next person’s income':'Average across samples'
 const selected=step!==0&&step!==1
 const lone=16*w*w
 return {
  caption:'Repeated samples · simulation',
  summary:`Expected error ${fmt(risk,2)} · Noise ${noise}`,
  probe:selected?{name:'People earning 54 in one sample',min:0,max:n,value:high,description}:null,
  body:headline(text,step===0?'46 or 54':fmt(center,2))+
   svg(step===0?'Two equally likely incomes, 46 and 54.':
    'Prediction probabilities. Mean '+fmt(center,2)+'. '+description,axis+truth+plot,168)+
   key(legend)+
   `<div class="dotProduct errors">${['Bias²','Variance','Noise','Total'].map((t,i)=>`<div style="--i:${i}" class="${[1,2,0][i]===step?'activePart':''}">${t}<b>${fmt(bars[i][1],3)}</b></div>`).join('')}</div>`+
   (selected?`<div class="probeText"><b>One sample · ${high} of ${n} earn 54</b><br>Mean ${fmt(sample,2)} → predict ${fmt(guess,2)} · mix chance ${chance(probability)}</div>`:''),
  evidence:['What changes with more people?',
   `<p>${n===1?`The two possible incomes give predictions of 46 and ${fmt(46+8*w,2)}. They are equally likely, so the average prediction is ${fmt(center,2)}. `:''}The sample has ${n-high} incomes of 46 and ${high} of 54. That mix occurs with probability ${chance(probability)}. We predict ${fmt(1-w,2)} × 46 + ${fmt(w,2)} × ${fmt(sample,2)} ≈ ${fmt(guess,2)}.</p>
   ${!percent?'<p>All mixes predict 46 because the weight is zero. That one prediction has a 100% chance.</p>':''}
   <table class="wages"><caption>Same weight · ${percent}%</caption>
   <thead><tr><th>People</th><th>Mean guess</th><th>Variance</th><th>Error</th></tr></thead><tbody>
   ${[...new Set([1,n,25])].map(size=>`<tr class="${n===size?'selected':''}"><th scope="row">${size}</th><td>${fmt(center,2)}</td><td>${fmt(lone/size,3)}</td><td>${fmt(noise+bias+lone/size,3)}</td></tr>`).join('')}
   </tbody></table><p>${w?'More people steady the sample average.':'Ignoring the sample leaves variance at zero.'} The average guess stays at ${fmt(center,2)}. The next person still earns 46 or 54, so noise remains 16.</p>`],
  math:['(46 − 50)² = (54 − 50)² = 16. Average noise = 16.',
    `Average prediction = ${fmt(center,2)}. Squared bias = (${fmt(center,2)} − 50)² ≈ ${fmt(bias,2)}.`,
    `Variance = ${w}² × 16 ÷ ${n} ≈ ${fmt(variance,3)}. Total ≈ ${fmt(bias,2)} + ${fmt(variance,3)} + ${noise} ≈ ${fmt(risk,3)}.`]
 }
}
function vote({labels,near,votes,blue:choice,p,bars},[x,k],step){
 const pos=v=>20+32*v
 const err=Math.round(bars[0][1]),best=Math.round(bars[1][1]),prob=Math.round(100*p)
 const share=votes/k*100
 const training=svg('Neighbors at '+near.join(', ')+'. Blue votes '+votes+'. Target position '+x+'.',
   line(20,81,340,81)+dot(pos(x),24,'white',8,ink)+
   near.map((i,j)=>`<g class="unfold" style="--i:${j}">${line(pos(x),32,pos(i),80,labels[i]?blue:red,'stroke-width="1.7"')}</g>`).join('')+
   labels.map((v,i)=>`<g data-range="${i}"><rect x="${pos(i)-16}" y="62" width="32" height="50" fill="transparent"/>${dot(pos(i),81,near.includes(i)?v?blue:red:'white',7,v?blue:red)}
    ${label(pos(i),104,i,i===x?ink:'#585851')}</g>`).join(''),112)
 const chance=svg('Chance of blue grows from 10 to 90 percent. At '+x+' it is '+prob+' percent.',
   line(20,106,340,106)+line(20,94,340,22,blue,'stroke-width="2"')+
   labels.map((_,i)=>`<g data-range="${i}">${line(pos(i),106,pos(i),94-7.2*i,i===x?ink:'#dbd9ce')}
    ${dot(pos(i),94-7.2*i,blue,i===x?6:3)}
    ${i===x?label(pos(i),Math.max(13,80-7.2*i),prob+'%',blue):''}
    ${label(pos(i),120,i)}<rect x="${pos(i)-15}" y="1" width="30" height="122" fill="transparent"/></g>`).join(''),127)
 const mistakes=svg('For 100 new dots here, expect '+(100-prob)+' mistakes guessing blue or '+prob+' guessing orange.',
   [100-prob,prob].map((v,i)=>{
    const y=20+i*39
    return label(57,y+5,i?'Guess orange':'Guess blue')+
      `<rect x="118" y="${y-8}" width="190" height="16" rx="3" fill="#eeeae0"/>
       <rect class="unfold" x="118" y="${y-8}" width="${1.9*v}" height="16" rx="3" fill="${i?blue:red}"/>`+
      label(334,y+5,v+'%',ink,14)
   }).join(''),78)
 const tie=prob===50
 const headlineText=step===0?'Chance of blue':step===1?'Lowest error':'Neighbor vote'
 const headlineValue=step===0?prob+'%':step===1?best+'%':choice?'Blue':'Orange'
 const row=(name,fraction)=>`<div class="voteBand"><div>${name}</div>
   <div class="splitBar voteShare" aria-hidden="true"><div style="width:${fraction}%"></div><div></div></div></div>`
 const showVotes=step!==0&&step!==1
 const bestRule=tie?'Both guesses miss equally often.':(prob>50?'Blue':'Orange')+' is more likely here.'
 return {
  caption:'Two colors · simulation',
  summary:`${votes}/${k} blue votes · ${prob}% true blue chance`,
  body:headline(headlineText,headlineValue)+
   (step===0?chance+key('Each step right adds 8 percentage points.'):
    step===1?mistakes+key('Errors per 100 new points on average. '+bestRule):training)+
   (showVotes?row(`<b>${votes} of ${k} votes blue</b> · ${fmt(share)}%`,share):'')+
   row(`<b>True chance at ${x}</b> · ${prob}% blue · ${100-prob}% orange`,prob)+
   (showVotes?`<div class="scorePair errors"><span>KNN error <b>${err}%</b></span><span>Bayes error <b>${best}%</b></span></div>`:''),
  evidence:['Why can the two percentages differ?',
   `<p>The filled dots are past examples. Only ${k} vote. The simulation sets the true chance of blue to 10% + 8% × ${x} = ${prob}%. Changing K leaves that chance alone.</p>
   <p>${bestRule} If we guess blue, only orange points are mistakes (${100-prob}%). If we guess orange, only blue points are mistakes (${prob}%).</p>
   <p>With equal costs the smaller error, ${best}%, is unavoidable here. ${err===best?'The vote already reaches that minimum.':'The vote adds '+(err-best)+' extra mistakes per 100 new points on average.'}</p>`],
  math:[`10% + ${x} × 8% = ${prob}% blue.`,
   `Guess blue → ${100-prob}% wrong. Guess orange → ${prob}% wrong. Minimum = ${best}%.`,
   `Blue votes = ${votes}/${k} ≈ ${fmt(share)}%. Guess ${choice?'blue':'orange'} → ${err}% wrong here.`]
 }
}
// Keep each row's ten coordinates fixed as the learner adds or removes filters.
function sampleBox(seed,d,w){
 let state=seed
 const next=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)+.5)/4294967296
 const paths=['','',''],counts=Array(d+1).fill(0)
 for(let i=0;i<1000;i++){
  const a=next(),b=next()
  let matched=0
  for(let j=0;j<10;j++){
   const v=j===0?a:j===1?b:next()
   if(matched===j&&Math.abs(v-.5)<=w/2)matched++
  }
  for(let j=0;j<=Math.min(d,matched);j++)counts[j]++
  const tag=matched>=d?2:matched>=2?1:0
  paths[tag]+=`M${(36+288*a).toFixed(2)} ${(135-125*b).toFixed(2)}h.01`
 }
 return {paths,counts}
}
function dimensions({count,probability,bars},[d,percent],step,frame,seed=1){
 const w=percent/100,p=probability>99.9&&w<1?'>99.9':short(probability)
 const {paths,counts}=sampleBox(seed,d,w),found=counts[d],needed=bars[1][1]
 const summary=`${short(count)} expected · ${found} in sample ${seed}`
 const scatter=svg(summary+'. Horizontal position is feature one. Vertical position is feature two.',
  `<rect x="36" y="10" width="288" height="125" rx="2" fill="#f5f3eb"/>
   <rect x="${180-144*w}" y="${d===1?10:72.5-62.5*w}" width="${288*w}" height="${d===1?125:125*w}" fill="#e3ecf7" stroke="${blue}"/>`+
   paths.map((path,i)=>path?`<path data-pool="${i}" d="${path}" fill="none" stroke="${['#bdbbb1',red,blue][i]}" stroke-width="${[2,2.6,3.6][i]}" stroke-linecap="round"/>`:'').join('')+
   [0,.5,1].map(t=>label(36+288*t,152,t)+(t===.5?'':label(18,139-125*t,t))).join('')+
   label(180,171,'Feature 1 →')+`<text transform="translate(16 72) rotate(-90)" text-anchor="middle" font-size="11" fill="${ink}">Feature 2</text>`,177)
 const cascade=svg('Starting from 1000, each condition keeps '+percent+' percent on average, leaving '+short(count),
   Array.from({length:d+1},(_,i)=>{
    const n=1000*w**i,y=17+i*20
    return `<g class="unfold" style="--i:${i}">${label(28,y+4,i?'After '+i:'Start')}
     <rect x="62" y="${y-5}" width="200" height="10" rx="2" fill="#e9e8df"/>
     <rect x="62" y="${y-5}" width="${n/5}" height="10" rx="2" fill="${i===d?red:blue}"/>
     ${label(311,y+4,short(n),i===d?red:ink)}</g>`
   }).join(''),Math.max(65,32+20*d))
 const bands=svg('Interval widths. Your width '+percent+' percent. For ten matches on average '+fmt(needed,2)+' percent.',
  [percent,needed].map((v,i)=>`<g class="unfold" style="--i:${i}">
   ${label(180,18+60*i,(i?'For ten on average · ':'Your width · ')+fmt(v,2)+'%')}
   <rect x="30" y="${27+60*i}" width="300" height="20" rx="3" fill="#ebe8df"/>
   <rect x="${180-1.5*v}" y="${27+60*i}" width="${3*v}" height="20" fill="${i?red:blue}"/></g>`).join(''),117)
 const mapKey=d===1?'Only horizontal position matters.':d===2?'Match both coordinates inside the box.':
   `Of ${counts[2]} in this box, ${counts[2]-found} fail a later check (orange).`
 const explanation=`<p>Each of the ${d} selected features must be between ${fmt(.5-w/2,3)} and ${fmt(.5+w/2,3)}. The plot shows the first two coordinates. Each row has 10 independent features, all uniform from 0 to 1.</p>`
 return {
  caption:'1,000 simulated points',
  summary,
  probe:step===1||step===2?null:{name:'Simulated sample',min:1,max:20,value:seed,description:summary},
  body:headline('Expected matches',short(count))+
   (step===1?cascade:step===2?bands:scatter+key(`<span class="blueText">● ${d===1?'Blue falls inside the band.':'Blue passes all '+d+' checks.'}</span> ${mapKey}`)+
    `<div class="probeText"><b>Sample ${seed} of 20 · ${found} ${found===1?'match':'matches'}</b></div>`)+
   (step===1?key(`Chance of at least one match · ${p}%`):''),
  evidence:['Where did the other points go?',
   explanation+`<table class="wages"><caption>Sample ${seed} · survivors after each check</caption>
    <thead><tr><th>Features</th><th>Expected</th><th>Observed</th></tr></thead><tbody>
     ${counts.map((v,i)=>`<tr class="${i===d?'selected':''}"><th scope="row">${i}</th><td>${short(1000*w**i)}</td><td>${v}</td></tr>`).join('')}
    </tbody></table>
    <p>The chance that a fresh sample has at least one match is ${p}%. The expected count is an average across samples, so it can be fractional.</p>
    <p>Each sample uses its number as a random seed. Changing the width or adding a feature keeps those same 1,000 points.</p>`],
  math:[`Fraction = ${w}^${d} ≈ ${short(w**d)}.`,
    `1,000 × ${short(w**d)} ≈ ${short(count)}. Chance of any match = 1 − (1 − ${w}^${d})^1000. Here that is ${p}%.`,
    `Width = (10 ÷ 1,000)^(1/${d}) ≈ ${fmt(needed,2)}%.`]
 }
}
// Keep the learner's dataset and change a single setting for each prediction.
sales.question=({n,average,met},[band,binary])=>{
 const mean=number(Math.round(average))
 const range=band?'$'+band*50+'k to under $'+(band+1)*50+'k':'under $50k'
 return {
  prompt:binary?`With the same ${n} markets, does a count of ${met} reaching 15,000 tell you their exact average sales?`:
   `Does the average of ${mean} units alone tell you whether most of these markets reached 15,000?`,
  values:[band,1-binary],correct:1,
  why:binary?`The count ignores how far each market was above or below the target. Adding all sales and dividing by ${n} gives about ${mean} units.`:
   `The average loses the individual counts. In the TV range ${range}, we counted ${met} Yes answers out of ${n}. ${met*2>n?'A majority reached the target.':'Fewer than half reached the target.'}`
 }
}
repeat.question=({bars},[n,percent],run)=>{
 const target=n<25?25:1
 const after=run(target,percent)
 return {
  prompt:`Keep the weight at ${percent}%. If the sample changes from ${n} to ${target} people, does the new person’s own noise shrink?`,
  values:[target,percent],correct:1,
  why:`Their income is still 4 away from 50 in either direction. Noise stays at 4² = 16. ${percent?`The variance of the fitted guesses changes from ${short(bars[1][1])} to ${short(after.bars[1][1])}.`:'With zero weight on the sample, every fit predicts 46. Even fit variance stays at zero.'}`
 }
}
vote.question=({},[position,k],run)=>{
 const target=k===1?3:1
 const {blue,p,votes,bars}=run(position,target)
 const optimal=Math.abs(bars[0][1]-bars[1][1])<1e-9
 return {
  prompt:`At position ${position}, if K changes to ${target}, will the vote have the lowest possible error here?`,
  values:[position,target],correct:optimal?0:1,
  why:`${votes} of ${target} vote blue. The model picks ${blue?'blue':'orange'}. The true chance of blue is ${Math.round(100*p)}%. ${p===.5?'Either guess has the same risk.':optimal?'This picks the more likely color.':'The opposite color is more likely.'} Error is ${fmt(bars[0][1])}% against a best possible ${fmt(bars[1][1])}%.`
 }
}
dimensions.question=({},[d,w],run)=>{
 const target=d===5?10:5
 const {count,probability}=run(target,w)
 const rate=probability>99.99?'above 99.99%':probability<.01?'below 0.01%':'about '+fmt(probability,2)+'%'
 return {
  prompt:`Keep ${w}% width and use ${target} features. Is at least one match guaranteed among 1,000 points?`,
  values:[target,w],correct:w===100?0:1,
  why:w===100?'Every band covers the whole feature. All 1,000 points pass every check.':
   `We expect ${short(count)} matches on average. The chance of at least one is ${rate}. Whenever a band excludes part of a feature, all the points could miss it.`
 }
}
return {
 'prediction-and-inference':[sales,'Does an average of 15,881 units prove most markets reached 15,000?',['Yes','No'],1,[3,1],'A few very large sales could lift the average. In this $150k–$200k range we counted 17 Yes answers out of 32. That count tells us a majority reached the target.'],
 'overfitting':[income,'With the original split, will going from K = 1 to 5 raise or lower validation error?',['Raise','Lower'],1,[5,1],'It falls from 37.5 to 21.75. Averaging several neighbors helps even though training error goes up.'],
 'bias-variance-and-noise':[repeat,'With full weight on 25 people, does the noise shrink?',['Yes','No'],1,[25,100],'The guesses become more stable. The next income is still 4 away from 50 either way.'],
 'bayes-error':[vote,'At position 6 with K = 1, is the vote the best guess?',['Yes','No'],1,[6,1],'The nearest dot is orange. Blue has a 58% chance here, so orange is the less likely answer.'],
 'nearest-neighbors':[dimensions,'At 20% width and five features, is even one match guaranteed?',['Yes','No'],1,[5,20],'Only 0.32 matches on average. The chance of getting at least one is about 27%.']
}
}
