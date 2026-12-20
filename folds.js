// Optional, local model comparison. Nothing is fitted until the reader opens the panel.
;(()=>{
 const panel=document.getElementById('folds'),host=document.getElementById('foldTable')
 if(!panel||!host)return
 const styles=document.createElement('style')
 styles.textContent=`
 #foldTable{font:15px/1.55 system-ui,sans-serif;color:#23241f;font-variant-numeric:tabular-nums}
 #foldTable .cv-box{border:1px solid var(--hair);border-radius:6px;background:#fffef9;overflow:hidden}
 #foldTable table{border-collapse:collapse;width:100%;table-layout:fixed}
 #foldTable caption{padding:15px 16px;color:#23241f;background:#efede4;text-align:left;font:400 19px/1.35 Georgia,serif}
 #foldTable :is(td,th){text-align:right;vertical-align:middle;padding:13px 16px;color:#23241f;border-top:1px solid var(--hair);font-weight:500}
 #foldTable thead th{font:500 12px/1.4 ui-monospace,Menlo,monospace;letter-spacing:.04em;color:#616158}
 #foldTable :is(td,th):first-child{width:54%;text-align:left;overflow-wrap:anywhere}
 #foldTable tr[aria-current]{background:#edf2f7}
 #foldTable tr[aria-current] strong,#foldTable .cv-active{color:var(--ice)}
 #foldTable td{font-size:16px}
 #foldTable small{display:block;margin-top:4px;font-size:13px;font-weight:400;color:#616158;line-height:1.45}
 #foldTable .cv-row{margin-top:12px}
 #foldTable .cv-row b{font-weight:550}
 #foldTable details{border-top:0;padding-block:0 12px}
 #foldTable details summary{font-size:15px}
 #foldTable details[open] summary{margin-bottom:8px}
 #foldTable ol{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;padding:0;list-style:none;margin:5px 0 0}
 #foldTable li{text-align:center;border:1px solid var(--hair);border-radius:4px;background:#fffef9;font-size:14px;padding:7px 1px;color:#23241f}
 #foldTable li small{margin:0 0 2px;font:11px/1.5 ui-monospace,Menlo,monospace}
 @media(max-width:560px){
  #foldTable :is(td,th),#foldTable caption{padding:11px 7px;font-size:14px}
  #foldTable :is(td,th):first-child{width:50%}
  #foldTable :is(thead th,small){font-size:12px}
  #foldTable li{font-size:12px}
 }
 `
 document.head.append(styles)
 // Shuffle *copies* of the indices. Carry the remainder across classes so that
 // both total counts and each class count differ by at most one between folds.
 function split(rows,seed,isRegression){
  const buckets=isRegression?[[]]:[[],[]]
  rows.forEach((p,i)=>buckets[isRegression?0:p.c].push(i))
  const assignment=new Uint8Array(rows.length)
  let count=0
  for(const ids of buckets){
   for(let i=ids.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const j=Math.floor((i+1)*seed/4294967296)
    ;[ids[i],ids[j]]=[ids[j],ids[i]]
   }
   for(const i of ids)assignment[i]=count++%5
  }
  return Array.from({length:5},(_,k)=>{
   const fit=[],hold=[]
   rows.forEach((p,i)=>(assignment[i]===k?hold:fit).push(p))
   return {fit,hold}
  })
 }
 function measure(model,rows,isRegression){
  let total=0
  for(const p of rows){
   if(isRegression)total+=(model.predict(p.x)-p.y)**2
   else total+=Number(Number(model.predict(p.x,p.y)>=.5)===p.c)
  }
  return isRegression?Math.sqrt(total/rows.length):100*total/rows.length
 }
 function compare(){
  const rows=points.train,reg=lab==='regression'
  const partitions=split(rows,(current.seed^0x51a7e)>>>0,reg)
  const avg=a=>a.reduce((sum,n)=>sum+n,0)/a.length
  const result=Object.entries(ML.labs[lab].methods).map(([id,meta])=>{
   const active=id===current.method,settings=active?current.params:{}
   const scores=partitions.map(({fit,hold})=>measure(ML.fit(lab,id,fit,settings),hold,reg))
   const mean=avg(scores),sd=Math.sqrt(avg(scores.map(n=>(n-mean)**2)))
   const params=meta.controls.map(c=>c.label+' '+(settings[c.key]??c.value)).join(' · ')
   return {id,name:meta.name,active,params,mean,sd,scores}
  })
  const fmt=n=>reg?(n>=1000?n.toExponential(1):n.toFixed(3)):n.toFixed(1)
  const score=n=>fmt(n)+(reg?'':'%')
  const spread=n=>fmt(n)+(reg?'':' pp')
  const metric=reg?'RMSE':'accuracy',dataset=ML.labs[lab].shapes[current.shape]
  const preserve=!!host.querySelector('details[open]')
  const focused=host.querySelector('summary')===document.activeElement
  const line=result.map(r=>`<tr${r.active?' aria-current="true"':''}>
   <th scope="row"><strong>${r.name}</strong>
   <small><span${r.active?' class="cv-active"':''}>${r.active?'Current':'Default'}</span>${r.params?' · '+r.params:''}</small></th>
   <td>${score(r.mean)}</td><td>${spread(r.sd)}</td></tr>`).join('')
  const breakdown=result.map(r=>`<div class="cv-row"><b>${r.name}</b>
   <ol aria-label="${r.name} validation ${metric}">${r.scores.map((x,k)=>`<li><small>Fold ${k+1}</small>${score(x)}</li>`).join('')}</ol></div>`).join('')
  host.innerHTML=`<p>${dataset} · ${rows.length} training points · Noise ${current.noise} · Seed ${current.seed}</p>
   <p>Each method trains on four groups and predicts the fifth. Each point gets a turn in the held-out group. ${reg?'We shuffle the points before splitting.':'We shuffle within each class to keep class proportions similar.'} All methods use the same five splits. The test set stays separate.</p>
   <div class="cv-box"><table><caption>Validation ${metric} · ${reg?'Lower error':'Higher accuracy'} is better</caption>
   <thead><tr><th scope="col">Method</th><th scope="col">Mean</th><th scope="col">Spread</th></tr></thead>
   <tbody>${line}</tbody></table></div>
   <p>The mean gives each fold equal weight. Spread is the standard deviation of the five scores${reg?'':' in percentage points (pp)'}. A large spread means the result depends more on which points you held out.</p>
   <details${preserve?' open':''}><summary>Inspect individual folds</summary>${breakdown}</details>
   <p>Change the selected method’s controls to compare it with the other methods at their defaults. Small differences can reverse on a new split. After choosing settings, check once on fresh data.</p>`
  if(focused)host.querySelector('summary').focus({preventScroll:true})
 }
 let timer
 function refreshFolds(){
  clearTimeout(timer)
  if(!panel.open||!points?.train?.length)return
  // Avoid re-fitting large ensembles for every intermediate thumb position.
  if(document.activeElement?.type==='range'){
   timer=setTimeout(()=>{if(panel.open)compare()},100)
  }else compare()
 }
 panel.addEventListener('toggle',refreshFolds)
 window.refreshFolds=refreshFolds
})()
