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
 const evaluationFigures={'bias-variance-and-learning-curves':riskProof,'cross-validation-and-tuning':selectionProof,}
