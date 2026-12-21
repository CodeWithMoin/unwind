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

 function boostProof([n,mean,one],stage){
  const source=[
   'Hitters · Sum of half squared errors in this leaf, compared with no update. Negative means less loss. The dashed line marks zero change in loss.',
   'Hitters · Blue adds the penalty λ × (change in log pay)² / 2. The dot minimizes the total cost. The learning rate comes afterwards.',
   'Illustrative Carseats example · One Newton update, penalty 1, learning rate 1. Each store starts at score 0, which means 50%.'
  ][stage]
  const G=-n*mean
  const step=v=>stage===0?(v===-.825?mean:v===-1.543?one:v):-G/(n+v)
  const cost=(d,k)=>d*G+(n+k)*d*d/2
  function draw(v){
   if(stage===2){
    return figureSvg(132,Array.from({length:4},(_,i)=>{
     const x=45+90*i,a=i<v
     return labelAt(x,16,'Store '+(i+1))+spot(x,46,colors[a?0:1],19)+
      `<text x="${x}" y="52" text-anchor="middle" fill="white">${a?'Yes':'No'}</text>`+
      labelAt(x,89,a?'+0.5':'−0.5')
    }).join('')+labelAt(180,121,'Total pull = '+(v-2)))
   }
   const k=stage?v:0,d=step(v)
   const x=z=>26+308*(1+z/1.6),y=c=>stage?57-c*10:39-c*23
   const path=a=>Array.from({length:161},(_,i)=>i/100-1.6)
    .filter(z=>!stage||cost(z,a)<5).map(z=>[x(z),y(cost(z,a))])
   const yy=y(cost(d,k))
   if(stage)return `<div class="proofKey"><span>With penalty</span><span>Loss alone</span></div>`+
    figureSvg(132,trace(path(0),colors[1],true)+trace(path(k),colors[0])+
     spot(x(d),yy,colors[0],6)+labelAt(26,124,'−1.6')+labelAt(180,124,'Change in log pay')+labelAt(334,124,'0'))
   return figureSvg(170,trace([[26,y(0)],[334,y(0)]],colors[1],true)+trace(path(0),colors[0])+
    spot(x(d),yy,colors[0],6)+labelAt(26,19,'Loss change','start')+labelAt(334,19,'0','end')+
    labelAt(26,158,'−1.6')+labelAt(180,158,'Change in log pay')+labelAt(334,158,'0'))
  }
  function render(v){
   if(!stage){
    const d=step(v)
    return {display:number(d,3),values:[['Player 1 gap',number(one-d,3)],['Mean gap',number(mean-d,3)],['Loss change',number(cost(d,0),3)]],
     hint:d===one?'Player 1 is right on target. The average player still needs a positive adjustment. Try Fit the group.':
      d===mean?'The signed gaps cancel. We still predict too much pay for player 1.':(d<mean?'Move right.':'Move left.')+' The leaf wants an average gap of zero.'}
   }
   if(stage===1){
    const d=step(v)
    return {display:v,values:[['No penalty',number(mean,3)],['Best change',number(d,3)],['At rate ½',number(d/2,3)]],
     hint:`The 11 gaps add to −${number(G,3)}.\n−${number(G,3)} ÷ (11 + ${v}) ≈ ${number(d,3)}. ${v===11?'Matching the penalty to the group size halves the step.':'Only the denominator grows with the penalty.'}`}
   }
   const delta=(v-2)/2,p=1/(1+Math.exp(-delta))
   return {display:v+' of 4',values:[['Observed',percent(v/4)],['Score step',number(delta,2)],['New chance',percent(p,2)]],
    hint:`Score = 0 + (${v-2}) ÷ (1 + 1) = ${number(delta,2)}.\nSigmoid(${number(delta,2)}) ≈ ${percent(p,2)}.\nEach Yes adds 0.5 and each No subtracts 0.5. Divide by 2 because the curve contributes 4 × 0.25 and the penalty adds 1.`}
  }
  return {source,draw,render,duration:stage===2?2900:null}
 }

 function shuffleProof({moves,counts},stage){
  const source=[
   'Hitters · Five trees stay fixed. The dot shows player 1’s prediction in log pay. The dashed line marks their actual pay.',
   'Rows are players, columns are donors. Red marks the latest shift. Start with everyone’s own years. MSE means mean squared error.',
   'Each bar covers 0.05 of mean squared log error. Both rows use the same height scale. Colored bars count scores at or above the cutoff.'
  ][stage]
  const losses=moves.map((_,shift)=>total(moves.map((row,i)=>row[(shift+i)%8][3]))/8)
  const average=total(losses)/8
  const small=counts.map((_,i)=>losses.filter(n=>Math.floor(n*20)===i).length)
  function draw(v){
   if(!stage){
    const x=t=>26+44*t,y=a=>107-(a-5.4)*64
    return figureSvg(158,trace([[15,y(moves[0][0][2])],[345,y(moves[0][0][2])]],colors[1],true)+
     moves[0].map(([years,p],i)=>spot(x(i),y(p),i+1===v?colors[0]:'#98978c',i+1===v?8:5)+labelAt(x(i),128,i+1)).join('')+
     labelAt(14,18,'Predicted log pay','start')+labelAt(15,48,'Actual','start')+labelAt(179,153,'Donor number'))
   }
   if(stage===1){
    const X=i=>52+21*i,Y=i=>35+i*20
    return figureSvg(196,moves.map((row,i)=>labelAt(X(i),15,i+1)+labelAt(25,Y(i)+5,i+1)+row.map((_,j)=>{
     const shift=(j-i+8)%8
     return `<rect class="loanCell" data-on="${shift<v?1:0}" x="${X(j)-9}" y="${Y(i)-9}" width="18" height="18" rx="2" fill="${shift===v-1?colors[1]:shift<v?colors[0]:'#e5e3db'}"/>`
    }).join('')).join('')+labelAt(293,53,'Donor '+v)+labelAt(293,80,'↓')+labelAt(293,106,'Player 1')+labelAt(293,132,moves[0][v-1][0]+' years'))
   }
   const X=i=>26+11*i
   return figureSvg(184,[small,counts].map((dist,k)=>{
    const y=76+k*79
    return labelAt(12,y-60,k?'All 40,320 permutations':'Eight shifts','start')+
     dist.slice(0,28).map((amount,i)=>{
      const h=amount/(k?40320:8)*174
      return `<rect x="${X(i)+1}" width="9" height="${h}" y="${y-h}" fill="${i>=Math.round(v*20)?colors[k]:'#c7c4b6'}"/>`
     }).join('')+trace([[26,y],[334,y]],'#b7b5aa')+trace([[X(v*20),y-49],[X(v*20),y+2]],'currentColor',true)
   }).join('')+labelAt(26,178,'0')+labelAt(180,178,'Error')+labelAt(334,178,'1.40'))
  }
  function render(v){
   if(!stage){
    const [years,p,a,loss]=moves[0][v-1]
    return {display:'Player '+v,values:[['Years',years],['Prediction',number(p,3)],['Actual',number(a,3)]],
     hint:`Squared gap ≈ ${number(loss,3)}. ${loss===moves[0][0][3]?'Player 1 takes the original branches. Try player 4.':'This prediction improved. What happened to the other seven players?'}`}
   }
   if(stage===1){
    const current=total(losses.slice(0,v))/v
    return {display:v+' of 8',values:[['Pairs',v*8+' / 64'],['Latest MSE',number(losses[v-1],3)],['Mean MSE',number(current,3)]],
     hint:v===8?`Every pair appears once. Averaging over all 40,320 shuffles also gives ${number(average,3)}. Subtract the original ${number(losses[0],3)} to get importance ${number(average-losses[0],3)}.`:
      `Each player has tried ${v} of 8 donors. The mean so far can still move. MSE is the average squared gap.`}
   }
   const i=Math.round(20*v),a=total(small.slice(i)),b=total(counts.slice(i))
   return {display:number(v,2),values:[['Eight shifts',percent(a/8,2)],['All permutations',percent(b/40320,2)]],
    hint:`${a} of 8 shifts and ${number(b)} of 40,320 permutations reach ${number(v,2)}. ${a*5040===b?'They agree here. Try 1.00.':'The mean uses individual pairs. Crossing a cutoff depends on which eight pairs occur together.'}`}
  }
  return {source,draw,render,duration:stage<2?3600:null}
 }
 const ensembleFigures={'model-interpretation':shuffleProof,'gradient-boosting':boostProof,'random-forests':forestProof,'decision-trees':giniProof,}
