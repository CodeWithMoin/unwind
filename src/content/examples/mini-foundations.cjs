// All data is local. The builder serializes these functions into the same bundle as the other mini lessons.
// Default uses the exact held-out counts from the ISL classification exercise.
const data={
 bins:require('../isl/isl-4.cjs').lessons[4].run(20,5).bins,
 wage:[[1889,98.2460217135995],[1111,134.5851391433311]],
 cars:[[130,3504],[129,3169],[77,3530]],
 scale:[38.46944359711783,848.9841965154478],
 days:[[-.134,-.812],[-.812,-1.167],[-1.167,-.363],[-.363,.351],[.351,-.143],[-.143,.342],[.342,-.61],[-.61,.398]],
 scores:[112,252,141]
}

function calculate(data){
 const sum=ns=>ns.reduce((s,n)=>s+n,0)
 return {
  alerts(t){
   const [hits,alarms]=data.bins.map(row=>sum(row.slice(t/5)))
   const total=sum(data.bins[0]),flags=hits+alarms
   return {hits,alarms,total,flags,missed:total-hits,recall:hits/total,precision:flags?hits/flags:null}
  },
  mix(percent){
   const parts=[1-percent/100,percent/100]
   const n=sum(data.wage.map(([count])=>count))
   const sample=data.wage.map(([count])=>count/n)
   const weights=parts.map((v,i)=>v/sample[i])
   const money=parts.map((v,i)=>v*data.wage[i][1])
   const effective=n/sum(weights.map((w,i)=>w*w*sample[i]))
   return {sample,weights,effective,original:sum(data.wage.map(([,pay],i)=>pay*sample[i])),mean:sum(money)}
  },
  neighbors(k){
   const factor=10**k
   const [query,...others]=data.cars
   const gaps=others.map(([hp,lb])=>[Math.abs(hp-query[0]),Math.abs(lb-query[1])/factor])
   const raw=gaps.map(pair=>Math.hypot(...pair))
   const standard=gaps.map(([hp,w])=>Math.hypot(hp/data.scale[0],w/(data.scale[1]/factor)))
   return {factor,gaps,raw,standard}
  },
  clock(day){
   const [previous,today]=data.days[day-1]
   const direction=v=>v>0?'Up':'Down'
   return {previous,today,guess:direction(previous),outcome:direction(today),scores:data.scores}
  }
 }
}

