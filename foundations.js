// ISL Chapter 2. Each picture and its math are computed from the untouched lesson result.
window.foundationExamples=({blue,red,ink,fmt,label,line,svg,headline,key})=>{
const dot=(x,y,c,r=4,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="2"/>`
const number=n=>Number(n.toFixed(1)).toLocaleString('en-US')
const short=n=>String(Number(n.toPrecision(3)))
const grid=(ticks,y,format=v=>v)=>ticks.map(v=>line(39,y(v),347,y(v))+label(18,y(v)+4,format(v))).join('')
function sales({rows,n,total,met,average,rate,guess},[band,binary]){
 const y=v=>163-v*(binary?1.45:5.8),x=i=>61+52*i
 const values=rows.map(([count,sum,yes])=>binary?100*yes/count:sum/count)
 const range=50*band+'k to under $'+50*(band+1)
 const summary=binary?fmt(rate)+'% hit target':number(Math.round(average))+' units'
 return {
  caption:'Advertising · 200 markets',
  summary:'$'+range+'k → '+summary,
  body:headline(n+' markets',summary)+svg('TV budget in thousands versus '+(binary?'percentage reaching target':'average sales in thousands')+'. '+summary,
   grid(binary?[0,25,50,75,100]:[0,5,10,15,20,25],y,v=>v+(binary?'%':'k'))+
   (binary?line(39,y(50),347,y(50),ink,'stroke-dasharray="4 4"'):'')+
   values.map((v,i)=>`<g class="unfold" style="--i:${i}" data-range="${i}">
    <rect x="${x(i)-22}" y="9" width="44" height="154" fill="${i===band?'#fae0cc':'transparent'}"/>
    ${line(x(i),y(0),x(i),y(v),i===band?red:blue,'stroke-width="2"')}
    ${dot(x(i),y(v),i===band?red:blue,i===band?6:4)}
    ${label(x(i),y(v)-12,fmt(v)+(binary?'%':'k'),i===band?red:ink)}
    ${label(x(i),179,50*i+'+',i===band?red:ink)}</g>`).join(''),186)+
   key('TV budget in $k · each range spans $50k'),
  math:[`X falls between $${band*50}k inclusive and $${(band+1)*50}k exclusive. This selects ${n} of 200 markets.`,
   `${number(total*1000)} units ÷ ${n} markets ≈ ${number(Math.round(average))} units per market.`,
   `${met} ÷ ${n} ≈ ${fmt(rate)}%. At a 50% cutoff → ${guess}.`]
 }
}
function income({income,train,validation,fitted,near,bars},[k],step){
 const [learn,test]=bars.map(a=>a[1])
 const y=v=>184-v*2,x=i=>37+i*10.6
 const q=validation[4],guess=fitted[q],observed=income[q],focus=step===0||step===1
 return {
  caption:'Income · 30 simulated people',
  summary:`Training MSE ${fmt(learn,2)} · Validation MSE ${fmt(test,2)}`,
  body:`<div class="scorePair errors"><span>Training MSE <b>${fmt(learn,2)}</b></span><span>Validation MSE <b>${fmt(test,2)}</b></span></div>`+
   svg('Income against years of education. Squared errors average '+fmt(learn,2)+' for training and '+fmt(test,2)+' for validation.',
    grid([10,30,50,70,90],y)+
    [10,13,16,19,22].map(v=>label(x((v-10)*29/12),189,v)).join('')+
    `<polyline class="sweep" pathLength="1" points="${fitted.map((v,i)=>[x(i),y(v)]).join(' ')}" fill="none" stroke="${ink}" stroke-width="2.1"/>`+
    train.map(i=>dot(x(i),y(income[i]),!focus||near.includes(i)?blue:'#bdcbdc',focus&&near.includes(i)?5:3.6)).join('')+
    validation.map((i,j)=>`<g class="unfold" style="--i:${j}">${line(x(i),y(fitted[i]),x(i),y(income[i]),red,'stroke-width="2"')}${dot(x(i),y(income[i]),'white',3.7,red)}</g>`).join('')+
    (focus?dot(x(q),y(observed),'none',8,ink):''),197)+
   key('Years of education · income on vertical axis<br><span class="blueText">● Training</span>　<span class="redText">○ Hidden</span>　━ KNN prediction')+
   (focus?key(`Ring = person ${q+1} · using ${k} training ${k===1?'neighbor':'neighbors'}`):''),
  math:[`The ring marks person ${q+1}. The ${k} nearest training ${k===1?'income is':'incomes are'} ${near.map(i=>income[i]).join(', ')}.`,
    `Person ${q+1} at K = ${k}. Average ≈ ${fmt(guess,2)}. Squared error = (${observed} − ${fmt(guess,2)})² ≈ ${fmt((observed-guess)**2,2)}.`,
    `Ten squared misses total ${fmt(test*10,2)}. Divide by 10 → ${fmt(test,2)} validation MSE.`]
 }
}
function repeat({distribution,center,bars},[n,percent]){
 const [bias,variance,noise,risk]=bars.map(a=>a[1])
 const x=v=>31+(v-46)*37,peak=Math.max(...distribution.map(p=>p[1]))
 const buckets=percent?distribution:[[46,1]]
 const w=percent/100
 return {
  caption:'Repeated samples · simulation',
  summary:`Expected error ${fmt(risk,2)} · Noise ${noise}`,
  body:headline('Mean prediction',fmt(center,2))+
   svg('Distribution of predictions. True mean 50. Average prediction '+fmt(center,2)+'.',
    line(31,125,327,125)+[46,48,50,52,54].map(v=>label(x(v),143,v)).join('')+
    line(x(50),23,x(50),125,ink,'stroke-dasharray="3 3"')+label(x(50),14,'True mean')+
    buckets.map(([v,p],i)=>`<g class="unfold" style="--i:${Math.min(i,8)}">${line(x(v),125,x(v),125-p/(percent?peak:1)*88,blue,`stroke-width="${Math.max(1,Math.min(17,209*percent/100/n))}"`)}</g>`).join('')+
    line(x(center),28,x(center),125,red,'stroke-width="2"')+dot(x(center),125,red,4),152)+
   key('Blue bars show how often each prediction occurs.<br><span class="redText">● Average prediction</span>')+
   key(`If everyone sampled earns 54, predict ${fmt(1-w,2)} × 46 + ${w} × 54 = ${fmt(46+8*w,2)}.`)+
   `<div class="dotProduct errors">${['Bias²','Variance','Noise','Total'].map((t,i)=>`<div style="--i:${i}">${t}<b>${fmt(bars[i][1],2)}</b></div>`).join('')}</div>`,
  math:['(46 − 50)² = (54 − 50)² = 16. Average noise = 16.',
    `Average prediction = ${fmt(center,2)}. Squared bias = (${fmt(center,2)} − 50)² ≈ ${fmt(bias,2)}.`,
    `Variance = ${percent/100}² × 16 ÷ ${n} ≈ ${fmt(variance,2)}. Total ≈ ${fmt(bias,2)} + ${fmt(variance,2)} + ${noise} ≈ ${fmt(risk,2)}.`]
 }
}
function vote({labels,near,votes,blue:choice,p,bars},[x,k]){
 const pos=v=>20+32*v
 const err=Math.round(bars[0][1]),best=Math.round(bars[1][1]),prob=Math.round(100*p)
 return {
  caption:'Two colors · simulation',
  summary:`${votes}/${k} blue votes · error ${err}%`,
  body:headline('Neighbor vote',choice?'Blue':'Orange')+
   svg('Neighbors at '+near.join(', ')+'. Blue votes '+votes+'. Target position '+x+'.',
    line(20,81,340,81)+dot(pos(x),24,'white',8,ink)+
    near.map((i,j)=>`<g class="unfold" style="--i:${j}">${line(pos(x),32,pos(i),80,labels[i]?blue:red,'stroke-width="1.7"')}</g>`).join('')+
    labels.map((v,i)=>`<g data-range="${i}"><rect x="${pos(i)-16}" y="62" width="32" height="50" fill="transparent"/>${dot(pos(i),81,near.includes(i)?v?blue:red:'white',7,v?blue:red)}
     ${label(pos(i),104,i,i===x?ink:'#585851')}</g>`).join(''),112)+
   key('New point above · filled dots vote')+
   `<div class="splitBar voteShare"><div style="width:${prob}%">${prob}%</div><div>${100-prob}%</div></div>`+
   key('True chance at this position · <span class="blueText">Blue</span> / <span class="redText">Orange</span>')+
   `<div class="scorePair errors"><span>KNN error <b>${err}%</b></span><span>Bayes error <b>${best}%</b></span></div>`,
  math:[`10% + ${x} × 8% = ${prob}% blue.`,
   `Guess blue → ${100-prob}% wrong. Guess orange → ${prob}% wrong. Minimum = ${best}%.`,
   `Blue votes = ${votes}/${k} ≈ ${fmt(votes/k*100)}%. Guess ${choice?'blue':'orange'} → ${err}% wrong here.`]
 }
}
function dimensions({count,probability,bars},[d,percent]){
 const w=percent/100,p=probability>99.9&&w<1?'>99.9':short(probability)
 return {
  caption:'1,000 points · uniform model',
  summary:`${short(count)} expected matches · ${p}% chance of any`,
  body:headline('Expected matches',short(count))+
    svg('Starting from 1000, each condition keeps '+percent+' percent on average, leaving '+short(count),
     Array.from({length:d+1},(_,i)=>{
      const n=1000*w**i,y=17+i*20
      return `<g class="unfold" style="--i:${i}">${label(28,y+4,i?'After '+i:'Start')}
       <rect x="62" y="${y-5}" width="200" height="10" rx="2" fill="#e9e8df"/>
       <rect x="62" y="${y-5}" width="${n/5}" height="10" rx="2" fill="${i===d?red:blue}"/>
       ${label(311,y+4,short(n),i===d?red:ink)}</g>`
     }).join(''),Math.max(100,32+20*d))+
    key(`Chance of at least one match · ${p}%`),
  math:[`Fraction = ${w}^${d} ≈ ${short(w**d)}.`,
    `1,000 × ${short(w**d)} ≈ ${short(count)}. Chance of any match = 1 − (1 − ${w}^${d})^1000. Here that is ${p}%.`,
    `Width = (10 ÷ 1,000)^(1/${d}) ≈ ${fmt(bars[1][1],2)}%.`]
 }
}
return {
 'prediction-and-inference':[sales,'For $150k to just under $200k, did most markets reach 15,000 units?',['Yes','No'],0,[3,1],'17 out of 32 reached the target. We count markets, one vote each.'],
 'overfitting':[income,'With the original split, will going from K = 1 to 5 raise or lower validation error?',['Raise','Lower'],1,[5,1],'It falls from 37.5 to 21.75. Averaging several neighbors helps even though training error goes up.'],
 'bias-variance-and-noise':[repeat,'With full weight on 25 people, does the noise shrink?',['Yes','No'],1,[25,100],'The guesses become more stable. The next income is still 4 away from 50 either way.'],
 'bayes-error':[vote,'At position 6 with K = 1, is the vote the best guess?',['Yes','No'],1,[6,1],'The nearest dot is orange. Blue has a 58% chance here, so orange is the less likely answer.'],
 'nearest-neighbors':[dimensions,'At 20% width and five features, is even one match guaranteed?',['Yes','No'],1,[5,20],'Only 0.32 matches on average. The chance of getting at least one is about 27%.']
}
}
