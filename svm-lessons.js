// Geometry for the five ISL 9 experiments. The lesson functions supply every fitted score.
window.lessonCharts=({blue,red,green,ink,fmt,label,line,svg,headline,key})=>{
 const palette=[red,blue,green],f=n=>fmt(n,3)
 const sweep='stroke-width="2.2" class="sweep" pathLength="1"'
 const dash='stroke-dasharray="4 3" stroke-width="1.5"'
 const X=x=>80+40*x,Y=y=>220-40*y
 const glyph=(x,y,k,r=6)=>k===0?`<circle cx="${x}" cy="${y}" r="${r}" fill="${red}"/>`:
  k===1?`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" rx="1.5" fill="${blue}"/>`:
  `<path d="M${x} ${y-r-1}l${r+1} ${2*r+1}h-${2*r+2}Z" fill="${green}"/>`
 const ring=(x,y,r=13,color=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${color}" stroke-width="2" fill="none"/>`
 const probe=(x,y)=>ring(x,y,9)+ring(x,y,7,'white')+line(x-12,y,x+12,y,ink)+line(x,y-12,x,y+12,ink)
 const grid=Array.from({length:6},(_,i)=>line(X(i),20,X(i),220)+line(80,Y(i),280,Y(i))+label(X(i),236,i)+label(66,Y(i)+4,i)).join('')+label(297,224,'x')+label(80,12,'y')
 function square(id,alt,background,marks){
  return svg(alt,grid+`<clipPath id="${id}"><rect x="80" y="20" width="200" height="200"/></clipPath><g clip-path="url(#${id})">${background}</g>`+marks,240)
 }
 function band(u,v,b,gap){
  const at=(x,t)=>Y((t-u*x-b)/v)
  const edge=(t,c,attr)=>line(80,at(0,t),280,at(5,t),c,attr)
  return (gap>0?`<polygon points="80,${at(0,-gap)} 280,${at(5,-gap)} 280,${at(5,gap)} 80,${at(0,gap)}" fill="#e4cf94" opacity=".38"/>`+edge(gap,red,dash)+edge(-gap,blue,dash):'')+edge(0,ink,sweep)
 }
 function numbered(rows,chosen,tappable){
  return rows.map(({x,y,label:k,id})=>`<g ${tappable?'data-range="'+id+'"':''} class="unfold" style="--i:${id-1}">
    <circle cx="${X(x)}" cy="${Y(y)}" r="16" fill="transparent"/>
    ${chosen.includes(id)?ring(X(x),Y(y)):''}${glyph(X(x),Y(y),k===1?0:1,9)}${label(X(x),Y(y)+4,id,'white',12)}</g>`).join('')
 }
 const table=(heading,heads,rows)=>`<table class="wages"><caption>${heading}</caption><thead><tr>${heads.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table>`
 const trials=[[.75,0,'Start'],[1,0,'Slope 1'],[1,.2,'Up 0.2']]
 function margin({w,b,length,rows,nearest,optimal,gap,safe},[slope,shift],step){
  const test=nearest[0],ids=nearest.map(p=>p.id)
  const feet=nearest.map(({x,y,foot:[a,b]})=>line(X(x),Y(y),X(a),Y(b),green,'stroke-width="4"')+ring(X(a),Y(b),2,green)).join('')
  const hulls=line(X(2),Y(2),X(4),Y(4),red,'stroke-width="3"')+line(X(2),Y(1),X(4),Y(3),blue,'stroke-width="3"')+line(X(2.5),Y(2.5),X(3),Y(2),green,sweep)
  // Show the perpendicular in a magnified inset. Near the optimum it is shorter than the dot radius.
  const [a,c]=test.foot
  const ratio=Math.min(10,27/(40*Math.abs(gap)||1))
  const dx=(test.x-a)*40*ratio,dy=(c-test.y)*40*ratio
  const unit=gap===0?0:Math.min(6,Math.hypot(dx,dy)/2)
  const tx=unit/length,ty=-slope*tx
  const fx=unit?unit*dx/Math.hypot(dx,dy):0,fy=unit?unit*dy/Math.hypot(dx,dy):0
  const angle=`<path d="M${321+tx} ${123+ty}l${fx} ${fy}l${-tx} ${-ty}" stroke="${green}" fill="none"/>`
  const inset=gap===0?'':label(321,63,'Point '+test.id)+label(321,79,'90°',green,13)+angle+
   line(321-28/length,123+28*slope/length,321+28/length,123-28*slope/length,ink,'stroke-width="1.8"')+
   line(321,123,321+dx,123+dy,green,sweep)+glyph(321+dx,123+dy,test.label>0?0:1,4)+
   label(321,169,f(Math.abs(gap)),green,13)+label(321,184,'units')
  const summary=gap>0?'Margin '+f(gap)+' · '+(optimal?'widest possible':'7 of 7 correct'):safe+' of 7 strictly correct'
  const center=Y(2.5+shift)
  const pivot=`<circle cx="${X(3)}" cy="${center}" r="6" fill="white"/>`+line(X(3)-6,center,X(3)+6,center,ink,'stroke-width="2"')+line(X(3),center-6,X(3),center+6,ink,'stroke-width="2"')
  const choices=trials.map(([m,d,s],i)=>`<button data-line-case="${i}" aria-pressed="${slope===m&&shift===d}">${s}</button>`).join('')
  const comparison=`<div class="transport lambdaPicks" role="group" aria-label="Compare lines">${choices}</div>`+
    `<div class="classPair gapTarget"><span>${safe} of 7 correctly separated</span><b>${optimal?'Widest strip':'Best gap · '+f(Math.SQRT1_2/2)}</b></div>`+
    `<div class="probeText">${optimal?'Support vectors':gap>0?'Closest to the line':'Lowest signed distance'} · ${ids.join(', ')}<br>Pivot at (3, ${f(2.5+shift)}) · y = ${slope}x ${b<0?'−':'+'} ${f(Math.abs(b))}</div>`
  const note=step===0?'Point '+test.id+' has raw score '+f(test.score)+'. Above is positive.':step===2?'The green bridge between the two segments bounds the strip width.':gap>0?'Measure at 90° to the line. The shortest green path limits the strip.'+(optimal?' Four points touch its edges.':''):'Rings mark the worst signed distance. A point on the wrong side makes it negative.'
  return {
   caption:'ISL exercise 9.3 · seven observations',summary,
   body:headline(gap>0?'Margin · half the strip width':'Smallest signed distance',f(gap))+
    square('hard-strip',summary+'. Limiting points '+ids.join(', '),band(...w,b,step===0?0:gap*length)+(step===2?hulls:step===0?'':feet)+(step<0?pivot:''),numbered(rows,step===0?[test.id]:ids,false)+(step===0||step===2?'':inset))+
    key(note)+(step<0?comparison:''),
   math:[`Point ${test.id} at (${test.x}, ${test.y}) → ${test.y} − ${slope} × ${test.x} + (${f(b)}) = ${f(test.score)}. Multiply by ${test.label} → ${f(test.label*test.score)}.`,
    `‖w‖ = √(${slope}² + 1) ≈ ${f(length)}. Point ${test.id} → ${f(test.label*test.score)} / ${f(length)} ≈ ${f(gap)}.`,
    `From (2.5, 2.5) to (3, 2) the gap is √0.5. Half is 0.354. ${optimal?'Your line reaches the bound.':gap>0?'Your margin is '+f(gap)+'.':'Your line has no clear strip.'}`],
   evidence:['Check all seven distances',table('Positive means on the intended side.',['Point','Score','Label','Distance'],rows.map(p=>[p.id,f(p.score),p.label,f(p.distance)]))]
  }
 }
 function mountCases(cases,attribute){
  return ({root,view})=>{
   view.addEventListener('click',e=>{
    const btn=e.target.closest('button['+attribute+']')
    if(!btn)return
    const index=Number(btn.getAttribute(attribute))
    const sliders=root.querySelectorAll('.knob input')
    sliders.forEach((slider,i)=>{
     slider.value=cases[index][i]
     slider.dispatchEvent(new Event('input'))
    })
    view.querySelector('['+attribute+'="'+index+'"]').focus({preventScroll:true})
   })
  }
 }
 margin.mount=mountCases(trials,'data-line-case')
 function soft({rows,point:p,initialTotal,total,size,price,width,u,v,b,C},[id],step,frame,probe,run){
  const limit=step===0?0:1
  const shortfall=rows.filter(r=>r.slack>0&&(step!==1||r.id===id)).map(r=>{
   const t=r.slack*r.label*width**2
   return line(X(r.x),Y(r.y),X(r.x+t*u),Y(r.y+t*v),green,r.id===id?'stroke-width="3"':'opacity=".7" stroke-width="2"')
  }).join('')
  const summary='Point '+id+' · '+p.state+' · '+f(p.slack)+' slack'
  const start=C===.25
  const compare=(a,b)=>start?f(b):f(a)+' → '+f(b)
  // Price both boundaries at the same C. Scoring each under its own C
  // would change the objective at the same time as the model.
  const rival=step<0?run(id,start?4:1):null
  const shares=o=>{
   const other=Math.max(0,o.total-o.point.slack)
   return `<div><span>C = ${o.C} fit</span><span class="slackStrip" aria-hidden="true"><i style="width:${100*o.point.slack/6}%"></i><i style="width:${100*other/6}%"></i></span><b>${f(o.total)}</b></div>`
  }
  const both=step<0?`<div class="slackShares">
    <div class="slackLegend"><span>Point ${id}</span><span>Other 7</span><span>Total slack</span></div>
    ${shares(rival)}${shares({C,total,point:p})}
   </div>`:''
  const bill=o=>[o.C,f(o.size),f(C*o.total),f(o.size+C*o.total)]
  const costs=step<0?table('Compare both fits at the same price of '+C+' per unit of slack',['Fit C','Weights','Penalty','Total'],[bill(rival),bill({C,total,size})])+
   key('Use C = '+C+' for both lines. The selected line minimizes weight cost + penalty. A wider margin lowers weight cost.'):''
  const comparison=`<div class="classPair slackPoint"><span>Point ${id} · ${p.label===1?'red':'blue'} slack</span><b>${compare(p.initial,p.slack)}</b></div>
   <div class="classPair slackTotal"><span>Total slack · 8 points</span><b>${compare(initialTotal,total)}</b></div>`
  return {
   summary,caption:'Seven original points + one red outlier',
   body:headline('Point '+id+' · '+p.state,f(p.slack)+' slack')+
    square('soft-strip',summary,band(u,v,b,limit)+(step===0?'':shortfall),numbered(rows,[id],true)+(step===2?
     label(40,98,'Weights')+label(40,118,f(size),blue,15)+label(320,98,'Slack × C')+label(320,118,f(price),red,15):''))+
    key(step===0?'Black is score zero. The ring marks your point.':step===1?'Green covers the distance to the dashed target when the point falls short.':'Black decides the class. Green shows how far each point falls short of its dashed target.')+
    (step<0?`<div class="probeText slackScore">Score ${f(p.score)} · needs ${p.label>0?'at least +1':'−1 or less'}</div>`+comparison+both:'')+
    `<div class="scorePair"><span>${start?'Starting fit · C = 0.25':'C = 0.25 → '+C}</span><span>${f(total)} × ${C} ≈ ${f(price)} penalty</span></div>`,
   math:[`Point ${id} → (${f(u)}) × ${p.x} + ${f(v)} × ${p.y} + (${f(b)}) ≈ ${f(p.score)}. Signed score = ${p.label} × (${f(p.score)}) ≈ ${f(p.signed)}.`,
    `Point ${id} needs max(0, 1 − (${f(p.signed)})) ≈ ${f(p.slack)}. Sum across all points ≈ ${f(total)}.`,
    `Weight cost ${f(size)} + penalty ${C} × ${f(total)} ≈ ${f(size+price)}. Half-width ≈ ${f(width)} plot units.`],
   evidence:[step<0?'Which line costs less at C = '+C+'?':'Who uses the slack?',costs+table('Slack by point',['Point','C = '+(rival?.C??.25),'C = '+C,'Now costs'],rows.map((p,i)=>[p.id,f(rival?.rows[i].slack??p.initial),f(p.slack),f(C*p.slack)]))]
  }
 }
 // The shaded region is a grid of model evaluations, cached per fitted model.
 const maps=new Map()
 function surface({gamma,predict}){
  if(maps.has(gamma))return maps.get(gamma)
  let path=''
  for(let j=0;j<100;j++){
   let left=-1
   for(let i=0;i<=100;i++){
    const inside=i<100&&predict(-4+(i+.5)*.06,5-(j+.5)*.06)>0
    if(inside&&left<0)left=i
    if(!inside&&left>=0){
     path+=`M${80+2*left} ${20+2*j}h${2*(i-left)}v2H${80+2*left}Z`
     left=-1
    }
   }
  }
  const result=`<rect x="80" y="20" width="200" height="200" fill="#dceaf6"/><path d="${path}" fill="#ffdbce" shape-rendering="crispEdges"/>`
  maps.set(gamma,result)
  return result
 }
 function radial(o,[x],step,frame,gridMode=0){
  const {points,weights,b,gamma,correct,similarity,score,red:positive,radius,distance}=o
  const scale=200/6,xx=v=>180+scale*(v+1),yy=v=>120-scale*(v-2)
  const checking=step<0&&gridMode===1,reach=step<0&&gridMode===2
  const summary=(positive?'Red':'Blue')+' · score '+f(score)+' · '+correct+'/21 training · '+o.misses+'/400 grid errors'
  const cells=checking?o.grid.map(({a,b,miss})=>{
   const cx=xx(a),cy=yy(b)
   return miss?`<path data-miss="" d="M${cx-2.4} ${cy-2.4}l4.8 4.8m-4.8 0l4.8 -4.8" stroke="${ink}" stroke-width="1.6"/>`:
    `<circle data-match="" cx="${cx}" cy="${cy}" r="1.2" fill="${ink}" opacity=".35"/>`
  }).join(''):''
  const tabs=`<div class="transport lambdaPicks" role="group" aria-label="Check model predictions"><button data-probe="0" aria-pressed="${!checking&&!reach}">Training dots</button><button data-probe="1" aria-pressed="${checking}">Grid · ${o.misses}/400 wrong</button><button data-probe="2" aria-pressed="${reach}">Reach</button></div>`
  const circle=(r,color)=>`<circle cx="180" cy="120" r="${r*scale}" stroke="${color}" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/>`
  const dots=points.map(([a,b],i)=>glyph(xx(a),yy(b),i<9?0:1,4.5)).join('')
  const axis=[-4,-3,-2,-1,0,1,2].map(t=>label(xx(t),237,t)+label(65,yy(t+3)+4,t+3)).join('')
  const halo=`<defs><clipPath id="reachCut"><rect x="80" y="20" width="200" height="200"/></clipPath>
    <radialGradient id="kernelGlow">${Array.from({length:25},(_,i)=>`<stop offset="${i/24}" stop-color="${green}" stop-opacity="${.58*Math.exp(-9*(i/24)**2)}"/>`).join('')}</radialGradient></defs>
    <g clip-path="url(#reachCut)"><g class="reachRing" data-radius="${radius}" style="transform-origin:180px 120px"><circle cx="180" cy="120" r="${3*radius*scale}" fill="url(#kernelGlow)"/>${circle(radius,green)}</g></g>`
  const plot=svg(summary+' at x = '+x+', y = 2.',(step===0||step===1||reach?'':surface(o))+
   line(80,120,280,120,ink,'opacity=".4"')+axis+circle(2,ink)+
   (reach||step===1?halo:'')+(checking?cells:dots)+(step===0||step===1||reach?line(180,120,xx(x),120,green,sweep):'')+
   probe(xx(x),120)+label(296,223,'x')+label(80,11,'y'),240).replace('<svg ','<svg data-kernel-map="" ')
  const sums=`<div class="contributions">${[['Start',b],['Red',o.redSum],['Blue',o.blueSum],['Score',score]].map(([name,n],i)=>`<span class="unfold" style="--i:${i*2}">${name}<b>${n>0?'+':''}${f(n)}</b></span>`).join('')}</div>`
  const note=reach?`Center similarity falls from 1 to 0.37 at ${f(radius)} units${radius>3?' (beyond the plot)':''}. Increase γ to shrink this green ring. The black circle is the true boundary.`:step===0?'Dashed circle = original rule. Cross = probe.':step===1?'Green ring = where center similarity falls to 0.37. It may extend off the plot.':checking?'Each × is a mistake. Tiny dots agree with the circle. These 400 evenly spaced locations were never used for fitting.':'Shading shows predictions. The dashed circle gives the true boundary. Tap to move along the middle row.'
  return {
   caption:'ISL circle · 21 illustrative training points',summary,
   body:'<div class="kernelFrame">'+(reach?headline('Similarity to the center',f(similarity)):headline('Score '+f(score)+' · '+correct+'/21 training',positive?'Red':'Blue'))+plot+(step<0?tabs:'')+key(note)+(step===0||step===1||checking||reach?'':sums)+'</div>',
   math:[`d² = (${x} + 1)² + (2 − 2)² ≈ ${f(distance**2)}. ${Math.abs(distance-2)<1e-9?'On the circle.':distance<2?'Inside the circle.':'Outside the circle.'}`,
    `Center similarity = exp(−${gamma} × ${f(distance**2)}) ≈ ${f(similarity)}. Reach ≈ ${f(radius)} units.`,
    `Intercept ${f(b)} + weighted similarities (${f(score-b)}) ≈ ${f(score)}. ${weights.filter(v=>v!==0).length} of 21 points contribute.`],
   evidence:['Inspect the weighted similarities',table('Signed contributions at x = '+x+' and y = 2',['Point','Weight','Similarity','Adds'],points.map(([a,c],i)=>{
    const k=Math.exp(-gamma*((x-a)**2+(2-c)**2))
    return [i+1,f(weights[i]),f(k),f(weights[i]*k)]
   }))+key('Rows 1–9 are red. Add the intercept '+f(b)+' to the last column’s sum. Small entries round to zero.')]
  }
 }
 radial.animate=(previous,next)=>{
  const a=previous.querySelector('.reachRing')
  const b=next.querySelector('.reachRing')
  if(a&&b&&a.dataset.radius!==b.dataset.radius){
   b.animate([{transform:'scale('+a.dataset.radius/b.dataset.radius+')'},{transform:'scale(1)'}],{duration:390,easing:'ease-out'})
  }
 }
 const voteCases=[[1.5,2,'Disagree'],[2,2,'Tie'],[2.5,2,'Agree']]
 function three({points,colors,pairwise,rest,matches,scores,votes,byVote,byScore},[x,y],step){
  const summary='Votes → '+byVote+' · Scores → '+byScore
  const matchName=m=>m.winner<0?'No vote':colors[m.winner]
  const dots=points.map(([a,b],i)=>glyph(X(a),Y(b),i<4?0:i<7?1:2)).join('')
  const lines=(step===2?rest:pairwise).map(([a,b,c],i)=>{
   if(step===0&&i!==0)return ''
   if(step===-1||step===3)return ''
   const paint=step===2?palette[i]:ink
   return b?line(80,Y(-c/b),280,Y((-5*a-c)/b),paint,i?dash:sweep):line(X(-c/a),20,X(-c/a),220,paint,dash)
  }).join('')
  const tally=matches.map((m,i)=>`<g class="unfold" style="--i:${i*2}">${label(30,58+i*60,colors[m.i])}${label(30,72+i*60,'vs '+colors[m.j])}${label(30,88+i*60,m.winner<0?'No vote':'→ '+matchName(m),palette[m.winner]||ink,13)}</g>`).join('')
  const board=colors.map((c,i)=>label(321,58+i*60,c,palette[i],13)+label(321,74+i*60,(c===byVote?'✓ ':'')+votes[i]+' vote'+(votes[i]===1?'':'s'))+label(321,91+i*60,(c===byScore?'✓ ':'')+f(scores[i]),ink,13)).join('')
  // Labels flank the axes. Fit the y ticks next to the pair results.
  const base=grid.replaceAll('x="66"','x="69"')
  const plot=svg(summary,base+`<clipPath id="pair-box"><rect x="80" y="20" width="200" height="200"/></clipPath><g clip-path="url(#pair-box)">${lines}</g>`+
   dots+probe(X(x),Y(y))+(step===2?'':label(30,29,'Pairs')+tally)+label(321,29,'Results')+board,240).replace('<svg ','<svg data-pair-map="" ')
  const m=matches[0]
  const top=f(Math.max(...scores))
  const switches=voteCases.map(([a,b,name],i)=>`<button data-vote-case="${i}" aria-pressed="${x===a&&y===b}">${name}</button>`).join('')
  const tallyText=matches.map(matchName).join(', ')
  const comparison=`<div class="transport lambdaPicks" role="group" aria-label="Compare decisions">${switches}</div>`+
    `<div class="probeText voteTrace">Pair winners · ${tallyText}<br>Separate scores · ${scores.map(f).join(', ')}<br>Highest score · <b>${top}</b></div>`
  return {
   caption:'Three colors · six separate fits',summary,
   body:plot+key(step===0?'The line separates red from blue. Green sits out this vote.':step===1?'Each line runs one contest. A probe on a line gets no vote from that pair.':step===2?'Each colored line compares one class with the other two together. The highest score wins.':'✓ marks the most votes or the highest separate score. Scores follow red, blue, green order.')+
    `<div class="scorePair"><span>Votes → <b>${byVote}</b></span><span>Scores → <b>${byScore}</b></span></div>`+(step<0?comparison:''),
   math:[`Red vs blue → −0.615 × ${x} + 1.077 × ${y} − 0.846 ≈ ${f(m.value)} using full precision. ${matchName(m)}.`,
    `Red, blue, green → ${votes.join(', ')} votes. ${matches.filter(m=>m.winner===-1).length} abstentions. Result → ${byVote}.`,
    `Against the rest → ${scores.map(f).join(', ')}. Top score ${f(Math.max(...scores))} → ${byScore}.`],
   evidence:['Trace the three contests',table('Positive favors the first color. Negative favors the second.',['Pair','Score','Vote'],matches.map(m=>[colors[m.i]+' / '+colors[m.j],f(m.value),matchName(m)]))]
  }
 }
 three.mount=mountCases(voteCases,'data-vote-case')
 function losses({hinge,logistic,red:rs,blue:bs,hits,alarms,costs},[z,t],step,frame,choice=0){
  const {missPrice,alarmPrice,bill,min,best}=costs[choice]
  const menus=['Equal cost','Miss ×3','Alarm ×3'].map((s,i)=>`<button data-probe="${i}" aria-pressed="${choice===i}">${s}</button>`).join('')
  const comparison=`<div class="classPair costCount"><span>${4-hits} missed · ${alarms} false alarms</span><b>${4-hits+alarms}/8 wrong</b></div>
   <div class="transport lambdaPicks" role="group" aria-label="Cost of validation errors">${menus}</div>
   <div class="probeText costBill">${4-hits} × ${missPrice} + ${alarms} × ${alarmPrice} = <b>${bill} cost units</b><br>${bill===min?'Lowest cost':'Minimum '+min} · ${best.length} of 41 cutoffs tie for best</div>`
  const summary='Hinge '+f(hinge)+' · Logistic '+f(logistic)+' · '+hits+' hits, '+alarms+' false alarms · cost '+bill
  const x=s=>37+(s+3)*49,y=l=>121-l*25,cut=s=>37+(s+2)*73.5
  function curve(fn,color,loss){
   const pts=Array.from({length:121},(_,i)=>[x(i/20-3),y(fn(i/20-3))])
   return `<polyline fill="none" points="${pts.join(' ')}" stroke="${color}" ${sweep}/>`+ring(x(z),y(loss),4.5,color)
  }
  const graph=[0,1,2,3,4].map(l=>line(37,y(l),331,y(l))+label(23,y(l)+4,l)).join('')+
   [-3,-2,-1,0,1,2,3].map(s=>label(x(s),137,s)).join('')+
   label(180,13,'Training loss at score '+z)+line(x(z),21,x(z),121,ink,dash)+
   (step===1?'':curve(v=>Math.max(0,1-v),red,hinge))+
   (step===0?'':curve(v=>Math.log1p(Math.exp(-v)),blue,logistic))
  const strip=label(180,163,'Validation · predict red from '+t+' upward')+
   `<rect x="${cut(t)}" y="172" width="${331-cut(t)}" height="42" fill="#f6dfd6"/>`+
   line(37,214,331,214)+[-2,-1,0,1,2].map(s=>label(cut(s),229,s)).join('')+
   [rs,bs].map((scores,i)=>scores.map(s=>glyph(cut(s),183+20*i,i,5)).join('')).join('')+
   line(cut(t),170,cut(t),216,ink,sweep)
  return {
   summary,caption:'One training point · eight validation points',
   body:`<div class="scorePair"><b class="redText">Hinge ${f(hinge)}</b><b class="blueText">Logistic ${f(logistic)}</b></div>`+
    svg(summary,graph+strip,234)+key('Shaded means predicted red. A red circle outside is a miss. A blue square inside is a false alarm.')+(step<0?comparison:''),
   math:[`z = 1 × ${z}. Hinge = max(0, 1 − (${z})) ≈ ${f(hinge)}.`,
    `Probability assigned to red by a logistic model ≈ ${f(Math.exp(-logistic))}. Negative log ≈ ${f(logistic)}.`,
    `Cutoff ${t} → ${alarms}/4 false alarms, ${hits}/4 hits. ROC point = (${alarms/4}, ${hits/4}).`],
   evidence:['Which predictions changed?',table('Scores at or above '+t+' predict red.',['Actual','Raw score','Prediction'],[rs,bs].flatMap((row,i)=>row.map(s=>[i?'Blue':'Red',s,s>=t?'Red':'Blue'])))]
  }
 }
 margin.question=({gap},[slope,shift],run)=>{
  const next=slope===1?.75:1
  const m=run(next,shift)
  const better=m.gap>gap+1e-9
  return {
   prompt:`Keep the shift at ${shift}. If the slope becomes ${next}, will the smallest signed distance increase?`,
   values:[next,shift],correct:better?0:1,
   why:`The minimum goes from ${f(gap)} to ${f(m.gap)}. ${m.safe} of 7 points are strictly on the right side. `+(m.optimal?'The four rings mark the points holding the strip open at its widest.':m.gap>0?'The closest point limits how far the strip can widen.':'You need a positive minimum to separate the classes.')
  }
 }
 soft.question=({point,C,total},[id,setting],run)=>{
  const k=setting===4?1:4
  const after=run(id,k)
  const s=after.point.slack
  return {
   prompt:`Change C from ${C} to ${after.C}. Will point ${id} need strictly less slack?`,
   values:[id,k],correct:s<point.slack-1e-7?0:1,
   why:`Point ${id} goes from ${f(point.slack)} to ${f(s)}. All eight together go from ${f(total)} to ${f(after.total)}. `+(Math.abs(s-point.slack)<1e-7?'This point still meets its target. ':'')+'The fit trades margin width against the total shortfall across all eight points.'
  }
 }
 radial.question=({score,gamma,red,misses},[x,setting],run)=>{
  const k=setting===2?1:2
  const after=run(x,k)
  return {
   prompt:`At (${x}, 2), change γ from ${gamma} to ${after.gamma}. Will the cross keep its ${red?'red':'blue'} prediction?`,
   values:[x,k],correct:after.red===red?0:1,
   why:`The score moves from ${f(score)} to ${f(after.score)}. A positive score means red. ${after.correct}/21 training dots are now correct. Across 400 fresh locations, errors go from ${misses} to ${after.misses}.`
  }
 }
 three.question=({},[x,y],run)=>{
  const a=x===2?1.5:2
  const {byScore,byVote,scores,colors}=run(a,y)
  return {
   prompt:`Move the probe to (${a}, ${y}). Will the one-vs-rest scores pick a single winner?`,
   values:[a,y],correct:colors.includes(byScore)?0:1,
   why:`${colors.map((c,i)=>c+' '+f(scores[i])).join(', ')}. The highest score gives ${byScore}. Counting the pairwise votes separately gives ${byVote}.`
  }
 }
 losses.question=({hits,alarms,hinge,logistic},[score,cutoff],run)=>{
  const t=cutoff===.8?0:.8
  const next=run(score,t)
  return {
   prompt:`Hold the training score at ${score}. Will either training loss change if the validation cutoff moves from ${cutoff} to ${t}?`,
   values:[score,t],correct:1,
   why:`Hinge stays at ${f(hinge)} and logistic at ${f(logistic)}. The cutoff only changes how we read the validation scores. Reds caught go from ${hits} to ${next.hits} and false alarms from ${alarms} to ${next.alarms}.`
  }
 }
 return {
  'maximum-margin':[margin,'',['Yes','No']],
  'soft-margin':[soft,'',['Yes','No']],
  'kernel-trick':[radial,'',['Yes','No']],
  'multiclass-svm':[three,'',['Yes','No']],
  'hinge-and-logistic-loss':[losses,'',['Yes','No']]
 }
}
