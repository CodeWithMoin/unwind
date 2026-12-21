// Only built-in examples use this renderer. Edits run in the isolated Code tab.
window.lessonCharts=({blue,red,green,ink,fmt,label,line,svg,headline,key})=>{
 const dollars=v=>(v<0?'−':'')+'$'+Math.round(Math.abs(v)*1000).toLocaleString('en-US')
 const money=v=>(v<0?'−':'')+'$'+Math.abs(v).toFixed(1)+'k'
 const row=(title,data)=>`<div class="classPair"><span>${title}</span><b>${data}</b></div>`
 const paint=(s,c)=>`<span style="color:${c}">${s}</span>`
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const circle=(x,y,c,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#fffdf7" stroke-width="1.3"/>`
 const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}"/>`
 const trace=(points,color,dash=false)=>`<polyline points="${points}" pathLength="1" class="${dash?'':'sweep'}" stroke="${color}" fill="none" stroke-width="2.2" ${dash?'stroke-dasharray=".03 .015"':''}/>`
 const show=(s,i=0)=>`<g class="unfold" style="--i:${i}">${s}</g>`
 const table=(heads,rows)=>`<table class="wages"><thead><tr>${heads.map(t=>`<th>${t}</th>`).join('')}</tr></thead><tbody>${rows.map(([title,...rr])=>`<tr><th>${title}</th>${rr.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`
 const stats=['Reaching base by hitting the ball safely.','Official batting chances. Walks do not count here.','Runs batted in. A batter earns credit for helping a run score.','Free trips to first base after four balls.','Hits that let the batter circle all the bases and score.']
 function search(out,[size,backward],step,frame,clue=3){
  const {method,selected,names,errors,path}=out
  const {mask,best,all,allowed}=selected
  const ids=m=>names.filter((_,j)=>m & 1<<j).join(', ')
  const summary=method+' · '+ids(mask)+(mask===best?' · Same picks':' · Best subset · '+ids(best))
  const earlier=path[size+(backward?1:-1)]?.mask
  const route=earlier===undefined?
    (backward?'Start with all five clues.':'Start with no clues. Try each of the five alone.'):
    backward?`Drop one from ${ids(earlier)}. Only ${allowed.length} of ${all.length} sets are available.`:
    `Keep ${ids(earlier)}. Try adding one clue. ${allowed.length} of ${all.length} sets are available.`
  const headings=label(46,17,'Clue')+label(127,17,method,blue,13)+label(215,17,'Best subset',green,13)+label(309,17,'In both')
  const tick=(x,y,yes,c,j)=>yes?show(box(x-10,y-10,20,20,c)+label(x,y+5,'✓','white',15),j):circle(x,y,'#deddd3',5)
  const matrix=seq(5,j=>{
   const y=41+j*30,on=mask & 1<<j,other=best & 1<<j
   const highlight=step===0?on:step===1?other:!!on!==!!other
   return (step<0?`<g class="statRow" data-probe="${j+1}">`:'')+
    (highlight?box(7,y-14,346,28,step===0?'#e6eff8':step===1?'#e0efe8':'#f7eae0'):'')+
    label(52,y+4,names[j],ink,13)+tick(127,y,on,blue,j)+tick(215,y,other,green,j)+
    label(309,y+4,on&&other?'Yes':on||other?'Differs':'—',highlight&&step!==0&&step!==1?red:ink)+
    (step<0?`<rect x="7" y="${y-14}" width="346" height="28" rx="4" fill="transparent" stroke="${clue===j+1?blue:'none'}"/></g>`:'')
  })
  const rmse=m=>money(errors[m][0])
  const definition=names[clue-1]+' · '+stats[clue-1]
  const alone='Training RMSE using only '+names[clue-1]+' · '+rmse(1<<(clue-1))
  return {summary,caption:'Hitters · 197 training players',
   probe:step<0?{name:'Inspect one baseball statistic',min:1,max:5,value:clue,description:definition+' '+alone}:undefined,
   body:headline('Inputs kept',size+' of 5')+
    svg(summary+'. Best subset · '+ids(best),headings+matrix,180)+
    row(method+' RMSE',rmse(mask))+row('Best subset RMSE',rmse(best))+
    key('Training RMSE measures pay errors. Lower wins.')+
    (step===-1?`<div class="probeText statInfo"><b>${definition}</b><br>${alone}</div>`:
      step===2?key(route):''),
   math:[
    method+' training RSS ≈ '+Math.round(errors[mask][0]**2*197).toLocaleString('en-US')+' in ($1,000)².',
    'Best subset RMSE = √('+Math.round(errors[best][0]**2*197).toLocaleString('en-US')+' / 197) ≈ '+rmse(best)+'.',
    method+' has '+allowed.length+' of '+all.length+' sets available at this size. '+(allowed.includes(best)?'The best set is reachable.':'The best set is out of reach.')
   ],
   evidence:['Which combinations can '+method+' try?',`<p>${route}</p><p>Each row shows a separate fit. A dash means the previous choice rules it out.</p>`+
    table(['Inputs',method,'RMSE'],[...all].sort((a,b)=>errors[a][0]-errors[b][0]).map(m=>[ids(m),allowed.includes(m)?'Yes':'—',rmse(m)]))]
  }
 }
 function choose(out,[size,rule],step){
  const {scores,variance,name,rows,winner}=out
  const [train,valid]=scores[size]
  const x=i=>36+308*i/5,y=v=>157-(v-350)*1.12
  const grid=[350,390,430,470].map(t=>line(36,y(t),344,y(t))+label(17,y(t)+4,t)).join('')+
    seq(6,i=>label(x(i),175,i,i===size?blue:ink,13))
  const series=(j,c)=>trace(scores.map((s,i)=>x(i)+','+y(s[j])).join(' '),c,j===1)+
   scores.map((s,i)=>circle(x(i),y(s[j]),c,i===size?6:3.5)).join('')
  const selected=(i,k)=>k===0?money(rows[i][k]):k===3?rows[i][k].toFixed(3):Math.round(rows[i][k]).toLocaleString('en-US')
  const summary=`Train ${money(train)} · Validate ${money(valid)} · ${name} picks ${winner}`
  const guide=i=>line(x(i),12,x(i),159,ink,'stroke-dasharray="3 4"')
  const charges=[0,rows[size][1]-train**2,rows[size][2]-train**2]
  const count=v=>Math.round(v).toLocaleString('en-US')
  const costs=label(180,20,'Same training MSE · different charges')+seq(3,i=>{
   const y=52+48*i,c=[ink,blue,green][i]
   return label(56,y,['No charge','Cₚ','BIC'][i],c,14)+label(204,y,count(train**2)+' + '+count(charges[i])+' ≈ '+count(train**2+charges[i]),c,14)+
    box(112,y+9,190,6,'#ebe9de')+show(box(112,y+9,190*charges[i]/25000,6,c),i)
  })+label(180,194,'Bars show the added cost in ($1,000)²')
  const metric=rule!==0&&step!==0&&step!==1
  const chartY=v=>rule===3?157-v*450:157-(v-150000)*.00225
  const metricPlot=()=>{
   const ticks=rule===3?[0,.1,.2,.3]:[150000,170000,190000,210000]
   const series=rows.map((r,j)=>[x(j),chartY(r[rule])])
   return ticks.map(t=>line(36,chartY(t),344,chartY(t))+label(17,chartY(t)+4,rule===3?t:t/1000+'k')).join('')+
    seq(6,i=>label(x(i),175,i,i===size?blue:ink,13))+
    trace(series.map(p=>p.join(',')).join(' '),blue)+
    series.map(([a,b],j)=>circle(a,b,blue,j===size?5.5:3.5)).join('')
  }
  const highlight=step===0?'':`<circle class="winningSize" cx="${x(winner)}" cy="${metric?chartY(rows[winner][rule]):y(scores[winner][1])}" r="8" fill="none" stroke="${green}" stroke-width="2"/>`
  const graph=(metric?metricPlot():grid+series(0,blue)+(step===0?'':series(1,red)))+
    guide(size)+highlight+label(180,194,'Number of inputs')
  const names=size?out.inputs.join(', '):'Training mean only'
  const tip=['Lower validation error wins. The dashed line shows the 66 unseen players.','Cₚ adds a cost for extra weights. Lower wins.','BIC charges more per weight than Cₚ here. Lower wins.','Adjusted R² rewards explaining more of the pay differences after accounting for model size. Higher wins.'][rule]
  return {summary,caption:step===1?'Hitters · complexity penalties':metric?'Hitters · '+name+(rule===3?'':' in ($1,000)²'):'Hitters · RMSE in $1,000',
   body:headline(step===0?'Training error':name+' favors',step===0?money(train):winner+' inputs')+
    (step===1?svg('Penalty on training MSE. Cₚ adds '+count(charges[1])+', BIC adds '+count(charges[2]),costs,200):
     svg(summary+'. Selected '+size+' · '+names+'. '+name+' '+selected(size,rule),graph,200).replace('<svg ','<svg data-span="5" '))+
     key(`<span class="chosenInputs">${size} ${size===1?'input':'inputs'} · ${names}</span>`)+
     (metric?row(name+' · selected → best',selected(size,rule)+' → '+selected(winner,rule)):'')+
     row(paint('Train RMSE · 197 players',blue),money(train))+row(paint('Validation RMSE · 66 players',red),money(valid))+
     (step===0||step===1?'':key('Green ring marks the winner. '+tip))+
     (step===-1&&valid<train?key('These 66 players were easier to predict. The gap can reverse on another split.'):''),
   math:[
    'k = '+size+', d = '+(size+1)+'. Training RSS ≈ '+Math.round(train*train*197).toLocaleString('en-US')+' in ($1,000)².',
    's² ≈ '+fmt(variance)+'. Cₚ ≈ '+selected(size,1)+'. BIC ≈ '+selected(size,2)+'. Both scores are in ($1,000)².',
    name+' at size '+size+' = '+selected(size,rule)+'. The '+(rule===3?'maximum':'minimum')+' is '+selected(winner,rule)+' at size '+winner+'.'
   ],
   evidence:['Compare all six sizes by '+name,table(['Inputs','Train',rule===0?'Validate':name],rows.map((_,i)=>[i+(i===winner?' ★':''),money(scores[i][0]),selected(i,rule)]))+
    '<p>★ Best by this rule. Each row uses the best training subset at its size. At size zero, everyone gets the training mean.</p>']
  }
 }
 function shrink(out,[lambda,method],step){
  const {r,p,q,sh,sa,sy,path,name,a,b,errors}=out
  const x=i=>36+308*i/50,y=v=>101-v*94
  const grid=[-.5,0,.5,1].map(v=>line(36,y(v),344,y(v),v===0?'#88877f':'#d5d4c9')+label(17,y(v)+4,v)).join('')+
    seq(6,i=>label(x(10*i),168,i/10))
  const at=x(lambda*100)
  const curve=(j,c)=>trace(path.map((v,i)=>x(i)+','+y(v[j])).join(' '),c,j===1)
  const validation=out.validationPath
  const best=Math.min(...validation),bestIndex=validation.indexOf(best)
  const gap=errors[method]-best
  const summary=`${name} · ${money(errors[method])} validation RMSE · ${gap<1e-7?'Lowest on this split':dollars(gap)+' above the lowest'}`
  const lossY=v=>126-(v-400)*1.35
  const scoreChart=svg('Validation RMSE in thousands of dollars across all penalties. '+summary,
   [400,435,470].map(v=>line(42,lossY(v),344,lossY(v))+label(21,lossY(v)+4,v)).join('')+
   trace(validation.map((v,i)=>(42+302*i/50)+','+lossY(v)).join(' '),blue)+
   circle(42+302*bestIndex/50,lossY(best),green,6)+circle(42+302*lambda/.5,lossY(errors[method]),red,3.5)+
   seq(6,i=>label(42+302*i/5,145,(i/10).toFixed(1)))+
   label(190,167,'Penalty λ · RMSE in $1,000s'),174)
  const candidates=[out.ridge,out.lasso]
  const kept=candidates[method].filter(v=>v!==0).length
  const picks=[.01,.02,.1,.41].map(v=>`<button data-range="${v}" aria-pressed="${lambda===v}">${v.toFixed(2)}</button>`).join('')
  const compare=table(['Model','Hits','At-bats','RMSE'],candidates.map(([h,t],i)=>
   [i?'Lasso':'Ridge',h===0?'0':fmt(h,4),t===0?'0':fmt(t,4),money(errors[i])]))
  const contrast=lambda===0?'No penalty. Both fit ordinary least squares.':
   out.lasso[0]===0?'Lasso ignores both inputs and predicts the training mean.':
   out.lasso[1]!==0?'Both keep at-bats. Try the next step to 0.02.':
   out.ridge[1]<0?'Lasso drops at-bats. Ridge still gives it a negative weight.':
   'Lasso drops at-bats. Ridge has crossed zero and now gives it a positive weight.'
  const charge=method?lambda*(Math.abs(a)+Math.abs(b)):lambda*(a*a+b*b)/2
  const scale=v=>180+v*270
  const raw=q-r*a
  const update=label(180,16,'One update for at-bats',ink,14)+
   (method?box(scale(-lambda),50,540*lambda,100,'#f6e8dd'):'')+
   line(45,102,315,102)+line(180,45,180,154,ink,'stroke-dasharray="2 3"')+
   line(scale(raw),65,scale(b),135,blue,'stroke-width="2" class="sweep" pathLength="1"')+
   circle(scale(raw),65,blue,6)+label(scale(raw),38,'Before '+fmt(raw,3),blue,13)+
   show(circle(scale(b),135,red,6)+label(scale(b),165,'After '+fmt(b,3),red,13),3)+
   label(180,188,method?'Inside the shaded band → zero':'Divide by 1 + λ')
  return {summary,caption:'Hitters · standardized weights',
   body:headline(name+' · λ = '+lambda.toFixed(2),kept+' of 2 kept')+
    (step===1?svg(name+' adjusts '+fmt(raw,3)+' to '+fmt(b,3),update,194):svg(summary,grid+line(at,6,at,150,ink,'stroke-dasharray="2 3"')+curve(0,blue)+curve(1,red)+
     circle(at,y(a),blue,6)+circle(at,y(b),red,4.5)+label(180,188,'Penalty λ')+
     (step===0?label(211,24,'Correlation = '+fmt(r,3)):step===2?label(222,24,'66 validation players'):''),
     194).replace('<svg ','<svg data-span="0.5" '))+
     key(step===1?'Total penalty charge on both weights = '+fmt(charge,4):
      paint('Solid · Hits '+fmt(a,4),blue)+'　'+paint('Dashed · At-bats '+fmt(b,4),red))+
     (step<0?`<div class="transport lambdaPicks" role="group" aria-label="Try a penalty">${picks}</div>`:'')+
     `<div class="weightPair" data-method="${method}">${compare}</div>`+
     key('RMSE on 66 validation players. Lower is better.')+key(contrast)+
     (step<0?`<div class="penaltyRank"><b>${name} · ${gap<1e-7?'Lowest validation error here':dollars(gap)+' above the lowest RMSE'}</b>
      Of 51 penalties, λ = ${(bestIndex/100).toFixed(2)} gives ${money(best)} on this split. ${method&&b===0?'Dropping an input simplifies the model. It can still raise error.':'A different split could favor a different λ.'}</div>`:''),
   math:[
    'One training standard deviation is '+fmt(sh)+' hits, '+fmt(sa)+' at-bats or '+money(sy)+' of pay. The two counts have correlation '+fmt(r,3)+'.',
    method?'For at-bats, '+fmt(q,4)+' − '+fmt(r,4)+' × '+fmt(a,4)+' ≈ '+fmt(q-r*a,4)+'. Shrinking by '+lambda+' toward zero gives '+fmt(b,4)+'.':
     'At-bats weight = ('+fmt(q,4)+' − '+fmt(r,4)+' × '+fmt(a,4)+') / '+fmt(1+lambda,2)+' ≈ '+fmt(b,4)+'.',
    'RMSE = '+fmt(errors[method]/sy,4)+' salary standard deviations × '+money(sy)+' ≈ '+money(errors[method])+'.'
   ],
   evidence:['Check all penalties and convert weights to dollars',`<p>${name} on the same 66 players. Green marks the lowest error, red marks your choice.</p>${scoreChart}<p>We used these players to choose λ, so use fresh players for a final score. Cross-validation can make the choice less sensitive to one split.</p><p>With at-bats fixed, one additional hit changes the prediction by ${dollars(a*sy/sh)}. With hits fixed, one additional at-bat changes it by ${dollars(b*sy/sa)}. These are fitted associations.</p><p>Training correlations with salary are ${fmt(p,3)} for hits and ${fmt(q,3)} for at-bats. Both are positive on their own. Their joint slopes can have opposite signs.</p>`]
  }
 }
 function projection(out,[player,count],step){
  const {hits,atBats,h,t,pcr,pls,actual,retained,p,q}=out
  const who='Player '+'ABC'[player]
  const x=val=>104+val/2000*238
  const rows=[['PCR',pcr.guess,blue],['PLS',pls.guess,green],['Recorded',actual,ink]]
  const bars=rows.map(([title,val,c],i)=>{
    const y=33+i*41
    return label(44,y+4,title,c,13)+box(104,y-6,238,12,'#ecebe2')+
     show(box(104,y-6,x(val)-104,12,c),i+1)+label(x(val)+(val>1400?-30:30),y+4,money(val),val>1400?'white':ink)
  }).join('')
  const summary=who+' · PCR '+money(pcr.guess)+' · PLS '+money(pls.guess)+' · Actual '+money(actual)
  const score=(title,v,y,c)=>label(55,y+4,title,c,14)+line(111,y,332,y)+
   line(219,y-15,219,y+15,ink)+line(219,y,219+v*65,y,c,'stroke-width="5"')+
   circle(219+v*65,y,c)+label(219+v*65,y-10,fmt(v,2),c)
  const inputs=label(219,18,'Relative to training average')+score('Hits',h,55,blue)+score('At-bats',t,101,green)+label(219,142,'Standard deviations')
  const weights=seq(2,i=>{
   const fit=i?pls:pcr, c=i?green:blue,y=50+i*64
   return label(40,y,i?'PLS':'PCR',c,14)+label(113,y,fmt(fit.u,3)+' × hits')+label(172,y,'+')+
    label(230,y,fmt(fit.v,3)+' × at-bats')+show(label(317,y,'= '+fmt(fit.score,2),c),i+1)
  })
  const scores=table(['PCR scores',who+' miss','66-player RMSE'],out.comparison.map((fit,i)=>
    [i===0?'One':'Two',money(Math.abs(actual-fit.guess)),money(fit.error)]))
  return {summary,caption:who+' · '+hits+' hits in '+atBats+' at-bats',
   body:headline('PCR miss for '+who,money(Math.abs(actual-pcr.guess)))+
    svg(step===0?'Standardized inputs '+fmt(h,3)+' and '+fmt(t,3):step===1?'First scores '+fmt(pcr.score,2)+' and '+fmt(pls.score,2):summary+'. Recorded '+money(actual),
      step===0?inputs:step===1?label(180,17,'First score from standardized counts')+weights:bars,149)+
    (step===0||step===1?key('Standardized inputs measure distance from average.'):key('Pay in thousands of dollars. RMSE gives extra weight to big misses. Lower is better.'))+
    `<div class="weightPair scoreCompare" data-method="${count-1}">${scores}</div>`+
    row('PLS · 66-player RMSE',money(pls.error))+
    row('Batting variation kept by PCR',fmt(retained*100)+'%'),
   math:[
    'Hits ≈ '+fmt(h,3)+' SD. At-bats ≈ '+fmt(t,3)+' SD. Their sum divided by √2 gives '+fmt(pcr.score,3)+'.',
    'PLS starts from ('+fmt(p,3)+', '+fmt(q,3)+'). Normalizing gives ('+fmt(pls.u,3)+', '+fmt(pls.v,3)+'). The first score is '+fmt(pls.score,3)+'.',
    'Using '+count+(count===1?' score':' scores')+', PCR misses by '+money(Math.abs(actual-pcr.guess))+' and PLS misses by '+money(Math.abs(actual-pls.guess))+'. Compare the aggregate errors below the plot.'
   ],
   evidence:['What did the second score recover?',`<p>The PCR contrast (standardized hits minus standardized at-bats) / √2 is ${fmt((h-t)/Math.SQRT2,3)} for this player. With two scores the fitted model can use this information too.</p><p>For this setting the effective PCR weights on the two standardized counts are ${fmt(pcr.a,3)} and ${fmt(pcr.b,3)}. PLS uses ${fmt(pls.a,3)} and ${fmt(pls.b,3)}. Multiply the weighted sum by the salary standard deviation, then add average pay.</p>`]
  }
 }
 function noise(out,[n,index],step,frame,seed=1){
  const {one,chance,columns,expected}=out
  const pct=p=>p>.9999?'over 99.99%':p<.0001?'under 0.01%':(100*p).toFixed(2)+'%'
  const x=i=>36+i*308/20,y=p=>145-p*118
  const grid=[0,.5,1].map(v=>line(36,y(v),344,y(v))+label(16,y(v)+4,100*v+'%')).join('')+
   seq(5,i=>label(x(5*i),164,5+5*i))
  const chanceAt=(i,m)=>-Math.expm1(m*Math.log1p(-(2**(-i-5))))
  const path=(m,c)=>trace(seq(21,i=>x(i)+','+y(chanceAt(i,m))+' '),c)
  const summary=columns.toLocaleString('en-US')+(columns===1?' column':' columns')+' · '+pct(chance)+' chance of a copy'
  const first=label(180,20,'Chance of matching every row so far')+
   seq(4,i=>{const k=[1,2,3,n][i],y=47+38*i
    return show(label(45,y+4,k+' row'+(k===1?'':'s'))+box(89,y-6,126,12,'#ebe9df')+box(89,y-6,126*2**(1-k),12,blue)+label(286,y+4,'1 in '+(2**k).toLocaleString('en-US'),blue,13),i*2)
   })+label(180,191,'Each new row halves the chance')
  const {id,copies,training,test}=out.trials[seed-1]
  const count=bits=>bits.reduce((a,b)=>a+b,0)+'/'+bits.length
  const strip=(name,bits)=>`<div class="coinStrip"><span>${name}</span><span aria-hidden="true">${bits.map(v=>v?'<i></i>':'<i class="wrong"></i>').join('')}</span><b>${count(bits)}</b></div>`
  let threshold=5
  while(chanceAt(threshold-5,columns)>=.01)threshold++
  const rare=`<div class="rareCopy">
    <button data-range="${threshold}" aria-pressed="${threshold===n}">First row count below 1% → ${threshold}</button>
    <div>${threshold-1} rows · ${pct(chanceAt(threshold-6,columns))}　${threshold} rows · ${pct(chanceAt(threshold-5,columns))}</div>
   </div>`
  const trial=`<div class="coinExample">
    <div class="transport lambdaPicks" role="group" aria-label="Simulated coin flips">${seq(3,i=>`<button data-probe="${i+1}" aria-pressed="${seed===i+1}">Draw ${i+1}</button>`)}</div>
    <div aria-live="polite" aria-atomic="true">
    <div class="coinName">Simulation · Best column #${id} · ${copies} perfect ${copies===1?'copy':'copies'}</div>
    <div class="coinRole">1 · Pick the winner using these ${n} rows</div>${strip('Training',training)}
    <div class="coinRole">2 · Check that column on 20 unseen rows</div>${strip('Fresh',test)}
    </div></div>`+key('Each mark is one row. '+paint('● Match',blue)+'　'+paint('× Miss',red)+'. Choosing the winner rewards lucky matches. On fresh rows, even the winner averages 50% over many draws.')+rare
  const matches=test.reduce((a,b)=>a+b,0)
  // Binomial mass for independent flips. Adjacent counts differ by (20-k)/(k+1).
  const mass=[2**-20]
  for(let k=0;k<20;k++)mass.push(mass[k]*(20-k)/(k+1))
  const freshLabel='Chance of exactly '+matches+' matches on 20 fresh rows · '+pct(mass[matches])
  const freshPlot=()=>svg(freshLabel,
   [0,.1,.2].map(p=>line(36,y(5*p),344,y(5*p))+label(16,y(5*p)+4,100*p+'%')).join('')+
   seq(21,i=>show(box(x(i)-5.8,y(5*mass[i]),11.6,590*mass[i],i===matches?red:blue),i*.36))+
   seq(5,i=>label(x(5*i),164,5*i))+label(180,185,'Matches on 20 fresh rows'),192)+key(freshLabel)
  return {summary:step===2?freshLabel:summary,caption:step===2?'20 fresh flips · exact probability':'Exact probability · '+columns.toLocaleString('en-US')+(columns===1?' column':' columns'),
   body:(step===2?headline('Expected fresh matches','10 / 20'):headline(step===0?'One random column':'Chance of at least one copy',pct(step===0?one:chance)))+
    (step===2?freshPlot():step===0?svg(n+' fair flips match with probability 1 in '+2**n,first,200):svg(summary,grid+line(x(n-5),22,x(n-5),145,ink,'stroke-dasharray="3 3"')+
     path(columns,blue)+circle(x(n-5),y(chance),blue,6)+
     seq(21,i=>`<rect data-range="${i+5}" x="${x(i)-7.7}" y="20" width="15.4" height="130" fill="transparent"/>`)+
     label(180,185,'Training rows'),192))+
     (step===0?key('We follow one random column through the rows.'):step===1?
       row('One column matches',pct(one))+row('Columns searched',columns.toLocaleString('en-US'))+key('Tap a row count. A copy must match every training label.'):trial),
   math:[
    'q = (½)^'+n+' = 1 in '+(2**n).toLocaleString('en-US')+'.',
    'q = 1/'+(2**n)+'. Chance = 1 − (1 − q)^'+columns+' ≈ '+pct(chance)+'. Each column contributes q expected copies, so the total is '+columns+' × q ≈ '+fmt(expected,7)+'.',
    'Each fresh row has a ½ chance of matching. For exactly '+matches+' matches there are '+Math.round(mass[matches]*2**20).toLocaleString('en-US')+' ways to place them among 20 rows. Divide by 2²⁰ possible patterns to get '+pct(mass[matches])+'.'
   ],
   evidence:['Compare the number of chances',table(['Columns','Chance of a copy','Expected copies'],[1,100,1000,6830].map(m=>[m,pct(chanceAt(n-5,m)),fmt(one*m,7)]))+
    '<p>The expected count can exceed one because several columns can match at once. The probability of at least one match can never exceed 100%.</p><p>Each draw uses a fixed set of simulated coin flips. If columns tie on training rows, the earliest wins. Widen the search to include more columns from that same draw. The curve gives the exact probability across all possible draws.</p>']
  }
 }
 search.question=({method,path,errors},[size,backward])=>{
  const n=size===4?2:4
  const {mask,best,allowed,all}=path[n]
  const match=mask===best
  return {
   prompt:`Keep ${n} inputs. Will ${method.toLowerCase()} search reach the best training fit at that size?`,
   values:[n,backward],correct:match?1:0,
   why:`${method} search checks ${allowed.length} of ${all.length} sets here. `+(match?
    `The winner remains available. Both reach ${money(errors[best][0])} training RMSE.`:
    `An earlier choice ruled out the winner. Training RMSE is ${money(errors[mask][0])} instead of ${money(errors[best][0])}.`)
  }
 }
 choose.question=({scores,winner,name},[size,rule])=>{
  const n=size===5?4:size+1
  const change=j=>money(scores[size][j])+' to '+money(scores[n][j])
  return {
   prompt:`Move from ${size} to ${n} inputs. Does validation RMSE fall on the same 66 players?`,
   values:[n,rule],correct:scores[n][1]<scores[size][1]?0:1,
   why:`Training RMSE moves from ${change(0)}. Validation moves from ${change(1)}. Across all six sizes, ${name} favors ${winner} inputs. Only validation scores unseen players directly.`
  }
 }
 shrink.question=({name,b},[lambda,method],run)=>{
  const target=lambda===.1?0:.1
  const after=run(target,method)
  return {
   prompt:`Keep ${name.toLowerCase()} and set λ to ${target.toFixed(2)}. Will the at-bats weight be negative?`,
   values:[target,method],correct:after.b<0?0:1,
   why:`The standardized at-bats weight goes from ${fmt(b,4)} to ${fmt(after.b,4)}. `+(target===0?'At zero penalty both methods recover least squares. Hits and at-bats have opposite signs.':
    method?'Lasso sets this weight exactly to zero. Hits still carries information.':'Ridge shrinks the total length of the weight vector. A single weight can cross zero.')
  }
 }
 projection.question=({actual,pcr},[player,count],run)=>{
  const next=3-count
  const after=run(player,next).pcr
  const beforeMiss=Math.abs(actual-pcr.guess),afterMiss=Math.abs(actual-after.guess)
  return {
   prompt:`For player ${'ABC'[player]}, does keeping ${next===2?'both scores':'just one score'} shrink the PCR miss?`,
   values:[player,next],correct:afterMiss<beforeMiss?1:0,
   why:`The miss changes from ${money(beforeMiss)} to ${money(afterMiss)}. Across 66 players, RMSE goes from ${money(pcr.error)} to ${money(after.error)}. One player can move in a different direction from the whole group.`
  }
 }
 noise.question=({columns},[n,index])=>{
  const target=n===20?10:20
  const p=-Math.expm1(columns*Math.log1p(-(2**-target)))
  const show=p<.0001?'below 0.01%':p>.9999?'above 99.99%':(p*100).toFixed(2)+'%'
  return {
   prompt:`Search ${columns.toLocaleString('en-US')} random ${columns===1?'column':'columns'} on ${target} rows. Is the chance of at least one perfect copy below 1%?`,
   values:[target,index],correct:p<.01?0:1,
   why:`The chance is ${show}. A single column has to match every row. Each extra row halves that column’s chances, while searching more columns gives more ways to get lucky.`
  }
 }
 return {
  'subset-selection':[search,'',['No','Yes']],
  'choosing-model-size':[choose,'',['Yes','No']],
  'ridge-and-lasso':[shrink,'',['Yes','No']],
  'pcr-and-pls':[projection,'',['No','Yes']],
  'high-dimensional-data':[noise,'',['Yes','No']]
 }
}
