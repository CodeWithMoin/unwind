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
 const mathFigures={'distributions':dayProof,'vectors':vectorProof,}