function examples({fmt,pc},calc){
 const money=n=>'$'+fmt(n,2)+'k'
 const source=s=>`<div class="paySource">${s}</div>`
 const rail=(fraction,secondary=false)=>`<div class="foundationRail ${secondary?'warm':''}" aria-hidden="true"><i style="width:${100*fraction}%"></i></div>`
 function alerts(t){
  const {hits,alarms,total,flags,missed,recall,precision}=calc.alerts(t)
  const row=(name,question,n,other,extra,ratio)=>`<div class="rateRow">
    <div><strong>${name}</strong><b>${ratio===null?'Undefined':pc(ratio)}</b></div>
    <div>${question}</div>${rail(ratio||0)}
    <div><span><b>${hits}</b> of ${n} ${name==='Recall'?'defaults':'alerts'}</span><span>${other} ${extra}</span></div></div>`
  const illustration=source('ISL · Default · 2,000 simulated cards held out for evaluation')+
    row('Recall','Of the defaults, how many did we catch?',total,missed,'missed',recall)+
    row('Precision','Of the alerts, how many were correct?',flags,alarms,'false alarms',precision)
  return [illustration,
   flags?`Same ${hits} correct alerts. The group you divide by changes.`:
    'No alerts. Recall is zero. Precision would require dividing by zero.',
   `The model alerts at a predicted risk of ${t}% or more. ${flags?'Blue shows the fraction caught in each group.':'Lower the cutoff to see alerts.'}`]
 }
 function mix(v){
  const {sample,original,mean,weights,effective}=calc.mix(v)
  const strip=(name,share,value)=>`<div class="mixRow"><div>${name}<strong>${money(value)}</strong></div>
    <div class="mixVisual" aria-hidden="true"><i style="width:${100*share}%"></i></div>
    <div><span>${pc(share)} degree</span><span>${pc(1-share)} other</span></div></div>`
  return [source('ISL · Wage · keep the two group averages fixed')+
   `<div class="sampleGroups"><span>Degree <b>$134.59k</b></span><span>Other <b>$98.25k</b></span></div>`+
   strip('Survey · 3,000 workers',sample[1],original)+strip('Hypothetical population',v/100,mean),
   `${v}% × $134.59k + ${100-v}% × $98.25k ≈ ${money(mean)}.`,
   `Each degree holder counts ${fmt(weights[1])}× and each other worker ${fmt(weights[0])}×. The more unequal the weights, the smaller the effective sample. Here it’s about ${Math.round(effective).toLocaleString('en-US')} of 3,000. See the math below.`]
 }
 function neighbors(v){
  const {factor,gaps,raw,standard}=calc.neighbors(v)
  const names=['Mustang','Mercedes']
  const winner=dist=>names[dist[0]<dist[1]?0:1]
  function distances(name,dist){
   const max=Math.max(...dist)
   return `<div class="matchBlock"><strong>${name}</strong><span>Shorter wins</span>${dist.map((d,i)=>`<div class="matchRow"><span>${names[i]}</span>${rail(d/max,names[i]!==winner(dist))}<b>${fmt(d,3)}</b></div>`).join('')}</div>`
  }
  return [source('ISL · Auto · match a Chevrolet with 130 hp and 3,504 lb')+
    `<div class="gapRow"><span>Gaps from Chevrolet</span><b>hp</b><b>${factor===1?'lb':'× '+factor+' lb'}</b>${gaps.map(([h,w],i)=>`<span>${names[i]}</span><b>${h}</b><b>${w}</b>`).join('')}</div>`+
    distances('Raw distance',raw)+distances('Standardized distance',standard),
   `Raw → ${winner(raw)}. Standardized → ${winner(standard)}.`,
   'Blue is closer in each pair. Changing units rescales both the weight gap and the spread we divide it by.']
 }
 function clock(day){
  const {previous,today,guess,outcome,scores:[honest,n,always]}=calc.clock(day)
  const change=x=>(x>0?'+':'')+x.toFixed(3)+'%'
  const correct=guess===outcome
  return [source('ISL · Smarket · first eight trading days of 2005')+
    `<div class="clockLine">
     <div><span>Before open · available</span><strong>Yesterday ${change(previous)}</strong>Copy its sign → ${guess}</div>
     <div><span>Prediction cutoff</span></div>
     <div><span>Available only after the close</span><strong>Today ${change(today)}</strong>Actual answer → ${outcome}</div>
    </div>`+
    `<div class="clockScores"><strong>All ${n} trading days in 2005</strong>
     <div>Copy yesterday <b>${honest} right</b></div>${rail(honest/n)}
     <div>Use today’s answer <b>${n} right · leak</b></div>${rail(1,true)}</div>`,
    `Day ${day} · ${correct?'The guess matches.':'The guess misses.'} Today’s return always gives away the answer.`,
    `The bars cover the whole year. Always guessing Up gets ${always} right.`]
 }
 return {
  'conditional-probability':['Alert at or above',0,100,5,50,20,'%',alerts,
   ['From 20% to 50%, will we catch more defaults or fewer?',['More','Fewer'],1,50,'We catch 24 instead of 49. Only 10 false alarms remain, so 24 of 34 alerts are right.']],
  'sampling-and-selection':['Share with a degree',0,100,1,37,60,'%',mix,
   ['Give each group half the population. Will the mean exceed $120k?',['Yes','No'],1,50,'Halfway between the two group averages is $116.42k. This is above the survey mean because degree holders now carry more weight.']],
  'prepare-features':['Weight unit',0,3,1,3,0,k=>[1,10,100,'1,000'][k]+' lb',neighbors,
   ['Switch from pounds to thousands of pounds. Which winner changes?',['Raw only','Both'],0,3,'The raw match flips to the Mustang. Standardization divides by the training spread in those same units.']],
  'split-without-leakage':['Trading day',1,8,1,1,4,'',clock,
   ['The market reverses on day 5. Which rule still gets it right?',['Copy yesterday','Use today'],1,5,'Yesterday was Up. Day 5 ended Down. The second rule looks perfect only because it uses a value published after the prediction.']]
 }
}
module.exports={data,calculate,examples}
