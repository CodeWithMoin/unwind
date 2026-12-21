// Distance, density, projections and sensitivity to unobserved labels.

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
 const structureFigures={'hierarchical-clustering':linkageProof,}
