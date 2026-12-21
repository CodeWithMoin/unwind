// Tree model demonstrations for the guided theory boards.

 function giniProof(cuts,stage){
  const g=p=>2*p*(1-p),before=g(164/400)
  const real=before-(71*g(52/71)+329*g(112/329))/400
  const source=[
   'Carseats · Change the mix, then return to the observed 164 high sellers. Red rows count as disagreements.',
   'Carseats · Add both weighted scores to get the new Gini. We round after adding.',
   'Hypothetical split · Same 164 high sellers and 236 others. The dashed line marks the real $95 price cut’s gain.'
  ][stage]
  function split(v){
   const [n,h]=stage===1?cuts[(v-65)/5]:[v,v]
   const sides=[[n,h],[400-n,164-h]].map(([size,yes])=>({size,yes,p:yes/size,cost:size*g(yes/size)/400}))
   const after=sides[0].cost+sides[1].cost
   return {sides,after,gain:before-after}
  }
  function draw(v){
   if(!stage){
    const p=v/400,q=1-p
    return figureSvg(145,labelAt(4,16,'First → second','start')+labelAt(355,16,'Chance','end')+
     [p*p,p*q,q*p,q*q].map((a,i)=>{
      const y=40+i*31
      return labelAt(4,y+5,['High → High','High → Other','Other → High','Other → Other'][i],'start')+
       `<rect x="139" width="135" y="${y-7}" height="14" fill="#eae8de"/><rect x="139" width="${135*a}" y="${y-7}" height="14" fill="${i===1||i===2?colors[1]:colors[0]}"/>`+labelAt(355,y+5,percent(a,2),'end')
     }).join(''))
   }
   const {sides,gain}=split(v)
   if(stage===1)return `<table class="proofLedger"><thead><tr><th>Price</th><th>High</th><th>Gini</th><th>Weight × Gini</th></tr></thead><tbody>${sides.map(({size,yes,p,cost},i)=>`<tr><th>${i?'≥':'&lt;'} $${v}</th><td>${yes}/${size}</td><td>${number(g(p),3)}</td><td class="emphasis">${number(cost,4)}</td></tr>`).join('')}</tbody></table>
    <div class="proofSum">${sides[0].size} + ${sides[1].size} = 400 stores</div><div class="penaltyBar"><i style="width:${sides[0].size/4}%"></i><i style="width:${sides[1].size/4}%"></i></div><div class="proofKey"><span>Below $${v}</span><span>$${v} or more</span></div>`
   const x=a=>24+305*(a-1)/163,y=b=>131-b*210
   return figureSvg(162,labelAt(6,19,'Gini gain','start')+labelAt(350,19,number(before,4),'end')+
    trace([[24,y(real)],[329,y(real)]],colors[1],true)+labelAt(38,y(real)-8,'$95 cut','start')+
    trace(Array.from({length:164},(_,i)=>[x(1+i),y(split(i+1).gain)]),colors[0])+spot(x(v),y(gain),colors[0],6)+
    labelAt(24,155,1)+labelAt(179,155,'Stores isolated')+labelAt(329,155,164))
  }
  function render(v){
   if(!stage){
    const p=v/400
    return {display:v+' of 400',values:[['High',percent(p,2)],['Other',percent(1-p,2)],['Gini',number(g(p),4)]],
     hint:!g(p)?'Every draw gives the same label. Try 200 high sellers.':percent(p*(1-p),2)+' in each order. Together, about '+percent(g(p),2)+' of pairs disagree. '+(v===200?'This is the most mixed a binary group can be.':'Try 200 to find the peak.')}
   }
   const {sides:[l,r],after,gain}=split(v)
   const values=[['All stores',number(before,4)],['Weighted',number(after,4)],['Gain',number(gain,4)]]
   const hint=stage===1?`(${l.size}/400 × ${number(g(l.p),5)}) + (${r.size}/400 × ${number(g(r.p),5)}) ≈ ${number(after,4)}.\n${v===95?'This cut wins among the 20 prices.':v===65?'Six of seven are high sellers, but only seven stores go left.':'Compare the gain at $95.'}`:
    `The first group has zero impurity. ${r.yes} of the remaining ${r.size} stores are high sellers. ${v===164?'Both groups are now pure.':gain<real?'The $95 split still wins.':'This imagined rule beats the $95 split.'}`
   return {display:stage===1?'$'+v:v+' of 164',values,hint}
  }
  return {source,draw,render}
 }

 function forestProof(_,stage){
  const variance=(t,rho)=>rho+(1-rho)/t
  const source=[
   'Illustration · Blue shows each tree’s error variance (how much it varies) of 1. Red shows covariance (how much two errors move together) of 0.20.',
   'Illustration · At one fixed input, variance measures how much predictions vary if we retrain. The dashed line marks the 20% that averaging cannot remove here.',
   'Illustration · The dashed forest has variance 1 per tree and correlation 0.20. Lower forest variance wins here. Both forests average 10 trees and have equal bias.'
  ][stage]
  function draw(v){
   if(!stage){
    const cells=Array.from({length:v*v},(_,i)=>{
     const x=i%v,y=Math.floor(i/v),d=144/v,diag=x===y
     return `<rect x="${2+x*d}" y="${6+y*d}" width="${d-1.5}" height="${d-1.5}" fill="${colors[diag?0:1]}" fill-opacity="${diag?1:.48}"/>`
    }).join('')
    return figureSvg(155,cells+labelAt(175,29,v+(v===1?' self-pair':' self-pairs'),'start')+labelAt(175,55,v+' × 1 = '+v,'start')+
     labelAt(175,99,(v*v-v)+' cross-pairs','start')+labelAt(175,125,(v*v-v)+' × 0.20 = '+number((v*v-v)*.2,1),'start'))
   }
   const x=t=>25+305*(t-1)/99,y=a=>132-109*a
   if(stage===1){
    return figureSvg(164,labelAt(23,15,'100%','start')+labelAt(332,100,'20% limit','end')+
     trace([[25,y(.2)],[330,y(.2)]],colors[1],true)+
     trace(Array.from({length:100},(_,i)=>[x(i+1),y(variance(i+1,.2))]),colors[0])+spot(x(v),y(variance(v,.2)),colors[0],6)+
     labelAt(25,153,'1')+labelAt(180,153,'Trees')+labelAt(330,153,'100'))
   }
   const cx=r=>25+305*r,cy=n=>140-80*n
   return `<div class="proofKey"><span>Blue forest</span><span>Fixed forest</span></div>`+figureSvg(174,
    labelAt(26,18,'Error variance','start')+labelAt(330,14,'1.50')+
    trace([[25,cy(.28)],[330,cy(.28)]],colors[1],true)+labelAt(330,cy(.28)-8,'0.28','end')+
    trace([[25,cy(.15)],[330,cy(1.5)]],colors[0])+spot(cx(v),cy(1.5*variance(10,v)),colors[0],6)+
    labelAt(25,162,'0')+labelAt(180,162,'Blue correlation')+labelAt(330,162,'1'))
  }
  function render(v){
   if(!stage){
    const sum=v+.2*v*(v-1)
    return {display:v,values:[['Squares',v*v],['Sum',number(sum,1)],['Variance',number(sum/(v*v),3)]],
     hint:`${number(sum,1)} ÷ ${v*v} = ${number(sum/(v*v),3)} after rounding. ${v===1?'Add another tree to see the first pair.':v+' choices for the first tree × '+(v-1)+' other trees. Count A with B and B with A separately.'}`}
   }
   if(stage===1)return {display:v,values:[['Shared',percent(.2)],['Shrinking',percent(.8/v)],['Total',percent(variance(v,.2))]],
    hint:`20% + (80% ÷ ${v}) ≈ ${percent(variance(v,.2))}. ${v<10?'Grow to 10 trees.':v===100?'Even a million trees would leave about 20%.':'Try 100. Notice how little the last few trees change.'}`}
   const blue=1.5*variance(10,v)
   return {display:number(v,2),values:[['Blue variance',number(blue,3)],['Fixed variance','0.280']],
    hint:`1.5 × (${number(v,2)} + ${number(1-v,2)} ÷ 10) = ${number(blue,4)}. ${blue<.28?'Blue wins despite noisier trees. Try 0.10.':'The fixed forest wins. Try 0.09 to flip the result.'}`}
  }
  return {source,draw,render}
 }
 const ensembleFigures={'random-forests':forestProof,'decision-trees':giniProof,}
