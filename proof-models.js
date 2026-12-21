// Numerical scenes for the theory boards. Inlined by course.cjs in proof-figures.js.
 const colors=['var(--ice)','var(--heat)']
 function figureSvg(h,content){
  return `<svg viewBox="0 0 360 ${h}" class="scenePlot" aria-hidden="true" focusable="false">${content}</svg>`
 }
 const labelAt=(x,y,label,side='middle')=>`<text x="${x}" y="${y}" text-anchor="${side}" fill="currentColor">${label}</text>`
 const trace=(points,ink,dashed=false)=>`<polyline points="${points.map(p=>p.join(',')).join(' ')}" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linejoin="round" ${dashed?'stroke-dasharray="5 4"':''}/>`
 const spot=(x,y,color,r=4.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="var(--surface)" stroke-width="1.2"/>`
 function gradientProof([n,xx,xy,yy],stage){
  const optimum=1000*xy/xx,best=(yy-xy*xy/xx)/n,initial=yy/n
  const gain=initial-best,loss=s=>best+gain*(1-s/optimum)**2
  const source=['Advertising · 200 markets. Mean squared error against slope in units sold per $1,000 of TV spending.',
   'Every row starts at loss 27.09. The dashed line marks the minimum, 10.51. Rate 0.50 reaches it in one step. Any rate strictly between 0 and 1 converges here.',
   'Illustrative quadratic · Both weights start one unit above their targets. The dashed center line means zero error.'][stage]
  const steps=[0,1,2,3,4,5,6],rates=[.25,.5,.75,1,1.05]
  function bowl(v){
   const x=s=>25+300*s/(2.2*optimum),y=l=>121-(l-best)*98/(gain*1.44)
   const s=2*v*optimum,u=x(s),z=y(loss(s))
   const curve=Array.from({length:111},(_,i)=>[x(i*optimum/50),y(loss(i*optimum/50))])
   return `<div class="proofKey"><span>Loss</span><span>Starting loss</span></div>`+
    figureSvg(154,trace([[17,y(initial)],[342,y(initial)]],colors[1],true)+trace(curve,colors[0])+
     trace([[u,z],[u,125]],'#8d8b80',true)+spot(x(0),y(initial),'var(--fg)')+spot(u,z,colors[0],6)+
     labelAt(x(0),144,'0')+labelAt(x(optimum),144,'47.54')+labelAt(x(2*optimum),144,'95.07'))
  }
  function losses(v){
   const series=r=>steps.map(i=>best+gain*(1-2*r)**(2*i))
   const largest=Math.max(initial,...series(v),...series(1.05))
   const rows=[...rates,v]
   return figureSvg(202,labelAt(0,13,'Rate','start')+labelAt(168,13,'Loss over 6 steps')+labelAt(351,13,'End','end')+
    rows.map((r,k)=>{
     const baseline=42+k*30
     const vals=series(r)
     const points=vals.map((loss,i)=>[63+35*i,baseline-(loss-best)*24/(largest-best)])
     return `<g class="lossTrace" data-rate="${r}">${k===5?'<rect x="0" y="165" width="360" height="35" rx="3" fill="#e3edf9"/>':''}${labelAt(5,baseline-4,number(r,2),'start')}
     <path d="M60 ${baseline}H277" stroke="#928e7d" stroke-dasharray="3 3" fill="none"/>
     ${trace(points,colors[Number(r>1)])}
     ${points.map(([x,y])=>spot(x,y,colors[Number(r>1)],2.7)).join('')}
     ${labelAt(351,baseline-4,number(vals[6],2),'end')}</g>`
    }).join(''))
  }
  function axes(v){
   const x=i=>18+54*i,y=e=>72-20*e
   const tracks=[.5,4].map(a=>steps.map(i=>[x(i),y((1-v*a)**i)]))
   return `<div class="proofKey"><span>Flat · 0.5</span><span>Steep · 4</span></div>`+
    figureSvg(154,`<path d="M14 72H349" stroke="#888577" stroke-dasharray="4 3"/>`+
     tracks.map((points,k)=>trace(points,colors[k],k)+points.map(([x,y])=>spot(x,y,colors[k],k?3.3:4.8)).join('')).join('')+
     steps.map(i=>labelAt(x(i),151,i)).join(''))
  }
  function render(v){
   const display=number(v,2),s=2*v*optimum
   if(stage===0)return {display,values:[['New slope',number(s,2)],['Start loss',number(initial,2)],['New loss',number(loss(s),2)]],
    hint:v===0?'No update. Try a small positive rate.':v===.5?'One step lands on the minimum because TV spending is standardized.':
     v<.5?'The slope moves toward 47.54. A rate of 0.50 covers the whole gap.':v<1?'We cross the minimum but finish closer. The loss falls.':
      v===1?'Same distance on the other side. The loss is unchanged.':'The step took us farther from the best slope. We made the loss worse.'}
   const m=1-2*v
   if(stage===1)return {display,values:[['Slope gap ×',number(m,2)],['Loss at step 6',number(best+gain*m**12,2)]],
    hint:`Shaded row · your rate. ${v===0?'No change. The slope stays at zero.':v===.5?'One update is enough.':v===1?'The slope jumps between 0 and 95.07. Its distance from 47.54 stays constant, so the loss stays at 27.09.':v>1?'The gap grows with every step.':v>.5?'The slope flips sides. The gap shrinks. Rates 0.25 and 0.75 trace the same losses.':'Loss falls without crossing the best slope.'}`}
   return {display,values:[['Flat gap ×',number(1-v*.5,3)],['Steep gap ×',number(1-v*4,3)]],
    hint:v===0?'The errors stay at one. Increase the learning rate.':v===.5?'The steep error flips between +1 and −1. The flat error still shrinks by a quarter each step.':
     v>.5?'The steep error grows. One unstable direction can ruin the fit.':'Both multipliers have magnitude below one. A negative multiplier means crossing the target each step.'}
  }
  return {source,render,draw:[bowl,losses,axes][stage]}
 }
 function neighborProof(dots,stage){
  const source=['ISL exercise 9.3 · Cross at y = 2.6. Filled dots vote. Smaller IDs win distance ties.',
   'Illustrative independent votes. R is red, B is blue. The top row contains every majority-red pattern.',
   'Illustrative model · Every trial uses three votes. Bars split the chance of a correct red call by trial type.'][stage]
  const patterns=['RRR','RRB','RBR','BRR','BBB','BBR','BRB','RBB']
  function nearest(x){
   return dots.map(([a,b,label],i)=>({a,b,i:i+1,label,d:Math.hypot(a-x,b-2.6)}))
    .sort((p,q)=>Math.abs(p.d-q.d)<1e-10?p.i-q.i:p.d-q.d)
  }
  const point=({a,b})=>[25+40*(a-1),30+40*(4-b)]
  const query=x=>point({a:x,b:2.6})
  function panel(k,x){
   const rows=nearest(x),selected=rows.slice(0,k)
   const [u,v]=query(x),offset=k===1?0:185
   return `<g transform="translate(${offset},0)">
    ${labelAt(85,12,'K = '+k)}
    ${selected.map(p=>trace([[u,v],point(p)],'var(--fg)')).join('')}
    ${rows.map((p,i)=>{
     const [a,b]=point(p)
     return `<g class="voteDot" data-id="${p.i}" data-votes="${i<k?1:0}">
      <circle cx="${a}" cy="${b}" r="11" fill="${i<k?colors[Number(p.label===1)]:'var(--surface)'}" stroke="${colors[Number(p.label===1)]}" stroke-width="1.6"/>
      <text x="${a}" y="${b+5}" fill="${i<k?'white':colors[Number(p.label===1)]}" text-anchor="middle">${p.i}</text></g>`
    }).join('')}
    <path d="M${u-6} ${v-6}l12 12m0 -12l-12 12" stroke="var(--fg)" stroke-width="3"/></g>`
  }
  function draw(v){
   if(!stage)return figureSvg(166,panel(1,v)+panel(3,v))
   if(stage===1){
    const p=v/100
    return `<div class="votePatterns">${patterns.map((s,i)=>{
     const chance=[...s].reduce((a,c)=>a*(c==='R'?p:1-p),1)
     return `<div><div>${[...s].map(c=>`<b class="ballot${c}">${c}</b>`).join('')}</div><span>${percent(chance)}</span></div>`
    }).join('')}</div>`
   }
   const independent=.896*(1-v/100),copied=.8*v/100
   return `<table class="proofLedger"><thead><tr><th scope="col">Trials</th><th scope="col">Share</th><th scope="col">Right within group</th></tr></thead>
    <tbody><tr><th scope="row">Fresh</th><td>${100-v}%</td><td>89.6%</td></tr>
    <tr><th scope="row">Copied</th><td>${v}%</td><td>80.0%</td></tr></tbody></table>
    <div class="penaltyBar" aria-hidden="true"><i style="width:${100*independent}%"></i><i style="width:${100*copied}%"></i></div>
    <div class="proofKey"><span>Fresh ${percent(independent)}</span><span>Copied ${percent(copied)}</span></div>`
  }
  function render(v){
   if(!stage){
    const three=nearest(v).slice(0,3),red=three.filter(p=>p.label===1).length
    const first=three[0].label===1?'Red':'Blue',winner=red>=2?'Red':'Blue'
    return {display:number(v,1),values:[['One vote',first],['Three votes',winner]],
     hint:`Closest first · ${three.map(p=>p.i+(p.label===1?' red':' blue')).join(', ')}. ${first===winner?'Both rules agree here.':'Two later votes reverse the call.'} We don’t know the true color of ×.`}
   }
   const p=stage===1?v/100:.8,all=p*p*p,two=3*p*p*(1-p),three=two+all
   if(stage===1)return {display:v+'%',values:[['One vote right',percent(p)],['Majority right',percent(three)]],
    hint:`Three red ${percent(all)} + exactly two red ${percent(two)} ≈ ${percent(three)}. ${v===50?'All eight patterns have the same chance.':v===0||v===100?'Every vote agrees.':v<50?'The majority amplifies the wrong tendency.':'The majority helps when each vote leans red.'}`}
   const mix=three*(1-v/100)+p*v/100
   return {display:v+'%',values:[['Majority right',percent(mix)],['Gain over one',number(100*(mix-p),1)+' pts']],
    hint:v===100?'Three copies always agree. They have exactly the same chance of being right as one observation.':
     `(${100-v}% × 89.6%) + (${v}% × 80%) ≈ ${percent(mix)}. Only fresh draws improve on one vote in this example.`}
  }
  return {source,draw,render}
 }
 function centroidProof([points,a,b],stage){
  const squared=([x,y],[u,v])=>(x-u)**2+(y-v)**2
  const cost=(centers,groups)=>total(points.map((p,i)=>squared(p,centers[groups[i]])))
  function frame(run,step){
   const clamped=Math.min(step,run.length*2)
   const row=run[Math.floor((clamped-1)/2)],move=clamped%2===0
   return {centers:move?row.next:row.centers,groups:row.groups,
    cost:move?row.after:row.before,label:move?(row.stable?'Stopped':'Move'):'Assign'}
  }
  const origin=a[0].centers[1],mean=a[0].next[1]
  const fixed=a[0].groups,minimum=a[0].after
  const source=['ISL NCI60 · Eight samples projected onto two axes. Rings mark centers. Cost adds the squared lengths of the links.',
   'The outlined dot was checked last. The two distances below are squared. Each switch reduces the total by their difference.',
   'Same eight projected points and same scale. Rings mark centers. One round assigns the dots, then moves the centers. Compare total cost after each step.'][stage]
  function map(centers,groups,small=false,active=-1){
   const scale=small?4.1:8.8,r=small?5:10
   const layout=([x,y])=>[(x-19.68)*scale+(small?15:23),(10.31-y)*scale+(small?16:20)]
   const at=centers.map(layout)
   return points.map((p,i)=>trace([layout(p),at[groups[i]]],colors[groups[i]])).join('')+
    points.map((p,i)=>{
     const [x,y]=layout(p)
     return `<g class="clusterPoint" data-group="${groups[i]}">${spot(x,y,colors[groups[i]],r)}
      ${small?'':`<text x="${x}" y="${y+4.5}" fill="white" font-size="13" text-anchor="middle">${i+1}</text>`}
      ${active===i?`<circle cx="${x}" cy="${y}" r="17" fill="none" stroke="currentColor" stroke-width="2"/>`:''}</g>`
    }).join('')+at.map(([x,y],i)=>`<circle class="clusterRing" cx="${x}" cy="${y}" r="${r+3}" fill="none" stroke="${colors[i]}" stroke-width="3"/>`).join('')
  }
  function state(v){
   const centers=stage?a[1].centers:[points[0],origin.map((n,i)=>n+(mean[i]-n)*v/100)]
   const groups=stage?fixed.map((g,i)=>i<v?a[1].groups[i]:g):fixed
   return {centers,groups,value:cost(centers,groups)}
  }
  function draw(v){
   if(stage===2)return figureSvg(143,[a,b].map((run,i)=>{
    const row=frame(run,v)
    return `<g transform="translate(${182*i},0)">${map(row.centers,row.groups,true)}
     ${labelAt(88,128,row.label)}</g>`
   }).join(''))
   const {centers,groups}=state(v)
   return figureSvg(215,map(centers,groups,false,stage?v-1:-1))+
    '<div class="proofKey centerKey"><span>Center A</span><span>Center B</span></div>'
  }
  function render(v){
   if(stage===2)return {display:v+' / 8',values:[['Start 1 & 2',number(frame(a,v).cost,1)],['Start 1 & 8',number(frame(b,v).cost,1)]],
    hint:v===1?'Both runs have assigned the dots. Now move each ring to its group’s average.':v===8?'Both have stopped. Only the left run groups the two far-right dots together. Compare several starts at the same K.':
     'The right run stops after one round. No dot wants to switch, yet the left run can do better.'}
   const {centers,value}=state(v)
   if(stage===0)return {display:v+'%',values:[['Cost',number(value,1)],['Extra cost',number(value-minimum,1)]],
    hint:v===100?'The extra cost is zero. The remaining cost measures the spread of the seven dots.':`The extra cost is 7 × the squared distance from B to the mean. ${v>100?'We have passed the mean.':'Keep moving toward 100%.'}`}
   const pair=centers.map(c=>v?number(squared(points[v-1],c),1):'—')
   const changed=v&&fixed[v-1]!==a[1].groups[v-1]
   const saving=changed?squared(points[v-1],centers[1])-squared(points[v-1],centers[0]):0
   return {display:v+' / 8',values:[['To A',pair[0]],['To B',pair[1]],['Cost',number(value,1)]],
    hint:!v?'Begin with the assignments from the first step.':changed?`Dot ${v} switches to A, saving ${number(saving,1)}. ${v===8?'Together, dots 2 and 8 save '+number(minimum-value,1)+' this round.':'Its squared distance falls from '+pair[1]+' to '+pair[0]+'.'}`:`Dot ${v} stays with ${fixed[v-1]?'B':'A'}. Its current center is already nearer.`}
  }
  return {source,draw,render,duration:stage===2?4800:stage===1?4000:0}
 }
 function autoDegree({models,hp,mpg},stage){
  const predict=(d,h)=>models[d-1].beta.reduceRight((s,c)=>s*((h-100)/50)+c,0)
  const source=['ISL Auto · Split C. Root mean squared error in mpg. Lower is better. Every degree uses the same 196 training and 196 validation cars.',
   'Predictions in mpg. The shaded area begins beyond 220 hp. There are no training cars there.',
   'Share of total squared validation error. The fitted models stay fixed. Keep every valid row in the reported score.'][stage]
  const X=v=>stage===0?40+42*(v-1):40+9.8*(v-200)
  const Y=v=>stage===0?122-40*(v-4):122-1.4*v
  const series=stage===0?['train','validation'].map(key=>models.map((m,i)=>[X(i+1),Y(m[key])])):
   stage===1?[7,8].map(d=>Array.from({length:61},(_,i)=>[X(200+i/2),Y(predict(d,200+i/2))])):[]
  function error(d){
   const sse=models[d-1].validation**2*196,one=(predict(d,hp)-mpg)**2
   return {other:Math.sqrt((sse-one)/195),share:one/sse,one}
  }
  function draw(v){
   if(stage===2){
    return [7,8].map(d=>{
     const pct=error(d).share*100
     return `<div class="distanceLine"><strong>${d===v?'✓ ':''}Degree ${d}</strong><span>${number(pct,1)}% from 230 hp</span></div>
      <div class="penaltyBar" aria-hidden="true"><i style="width:${100-pct}%"></i><i style="width:${pct}%"></i></div>`
    }).join('')+'<div class="proofKey centerKey"><span>Other 195</span><span>230 hp</span></div>'
   }
   const labels=stage?['Degree 7','Degree 8']:['Training','Validation']
   const ticks=stage?[200,210,220,230]:[1,2,3,4,5,6,7,8]
   const grid=stage?[0,35,70]:[4,5,6]
   return `<div class="proofKey"><span>${labels[0]}</span><span>${labels[1]}</span></div>`+
    figureSvg(152,(stage?`<rect x="${X(220)}" y="12" width="98" height="110" fill="#f4e5d9"/>`:'')+
     grid.map(t=>`<path d="M32 ${Y(t)}H338" stroke="#d1ccbe"/>`+labelAt(25,Y(t)+5,t,'end')).join('')+
     ticks.map(t=>labelAt(X(t),145,t)).join('')+trace([[X(v),12],[X(v),122]],'#85816f',true)+
     series.map((s,i)=>trace(s,colors[i],i)).join('')+
     series.map((s,i)=>spot(...s[stage?(v-200)*2:v-1],colors[i],i?4:6)).join(''))
  }
  function render(v){
   if(stage===1){
    const y7=predict(7,v),y8=predict(8,v)
    return {display:v+' hp',values:[['Degree 7',number(y7,2)],['Degree 8',number(y8,2)]],
     hint:`The predictions differ by ${number(Math.abs(y7-y8),2)} mpg. ${v>220?'Past the training range, the curves can diverge quickly.':'Move right past the 220 hp limit.'}`}
   }
   const {train,validation}=models[v-1]
   if(!stage)return {display:String(v),values:[['Training',number(train,4)],['Validation',number(validation,4)]],
    hint:v===8?'Training error fell by 0.048 mpg. Validation error rose by 2.178 mpg. Inspect the right edge next.':
     v===7?'Degree 7 has the lowest validation error on this split. Try adding one more power.':
     'Training error can only improve or stay level. The validation curve can turn either way.'}
   const {other,one}=error(v)
   return {display:String(v),values:[['All 196 · RMSE',number(validation,3)+' mpg'],['Other 195 · RMSE',number(other,3)+' mpg']],
    hint:`(${number(predict(v,hp),2)} − 16)² ≈ ${number(one,1)}. ${v===8?'Even without this car, RMSE is worse than degree 7’s 4.339 mpg on those same 195 cars.':'The average error hardly changes here. Compare degree 8.'}`}
  }
  return {draw,render,source,choices:stage===2?['Degree 7','Degree 8']:null}
 }
 function shrinkProof([z,q,r,weights],stage){
  const objective=w=>(1+w*w-2*w*z)/2
  const ridge=l=>z/(1+l),lasso=l=>Math.max(z-l,0)
  const source=['ISL Hitters · 197 training players. Loss is half the mean squared error in standardized salary units.',
   'One input · All points use the same 197 players. A weight of zero leaves only the average salary.',
   'Hold the fitted hits weight fixed. The dot is the at-bats weight before its own penalty. The axis zooms to keep the dot and the interval in view.'][stage]
  const X=x=>34+292*(x+.1)/.9,Y=y=>121-100*(y-.4)/.15
  const xRate=l=>34+584*l,yWeight=w=>120-232*w
  const path=(f,x,y,lo,hi)=>Array.from({length:121},(_,i)=>{
   const t=lo+i*(hi-lo)/120
   return [x(t),y(f(t))]
  })
  function draw(v){
   if(stage===0)return figureSvg(154,trace(path(objective,X,Y,-.1,.8),colors[0])+
    trace([[X(z),17],[X(z),122]],'#928e7d',true)+spot(X(v),Y(objective(v)),colors[0],6)+
    [0,.4,.8].map(t=>labelAt(X(t),144,t)).join('')+labelAt(9,16,'Loss','start')+labelAt(332,16,'Weight →','end'))
   if(stage===1)return '<div class="proofKey"><span>Ridge</span><span>Lasso</span></div>'+
    figureSvg(151,trace([[34,120],[326,120]],'#c4bfaf')+
     trace(path(ridge,xRate,yWeight,0,.5),colors[0])+trace(path(lasso,xRate,yWeight,0,.5),colors[1],true)+
     trace([[xRate(v),12],[xRate(v),120]],'#928e7d',true)+spot(xRate(v),yWeight(ridge(v)),colors[0],6)+
     spot(xRate(v),yWeight(lasso(v)),colors[1])+[0,.25,.5].map(t=>labelAt(xRate(t),144,t)).join('')+
     labelAt(334,18,'Hits weight','end'))
   const [a]=weights[Math.round(v*100)],left=q-r*a
   const limit=Math.ceil(Math.max(v,Math.abs(left))*20-1e-10)/20||.05
   const coord=t=>180+t*145/limit
   return figureSvg(113,`<rect x="${coord(-v)}" y="33" width="${v*290/limit}" height="35" fill="#d6e3f5" stroke="var(--ice)"/>`+
    trace([[26,51],[334,51]],'#888577')+trace([[180,31],[180,72]],'var(--fg)',true)+
    spot(coord(left),51,colors[1],6)+labelAt(180,18,`Zero interval [${number(-v,2)}, ${number(v,2)}]`)+
    [-limit,0,limit].map(t=>labelAt(coord(t),94,t)).join(''))
  }
  function render(v){
   if(!stage)return {display:number(v,3),values:[['Loss',number(objective(v),5)],['Loss slope',number(v-z,5)]],
    hint:v===.402?'Very close. The slope of the loss vanishes at about 0.40176. The next step adds a penalty.':v<z?'Negative slope. Raise the weight to lower the loss.':'Positive slope. Lower the weight to lower the loss.'}
   const display=number(v,2)
   if(stage===1)return {display,values:[['Ridge',number(ridge(v),4)],['Lasso',number(lasso(v),4)]],
    hint:v===0?'With no penalty, the two weights coincide.':v<z?`${number(z,5)} − ${display} is still positive. Try the first tick above 0.40.`:'Lasso stops at zero. With this nonzero starting weight, ridge approaches zero but never reaches it at a finite penalty.'}
   const [a,b]=weights[Math.round(v*100)],left=q-r*a
   return {display,values:[['Hits',number(a,3)],['Before',number(left,3)],['At-bats',number(b,3)]],
    hint:`At-bats · ${number(left,3)} → ${number(b,3)}. ${Math.abs(left)<=v?(a===0?'Both weights are zero.':'Inside the interval. The penalty erases the remaining effect.'):'Outside the interval. Reduce the size by '+display+' and keep the sign.'}`}
  }
  return {source,draw,render}
 }
 function bellProof(groups,stage){
  const prior=groups[1][0]/groups[0][0]
  const pooled=total(groups.map(([n,,,s])=>n*s*s))/10000
  function density(x,m,s){return Math.exp(-.5*((x-m)/s)**2)/(Math.sqrt(2*Math.PI)*s)}
  const income=groups.map(([,,m,,s])=>density(30,m,s))
  const heights=(x,v=0)=>groups.map(([,m,,s])=>density(x,m,Math.sqrt((1-v)*s*s+v*pooled)))
  const odds=(x,v=0)=>{
   const [paid,failed]=heights(x,v)
   return prior*failed/paid*income[1]/income[0]
  }
  const prob=o=>o/(1+o)
  const source=['ISL Default · Balance in dollars. Heights are densities per $1,000. Prior odds compare 333 defaults to 9,667 repayments.',
   'Same fitted curves and $30,000 income. The second calculation mistakenly treats an exact copy as independent evidence.',
   'Illustrative variance change · Income stays at $30,000. Both balance variances move toward their sample-size weighted average.'][stage]
  const ratio=v=>{
   const [paid,failed]=heights(v/1000)
   return failed/paid
  }
  function draw(v){
   if(stage===1){
    const normal=odds(v/1000)
    return [normal,normal*ratio(v)].map((o,i)=>`<div class="distanceLine"><strong>${i?'Risk · twice':'Risk · once'}</strong><span>${percent(prob(o),2)}</span></div>
      <div class="penaltyBar" aria-hidden="true"><i style="width:${100*prob(o)}%;background:${colors[i]}"></i></div>`).join('')
   }
   const X=x=>36+284*x/2.5
   if(!stage){
    const Y=y=>117-y*86,values=heights(v/1000)
    return '<div class="proofKey"><span>Repaid</span><span>Default</span></div>'+figureSvg(153,
     trace([[36,117],[320,117]],'#aba999')+trace([[X(v/1000),7],[X(v/1000),117]],'#78766d',true)+
     [0,1].map(k=>trace(Array.from({length:101},(_,i)=>[X(i/40),Y(heights(i/40)[k])]),colors[k],k)+
      spot(X(v/1000),Y(values[k]),colors[k],k?4:6)).join('')+
     [0,1,1.8,2.5].map(t=>labelAt(X(t),142,number(t*1000))).join(''))
   }
   const S=x=>Math.log(odds(x,v/100)),U=x=>Math.log(odds(x,0))
   const x=t=>42+265*(t-1),y=t=>44-13*t
   return '<div class="proofKey"><span>Adjusted</span><span>Original</span></div>'+figureSvg(155,
    trace([[33,y(0)],[323,y(0)]],'#ada999')+labelAt(14,49,'0')+
    [U,S].map((f,k)=>trace(Array.from({length:101},(_,i)=>[x(1+i/100),y(f(1+i/100))]),colors[1-k],!k)).join('')+
    [1,1.5,2].map(t=>spot(x(t),y(S(t)),colors[0])+labelAt(x(t),144,number(t*1000))).join(''))
  }
  function render(v){
   if(stage===2){
    const s=[1,1.5,2].map(t=>Math.log(odds(t,v/100)))
    return {display:v+'%',values:[['$1k to $1.5k','+'+number(s[1]-s[0],3)],['$1.5k to $2k','+'+number(s[2]-s[1],3)]],
     hint:v===100?'The score is now a straight line in balance. The probability still follows a curve.':'The first $500 adds more to log odds than the next $500. The two groups have different spreads.'}
   }
   const display='$'+number(v),r=ratio(v)
   if(stage===0){
    const [a,b]=heights(v/1000)
    return {display,values:[['Repaid',number(a,4)],['Default',number(b,4)],['Ratio',number(r,2)+'×']],
     hint:`Odds = (333 ÷ 9,667) × ${number(r,3)}. That gives about ${percent(prob(prior*r),2)} risk. ${r>1&&prior*r<1?'The clue favors default, yet repayment remains more likely.':''}`}
   }
   const o=odds(v/1000)
   return {display,values:[['Odds once',number(o,4)],['Odds twice',number(o*r,4)]],
    hint:`Counting balance twice multiplies the odds by ${number(r,2)} again, moving the estimate ${r>1?'up':'down'} without new evidence. Remove the duplicate and recheck calibration on unseen cards.`}
  }
  return {source,draw,render}
 }
 function marginProof([seven,fit,rings,models],stage){
  const eight=[...seven,[3,1.5,1]]
  const source=['ISL exercise 9.3 · The same seven dots. The margin is the shortest perpendicular distance to the divider.',
   'Added point 8 is illustrative. C = 0.25. Multiply the model score by +1 for red or −1 for blue. The bracket shows the shortfall from 1.',
   'Illustrative rings · Four fitted models at C = 2. Buttons choose γ. Each row uses the same probe at (0.7, 2). Contributions and offset are rounded.'][stage]
  function geometry(s){
   const b=3*s-2.5
   const scores=seven.map(([x,y,c])=>c*(y-s*x+b))
   const gap=Math.min(...scores)
   return {b,gap,margin:gap/Math.hypot(1,s),scores}
  }
  const [u,w,b]=fit
  const signed=eight.map(([x,y,c])=>c*(x*u+y*w+b))
  const kernels=models.map(({weights,b,gamma})=>{
   const contribution=([x,y],i)=>weights[i]*Math.exp(-gamma*((x-.7)**2+(y-2)**2))
   const scores=rings.map(contribution),red=total(scores.slice(0,9)),blue=total(scores.slice(9))
   return {gamma,red,blue,b,score:b+red+blue}
  })
  function draw(v){
   if(!stage){
    const {b,gap,scores}=geometry(v)
    const X=x=>40+56*x,Y=y=>239-56*y
    const line=(x,d)=>[X(x),Y(v*x-b+d)]
    return figureSvg(212,`<defs><clipPath id="sevenPanel"><rect x="66" y="1" width="228" height="205"/></clipPath></defs>
     <g clip-path="url(#sevenPanel)"><polygon fill="#e4e2d8" points="${[line(0,gap),line(5,gap),line(5,-gap),line(0,-gap)].map(p=>p.join(',')).join(' ')}"/>
     ${[-gap,0,gap].map(d=>trace([line(0,d),line(5,d)],d?'#787665':'var(--fg)',!!d)).join('')}</g>`+
     seven.map(([x,y,c],i)=>`<g>${spot(X(x),Y(y),colors[Number(c===1)],10)}
       <text x="${X(x)}" y="${Y(y)+4.5}" fill="white" text-anchor="middle" font-size="13">${i+1}</text>
       ${Math.abs(scores[i]-gap)<1e-8?`<circle cx="${X(x)}" cy="${Y(y)}" r="12" stroke="currentColor" stroke-width="1.7" fill="none"/>`:''}</g>`).join(''))
   }
   if(stage===1){
    const X=t=>76+145*t
    const s=signed[v-1]
    return figureSvg(113,`<rect x="76" y="33" width="145" height="26" fill="#f4e2d7"/>
     <path d="M14 46H339M76 26V66M221 26V66" fill="none" stroke="#8f8c81"/>`+
     labelAt(38,18,'Wrong')+labelAt(148,18,'Too close')+labelAt(279,18,'Safe')+
     (s<1?trace([[X(s),61],[X(s),75],[221,75],[221,61]],colors[1]):'')+
     spot(X(s),46,colors[Number(eight[v-1][2]===1)],7)+labelAt(76,99,'0')+labelAt(221,99,'1'))
   }
   const {red,blue,b}=kernels[v],scale=Math.max(red,-blue,-b)
   return [['Red',red],['Blue',blue],['Offset',b]].map(([name,c])=>`<div class="kernelPart"><span>${name}</span>
    <div><i style="background:${name==='Offset'?'#585850':colors[Number(c>0)]};width:${50*Math.abs(c)/scale}%;left:${c>0?50:50+50*c/scale}%"></i></div>
    <strong>${c>0?'+':''}${number(c,3)}</strong></div>`).join('')
  }
  function render(v){
   if(stage===0){
    const {margin,scores,gap}=geometry(v)
    const at=scores.flatMap((s,i)=>Math.abs(s-gap)<1e-8?[i+1]:[])
    return {display:number(v,2),values:[['Correct','7 of 7'],['Margin',number(margin,3)],['Full width',number(2*margin,3)]],
     hint:v===1?'The widest strip touches 2, 3, 5 and 6. Tilt either way and it shrinks.':`Closest · ${at.join(', ')}. All seven are still correct. Try to reach a margin of 0.354.`}
   }
   if(stage===1){
    const s=signed[v-1],h=Math.max(0,1-s),[x,y]=eight[v-1]
    return {display:v+' of 8',values:[['Signed score',number(s,4)],['Hinge loss',number(h,4)]],
     hint:`Point ${v} (${x}, ${y}) is ${s<0?'on the wrong side. Loss exceeds 1.':s<1?'correct but inside the margin.':'far enough from the divider.'} ${h?'1 − ('+number(s,4)+') = '+number(h,4)+'.':'The penalty stops at zero.'}`}
   }
   const {score,gamma,red,blue,b}=kernels[v]
   return {display:String(gamma),values:[['Total score',number(score,4)],['Prediction',score>0?'Red':'Blue']],
    hint:`Red adds ${number(red,3)}. Blue and the offset subtract ${number(-blue-b,3)}. ${v===0?'This wide reach predicts blue for every training point.':'At γ = 0.2 and γ = 1, both fits get 21 of 21 right but disagree here. Each uses its own fitted weights.'}`}
  }
  return {source,draw,render,choices:stage===2?['0.03','0.2','1','5']:null}
 }
 const modelFigures={'kernel-svm':marginProof,'gaussian-naive-bayes':bellProof,'ridge-and-lasso':shrinkProof,'polynomial-regression':autoDegree,'k-means':centroidProof,'nearest-neighbors':neighborProof,'gradient-descent':gradientProof,}
