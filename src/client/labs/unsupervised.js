// Charts only consume the built-in lesson outputs. The editable code uses path.js.
window.lessonCharts=({blue,red,green,ink,fmt,label,line,svg,headline,key})=>{
const trace=s=>`<g class="mathTrace">${s}</g>`
const dot=(x,y,c,r=4,stroke='#fffdf7')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="1.5"/>`
const thick='stroke-width="2.2"',dashed='stroke-dasharray="4 3"'
const table=(titles,rows)=>`<table class="wages"><thead><tr>${titles.map(t=>`<th>${t}</th>`).join('')}</tr></thead>
 <tbody>${rows.map(([t,...row])=>`<tr><th>${t}</th>${row.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`
const pair=p=>'('+p.map(v=>fmt(v,2)).join(', ')+')'
const samples=ids=>ids.map(i=>i+1).join(', ')
const stageLine=(name,value)=>`<div class="classPair"><span>${name}</span><b>${value}</b></div>`
function axis(out,[angle,scale],step){
 const {u,v,dots,scores,allScores,shadow,variance,best,total,kept,r}=out
 const radius=scale===1?2.8:4.4
 const x=a=>182+107*a/radius,y=b=>117-107*b/radius
 const [a,b]=dots[0],[m,n]=shadow[0]
 const axis=line(x(-radius*u),y(-radius*v),x(radius*u),y(radius*v),blue,thick)
 const grid=line(43,117,322,117)+line(182,7,182,226)+
   label(307,135,'Murder')+label(141,17,'Assault')+label(170,132,'0')
 const cloud=dots.slice(1).map(([h,j],i)=>{
  const [a,b]=shadow[i+1]
  return line(x(h),y(j),x(a),y(b),'#c3c3b7',dashed)+dot(x(h),y(j),'#777b76',3.4)+dot(x(a),y(b),'#c2d4eb',3,blue)
 }).join('')
 const guide=line(x(a),y(b),x(m),y(n),red,`stroke-width="3" ${dashed}`)
 const score=line(182,117,x(m),y(n),blue,'stroke-width="5"')
 const unit=line(182,117,x(u),y(v),green,'stroke-width="4"')+dot(x(u),y(v),green,5)
 const focus=step===0?trace(unit):step===1?trace(guide+score):step===2?trace(
   line(x(Math.min(...scores)*u),y(Math.min(...scores)*v),x(Math.max(...scores)*u),y(Math.max(...scores)*v),green,'stroke-width="4"')):guide+score
 const endX=x(radius*.91*u),endY=y(radius*.91*v)
 const arrow=`<path class="scoreArrow" data-u="${u}" data-v="${v}" d="M${endX-9*u+4*v} ${endY+9*v+4*u}L${endX} ${endY}L${endX-9*u-4*v} ${endY+9*v-4*u}" fill="none" stroke="${green}" stroke-width="2.5"/>`
 const markers=dot(x(a),y(b),blue,6.5)+dot(x(m),y(n),'none',7,red)
 const summary=`California scores ${fmt(scores[0],2)} · ${fmt(kept)}% of all 50 states’ variation`
 const closest=Math.round(out.angle/3)*3
 const choices=Array.from(new Set([0,45,closest,90]))
 const presets=choices.map(deg=>`<button data-range="${deg}" aria-pressed="${deg===angle}">${deg}°</button>`).join('')
 const pos=n=>180+n*36
 const ticks=allScores.map((s,i)=>`<g class="pcTick" data-pos="${pos(s)}">${line(pos(s),6,pos(s),24,blue,'stroke-width="2" opacity=".58"')}</g>`).join('')
 const strip=svg('One mark per state. California is the red ring. Scores run from '+fmt(Math.min(...allScores),2)+' to '+fmt(Math.max(...allScores),2)+'.',
   line(18,15,342,15)+ticks+[-4,-2,0,2,4].map(s=>label(pos(s),38,s)).join('')+
   `<g class="pcTick caShadow" data-pos="${pos(scores[0])}">${dot(pos(scores[0]),15,'none',6,red)}</g>`,43)
 const compare=`<div class="transport lambdaPicks" role="group" aria-label="Compare line angles">${presets}</div>`+
   stageLine('All 50 scores','CA '+fmt(scores[0],2))+strip+
   stageLine('From 0° to '+angle+'°',fmt(100/total)+'% → '+fmt(kept)+'%')+
   key('Closest slider setting to the best line · '+closest+'°')

 return {
  caption:'USArrests · 1973 · 16 of 50 states',summary,
  body:'<div class="pcProjection">'+headline('Variation kept · 50 states',fmt(kept)+'%')+
   svg(`California ${pair(dots[0])} projects to ${pair(shadow[0])}. ${summary}.`,grid+cloud+axis+arrow+focus+markers,231)
    .replace('<svg ','<svg data-pca-angle="true" ')+
   key('<span class="blueText">● California</span>　<span class="redText">○ Its shadow</span>　·　Red dash = shortest path to line · Green arrow = positive score')+
   (step<0?compare:stageLine('Coordinates → score',pair(dots[0])+' → '+fmt(scores[0],2)))+'</div>',
  math:[
   `u = cos(${angle}°) ≈ ${fmt(u,3)}, v = sin(${angle}°) ≈ ${fmt(v,3)}. Their squared sum is 1.`,
   `California · ${fmt(a,3)} × ${fmt(u,3)} + ${fmt(b,3)} × ${fmt(v,3)} ≈ ${fmt(scores[0],3)}. Its shadow is ${pair(shadow[0])}.`,
   `Variance ${fmt(variance,3)} / ${total} ≈ ${fmt(kept)}%. The best line keeps ${fmt(best*100/total)}%.`
  ],
  detail:['Green shows one unit along your chosen direction. Turning the ruler changes how much each column contributes.',
   'The red gap is the part you lose. The shadow has score zero at the origin, positive along the green arrow and negative in the other direction.',
   'Look along the green segment at the spread of the visible shadows. The percentage uses all 50 states.'][step],
  evidence:['Check the 50-state calculation',stageLine('Horizontal variance','1')+stageLine('Vertical variance',scale**2)+
   stageLine('Covariance',fmt(r*scale,4))+`<p>Variance = u² × 1 + 2uv × ${fmt(r*scale,4)} + v² × ${scale**2} ≈ ${fmt(variance,4)}. These three statistics include even the states left off the chart.</p>`]
 }
}
// Reuse each state's position so learners can follow one score as the line turns.
function slideMarks(from,to,selector,attribute){
 const previous=from.querySelectorAll(selector)
 to.querySelectorAll(selector).forEach((mark,i)=>{
  if(!previous[i]||!mark.animate)return
  const dx=Number(previous[i].getAttribute(attribute))-Number(mark.getAttribute(attribute))
  if(Math.abs(dx)>1)mark.animate([{transform:'translateX('+dx+'px)'},{transform:'translateX(0)'}],{duration:360,easing:'ease-out'})
 })
}
axis.animate=(from,to)=>{
 slideMarks(from,to,'.pcTick','data-pos')
 const a=from.querySelector('.caShadow')?.getAttribute('data-pos'),b=to.querySelector('.caShadow')?.getAttribute('data-pos')
 if(a&&b&&a!==b){
  const shadow=to.querySelector('.caShadow')
  shadow.animate([{opacity:.2},{opacity:1}],{duration:450})
 }
}
function rebuild(out,[row,k],step,frame,column=2){
 const {name,axes,variance,scores,original,rebuilt,error,kept}=out
 const cols=['Murder','Assault','Urban %','Rape']
 const x=t=>219+45*t
 const gaps=original.map((v,i)=>Math.abs(v-rebuilt[i]))
 const marks=cols.map((s,i)=>{
  const a=x(original[i]),b=x(rebuilt[i]),y=50+i*38
  const band=(step<0&&i===column)||(step===1&&i===2)||(step===2&&i===gaps.indexOf(Math.max(...gaps)))
  return `<g class="unfold" style="--i:${i}">`+
   (band?`<rect x="5" y="${y-17}" width="350" height="34" rx="4" fill="#e7eff7"/>`:'')+
   label(40,y+4,s,ink,13)+line(99,y,339,y)+line(a,y,b,y,red,'stroke-width="2.6"')+
   dot(a,y,blue,5.2)+`<g class="pcGuess" data-pos="${b}">${dot(b,y,'none',7.5,red)}</g></g>`
 }).join('')
 const grid=[-2,-1,0,1,2].map(t=>label(x(t),23,t)).join('')+line(x(0),32,x(0),186,ink,dashed)
 const summary=`${name} · ${k} ${k===1?'score':'scores'} · ${fmt(kept)}% kept overall`
 const {observed,estimated,prior,previousError}=out
 const show=n=>fmt(n,1)+(column===2?'%':'')
 const before=Math.abs(prior[column]-observed[column]),now=Math.abs(estimated[column]-observed[column])
 const picked=cols.map((s,i)=>`<button data-probe="${i}" aria-pressed="${column===i}">${s}</button>`).join('')
 const delta=k===0?'Using the column average':now<1e-8?'Exact match':now>before?'Further away':'Closer'
 const unit=column===2?'Urban population':cols[column]+' arrests per 100,000'
 const traceValue=`<div class="transport lambdaPicks" role="group" aria-label="Compare one column">${picked}</div>`+
  `<div class="probeText pcUnits">${name} · ${unit}<br>Observed <b>${show(observed[column])}</b> · Estimate ${k?show(prior[column])+' → ':''}<b>${show(estimated[column])}</b><br>${delta}${k?' with '+k+' of 4 scores':''}</div>`
 const formula=scores.slice(0,k).map((v,i)=>'('+fmt(v,2)+' × '+fmt(axes[i][2],2)+')').join(' + ')||'0'
 return {
  caption:'USArrests · 50 states',summary,
  body:'<div class="pcRebuild">'+headline('Variation kept · 50 states',fmt(kept)+'%')+
   key('<span class="blueText">● Original</span>　<span class="redText">○ Rebuilt</span>')+
   svg(summary+'. '+cols.map((v,i)=>v+' '+fmt(original[i],2)+' reconstructed as '+fmt(rebuilt[i],2)).join('. '),
    grid+marks+label(218,204,'Standard deviations from average')+
    (step===0?trace(dot(x(0),32,green,4)+line(x(0),36,x(0),186,green,thick)):''),211)+
   stageLine(name+' · sum of squared gaps',(k?fmt(previousError,3)+' → ':'')+fmt(error,3))+(step<0?traceValue:'')+'</div>',
  math:[
   `${name} has scores ${scores.map(v=>fmt(v,2)).join(', ')}. Keep the first ${k}. Zero is the column mean.`,
   `Urban population ≈ ${formula} ≈ ${fmt(rebuilt[2],3)} standard deviations from average.`,
   `Squared gaps ≈ ${scores.slice(k).map(v=>'('+fmt(v,3)+')²').join(' + ')||'0'} ≈ ${fmt(error,3)}. The full table keeps ${fmt(kept)}%.`
  ],
  evidence:['Which scores matter?',table(['Direction','Score','Table share'],variance.map((v,i)=>['PC'+(i+1)+(i<k?' ✓':''),fmt(scores[i],3),fmt(25*v,2)+'%']))+
    '<p>✓ means kept. The scores vary by state. The variance shares belong to the entire table.</p>']
 }
}

rebuild.animate=(from,to)=>slideMarks(from,to,'.pcGuess','data-pos')
// Equal scales for the two axes. IDs match the map in Chapter 1.
const px=x=>27+(x-18)*8.18,py=y=>23+(11-y)*8.18
const mapGrid=()=>[20,30,40,50].map(v=>line(px(v),14,px(v),204)+label(px(v),220,v)).join('')+
 [-10,0,10].map(v=>line(26,py(v),349,py(v))+label(13,py(v)+4,v)).join('')
const marker=([x,y],i,c,selectable=false)=>{
 const symbol=dot(px(x),py(y),c,10.3)+label(px(x),py(y)+4.5,i+1,'white',13)
 return selectable?`<g data-range="${i+1}">${symbol}</g>`:symbol
}
const segment=(a,b,c,attrs='')=>line(px(a[0]),py(a[1]),px(b[0]),py(b[1]),c,attrs)
function kmeans(out,[start,limit],step,frame){
 const {points,rounds,errors,minimum,bestGroups}=out
 const idx=Math.floor(frame/2),move=frame%2
 const {centers,groups,next,before,after,stable}=rounds[idx]
 const colors=[blue,red],current=move?next:centers
 const diamond=([x,y],i)=>{
  const shift=move?`style="--dx:${px(centers[i][0])-px(x)}px;--dy:${py(centers[i][1])-py(y)}px"`:''
  return `<g class="${move?'centerMove':''}" ${shift}><rect x="${px(x)-10}" y="${py(y)-10}" width="20" height="20" transform="rotate(45 ${px(x)} ${py(y)})" fill="none" stroke="${ink}" stroke-width="2.2"/></g>`
 }
 const rays=points.map((p,i)=>segment(p,current[groups[i]],colors[groups[i]],thick)).join('')
 const travel=next.map((p,i)=>segment(centers[i],p,ink,`stroke-width="2" ${dashed}`)).join('')
 const people=points.map((p,i)=>marker(p,i,colors[groups[i]])).join('')
 const status=move?(stable?'Settled':'Move centers'):'Assign dots'
 const loss=move?after:before
 const summary=`Round ${idx+1} · ${status} · Error ${fmt(loss)}`
 const swapped=groups.flatMap((g,i)=>idx&&g!==rounds[idx-1].groups[i]?[i+1]:[])
 const assignment=idx===0?'Each dot joins its nearest starting diamond.':'Changed sides · '+swapped.join(', ')
 const gap=loss-minimum
 const action=move?(stable?'Another assignment would keep every dot in place.':'Each diamond moves to its group’s mean.'):assignment
 const previous=move?before:idx?rounds[idx-1].after:null
 const lowest=gap<1e-7?'Best of 127 splits':fmt(gap)+' above best'
 const cost=previous===null?fmt(loss):fmt(previous)+' → '+fmt(loss)
 const ids=g=>groups.flatMap((v,i)=>v===g?[i+1]:[]).join(', ')
 const detail=`<div class="scorePair kmIds"><b class="blueText">Blue · ${ids(0)}</b><b class="redText">Red · ${ids(1)}</b></div>`+
   `<div class="probeText kmAction">${action}</div>`+
   stageLine('Within-group squared distance · lower wins',cost)+
   key(`Step ${frame+1} of ${rounds.length*2} · ${lowest}`)+
   (move&&stable?`<div class="settledNote">${gap<1e-7?'This settled split also reaches the best of 127.':'This run has settled. A different start can still give a lower total.'}</div>`:'')
 const inspect=step<0?{name:'Review assignments and center moves',min:1,max:rounds.length*2,value:frame+1,description:summary+'. '+action+' '+lowest}:undefined
 const first=rounds[0],d=first.centers.map(([x,y])=>(x-points[2][0])**2+(y-points[2][1])**2)
 const highlight=step===0?trace(first.centers.map(p=>segment(points[2],p,ink,dashed)).join('')+dot(px(points[2][0]),py(points[2][1]),'none',13,green)):
   step===1?trace(dot(px(first.next[0][0]),py(first.next[0][1]),'none',18,green)):
   step===2?trace(label(281,47,'Squared distance '+fmt(rounds.at(-1).after),ink,14)):''
 return {
  caption:'NCI60 · two map coordinates',summary,probe:inspect,
  body:`<div class="round"><b>Round ${idx+1} · ${status}</b><span>Squared distance ${fmt(loss)}</span></div>`+
   svg(summary+'. Blue samples '+samples(groups.flatMap((g,i)=>g?[]:[i]))+'. Red samples '+samples(groups.flatMap((g,i)=>g?[i]:[])),
    mapGrid()+rays+(move?travel:'')+people+current.map(diamond).join('')+highlight,228)+
   (step<0?detail:key('◇ Center · Lines connect dots to their assigned center. Lower squared distance is better.')),
  math:[
   `Dot 3 has squared distances ${fmt(d[0],2)} and ${fmt(d[1],2)}. It joins ${first.groups[2]?'red':'blue'}.`,
   `Blue moves from ${pair(first.centers[0])} to ${pair(first.next[0])}. Round 1 error drops from ${fmt(first.before)} to ${fmt(first.after)}.`,
   `At most ${limit} rounds · errors ${errors.map(e=>fmt(e)).join(', ')} in starting-pair order. Lowest here is ${fmt(Math.min(...errors))}.`
  ],
  evidence:['See each dot’s contribution',table(['Sample','Center','Distance²'],points.map((p,i)=>[i+1,groups[i]?'Red':'Blue',fmt((p[0]-(move?next:centers)[groups[i]][0])**2+(p[1]-(move?next:centers)[groups[i]][1])**2,3)]))+
    '<p>Sum these squared distances to get '+fmt(loss,3)+'. Each line connects a dot to its assigned center.</p>'+
    table(['Start','Squared distances'],errors.map((e,i)=>[['1 & 2','1 & 8','1 & 4'][i],fmt(e,2)]))+
   `<p>All 127 splits checked. The lowest error is ${fmt(minimum,2)} for {${samples(bestGroups.flatMap((g,i)=>g?[]:[i]))}} and {${samples(bestGroups.flatMap((g,i)=>g?[i]:[]))}}. This is the best split on the two-dimensional map.</p><p>Each start gets up to ${limit} rounds. The chosen run stops ${rounds.at(-1).stable?'because another assignment would change nothing.':'at your round limit. The groups could still change.'}</p>`]
 }
}
kmeans.playback={label:'K-means step',delay:1650}
kmeans.seek=(out,t)=>Math.min(t,out.rounds.length*2)-1

function hierarchy(out,[rule,cut],step,frame,inspect=2){
 const {joins,groups,counts,d}=out
 const palette=[blue,red,green,'#814995','#856011','#19737c','#604849','#474c8f']
 const tint=i=>palette[groups.findIndex(g=>g.includes(i))]
 const ids=joins.at(-1).left.concat(joins.at(-1).right)
 const x=i=>56+ids.indexOf(i)*39
 const y=h=>197-2.8*(h-70)
 const positions=new Map(ids.map(i=>[String(i),[x(i),y(70)]]))
 const grid=[70,90,110,130].map(v=>line(40,y(v),344,y(v))+label(18,y(v)+4,v)).join('')
 const tree=joins.map(({left,right,height},j)=>{
  const [a,u]=positions.get(String(left)),[b,v]=positions.get(String(right)),h=y(height)
  positions.set(String(left.concat(right)),[(a+b)/2,h])
  const c=height<=cut?tint(left[0]):'#77766b'
  const leg=(px,py,i)=>line(px,py,px,Math.max(y(cut),h),tint(i),thick)+
    (h<y(cut)?line(px,y(cut),px,h,c,thick):'')
  const mark=step<0&&j===inspect-1?dot((a+b)/2,h,'white',7,ink)+dot((a+b)/2,h,c,3,c):step===j&&step<2?trace(dot((a+b)/2,h,ink,5)+label((a+b)/2+40,h-4,fmt(height,1))):''
  return `<g class="unfold" style="--i:${j}">${leg(a,u,left[0])}${leg(b,v,right[0])}${line(a,h,b,h,c,thick)}${mark}</g>`
 }).join('')
 const leaves=ids.map(i=>dot(x(i),214,tint(i),11)+label(x(i),218,i+1,'white',13)).join('')
 const slice=line(37,y(cut),350,y(cut),ink,`stroke-width="2" ${dashed}`)+
   (step===2?trace(dot(37,y(cut),ink,5)+dot(350,y(cut),ink,5)):'')
 const next=joins.find(j=>j.height>cut)
 const nextMark=next?dot((positions.get(String(next.left))[0]+positions.get(String(next.right))[0])/2,y(next.height),'white',5,red):''
 const names=['Single','Average','Complete']
 const summary=`Cut at ${cut} → ${groups.length} ${groups.length===1?'group':'groups'}`
 const {left,right,height,cross}=joins[inspect-1]
 const sorted=[...cross].sort((a,b)=>a.value-b.value)
 const extreme=rule===0?sorted[0]:sorted.at(-1)
 const values=cross.map(p=>p.value)
 const formula=values.length===1?'Only one pair':values.length===2?
   ['Smaller of ','Average of ','Larger of '][rule]+values.map(v=>fmt(v,2)).join(' and '):
   rule===1?'Sum '+fmt(values.reduce((s,n)=>s+n,0),2)+' ÷ '+cross.length+' pairs':
   (rule===0?'Closest':'Farthest')+' of '+cross.length+' pairs · '+(extreme.i+1)+' and '+(extreme.j+1)
 const outcome=height<=cut?'Joined at this cut':'Still separate'
 const calc=`Join ${inspect} · {${samples(left)}} + {${samples(right)}}`
 const shortcuts=[88,89,105].map(h=>`<button data-range="${h}" aria-pressed="${cut===h}">Cut ${h}</button>`).join('')
 const selection=`<div class="transport lambdaPicks" role="group" aria-label="Compare cut heights">${shortcuts}</div>
   <div class="probeText joinRead"><b>${calc}</b><br>${formula} → ${fmt(height,2)}<br>${outcome} · slide to inspect a join</div>`
 const memberships=`<div class="treeGroups" aria-label="Groups at the selected cut">${groups.map(g=>
  `<span style="color:${tint(g[0])}">${samples(g)}</span>`).join('')}</div>`
 return {
  caption:'NCI60 · all 6,830 genes',summary,
  probe:step<0?{name:'Inspect a join',min:1,max:7,value:inspect,description:calc+'. '+formula+' gives '+fmt(height,2)+'. '+outcome}:undefined,
  body:headline('Cut height '+cut,groups.length+(groups.length===1?' group':' groups'))+memberships+
    svg(summary+'. Groups '+out.members,grid+tree+leaves+slice+`<g class="nextJoin">${nextMark}</g>`,233).replace('<svg ','<svg data-tree-cut="true" ')+
    key('Dashed line = cut · Red ring = next join'+(next?' at '+fmt(next.height,2):' · all joined')+'. Tap to move the cut.')+
    `<div class="dotProduct">${names.map((name,i)=>`<div>${name}<b>${counts[i]} ${counts[i]===1?'group':'groups'}</b></div>`).join('')}</div>`+(step<0?selection:''),
  math:[
   `Samples 1 and 2 meet first at ${fmt(d[0][1],2)}. All three rules agree because both groups contain one sample.`,
   `From 3 to 1 is ${fmt(d[2][0],2)}. From 3 to 2 is ${fmt(d[2][1],2)}. ${names[rule]} linkage gives ${fmt(joins[1].height,2)}.`,
   `8 samples − ${8-groups.length} joins up to ${cut} = ${groups.length} ${groups.length===1?'group':'groups'}.`
  ],
  evidence:['Read all seven joins', table(['Groups joining','Height'],joins.map(j=>[samples(j.left)+' + '+samples(j.right),fmt(j.height,2)]))+
   '<p>Each row combines two groups. Here are the distances used for join '+inspect+'.</p>'+
     table(['Pair','Distance'],sorted.map(p=>[(p.i+1)+' and '+(p.j+1),fmt(p.value,3)]))]
 }
}
function distance(out,[id,mode],step,frame,follow){
 const {points,winners,order,ranked}=out
 const pick=step>=0&&step<3?step:mode
 const nearest=winners[pick],a=points[id-1],b=points[nearest-1]
 const info=winners.map((winner,i)=>order.find(p=>p.id===winner).dist[i])
 const summary=`Sample ${id} → ${nearest} · ${['map distance','full distance','1 − r'][pick]} ${fmt(info[pick],3)}`
 const dots=points.map((p,i)=>marker(p,i,id===i+1?blue:nearest===i+1?red:'#66675e',true)).join('')
 const read=step===0?trace(segment(a,[a[0],b[1]],blue,dashed)+segment([a[0],b[1]],b,blue,dashed)):
   step===1?trace(label(285,40,'6,830 genes',green,13)):
   step===2?trace(label(285,40,'r = '+fmt(1-info[2],3),green,13)):''
 const caption=['Two PCA scores','All 6,830 genes','Profile correlation'][pick]
 const tracking=follow&&follow!==id?follow:winners[0]
 const rank=ranked[pick].findIndex(p=>p.id===tracking)
 const dist=ranked[pick][rank].dist[pick]
 const units=['Distance on two map axes','Distance across 6,830 genes','Pattern distance · 1 − correlation'][pick]
 const reason=['Straight-line distance on the two PCA axes shown.','Euclidean distance uses all 6,830 standardized gene values. The line shows only the two map axes.','Pattern distance is 1 − Pearson correlation. Similar rises and falls give a smaller distance.'][pick]
 const path=ranked.map(list=>list.findIndex(p=>p.id===tracking)+1)
 const choices=ranked[pick].map((p,i)=>`<button data-probe="${p.id}" aria-label="Sample ${p.id}, rank ${i+1} of 7" aria-pressed="${p.id===tracking}">${p.id}</button>`).join('')
 const row=`<div class="scorePair"><span>Nearest</span><span>Follow a sample</span><span>Farthest</span></div>
    <div class="transport lambdaPicks rankChoices" role="group" aria-label="Samples in order of distance">${choices}</div>
    <div class="probeText rankRead">Sample ${tracking} · <b>rank ${rank+1} of 7</b><br>${units} · ${fmt(dist,3)}<br>Ranks · Map ${path[0]} → All genes ${path[1]} → Pattern ${path[2]}</div>`
 const measured=ranked[0].find(p=>p.id===tracking).dist
 const visible=measured[0]**2,whole=measured[1]**2
 const share=Math.min(100,100*visible/whole)
 const projection=`<div class="distanceParts" aria-label="Approximate squared distance breakdown">
  <b>Sample ${tracking} · squared distance</b>
  <div class="distanceBar" aria-hidden="true"><i style="width:${share}%"></i></div>
  <span>On map ≈ ${fmt(visible,1)} · outside map ≈ ${fmt(Math.max(0,whole-visible),1)} · ${fmt(share,1)}% visible</span>
 </div>`
 const tracked=points[tracking-1]
 const followLine=step<0&&tracking!==nearest?segment(a,tracked,green,dashed+' data-follow-link="true"'):''
 const ring=step<0?`<circle cx="${px(tracked[0])}" cy="${py(tracked[1])}" r="13" stroke="${green}" fill="none" stroke-width="2.2" pointer-events="none"/>`:''
 const matches=`<div class="dotProduct matches">${['Map','All genes','Pattern'].map((title,i)=>
   `<div class="${i===pick?'selected':''}">${title}<b>Sample ${winners[i]}</b><small>${fmt(info[i],3)}</small></div>`).join('')}</div>`
 return {
  caption:'NCI60 · '+caption,summary,
  body:'<div class="neighborMap">'+headline('Nearest to '+id,'Sample '+nearest)+
    svg(summary,mapGrid()+segment(a,b,red,thick)+followLine+read+dots+ring,228)+
    key('<span class="blueText">● Start</span>　<span class="redText">● Nearest</span>　'+(step<0?'<span class="followText">○ Following</span>　':'')+'· Red line = 2D projection · Tap a dot to start')+
    matches+key(reason)+(step<0?row+projection+key('Compare ranks within each rule. The three distance scales differ.'):'')+'</div>',
  math:[
   `Sample ${winners[0]} wins on the map. √(${fmt((a[0]-points[winners[0]-1][0])**2,2)} + ${fmt((a[1]-points[winners[0]-1][1])**2,2)}) ≈ ${fmt(info[0],3)}.`,
   `Sample ${winners[1]} wins across all genes at distance ${fmt(info[1],3)}. The red connector still shows only two dimensions.`,
   `Sample ${winners[2]} has the strongest correlation at r ≈ ${fmt(1-info[2],3)}. Its dissimilarity is ${fmt(info[2],3)}.`
  ],
  detail:step>=0&&step<3?summary+'. The screen positions stay fixed for all three comparisons.':undefined,
  evidence:['Compare all seven candidates',table(['ID','Map','Full','1 − r'],[...order].sort((a,b)=>a.dist[pick]-b.dist[pick]).map(p=>[p.id,...p.dist.map((v,i)=>fmt(v,i===2?3:2))]))+
   '<p>Read down one column at a time. A smaller value is a closer match. The three scales differ.</p>']
 }
}
distance.animate=(from,to)=>{
 const ids=[...from.querySelectorAll('.rankChoices button')].map(b=>b.dataset.probe)
 const buttons=to.querySelectorAll('.rankChoices button')
 if(!ids.length||!buttons.length||buttons.length!==ids.length)return
 const stride=buttons[1].offsetLeft-buttons[0].offsetLeft
 buttons.forEach((button,i)=>{
  const old=ids.indexOf(button.dataset.probe)
  if(old<0||old===i||!button.animate)return
  button.animate([{transform:'translateX('+(old-i)*stride+'px)'},{transform:'translateX(0)'}],{duration:440,easing:'ease-out'})
 })
}
axis.question=({kept,angle:best},[angle,scale],run)=>{
 const near=3*Math.round(best/3)
 const next=near===angle?0:near
 const after=run(next,scale)
 return {
  prompt:`With ${scale===1?'equal spread':'double height'}, will ${next}° retain more variation than ${angle}°?`,
  values:[next,scale],correct:after.kept>kept?0:1,
  why:`The share goes from ${fmt(kept)}% to ${fmt(after.kept)}%. The widest spread of scores occurs at ${fmt(best)}°. `+(scale===1?'Both columns have variance 1 and tend to rise together.':'Doubling the height gives the vertical column four times the variance, so the best line tilts toward it.')
 }
}
rebuild.question=({name,error},[row,k],run)=>{
 const next=k===4?2:k+1
 const after=run(row,next)
 return {
  prompt:`Keep ${next} ${next===1?'score':'scores'} for ${name}. Will that recover all four measurements exactly?`,
  values:[row,next],correct:after.error<1e-9?0:1,
  why:`For ${name} the sum of squared gaps goes from ${fmt(error,4)} to ${fmt(after.error,4)}. `+(after.error<1e-9?'All four directions are back.':'A missing direction still carries part of this state’s profile.')+` Across all 50 states the retained share is ${fmt(after.kept)}%.`
 }
}
kmeans.question=({errors},[i,limit],run)=>{
 const starts=['1 & 2','1 & 8','1 & 4']
 const next=(i+1)%3
 const other=run(next,limit).rounds.at(-1)
 const delta=errors[next]-errors[i]
 return {
  prompt:`Allow up to ${limit} ${limit===1?'round':'rounds'} each. Does starting at ${starts[next]} give lower final error than ${starts[i]}?`,
  values:[next,limit],correct:delta<-1e-8?0:1,
  why:`Starting at ${starts[i]} gives ${fmt(errors[i])}. Starting at ${starts[next]} gives ${fmt(other.after)}. `+(Math.abs(delta)<1e-8?'Both reach the same error.':other.stable?'The second run has settled. Stable means the next assignment stays put. Another start can still reach a lower total.':'The second run reached the limit while assignments could still change.')
 }
}
hierarchy.question=({counts},[rule,cut],run)=>{
 const names=['Single','Average','Complete']
 const next=rule===0?2:0
 const {joins,groups}=run(next,cut)
 const pending=joins.find(j=>j.height>cut)
 return {
  prompt:`Keep the cut at ${cut}. Does switching from ${names[rule]} to ${names[next]} change the number of groups?`,
  values:[next,cut],correct:counts[rule]===groups.length?1:0,
  why:`The count goes from ${counts[rule]} to ${groups.length}. ${names[next]} uses the ${next===0?'closest':'farthest'} pair across groups. ${8-groups.length} of 7 joins are at or below your cut. `+(pending?'The next is at '+fmt(pending.height,2)+'.':'All eight samples are connected.')
 }
}
distance.question=({winners,ranked},[id,mode])=>{
 const names=['Map','All genes','Pattern']
 const next=(mode+1)%3,winner=winners[mode]
 const rank=ranked[next].findIndex(p=>p.id===winner)+1
 return {
  prompt:`For sample ${id}, ${names[mode]} puts ${winner} first. Will ${winner} stay closest under ${names[next]}?`,
  values:[id,next],correct:rank===1?0:1,
  why:`Sample ${winner} ranks ${rank} of 7 and the closest is ${winners[next]}. `+['The map drops all but two directions. It can make distant profiles appear close.','Full distance uses all 6,830 measurements. Two map coordinates can hide large differences.','Pattern uses correlation. A shared rise and fall can matter more here than matching levels.'][next]
 }
}
return {
 'principal-components':[axis,'',['More','Less']],
 'pca-reconstruction':[rebuild,'',['Yes','No']],
 'k-means':[kmeans,'',['Yes','No']],
 'hierarchical-clustering':[hierarchy,'',['Fewer','More']],
 'choosing-a-distance':[distance,'',['Yes','No']]
}
}
