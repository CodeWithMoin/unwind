// Inspect the current fit. Comparisons use the same dots until the learner changes the sample.
;(()=>{
 const sheet=$('scoreSheet')
 const fixed=(v,n=3)=>Math.abs(v)>1e5?v.toExponential(2):v.toFixed(n)
 const pct=(v,d=1)=>(100*v/d).toFixed(1)+'%'
 const title=s=>`<h2 id="scoreTitle">${s}</h2>`
 const calc=s=>`<div class="calculation">${s}</div>`
 const section=(label,s)=>`<h3>${label}</h3><p>${s}</p>`
 const more=(label,s)=>`<details><summary>${label}</summary>${s}</details>`
 function regression(){
  const {test}=points,n=test.length
  const residuals=test.map(p=>p.y-model.predict(p.x))
  const total=residuals.reduce((s,r)=>s+r*r,0)
  const mse=total/n
  const inspect=more('Explore all '+n+' test misses',`
   <p>Each bar is one test dot’s squared error. The biggest misses are on the right. Pick a bar or use the slider.</p>
   <div id="errorBars" aria-hidden="true"></div>
   <div class="resultSlider">
    <label for="missRank">Rank by size <output id="missLabel" for="missRank"></output></label>
    <button class="minor" id="worstMiss">Largest</button>
    <input id="missRank" type="range" min="1" max="${n}" value="${n}">
   </div>
   <div id="oneMiss" aria-live="polite" aria-atomic="true"></div>
   <button class="action tiny" id="locateMiss">Show on plot ↗</button>`)
  if(lab==='descent'){
   const {trace,params,optimum}=model
   return title('How much error is left?')+
    `<p>Mean squared error (MSE) averages the squared vertical gaps. The optimizer tries to bring the training value down. Lower is better.</p>`+
    calc(`Training MSE · ${fixed(trace[0].loss,4)} → ${fixed(trace.at(-1).loss,4)}<br>Test MSE · ${fixed(total,4)} ÷ ${n} ≈ ${fixed(mse,4)}`)+
    section('How low could it go?',`After ${params.steps} updates, compare the training error with ${fixed(optimum.loss,4)}, the lowest MSE any straight line can reach on these training dots. Test error can still rise after a training improvement.`)+
    inspect
  }
  const [rmse,r2]=ML.metrics(model,test)
  const avg=test.reduce((s,p)=>s+p.y,0)/n
  const baseline=test.reduce((s,p)=>s+(p.y-avg)**2,0)
  return title('How far off is a prediction?')+
   `<p>The line misses by <b>${rmse[1]} vertical units</b> on the test dots, measured by root mean squared error (RMSE). Square the gaps, average them, then take the square root. Big misses count more.</p>`+
   calc(`√(${fixed(total,4)} ÷ ${n}) ≈ ${rmse[1]}`)+inspect+
   section('What does R² compare?',`A constant line at the test set’s own mean has squared errors totaling ${fixed(baseline,4)}. Your model’s total is ${fixed(total,4)}. ${baseline?(total<=baseline?'The model removed '+pct(1-total/baseline)+' of that error.':'The negative R² means the mean did better. The model added '+pct(total/baseline-1)+' more squared error.'):''}`)+
   calc(baseline?`1 − ${fixed(total,4)} ÷ ${fixed(baseline,4)} ≈ ${r2[1]}`:'R² is undefined when all test heights are equal.')
 }
 function previewError(){
  const ordered=points.test.map(p=>{
   const predicted=model.predict(p.x)
   return {...p,predicted,error:p.y-predicted}
  }).sort((a,b)=>Math.abs(a.error)-Math.abs(b.error))
  const total=ordered.reduce((s,p)=>s+p.error**2,0)
  const scale=ordered.at(-1).error**2||1
  const slider=$('missRank'),bars=$('errorBars')
  bars.innerHTML=ordered.map(p=>`<i style="height:${100*p.error**2/scale}%"></i>`).join('')
  const point=()=>ordered[slider.valueAsNumber-1]
  function select(){
   const {x,y,predicted,error}=point()
   const miss=fixed(Math.abs(error))
   const message=error===0?'An exact hit.':'The prediction is '+(error>0?'low':'high')+' by '+miss+'.'
   $('missLabel').textContent=slider.value+' of '+ordered.length
   slider.setAttribute('aria-valuetext',$('missLabel').textContent+' from smallest to largest')
   bars.querySelector('.chosen')?.classList.remove('chosen')
   bars.children[slider.valueAsNumber-1].classList.add('chosen')
   $('oneMiss').innerHTML=`<p>At x = ${fixed(x)}, the dot is at ${fixed(y)} and the prediction is ${fixed(predicted)}. ${message}</p>`+
    calc(`Gap² ≈ ${fixed(error**2,5)}<br>${pct(error**2,total||1)} of total squared error`)
  }
  slider.oninput=select
  $('worstMiss').onclick=()=>{slider.value=slider.max;select()}
  bars.onclick=e=>{
   const rect=bars.getBoundingClientRect()
   slider.value=1+Math.floor(ordered.length*(e.clientX-rect.left)/rect.width)
   select()
  }
  $('locateMiss').onclick=()=>{
   const {x,y,predicted,error}=point()
   sheet.close()
   current.showTest=$('showTest').checked=true
   setTool('probe')
   probe={x,y}
   draw()
   $('message').textContent=`Test dot at x = ${fixed(x)}. Observed ${fixed(y)}, predicted ${fixed(predicted)}. Observed minus predicted ≈ ${fixed(error)}.`
   plots.focus({preventScroll:true})
   plots.scrollIntoView({block:'center'})
  }
  select()
 }
 function classification(){
  return title('Which guesses went wrong?')+
   `<p>Call a dot B if its score reaches the cutoff. Raise it and watch for missed B dots. The chart stays at 0.50.</p>
   <div class="resultSlider">
    <label for="previewCut">B cutoff <output id="cutLabel" for="previewCut">0.50</output></label>
    <button class="minor" id="cutReset">Reset</button>
    <input type="range" id="previewCut" min="0" max="1" step="0.01" value="0.50">
   </div>
   <p id="cutChange" aria-live="polite" aria-atomic="true"></p>
   <table id="testMatrix" aria-label="Test confusion matrix"><thead><tr><th>Truth</th><th>Guessed A</th><th>Guessed B</th></tr></thead><tbody>
    <tr><th>Actual A</th><td class="hit"></td><td class="missed"></td></tr>
    <tr><th>Actual B</th><td class="missed"></td><td class="hit"></td></tr></tbody></table>
   <div id="cutMath"></div>`+
   more('Compare accuracy, precision, recall and F1',`<div id="compareChoices" role="group" aria-label="Compare another cutoff">
     <button type="button" data-at="0.25">Try 0.25</button>
     <button type="button" data-at="0.75">Try 0.75</button>
    </div><div id="cutComparison"></div><div id="cutDetails"></div><p>Only the rule changes. The scores stay fixed. A score can rank examples without being a reliable probability. Choose a cutoff on validation data using the costs of misses and false alarms, then evaluate it on fresh data.</p>`)
 }
 function previewClass(){
  const scores=points.test.map(({x,y,c})=>[model.predict(x,y),c])
  const counts=cut=>{
   const bins=[0,0,0,0]
   for(const [score,truth] of scores)bins[2*truth+Number(score>=cut)]++
   return bins
  }
  const base=counts(.5)
  const [,baseFP,baseFN]=base
  const summary=([tn,fp,fn,tp])=>[fp,fn,pct(tn+tp,scores.length),
   tp+fp?pct(tp,tp+fp):'—',tp+fn?pct(tp,tp+fn):'—',2*tp+fp+fn?fixed(2*tp/(2*tp+fp+fn)):'—']
  const original=summary(base)
  // Find an achievable alternative, even when scores occur only in discrete steps.
  const alternative=[...Array.from({length:50},(_,i)=>(51+i)/100),
   ...Array.from({length:50},(_,i)=>(49-i)/100)].find(cut=>{
    const [,fp,fn]=counts(cut)
    return fp!==baseFP||fn!==baseFN
   })
  function comparison(cut,bins){
   const other=cut===.5?(alternative??.75):cut
   for(const btn of $('compareChoices').children)btn.setAttribute('aria-pressed',String(Number(btn.dataset.at)===cut))
   const values=summary(cut===.5?counts(other):bins)
   const rows=['False alarms','Missed B dots','Accuracy','B precision','B recall','B F1'].map((label,i)=>
    `<tr><th scope="row">${label}</th><td>${original[i]}</td><td${original[i]!==values[i]?' class="scoreChanged"':''}>${values[i]}</td></tr>`)
   $('cutComparison').innerHTML=`<table aria-label="Same test dots at two cutoffs"><thead><tr><th>Cutoff</th><th>Lab · 0.50</th><th>${cut===.5?'Try':'Now'} · ${fixed(other,2)}</th></tr></thead><tbody>${rows.join('')}</tbody></table>`+
    (cut===.5?'<p>Try a cutoff above or move the slider. The lab column stays at 0.50.</p>':'')+
    (values.includes('—')||original.includes('—')?'<p>A dash marks an undefined score. For example, with zero B guesses we cannot measure B precision.</p>':'')
  }
  const slider=$('previewCut')
  const delta=n=>n>0?'+'+n:String(n)
  function update(){
   const cut=slider.valueAsNumber
   const bins=counts(cut)
   const [tn,fp,fn,tp]=bins,denom=2*tp+fp+fn
   $('cutLabel').textContent=fixed(cut,2)
   const changed=fp!==baseFP||fn!==baseFN
   $('cutChange').textContent=cut===.5?'At the lab cutoff, '+fp+' false alarms and '+fn+' missed B dots.':
    changed?'Compared with 0.50, false alarms '+delta(fp-baseFP)+' and missed B dots '+delta(fn-baseFN)+'.':'Same guesses as at 0.50. No scores crossed the cutoff.'
   $('testMatrix').querySelectorAll('td').forEach((cell,i)=>cell.textContent=bins[i])
   comparison(cut,bins)
   $('cutMath').innerHTML=`<p>${tn+tp} of ${scores.length} test dots right · <b>${pct(tp+tn,scores.length)} accuracy</b></p>`+
    section('How well did it find B?',`It found ${tp} B dots, missed ${fn} and raised ${fp} false alarms. F1 balances finding B with being right when it says B. Accuracy counts all ${tn} correct A guesses too. F1 leaves them out.`)+
    calc(denom?`F1 = 2 × ${tp} ÷ (2 × ${tp} + ${fp} + ${fn}) ≈ ${fixed(2*tp/denom)}`:'F1 is undefined here. There are no actual or predicted B dots.')
   $('cutDetails').innerHTML=`<p>Precision asks how many B predictions were right. ${tp+fp?tp+' of '+(tp+fp)+' · '+pct(tp,tp+fp):'Undefined with no B predictions'}.</p><p>Recall asks how many real B dots were found. ${tp+fn?tp+' of '+(tp+fn)+' · '+pct(tp,tp+fn):'Undefined with no real B dots'}.</p>`
  }
  slider.oninput=update
  for(const btn of $('compareChoices').children)btn.onclick=()=>{slider.value=btn.dataset.at;update()}
  $('cutReset').onclick=()=>{slider.value=.5;update()}
  update()
 }
 function clustering(){
  const {labels,method,centers,params}=model
  const bins=centers.map(()=>0)
  let noise=0
  for(const g of labels)g<0?noise++:bins[g]++
  const count=bins.filter(Boolean).length
  const sizes=bins.flatMap((n,i)=>n?['Group '+(i+1)+' · '+n]:[]).join('<br>')
  const heading=title('Where did the dots go?')+
   `<p>${labels.length-noise} of ${labels.length} dots belong to ${count} ${count===1?'group':'groups'}. ${noise} are marked as noise. The colors show groups the algorithm found.</p>`+
   calc((sizes?sizes+'<br>':'')+'Noise · '+noise)
  if(method==='kmeans'){
   const {cost,separation}=ML.clusterScores(model)
   return heading+section('Are the groups compact?',`You asked for ${params.k} ${params.k===1?'group':'groups'}. Each iteration assigns dots to their closest centers and moves each center to its group’s mean. After ${params.steps} updates we assign dots once more. Square each dot’s distance to its center and add them up. The total is ${fixed(cost)}. Lower means a tighter fit on these dots. More centers can lower that total just by splitting groups.`)+
    `<details id="kCompare"><summary>Compare 1 to 8 groups on these dots</summary>
     <p>Choose a plot to regroup the same synthetic dots. Each × marks a center. More centers can cut cost (squared gaps) by splitting a tight group. Does separation improve too?</p>
     <div id="kTable"></div></details>`+
    more('How silhouette works',`<p>${separation===null?'Silhouette needs at least two nonempty groups, with fewer groups than dots.':'Average silhouette is '+fixed(separation)+'. It compares each dot’s average distance within its group with the smallest average distance to another group. Near 1 means well separated. Negative values suggest a dot is closer on average to another group. A singleton scores zero here.'}</p>`)
  }
  if(method==='dbscan'){
   const core=model.core.filter(Boolean).length
   return heading+section('Why can a dot be left out?',`${core} core dots have at least ${params.minPts} dots within ${params.eps} units, including themselves. Another ${labels.length-core-noise} border dots are close enough to a core dot to join. Noise dots meet neither condition.`)
  }
  return heading+section('Where did the number of groups come from?',`We began with ${labels.length} separate dots. Each merge picked the two groups with the lowest average distance between their members. After ${labels.length-count} merges, the algorithm reached the number you requested. That count is a choice you made.`)
 }
 function compareK(){
  const root=$('kCompare')
  root.ontoggle=()=>{
   if(!root.open||root.querySelector('table'))return
   const {k,steps}=model.params
   const options=Array.from({length:8},(_,i)=>{
    const requested=i+1
    const fit=requested===k?model:ML.fit('clustering','kmeans',model.train,{k:requested,steps})
    return {requested,fit,...ML.clusterScores(fit)}
   })
   const top=Math.max(...options.map(v=>v.cost))
   const best=options.filter(v=>v.separation!==null).sort((a,b)=>b.separation-a.separation)[0]
   const smallest=options.reduce((a,b)=>b.cost<a.cost?b:a)
   const lesson=!best?'':best.requested===smallest.requested?
    'Both scores favor this split in the eight trials. Check whether the groups still make sense when you regenerate the dots.':
    `The lowest cost is ${fixed(smallest.cost)} at ${smallest.requested} groups. Its silhouette is ${smallest.separation===null?'undefined':fixed(smallest.separation)}. Extra centers can lower cost by splitting one tight group into close neighbors.`
   const bar=(v,fraction)=>`<span class="kMeter" style="--size:${100*fraction}%">${fixed(v)}</span>`
   const rows=options.map(v=>`<tr${v.requested===k?' aria-current="true"':''}>
    <th scope="row"><button type="button" class="kPick" value="${v.requested}" aria-label="${v.requested}${v.requested===k?' in lab':''} · Show ${v.requested} ${v.requested===1?'group':'groups'} on the full plot"><span>${v.requested}${v.requested===k?' <span class="kNow">In lab</span>':''}</span><canvas width="192" height="112" aria-hidden="true"></canvas></button></th><td>${bar(v.cost,top?v.cost/top:0)}</td>
    <td>${v.separation===null?'—':bar(v.separation,(v.separation+1)/2)}</td></tr>`)
   $('kTable').innerHTML=`<table aria-label="K-means comparison">
    <thead><tr><th>Groups</th><th>Cost ↓</th><th>Silhouette ↑</th></tr></thead><tbody>${rows.join('')}</tbody></table>
    <p>${best?'The highest silhouette here is <b>'+fixed(best.separation)+' at '+best.requested+' groups</b>.':'No split here has a defined silhouette.'} ${lesson}</p>
    <p>Each row uses the same ${model.train.length} dots, one repeatable start and ${steps} ${steps===1?'update':'updates'}. Cost bars start at zero. Silhouette runs from −1 to 1 and needs at least two groups. Both scores favor compact shapes. Try Moons to see why a tidy score can still split a natural group.</p>`
   // Use a common scale so a change of K never moves the input points.
   const scale=Math.min(89/Math.max(.01,...model.train.map(p=>Math.abs(p.x))),
    49/Math.max(.01,...model.train.map(p=>Math.abs(p.y))))
   for(const button of root.querySelectorAll('.kPick')){
    const v=options[+button.value-1],canvas=button.querySelector('canvas')
    const ctx=canvas.getContext('2d')
    ctx.translate(96,56)
    model.train.forEach(({x,y},i)=>{
     ctx.fillStyle=Plots.color(v.fit.labels[i])
     ctx.beginPath();ctx.arc(scale*x,-scale*y,2.8,0,Math.PI*2);ctx.fill()
    })
    for(const c of v.fit.centers){
     ctx.save();ctx.translate(c.x*scale,-c.y*scale)
     ctx.beginPath();ctx.moveTo(-5,-5);ctx.lineTo(5,5);ctx.moveTo(5,-5);ctx.lineTo(-5,5)
     ctx.lineWidth=6;ctx.strokeStyle='#fffef9';ctx.stroke()
     ctx.lineWidth=3;ctx.strokeStyle='#23241f';ctx.stroke()
     ctx.restore()
    }
    button.onclick=()=>{
     sheet.close()
     const slider=$('param-k')
     slider.value=v.requested
     slider.dispatchEvent(new Event('input',{bubbles:true}))
     $('message').textContent=`${v.requested} ${v.requested===1?'center':'centers'} · Cost ${fixed(v.cost)} · Silhouette ${v.separation===null?'undefined':fixed(v.separation)}. Same dots, ${steps} ${steps===1?'update':'updates'}.`
     plots.focus({preventScroll:true});plots.scrollIntoView({block:'center'})
    }
   }
   if(root.dataset.linked&&sheet.open){
    root.querySelector('summary').focus({preventScroll:true})
    sheet.scrollTop+=root.getBoundingClientRect().top-sheet.querySelector('.scoreHead').getBoundingClientRect().bottom-9
   }
  }
 }
 function projection(){
  const {center,predict,explained,optimal}=model
  let along=0,total=0
  for(const {x,y} of points.train){
   along+=predict(x,y)**2
   total+=(x-center.x)**2+(y-center.y)**2
  }
  return title('What survives the projection?')+
   `<p>Each dot casts a shadow on the line. The positions of those shadows keep <b>${pct(explained)}</b> of the original spread. The calculation uses every dot, with no class labels.</p>`+
   calc(`Spread along line ÷ total spread<br>${fixed(along,4)} ÷ ${fixed(total,4)} ≈ ${pct(explained)}`)+
   section('What is PC1?',`The first principal component points in the direction with the widest spread of shadows. Its maximum here is ${pct(optimal)}. ${model.params.angle?'Set rotation to 0° to see that direction again.':'Rotate toward 90° and compare the spread of the shadows.'} The original dots stay put.`)+
   more('Where do these numbers come from?',`<p>Sum squared distances from the center, first for the shadows and then for the original dots. Converting both sums to sample variances divides them by the same number, so the ratio stays the same.</p>`)
 }
 const explanations={classification,trees:classification,regression,descent:regression,clustering,pca:projection}
 function dataNote(){
  const split=supervised?`The model learned from ${points.train.length} training dots. The ${points.test.length} test dots were generated separately. If you repeatedly choose settings by test performance, this becomes a validation set. Use fresh data for a final check.`:'All dots take part. There is no held-out answer to grade here.'
  return section('Which dots count?',split)+
   more('How the sample is made',`<p>This is synthetic practice. The data seed ${current.seed} lets you reproduce the generated dots with the same shape and noise setting. Noise controls the random scatter. Zero still leaves some variation.</p><p>${extra.length} added by hand. Regenerate dots replaces the sample and removes your additions. Copy link saves the current setup, including added points.</p>`)
 }
 $('explainScores').onclick=()=>{
  $('scoreBody').innerHTML=explanations[lab]()+dataNote()
  if($('missRank'))previewError()
  if($('previewCut'))previewClass()
  if($('kCompare'))compareK()
  // WebKit leaves pointer-activated buttons unfocused. Give the dialog a return target.
  $('explainScores').focus({preventScroll:true})
  sheet.showModal()
  sheet.scrollTop=0
 }
 if(lab==='clustering'){
  const trigger=document.createElement('button')
  trigger.id='compareGroups'
  trigger.className='minor'
  trigger.textContent='Compare 1–8 groups'
  trigger.setAttribute('aria-haspopup','dialog')
  trigger.setAttribute('aria-controls','scoreSheet')
  trigger.hidden=current.method!=='kmeans'
  $('results').append(trigger)
  function showGroups(){
   window.exitStory?.()
   if(current.method!=='kmeans'){
    closeCase();current.method='kmeans';current.params={};rebuild()
   }
   $('explainScores').click()
   $('kCompare').dataset.linked='yes'
   $('kCompare').open=true
  }
  trigger.onclick=showGroups
  const linked=()=>{if(location.hash==='#compare-k')showGroups()}
  sheet.addEventListener('close',()=>{
   if(sheet.open||!$('kCompare')?.dataset.linked)return
   if(location.hash!=='#compare-k'){
    if(document.activeElement!==plots)trigger.focus({preventScroll:true})
    return
   }
   history.replaceState(history.state,'','#try-kmeans')
   if(document.activeElement!==plots){
    plots.focus({preventScroll:true})
    plots.scrollIntoView({block:'center'})
   }
  })
  window.addEventListener('hashchange',linked)
  linked()
 }
 sheet.addEventListener('click',e=>{
  if(e.target!==sheet)return
  const b=sheet.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)sheet.close()
 })
})()
