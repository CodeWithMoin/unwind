// Calculations on held-out predictions and controlled sampling examples.

 function selectionProof(_,stage){
  const source=[
   'Thought experiment · Each row is one possible validation result. The fresh test score is an expectation over many tests.',
   'Illustration · Dashed line at 90% shows the true accuracy. Blue shows the expected winning validation score.',
   'Each model still gets 88% or 92% equally often. “Above mid” compares the higher score to the midpoint of that row.'
  ][stage]
  const pairs=[[88,88],[88,92],[92,88],[92,92]]
  const bonus=v=>stage===1?v/2:2*(1-v/100)
  function draw(v){
   if(!stage)return `<table class="proofLedger"><thead><tr><th>Case</th><th>A</th><th>B</th><th>Keep</th></tr></thead><tbody>${pairs.map(([a,b],i)=>
    `<tr><th>${i+1}</th><td>${a}%</td><td>${b}%</td><td class="${i<v?'emphasis':''}">${i<v?Math.max(a,b)+'%':'—'}</td></tr>`).join('')}</tbody></table>`
   if(stage===1){
    const x=s=>33+s*29,y=s=>119-17*s
    return figureSvg(155,trace([[33,y(0)],[323,y(0)]],colors[1],true)+trace([[33,y(0)],[323,y(5)]],colors[0])+
     spot(x(v),y(bonus(v)),colors[0],6)+labelAt(30,19,'Winner’s accuracy','start')+labelAt(323,19,'95%')+labelAt(30,106,'90%')+
     labelAt(33,145,0)+labelAt(178,145,'Swing in points')+labelAt(323,145,10))
   }
   return `<table class="proofLedger"><thead><tr><th>A / B</th><th>Chance</th><th>Keep</th><th>Above mid</th></tr></thead><tbody>${pairs.map(([a,b])=>
    `<tr><th>${a} / ${b}</th><td>${number((a===b?v:100-v)/2,1)}%</td><td>${Math.max(a,b)}%</td><td class="${a!==b?'emphasis':''}">+${Math.abs(b-a)/2} pts</td></tr>`).join('')}</tbody></table>`
  }
  function render(v){
   if(!stage){
    const winners=pairs.slice(0,v).map(([a,b])=>Math.max(a,b))
    return {display:v+' of 4',values:[['Validation',number(total(winners)/v,2)+'%'],['Test avg.','90%']],
     hint:v===4?'The higher validation score averages (88 + 92 + 92 + 92) ÷ 4 = 91%. Either choice still averages 90% on fresh data.':'Keep including cases. Only one of the four gives 88% to both models.'}
   }
   const b=bonus(v)
   const hint=stage===1?
    `${90-v}% vs ${90+v}% gives a ${2*v}-point gap. ${v?'Half the cases have that gap, and half are ties. Average upward bias = '+v+' ÷ 2.':'There is no room to win by luck.'}`:
    `92 beats the midpoint of 90 by 2 points. The scores differ ${100-v}% of the time. The average bias is 2 × ${number((100-v)/100,2)} = ${number(b,2)} points. ${v===100?'The scores always tie here.':'Use untouched data to grade the chosen model.'}`
   return {display:stage===1?'±'+v+' pts':v+'%',values:[['Bias (pts)',number(b,2)],['Validation',number(90+b,2)+'%'],['Test avg.','90%']],hint}
  }
  return {source,draw,render,duration:stage?null:3000}
 }

 function riskProof(mpg,stage){
  const mu=total(mpg)/3,noise=total(mpg.map(t=>(t-mu)**2))/3,bias=(19-mu)**2
  const blend=(y,w)=>19+w*(y-19)
  const mse=(n,w)=>noise+bias*(1-w)**2+w*w*noise/n
  const best=n=>bias/(bias+noise/n)
  const source=[
   'Auto · The three values are equally likely in this experiment. The average squared gap is the noise floor in mpg².',
   'The next car (column) can follow any training draw (row), even the same value again. Squaring an mpg gap gives mpg². Blue marks misses of 2 mpg or more.',
   'Expected squared error in mpg². Farther right means more weight on the sample mean. The dot marks the minimum. The three options share the same noise floor.'
  ][stage]
  function draw(v){
   if(!stage){
    const x=t=>37+(t-18)*71.5
    return figureSvg(134,labelAt(180,16,'True mean '+number(mu,2)+' mpg')+
     trace([[x(mu),23],[x(mu),121]],'var(--fg)',true)+mpg.map((y,i)=>{
      const c=i+1===v?colors[1]:colors[0],h=41+34*i
      return trace([[x(y),h],[x(mu),h]],c)+spot(x(y),h,c,i+1===v?7:5)+labelAt(x(y)+(y<mu?-10:10),h+5,y,y<mu?'end':'start')
     }).join(''))
   }
   if(stage===1){
    return `<table class="proofLedger"><thead><tr><th>Fit → guess</th>${mpg.map(t=>`<th>${t}</th>`).join('')}</tr></thead><tbody>${mpg.map(y=>{
     const p=blend(y,v/100)
     return `<tr><th>${y} → ${number(p,2)}</th>${mpg.map(t=>`<td class="${(p-t)**2>=4?'emphasis':''}">${number((p-t)**2,2)}</td>`).join('')}</tr>`
    }).join('')}</tbody></table>`
   }
   const x=w=>27+w*306,y=m=>119-30*(m-noise)
   return figureSvg(159,labelAt(20,17,'Squared error','start')+labelAt(336,17,'5.78','end')+
    trace([[27,y(noise)],[333,y(noise)]],colors[1],true)+
    trace(Array.from({length:101},(_,i)=>[x(i/100),y(mse(v,i/100))]),colors[0])+
    spot(x(best(v)),y(mse(v,best(v))),colors[0],6)+labelAt(27,148,'19 mpg','start')+labelAt(333,148,'Training mean','end'))
  }
  function render(v){
   if(!stage){
    const gap=mpg[v-1]-mu
    return {display:mpg[v-1]+' mpg',values:[['Gap',number(gap,2)],['Gap²',number(gap*gap,2)],['Noise',number(noise,2)]],
     hint:`The next car gets ${mpg[v-1]} mpg. Its squared gap is just one possibility. Average all three squared gaps to get 26/9 ≈ 2.89.`}
   }
   if(stage===1){
    const w=v/100,b=bias*(1-w)**2,s=noise*w*w
    return {display:v+'%',values:[['Bias²',number(b,3)],['Fit variance',number(s,3)],['Noise',number(noise,3)]],
     hint:`Top right · (22 − ${number(blend(18,w),2)})² ≈ ${number((22-blend(18,w))**2,2)}.\nAverage of all nine cells ≈ ${number(mse(1,w),3)} mpg². ${!v?'Read down a column. Different training cars give identical guesses.':v===100?'The diagonal is perfect. What if the next car differs?':'Try 13% to minimize average error to the nearest percent.'}`}
   }
   const w=best(v)
   return {display:v,values:[['Fixed 19',number(mse(v,0),3)],['Best blend',number(mse(v,w),3)],['Mean only',number(mse(v,1),3)]],
    hint:`Use ${percent(w)} of the sample mean and ${percent(1-w)} of 19. ${v<7?'With so few draws, 19 beats the sample mean.':'Now the sample mean beats 19.'} The dashed line is the noise floor.`}
  }
  return {source,draw,render,choices:stage===0?['18 mpg','19 mpg','22 mpg']:null,duration:stage?null:2400}
 }

 function metricProof(mpg,stage){
  const mean=total(mpg)/3,rss=c=>total(mpg.map(y=>(y-c)**2)),base=rss(mean)
  const snap=v=>v===19.67?mean:v
  const errs=v=>mpg.map(y=>Math.abs(y-v))
  const source=[
   'Illustrative edit · Only 22 mpg is the actual third value. Squared error favors the mean. Absolute error favors the median.',
   'Auto · Blue is the total squared error in mpg². The dashed line is the smallest possible total. At 19.67 we snap to the exact mean, 59/3.',
   'Auto · Absolute gaps in mpg. The change column shows the effect on each gap of moving right by 0.1 mpg.'
  ][stage]
  function draw(v){
   if(!stage){
    const x=y=>24+(y-18)*14,avg=(37+v)/3
    return figureSvg(153,trace([[24,47],[332,47]],'#ada99e')+
     [18,19,v].map((t,i)=>spot(x(t),47,i===2?colors[1]:'var(--fg)',5)+labelAt(x(t),i===1?70:30,t)).join('')+
     [19,avg].map((t,i)=>{
      const h=96+i*35
      return trace([[x(t),78],[x(t),h]],colors[i],true)+spot(x(t),h,colors[i],6)+
       trace([[x(t)+7,h],[170,h]],colors[i])+labelAt(180,h+5,(i?'Mean ':'Median ')+number(t,2),'start')
     }).join(''))
   }
   if(stage===1){
    const x=t=>27+(t-17)*51,y=t=>116-2.65*(t-base)
    return figureSvg(152,labelAt(30,18,'Sum of squares','start')+
     trace([[27,y(base)],[333,y(base)]],colors[1],true)+
     trace(Array.from({length:121},(_,i)=>17+i/20).map(t=>[x(t),y(rss(t))]),colors[0])+
     spot(x(snap(v)),y(rss(snap(v))),colors[0],6)+labelAt(27,145,17)+labelAt(163,145,'Mean')+labelAt(333,145,23))
   }
   const next=errs(v+.1)
   return `<table class="proofLedger"><thead><tr><th>Car</th><th>${number(v,1)}</th><th>${number(v+.1,1)}</th><th>Change</th></tr></thead><tbody>${errs(v).map((a,i)=>`<tr><th>${mpg[i]} mpg</th><td>${number(a,1)}</td><td>${number(next[i],1)}</td><td class="${next[i]<a?'emphasis':''}">${next[i]<a?'−':'+'}0.1</td></tr>`).join('')}</tbody></table>`
  }
  function render(v){
   if(!stage){
    const avg=(37+v)/3
    return {display:v+' mpg',values:[['Last car moves','+'+(v-22)],['Mean moves','+'+number(avg-mean,2)],['Median moves','0']],
     hint:`(18 + 19 + ${v}) ÷ 3 ≈ ${number(avg,2)}. The mean takes a third of the change. The middle reading stays at 19.`}
   }
   if(stage===1){
    const t=snap(v),extra=rss(t)-base
    return {display:t===v?number(t,2):'59/3 ≈ 19.67',values:[['Minimum',number(base,3)],['Extra',number(extra,extra<.01&&extra>0?4:3)],['RMSE',number(Math.sqrt(rss(t)/3),3)]],
     hint:t===mean?'Extra cost is zero. Divide the minimum by 3 and take the square root for the lowest RMSE.':`Extra cost = 3 × (${number(t,2)} − 59/3)² ≈ ${number(rss(t)-base,4)}. ${t<mean?'Move right.':'Move left.'}`}
   }
   const old=total(errs(v)),next=total(errs(v+.1))
   const shrink=mpg.filter(t=>v<t).length
   return {display:number(v,1)+' mpg',values:[['Old sum',number(old,1)],['New sum',number(next,1)],['New MAE',number(next/3,3)]],
    hint:`Smaller gaps · ${shrink} of 3. The total ${next<old?'falls':'rises'} by ${number(Math.abs(next-old),1)} mpg. ${v===19?'Moving from 18.9 to 19 helped. Moving past 19 hurts.':'Try 18.9 and then 19.'}`}
  }
  return {source,draw,render}
 }

 function alarmProof([positive,negative],stage){
  const source=[
   'Illustration · Correct decisions cost zero. A risk of 20% means 20 expected defaults in 100, with actual counts free to vary.',
   'Default · Grid of 21 cutoffs in steps of 5 points. Costs use observed outcomes. Ties go to the larger cutoff. False alarms still cost 1.',
   'Default · Each dot is a rule. Blue fits the limit, gray exceeds it. The dashed line is capacity. The plot zooms to 0–165 reviews.'
  ][stage]
  const options=Array.from({length:21},(_,i)=>{
   const caught=total(positive.slice(i)),falseCount=total(negative.slice(i))
   return {threshold:i*5,n:caught+falseCount,fp:falseCount,fn:79-caught}
  })
  function best(c,cap=2000){
   return options.filter(r=>r.n<=cap).map(r=>({...r,cost:r.fp+c*r.fn})).reduce((a,b)=>a.cost<b.cost?a:b)
  }
  function draw(v){
   if(!stage){
    const x=t=>26+3.08*t,y=a=>138-a*.29
    return `<div class="proofKey"><span>Review all</span><span>Review none</span></div>`+
     figureSvg(172,labelAt(26,21,'Cost','start')+labelAt(330,15,'400','end')+
      trace([[26,y(100)],[334,y(0)]],colors[0])+trace([[26,y(0)],[334,y(400)]],colors[1],true)+
      trace([[x(v),y(Math.max(100-v,v*4))],[x(v),141]],'var(--fg)',true)+
      spot(x(v),y(100-v),colors[0],7)+spot(x(v),y(v*4),colors[1],4)+
      labelAt(26,164,'0%')+labelAt(180,164,'Default risk')+labelAt(334,164,'100%'))
   }
   if(stage===1){
    const {threshold}=best(v)
    const rows=options.filter(r=>[threshold,20,50].includes(r.threshold))
    return `<table class="proofLedger"><thead><tr><th>Cutoff</th><th>False alarms</th><th>Misses</th><th>Cost</th></tr></thead><tbody>${rows.map(r=>
     `<tr><th>${r.threshold}%</th><td>${r.fp}</td><td>${r.fn}</td><td class="${r.threshold===threshold?'emphasis':''}">${r.fp+v*r.fn}</td></tr>`).join('')}</tbody></table>`
   }
   const x=n=>34+1.81*n,y=c=>137-.51*(c-200)
   const win=best(5,v)
   return figureSvg(173,labelAt(5,17,'Cost','start')+labelAt(29,41,400,'end')+labelAt(29,140,200,'end')+
    trace([[x(v),20],[x(v),139]],colors[1],true)+
    options.filter(r=>r.n<=165).map(r=>spot(x(r.n),y(r.fp+5*r.fn),r.n>v?'#a5a297':colors[0],r.threshold===win.threshold?8:4)).join('')+
    labelAt(x(0),160,0)+labelAt(x(82),160,'Reviews')+labelAt(x(165),160,165))
  }
  function render(v){
   if(!stage)return {display:v+'%',values:[['Review all',100-v],['Review none',4*v]],
    hint:`Reviewing costs 1 × ${100-v} false alarms. Skipping costs 4 × ${v} misses. ${v===20?'Both cost 80. Try 21%.':v>20?'Reviewing costs less.':'Skipping costs less.'}`}
   const {threshold,n,fp,fn,cost}=stage===1?best(v):best(5,v)
   if(stage===1)return {display:v+' units',values:[['Theory',percent(1/(v+1),2)],['Best on grid',threshold+'%'],['Cost',cost]],
    hint:`Theory · 1 ÷ (1 + ${v}). On these cards, ${fp} false alarms + ${fn} misses × ${v} = ${cost}. Only selected rows shown. Sampling noise, score calibration and grid spacing can all affect the winner.`}
   const next=options.filter(r=>r.n>n).at(-1)
   const band=`Scores ${next.threshold}% to below ${next.threshold+5}% add ${fn-next.fn} defaults and ${next.fp-fp} false alarms. ${next.n} reviews ${next.n>v?'exceed capacity.':'would raise total cost.'}`
   return {display:v+' slots',values:[['Cutoff',threshold+'%'],['Reviews',n],['Cost',cost]],
    hint:`${fp} false alarms + ${fn} misses × 5 = ${cost}.\n${band}\n${v<133?'The cheapest rule needs 133 reviews.':'The 15% rule fits. Check it on fresh cards.'}`}
  }
  return {source,draw,render}
 }

 function calibrateProof(_,stage){
  const source=[
   'Brier loss · Square the gap between the forecast and 1 (default) or 0 (repayment). Multiply by each outcome’s chance. Add both shares. Lower is better.',
   'Illustration · The dashed curve scores a forecast that always tells the truth. The solid curve keeps reporting 80%.',
   'Illustration · Bars show the chance of exactly that many defaults at 60% risk. Use the observed rate as the forecast. Compare average Brier losses below.'
  ][stage]
  const score=(p,q)=>p*(1-q)**2+(1-p)*q*q
  const chances=[1,10,45,120,210,252,210,120,45,10,1].map((c,i)=>c*.6**i*.4**(10-i))
  function draw(v){
   if(!stage){
    const q=v/100
    return `<table class="proofLedger"><thead><tr><th>Outcome</th><th>Chance</th><th>Gap²</th><th>Share of loss</th></tr></thead><tbody>${['Default','Repaid'].map((name,i)=>{
     const w=i ? .4 : .6,loss=i?q*q:(1-q)**2
     return `<tr><th>${name}</th><td>${percent(w,0)}</td><td>${number(loss,3)}</td><td class="emphasis">${number(w*loss,4)}</td></tr>`
    }).join('')}</tbody></table>`
   }
   if(stage===1){
    const x=t=>30+300*t,y=s=>130-170*s,p=v/100
    const lines=[t=>score(t,.8),t=>score(t,t)]
    return `<div class="proofKey"><span>Report 80%</span><span>Report truth</span></div>`+
     figureSvg(162,lines.map((fn,i)=>trace(Array.from({length:101},(_,j)=>[x(j/100),y(fn(j/100))]),colors[i],i===1)).join('')+
      trace(lines.map(fn=>[x(p),y(fn(p))]),'var(--fg)')+
      lines.map((fn,i)=>spot(x(p),y(fn(p)),colors[i],i?4:6)).join('')+
      labelAt(330,23,'Brier score','end')+labelAt(30,155,'0%')+labelAt(180,155,'True risk')+labelAt(330,155,'100%'))
   }
   return figureSvg(147,labelAt(7,16,'Probability of this count','start')+labelAt(351,16,percent(chances[v],3),'end')+
    chances.map((q,i)=>`<rect x="${12+31*i}" y="${116-q*325}" width="23" height="${q*325}" fill="${i===v?colors[1]:'#adc2dc'}"/>`+
     labelAt(23+31*i,138,i===v?'['+i+']':i)).join(''))
  }
  function render(v){
   const p=stage===1?v/100:.6,q=!stage?v/100:stage===1 ? .8 : v/10
   const truthful=score(p,p),risk=score(p,q),extra=(p-q)**2
   if(stage===2)return {display:v+' of 10',values:[['Observed',percent(q,0)],['Loss on 10',number(score(q,q),2)],['Fresh loss',number(risk,2)]],
    hint:`This count occurs with probability ${percent(chances[v],3)}. ${v===6?'The sample fraction matches the truth.':v===10?'A 100% forecast fits all ten. It costs 1 per repayment on fresh data. Forecasting 60% cuts expected loss from 0.40 to 0.24.':'Reporting 60% instead gives 0.24 on fresh cards on average.'}`}
   return {display:v+'%',values:[['Best loss',number(truthful,4)],['Your loss',number(risk,4)],['Extra loss',number(extra,4)]],
    hint:(!stage?`${number(.6*(1-q)**2,4)} + ${number(.4*q*q,4)} ≈ ${number(risk,4)}. `:'')+
     `Extra loss = (${number(q,2)} − ${number(p,2)})² = ${number(extra,4)}. ${p===q?'The forecast matches the true risk.':stage?'Try a true rate of 80%.':'Try reporting 60%.'}`}
  }
  return {source,draw,render,duration:stage===2?3200:null}
 }

 function repairProof(_,stage){
  const source=[
   'Illustrative A/B test · Each rate divides clicks by the number of visitors counted in that row. The complete rows include everyone assigned.',
   'Illustration · Approximate 95% intervals for the true change, using independent groups. The dashed line is no difference. Units are percentage points.',
   'Illustration · 2,200 independent households per page. Assume equal click probabilities and correlation within each home. Dashed marker · no change. Approximate 95% intervals in percentage points.'
  ][stage]
  const se=(n,rho)=>100*Math.sqrt((.09*.91+.08*.92)*(1+4*rho)/n)
  const error=v=>stage===1?se(v,0):se(11000,v)
  function draw(v){
   if(!stage)return `<table class="proofLedger"><thead><tr><th>Page</th><th>Clicks</th><th>People</th><th>Rate</th></tr></thead><tbody>${[['Old',88,1100],['New log',90,900],['New full',90+v,1100]].map(([name,c,n],i)=>
    `<tr><th>${name}</th><td>${c}</td><td>${number(n)}</td><td class="${i===2?'emphasis':''}">${percent(c/n,2)}</td></tr>`).join('')}</tbody></table>`
   const x=t=>180+53*(t-1)
   return figureSvg(158,
    [se(stage===1?1100:11000,0),error(v)].map((s,i)=>{
     const y=47+i*61,k=1.96*s,c=colors[i]
     return trace([[x(0),y-11],[x(0),y+16]],'var(--fg)',true)+labelAt(180,y-20,stage===1?number(i?v:1100)+' per page':i?'Account for households':'Assume independence')+
      trace([[x(1-k),y],[x(1+k),y]],c)+spot(x(1),y,c,6)+
      [1-k,1+k].map(u=>trace([[x(u),y-7],[x(u),y+7]],c)).join('')
    }).join('')+
    [-2,-1,0,1,2,3,4].map(i=>labelAt(x(i),147,i>0?'+'+i:i)).join(''))
  }
  function render(v){
   if(!stage){
    const gain=100*(90+v-88)/1100
    return {display:v,values:[['Reported gain','2 pts'],['Corrected',number(gain,2)+' pts']],
     hint:`The repaired count is ${90+v} versus 88. ${v===20?'20 clicks among the 200 mean exactly 10% in both parts of the log.':v<20?'The incomplete report overstated the gain. Try 20 clicks.':'The incomplete report understated the gain.'}`}
   }
   const s=error(v),lo=1-1.96*s,hi=1+1.96*s
   const hint=(stage===1?'1 ± 1.96 × '+number(s,3)+' percentage points. ':
    `Variance grows by a factor of 1 + 4 × ${number(v,2)} = ${number(1+4*v,2)}. ${v===1?'Each household now contributes one independent response. ':''}`)+
    (lo<=0?'The interval includes zero. A loss remains plausible.':'The interval is above zero under these assumptions.')
   return {display:stage===1?number(v):number(v,2),values:[['Std. error',number(s,3)],['Lower',number(lo,3)],['Upper',number(hi,3)]],hint}
  }
  return {source,draw,render}
 }
 const evaluationFigures={'randomized-experiments':repairProof,'probability-calibration':calibrateProof,'thresholds-roc-and-precision-recall':alarmProof,'regression-metrics':metricProof,'bias-variance-and-learning-curves':riskProof,'cross-validation-and-tuning':selectionProof,}
