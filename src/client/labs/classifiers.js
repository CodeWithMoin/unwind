// Chart inputs come only from the built-in examples. The editable sandbox uses path.js.
window.lessonCharts=({blue,red,green,ink,fmt,label,line,svg,headline,key})=>{
const pct=(p,d=2)=>(p*100).toFixed(d)+'%'
const dollars=n=>'$'+n.toLocaleString('en-US')
const dot=(x,y,c,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#fffdf7" stroke-width="1.6"/>`
const trace=s=>`<g class="mathTrace">${s}</g>`
const table=(titles,rows)=>`<table class="wages"><thead><tr>${titles.map(t=>`<th>${t}</th>`).join('')}</tr></thead>
 <tbody>${rows.map(([t,...row])=>`<tr><th>${t}</th>${row.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`
const path=(coords,color,extra='')=>`<path class="sweep" pathLength="1" fill="none" stroke="${color}" stroke-width="2.4" d="M${coords.map(([x,y])=>x.toFixed(2)+' '+y.toFixed(2)).join(' L')}" ${extra}/>`
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const dashed='stroke-dasharray="3 3"'
const track=(title,value)=>`<div class="classPair"><span>${title}</span><b>${value}</b></div>`
function logistic(out,[balance,iteration],step){
 const {p,score,a,b,loss,straight,start,rise,trace:steps}=out
 const x=v=>36+308*v/2500,y=v=>159-139*v
 const at=x(balance),height=y(p)
 const base=[0,.5,1].map(t=>line(36,y(t),344,y(t))+label(16,y(t)+4,pct(t,0))).join('')+
   range(6,i=>label(x(500*i),187,500*i)).join('')+label(190,205,'Card balance ($)')
 const curve=range(101,i=>[x(i*25),y(1/(1+Math.exp(-a-b*i/40)))])
 const highlight=[
  line(at,159,at,height,blue,'stroke-width="3"')+dot(at,159,blue),
  line(36,height,at,height,blue,'stroke-width="3"')+dot(36,height,blue),
  path(range(iteration+1,i=>[40+i*33,153-125*steps[i][2]/.7]),green)
 ][step]
 const plot=step===2?
   [0,.35,.7].map(v=>line(40,153-125*v/.7,337,153-125*v/.7)+label(17,157-125*v/.7,fmt(v,2))).join('')+
   range(10,i=>label(40+i*33,175,i)).join('')+label(190,199,'Fitting step · lower loss is better')+
   trace(highlight+dot(40+iteration*33,153-125*loss/.7,green,5)):
   base+path(curve,blue)+line(36,y(start),344,y(start+2.5*rise),red,'stroke-width="2"')+
   line(at,159,at,height,ink,dashed)+line(36,height,at,height,ink,dashed)+trace(highlight||'')+
   dot(at,y(straight),red)+dot(at,height,blue,5)
 const band=Math.min(4,Math.floor(balance/500))
 const rates=out.observed.map(([mean,total,yes],i)=>{
  const selected=i===band
  return `<circle class="bandRate" cx="${x(mean)}" cy="${y(yes/total)}" r="${selected?5:3.5}" fill="#fffdf7" stroke="${ink}" stroke-width="${selected?2.5:1.5}"/>`
 }).join('')
 const [average,total,yes]=out.observed[band]
 const name=band===4?'$2,000+':dollars(500*band)+' to under '+dollars(500*(band+1))
 const observed=`${name} (average ${dollars(average)}) · ${yes} of ${total.toLocaleString('en-US')} defaulted (${pct(yes/total)})`
 const summary=`${dollars(balance)} → ${pct(p)} chance of default`
 const title=step===2?'Average log loss '+loss.toFixed(4):summary+'. Straight line '+pct(straight)
 const chart=step===2?svg(title,plot,213):svg(title+'. Observed group, '+observed,plot+rates,213)
 const prev=steps[Math.max(0,iteration-1)]
 const odds=Math.exp(score)
 return {
  caption:'Default · 10,000 simulated cards',
  summary,
  body:headline(step===2?'Average log loss':'Chance of default',step===2?loss.toFixed(4):pct(p))+
    (step===2?chart:chart.replace('<svg ','<svg data-span="2500" '))+
    (step===2?key('Each step uses all 10,000 outcomes.'):
    key(`<span class="blueText">● At ${dollars(balance)} · ${pct(p)}</span>　<span class="redText">● Straight line ${pct(straight)}</span>`))+
    track(`Step ${iteration} of 9`,`Log loss ${loss.toFixed(4)}`)+
    (step<0?key('<span class="bandReading">○ Group · '+observed+'</span>'):''),
  detail:step===2?'The points replay a recorded fit. Early steps cut the loss quickly. By step 8 the change is smaller than the displayed precision.':undefined,
  math:[
   `${fmt(a,4)} + ${fmt(b,4)} × ${balance/1000} ≈ ${fmt(score,4)}. Follow the vertical line from your balance.`,
   `Odds ≈ ${fmt(odds,6)}. Divide by ${fmt(1+odds,6)} to get ${pct(p)}. Read across from the blue dot.`,
   iteration?`Step ${iteration-1} → ${iteration}. Average loss goes from ${prev[2].toFixed(7)} to ${loss.toFixed(7)}.`:'At zero, −ln(0.5) ≈ 0.6931 for every card. Advance the fitting step.'
  ],
  evidence:['See the fitted numbers',table(['Parameter','Start','Now','Final'],['Intercept','Slope','Log loss'].map((t,i)=>[t,...[0,iteration,9].map(j=>fmt(steps[j][i],4))]))+
   '<p>Each open circle shows the share that defaulted at the group’s average balance. The model uses individual cards. A curved fit at the average can differ from the group rate.</p>'+
   table(['Mean balance','Defaults','Rate'],out.observed.map(([m,n,k])=>[dollars(m),k+' / '+n,pct(k/n)]))+
   '<p>The slider replays Newton updates on the original simulation. Only the blue curve is learning. The red line shows the final least squares fit.</p>']
 }
}
// Reuse the two lesson inputs so replay, code, readout and math stay in sync.
logistic.mount=({root,view,apply,motion,inputs,stage})=>{
 const row=document.createElement('div')
 row.className='transport fitReplay'
 const play=document.createElement('button')
 row.append(play)
 view.querySelector('.picture').after(row)
 let timer,seen=false
 const update=()=>{play.textContent=timer?'Pause fit':inputs()?.[1]===9?'Replay fit':'Play fit'}
 const stop=()=>{
  clearInterval(timer)
  timer=null
  seen=true
  update()
 }
 const start=()=>{
  view.classList.add('adjusting')
  if(inputs()[1]===9)apply([inputs()[0],0])
  timer=setInterval(()=>{
   const [balance,step]=inputs()
   apply([balance,step+1])
   if(step+1>=9)stop()
  },650)
  update()
 }
 play.onclick=()=>timer?stop():start()
 root.addEventListener('pointerdown',e=>{if(e.target!==play&&timer)stop()})
 root.addEventListener('keydown',e=>{if(e.target!==play&&timer)stop()})
 motion.addEventListener('change',()=>{if(motion.matches&&timer)stop()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)stop()})
 return {
  stop,update,
  visibility(visible){
   if(!visible&&timer)stop()
   if(!visible||seen||stage()!=='explore')return
   seen=true
   if(!motion.matches&&!document.hidden)start()
  }
 }
}
function compare(out,[balance,income],step){
 const {groups,overall,fitted,base,d,ratio,a,b,c,strata,band}=out
 const counts=strata[band]
 const rates=[0,1].map(i=>counts[i*2]/groups[i][0])
 const rangeName=i=>i===4?'$2,000+':dollars(i*500)+' to under '+dollars((i+1)*500)
 const selection=`${rangeName(band)} · ${pct(rates[0],1)} of others, ${pct(rates[1],1)} of students`
 const histogram=strata.map(([others,,students],i)=>{
  const x=others/groups[0][0],y=students/groups[1][0]
  const bars=[x,y].map(v=>`<i style="height:${v*250}%"></i>`).join('')
  const tick=['$0','$500','$1k','$1.5k','$2k+'][i]
  const name=tick+' band, '+rangeName(i)+'. Others '+pct(x,1)+', students '+pct(y,1)
  return `<button type="button" data-range="${i*500}" aria-label="${name}" aria-pressed="${i===band}">
   <span>${bars}</span>${tick}</button>`
 }).join('')
 const share=table(['In band','Others','Students'],[
  ['Cards',counts[0],counts[2]],['Defaults',counts[1],counts[3]],
  ['Rate',pct(counts[1]/counts[0]),pct(counts[3]/counts[2])]
 ])
 const max=[.05,.125,.25,.5,1].find(v=>v>=Math.max(...overall,...fitted))
 function pair(title,values,top,index){
  const lines=values.map((v,i)=>{
   const color=i===0?red:blue,h=top+26+i*26,w=v/max*158
   return `<g class="unfold" style="--i:${index*2+i}">${label(48,h+4,i?'Students':'Others',color,13)}
    <rect x="99" y="${h-7}" width="${w}" height="14" rx="2" fill="${color}"/>
    ${label(305,h+4,pct(v,3),color,13)}</g>`
  }).join('')
  return (step===index?trace(`<rect x="2" y="${top-15}" width="356" height="82" rx="5" fill="#e7eff7"/>`):'')+label(180,top,title,ink,13)+lines
 }
 const overallTitle='Observed · all balances and incomes'
 const modelTitle=`Fitted · ${dollars(balance)} balance, ${dollars(income*1000)} income`
 const summary=`Students default more often overall (${pct(overall[1])} vs ${pct(overall[0])}). At the same inputs, the model gives students less risk (${pct(fitted[1],3)} vs ${pct(fitted[0],3)}).`
 return {
  caption:'Default · two different questions',
  summary,
  body:svg('Overall, students '+pct(overall[1])+' and others '+pct(overall[0])+'. '+summary,
    pair(overallTitle,overall,18,0)+
    label(180,95,'Mean balance · Others $772, students $988',ink,13)+
    line(19,109,341,109)+pair(modelTitle,fitted,135,1)+
    (step===2?trace(label(180,219,'Student odds ÷ other odds ≈ '+fmt(ratio,3),green,14)):''),step===2?231:205)+
    key('Shared scale adjusts from 0 to '+pct(max,1)+'.')+
    (step<0?`<div class="balanceMix">
     <b>Share of each group by balance</b>
     <div class="bandKey"><span class="redText">Left · Others</span>　<span class="blueText">Right · Students</span>　0–40%</div>
     <div class="balanceBands" role="group" aria-label="Share of each group by starting balance">${histogram}</div>
     <div class="chartNote" role="status">${selection}</div><a class="mixLesson" href="${window.unwindLink('learn-confounding-and-standardization.html#derive-reweight')}">Give both groups the same balance mix →</a></div>`:''),

  math:[
   `Students 127 / 2,944 = ${pct(overall[1])}. Others 206 / 7,056 = ${pct(overall[0])}.`,
   `Others ≈ ${fmt(a,3)} + ${fmt(b,3)} × ${balance/1000} + ${fmt(c,5)} × ${income} ≈ ${fmt(base,3)}. Students ≈ ${fmt(base+d,3)}.`,
   `Score difference ≈ ${fmt(d,4)}. The odds ratio is exp(${fmt(d,4)}) ≈ ${fmt(ratio,3)}. The probability gap here is ${fmt(100*(fitted[0]-fitted[1]),4)} percentage points.`
  ],
  evidence:['Count cards and defaults in this band',
    '<p>'+rangeName(band)+' · all incomes</p>'+share+
    '<p>This is a rough comparison. Two cards in a band can differ in balance and income. The fitted pair uses your exact inputs.</p>'+table(['All cards','Others','Students'],
   ['Cards','Defaults','Mean balance'].map((name,j)=>[name,...[0,1].map(i=>j===2?dollars(groups[i][j]):groups[i][j].toLocaleString('en-US'))]))+
   '<p>The higher balances are more common among students. Those cards count toward the overall rate more often in that group. This comparison alone cannot tell us what becoming a student would change.</p>']
 }
}

// Find the equal-score contour in the training summaries. For these two fits
// the Up log odds decrease in x over the entire [-3,3] square.
function boundary(groups,shared){
 const params=groups.map(([n,u,v,a,b,c])=>{
  if(shared)[a,b,c]=shared
  const det=a*c-b*b
  return (x,y)=>Math.log(n)-.5*(Math.log(det)+(c*(x-u)**2-2*b*(x-u)*(y-v)+a*(y-v)**2)/det)
 })
 const gap=(x,y)=>params[1](x,y)-params[0](x,y)
 return range(121,i=>{
  const y=3-i/20
  if(gap(-3,y)<0)return [-3,y]
  if(gap(3,y)>0)return [3,y]
  let low=-3,high=3
  for(let j=0;j<22;j++){
   const mid=(low+high)/2
   if(gap(mid,y)>0)low=mid
   else high=mid
  }
  return [(low+high)/2,y]
 })
}
// The trial point never enters the 2005 holdout.
function scorecard({held,qda},block=0){
 const before=qda?'LDA':'Always Up',now=qda?'QDA':'LDA'
 const [same,lost,gain,missed]=block?held[block-1]:
  held[0].map((_,j)=>held.reduce((n,row)=>n+row[j],0))
 const count=same+lost+gain+missed
 const label=i=>i?'Days '+((i-1)*63+1)+'–'+i*63:'All 252 days'
 const buttons=[0,1,2,3,4].map(i=>`<button data-probe="${i}" aria-pressed="${block===i}">${i?label(i).replace(' ','<br>'):'All 252 days'}</button>`).join('')
 const bar=(name,hits)=>`<div class="yearRow"><span>${name}</span><i><i style="width:${100*hits/count}%"></i></i><b>${hits} / ${count}</b></div>`
 return `<div class="holdout">
  <b>Correct on unseen days in 2005</b>
  <p>The dot is a practice example. These scores use the actual returns during your selected dates.</p>
  <div class="yearBlocks" role="group" aria-label="Compare the full year or one of four blocks of 63 trading days">${buttons}</div>
  <div role="status">
   ${bar(before,same+lost)}${bar(now,same+gain)}
   <p>${label(block)} · ${now} corrected ${gain} ${gain===1?'mistake':'mistakes'} and made ${lost} new ${lost===1?'one':'ones'}. ${gain===lost?'The totals tie.':Math.abs(gain-lost)+' '+(gain>lost?'more':'fewer')+' correct overall.'}</p>
  </div>
 </div>`
}
// On this Smarket fit the linear log odds decrease as yesterday’s return
// increases. Find the two adjacent slider ticks straddling 50% at this y.
function crossing(x,y,run){
 let lo=-30,hi=30
 while(hi-lo>1){
  const mid=Math.floor((lo+hi)/2)
  if(run(mid/10,y).up>=.5)lo=mid
  else hi=mid
 }
 const pair=[lo/10,hi/10].map(value=>({value,p:run(value,y).up}))
 const buttons=pair.map(({value,p})=>`<button data-range="${value}" aria-pressed="${x===value}">
   ${value}% → ${p>=.5?'Up':'Down'}<span>${pct(p,Math.abs(p-.5)<.00005?4:2)} Up</span></button>`).join('')
 return `<div class="crossing"><b>Cross the blue line</b> · 50% chance of Up
   <div role="group" aria-label="Yesterday’s return on either side of the line">${buttons}</div>
   <p>Keep the earlier day at ${y}%. The label flips, but the chance of Up changes by only ${((pair[0].p-pair[1].p)*100).toFixed(2)} percentage points.</p></div>`
}
function map(out,[x,y],step,frame,block,run){
 const {groups,shared,prior,densities,weights,lda,qda}=out
 const linear=lda?.up??out.up
 const check=step===-1?scorecard(out,block):''
 const gap=Math.abs(100*linear-50)
 const near=gap<1?'Close call. ':''
 const distance=gap<.005?'under 0.01':gap.toFixed(2)
 const xx=u=>188+u*36,yy=v=>125-v*36
 const contour=cov=>boundary(groups,cov).map(([u,v])=>[xx(u),yy(v)])
 const straight=contour(shared),bent=qda&&contour(null)
 const visible=points=>points.filter(([x])=>x>80&&x<296)
 const line1=path(visible(straight),blue),line2=qda?path(visible(bent),red):''
 const px=xx(x),py=yy(y)
 const grid=[-3,-2,-1,0,1,2,3].map(k=>
   line(xx(k),17,xx(k),233,k?'#d8d6ca':'#a7a498')+
   line(80,yy(k),296,yy(k),k?'#d8d6ca':'#a7a498')+
   label(xx(k),250,k+'%')+label(60,yy(k)+4,k+'%')).join('')
 const names=label(188,267,'Yesterday',ink,14)+
  `<g transform="translate(24,125) rotate(-90)">${label(0,0,'Two days ago',ink,14)}</g>`
 const guides=dashed+' stroke-width="1.5"'
 const selected=line(px,py,px,233,ink,guides)+line(80,py,px,py,ink,guides)+dot(px,py,ink,6.5)
 const summary=qda?`LDA ${linear>=.5?'Up':'Down'} · QDA ${qda.up>=.5?'Up':'Down'} · ${(linear>=.5)===(qda.up>=.5)?'agree':'disagree'}`:`LDA · Up ${pct(linear)}, Down ${pct(1-linear)}`
 const zones=label(118,203,'Up',green,17)+label(252,52,'Down',red,17)
 const display=(step===0&&qda?line1:step===1&&qda?line2:line1+line2)
 // Highlight the points classified as Up. XOR gives the disagreement region.
 const region=points=>'M80 17 L'+points.map(([a,b])=>a.toFixed(2)+' '+b.toFixed(2)).join(' L')+' L80 233 Z'
 const left=region(qda&&step===1?bent:straight)
 const compare=qda&&step!==0&&step!==1
 const art=`<rect x="80" y="17" width="216" height="216" fill="#faeee5"/>
  <path d="${left}" fill="#e1f2eb"/>`+
  (compare?`<path d="${left} ${region(bent)}" fill-rule="evenodd" fill="#f7d67e"/>`:'')
 const graph=svg(`${summary}. Yesterday ${x}%, two days ago ${y}%.`,
   art+grid+names+zones+display+selected,274).replace('<svg ','<svg data-market-map="true" ')
 const chance=p=>`${p>=.5?'Up':'Down'} · ${pct(p>=.5?p:1-p)}`
 if(!qda){
  const p=[prior,densities,weights],labels=['Prior','Density','Weight']
  const active=step>=0&&step<3?step:2
  const readout=step>=0&&step<3?trace(label(180,292,labels[active]+` · Down ${fmt(p[active][0],6)}　Up ${fmt(p[active][1],6)}`,ink,13)):''
  const f=v=>fmt(v,7)
  return {
   caption:'Smarket · 998 training days', summary,
   body:headline('Chance of Up',pct(linear,gap<.005?4:2))+
    key(`${near}LDA picks ${linear>=.5?'Up':'Down'} · ${distance} percentage points from 50%.`)+
    (readout?graph.replace('360 274','360 302').replace('</svg>',readout+'</svg>'):graph)+(step<0?crossing(x,y,run):key('Blue line = 50% Up. Tap to try another day.'))+check,
   math:[
    `Down 491 / 998 = ${pct(prior[0])}. Up 507 / 998 = ${pct(prior[1])}.`,
    `Up weight ≈ ${fmt(prior[1],5)} × ${f(densities[1])} ≈ ${f(weights[1])}. Down weight ≈ ${f(weights[0])}.`,
    `Up ≈ ${f(weights[1])} / (${f(weights[0])} + ${f(weights[1])}) ≈ ${pct(linear)}.`
   ],
   evidence:['Follow both probabilities',table(['Step','Down','Up'],[
    ...p.map((row,j)=>[labels[j],...row.map(f)]),['Share',pct(1-linear),pct(linear)]])+
    '<p>Each weight is the prior times the density. Divide by the sum of both weights for the final row.</p>']
  }
 }
 const both=compare
 const legend=(step!==1?`<span class="blueText">━ LDA ${pct(linear)} Up</span>`:'')+
   (both?'　':'')+(step!==0?`<span class="redText">━ QDA ${pct(qda.up)} Up</span>`:'')
 return {
  caption:'Smarket · chance of Up', summary,
  body:track('LDA · '+(linear>=.5?'Up':'Down'),'QDA · '+(qda.up>=.5?'Up':'Down'))+graph+key(legend)+
   key(both?'Gold marks disagreement. Tap the map to move the dot.':'Green side predicts Up. Tap to move the dot.')+check,
  math:[
   `LDA log weights · Down ${fmt(lda.scores[0],5)}, Up ${fmt(lda.scores[1],5)}. LDA picks ${chance(linear)}.`,
   `QDA log weights · Down ${fmt(qda.scores[0],5)}, Up ${fmt(qda.scores[1],5)}. QDA picks ${chance(qda.up)}.`,
   `Up minus Down · LDA ${fmt(lda.gap,6)}, QDA ${fmt(qda.gap,6)}. A gap of zero is the 50% boundary.`
  ],
  detail:step===0?'The blue line uses one shared shape. Each side gets a different label.':step===1?'The red curve allows separate shapes. Watch near the edges where the change is most visible.':undefined,
  evidence:['Compare the two shapes',table(['Shape','Down','Up'],['Var. yesterday','Covariance','Var. earlier'].map((t,i)=>[t,...groups.map(g=>fmt(g[3+i],4))]))+
    `<p>LDA shares ${shared.map(v=>fmt(v,4)).join(', ')} in that order. QDA uses the columns separately. Both log scores omit the same constant.</p>`]
 }
}
function decisions(out,[t,cost],step){
 const {tp,fp,tn,fn,penalty,recall,precision,rule,accuracy,bins}=out
 const f=precision===null?'Undefined':pct(precision,1)
 const summary=`${pct(accuracy)} accurate · ${tp} of 79 defaults caught. ${fp.toLocaleString('en-US')} false ${fp===1?'alarm':'alarms'} + ${fn} missed × ${cost} = ${penalty.toLocaleString('en-US')} points lost.`
 const highlight=(i,j)=>(step===0&&i===0)||(step===1&&j===0)||(step===2&&i!==j)
 const cell=(i,j,value,name)=>{
  const percentage=100*value/(i===0?79:1921)
  return `<td class="${highlight(i,j)?'selected ':''}unfold" style="--i:${i*2+j}"><b>${value.toLocaleString('en-US')}</b>${name}
   <span class="rowScale" aria-hidden="true"><i style="width:${percentage}%"></i></span></td>`
 }
 const matrix=`<table class="wages alertGrid"><thead><tr><th>Outcome</th><th>Alert</th><th>Quiet</th></tr></thead>
   <tbody><tr><th>Default<br>79</th>${cell(0,0,tp,'Caught')}${cell(0,1,fn,'Missed')}</tr>
   <tr><th>Paid<br>1,921</th>${cell(1,0,fp,'False alarm')}${cell(1,1,tn,'Correct')}</tr></tbody></table>`
 const picks=`<div class="transport thresholdPicks" role="group" aria-label="Compare alert cutoffs">${[100,50,20].map(v=>`<button data-range="${v}" aria-pressed="${t===v}">${v===100?'No alerts':v+'%'}</button>`).join('')}</div>`
 const diff=penalty-out.baseline
 const score=t===50?'Baseline for cost comparisons':diff===0?'Same cost as 50%':Math.abs(diff)+(Math.abs(diff)===1?' point ':' points ')+(diff>0?'more':'less')+' than at 50%'
 const x=v=>36+v*3.08
 const demo=step===2?rule*100:step===0?100*recall:step===1?100*(precision??0):t
 const mark=step===0?'Recall':step===1?'Precision':step===2?'Cost cutoff':'Alert cutoff'
 const note=step===1&&precision===null?'No alerts':fmt(demo,1)+'%'+(step<0?' · '+(tp+fp).toLocaleString('en-US')+' alerts':'')
 const strip=svg(mark+' '+note,
   line(36,32,344,32,'#dfded4','stroke-width="7"')+
   (step===0||step===1?line(36,32,x(demo),32,blue,'stroke-width="7"'):line(x(demo),32,344,32,green,'stroke-width="7"'))+
   label(36,51,'0%')+label(344,51,'100%')+trace(label(188,16,mark+' · '+note,ink,14)+
    (step===1&&precision===null?'':dot(x(demo),32,ink,5)))+
   (step<0?label(190,51,'Alert from '+t+'%'+(t===100?'':' →'),green):''),55)
 const minimum=out.best.map(v=>v+'%').join(' and ')
 const y=v=>140-122*v/2000
 const costPlot=svg(`Points lost at each cutoff. At ${t}% you lose ${penalty}. Lowest observed cost ${out.lowest} at ${minimum}.`,
  [0,1000,2000].map(v=>line(36,y(v),344,y(v))+label(16,y(v)+4,v)).join('')+
  [0,25,50,75,100].map(v=>label(x(v),158,v+'%')).join('')+
  label(190,177,'Alert cutoff · lower cost is better')+
  line(x(100*rule),14,x(100*rule),140,ink,dashed+' stroke-width="1.8"')+
  out.costs.map((v,i)=>`<circle class="costDot" cx="${x(i*5)}" cy="${y(v)}" r="3.8" fill="${blue}"/>`).join('')+
  `<circle class="chosenCost" cx="${x(t)}" cy="${y(penalty)}" r="6" fill="none" stroke="${red}" stroke-width="2"/>`,184)
 const curve=range(21,i=>[36+308*bins[1].slice(i).reduce((a,b)=>a+b,0)/1921,159-137*bins[0].slice(i).reduce((a,b)=>a+b,0)/79])
 const roc=svg('False alarm rate '+pct(fp/1921)+', recall '+pct(recall),
   line(36,159,344,22,ink,dashed)+path(curve,blue)+dot(...curve[t/5],red,5)+
   [0,.5,1].map(p=>label(16,163-137*p,pct(p,0))+label(36+308*p,178,pct(p,0))).join('')+
   label(190,198,'False alarm rate · recall on vertical axis'),205)
 return {
  caption:'Default · 2,000 held-out cards',summary,
  body:'<div class="decisionDisplay">'+(step<0?picks+strip.replace('<svg ','<svg data-span="100" '):strip)+matrix+
   key('Each bar shows a share of its row. A false alarm costs 1 point. A miss costs '+cost+(cost===1?' point.':' points.'))+
   track('Accuracy',pct(accuracy))+track('Recall',pct(recall,1))+track('Precision',f)+(precision===null?key('With no alerts, precision would require dividing 0 by 0.'):'')+
   track('Points lost',fp+' + '+fn+' × '+cost+' = '+penalty)+
   (step<0?key(score):'')+
   key(`Example · a 20% score ${t<=20?'triggers an alert':'stays quiet'} at your ${t}% cutoff.`)+'</div>',
  math:[
   `Caught / actual defaults = ${tp} / (${tp} + ${fn}) = ${pct(recall,1)} recall.`,
   precision===null?'You sent no alerts. There is no denominator for precision.':`Caught / alerts = ${tp} / (${tp} + ${fp}) = ${f} precision.`,
   `${fp} × 1 + ${fn} × ${cost} = ${penalty} points lost. Expected costs tie at 1 / (1 + ${cost}) ≈ ${pct(rule,1)}.`
  ],
  evidence:['Compare all cutoffs and trace the ROC curve',
   track('Points lost at '+t+'%',penalty)+costPlot+
   `<p class="observedCost">The red ring marks your cutoff. Across 21 choices, ${minimum} gave the lowest cost on these cards (${out.lowest} points).</p>
    <p>The dashed line at ${pct(rule,1)} is the break-even chance for one card if the probabilities are accurate. Sampling noise and 5-point steps can move the observed minimum. Once you pick a cutoff here, test it on fresh cards.</p>`+
   track('ROC curve','')+roc+
   `<p>The receiver operating characteristic (ROC) curve compares recall with the false alarm rate. Each point comes from one cutoff in 5-point steps. The red dot is yours. You flag ${fp} / 1,921 = ${pct(fp/1921)} of cards that paid, and catch ${pct(recall)} of defaults. The diagonal shows random guessing.</p>`]
 }
}
decisions.animate=(from,to)=>{
 const bars=from.querySelectorAll('.rowScale i')
 to.querySelectorAll('.rowScale i').forEach((bar,i)=>{
  const before=bars[i].style.width
  if(before!==bar.style.width&&bar.animate)bar.animate([{width:before},{width:bar.style.width}],{duration:360,easing:'ease-out'})
 })
}
logistic.question=({},[balance,step],run)=>{
 const target=balance<600?1500:0
 const {straight,p}=run(target,step)
 return {
  prompt:`Move the card balance to ${dollars(target)}. Will the straight line predict a negative chance of default there?`,
  values:[target,step],correct:straight<0?0:1,
  why:`The straight line gives ${pct(straight)}. ${straight<0?'A negative probability is impossible.':'That works here, but at zero balance it would give a negative chance.'} At step ${step}, the logistic curve gives ${pct(p,4)}. It always stays between 0% and 100%.`
 }
}
compare.question=({},[balance,income],run)=>{
 const target=balance===1500?2000:1500
 const {fitted:[others,students],overall}=run(target,income)
 return {
  prompt:`Compare two cards at ${dollars(target)} balance and ${dollars(1000*income)} income. Who has the higher fitted risk?`,
  values:[target,income],correct:others>students?1:0,
  why:`Across all balances, students default more often (${pct(overall[1])} vs ${pct(overall[0])}). Match both money amounts and the fitted order flips. Students get ${pct(students)}, others ${pct(others)}. This comparison alone cannot tell us what becoming a student would change.`
 }
}
map.question=({qda},[x,y],run)=>{
 const target=x===2?-2:2
 const after=run(target,y)
 const direction=p=>p>=.5?'Up':'Down'
 const read=p=>direction(p)+' ('+pct(p,Math.abs(p-.5)<.00005?5:2)+' Up)'
 const lead=`Keep the earlier return at ${y}%. Set yesterday to ${target}%. `
 if(!qda)return {
  prompt:lead+'Which way does LDA lean?',
  values:[target,y],correct:after.up>=.5?0:1,
  why:`LDA picks ${read(after.up)}. The line marks 50% Up. Moving across it flips the label even if the chance barely changes.`
 }
 const a=after.lda.up,b=after.qda.up
 const same=direction(a)===direction(b)
 return {
  prompt:lead+'Will LDA and QDA agree?',
  values:[target,y],correct:same?0:1,
  why:`LDA picks ${read(a)}. QDA picks ${read(b)}. ${same?'Both estimates land on the same side of 50%.':'The dot is between the straight and curved boundaries. Only one estimate reaches 50%.'}`
 }
}
decisions.question=(before,[threshold,cost],run)=>{
 const target=threshold===20?50:20
 const after=run(target,cost)
 const delta=(a,b)=>Math.abs(a-b).toLocaleString('en-US')+(a>b?' more':' fewer')
 return {
  prompt:`Move the cutoff from ${threshold}% to ${target}% on the same 2,000 cards. Will false alarms rise or fall?`,
  values:[target,cost],correct:after.fp>before.fp?0:1,
  why:`We catch ${delta(after.tp,before.tp)} defaults and send ${delta(after.fp,before.fp)} false alarms. At ${cost} ${cost===1?'point':'points'} per miss, the loss goes from ${before.penalty} to ${after.penalty} points. ${after.penalty===before.penalty?'Those changes cancel exactly.':after.penalty<before.penalty?'The savings outweigh the new mistakes.':'The new mistakes cost more than we save.'}`
 }
}
return {
 'logistic-regression':[logistic,'',['Yes','No']],
 'confounding':[compare,'',['Students','Others']],
 'linear-discriminant-analysis':[map,'',['Up','Down']],
 'quadratic-discriminant-analysis':[map,'',['Yes','No']],
 'decision-thresholds':[decisions,'',['Rise','Fall']]
}
}
