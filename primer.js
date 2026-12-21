// The regression lab and primer use the same fitting code. Only the names of
// the held-out sets change, since we use the first ten to choose a model here.
function primerScores(ML,cars,{test,powers,sweep}){
 const sets=[cars.slice(0,10),cars.slice(10),test]
 const average=a=>a.reduce((s,x)=>s+x,0)/a.length
 const train=sets[0].map(([x,y])=>({x,y}))
 const base=average(train.map(p=>p.y))
 const predict=[()=>base,ML.fit('regression','linear',train).predict,ML.fit('regression','polynomial',train,{degree:2}).predict]
 const scenes=sets.map(rows=>predict.map(fn=>{
  const predictions=rows.map(([hp])=>fn(hp))
  const residuals=rows.map(([,mpg],i)=>mpg-predictions[i])
  const mse=average(residuals.map(r=>r*r))
  return {predictions,residuals,mse,rmse:Math.sqrt(mse),mae:average(residuals.map(Math.abs))}
 }))
 const noise=sweep.map(group=>[0,1].map(k=>{
  const values=group.map(row=>row[k]),mean=average(values)
  return {values,mean,sd:Math.sqrt(average(values.map(v=>(v-mean)**2)))}
 }))
 function alarm(t){
  const flags=scenes[1][1].predictions.map(v=>v>=t)
  const truth=sets[1].map(row=>row[1]>=30)
  const count=(flag,yes)=>flags.filter((v,i)=>v===flag&&truth[i]===yes).length
  return {flags,true:truth,correct:count(true,true)+count(false,false),tp:count(true,true),fp:count(true,false),fn:count(false,true)}
 }
 return {base,predict,sets,scenes,powers,noise,alarm}
}

