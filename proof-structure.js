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
 const structureFigures={'dbscan':borderProof,'hierarchical-clustering':linkageProof,}
