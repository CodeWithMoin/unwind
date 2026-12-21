// Display coordinates are rounded at build time. The models use full-data sufficient statistics.
window.lessonCharts=({blue,red,green,ink,fmt,label,line,svg,headline,key})=>{
const dots=ADVERTISING_DOTS
// A short trace changes what to attend to on each mathematical step.
const trace=shape=>`<g class="mathTrace">${shape}</g>`
const n=v=>Math.round(v).toLocaleString('en-US')
const units=v=>n(v*1000)
const change=v=>Math.round(v)===0?'0':(v>0?'+':'')+n(v)
const point=(x,y,c,r=3,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="2"/>`
const legend=(a,b)=>key(`<span class="blueText">━ ${a}</span>　<span class="redText">━ ${b}</span>`)
const interactive=(span,chart)=>chart.replace('<svg ',`<svg data-span="${span}" `)
const compareRows=(headers,rows)=>`<table class="wages"><thead><tr>${headers.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr><th>${row[0]}</th><td>${row[1]}</td><td>${row[2]}</td></tr>`).join('')}</tbody></table>`
const eq=(a,b)=>fmt(a,3)+(b>=0?' + ':' − ')+fmt(Math.abs(b),5)+' × TV'
function plot({xmax=300,ymax=30,ymin=0,horizontal='TV budget ($k)',ticks=3}={}){
 const x=t=>36+308*t/xmax,y=v=>171-152*(v-ymin)/(ymax-ymin)
 const grid=Array.from({length:4},(_,i)=>{
  const value=ymin+(ymax-ymin)*i/3
  return label(16,y(value)+4,fmt(value)+'k')+line(36,y(value),344,y(value))
 }).join('')+
 Array.from({length:ticks+1},(_,i)=>label(x(i*xmax/ticks),188,fmt(i*xmax/ticks))).join('')+
 label(190,207,horizontal+' · sales on vertical axis','#585851',12)
 const segment=(a,b,color,extra='')=>line(x(0),y(a),x(xmax),y(a+b*xmax),color,'stroke-width="2.4" '+extra)
 const cloud=(limit=200)=>`<g fill="#557999" opacity=".58">${dots.slice(0,limit).map(([a,b])=>point(x(a),y(b),'inherit',limit===200?2.45:3.9)).join('')}</g>`
 return {x,y,grid,segment,cloud}
}
function fit(out,[start,gain],step,frame,probe,run){
 const {x,y,grid,cloud,segment}=plot({ymax:36})
 const {predicted,miss,intercept,slope,xMean,yMean,bars}=out
 const [trial,best,total]=bars.map(e=>e[1])
 const px=x(230.1),py=y(22.1)
 const rmse=rss=>units(Math.sqrt(rss/200))
 const impact=miss*miss,rest=trial-impact
 const picked=start===6&&(gain===70||gain===60)
 const focusLine=step<0&&picked
 let other=''
 if(focusLine){
  const scores=[70,60].map(g=>{
   const row=run(6,g)
   return [units(Math.abs(row.miss)),units(Math.sqrt((row.bars[0][1]-row.miss**2)/199))]
  })
  other=`<div class="marketContrast"><table class="wages"><thead><tr><th>Sales units</th>${[70,60].map(g=>`<th class="${g===gain?'selected':''}">Gain ${g}</th>`).join('')}</tr></thead><tbody>${['Gap to black dot','Other 199 · RMSE'].map((name,i)=>`<tr><th>${name}</th>${scores.map((s,j)=>`<td class="${gain===[70,60][j]?'selected':''}">${s[i]}</td>`).join('')}</tr>`).join('')}</tbody></table>
   <p>${gain===70?'The red line nearly hits the black dot. Try 60 to see what happens to the other markets.':'The dot stays at 22,100 sales. Flattening the red line moves its prediction down by 2,301. The bigger miss here is outweighed by smaller errors elsewhere.'}</p></div>`
 }
 const highlight=step===1?line(x(xMean),y(yMean),x(xMean),171,ink,'stroke-dasharray="4 3"')+
    point(x(xMean),y(yMean),ink,5,'white')+label(x(xMean),y(yMean)-12,'Mean budget & sales',ink):''
 const compare=step===2?segment(yMean,0,ink,'stroke-dasharray="5 4"'):''
 const guide=step===0?`<g stroke="${red}" opacity=".36">${dots.slice(1,14).map(([t,s])=>line(x(t),y(s),x(t),y(start+gain*t/1000),red)).join('')}</g>`:''
 return {
  caption:'One market · sales in units',
  summary:`22,100 actual − ${units(predicted)} predicted = ${change(miss*1000)}`,
  evidence:['From one miss to 200 markets',`<p>First measure sales in thousands. The highlighted market’s miss is ${fmt(miss,4)} thousand units. Squaring it gives ${fmt(impact,3)}. A miss of the same size in the other direction costs just as much.</p>`+
   `<p>Add the other 199 squared misses. ${fmt(impact,3)} + ${fmt(rest,3)} ≈ ${fmt(trial,3)}. This is the residual sum of squares (RSS) in squared thousands of units.</p>`+
   `<p>Divide by 200 and take the square root to get root mean squared error (RMSE). For your line, √(${fmt(trial,3)} ÷ 200) × 1,000 ≈ ${rmse(trial)} units. Both scores rank these lines in the same order.</p>`+
   `<p>The table uses thousands for sales and TV dollars. The background dots are rounded for display. All scores use the original measurements.</p>`+
   compareRows(['Line','Prediction','RSS'],[['Yours',eq(start,gain/1000),fmt(trial,2)],['Best',eq(intercept,slope),fmt(best,2)],['Flat',fmt(yMean,3),fmt(total,2)]])],
  body:`<div class="marketMath"><span>Actual<b>22,100</b></span>−<span>Predicted<b>${units(predicted)}</b></span>=<span>Miss<b>${change(miss*1000)}</b></span></div>`+
   svg('TV advertising versus sales. The highlighted market sold 22,100 units. Your prediction is '+units(predicted)+'.',
    grid+cloud()+compare+guide+segment(intercept,slope,blue)+
    segment(start,gain/1000,red,'class="sweep" pathLength="1"')+
    line(px,py,px,y(predicted),ink,'stroke-width="2.6"')+
    point(px,y(predicted),'white',focusLine?6:4,red)+point(px,py,ink,focusLine?4:4.4,'white')+highlight+
    (focusLine?line(px-54,py-31,px-3,py-6,ink)+label(px-65,py-37,'Actual 22,100',ink,13):''),214)+
   legend('Best fit','Your line')+
   key('Training RMSE · sales units across all 200 markets')+
   `<div class="scorePair errors fitScores"><span>Best fit <b>${rmse(best)}</b></span><span>Your line <b>${rmse(trial)}</b></span></div>`+
   (step<0?`<div class="marketPicks"><button data-scenario="hit" aria-pressed="${start===6&&gain===70}">Near hit at 70</button><button data-scenario="tilt" aria-pressed="${start===6&&gain===60}">Compare at 60</button></div>`+other:''),
  math:[`ŷ = ${start} + ${fmt(gain/1000,3)} × 230.1 = ${fmt(predicted,4)}. Residual = 22.1 − ${fmt(predicted,4)} = ${fmt(miss,4)}. Its square ≈ ${fmt(miss**2,3)}.`,
   `b = ${fmt(out.xy,3)} ÷ ${fmt(out.xx,3)} ≈ ${fmt(slope,6)}. Then a = ${yMean} − b × ${xMean} ≈ ${fmt(intercept,4)}.`,
   `Best R² = 1 − ${fmt(best,2)}/${fmt(total,2)} ≈ ${fmt(1-best/total,3)}. Your R² ≈ ${fmt(1-trial/total,3)}. The dashed line predicts the mean.`]
 }
}
// Exact sufficient-statistic simulation under the Gaussian linear model.
// In an orthonormal basis, independent standard normal coordinates 1 and 2
// determine the intercept at mean TV and the slope. The remaining 198
// determine residual scatter. The last draw is for a fresh observation.
let studies
function modelStudies(){
 if(studies)return studies
 let state=47
 const uniform=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)+.5)/4294967296
 const normal=()=>Math.sqrt(-2*Math.log(uniform()))*Math.cos(2*Math.PI*uniform())
 studies=Array.from({length:100},()=>{
  const height=normal(),slope=normal()
  let sum=0
  for(let j=0;j<198;j++)sum+=normal()**2
  return {height,slope,scale:Math.sqrt(sum/198),fresh:normal()}
 })
 return studies
}
function coverageDemo(tv,t,h,coverage){
 const centered=(tv-147.0425)/Math.sqrt(1466819.02875)
 const trials=modelStudies().map(({height,slope,scale,fresh})=>{
  // All distances below are in units of the assumed noise standard deviation.
  const shift=height/Math.sqrt(200)+slope*centered
  const narrow=t*scale*Math.sqrt(h),wide=t*scale*Math.sqrt(1+h)
  return [Math.abs(shift)<=narrow,Math.abs(fresh-shift)<=wide,Math.abs(fresh-shift)<=narrow]
 })
 const counts=[0,1,2].map(i=>trials.filter(row=>row[i]).length)
 const strip=(i,title)=>`<div class="coverRow"><div>${title}<b>${counts[i]} / 100</b></div>
  <div class="coverTiles" role="img" aria-label="${title}. ${counts[i]} hits out of 100 simulated studies.">
   ${trials.map((row,j)=>`<i style="--i:${Math.floor(j/10)}" class="${row[i]?'contains':'outside'}"></i>`).join('')}
  </div></div>`
 return `<p>At a fixed $${tv}k budget, imagine collecting 200 markets and fitting the line again. Repeat that study 100 times. Each square is one simulated study. A cross means its interval missed.</p>
  ${strip(0,'Confidence interval → mean')}
  ${strip(1,'Prediction interval → new market')}
  <p>We aim for ${coverage}% coverage in the long run. A batch of 100 can differ. Change the coverage above to compare on the same studies.</p>
  <p><strong>What if we mix them up?</strong> Using the narrow range for a new market catches only ${counts[2]} of 100.</p>
  ${strip(2,'Confidence interval → new market')}
  <p>This simulation assumes the fitted line is the truth, keeps the TV budgets fixed and uses independent normal errors with constant spread. Each study gets a fresh market too. The actual Advertising dots vary in spread. Check coverage on new data before relying on these ranges.</p>`
}

function intervals({b,mean,s,t,h,average,single},[tv,level],step){
 const {x,y,grid,cloud,segment}=plot({xmax:320,ymin:-3,ymax:30,ticks:4})
 const fit=v=>14.0225+b*(v-147.0425)
 const budgets=Array.from({length:65},(_,i)=>i*5)
 const band=(extra,c)=>{
  const boundary=sign=>budgets.map(v=>[x(v),y(fit(v)+sign*t*s*Math.sqrt(extra+1/200+(v-147.0425)**2/1466819.02875))])
  return `<polygon class="unfold" points="${boundary(1).concat(boundary(-1).reverse()).join(' ')}" fill="${c}" opacity=".12"/>`
 }
 const interval=(m,color)=>line(x(tv),y(mean-m),x(tv),y(mean+m),color,'stroke-width="3"')+
  [-1,1].map(d=>line(x(tv)-6,y(mean+d*m),x(tv)+6,y(mean+d*m),color,'stroke-width="2"')).join('')
 const coverage=[90,95,99][level]
 const showMean=step!==0,showSingle=step!==0&&step!==1
 const marks=step===0?trace(dots.slice(0,20).map(([u,v])=>line(x(u),y(v),x(u),y(fit(u)),red)).join('')):''
 return {
  caption:coverage+'% intervals · TV only',
  detail:step===0?'Vertical gaps from the fitted line show the scatter in sales.':step===1?'The blue band accounts for uncertainty in the average. The next step adds individual variation.':'',
  summary:'Mean ±'+units(average)+' · One market ±'+units(single),
  evidence:['Repeat 100 simulated studies',`<p>For a $${tv}k budget the mean prediction is ${units(mean)}. The blue interval extends ${units(average)} units either way. The orange one extends ${units(single)}. The mean uses information from 200 markets. If one sells 3,000 extra units and another at the same budget sells 3,000 fewer, those surprises cancel in their average. A single new market has no partner to balance its surprise. The prediction interval allows for that extra variation.</p>`+coverageDemo(tv,t,h,coverage)],
  body:headline('Predicted units',units(mean))+
   interactive(320,svg('At a TV budget of '+tv+' thousand dollars the margin is '+units(average)+' units for the mean, '+units(single)+' for an individual market.',
    grid+(showSingle?band(1,red):'')+(showMean?band(0,blue):'')+cloud()+marks+segment(fit(0),b,blue)+
    (showSingle?trace(interval(single,red)):'')+(showMean?trace(interval(average,blue)):'')+point(x(tv),y(mean),'white',3,ink),214))+
   `<div class="intervalReadout"><div class="blueText">Mean · confidence interval <b>${units(mean-average)} – ${units(mean+average)}</b></div>
    <div class="redText">New market · prediction interval <b>${units(mean-single)} – ${units(mean+single)}</b></div></div>`+
   (tv>296.4?key('Beyond the highest observed TV budget'):'')+
   (mean<single?key('Sales cannot be negative. The lower endpoint shows where this model breaks down.') : ''),
  math:[`s = √(2102.53 ÷ 198) ≈ ${fmt(s,3)}k sales. Predicted mean = ${fmt(mean,3)}k.`,
   `h = 1/200 + (${tv} − 147.0425)² / 1466819.03 ≈ ${fmt(h,5)}. Mean margin ≈ ${fmt(t,3)} × ${fmt(s,3)} × √${fmt(h,5)} ≈ ${fmt(average,3)}k.`,
   `One-market margin ≈ ${fmt(t,3)} × ${fmt(s,3)} × √(1 + ${fmt(h,5)}) ≈ ${fmt(single,3)}k. That’s ${fmt(single/average)} times as wide.`]
 }
}
function multiple({simple,adjusted,slope,change:delta,remaining,vif,limits,se},[news,adjust],step){
 const {x,y,grid,segment}=plot({xmax:100,ymin:12,ymax:18,horizontal:'Newspaper budget ($k)',ticks:4})
 const val=(b,x)=>14.0225+(x-30.554)*b
 const mode=step===0?0:step===1?1:adjust
 const active=mode?adjusted:simple
 const color=mode?red:blue
 const budgets=[...new Set([30,news,...(news===30?[60]:[])])].sort((a,b)=>a-b)
 const location=v=>28+(v+20)*2.76
 const [low,high]=limits[mode]
 const range=svg('95% confidence interval for the selected slope. '+fmt(low,1)+' to '+fmt(high,1)+' sales units per thousand dollars.',
  line(28,32,331.6,32)+line(location(0),6,location(0),43,ink,'stroke-dasharray="3 3"')+
  line(location(low),24,location(high),24,color,'stroke-width="3"')+
  [low,high].map(v=>line(location(v),17,location(v),31,color,'stroke-width="2"')).join('')+
  point(location(active*1000),24,color,5,'white')+
  [-20,0,20,40,60,80].map(v=>label(location(v),53,v)).join(''),60)
 const bracket=step===2?trace(line(x(30),160,x(news),160,ink,'stroke-width="2"')+
    [30,news].map(v=>line(x(v),155,x(v),165,ink,'stroke-width="2"')).join('')+
    label((x(30)+x(news))/2,150,change(news-30)+'k budget')):''
 const models=[simple,adjusted].map((b,i)=>{
  const c=i===0?blue:red
  const colorStep=mode
  return segment(val(b,0),b,c,i===colorStep?'':'stroke-dasharray="5 4" opacity=".64"')+
    point(x(news),y(val(b,news)),c,i===colorStep?5:3,'white')
 }).join('')
 return {
  caption:'Newspaper · 200 markets',
  detail:step===0?'First compare all markets using just newspaper spending.':step===1?'Now hold TV and radio fixed. The red line shows almost no predicted change.':'',
  summary:`${change(1000*(news-30)*active)} units vs $30k`,
  evidence:['Compare the budgets and slope uncertainty',
    `<p>Predicted unit sales. The adjusted model holds TV at about $147,043 and radio at $23,264, their sample averages.</p>`+
    compareRows(['Newspaper','Alone','Adjusted'],budgets.map(v=>['$'+v+'k',units(val(simple,v)),units(val(adjusted,v))]))+
    `<p><strong>${mode?'TV and radio fixed':'Newspaper alone'}.</strong> Per $1,000, the fitted change is ${fmt(active*1000,2)} units. The model-based 95% confidence interval runs from ${fmt(low,1)} to ${fmt(high,1)} units.</p>`+
    range+`<p>${mode?'The interval crosses zero. A small gain or loss is plausible. We have little evidence of a separate linear association.':'The whole interval sits above zero. But newspaper spending can move with the other budgets.'} The comparison cannot establish cause.</p>
    <p>Standard error ${fmt(1000*se[mode],2)} units. Use the fitted slope ± 1.972 standard errors. These t intervals assume a linear mean with independent normal errors of constant variance.</p>`],
  body:headline('Change from $30k',change(1000*(news-30)*active)+' units')+
   interactive(100,svg(`At $${news}k, the difference from $30k in the highlighted comparison is ${change(1000*(news-30)*active)} units.`,
    grid+line(x(30),20,x(30),171,ink,'stroke-dasharray="3 3"')+
    label(x(30),12,'$30k reference')+line(x(news),y(val(active,news)),x(news),171,ink)+models+bracket+
    point(x(30),y(val(active,30)),ink,4,'white'),214))+
   legend('Newspaper alone','TV & radio fixed')+
   `<div class="scorePair errors partialSlopes"><span>Alone <b>${fmt(simple*1000,1)}</b></span><span>Fixed <b>${fmt(adjusted*1000,1)}</b></span></div>`+
   key('Predicted change in units per extra $1,000 in newspaper ads'),
  math:[`5,162.337 ÷ 94,387.357 ≈ ${fmt(simple,5)}. That’s ${fmt(simple*1000)} units per $1,000.`,
    `Leftover squared spread ≈ ${fmt(remaining,2)}. Adjusted slope ≈ ${fmt(adjusted,5)}. VIF ≈ ${fmt(vif,2)}.`,
    `(${news} − 30) × ${fmt(slope,6)} × 1,000 ≈ ${change(delta)} units.`]
 }
}
function interaction({a,b,c,d,extra,gains,at150},[radio,on],step,frame,tv=150){
 const {x,y,grid,segment}=plot({ymax:30})
 const end=step===2?200:step>=0?150:tv
 const gain=r=>1000*(end-100)*(b+d*r)
 const startAt=r=>a+c*r+(b+d*r)*100
 const difference=gains[1]-gains[0]
 const compare=`<div class="sameRadio">
  <div>Extra units per $1k of TV · $${radio}k radio</div>
  <div class="slopePair">${gains.map((v,i)=>`<span ${i===on?'class="chosen"':''}>${i?'With interaction':'Additive'}<b>${fmt(v)}</b></span>`).join('')}</div>
  <div>With interaction, predict ${fmt(Math.abs(difference))} ${difference>0?'more':'fewer'} units per $1k before rounding the slopes.</div>
 </div>`
 const detail='$100k to $'+end+'k TV. At $5k radio, '+n(gain(5))+' more units. At $'+radio+'k radio, '+n(gain(radio))+' more units.'
 const draw=(r,color)=>{
  const start=a+c*r,tilt=b+d*r
  const at=v=>y(start+tilt*v)
  const path=segment(start,tilt,color)
  if(step===0)return path+trace(point(x(0),at(0),color,4.5,'white'))
  if(step===1)return path+point(x(150),at(150),color,4.5,'white')
  return path+trace(line(x(100),at(100),x(end),at(100),color,'stroke-dasharray="3 3"')+
    line(x(end),at(100),x(end),at(end),color,'stroke-width="2.5"')+
    point(x(100),at(100),color,3.5,'white')+point(x(end),at(end),color,3.5,'white'))
 }
 return {
  caption:on?'TV × radio model':'Additive model',
  summary:`Per $1k of TV · ${fmt(gains[0])} additive · ${fmt(gains[1])} with interaction`,
  probe:step<0?{name:'New TV budget in thousands of dollars',min:101,max:250,value:tv,description:detail}:null,
  evidence:['Compare predicted sales and equations',
    compareRows(['TV spend','$5k radio','$'+radio+'k radio'],[
     ['$100k',units(startAt(5)),units(startAt(radio))],
     ['$'+end+'k',units(startAt(5)+gain(5)/1000),units(startAt(radio)+gain(radio)/1000)],
     ['Gain',n(gain(5)),n(gain(radio))]
    ])+`<p>At $${radio}k radio, multiply the TV increase in thousands by the slope. ${end-100} × ${fmt(extra,5)} ≈ ${n(gain(radio))} extra units. The model uses the full slope before rounding. These predictions alone cannot show what buying more ads would cause.</p><p>Budgets and sales in thousands. The number multiplying TV is the slope.</p><p class="blueText">$5k radio → ${eq(a+c*5,b+d*5)}</p>
    <p class="redText">$${radio}k radio → ${eq(a+c*radio,b+d*radio)}</p><p>${on?'The product adds '+fmt(d*radio,5)+' to the selected slope.':'Only the starting values can differ. Both lines have the same tilt.'}</p>`],
  body:(step<0?compare:headline('Gain per $1k of TV',fmt(extra)+' units'))+
   svg(`Sales against TV spending with $5k and $${radio}k radio budgets. ${on&&radio!==5?'The slopes differ.':'The slopes are the same.'}`,
    grid+line(x(end),20,x(end),171,'#827d73','stroke-dasharray="3 3"')+draw(5,blue)+draw(radio,red),214)+
   legend('$5k radio','$'+radio+'k radio')+
   (step<0?`<div class="probeText"><b>TV $100k → $${end}k · extra units predicted</b>
      <div class="scorePair errors tvGains"><span>$5k radio <b>+${n(gain(5))}</b></span><span>$${radio}k radio <b>+${n(gain(radio))}</b></span></div>At $${radio}k radio, ${end-100} × ${fmt(extra,3)} ≈ ${n(gain(radio))} extra units. The graph shows total sales (1k = 1,000).</div>`:
    key(step===0?'Dots show the starting values at zero TV spend.':step===2?'Vertical steps show the gains for $100k more TV.':`At $150k TV and $${radio}k radio → ${units(at150)} predicted units`))+
   (radio===5?key('Same radio budget · the lines overlap'):''),
  math:[`a ≈ ${fmt(a,4)}, b ≈ ${fmt(b,5)}, c ≈ ${fmt(c,5)}, d ≈ ${fmt(d,7)}. Budgets and sales in thousands.`,
   `R = ${radio}. Sales ≈ ${eq(a+c*radio,b+d*radio)}. At $150k TV, sales ≈ ${fmt(at150,3)}k.`,
   `1,000 × (${fmt(b,6)} + ${fmt(d,7)} × ${radio}) ≈ ${fmt(extra)} units per $1,000 of TV. Difference from $5k radio ≈ ${fmt(1000*d*(radio-5))} units.`]
 }
}
function leverage(out,[tv,surprise],step){
 const {x,y,grid,cloud,segment}=plot({xmax:600,ymax:48})
 const {original,slope,leverage:h,forecast,observed,residual,newX,newY,spread}=out
 const fitted=observed-residual
 const moved=h*surprise
 const presets=[110,600].map((v,i)=>`<button data-range="${v}" aria-pressed="${tv===v}">${i?'Far':'Typical'} · $${v}k</button>`).join('')
 const shift=step===1?trace(line(x(newX),22,x(newX),171,ink,'stroke-dasharray="3 4"')+
  line(x(tv),26,x(newX),26,ink,'stroke-width="2"')+label(x(newX),15,'Mean')):''
 return {
  caption:'12 markets + 1 hypothetical',
  detail:step===0?'The dotted gap is the surprise before fitting the new market.':step===1?'A budget far from the center has more leverage. The height of the dot does not enter this calculation.':'',
  summary:`Leverage ${fmt(h,3)} · New slope ${fmt(slope*1000)}`,
  evidence:['What moved? Check Cook’s distance',`<p>The new budget sits $${units(Math.abs(tv-out.x))} from the original mean. We recompute the entire line with this market included.</p>`+
   compareRows(['Sales in units','TV slope¹','At $'+tv+'k'],[['Before',fmt(original*1000,2),units(forecast)],['After',fmt(slope*1000,2),units(fitted)]])+`<p>¹ Predicted units per extra $1,000 of TV.</p>
    <p>Only the budget sets leverage. A change of 1,000 units in sales at this budget shifts its fitted sales by ${units(h)} units. At the current surprise, the fitted value moves by ${change(moved*1000)} units.</p>
    <p><b>Cook’s distance = ${fmt(out.cooksD,3)}</b>. This measures how much the predictions for all 13 budgets change when we leave the new market out. Larger values mean more influence. Inspect the record and compare fits before deciding what to do.</p>
    <p>In thousands of units, D ≈ ${surprise<0?'('+surprise+')':surprise}² × ${fmt(h,4)} ÷ (2 × ${fmt(out.variance,3)}). The variance estimate uses all 13 rows and 2 coefficients.</p>`],
  body:headline('Leverage',fmt(h,3))+
   interactive(600,svg(`Original slope ${fmt(original*1000)}, slope including the hypothetical market ${fmt(slope*1000)} units per thousand dollars.`,
    grid+cloud(12)+segment(out.y-original*out.x,original,blue)+shift+(step===0?'':segment(newY-slope*newX,slope,red))+
    line(x(tv),y(observed),x(tv),y(step===2?fitted:forecast),ink,'stroke-dasharray="3 3" stroke-width="1.6"')+
    point(x(tv),y(forecast),'white',4,blue)+(step===0?'':point(x(tv),y(fitted),'white',4,red))+point(x(tv),y(observed),ink,5,'white'),214))+
   (step===0?key('Blue line · original fit before seeing the new dot'):legend('Before new dot','Refit with dot'))+
   key(step===1?'Horizontal gap · distance from the new mean':'● Hypothetical market · '+(step===0?'original miss '+change(surprise*1000):'remaining miss '+change(residual*1000))+' units')+
   (step<0?`<div class="probeText">Forecast moved <b>${change(moved*1000)} units</b></div>
     <div class="transport leveragePicks" role="group" aria-label="Compare TV budgets with the same surprise">${presets}</div>`:''),
  math:[`Original prediction = ${fmt(forecast,2)}k. Add ${surprise}k → observed ${fmt(observed,2)}k.`,
   `h = 1/13 + (${tv} − ${fmt(newX,2)})² / ${fmt(spread,2)} ≈ ${fmt(h,3)}.`,
   `Residual = (1 − ${fmt(h,3)}) × ${surprise}k ≈ ${fmt(residual,2)}k. Slope change ≈ ${fmt((slope-original)*1000,2)} units per $1,000.`]
 }
}
fit.scenarios={hit:[6,70],tilt:[6,60]}
fit.question=(before,[start,gain],run)=>{
 const next=gain<=40?gain+10:gain-10
 const after=run(start,next)
 const error=o=>1000*Math.sqrt(o.bars[0][1]/200)
 const smaller=error(after)<error(before)
 const one=Math.abs(after.miss)<Math.abs(before.miss)
 const explain=one===smaller?'This market and the overall score move in the same direction.':
  smaller?'The other 199 markets save more squared error than this one adds.':'The other 199 markets add more squared error than this one saves.'
 return {
  prompt:`Keep starting sales at ${units(start)}. Change the gain from ${gain} to ${next} units per $1k of TV. Will the fit across all 200 markets get better or worse?`,
  values:[start,next],correct:smaller?0:1,
  why:`Training RMSE goes from ${fmt(error(before),1)} to ${fmt(error(after),1)} units. The highlighted gap goes from ${units(Math.abs(before.miss))} to ${units(Math.abs(after.miss))} units. ${explain}`
 }
}
intervals.question=({},[tv,level],run)=>{
 const target=level===1?0:1
 const {average,single}=run(tv,target)
 return {
  prompt:`At $${tv}k of TV and ${target?95:90}% coverage, which interval is wider?`,
  values:[tv,target],correct:single>average?1:0,
  why:`The average gets a margin of ±${units(average)} units. One new market gets ±${units(single)} because it can also land above or below the true average.`
 }
}
multiple.question=(before,[news,adjust],run)=>{
 const next=1-adjust
 const after=run(news,next)
 const size=o=>news===30?o.slope*1000:o.change
 const describe=v=>n(Math.abs(v))+(v>0?' more':' fewer')
 const question=news===30?'per extra $1k of newspaper ads':`when newspaper spending moves from $30k to $${news}k`
 return {
  prompt:`If we ${next?'hold TV and radio fixed':'use newspaper alone'}, will the predicted sales change ${question} be larger or smaller in size?`,
  values:[news,next],correct:Math.abs(size(after))>Math.abs(size(before))?0:1,
  why:`The prediction shifts from ${describe(size(before))} units to ${describe(size(after))}. Newspaper spending overlaps with other ad spending. Its separate association with sales is close to zero.`
 }
}
interaction.question=({gains},[radio,on])=>{
 const next=1-on
 return {
  prompt:`Keep radio at $${radio}k. If we switch to the ${next?'interaction':'additive'} model, will each extra $1k of TV predict more or fewer additional sales?`,
  values:[radio,next],correct:gains[next]>gains[on]?0:1,
  why:`The gain changes from ${fmt(gains[on],2)} to ${fmt(gains[next],2)} units per $1k of TV. The additive model gives TV the same slope at every radio budget. The interaction lets it grow with radio spending.`
 }
}
leverage.question=({},[tv,surprise],run)=>{
 const next=surprise===0?8:0
 const {slope,original,leverage,x}=run(tv,next)
 return {
  prompt:`Add a market with $${tv}k of TV and sales ${next?'8,000 units above':'exactly on'} the original line. Will the slope differ from the original?`,
  values:[tv,next],correct:next?0:1,
  why:`Leverage is ${fmt(leverage,3)}. `+(next?`The gain per $1k changes from ${fmt(original*1000,2)} to ${fmt(slope*1000,2)} units. Pulling up a point ${tv>x?'right':'left'} of the mean budget makes the line ${slope>original?'steeper':'flatter'}.`:'The new market adds no error to the original line, so the best line stays put.')
 }
}
return {
 'least-squares':[fit,'',['Better','Worse']],
 'confidence-and-prediction-intervals':[intervals,'',['Average','One market']],
 'multiple-regression':[multiple,'',['Larger','Smaller']],
 'interactions':[interaction,'',['More','Fewer']],
 'leverage-and-influence':[leverage,'',['Yes','No']]
}
}