function runPrimer({base,sets,predict,scenes,noise,powers,alarm}){
 const $=id=>document.getElementById(id)
 const fmt=(x,n=1)=>x.toFixed(n).replace('-','−')
 const signed=x=>(x>0?'+':'')+fmt(x,2)
 const rules=['Average','Line','Curve'],kind=['Training','Validation','Test']
 const pc=(a,b)=>b?Math.round(100*a/b)+'%':'Undefined'
 const ink='#23241f',blue='#245999',red='#b63920',gray='#66675d'
 const text=(x,y,s,color=gray,anchor='middle')=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}">${s}</text>`
 const line=(x,y,u,v,c,w=1,dash='')=>`<path d="M${x} ${y} L${u} ${v}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}"/>`
 const dot=(x,y,r,c,k=0)=>`<circle class="autoDot" cx="${x}" cy="${y}" r="${r}" fill="${c}" style="--index:${k}"/>`
 const plot=(h,label,body)=>`<svg viewBox="0 0 400 ${h}" role="img" aria-label="${label}">${body}</svg>`
 const table=(heading,rows,label)=>`<table aria-label="${label}"><thead><tr>${heading.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([h,...r])=>`<tr><th scope="row">${h}</th>${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`
 const select=(el,i)=>el.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 const choose=(el,fn)=>el.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>fn(i))
 const reset=(box,fn)=>box.querySelector('[data-reset]').onclick=fn
 const message=(box,s)=>box.querySelector('.autoRead').textContent=s
 const chart=(box,svg)=>box.querySelector('.autoPlot').innerHTML=svg
 const X=hp=>39+(hp-45)*2.65,Y=mpg=>202-3.94*mpg
 function axes(){
  return [10,20,30,40].map(t=>text(29,Y(t)+4,t,gray,'end')+line(39,Y(t),388,Y(t),'#e1ded4')).join('')+
   [50,100,150].map(t=>text(X(t),220,t)).join('')+text(39,16,'Miles per gallon',ink,'start')+text(388,220,'hp',ink,'end')
 }
 const train=sets[0].map(([hp,y],i)=>dot(X(hp),Y(y),4,blue,i)).join('')
 const guessBox=$('guessTrial'),guess=$('mpgGuess'),reveal=$('revealCar')
 const [power,answer]=sets[1][6]
 function guessView(show){
  const value=+guess.value,x=X(power),y=Y(value)
  const label=`${power} hp · ${value} mpg${show?', observed '+answer+' mpg':''}`
  guessBox.querySelector('output').textContent=value+' mpg'
  guess.setAttribute('aria-valuetext',value+' miles per gallon')
  chart(guessBox,plot(231,'Ten training cars. '+label,axes()+line(x,23,x,202,ink,1,'4 4')+train+
   (show?line(x,y,x,Y(answer),red,2.5)+dot(x,Y(answer),5,red)+text(x+21,Y(answer)-8,answer+' actual',red,'start'):'')+
   `<circle cx="${x}" cy="${y}" r="6" fill="white" stroke="${ink}" stroke-width="2.5"/>`+
   text(231,y+(show&&Math.abs(value-answer)<7?19:5),value+' guess',ink)+text(x,220,power,ink)))
  reveal.hidden=show
  $('toSplits').hidden=!show
  guess.disabled=show
  message(guessBox,show?`This car traveled ${answer} miles. ${value===answer?'Right on target.':'Your guess was '+Math.abs(value-answer)+' mpg too '+(value<answer?'low':'high')+'.'} Always guessing the training average (${fmt(base)} mpg) would miss by ${fmt(answer-base)} mpg.`:'')
 }
 guess.oninput=()=>guessView(false)
 reveal.onclick=()=>{guessView(true);$('toSplits').focus({preventScroll:true})}
 reset(guessBox,()=>{guess.value=24;guessView(false);guess.focus({preventScroll:true})})
 guessView(false)

 const split=$('splitTrial'),splitBtns=split.querySelector('.autoChoices')
 function splitView(stage){
  select(splitBtns,stage)
  const jobs=['Fit','Choose','Test']
  $('splitRows').innerHTML=sets.map((group,i)=>`<div class="autoSet" data-state="${i===stage?'active':i<stage?'done':'hidden'}"><span>${kind[i]}</span><div aria-hidden="true">${group.map((_,j)=>`<i style="--index:${j}"></i>`).join('')}</div><b>${i===stage?jobs[i]:i<stage?'Used':'Hidden'}</b></div>`).join('')
  message(split,[
   'Use the first ten answers to learn a rule. Both other sets stay out of the fit.',
   'Score each candidate on ten different cars. Pick one rule. The last ten answers stay hidden.',
   'Freeze your choice. Only now would you score it on the final ten cars. We’ll try that below.'
  ][stage])
 }
 choose(splitBtns,splitView);reset(split,()=>splitView(0));splitView(0)

 function ledger(group,d){
  const s=scenes[group][d]
  return table(['hp','Actual','Guess','Gap','Gap²'],sets[group].map(([hp,y],i)=>[hp,y,fmt(s.predictions[i],2),signed(s.residuals[i]),fmt(s.residuals[i]**2,2)]),kind[group]+' cars')+
   `<p>MAE = ${fmt(10*s.mae,2)} ÷ 10 = ${fmt(s.mae,2)} mpg.<br>MSE = ${fmt(10*s.mse,2)} ÷ 10 = ${fmt(s.mse,2)} mpg².<br>RMSE ≈ √${fmt(s.mse,2)} ≈ ${fmt(s.rmse,2)} mpg.</p><p>Gap = actual − guess. Calculations use the unrounded values.</p>`
 }
 const fitBox=$('fitTrial')
 let group=0,rule=0
 function fitView(){
  const s=scenes[group][rule],rows=sets[group],color=group?red:blue
  select($('fitRule'),rule);select($('fitRows'),group)
  const path=Array.from({length:131},(_,i)=>(i?'L':'M')+X(i+45)+' '+Y(predict[rule](i+45))).join('')
  const band=group?`<rect x="39" y="25" width="${X(65)-39}" height="177" fill="#f2e6d9"/>`:''
  const points=rows.map(([hp,y],i)=>line(X(hp),Y(y),X(hp),Y(s.predictions[i]),color,1.7)+dot(X(hp),Y(y),4,color,i)).join('')
  chart(fitBox,plot(230,`${rules[rule]} on ten ${kind[group].toLowerCase()} cars. RMSE ${fmt(s.rmse,2)} mpg. See the table for each gap.`,
   band+axes()+`<path class="autoPath" pathLength="1" d="${path}" stroke="${ink}" fill="none" stroke-width="2.25"/>`+points+
   text(386,16,kind[group]+' cars',color,'end')))
  const tips=group?[
   'Every prediction is still '+fmt(base)+' mpg. Try the line on these same cars.',
   'The line beats the curve here. For the 49 hp car it predicts '+fmt(s.predictions[8])+' mpg. The car got 29.',
   'The shaded area has no training cars. For the 49 hp car the curve predicts '+fmt(s.predictions[8])+' mpg, well above 29.'
  ]:[
   'The flat rule guesses '+fmt(base)+' mpg every time. Try the line and watch the gaps.',
   'Higher horsepower usually goes with lower mileage here. Try the curve. Can it get even closer?',
   'The curve wins on the training cars. Will it still win on ten different cars? Switch to Validation.'
  ]
  message(fitBox,tips[rule])
  $('fitScores').innerHTML=`<div class="autoLegend">${kind[group]} error · RMSE in mpg · lower is better</div>`+scenes[group].map(({rmse},i)=>`<div class="autoBar${i===rule?' chosen':''}"><span>${rules[i]}</span><span><i style="width:${10*rmse}%"></i></span><b>${fmt(rmse,2)}</b></div>`).join('')
  $('fitLedger').innerHTML=ledger(group,rule)
 }
 choose($('fitRule'),i=>{rule=i;fitView()})
 choose($('fitRows'),i=>{group=i;fitView()})
 reset(fitBox,()=>{group=rule=0;fitBox.querySelector('details').open=false;fitView()});fitView()

 const spread=$('spreadTrial'),sizes=spread.querySelector('.autoChoices')
 function variation(i){
  select(sizes,i)
  const [a,b]=noise[i],power=powers[i]
  const start=Math.max(0,Math.floor((Math.min(...a.values,...b.values)-2)/5)*5)
  const stop=Math.ceil((Math.max(...a.values,...b.values)+2)/5)*5
  const x=n=>20+(n-start)*360/(stop-start)
  const axis=Array.from({length:1+(stop-start)/5},(_,j)=>start+5*j).map(n=>text(x(n),177,n)+line(x(n),28,x(n),157,'#dedacf')).join('')
  const rows=[a,b].map(({sd,values,mean},j)=>{
   const y=53+80*j,c=j?red:blue
   return text(11,y-34,rules[j+1],c,'start')+text(390,y-34,'Spread '+fmt(sd,2)+' mpg',ink,'end')+
    line(x(mean),y-23,x(mean),y+22,ink,1.5)+values.map((v,k)=>dot(x(v),y+((k%5)-2)*8,3.4,c,k)).join('')
  }).join('')
  chart(spread,plot(201,`Predictions at ${power} horsepower. Spread for the line ${fmt(a.sd,2)}, curve ${fmt(b.sd,2)} mpg.`,axis+rows+text(200,197,'Predicted mpg',ink)))
  message(spread,[
   'At 49 hp the curve moves more across samples. That tells us about variance. We’d need the true average to judge bias.',
   'At 74 hp the spreads are almost the same. A curve needn’t be less stable at every input.',
   'At 170 hp the line varies slightly more in these samples. A model’s stability can depend on where you use it.'
  ][i])
 }
 choose(sizes,variation);reset(spread,()=>variation(0));variation(0)

 const testBox=$('testTrial'),lock=testBox.querySelector('.autoChoices')
 let final=1
 function decide(d){
  final=d;select(lock,d)
  $('lockScore').textContent=`Validation RMSE · ${fmt(scenes[1][d].rmse,2)} mpg`
 }
 choose(lock,decide);decide(1)
 $('openTest').onclick=()=>{
  const s=scenes[2][final],before=scenes[1][final]
  lock.querySelectorAll('button').forEach(b=>b.disabled=true)
  $('openTest').hidden=true
  testBox.querySelector('[data-reset]').hidden=false
  const i=s.residuals.map(Math.abs).indexOf(Math.max(...s.residuals.map(Math.abs)))
  const [hp,actual]=sets[2][i]
  message(testBox,`${rules[final]} · Test RMSE ${fmt(s.rmse,2)} mpg, ${s.rmse>before.rmse?'higher':'lower'} than on validation. The biggest miss was a ${hp} hp car. Your rule guessed ${fmt(s.predictions[i])} mpg. It got ${actual}.${hp>170?' Its horsepower exceeds every training car’s.':''}${final?'':' The average ignores horsepower.'}`)
  $('testLedger').innerHTML=ledger(2,final)
  testBox.querySelector('details').hidden=false
  testBox.querySelector('summary').focus({preventScroll:true})
 }

 reset(testBox,()=>{
  $('testPrompt').textContent='Practice round. You’ve already seen a test result on these cars. Another try on them can’t give you a fresh estimate.'
  $('openTest').hidden=false
  $('openTest').textContent='Check again'
  testBox.querySelector('[data-reset]').hidden=true
  testBox.querySelector('details').open=false
  testBox.querySelector('details').hidden=true
  message(testBox,'')
  lock.querySelectorAll('button').forEach(b=>b.disabled=false)
  decide(1);lock.querySelectorAll('button')[1].focus({preventScroll:true})
 })

 const flags=$('flagTrial'),limit=$('minMpg'),flagBtns=flags.querySelector('.autoChoices')
 const cuts=[25,30,35]
 let picked=8
 function flagView(t){
  select(flagBtns,cuts.indexOf(t));limit.value=t
  flags.querySelector('output').textContent=t+' mpg'
  limit.setAttribute('aria-valuetext',t+' miles per gallon')
  const s=alarm(t),num=s.tp+s.fp,actual=s.tp+s.fn
  const names=s.flags.map((flag,i)=>flag?(s.true[i]?'Hit':'False alarm'):s.true[i]?'Miss':'Correct no')
  $('shortList').innerHTML=names.map((name,i)=>`<button class="${s.flags[i]===s.true[i]?'right':'wrong'}" aria-label="${sets[1][i][1]} mpg ${name} · Car ${i+1}"><b>${sets[1][i][1]} mpg</b> ${name}</button>`).join('')
  function inspect(i){
   picked=i
   select($('shortList'),i)
   $('flagReason').textContent=`Car ${i+1} · Predicted ${fmt(scenes[1][1].predictions[i],2)} mpg, so ${s.flags[i]?'shortlisted':'left out'}. Actual ${sets[1][i][1]} mpg, so ${s.true[i]?'it qualifies':'it falls short'}. ${names[i]}.`
  }
  choose($('shortList'),inspect);inspect(picked)
  $('flagScores').innerHTML=table(['Score','Count','Result'],[['Accuracy',s.correct+' / 10',pc(s.correct,10)],['Precision',s.tp+' / '+num,pc(s.tp,num)],['Recall',s.tp+' / '+actual,pc(s.tp,actual)]],'Shortlist scores')
  message(flags,!num?'No cars make the list. Precision is undefined, and all three qualifying cars are missed. Try 25 mpg.':
   `${num} shortlisted. ${s.tp} meet the 30 mpg target. ${s.fp} false alarms, ${s.fn} missed. ${s.fn?'A lower cutoff can catch more cars.':'The list includes every qualifying car.'}`)
  $('flagLedger').innerHTML=table(['hp','Guess','Actual','Decision'],sets[1].map(([hp,y],i)=>[hp,fmt(scenes[1][1].predictions[i],2),y,names[i]]),'Decisions on validation cars')
 }
 limit.oninput=()=>flagView(+limit.value)
 choose(flagBtns,i=>flagView(cuts[i]))
 reset(flags,()=>{picked=8;flagView(30);flags.querySelector('details').open=false});flagView(30)
 for(const box of document.querySelectorAll('.autoTrial'))box.hidden=false
 if(window.IntersectionObserver&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  for(const box of document.querySelectorAll('.autoTrial')){
   const stop=()=>box.classList.add('handled')
   for(const event of ['pointerdown','keydown','input','click'])box.addEventListener(event,stop,{once:true,capture:true})
  }
  const watch=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.intersectionRatio<.45)return
   e.target.classList.add('arrived');watch.unobserve(e.target)
  }),{threshold:.45})
  for(const viz of document.querySelectorAll('.autoPlot,#splitRows'))watch.observe(viz)
 }
}
if(typeof module!=='undefined')module.exports=primerScores
else runPrimer(primerScores(ML,PRIMER_CARS,PRIMER_FITS))
