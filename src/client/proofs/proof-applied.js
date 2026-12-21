// Examples for evaluating forecasts, recommendations and decisions.

 function horizonProof(days,stage){
  const source=[
   'Illustration · Each fork is a rise or fall. Larger dots mean a greater chance of that count. Horizontal axis = weeks ahead.',
   'Typical error (RMSE) in rolls · Blue = changes accumulate. Red dashed line = a fresh start each week. Both forecast 37 rolls.',
   'Smarket · RMSE in Up days. Dashed line = expected spread for fair independent days. Solid line = errors from the first 243 start dates in 2005.'
  ][stage]
  const forecast=h=>h/2
  const observed=h=>Math.sqrt(total(Array.from({length:243},(_,i)=>(total(days.slice(i,i+h))-forecast(h))**2))/243)
  const expected=h=>Math.sqrt(h)/2
  const measured=stage===2?Array.from({length:10},(_,i)=>observed(i+1)):null
  function draw(v){
   if(!stage){
    const xyz=(i,k)=>[31+i*45,108-14*(2*k-i)]
    let branches='',marks='',ways=[1]
    for(let i=0;i<=v;i++){
     for(let k=0;k<=i;k++){
      const a=xyz(i,k)
      if(i<v)for(let b of [k,k+1])branches+=trace([a,xyz(i+1,b)],'#c4bfb1')
      else marks+=labelAt(a[0]+16,a[1]+5,37+4*(2*k-i),'start')
      marks+=spot(...a,i===v?colors[1]:colors[0],3+7*Math.sqrt(ways[k]/2**i))
     }
     ways=Array.from({length:i+2},(_,j)=>(ways[j-1]||0)+(ways[j]||0))
    }
    return figureSvg(240,branches+marks+labelAt(17,113,'37','end')+Array.from({length:v+1},(_,i)=>labelAt(xyz(i,0)[0],231,i)).join(''))
   }
   const max=stage===1?9:10,scale=stage===1?9:70
   const x=h=>32+(h-1)*300/(max-1),y=u=>135-scale*u
   const lines=stage===1?[h=>4*Math.sqrt(h),()=>4]:[h=>measured[h-1],expected]
   return figureSvg(172,trace([[32,12],[32,135],[332,135]],'#aaa597')+
    (stage===1?[0,4,8,12]:[0,.5,1,1.5]).map(t=>labelAt(26,y(t)+5,t,'end')).join('')+
    trace([[x(v),12],[x(v),135]],'#aaa597',true)+
    lines.map((line,i)=>trace(Array.from({length:max},(_,j)=>[x(j+1),y(line(j+1))]),colors[i],!!i)+spot(x(v),y(line(v)),colors[i],6-i*2)).join('')+
    Array.from({length:max},(_,j)=>labelAt(x(j+1),159,j+1)).join(''))
  }
  function render(v){
   if(!stage)return {display:v,values:[['Paths',2**v],['Average',37],['Range',(37-4*v)+'–'+(37+4*v)]],
    hint:v%2?'37 is the average across all paths, even though this week no path ends at 37.':'A rise then a fall and a fall then a rise reach the same count. All '+2**v+' paths are equally likely.'}
   if(stage===1)return {display:v,values:[['Accumulate',number(4*Math.sqrt(v),2)],['Fresh start','4.00']],
    hint:`Adding ${v} independent changes gives a squared error of ${v*16} rolls² on average. With a fresh start, only the last change matters.`}
   return {display:v,values:[['Forecast',number(forecast(v),1)],['Coin RMSE',number(expected(v),3)],['2005 RMSE',number(measured[v-1],3)]],
    hint:v===1?'A guess of half an Up day misses by half a day whether the market goes up or down.':'Consecutive forecasts overlap by '+(v-1)+(v===2?' day.':' days.')+' The 243 errors are related. A close match here cannot prove independence.'}
  }
  return {source,draw,render}
 }

 function rankProof(top,stage){
  const source=[
   'Original list from 100-dimensional cosine similarity. Blue words count as sports in this example. Reordering the results leaves each similarity unchanged.',
   'Points reward sports near the top. A perfect order for these three puts tournament last. The normalized score (NDCG) divides by the best possible points.',
   'First three stay fixed. The ideal list can draw from all eligible words. Recall counts the share of eligible sports found.'
  ][stage]
  const sport=r=>r.kind==='Sports',weight=i=>1/Math.log2(2+i)
  function result(v){
   const list=top.slice(0,3)
   if(stage<2){
    const [word]=list.splice(stage?1:2,1)
    list.splice(v-1,0,word)
   }
   const pool=top.slice(0,stage===2?v:3)
   const best=pool.filter(sport)
   const score=xs=>total(xs.slice(0,3).map((item,i)=>sport(item)?weight(i):0))
   return {list,best,points:score(list),ideal:score(best)}
  }
  function draw(v){
   const {list,best}=result(v)
   return `<table class="proofLedger"><thead><tr><th>Rank</th><th>Shown</th><th>${['Cosine','Points','Ideal'][stage]}</th></tr></thead><tbody>${list.map((row,i)=>{
    const code=stage===0?number(row.score,3):stage===1?number(sport(row)?weight(i):0,3):best[i]?.word||'tournament'
    return `<tr><th>${i+1}</th><td class="${sport(row)?'emphasis':''}">${row.word}</td><td>${code}</td></tr>`
   }).join('')}</tbody></table>`
  }
  function render(v){
   const {best,points,ideal}=result(v)
   if(!stage)return {display:v,values:[['Sports shown','2 / 3'],['Precision',percent(2/3)],['Points',number(points,3)]],
    hint:v===3?'The original order puts tournament above golf. Move golf up one slot.':'Still two sports. Both now come before tournament, so the position-weighted score rises.'}
   if(stage===1)return {display:v,values:[['Points',number(points,3)],['Ideal points',number(ideal,3)],['NDCG',number(points/ideal,3)]],
    hint:v===3?'Both sports take the most valuable places. Choose Second to swap tournament with golf.':`Tournament takes a slot worth ${number(weight(v-1),3)}. Moving it to the bottom gains ${number(ideal-points,3)} points.`}
   return {display:v,values:[['Recall',percent(2/best.length)],['Ideal points',number(ideal,3)],['NDCG',number(points/ideal,3)]],
    hint:v===3?'All eligible sports are present, but the order costs points. Add the fourth word.':`Volleyball is eligible at rank 4. The original list still scores 1.500. The ideal now scores ${number(ideal,3)}. Precision stays at 66.7%.`}
  }
  return {source,draw,render,choices:stage===2?['3 words','4 words','5 words','6 words']:['First','Second','Third']}
 }

 function assignProof(_,stage){
  const pairs=['AB','AC','AD','BC','BD','CD'],names=[...'ABCD']
  const source=[
   'Illustration · Blue cells show the outcomes we would observe. The other answers are known only because we invented the four response rules.',
   'Each dot represents a possible experiment. The dashed line is the true gain of 50 percentage points in this illustration. Read the running average below.',
   'Mean differences in percentage points. “Shared” means reminders reach both housemates. Household assignment sends reminders to either AB or CD together.'
  ][stage]
  function trial(pair,shared){
   const sent=names.map(n=>pair.includes(n))
   const returned=[true,sent[1]||shared&&sent[0],sent[2]||shared&&sent[3],false]
   const treated=returned.filter((r,i)=>r&&sent[i]).length
   const control=returned.filter(Boolean).length-treated
   return {sent,treated,control,gap:50*(treated-control)}
  }
  function experiments(v){
   const list=stage===1?pairs.slice(0,v):v===2?['AB','CD']:pairs
   const gaps=list.map(pair=>trial(pair,stage===2&&v>0).gap)
   return {gaps,avg:total(gaps)/gaps.length}
  }
  function draw(v){
   if(!stage){
    const {sent}=trial(pairs[v],false)
    return `<table class="proofLedger"><thead><tr><th>Reader</th><th>Remind</th><th>Usual</th></tr></thead><tbody>${names.map((name,i)=>
     `<tr><th>${name}</th><td class="${sent[i]?'emphasis':''}">${i===3?'No':'Yes'}</td><td class="${sent[i]?'':'emphasis'}">${i===0?'Yes':'No'}</td></tr>`).join('')}</tbody></table>`
   }
   const {gaps}=experiments(v),y=t=>92-.7*t
   const labels=stage===2&&v===2?['AB','CD']:pairs
   return figureSvg(166,trace([[55,y(50)],[345,y(50)]],'#878579',true)+
    [-50,0,50,100].map(a=>labelAt(45,y(a)+5,a,'end')).join('')+
    labels.map((name,i)=>{
     const x=labels.length===2?137+126*i:75+50*i
     return labelAt(x,152,name)+(i<gaps.length?spot(x,y(gaps[i]),colors[0],7):'')
    }).join(''))
  }
  function render(v){
   if(!stage){
    const {treated,control,gap}=trial(pairs[v],false)
    return {display:pairs[v].split('').join(' + '),values:[['Reminded',treated+' / 2'],['Usual',control+' / 2'],['Gain',gap+' pts']],
     hint:`Only the blue “Yes” cells count. ${gap===50?'This draw matches the population gain. Try A and B.':gap?'Both reminded readers return a book. A would have returned one anyway.':'A’s automatic return balances the one responder who was reminded.'}`}
   }
   const {gaps,avg}=experiments(v)
   return {display:v,values:[['Trials',gaps.length],['Mean gain',number(avg,1)],['All vs none','50 pts']],
    hint:stage===1?(v===6?'Two people benefit out of four. The average over all choices recovers their 50-point gain.':'The order just helps us count. Only the full set gives every pair equal weight.'):
     ['Each reminder affects its recipient alone.','Housemates in the usual group can benefit too. The mean gap shrinks. A negative dot means more returns in the usual group.','Both members receive the same assignment. Average gain returns to 50 points. Choose Shared to see how individual assignment dilutes it.'][v]}
  }
  return {source,draw,render,duration:stage===2?4800:null,choices:stage===2?['Private','Shared','Households']:null}
 }

 function capacityProof(_,stage){
  const source=[
   '1,000 labels · Expected errors from printed labels in blue and handwritten in red. The tick marks 100 available corrections.',
   '600 printed, 400 handwritten · Bars show errors in tens, with tails pooled at the edges. Red is the chance of more errors than slots. The model assumes independent mistakes.',
   'Stress test · Red means more than 150 mistakes. In this extreme scenario, labels of the same kind fail together in batches. Batches are independent.'
  ][stage]
  const sizes=[1,2,5,10,20]
  function mass(n,p){
   const a=[(1-p)**n]
   for(let i=1;i<=n;i++)a[i]=a[i-1]*(n-i+1)*p/(i*(1-p))
   return a
  }
  const cache={}
  function calc(v){
   const group=stage===1?1:sizes[v],capacity=stage===1?v:150
   if(!cache[group]){
    const print=mass(600/group,.05),hand=mass(400/group,.25),dist=Array(1001).fill(0)
    print.forEach((a,i)=>hand.forEach((b,j)=>{dist[(i+j)*group]+=a*b}))
    cache[group]=dist
   }
   const bins=Array.from({length:23},()=>[0,0])
   cache[group].forEach((p,i)=>{bins[Math.min(22,Math.max(0,Math.ceil(i/10)-2))][+(i>capacity)]+=p})
   return {capacity,bins,risk:total(bins.map(row=>row[1])),group}
  }
  function draw(v){
   if(!stage){
    const a=(100-v)*.5,b=2.5*v
    return figureSvg(98,trace([[21,55],[339,55]],'#d1cbbb')+
     `<rect x="21" y="42" width="${1.26*a}" height="24" fill="${colors[0]}"/><rect x="${21+1.26*a}" y="42" width="${1.26*b}" height="24" fill="${colors[1]}"/>`+
     trace([[147,26],[147,75]],'var(--fg)',true)+labelAt(147,19,'100 slots')+labelAt(21,91,0)+labelAt(336,91,250))
   }
   const {bins,capacity}=calc(v),x=i=>18+14*i
   return figureSvg(147,bins.map(([ok,over],i)=>{
    const h=270*ok,g=270*over
    return `<rect x="${x(i)}" y="${113-h}" width="13" height="${h}" fill="${colors[0]}"/><rect x="${x(i)}" y="${113-h-g}" width="13" height="${g}" fill="${colors[1]}"/>`
   }).join('')+trace([[x(capacity/10-1),8],[x(capacity/10-1),113]],'var(--fg)',true)+
    [50,100,150,200].map(t=>labelAt(x(t/10-1),137,t)).join(''))
  }
  function render(v){
   if(!stage)return {display:v+'%',values:[['Printed',number((100-v)*.5,1)],['By hand',number(2.5*v,1)],['Total',50+2*v]],
    hint:v===25?'The team can handle the average. What about a busier shift?':50+2*v>100?'Expect more errors than the team can correct.':'Try replacing printed labels with handwritten ones. Each extra percentage point adds two expected mistakes.'}
   const {risk,group,capacity}=calc(v)
   return {display:capacity,values:[['Mean',130],['Std. dev.',number(Math.sqrt(group*103.5),2)],['Overflow',risk<.0001?'<0.01%':risk>.9999?'>99.99%':percent(risk,2)]],
    hint:stage===1?`Count shifts with ${capacity+1} or more errors. ${capacity===130?'Planning for exactly the mean leaves overflow common.':'Compare 130 slots with 150.'}`:
     `Batches of ${group}. The mean stays at 130. ${group===1?'Every label is independent.':'One failure now creates '+group+' errors. The spread grows by √'+group+'.'}`}
  }
  return {source,draw,render,choices:stage===2?sizes.map(n=>n+''):null,duration:stage===2?4500:null}
 }

 function propensityProof(_,stage){
  const source=[
   'Illustration · Each fan independently has a chance to see the tutorial. “Click” here means a click on the tutorial. The assumed response rate stays at 10%.',
   'Height = chance of recording that many clicks among 100 fans. Red = zero clicks. The last bar includes 15 or more. SE is the weighted rate’s standard error in points.',
   'Average across repeated trials · The dashed line is the true click rate if every fan saw the tutorial. The spread is the standard deviation across trials.'
  ][stage]
  function draw(v){
   if(!stage){
    const row=(name,chance,weight)=>`<tr><th>${name}</th><td>${percent(chance,1)}</td><td>${weight}</td></tr>`
    return `<table class="proofLedger"><thead><tr><th>Result</th><th>Chance</th><th>Counts as</th></tr></thead><tbody>
     ${row('Unseen',1-v/100,0)}${row('No click',.009*v,0)}${row('Click',.001*v,v?number(100/v,2):'Unknown')}</tbody></table>`
   }
   if(stage===1){
    const p=.001*v,a=[(1-p)**100]
    for(let i=1;i<15;i++)a.push(a[i-1]*(101-i)*p/(i*(1-p)))
    a.push(Math.max(0,1-total(a)))
    return figureSvg(151,a.map((q,i)=>{
     const x=21+i*21,h=111*q
     return `<rect x="${x-9}" width="18" y="${116-h}" height="${h}" fill="${colors[i?0:1]}"/>`+
      (i%3===0?labelAt(x,139,i===15?'15+':i):'')
    }).join(''))
   }
   const x=t=>12+31*t
   return figureSvg(125,trace([[x(10),8],[x(10),70]],'var(--fg)',true)+
    labelAt(12,24,'Average estimate','start')+
    `<rect x="12" y="39" width="${62*v}" height="24" fill="${colors[0]}"/>`+
    [0,2,4,6,8,10].map(t=>labelAt(x(t),92,t+'%')).join(''))
  }
  function render(v){
   if(!stage)return {display:v+'%',values:[['Clicks expected',number(.1*v,1)],['Per click',v?number(100/v,2):'—'],['Mean rate',v?'10%':'Unknown']],
    hint:v?'The expected count times the weight gives 10 clicks per 100 fans. A single trial can differ.':'Nobody sees the tutorial. There is no way to infer the response from these records alone.'}
   if(stage===1){
    const variance=10/v-.01
    return {display:v+'%',values:[['No clicks',percent((1-v*.001)**100,3)],['Mean rate','10%'],['SE · pts',number(10*Math.sqrt(variance),2)]],
     hint:`A single click adds ${number(100/v,2)} points. ${v<=5?'At this exposure even an estimate above 100% is possible. The weights scale clicks without capping the result.':'Occasional large estimates balance the low ones. The average hides the spread.'}`}
   }
   const mean=2*v,sd=1.4*v,bias=mean-10
   return {display:number(v,1),values:[['Mean rate',percent(mean/100,1)],['Spread',number(sd,2)],['RMSE',number(Math.hypot(bias,sd),2)]],
    hint:`Bias = ${number(bias,1)} points. RMSE combines bias and spread in percentage points. ${v===5?'The original weight has zero bias.':'Try the smallest cap. The bias can outweigh the gain in stability.'}`}
  }
  return {source,draw,render}
 }

 function potentialProof(_,stage){
  const source=[
   'Each position is one hypothetical morning. Blue and red mark shortages under the two decisions. Where they overlap, neither decision avoids a shortage.',
   'Four possible outcomes for the same 100 mornings. Helped means a shortage only without the van. Harmed means a shortage only with the van.',
   'Blue marks every possible count of mornings helped, given the assumed limit on harm. We are treating 40% and 24% as known population rates.'
  ][stage]
  function draw(v){
   if(!stage){
    const x=t=>18+3.24*t
    const row=(name,start,end,y,c)=>labelAt(18,y,name,'start')+labelAt(342,y,end-start+' of 100','end')+
     Array.from({length:100},(_,i)=>`<rect x="${x(i)}" y="${y+8}" width="2.7" height="24" fill="${i>=start&&i<end?c:'#dedccf'}"/>`).join('')
    return figureSvg(149,row('No van',0,40,21,colors[0])+row('Van',40-v,64-v,88,colors[1])+
     (v?`<rect x="${x(40-v)}" y="25" width="${3.24*v}" height="99" fill="none" stroke="var(--fg)" stroke-dasharray="4 3" stroke-width="1.6"/>`:''))
   }
   if(stage===1){
    return `<table class="proofLedger"><thead><tr><th>Van ↓</th><th>Short if no van</th><th>Enough if no van</th></tr></thead><tbody>
    <tr><th>Short</th><td>${v}</td><td class="emphasis">${24-v}</td></tr>
    <tr><th>Enough</th><td class="emphasis">${40-v}</td><td>${36+v}</td></tr>
    </tbody></table>`
   }
   const x=t=>22+13*t
   return figureSvg(103,trace([[22,47],[334,47]],'#bab6ac')+
    trace([[22,47],[x(v),47]],colors[0])+Array.from({length:v+1},(_,j)=>spot(x(j),47,colors[0],5)).join('')+
    [0,6,12,18,24].map(t=>labelAt(x(t),78,t+16)).join(''))
  }
  function render(v){
   if(!stage)return {display:v,values:[['Both short',v],['Neither',36+v],['At least one',64-v]],
    hint:`Count each morning once. 40 + 24 − ${v} = ${64-v} would have a shortage under at least one decision.`}
   if(stage===1)return {display:v,values:[['Helped',40-v],['Harmed',24-v],['Net',16]],
    hint:`${40-v} helped minus ${24-v} harmed = 16. Each extra morning in both shortage groups removes one from each side.`}
   return {display:v,values:[['At least',16],['At most',16+v],['Net helped',16]],
    hint:v?`Helped = 16 + harmed. If at most ${v} can be harmed, at most ${16+v} can benefit.`:'Exactly 16 benefit only under this assumption. Each real morning shows one decision, so randomization alone cannot verify zero harm.'}
  }
  return {source,draw,render}
 }
 const appliedFigures={'treatment-uplift':potentialProof,'off-policy-evaluation':propensityProof,'deployment-drift':capacityProof,'causal-experiments':assignProof,'ranking-recommendations':rankProof,'forecasting':horizonProof,}
