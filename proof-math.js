// How the same quantities behave in Advertising and Smarket.

 function vectorProof([base,tv,radio],stage){
  const start=base+5*tv+1.16*radio,cut=v=>v===2450?10000*tv/radio:v
  const source=[
   'Advertising · Rounded two-channel model. Each bar shows the change in predicted sales. The tick nearest balance uses the exact offset, $10,000 × 0.46 ÷ 1.88.',
   'Budget changes use $10,000 blocks. The blue line points along the weights. The red line shows your change. The starting forecast of 7.4008 thousand rounds to 7,401 sales.',
   'Thought experiment · Equal budgets here mean $10,000 per channel. Market 171 actually spent $50,000 on TV and $11,600 on radio. Predictions in sales units.'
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
   return `<table class="proofLedger"><thead><tr><th>Market</th><th>Before</th><th>Now</th></tr></thead><tbody>${[[1,1],[5,1.16]].map(([t,r],i)=>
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
    hint:'When the two inputs are equal, only the sum matters. Market 171 breaks the tie because it spent much more on TV.'}
  }
  return {source,draw,render}
 }
 const mathFigures={'vectors':vectorProof,}
