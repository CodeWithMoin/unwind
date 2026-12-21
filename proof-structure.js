// Distance, density, projections and sensitivity to unobserved labels.

 const groupMethods=/*GROUP_METHODS*/null
 function linkageProof(distances,stage){
  const mean=xs=>total(xs)/xs.length,three=distances.map(row=>row[0])
  const right=mean(three),wrong=mean([mean(three.slice(0,2)),three[2]])
  const source=[
   'NCI60 · Each gap uses all 6,830 standardized measurements. The horizontal scale starts at 90. Distances shown rounded.',
   'Counting example · Rows are the opposite group, columns are samples 1–3. The extra rows illustrate possible groups, independent of the actual merge order.',
   'NCI60 · Both versions keep the first two merges. Only the third merge changes here. A cut at or above a join includes it.'
  ][stage]
  function draw(v){
   if(!stage){
    const x=d=>114+(d-90)*8.2
    return figureSvg(142,three.map((d,i)=>{
     const c=i<v?colors[0]:'#c6c3b8',y=23+i*39
     return labelAt(4,y+5,(i+1)+' to 4','start')+trace([[114,y],[x(d),y]],c)+spot(x(d),y,c,5)+labelAt(352,y+5,number(d,2),'end')
    }).join('')+trace([[x(mean(three.slice(0,v))),7],[x(mean(three.slice(0,v))),117]],colors[1],true)+
     labelAt(114,139,90)+labelAt(196,139,100)+labelAt(278,139,110))
   }
   if(stage===1)return `<table class="proofLedger"><thead><tr><th>Sample</th><th>1</th><th>2</th><th>3</th></tr></thead><tbody>${Array.from({length:5},(_,j)=>
    `<tr><th>${j+4}</th>${distances.map((row,i)=>`<td class="${i<2&&j<v?'emphasis':''}">${j<v?number(row[j],1):'—'}</td>`).join('')}</tr>`).join('')}</tbody></table>`
   const y=t=>141-20*(t-99)
   return figureSvg(203,[right,wrong].map((join,i)=>{
    const x=i?272:89,c=v>=join?colors[0]:'var(--fg)'
    return labelAt(x,17,i?'Half each':'By size')+trace([[x-54,141],[x-54,y(join)],[x+54,y(join)],[x+54,141]],c)+
     trace([[x,y(join)],[x,34]],c)+labelAt(x-54,163,'1, 2, 3')+labelAt(x+54,163,4)+labelAt(x,192,v>=join?'Joined':'Apart')
   }).join('')+trace([[14,y(v)],[346,y(v)]],colors[1],true))
  }
  function render(v){
   if(!stage){
    const ds=three.slice(0,v)
    return {display:v,values:[['Sum',number(total(ds),2)],['Pairs',v],['Average',number(mean(ds),2)]],
     hint:`The dashed line marks the average. ${v===3?'Sample 3 is closer to 4. Its distance of 95.80 pulls the average down.':'Include sample 3 and compare with the first two.'}`}
   }
   if(stage===1){
    const a=distances.slice(0,2).flatMap(row=>row.slice(0,v)),b=distances[2].slice(0,v)
    return {display:v,values:[['Blue pairs',a.length],['Other pairs',b.length],['Average',number(mean(a.concat(b)),2)]],
     hint:`The blue branch supplies ${2*v} of ${3*v} pairs. Its weight is always ⅔.\n⅔ × ${number(mean(a),3)} + ⅓ × ${number(mean(b),3)} ≈ ${number(mean(a.concat(b)),2)}.`}
   }
   return {display:number(v,2),values:[['By size',number(right,3)],['Half each',number(wrong,3)]],
    hint:(v<wrong?'Both keep sample 4 separate.':v>=right?'Both now include sample 4.':'Only the equal-branch rule has joined sample 4.')+' Equal branch weights give sample 3 half the influence instead of a third.'}
  }
  return {source,draw,render,duration:stage===2?null:2600}
 }

 function borderProof(points,stage){
  const source=[
   'First eight NCI60 samples · Distances on the 2D map. Red dashes mark your radius. Four other samples are beyond 20.',
   'Eight samples · Only the path from 7 to 5 is drawn. Counts use all eight, including each point itself. A dashed link means expansion stops.',
   'All 64 projected samples · Radius 12, minimum 4. Circles show sample IDs. Lines show distances. Visit IDs in ascending or descending order.'
  ][stage]
  const distance=(i,j)=>Math.hypot(...points[i-1].map((v,k)=>v-points[j-1][k]))
  const small=groupMethods({points:points.slice(0,8)})
  function solve(v){
   if(stage<2)return small.density(stage?18:v,stage?v:3)
   const result=groupMethods({points:v?[...points].reverse():points}).density(12,4)
   if(v)for(const key of ['nearby','labels','types'])result[key].reverse()
   return result
  }
  const side=(labels,id)=>labels[id-1]===labels[55]?0:1
  function draw(v){
   const {nearby,labels,types}=solve(v)
   if(!stage){
    const x=t=>112+25*(t-12)
    return figureSvg(154,[5,7,3].map((id,i)=>{
     const d=distance(4,id),yes=d<=v,y=27+i*41
     return labelAt(2,y+5,'4 to '+id,'start')+labelAt(81,y+5,yes?'In':'Out')+
      trace([[x(12),y],[x(20),y]],'#d5d1c7')+spot(x(d),y,yes?colors[0]:'#949183',6)+
      labelAt(x(d),y-11,number(d,3))+trace([[x(v),y-7],[x(v),y+12]],colors[1],true)
    }).join('')+labelAt(x(12),149,'12')+labelAt(x(16),149,'16')+labelAt(x(20),149,'20'))
   }
   const ids=stage===1?[7,4,5]:[56,61,64],x=i=>51+i*129
   return figureSvg(166,ids.map((id,i)=>{
    const ix=id-1,role=types[ix],color=role==='Noise'?'#656358':colors[stage===2?side(labels,id):0]
    const valid=stage===2||role==='Core'
    const edge=i===2?'':trace([[x(i)+21,63],[x(i+1)-21,63]],valid?'var(--fg)':'#aca799',!valid)+
     labelAt(x(i)+64,52,stage===2?number(distance(id,ids[i+1]),2):valid?'pass →':'stop')
    return edge+labelAt(x(i),18,role)+spot(x(i),63,color,21)+
     `<text x="${x(i)}" y="69" fill="white" text-anchor="middle">${id}</text>`+
     labelAt(x(i),110,nearby[ix].length+' in reach')+labelAt(x(i),143,stage===2?'Group '+(side(labels,id)?'B':'A'):(role==='Noise'?'Out':'In'))
   }).join(''))
  }
  function render(v){
   const {nearby,labels,types}=solve(v)
   if(!stage)return {display:number(v,2),values:[['In reach',nearby[3].length],['Sample 4',types[3]],['Sample 5',types[4]]],
    hint:`Sample 4 counts ${nearby[3].map(i=>i+1).join(', ')}. ${nearby[3].length<3?'It needs three. Increase the radius.':'It can now bring sample 5 into the group.'}`}
   if(stage===1)return {display:v,values:[['Sample 7',types[6]],['Sample 4',types[3]],['Sample 5',types[4]]],
    hint:types[6]!=='Core'?'Even 7 falls short. No point in this map has eight neighbors.':types[3]==='Core'?'Sample 4 can pass the connection to 5. Raise the minimum to four.':'Sample 4 can join through 7. Its count of three falls short, so it cannot bring 5 along.'}
   const chosen=side(labels,61),size=id=>labels.filter(k=>k===labels[id-1]).length
   return {display:v?'Descending':'Ascending',values:[['Size of A',size(56)],['Sample 61',chosen?'B':'A'],['Size of B',size(64)]],
    hint:`Sample ${chosen?64:56} reaches 61 first. With only three in reach, 61 cannot connect A to B. Both orders give four groups across all 64 samples.`}
  }
  return {source,draw,render,choices:stage===2?['1 → 64','64 → 1']:null,duration:stage===2?2600:null}
 }

 function boundProof(x,stage){
  const density=(z,m,s)=>Math.exp(-.5*((z-m)/s)**2)/(Math.sqrt(2*Math.PI)*s)
  const start=x.map(z=>[.5*density(z,20,8),.5*density(z,40,8)])
  const credits=start.map(([a,b])=>a/(a+b)),count=total(credits)
  const muA=total(x.map((z,i)=>z*credits[i]))/count,muB=total(x.map((z,i)=>z*(1-credits[i])))/(8-count)
  const share=v=>v===40.7?credits[6]:v/100
  const term=(a,q)=>q?q*Math.log(a/q):0
  const bound=([a,b],q)=>term(a,q)+term(b,1-q)
  function scores(v){
   if(!stage)return [Math.log(total(start[6])),bound(start[6],share(v))]
   if(stage===1){
    const mix=(a,b)=>a+(b-a)*v/100
    const p=mix(.5,count/8),a=mix(20,muA),b=mix(40,muB)
    const rows=x.map(z=>[p*density(z,a,8),(1-p)*density(z,b,8)])
    return [total(rows.map(row=>Math.log(total(row)))),total(rows.map((row,i)=>bound(row,credits[i])))]
   }
   const log=x.map(z=>Math.log(.5*density(z,x[6],8*10**(-v))+.5*density(z,30,15)))
   return [total(log),log[6]]
  }
  const source=[
   'NCI60 · Sample 7 alone at 31.20. Centers 20 and 40, equal weights, spread 8. Higher means better. The 40.7% tick uses the exact share.',
   'All eight samples · Gray marks the starting score. Less negative is better. Spread stays 8. Drag to inspect the path to the first full EM step.',
   'Stress test · Equal weights. The other bell stays at 30 with spread 15. This is a constructed failure case, separate from the fixed-spread fit.'
  ][stage]
  const axis=stage===2?6:100
  const left=stage===0?-4.8:stage===1?-31.5:-35,right=stage===0?-3.7:stage===1?-30.25:-21
  const X=v=>68+260*v/axis,Y=y=>123-102*(y-left)/(right-left)
  const series=Array.from({length:201},(_,j)=>scores(j*axis/200))
  function draw(v){
   const s=scores(v)
   const title=stage===2?'Sum of log densities':'Log likelihood'
   return `<div class="proofKey"><span>${title}</span>${stage===2?'':'<span>Lower bound</span>'}</div>`+
    figureSvg(160,labelAt(58,26,right,'end')+labelAt(58,128,left,'end')+labelAt(68,149,0)+
     trace([[68,21],[68,123],[328,123]],'#c9c5b8')+
     (stage===1?trace([[X(0),Y(series[0][0])],[X(100),Y(series[0][0])]],'#827c6e',true):'')+
     (stage===2?[0]:[0,1]).map(i=>trace(series.map((pair,j)=>[X(axis*j/200),Y(pair[i])]),colors[i],i===1)+
      spot(X(v),Y(s[i]),colors[i],i?4:6)).join('')+labelAt(198,149,['Credit to A','Progress','Tenfold reductions'][stage])+labelAt(325,149,stage===2?6:'100%'))
  }
  function render(v){
   const [l,b]=scores(v)
   if(stage===2)return {display:v+(v===1?' step':' steps'),values:[['Start',number(scores(0)[0],2)],['Sample 7',number(b,2)],['All eight',number(l,2)]],
    hint:`Spread = ${number(8*10**(-v),v)}. ${v<2?'At first, the other points lose more than sample 7 gains. Keep shrinking.':'A narrower bell gives sample 7 a taller peak. The broad bell keeps the other scores finite. Set a minimum spread to stop this trick.'}`}
   return {display:v===40.7?'≈ '+percent(credits[6],2):v+'%',values:[['Actual',number(l,4)],['Bound',number(b,4)],['Gap',l-b<1e-12?'0':l-b<.0001?'<0.0001':number(l-b,4)]],
    hint:!stage?(v===40.7?'No gap. Dividing A’s height by both heights together gives this share. This is the E step.':`The model gives A ${percent(credits[6],2)}. ${share(v)<credits[6]?'Increase':'Decrease'} A’s credit to tighten the bound.`):
     `Start ≤ bound ≤ actual\n${number(series[0][0],3)} ≤ ${number(b,3)} ≤ ${number(l,3)}. The gap is actual minus bound. ${v===100?'The next E step closes the new gap.':''}`}
  }
  return {source,draw,render,duration:stage===2?3600:null}
 }

 function axisProof(states,stage){
  const ca=states.findIndex(([s])=>s==='California')
  const r=total(states.map(([,a,b])=>a*b))/49
  const project=v=>{
   const angle=stage===2?[45,225,135,315][v]:v
   const rad=angle*Math.PI/180,u=Math.cos(rad),w=Math.sin(rad)
   const scores=states.map(([,a,b])=>a*u+b*w),ss=total(scores.map(z=>z*z))
   const a=u+r*w,b=r*u+w,turn=b*u-a*w
   return {scores,ss,varS:ss/49,u,w,a,b,turn,score:scores[ca]}
  }
  const source=[
   'USArrests · 1973, two standardized rates. Each dot is a projected state. California is red. The rows keep nearby dots visible and have no numerical meaning.',
   'S is the covariance matrix. Each column has variance 1. Their correlation is about 0.802. A zero sideways component means the directions line up.',
   'Each standardized column contributes 50 − 1 = 49 squared units. Total = 98. Divide the squared singular value by 49 for variance, or by 98 for the share kept.'
  ][stage]
  const fmt=t=>number(Math.abs(t)<1e-9?0:t,3)
  function draw(v){
   const {u,w,a,b,scores,score,ss}=project(v)
   if(!stage){
    const x=s=>180+51*s
    const ends=[]
    const dots=scores.map((s,i)=>[s,i]).sort(([a],[b])=>a-b).map(([z,i])=>{
     let row=ends.findIndex(t=>x(z)-t>9)
     if(row===-1)row=ends.length
     ends[row]=x(z)
     return spot(x(z),141-row*10,i===ca?colors[1]:colors[0],4.8)
    })
    return figureSvg(183,trace([[27,153],[333,153]],'#8a877a')+
     trace([[180,7],[180,153]],'#918f86',true)+dots.join('')+
     [-3,-2,-1,0,1,2,3].map(k=>labelAt(x(k),176,k)).join(''))
   }
   if(stage===1){
    const point=(x,y)=>[180+66*x,100-66*y],origin=point(0,0)
    return `<div class="proofKey"><span>Direction v</span><span>Result Sv</span></div>`+
     figureSvg(200,trace([[35,100],[325,100]],'#cdc9bd')+trace([[180,6],[180,194]],'#cdc9bd')+
      trace([point(-1.45*u,-1.45*w),point(1.45*u,1.45*w)],'#a7a392',true)+
      trace([origin,point(u,w)],colors[0])+trace([origin,point(a,b)],colors[1],true)+
      spot(...point(u,w),colors[0],6)+spot(...point(a,b),colors[1],6)+
      labelAt(330,106,'x')+labelAt(162,17,'y'))
   }
   const point=(x,y)=>[180+54*x,85-54*y]
   const caPoint=point(...states[ca].slice(1)),recovered=point(u*score,w*score)
   return figureSvg(173,trace([point(-1.8*u,-1.8*w),point(1.8*u,1.8*w)],'#aba897')+
    trace([point(0,0),point(1.8*u,1.8*w)],colors[0])+
    trace([caPoint,recovered],'#898578',true)+spot(...caPoint,colors[1],6)+
    spot(...point(0,0),'var(--fg)')+spot(...recovered,colors[0],6)+
    labelAt(12,24,'California','start')+labelAt(...point(2.05*u,2.05*w),'+'))
  }
  function render(v){
   const {ss,varS,u,w,turn,score}=project(v)
   if(!stage)return {display:v+'°',values:[['California',fmt(score)],['Variance',fmt(varS)],['Kept',percent(varS/2)]],
    hint:`Add the 50 squared scores and divide by 49. ${number(ss,2)} ÷ 49 ≈ ${fmt(varS)}. ${v===45?'The scores spread out most here. Try 135°.':v===135?'Least spread here. The two rates usually move together.':'Try 45° to spread the scores farther apart.'}`}
   if(stage===1)return {display:v+'°',values:[['Along v',fmt(varS)],['Sideways',fmt(turn)],['Kept',percent(varS/2)]],
    hint:Math.abs(turn)<1e-9?(v===45?'Equal variances and positive correlation make the sum direction win. At 45°, red stretches blue by 1.802. Try 135°.':'Same line again. This time the result shrinks to 0.198 of the original length. This is the minimum.'):'Red has a sideways component. Try 45° to see the largest stretch.'}
   const choices=['PC1 +','PC1 −','PC2 +','PC2 −']
   return {display:choices[v],values:[['CA score',fmt(score)],['Singular value',fmt(Math.sqrt(ss))],['Kept',percent(ss/98)]],
    hint:`California (red) rebuilds at (${fmt(u*score)}, ${fmt(w*score)}) in blue. Reversing the + end flips both factors in score × direction. Their product stays put.`}
  }
  return {source,draw,render,choices:stage===2?['PC1 +','PC1 −','PC2 +','PC2 −']:null,duration:stage===2?2200:null}
 }

 function auditProof({intervals,probability},stage){
  const recall=m=>12/(12+m)
  const meanRecall=total(probability.map((p,i)=>p*recall(10*i)))
  const source=[
   'Default · Draw without replacement. Each square represents 1% of the unreviewed pool by area. Blue shows the fraction inspected. Six finds are hypothetical.',
   'Exact 95% confidence interval for the missed count under uniform sampling without replacement. The dot is the estimate. The whiskers show the interval.',
   'All 1,980 remaining labels known · Exact audit probabilities. Counts above 20 are possible but very rare. Recall describes the original top 20.'
  ][stage]
  function draw(v){
   if(!stage)return figureSvg(117,Array.from({length:100},(_,j)=>
    `<rect x="${13+(j%20)*17}" y="${6+Math.floor(j/20)*17}" width="14" height="14" rx="2" fill="${j<100*v/1980?colors[0]:'#dbd8cc'}"/>`).join('')+
    labelAt(179,111,number(v)+' checked · '+number(1980-v)+' left'))
   if(stage===1){
    const x=n=>24+n,lo=intervals[v][0],hi=intervals[v][1]
    return figureSvg(113,labelAt(180,15,'Plausible misses out of 1,980')+trace([[24,76],[324,76]],'#a7a294')+
     trace([[x(lo),54],[x(hi),54]],colors[0])+spot(x(10*v),54,colors[1],6)+
     [lo,hi].map(t=>trace([[x(t),44],[x(t),64]],colors[0])).join('')+
     [0,100,200,300].map(t=>labelAt(x(t),102,t)).join(''))
   }
   return figureSvg(145,labelAt(2,16,'Chance of exactly '+v,'start')+labelAt(352,16,percent(probability[v],v>16?5:3),'end')+
    probability.slice(0,21).map((p,i)=>`<rect x="${11+i*16}" y="${112-486*p}" width="13" height="${486*p}" fill="${i===v?colors[1]:'#a6bdd9'}"/>`).join('')+
    trace([[17+v*16,115],[17+v*16,123]],colors[1])+
    [0,5,10,15,20].map(i=>labelAt(17+i*16,141,i)).join(''))
  }
  function render(v){
   if(!stage){
    const scale=1980/v
    return {display:number(v),values:[['Chance',percent(1/scale,0)],['Weight',number(scale,2)],['Est. misses',number(6*scale,1)]],
     hint:`Each card has a ${percent(1/scale,0)} chance of selection. Multiply six by 1,980 ÷ ${v}. This estimate includes the six you found.`}
   }
   if(stage===1){
    const [lo,hi]=intervals[v]
    return {display:v+' of 198',values:[['Lower',lo],['Estimate',10*v],['Upper',hi]],
     hint:`${v===0?'Zero in the audit can still leave up to 34 misses in this interval.':`${v} × 10 = ${10*v} estimated misses. The full range runs from ${lo} to ${hi}.`} Estimated recall = 12 ÷ (12 + ${10*v}) ≈ ${percent(recall(10*v))}.`}
   }
   return {display:v+' of 198',values:[['One audit',percent(recall(10*v))],['All labels',percent(recall(67))],['Audit mean',percent(meanRecall)]],
    hint:`Chance of ${v} finds ≈ ${percent(probability[v],v>16?5:3)}. Estimated recall = 12 ÷ (12 + ${10*v}). True recall = 12 ÷ 79. Across repeated audits we estimate 67 misses on average, yet estimated recall averages ${percent(meanRecall)}.`}
  }
  return {source,draw,render}
 }
 const structureFigures={'anomaly-detection':auditProof,'pca-svd':axisProof,'gaussian-mixtures':boundProof,'dbscan':borderProof,'hierarchical-clustering':linkageProof,}
