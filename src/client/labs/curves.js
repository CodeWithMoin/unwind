// Render only trusted lesson output. Code edits use the isolated generic chart.
window.lessonCharts=({blue,red,green,ink,fmt,label,line,svg,headline,key})=>{
 const cash=v=>(v<0?'−':'')+'$'+Math.abs(v).toFixed(1)+'k'
 const row=(title,data)=>`<div class="classPair"><span>${title}</span><b>${data}</b></div>`
 const color=(s,c)=>`<span style="color:${c}">${s}</span>`
 const dot=(x,y,c,r=4,stroke='#fffdf7')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="1.3"/>`
 const fade=(s,i=0)=>`<g class="unfold" style="--i:${i}">${s}</g>`
 const dash='stroke-dasharray="4 4"'
 const series=(points,c,dashed=false)=>`<polyline points="${points.map(p=>p.join(',')).join(' ')}" stroke="${c}" stroke-width="2.25" pathLength="1" ${dashed?'stroke-dasharray=".025 .016"':'class="sweep"'} fill="none"/>`
 const area=(x,w)=>`<rect x="${x}" y="8" width="${w}" height="148" fill="#e1eee7"/>`
 function axes(lo=18,hi=80,bottom=40,top=150,last=hi===80?77:hi){
  const x=a=>36+(a-lo)*304/(hi-lo),y=v=>156-(v-bottom)*148/(top-bottom)
  const ticks=lo===18?[20,30,40,50,60,70,80]:[25,35,45,55,65]
  const grid=[0,1,2,3].map(i=>{
   const v=bottom+i*30
   return line(36,y(v),340,y(v))+label(16,y(v)+4,v)
  }).join('')+ticks.map(a=>label(x(a),175,a)).join('')+label(188,195,'Age in years · pay in $1,000')
  const guide=a=>line(x(a),7,x(a),157,ink,dash)
  const taps=Array.from({length:last-lo+1},(_,i)=>{
   const width=x(lo+1)-x(lo)
   return `<rect fill="transparent" data-range="${i+lo}" x="${x(lo+i)-width/2}" y="5" width="${width+.01}" height="169"/>`
  }).join('')
  const dots=rows=>rows.map(([a,n,v])=>dot(x(a),y(v),blue,2+Math.sqrt(n)/6)).join('')
  return {x,y,grid,guide,taps,dots}
 }
 function basis(out,[a,shape],step){
  const {name,curve,rows,observed,count,prediction,next,line:straight,parts,x:t,band,group,otherAge,delta}=out
  const {x,y,grid,guide,taps,dots}=axes(18,80,40,150,80)
  const coords=[]
  for(const [age,w] of curve){
   if(shape===3&&coords.length&&y(w)!==coords.at(-1)[1])coords.push([x(age),coords.at(-1)[1]])
   coords.push([x(age),y(w)])
  }
  const actual=count?cash(observed):'No data'
  const summary=`At ${a} · ${name} prediction ${cash(prediction)} · Observed mean ${actual}`
  const reference=shape!==0&&step!==1?series(curve.map(([u,,l])=>[x(u),y(l)]),ink,true):''
  const gap=count&&step!==0?line(x(a),y(observed),x(a),y(prediction),ink,'stroke-width="2.2"'):''
  const marker=step===2?dot(x(otherAge),y(next),green,5):''
  const meanDot=count?dot(x(a),y(observed),blue,5):label(x(a)-38,16,'No workers',blue)
  const presets=[29,30,65,78].map(v=>`<button data-range="${v}" aria-pressed="${v===a}" aria-label="Age ${v}">${v}</button>`).join('')
  const error=count?prediction-observed:null
  const compare=!count?'No mean to compare':Math.abs(error)<.05?'Within $50':cash(Math.abs(error))+(error>0?' above':' below')
  const bands=['Under 30','30–44','45–59','60 and up']
  return {summary,caption:'Wage · 3,000 workers',
   body:headline(step===0?'Observed average':name+' prediction at '+a,step===0?actual:cash(prediction))+
    svg(summary,grid+dots(rows)+reference+guide(a)+gap+meanDot+
     (step===0?'':series(coords,red)+dot(x(a),y(prediction),red,5))+fade(marker)+taps,201)+
     key(color('● Age mean',blue)+(step===0?'':color('　━ Fit',red))+(reference?'　┄ Straight line':''))+
     (step<0?`<div class="transport lambdaPicks agePicks" role="group" aria-label="Try an age"><span>Age</span>${presets}</div>`:'')+
     row('Observed mean · '+count+(count===1?' worker':' workers'),actual)+
     (step!==0&&count?row('Prediction vs mean',compare):'')+
     (reference?row('Straight line at '+a,cash(straight)):'')+
     (shape===3?row('Band · '+bands[band],group+' workers'):'')+
     (step===2?row('Prediction at '+otherAge,cash(next)):''),
   math:[
    'x = ('+a+' − 40) / 10 = '+fmt(t)+'. '+(count===1?'Only one worker has this age.':'There are '+count+' workers at this age.'),
    shape===3?'Active band · '+bands[band]+'. Its mean is '+cash(prediction)+'.':
     parts.map((v,j)=>(v<0?'− ':j?'+ ':'')+fmt(Math.abs(v),2)).join(' ')+' ≈ '+fmt(prediction,2)+' in $1,000.',
    'From '+Math.min(a,otherAge)+' to '+Math.max(a,otherAge)+' the change is '+fmt(delta,3)+' thousand dollars. The straight line changes by 0.707.'
   ],
   evidence:['Compare with the straight line',`<p>The line gives ${cash(straight)} at ${a}. The selected rule gives ${cash(prediction)}. Larger dots represent more workers.</p><p>${shape===3?'The four age bands are '+bands.join(', ')+'. A vertical jump marks the switch between means.':'Each choice refits all the weights. The blue dots and workers stay fixed.'}</p>`]
  }
 }
 function join(out,[index,rule],step,frame,probe=0){
  const {knot,left,right,limits}=out
  const order=step>=0&&step<3?step:probe
  const labels=['Height','Slope','Bend']
  const units=['Pay · $1,000','Slope · $1,000 per year','Change in slope · $1,000 per year²']
  // Fixed scales for all four knots and all four constraints.
  const [low,high,ticks]=[[90,124,[90,100,110,120]],[-2,4,[-2,0,2,4]],[-.9,.3,[-.8,-.4,0,.2]]][order]
  const x=d=>184+d*18,y=v=>150-(v-low)*126/(high-low)
  const value=([a,b,c,d],t)=>[a+t*(b+t*(c+t*d)),(b+2*c*t+3*d*t*t)/10,(2*c+6*d*t)/100][order]
  const oneSide=(sign,b,c)=>{
   const points=Array.from({length:49},(_,j)=>{
    const years=sign*j/6
    return [x(years),y(value(b,years/10))]
   })
   const knotValue=limits[sign===1?1:0][order]
   return series(points,c)+dot(x(0),y(knotValue),sign===1?c:'white',sign===1?4:6,c)
  }
  const explain=['Fit each side separately. The open dot is the limit from the left. The filled dot shows the right side at the knot.',
   'The pieces touch. Their directions can still differ, leaving a corner.',
   'The pieces meet and point the same way. The rate at which they turn can still change abruptly.',
   'All three match. The curves can still take different paths away from the knot.'][rule]
  const tasks=['Match height → check slope','Match slope → check bend','Match bend → see the curve','Start again at '+knot]
  const guide=[
   'An open circle and a filled dot show what each side predicts at the join. First make their heights equal.',
   'Same height (value). The two slopes can still form a corner.',
   'Same height and slope (first derivative). How fast the slope changes can still jump.',
   'Height, slope and bend (second derivative) all match. The two cubics can differ away from the join.'
  ][rule]
  const summary=labels[order]+' at '+knot+' · '+limits.map(v=>fmt(v[order],3)).join(' → ')+'. '+explain
  const grid=ticks.map(v=>line(40,y(v),328,y(v),v===0?ink:undefined)+label(20,y(v)+4,v)).join('')+
   [-8,-4,0,4,8].map(i=>label(x(i),169,knot+i)).join('')+label(180,188,'Age in years')
  const compare=labels.map((s,i)=>{
   const [a,b]=limits.map(v=>v[i])
   return row(order===i?color(s,blue):s,a===b?'Same · '+fmt(a,3):fmt(a,3)+' → '+fmt(b,3))
  }).join('')
  const tabs=['Pay','Slope','Bend'].map((s,i)=>`<button data-probe="${i}" aria-pressed="${i===order}" aria-label="Plot ${s.toLowerCase()}">${s}</button>`).join('')
  const hint=['Height gives predicted pay.','Slope measures how fast the prediction changes.','Bend measures how fast the slope changes. It is the second derivative.'][order]
  return {caption:'Wage · knot at '+knot,summary,
   body:headline(labels[order]+' at '+knot,order<rule?'Same':'Different')+
    svg(units[order]+'. '+summary,grid+line(184,21,184,151,ink,dash)+
     oneSide(-1,left,blue)+oneSide(1,right,red)+label(184,13,units[order]),194)+
     key(color('Blue · below '+knot,blue)+'　'+color('Red · '+knot+' and up',red))+
     (step<0?`<div class="joinWalk"><p role="status">${guide}</p><button data-scenario="nextRule">${tasks[rule]}</button></div>`:'')+
     (step<0?`<div class="transport lambdaPicks joinPicks" role="group" aria-label="Plot a property"><span>Plot</span>${tabs}</div>`:'')+
     key(hint+(step<0?' Changing the plot keeps the fit fixed.':''))+compare+(step<0?'':`<div class="probeText statInfo">${explain}</div>`),
   math:[
    'At t = 0 only the constants survive. Left '+cash(left[0])+', right '+cash(right[0])+'.',
    'Slopes at '+knot+' · '+fmt(left[1],3)+' / 10 and '+fmt(right[1],3)+' / 10 in $1,000 per year.',
    'Second derivatives are 2 × the quadratic coefficients / 100. Left '+fmt(out.second,3)+', right '+fmt(out.last,3)+' in $1,000 per year².'
   ],
   evidence:['Read the two pieces',`<p>The fit uses ${8-rule} coefficients. Two separate cubics start with eight. Each rule ties one more pair together.</p><p>Read each row from the younger side to the older side. Values use thousands of dollars, slopes use thousands per year, and second derivatives use thousands per year squared.</p><p>${['The open circle is the left limit. The filled point is the prediction at the knot.','One shared height still allows two different slopes.','Sharing height and slope leaves two independent quadratic coefficients. The second derivatives may differ.','Both sides share the first three coefficients. Only the cubic coefficient can change.'][rule]}</p>`]
  }
 }
 join.scenarios={nextRule:([i,rule])=>{
  const next=(rule+1)%4
  return {values:[i,next],probe:next%3}
 }}
 function smooth(out,[a,level],step){
  const {count,rows,curve,observed,prediction,miss,df,lambda,bend,metrics,scores}=out
  const {x,y,grid,dots,guide,taps}=axes(18,80,40,150,80)
  const dollars=v=>'$'+Math.round(v*1000).toLocaleString('en-US')
  const names=['None','Low','Mid','High','Max']
  const winner=scores.reduce((best,v,i)=>v[1]<scores[best][1]?i:best,0)
  const actual=count?cash(observed):'No data'
  const summary=`Age ${a} · Mean ${actual} · Fit ${cash(prediction)} · Leave-one-out RMSE ${dollars(metrics[1])}`
  const gap=count?line(x(a),y(observed),x(a),y(prediction),ink,'stroke-width="3"')+dot(x(a),y(observed),blue,6):''
  const marks=[40,72,77,78].map(v=>`<button data-range="${v}" aria-pressed="${a===v}" aria-label="Age ${v}">${v}</button>`).join('')
  const compare=`<table class="wages"><thead><tr><th>Penalty</th><th>Training</th><th>Held out</th></tr></thead><tbody>${scores.map(([train,test],i)=>`<tr class="${i===level?'markedFit':''}"><th>${names[i]}</th><td>${dollars(train)}</td><td>${dollars(test)}</td></tr>`).join('')}</tbody></table>`
  const delta=metrics[1]-scores[winner][1]
  const verdict=level===winner?'Lowest held-out RMSE among these five settings.':dollars(delta)+' above the lowest held-out RMSE ('+names[winner]+').'
  const description=a===77?'Without this worker the refit predicts '+cash(metrics[2])+'. The dot shows their recorded pay.':a===72?'The three workers earned about $88k, $93k and $189k. One prediction cannot match all three.':!count?'No age mean here. The curve fills the gap.':'More workers give this age more weight in fitting the curve.'
  const diagnostics=`<div class="smoothScores">${row('Training RMSE',dollars(metrics[0]))}${row('Held-out RMSE',dollars(metrics[1]))}</div>`+key('Each worker predicted once by a fit without them. '+verdict)
  const costs=step===1?row('Bend cost · λ × roughness',fmt(lambda*bend,1)):step===2?row('Flexibility · effective df',fmt(df,2)):count?row('Distance from the dot',cash(Math.abs(miss))):''
  const nearby=rows.filter(([age])=>Math.abs(age-a)<=2).map(([age,n,v])=>`<tr><th>${age}</th><td>${n}</td><td>${cash(v)}</td></tr>`).join('')
  return {summary,caption:'Wage · each dot averages one age',
   body:headline('Prediction at '+a,cash(prediction))+
    (step<0?diagnostics:'')+
    svg(summary+'. '+count+' workers at this age.',grid+guide(a)+dots(rows)+
     series(curve.map(([u,v])=>[x(u),y(v)]),red)+
     fade(gap+dot(x(a),y(prediction),red,4))+
     (step===0?label(178,13,count+(count===1?' worker':' workers')+' at age '+a):step===1?label(178,13,'λ = '+lambda.toLocaleString('en-US')):step===2?label(178,13,fmt(df,2)+' effective degrees of freedom'):'')+taps,201)+
    key(color('● Age mean',blue)+'　'+color('━ Fitted curve',red)+'　·　Tap an age')+
    (step<0?`<div class="transport lambdaPicks agePicks" role="group" aria-label="Try an age"><span>Age</span>${marks}</div>`:'')+
    row('Mean of '+count+(count===1?' worker':' workers'),actual)+costs+key(description)+(step>=0?diagnostics:''),
   math:[
    !count?'Zero observations add zero to the training loss at this age. The bending penalty still applies.':count+' × ('+fmt(prediction,2)+' − '+fmt(observed,2)+')² ≈ '+fmt(count*miss**2,2)+' in ($1,000)².',
    'Roughness ≈ '+fmt(bend,5)+'. λ = '+lambda.toLocaleString('en-US')+'. Total bending cost ≈ '+fmt(lambda*bend,1)+'.',
    'At this setting, effective degrees of freedom ≈ '+fmt(df,2)+'. The flexible end has 61. A straight line has 2.'
   ],
   evidence:['Compare all five penalties',`<p>Errors in dollars per worker. RMSE gives extra weight to big misses. The curve above uses all 3,000 workers. For the held-out column we omitted each worker in turn, refit the curve and predicted their wage.</p>${compare}<p>These are precomputed validation scores. The differences are small. Selecting a penalty on these workers leaves us needing fresh data to assess that choice.</p><p>Who is behind the nearby dots?</p><table class="wages"><thead><tr><th>Age</th><th>Workers</th><th>Mean pay</th></tr></thead><tbody>${nearby}</tbody></table><p>The fit uses all 61 observed ages. A larger dot means more workers at that age. Lower flexibility means less freedom to follow each dot.</p>`]
  }
 }
 function local(out,[a,radius],step,frame,probe=a){
  const {rows,curve,prediction,total,x:dx,y:pay,xx,xy,slope,count}=out
  const {x,y,grid,guide,taps}=axes(18,80,40,150,80)
  const weight=u=>Math.max(0,1-(Math.abs(u-a)/radius)**3)**3
  const lo=Math.max(18,a-radius),hi=Math.min(80,a+radius)
  const band=(step===2?'':area(x(lo),x(hi)-x(lo)))
  const active=rows.map(([u,n,v])=>`<g opacity="${.25+.75*weight(u)}">${dot(x(u),y(v),weight(u)>0?blue:'#aaa99f',2+Math.sqrt(n)/6)}</g>`).join('')
  const piece=line(x(lo),y(prediction+slope*(lo-a)),x(hi),y(prediction+slope*(hi-a)),red,'stroke-width="2.8" pathLength="1" class="sweep"')
  const shape=series(curve.map(([u,v])=>[x(u),y(v)]),green,true)
  const summary=`Age ${a} · ${count} workers · ${cash(prediction)}`
  const far=Math.floor(radius/2)
  const included=rows.filter(([u])=>weight(u)>0)
  const limits=included[0][0]+'–'+included.at(-1)[0]
  const start=Math.max(18,a-radius+1),end=Math.min(80,a+radius-1)
  const chosen=Math.max(start,Math.min(end,probe))
  const byAge=new Map(out.shifts.map(s=>[s.a,s]))
  const bars=Array.from({length:end-start+1},(_,j)=>byAge.get(start+j)||{a:start+j,n:0,dollars:0,changed:prediction})
  const picked=bars[chosen-start]
  const money=v=>'$'+Math.round(v*1000).toLocaleString('en-US')
  const signed=v=>Math.abs(v)<1e-6?'$0':(v<0?'−':'+')+(Math.abs(v)<.5?'under $1':'$'+Math.round(Math.abs(v)))
  const rounded=Math.round(picked.changed*1000)-Math.round(prediction*1000)!==Math.round(picked.dollars)
  const change=`Age ${chosen} · ${picked.n} ${picked.n===1?'worker':'workers'} · ${signed(picked.dollars)}`
  const description=change+' at age '+a+'. '+money(prediction)+' → '+money(picked.changed)
  const insight=picked.n===0?'Nobody at this age. There is no pay to change.':
   picked.dollars<-.000001?'The line tilts. Raising pay on one side can lower the fitted value at the center.':
   Math.abs(picked.dollars)<1e-6?'The line pivots through the center. Its slope changes while the prediction stays still.':
   'Each worker here gets '+fmt(weight(chosen)*100,2)+'% of the center weight. Group size and the line’s tilt also matter.'
  const high=Math.max(...bars.map(b=>b.dollars)),low=Math.min(0,...bars.map(b=>b.dollars))
  const scale=v=>12+58*(high-v)/(high-low),zero=scale(0)
  const unit=294/bars.length
  const shifts=bars.map(({a:u,dollars:v},i)=>{
   const x=41+i*unit,w=unit*.8
   return `<g data-probe="${u}"><rect x="${x+.1*unit}" y="${Math.min(zero,scale(v))}" width="${w}" height="${Math.abs(zero-scale(v))}" fill="${v<-.000001?red:blue}"/>
   <rect x="${x}" y="7" width="${unit}" height="68" stroke="${u===chosen?ink:'none'}" stroke-width="1.6" fill="transparent"/></g>`
  }).join('')
  const labels=bars.map(({a:u},i)=>unit>=24||u===chosen||((!i||i===bars.length-1)&&Math.abs(chosen-u)*unit>=24)?
   label(41+(i+.5)*unit,91,u,u===chosen?blue:ink):'').join('')
  const distance=Math.abs(chosen-a)
  const samples=[...new Set([0,distance,far,radius-1,radius])].sort((a,b)=>a-b)
  const weights=`<div class="localWeights">
   <b>Weight per worker · radius ${radius}</b>
   ${samples.map(d=>{
    const w=weight(a+d)
    return `<div class="localWeight" data-distance="${d}" data-picked="${d===distance}">
     <span>${d===0?'Center':d===1?'1 year away':d+' years away'}</span>
     <i aria-hidden="true"><i style="width:${100*w}%"></i></i><span>${fmt(100*w,2)}%</span></div>`
   }).join('')}
   <p>${picked.n?`Age ${chosen} · ${picked.n} × ${fmt(weight(chosen),4)} ≈ ${fmt(picked.n*weight(chosen),3)} total weight.`:
    `Age ${chosen} has no workers. Its total weight is zero.`}</p></div>`
  const experiment=`<div class="probeText statInfo refitShift">Add $1,000 per worker at one age<br><b>${change}</b></div>`+
   svg(description,shifts+line(41,zero,335,zero,ink)+label(19,zero+4,'$0')+labels,97)+
   `<div class="probeText refitTotal">Prediction at ${a} · ${money(prediction)} → ${money(picked.changed)}</div>`+
   key(insight+(rounded?' Changes use unrounded predictions.':'')+' Tap a bar or use the slider.')
  return {summary,caption:count+' workers · ages '+limits,
   probe:step<0?{name:'Age receiving a $1,000 pay increase per worker',min:start,max:end,value:chosen,description}:undefined,
   body:headline('Prediction at '+a,cash(prediction))+
    svg(summary+'. Radius '+radius+' years.',band+grid+guide(a)+
     (step===0||step===1?'':shape)+active+(step===0?'':piece+fade(dot(x(a),y(prediction),red,5)))+
     (step===0?label(182,15,'Darker dots have more weight'):step===1?label(182,15,'One weighted line'):step===2?label(182,15,'Repeat at every age'):'')+taps,201)+
     key(step===0?'Dots outside the band get zero weight.':color('━ Local line',red)+(step===1?'':color('　┄ All center predictions',green)))+
     (step<0?weights+experiment:row('Weight at distance zero','100%')+row(far+' years away',fmt(weight(a+far)*100)+'% weight')),
   math:[
    'At distance '+far+', u = '+far+' / '+radius+'. Weight ≈ '+fmt(weight(a+far),3)+'. At distance '+radius+' the weight is zero.',
    'Weighted slope = '+fmt(xy-dx*pay/total,2)+' / '+fmt(xx-dx*dx/total,2)+' ≈ '+fmt(slope,3)+' in $1,000 per year.',
    'Prediction ≈ '+fmt(pay/total,2)+' − ('+fmt(slope,3)+' × '+fmt(dx/total,3)+') ≈ '+cash(prediction)+'.'
   ],
   evidence:['Check each age’s contribution',`<p>Each bar shows a separate refit. Taller bars mean a larger change within the current window. The bars rescale when the window changes. The main curve stays on the original data. Try a radius of 4 at age 18 and raise pay at age 21. Which way does the line tilt? A radius of ${radius} uses observed ages strictly between ${a-radius} and ${a+radius}.</p><table class="wages"><thead><tr><th>Age</th><th>People</th><th>Each</th><th>Total weight</th></tr></thead><tbody>${included.map(([u,n])=>`<tr><th>${u}</th><td>${n}</td><td>${fmt(weight(u),4)}</td><td>${fmt(n*weight(u),3)}</td></tr>`).join('')}</tbody></table>`]
  }
 }
 function additive(out,[a,interaction],step,frame,group=1){
  const {curve,pair,baseGap,gap,t,slope,year}=out
  const {x,y,grid,guide,taps}=axes(25,65,60,160)
  const summary=`Age ${a} · ${interaction?'Changing':'Fixed'} gap · ${cash(gap)}`
  const compare=(age,reference=false)=>{
   const [u,low,high]=curve[age-25]
   return line(x(u),y(low),x(u),y(high),ink,reference?dash:'stroke-width="2"')+
    dot(x(u),y(low),blue,5)+dot(x(u),y(high),green,5)
  }
  const gapAt=u=>cash(curve[u-25][2]-curve[u-25][1])
  const addition=(interaction?'Interaction':'Additive')+' gap · 30 yrs '+gapAt(30)+' · 60 yrs '+gapAt(60)
  const groups=['Train','All','Below HS','High school','Some college','College','Advanced']
  const dollars=v=>'$'+Math.round(v*1000).toLocaleString('en-US')
  const [n,base,extra]=out.evaluation[group]
  const direction=extra>base?'higher':'lower'
  const change=`Interaction RMSE is ${dollars(Math.abs(extra-base))} ${direction} for these ${n} workers.`
  const tabs=[1,3,5].map(i=>`<button data-probe="${i}" aria-pressed="${group===i}">${groups[i]}</button>`).join('')
  const held=`<div class="probeText statInfo">Check 2009 · models refitted on 2003–08</div>
   <div class="transport lambdaPicks groupPicks" role="group" aria-label="2009 group to evaluate">${tabs}</div>
   <div class="heldScores"><div class="smoothScores">${row('Additive RMSE',dollars(base))}${row('Interaction RMSE',dollars(extra))}</div>
   ${key(change+' One year gives limited evidence.')}</div>`
  const allScores=`<table class="wages"><thead><tr><th>Group</th><th>Rows</th><th>Additive</th><th>Interaction</th></tr></thead>
    <tbody>${out.evaluation.map(([size,b,e],i)=>`<tr class="${group===i?'markedFit':''}"><th>${groups[i]}</th><td>${size}</td><td>${dollars(b)}</td><td>${dollars(e)}</td></tr>`).join('')}</tbody></table>`
  return {summary,caption:'Full fit · year held at '+year,
   body:headline('Pay gap at '+a,cash(gap))+
    svg(summary+'. High school '+cash(pair[0])+', college '+cash(pair[1]),grid+guide(a)+
     series(curve.map(([u,v])=>[x(u),y(v)]),blue)+
     (step===0?'':series(curve.map(([u,,w])=>[x(u),y(w)]),green,true)+fade(compare(a)))+
     (step===2||step===-1?fade(compare(a<45?60:30,true),3):'')+taps,201)+
    key(step===0?'Start with the high school group.':addition)+
    row(color('━ High school graduate',blue),cash(pair[0]))+row(color('┄ College graduate',green),cash(pair[1]))+(step<0?held:''),
   math:[
    'At age '+a+', t = '+fmt(t)+' decades from 40. At year '+year+' the year adjustment is zero.',
    'At age 40 the education offsets differ by '+cash(baseGap)+'. The shared cubic cancels at every age.',
    'Gap ≈ '+fmt(baseGap,3)+' + ('+fmt(slope,3)+' × '+fmt(t)+') ≈ '+fmt(gap,3)+' thousand dollars.'
   ],
   evidence:['Compare the same two groups across ages',`<table class="wages"><thead><tr><th>Age</th><th>High school</th><th>College</th><th>Gap</th></tr></thead><tbody>${[30,40,50,60].map(u=>{const [,l,h]=curve[u-25];return `<tr><th>${u}</th><td>${cash(l)}</td><td>${cash(h)}</td><td>${cash(h-l)}</td></tr>`}).join('')}</tbody></table><p>The curves use all 3,000 records. A gap describes association. The two groups could also differ in occupation or experience.</p><p>For a separate prediction check we fit each model on 2,611 earlier workers and evaluated it on all 389 workers in 2009, including ages outside the plot. RMSE in dollars gives more weight to larger errors. Lower is better.</p>${allScores}<p>All pools the five education groups in 2009. The overall score is the square root of the count-weighted average of squared group scores. Small changes can fluctuate across years.</p>`]
  }
 }
 const exactPay=v=>'$'+(1000*v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
 basis.question=({name,prediction,count},[age,shape],run)=>{
  const next=shape===1?0:1
  const other=run(age,next)
  return {
   prompt:`Keep age ${age}. If we switch from ${name} to ${other.name}, will the model predict more or less pay?`,
   values:[age,next],correct:other.prediction>prediction?0:1,
   why:`The prediction moves from ${exactPay(prediction)} to ${exactPay(other.prediction)}. `+(count?'The line adds a constant amount each year. The quadratic can turn. The extra digits help compare close fits. Actual pay is much less predictable.':'There are no workers of this age here. Both estimates depend on the assumed shape.')
  }
 }
 join.question=({knot},[i,rule],run)=>{
  const next=rule===1?2:1
  const {before,after}=run(i,next)
  return {
   prompt:`At ${knot}, match through ${next===1?'Height':'Slope'}. Can the slope still jump there?`,
   values:[i,next],correct:next===1?0:1,
   why:`The slope just before the knot is ${fmt(before,3)} and just after it is ${fmt(after,3)} thousand dollars per year. `+(next===1?'The pieces meet, but can point in different directions.':'Matching the slope also matches height. The bend can still change abruptly.')
  }
 }
 smooth.question=(before,[age,level],run)=>{
  const next=level===4?3:4
  const after=run(age,next)
  const lead=`Keep age ${age}. Switch the penalty to ${next===4?'Max':'High'}. `
  if(!before.count)return {
   prompt:lead+'Can we measure the gap to an observed average at this age?',
   values:[age,next],correct:1,
   why:`There is no dot at age ${age}. The prediction changes from ${cash(before.prediction)} to ${cash(after.prediction)}, but neither curve supplies a real observation.`
  }
  const changes=[before,after].map(o=>Math.abs(o.miss))
  const format=Math.abs(changes[0]-changes[1])<.1?exactPay:cash
  return {
   prompt:lead+'Does the curve move closer to this age’s observed average?',
   values:[age,next],correct:changes[1]<changes[0]?0:1,
   why:`The gap moves from ${format(changes[0])} to ${format(changes[1])}. The penalty charges for bending along the whole curve. Each age can get closer or farther away.`
  }
 }
 local.question=({count},[age,radius],run)=>{
  const next=radius===15?4:15
  const after=run(age,next)
  return {
   prompt:`At age ${age}, will a radius of ${next} years give more than 300 workers positive weight?`,
   values:[age,next],correct:after.count>300?0:1,
   why:`The count changes from ${count} to ${after.count}. Workers exactly ${next} years away have zero weight. Among the rest, nearer ages count more.`
  }
 }
 additive.question=({gap},[age,mode],run)=>{
  const after=run(age,1-mode)
  return {
   prompt:`Keep age ${age} and switch to ${mode?'Additive':'Interaction'}. Does the predicted gap get wider or narrower?`,
   values:[age,1-mode],correct:after.gap>gap?0:1,
   why:`The gap goes from ${exactPay(gap)} to ${exactPay(after.gap)}. The additive fit keeps the gap fixed across ages. The interaction lets the two groups have different slopes. This comparison cannot establish cause.`
  }
 }
 return {
  'basis-functions':[basis,'',['More','Less']],
  'regression-splines':[join,'',['Yes','No']],
  'smoothing-splines':[smooth,'',['Yes','No']],
  'local-regression':[local,'',['Yes','No']],
  'generalized-additive-models':[additive,'',['Wider','Narrower']]
 }
}
