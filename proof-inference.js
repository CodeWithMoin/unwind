// Evidence, uncertainty and design. Illustrations use the sample sizes from the course.

 function contestProof(counts,stage){
  const ways=k=>total(counts.slice(k))
  const tail=(k,p)=>total(counts.slice(k).map((n,i)=>n*p**(k+i)*(1-p)**(20-k-i)))
  const chosen=v=>counts.findIndex((_,k)=>ways(k)<=v*2**20/100)
  let seed=47
  const voters=Array.from({length:20},()=>{seed=seed*16807%2147483647;return seed/2147483647})
  const source=[
   '20 independent choices · 1,048,576 equally likely vote sequences. Add the first two rows to get the last row.',
   'One simulated contest · Each dot is a draw from 0 to 1. Blue dots left of the line are wins. The probability below uses all possible contests.',
   'Illustration · Blue marks the lowest cutoff that meets the limit. Power is the chance of reaching the cutoff if each vote favors the new result with probability 70%.'
  ][stage]
  function draw(v){
   if(!stage)return `<table class="proofLedger"><thead><tr><th>Votes</th><th>Ways</th><th>Chance</th></tr></thead><tbody>${[counts[v],ways(v+1),ways(v)].map((m,i)=>
    `<tr><th>${[v,'Over '+v,v+'+'][i]}</th><td>${number(m)}</td><td class="${i===2?'emphasis':''}">${percent(m/2**20,3)}</td></tr>`).join('')}</tbody></table>`
   if(stage===1){
    const X=t=>24+t*312
    const pos=[]
    return figureSvg(148,trace([[X(0),108],[X(1),108]],'#a39f93')+trace([[X(v/100),8],[X(v/100),108]],'var(--fg)',true)+
     voters.slice().sort((a,b)=>a-b).map(t=>{
      let i=0
      while(X(t)-pos[i]<15)i++
      pos[i]=X(t)
      return spot(X(t),96-i*16,t<v/100?colors[0]:'#8d8b7f',7)
     }).join('')+[0,.25,.5,.75,1].map(t=>labelAt(X(t),134,percent(t,0))).join(''))
   }
   const cutoff=chosen(v)
   return `<table class="proofLedger"><thead><tr><th>Need</th><th>False alarm</th><th>Power</th></tr></thead><tbody>${[cutoff-1,cutoff,cutoff+1].map(k=>
    `<tr><th>${k}+</th><td class="${k===cutoff?'emphasis':''}">${percent(ways(k)/2**20,2)}</td><td>${percent(tail(k,.7),2)}</td></tr>`).join('')}</tbody></table>`
  }
  function render(v){
   if(!stage)return {display:v,values:[['At least '+v,percent(ways(v)/2**20,2)],['Under 5%?',ways(v)/2**20<.05?'Yes':'No']],
    hint:`Requiring ${v} instead of ${v+1} adds ${number(counts[v])} sequences. ${v===14?'These alone are more numerous than all 15+ results combined.':'Try 14 and 15 on the same voters.'}`}
   if(stage===1){
    const p=v/100,q=tail(15,p)
    return {display:v+'%',values:[['Wins here',voters.filter(x=>x<p).length+' / 20'],['Chance of 15+',p>0&&q<.00001?'<0.001%':percent(q,3)]],
     hint:'Moving right can only add wins. Of all chances up to 50%, a tie gives the greatest risk of seeing 15 or more.'}
   }
   const k=chosen(v)
   return {display:number(v,1)+'%',values:[['Need',k+' / 20'],['False alarm',percent(ways(k)/2**20,2)],['Power',percent(tail(k,.7),2)]],
    hint:`Asking for ${k-1} votes would raise power, but false alarms would reach ${percent(ways(k-1)/2**20,2)}. Choose the rule before collecting votes.`}
  }
  return {source,draw,render}
 }

 function designProof(_,stage){
  const sigma=stage===2?20:10
  const err=n=>Math.sqrt(sigma**2/n+100/(stage===1?n:800-n))
  const z=1.959963984540054
  const density=t=>Math.exp(-t*t/2)/Math.sqrt(2*Math.PI)
  // Composite Simpson integration over the bounded range used in this exercise.
  function cdf(x){
   let sum=density(0)+density(x)
   for(let i=1;i<128;i++)sum+=density(i*x/128)*(i%2?4:2)
   return .5+x*sum/384
  }
  const source=[
   'Illustration · Each block is one group. Standard error (SE) describes the spread of estimated time savings across repeated studies.',
   'Horizontal axis = measured minutes saved. Area in blue = power. Both tails count for this two-sided 5% test. Normal model with known group spreads.',
   'Horizontal axis = people in A. Lower means a smaller SE in minutes. The dashed line marks the even allocation. A and B cost the same per person.'
  ][stage]
  function draw(v){
   if(!stage){
    const w=320*v/800
    return figureSvg(116,labelAt(20,26,'A · '+number(v),'start')+labelAt(340,26,'B · '+number(800-v),'end')+
     `<rect x="20" y="40" width="${w-1}" height="27" fill="${colors[0]}"/><rect x="${21+w}" y="40" width="${319-w}" height="27" fill="${colors[1]}"/>`+
     trace([[180,32],[180,77]],'var(--fg)',true)+labelAt(180,100,'800 total'))
   }
   if(stage===1){
    const s=err(v),cut=z*s,X=t=>180+25*t,Y=t=>130-120*density((t-2)/s)/s
    const section=(a,b)=>Array.from({length:121},(_,i)=>{const t=a+(b-a)*i/120;return [X(t),Y(t)]})
    const area=(a,b)=>`<polygon points="${[[X(a),130],...section(a,b),[X(b),130]].map(p=>p.join(',')).join(' ')}" fill="${colors[0]}" fill-opacity=".68"/>`
    return figureSvg(165,area(-6,-cut)+area(cut,6)+trace(section(-6,6),'var(--fg)')+
     trace([[30,130],[330,130]],'#77756b')+[-cut,cut].map(t=>trace([[X(t),12],[X(t),130]],colors[1],true)).join('')+
     [-6,-4,-2,0,2,4,6].map(t=>labelAt(X(t),153,t)).join(''))
   }
   const p=t=>[24+.52*(t-100),132-(err(t)-1)*102]
   return figureSvg(164,trace([[24,10],[24,132],[336,132]],'#a39f93')+trace([[180,12],[180,132]],'#a39f93',true)+
    trace(Array.from({length:151},(_,i)=>p(100+i*4)),colors[0])+spot(...p(v),colors[1],6)+
    [100,250,400,550,700].map(t=>labelAt(p(t)[0],155,t)).join(''))
  }
  function render(v){
   const s=err(v)
   if(stage===1){
    const power=cdf(2/s-z)+cdf(-2/s-z)
    return {display:number(v),values:[['SE · min',number(s,3)],['Cutoffs','±'+number(z*s,2)],['Power',percent(power,2)]],
     hint:`If the saving is really 2 minutes, about ${number(100*power)} in 100 studies detect a difference. ${v<393?'Try 393 per group.':'A single study could still miss it.'}`}
   }
   return {display:number(v),values:[['SE of A',number(sigma/Math.sqrt(v),3)],['SE of B',number(10/Math.sqrt(800-v),3)],['SE of gap',number(s,3)]],
    hint:!stage?'Square both SEs, add them and take the square root. '+(v===400?'The balanced groups minimize that total.':'The smaller group contributes more uncertainty.'):
    `${v} in A and ${800-v} in B. ${v===533?'Best whole-number split. Group sizes are nearly proportional to the two standard deviations.':v<533?'Move more people to A.':'Moving some people back to B would help.'}`}
  }
  return {source,draw,render}
 }

 function holmProof(_,stage){
  const source=[
   'Three planned tests · Compare each p-value with 5% divided by the number of tests left. Pass means reject the no-effect claim.',
   'Worst ordering · Put real improvements first. A false alarm means rejecting a true no-effect claim. The first such claim must pass the blue cutoff or a stricter one.',
   'Tied contest · The 5% limit applies to one look. Bars show the chance of at least one false alarm across all looks. Splitting shares 5% equally.'
  ][stage]
  // Number of fair paths still running at each total, removing first crossings only.
  function crossed(m,alpha){
   let live=[1],all=[1]
   const next=a=>Array.from({length:a.length+1},(_,i)=>(a[i]||0)+(a[i-1]||0))
   for(let i=1;i<=20;i++){
    live=next(live);all=next(all)
    if(i<=20-m)continue
    let tail=0
    for(let j=i;j>=0;j--){
     tail+=all[j]
     if(tail<=alpha*2**i)live[j]=0
    }
   }
   return 1-total(live)/2**20
  }
  const risk=Array.from({length:17},(_,m)=>m?[crossed(1,.05),crossed(m,.05),crossed(m,.05/m)]:[])
  function draw(v){
   if(stage===2){
    const y=i=>23+42*i
    return figureSvg(134,risk[v].map((q,i)=>
     labelAt(4,y(i),['Final only','5% limit per look','Split the 5%'][i],'start')+labelAt(354,y(i),percent(q,2),'end')+
     `<rect x="4" y="${y(i)+6}" width="${q*2000}" height="9" rx="2" fill="${colors[i===1?1:0]}"/>`+
     trace([[104,y(i)+2],[104,y(i)+18]],'var(--fg)',true)).join(''))
   }
   const rows=[.013,v,.040].map((p,i)=>{
    const k=3-i,mark=stage?k===v:i===1
    const status=stage?k>v?'Real':'Zero':i===2&&v>.025?'Skipped':p<=.05/k?'Pass':'Stop'
    return `<tr><th>${stage?i+1:number(p,3)}</th><td class="${mark?'emphasis':''}">${number(.05/k,4)}</td><td>${status}</td></tr>`
   })
   return `<table class="proofLedger"><thead><tr><th>${stage?'Rank':'p'}</th><th>Cutoff</th><th>${stage?'Effect':'Decision'}</th></tr></thead><tbody>${rows.join('')}</tbody></table>`
  }
  function render(v){
   if(!stage)return {display:number(v,3),values:[['Holm rejects',v<=.025?'3 of 3':'1 of 3'],['Bonferroni',v<=.05/3?'2 of 3':'1 of 3']],
    hint:v<=.025?'The second p-value passes 0.025. We can now compare 0.040 with 0.050.':'Stop at rank 2. Testing the last result on its own would ignore that stop.'}
   if(stage===1)return {display:v,values:[['Latest first zero',4-v],['Max cutoff','5% ÷ '+v],['Risk at most','5%']],
    hint:`A false alarm needs at least one zero-effect p-value at or below 5% ÷ ${v}. Even adding all ${v} chances gives at most 5%.`}
   const [once,repeat,adjusted]=risk[v]
   return {display:v,values:[['First look','Vote '+(21-v)],['Any alarm',percent(repeat,2)],['With split',percent(adjusted,2)]],
    hint:`Ticks mark 5%. ${v===1?'One chance to declare victory. Add earlier looks.':'Each sequence counts once, at its first crossing. Checking earlier adds '+number((repeat-once)*100,2)+' percentage points of risk.'}`}
  }
  return {source,draw,render,choices:stage===1?['One','Two','Three']:null}
 }

 function balanceMix(rows,stage){
  const count=[0,2].map(i=>total(rows.map(r=>r[i])))
  const mixes=count.map((n,i)=>rows.map(r=>r[2*i]/n))
  const rates=[0,2].map(i=>rows.map(r=>r[i+1]/r[i]))
  const bands=['Below $500','$500 to $1,000','$1,000 to $1,500','$1,500 to $2,000','$2,000 and up']
  const source=[
   'ISL Default · A default means the debt went unpaid. Higher rates mean more missed repayments. Bands include the lower boundary and exclude the upper one.',
   'The lines show default rates. Blue = students. Red = others. The horizontal axis goes from the original mixes to a shared one. Only the weights change.',
   'Both groups now have the same share of cards in each band. Bars show standardized default rates using those common weights.'
  ][stage]
  function weights(v,i){
   return rows.map(([a,,b],k)=>stage===1?mixes[i][k]*(1-v/100)+v/100*(a+b)/10000:
    mixes[0][k]*(1-v/100)+v/100*mixes[1][k])
  }
  const score=(v,i)=>total(weights(v,i).map((q,k)=>q*rates[i][k]))
  function draw(v){
   if(!stage){
    const [a,b,c,d]=rows[v]
    return `<table class="proofLedger"><thead><tr><th>Cards</th><th>Students</th><th>Others</th></tr></thead><tbody>
     <tr><th>Default</th><td>${d} / ${number(c)}</td><td>${b} / ${number(a)}</td></tr>
     <tr><th>Rate</th><td class="emphasis">${percent(d/c,2)}</td><td class="emphasis">${percent(b/a,2)}</td></tr>
     <tr><th>All bands</th><td>4.31%</td><td>2.92%</td></tr></tbody></table>`
   }
   if(stage===1){
    const point=(u,i)=>[48+2.92*u,124-36*(score(u,i)*100-2)]
    return figureSvg(162,[2,3,4].map(t=>labelAt(34,129-36*(t-2),t+'%','end')+trace([[48,124-36*(t-2)],[340,124-36*(t-2)]],'#d1cdbf')).join('')+
     trace([[point(v,0)[0],15],[point(v,0)[0],128]],'var(--fg)',true)+
     [1,0].map(i=>trace([point(0,i),point(100,i)],colors[1-i])+spot(...point(v,i),colors[1-i],6)).join('')+
     labelAt(48,151,'Original','start')+labelAt(340,151,'Shared','end'))
   }
   return figureSvg(133,[1,0].map(i=>{
    const y=24+(1-i)*60,r=score(v,i)
    return labelAt(6,y,i?'Students':'Others','start')+labelAt(354,y,percent(r,2),'end')+
     `<rect x="6" y="${y+10}" width="${5350*r}" height="17" rx="2" fill="${colors[1-i]}"/>`
   }).join(''))
  }
  function render(v){
   if(!stage)return {display:bands[v],values:[['Share of students',percent(mixes[1][v],1)],['Share of others',percent(mixes[0][v],1)]],
    hint:v===0?'No defaults were recorded in this band. That cannot rule out future defaults. Try a higher balance.':'Within this band, the student rate is lower. '+(v>=2?'A larger share of students falls in this band.':'Relatively few students fall in this low band.')}
   const s=score(v,1),o=score(v,0),gap=(s-o)*100
   if(stage===1)return {display:v+'%',values:[['Students',percent(s,2)],['Others',percent(o,2)],['Gap · pts',number(gap,3)]],
    hint:`Student rate minus other rate. ${gap>0?'Students still look riskier overall. Keep matching the two mixes.':'The student rate is now lower. Within each band the observed rates never changed.'}`}
   return {display:v+'%',values:[['$1,500 or more',percent(total(weights(v,0).slice(3)),2)],['Gap · points',number(gap,2)]],
    hint:'High balances raise both averages here. Students have lower or equal observed rates in every band, so the order holds for any common mix with weight above the first band.'}
  }
  return {source,draw,render}
 }

 function pairProof(_,stage){
  const source=[
   'Each of 100 questions belongs to one cell. Blue counts are disagreements. Questions both models got right or both got wrong cancel when comparing scores.',
   'Bars show the estimated standard error (SE) of the eight-point gain. The exact two-sided McNemar test asks how often a fair split of the disagreements would be at least this uneven.',
   'Illustration · Bars show standard errors in percentage points. Authors are independent. Correlation applies to the paired score changes within each author.'
  ][stage]
  const spread=k=>Math.sqrt((8+2*k)/100-.08**2)*10
  const independent=Math.sqrt(.8*.2+.88*.12)*10
  const shared=v=>spread(2)*Math.sqrt(1+9*v)
  function risk(k){
   const n=8+2*k
   let ways=1,sum=1
   for(let j=1;j<=k;j++){ways*= (n-j+1)/j;sum+=ways}
   return 2*sum/2**n
  }
  function draw(v){
   if(!stage)return `<table class="proofLedger"><thead><tr><th>Old ↓</th><th>New right</th><th>New wrong</th></tr></thead><tbody>
    <tr><th>Right</th><td>${80-v}</td><td class="emphasis">${v}</td></tr>
    <tr><th>Wrong</th><td class="emphasis">${8+v}</td><td>${12-v}</td></tr>
    </tbody></table>`
   const bars=stage===1?[['Paired',spread(v)],['If independent',independent]]:
    [['Ignore authors',spread(2)],['Group by author',shared(v)]]
   return figureSvg(116,bars.map(([name,value],i)=>{
    const y=21+55*i
    return labelAt(5,y,name,'start')+labelAt(355,y,number(value,2)+' pts','end')+
     `<rect x="5" y="${y+9}" width="${value*(stage===1?60:32)}" height="14" rx="2" fill="${colors[i]}"/>`
   }).join(''))
  }
  function render(v){
   if(!stage)return {display:v,values:[['Fixed',v+8],['Introduced',v],['Gain','+8']],
    hint:`${v+8} fixes minus ${v} losses. ${92-2*v} questions leave the score unchanged. Try twelve new mistakes.`}
   if(stage===1)return {display:v,values:[['Fixed',v+8],['Disagree',8+2*v],['p-value',number(risk(v),4)]],
    hint:`${v+8} versus ${v}. ${v===12?'With just two losses, p was 0.0386. This gain of eight is easier to get by chance.':v<=2?'The gain is large relative to the number of changes. With twelve losses, p rises to 0.2153.':'More changes in both directions can make the same gain less convincing.'}`}
   return {display:number(v,2),values:[['Variance',number(1+9*v,2)+'×'],['SE',number(Math.sqrt(1+9*v),2)+'×'],['Effective n',number(100/(1+9*v),1)]],
    hint:v===1?'At perfect correlation each author contributes just one independent result.':'Effective n counts independent questions with the same precision. Resample whole authors. With only ten authors, estimates can be unstable.'}
  }
  return {source,draw,render}
 }

 function survivalProof(rows,stage){
  const source=[
   'One subscriber · Blue time falls inside the week. The tick marks day 7. Any later active time is outside this comparison.',
   'Blue area = estimated average active days so far. The red tick at day 3 is a loss to follow-up. The next cancellation is on day 4.',
   'Solid = supported by follow-up. The dashed box shows the most extra area possible if retention stays flat. No later events are used.'
  ][stage]
  function pieces(v){
   let s=1,n=rows.length,t=0,area=0
   const intervals=[]
   for(const [day,event] of rows){
    const end=Math.min(day,v)
    intervals.push([t,end,s])
    area+=(end-t)*s
    if(day>v)break
    if(event)s*=(n-1)/n
    t=day;n--
   }
   return {intervals,area,s}
  }
  function draw(v){
   if(!stage){
    const x=t=>22+26*t
    return figureSvg(101,trace([[22,48],[334,48]],'#b9b5aa')+
     `<rect x="22" y="37" width="${26*Math.min(v,7)}" height="22" fill="${colors[0]}"/>`+
     (v>7?trace([[x(7),48],[x(v),48]],colors[1]):'')+trace([[x(7),11],[x(7),72]],'var(--fg)',true)+spot(x(v),48,colors[1],6)+
     [0,2,4,7,10,12].map(i=>labelAt(x(i),91,i)).join(''))
   }
   const {intervals,s}=pieces(v),X=t=>54+41*t,Y=q=>126-102*q
   return figureSvg(161,intervals.map(([a,b,q])=>`<rect x="${X(a)}" y="${Y(q)}" width="${X(b)-X(a)}" height="${102*q}" fill="${colors[0]}" fill-opacity=".18"/>`).join('')+
    trace([...intervals.flatMap(([a,b,q])=>[[X(a),Y(q)],[X(b),Y(q)]]),[X(v),Y(s)]],colors[0])+
    (v>=3?trace([[X(3),Y(.8)-7],[X(3),Y(.8)+7]],colors[1]):'')+
    (stage===2&&v<7?trace([[X(v),126],[X(v),Y(s)],[X(7),Y(s)],[X(7),126],[X(v),126]],colors[1],true):'')+
    trace([[X(0),14],[X(0),126],[X(7),126]],'#8d8b7f')+spot(X(v),Y(s),colors[0])+
    [0,.5,1].map(q=>labelAt(48,Y(q)+4,percent(q,0),'end')).join('')+
    Array.from({length:8},(_,i)=>labelAt(X(i),149,i)).join(''))
  }
  function render(v){
   if(!stage)return {display:v,values:[['Days counted',Math.min(v,7)],['Outside week',Math.max(0,v-7)]],
    hint:v>=7?'Seven days is the maximum. Later cancellations leave the first week unchanged.':'Every extra day before day seven counts in full for this subscriber.'}
   const {area,s}=pieces(v)
   if(stage===1)return {display:number(v,1),values:[['Retention',percent(s,1)],['Area · days',number(area,2)]],
    hint:v===7?'The full shaded area estimates 4.93 active days per subscriber in week one.':`Another tenth of a day adds ${number(.1*s,3)} days on average at this height.`}
   return {display:v,values:[['So far',number(area,2)],['Extra ≤',number((7-v)*s,2)],['Total ≤',number(area+(7-v)*s,2)]],
    hint:v===7?'Follow-up covers the week. There is still sampling uncertainty.':`${number(area+(7-v)*s,2)} days assumes no further drop. The dashed area is unknown. These bounds hold the estimated curve fixed and ignore sampling error.`}
  }
  return {source,draw,render}
 }
 const inferenceFigures={'censoring-and-survival':survivalProof,'paired-and-clustered-data':pairProof,'confounding-and-standardization':balanceMix,'multiple-tests-and-stopping':holmProof,'power-and-sample-size':designProof,'testing-a-claim':contestProof,}
