// How the same quantities behave in Advertising and Smarket.

 function vectorProof([base,tv,radio],stage){
  const start=base+5*tv+1.16*radio,cut=v=>v===2450?10000*tv/radio:v
  const source=[
   'Advertising · Rounded two-channel model. Each bar shows the change in predicted sales. The tick nearest balance uses the exact offset, $10,000 × 0.46 ÷ 1.88.',
   'Budget changes use $10,000 blocks. The blue line points along the weights. The red line shows your change. The starting forecast of 7.4008 thousand rounds to 7,401 sales.',
   'Fitted weights · TV 0.46, radio 1.88. Try other weights below. Compare sales for equal budgets ($10k each) and market 171 ($50k TV, $11.6k radio).'
  ][stage]
  function draw(v){
   if(!stage){
    const y=i=>33+46*i
    return figureSvg(120,[460,.1*cut(v)*radio].map((n,i)=>
     labelAt(3,y(i)+5,i?'Radio −':'TV +','start')+`<rect x="84" y="${y(i)-10}" width="${n*.218}" height="20" rx="2" fill="${colors[i]}"/>`+labelAt(354,y(i)+5,number(n),'end')
    ).join('')+trace([[184.28,7],[184.28,108]],'var(--fg)',true))
   }
   if(stage===1){
    const p=(x,y)=>[62+53*x,121-53*y],o=p(0,0),t=v/10000
    const z=p(t,-t*tv/radio),tip=p(tv,radio)
    return figureSvg(195,trace([[15,121],[338,121]],'#b9b5aa')+trace([[62,12],[62,183]],'#b9b5aa')+
     trace([o,tip],colors[0])+spot(...tip,colors[0])+trace([o,z],colors[1])+spot(...z,colors[1])+
     labelAt(101,28,'Weights','start')+labelAt(340,112,'TV','end')+labelAt(49,34,'Radio','end')+
     (v>=2500?trace([[.1*tv,.1*radio],[.1*(tv+radio),.1*(radio-tv)],[.1*radio,-.1*tv]].map(a=>p(...a)),'var(--fg)'):''))
   }
   const forecast=(t,r,w)=>base+t*w+r*(tv+radio-w)
   return `<table class="proofLedger"><thead><tr><th>Market</th><th>Fitted</th><th>Trial</th></tr></thead><tbody>${[[1,1],[5,1.16]].map(([t,r],i)=>
    `<tr><th>${i?'171':'Equal'}</th><td>${number(1000*forecast(t,r,tv))}</td><td class="emphasis">${number(1000*forecast(t,r,v))}</td></tr>`).join('')}</tbody></table>`
  }
  function render(v){
   if(!stage){
    const delta=460-.1*radio*cut(v)
    return {display:(cut(v)!==v?'≈ ':'')+'$'+number(cut(v)),values:[['TV adds',460],['Radio loses',number(460-delta,1)],['Net change',number(Math.abs(delta)<1e-6?0:delta,1)]],
     hint:v===2450?'The two terms cancel. The budgets changed by different amounts because radio has more weight per dollar.':delta>0?'TV still adds more. Increase the radio cut.':'Radio took away too much. Reduce the cut.'}
   }
   if(stage===1){
    const t=v/10000,h=t*tv/radio
    return {display:'$'+number(v),values:[['TV total','$'+number(50000+v)],['Radio total','$'+number(11600-10000*h)],['Predicted',number(1000*start)]],
     hint:!v?'No budget change yet. Raise TV to trace the perpendicular direction.':`${number(1000*tv*t)} sales added on TV, ${number(1000*radio*h)} removed on radio. The dot product is zero. Total spending rises by $${number(v-10000*h)}.`}
   }
   return {display:number(v,2),values:[['TV',number(v,2)],['Radio',number(tv+radio-v,2)],['Sum',number(tv+radio,2)]],
    hint:'Equal budgets tell us only the sum. Unequal ones can distinguish the weights. Neither comparison proves what caused sales.'}
  }
  return {source,draw,render}
 }

 function dayProof(_,stage){
  const paths=Array.from({length:8},(_,i)=>[4,2,1].map(bit=>Number(Boolean(i&bit))))
  const source=[
   'D means Down, U means Up. Read left to right. Each sequence has a 1 in 8 chance. Blue marks the matches.',
   'Three independent days · Blue marks two Downs. UDD, DUD and DDU each need two Downs and one Up. The three paths are equally likely.',
   'Illustration · The bars show probabilities for the number of Downs in a three-day block. Each day still has a 50% chance of Down.'
  ][stage]
  function groups(v){
   const p=stage===1?v/100:.5,q=stage===2?v/100:0
   return paths.map(bits=>{
    const k=total(bits),chance=p**k*(1-p)**(3-k)*(1-q)+(k===0||k===3?q/2:0)
    return {bits,k,chance,match:k===(stage?2:v)}
   })
  }
  function draw(v){
   const trials=groups(v)
   if(stage===2){
    const mass=[0,1,2,3].map(k=>total(trials.filter(t=>t.k===k).map(t=>t.chance)))
    return figureSvg(164,mass.map((p,i)=>{
     const x=51+86*i,h=p*195
     return `<rect x="${x-27}" y="${123-h}" width="54" height="${h}" fill="${colors[i===2?1:0]}"/>`+
      labelAt(x,114-h,percent(p,1))+labelAt(x,149,i)
    }).join(''))
   }
   return `<div class="votePatterns">${trials.map(({bits,chance,match})=>
    `<div><div>${bits.map(d=>`<b ${match?'':'style="background:#69685e"'}>${d?'D':'U'}</b>`).join('')}</div><span>${stage?(chance>0&&chance<.0005?'&lt;0.1%':percent(chance)):match?'Yes':'—'}</span></div>`).join('')}</div>`
  }
  function render(v){
   const trials=groups(v),wins=trials.filter(row=>row.match),prob=total(wins.map(row=>row.chance))
   if(!stage)return {display:v,values:[['Matching paths',wins.length+' / 8'],['Chance',percent(prob)]],
    hint:v===3?'Only DDD. Try two Downs and find the day that goes Up.':v===2?'UDD, DUD and DDU. Three different positions for the one Up day.':'Count how many ways you can place the Down days.'}
   if(stage===1)return {display:v+'%',values:[['Each match',percent(prob/3,2)],['Two Downs',percent(prob,2)]],
    hint:`3 × ${number(v/100,2)}² × ${number(1-v/100,2)} ≈ ${percent(prob,2)}. ${v===100?'All three go Down. We needed exactly two.':'Try 100%. Why would more Downs stop helping?'}`}
   return {display:v+'%',values:[['Mean days','1.50'],['Two Downs',percent(prob,2)],['Three Downs',percent(trials[7].chance,2)]],
    hint:v===100?'Three Downs jumps from 12.5% to 50%. Only zero and three are possible. Their average stays at 1.5.':'Only the independent flips can produce two Downs. Each day still contributes ½ to the mean.'}
  }
  return {source,draw,render,choices:!stage?['0 Down','1 Down','2 Down','3 Down']:null}
 }

 function likelihoodProof(days,stage){
  const k=stage===1?4:3
  const down=days.slice(0,k).filter(d=>d[1]<0).length
  const likelihood=p=>p**down*(1-p)**(k-down)
  const source=[
   'Smarket · DDD. Horizontal axis = daily Down chance. Height = chance of these three days in order.',
   'Smarket · DDDU. Same axes, zoomed in vertically. The dashed line marks the best fit.',
   'DDD · Updated belief (posterior) after adding starting votes. Blue dot = posterior peak. Red line = next-day forecast. Each curve scales to its own peak.'
  ][stage]
  const peak=v=>stage===2?(v+down-1)/(2*v+k-2):down/k
  const mean=v=>(v+down)/(2*v+k)
  function draw(v){
   const f=stage===2?p=>p**(v+down-1)*(1-p)**(v+k-down-1):likelihood
   const x=p=>22+316*p,y=p=>123-100*f(p)/f(peak(v))
   const p=stage===2?peak(v):v/100
   return figureSvg(158,trace([[22,14],[22,123],[338,123]],'#b9b5aa')+
    trace(Array.from({length:201},(_,i)=>[x(i/200),y(i/200)]),colors[0])+
    trace([12,123].map(yy=>[x(stage===2?mean(v):peak(v)),yy]),stage===2?colors[1]:'#77756b',true)+
    spot(x(p),y(p),stage===2?colors[0]:colors[1],6)+[0,.25,.5,.75,1].map(a=>labelAt(x(a),147,percent(a,0))).join(''))
  }
  function render(v){
   if(stage===2)return {display:v,values:[['Posterior peak',percent(peak(v),1)],['Forecast',percent(mean(v),1)],['Next Down',(v+down)+' / '+(2*v+k)]],
    hint:'The forecast averages over the whole curve. '+(v===1?'Even a curve peaking at 100% leaves room for an Up day.':'We started with '+2*v+' votes split evenly. Adding three Downs shifts the forecast above 50%.')}
   const p=v/100,f=likelihood(p)
   const note=p===peak(v)?stage?'Three Downs in four days. Both higher and lower guesses fit worse.':'Perfect fit to three days. Try using that forecast on day four.':
    p<peak(v)?'Move right. A higher chance of Down would make this sequence more likely.':'Move left. We need to leave room for the Up day.'
   return {display:v+'%',values:[['Sequence',f>0&&f<.00001?'<0.001%':percent(f,3)],['Log likelihood',f?number(Math.log(f),3):'−∞']],
    hint:number(p,2)+'³'+(stage?' × '+number(1-p,2):'')+' gives the sequence chance. '+note}
  }
  return {source,draw,render}
 }

 function chainProof([x,,actual],stage){
  const source=[
   'Advertising · One market. Five blocks of TV spending. Results in units sold. Loss squares the miss in thousands.',
   'Blue curve = squared miss. The line between the dots shows the average slope. The dashed line shows the starting slope.',
   'Weight runs left to right. A dot below the dashed line beats the starting loss of 1. The lowest loss is at 0.66.'
  ][stage]
  const change=v=>stage===2?v*10:v
  const loss=h=>(x*h-1)**2
  function draw(v){
   const h=change(v)
   if(!stage){
    return `<table class="proofLedger"><thead><tr><th>Market 171</th><th>Start</th><th>Trial</th></tr></thead><tbody>${[
     ['TV weight',.46,.46+h,3],['Estimate',7400,7400+x*h*1000,0],['Miss',-1000,x*h*1000-1000,0],['Loss',1,loss(h),4]
    ].map(([label,a,b,d])=>`<tr><th>${label}</th><td>${number(a,d)}</td><td class="emphasis">${number(b,d)}</td></tr>`).join('')}</tbody></table>`
   }
   const X=t=>28+600*t,Y=z=>142-z*55,p=t=>[X(t),Y(loss(t))]
   const line=stage===1?trace([p(0),[X(.1),Y(0)]],'var(--fg)',true):trace([p(0),[X(.5),Y(1)]],'var(--fg)',true)
   return figureSvg(180,trace([[28,8],[28,142],[328,142]],'#b9b5aa')+line+
    trace(Array.from({length:101},(_,i)=>p(i/200)),colors[0])+
    (stage===1?trace([p(0),p(h)],colors[1]):trace([p(h),[X(h),142]],colors[1],true))+
    spot(...p(0),colors[0],6)+spot(...p(h),colors[1])+
    [0,.2,.4,.5].map(t=>labelAt(X(t),165,number(.46+t,2))).join('')+
    [0,1,2].map(z=>labelAt(16,Y(z)+5,z,'end')).join(''))
  }
  function render(v){
   const h=change(v),l=loss(h)
   if(!stage){
    const delta=x*h*1000
    return {display:number(v,3),values:[['Actual',number(1000*actual)],['Estimate change',number(delta)]],
     hint:`5 × ${number(h,3)} × 1,000 = ${number(delta)}. Only the estimate moves. ${v===.2?'The miss vanishes.':v>.2?'We now predict too many.':'Try +0.20 to close the gap.'}`}
   }
   if(stage===1)return {display:number(v,3),values:[['Loss change',number(l-1,5)],['Avg. slope',number((l-1)/h,3)],['At start','−10']],
    hint:'A drop gives a negative change. Divide by '+number(h,3)+'. '+(h===.4?'The endpoints have equal loss. The curve still dips between them.':h<.02?'The two points almost overlap. The slope approaches −10 as the gap shrinks.':'Reduce the gap to measure the slope nearer the blue dot.')}
   return {display:number(v,3),values:[['Step',number(h,2)],['Weight',number(.46+h,2)],['New loss',number(l,4)]],
    hint:'Step = 10 × '+number(v,3)+'. '+(!v?'No movement.':v<.02?'Still moving toward the lowest point.':v===.02?'We hit the bottom in one step.':v<.04?'Past 0.66, still closer than the start. Try 0.045.':v===.04?'The same distance beyond the bottom. No gain.':'Further away than at the start. Try a rate below 0.04.')}
  }
  return {source,draw,render}
 }

 function spreadProof([hits,n],stage){
  const p=hits/n,sd=Math.sqrt(p*(1-p)),baseline=sd/Math.sqrt(n)
  const source=[
   'Bar height = chance of that many correct days. Dashed line = average count. Spread means standard deviation. Accuracy spread uses percentage points.',
   'Normal approximation · Bars show approximate 95% intervals centered on 112/252. Standard error (SE) is in percentage points.',
   'Both studies have 252 days. Here the bars show ±1 SE. The previous 95% intervals used ±1.96 SE. The correlation is hypothetical.'
  ][stage]
  function se(v){return stage===1?sd/Math.sqrt(v):baseline*Math.sqrt(1+(n-1)*v)}
  function draw(v){
   if(!stage){
    const x=i=>24+312*i/v,w=Math.min(44,238/v),mass=[(1-p)**v]
    for(let i=1;i<=v;i++)mass.push(mass[i-1]*(v-i+1)*p/(i*(1-p)))
    return figureSvg(154,mass.map((q,i)=>{
     const h=180*q
     return `<rect x="${x(i)-w/2}" y="${119-h}" width="${w}" height="${h}" fill="${colors[0]}"/>`+labelAt(x(i),142,i)
    }).join('')+trace([[x(p*v),10],[x(p*v),119]],'var(--fg)',true))
   }
   const x=f=>180+850*(f-p),scale=stage===1?1.96:1
   return figureSvg(151,trace([[180,5],[180,121]],'#929182',true)+[baseline,se(v)].map((s,i)=>{
    const y=42+i*61,w=s*scale,c=colors[i]
    const title=stage===1?number(i?v:n)+' days':i?'Shared noise':'Independent'
    return labelAt(4,y-17,title,'start')+labelAt(354,y-17,percent(p-w,1)+' – '+percent(p+w,1),'end')+
     trace([[x(p-w),y],[x(p+w),y]],c)+spot(x(p-w),y,c)+spot(x(p+w),y,c)+spot(180,y,c,6)
   }).join('')+[.3,p,.6].map(t=>labelAt(x(t),140,percent(t,t===p?2:0))).join(''))
  }
  function render(v){
   const s=se(v)
   if(!stage)return {display:v,values:[['Avg. right',number(p*v,2)],['Count spread',number(sd*Math.sqrt(v),2)],['Accuracy spread',number(100*sd/Math.sqrt(v),2)]],
    hint:`Count spread ÷ ${v} × 100 ≈ ${number(100*sd/Math.sqrt(v),2)} points. ${v===1?'A single draw gives 0% or 100%.':'A single result now changes accuracy by '+number(100/v,2)+' points.'}`}
   if(stage===1)return {display:number(v),values:[['SE',number(100*s,2)],['Lower',percent(p-1.96*s,2)],['Upper',percent(p+1.96*s,2)]],
    hint:`With 252 independent days, SE is ${number(100*baseline,2)} points. ${v===4*n?'Quadrupling the data halves the interval width.':v>4*n?'Less than half the starting width.':'Try 1,008 days. The center stays fixed.'}`}
   return {display:number(v,3),values:[['Effective days',number(n/(1+(n-1)*v),1)],['SE · points',number(100*s,2)],['SE ratio',number(s/baseline,2)+'×']],
    hint:v?'Shared noise leaves the precision of about '+number(n/(1+(n-1)*v))+' independent days. In real data, check how dependence changes with the time gap.':'Zero correlation gives the original spread. Try even a small positive value.'}
  }
  return {source,draw,render}
 }
 const mathFigures={'uncertainty':spreadProof,'gradients':chainProof,'likelihood':likelihoodProof,'distributions':dayProof,'vectors':vectorProof,}
