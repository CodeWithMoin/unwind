// ISL Default data, the seven points from exercise 9.3 and illustrative
// points around the circle from exercise 9.2. See qa/course-classification.py.
const {a,b}=require('../isl/isl-4.cjs').lessons[0].run(1500,9)
const svm=require('../isl/isl-9.cjs').lessons
const data={
 logit:[a,b],
 // Count, means then maximum-likelihood SDs, in thousands of dollars.
 groups:[
  [9667,.8039437502311885,33.56616662533987,.4564526249039105,13.317562379493868],
  [333,1.7478216896116272,32.08914712445829,.3407540105385448,13.783478466911072]
 ],
 dots:svm[0].run(.75,0).rows.map(({x,y,label})=>[x,y,label]),
 rings:svm[2].run(.7,0).points,
 models:[0,1,2,3].map(i=>{
  const {weights,b,gamma}=svm[2].run(.7,i)
  return {weights,b,gamma}
 })
}

function calculate({logit:[a,b],groups,dots,rings,models}){
 const normal=(x,m,s)=>Math.exp(-.5*((x-m)/s)**2)/(s*Math.sqrt(2*Math.PI))
 function logistic(balance,cost=4){
  const z=a+b*balance/1000,p=1/(1+Math.exp(-z))
  return {z,p,cutoff:1/(1+cost),alert:1-p,skip:p*cost}
 }
 function bayes(balance,income=30){
  const parts=groups.map(([count,mx,my,sx,sy])=>[count/10000,normal(balance/1000,mx,sx),normal(income,my,sy)])
  const ratios=parts[1].map((v,i)=>v/parts[0][i])
  const odds=ratios.reduce((v,w)=>v*w)
  return {parts,ratios,odds,p:odds/(1+odds)}
 }
 function neighbors(x,k=3){
  const rows=dots.map(([u,v,label],i)=>({u,v,label,id:i+1,d:Math.hypot(x-u,2.6-v)}))
  // Floating-point noise should not decide which equally distant row votes.
  rows.sort((a,b)=>Math.abs(a.d-b.d)<1e-10?a.id-b.id:a.d-b.d)
  const chosen=rows.slice(0,k)
  const red=chosen.filter(r=>r.label===1).length
  const tie=k<rows.length&&Math.abs(rows[k-1].d-rows[k].d)<1e-10
  return {rows,red,blue:k-red,tie}
 }
 function kernel(x,setting=1){
  const {weights,b,gamma}=models[setting]
  const predict=(x,y)=>rings.reduce((sum,[u,v],i)=>sum+weights[i]*Math.exp(-gamma*((x-u)**2+(y-v)**2)),b)
  const score=predict(x,2)
  const correct=rings.filter(([x,y],i)=>(predict(x,y)>0)===(i<9)).length
  return {score,correct,gamma,weights,predict,support:weights.filter(w=>w!==0).length}
 }
 return {logistic,bayes,neighbors,kernel,rings}
}

function examples({fmt,pc},calc){
 const red='#ad351e',blue='#2659a0',ink='#23241f'
 const money=v=>'$'+v.toLocaleString('en-US')
 const source=text=>'<div class="paySource">ISL · '+text+'</div>'
 const svg=(label,inside)=>`<svg viewBox="0 0 340 178" role="img" aria-label="${label}">${inside}</svg>`
 const dot=(x,y,r,c,edge='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${edge}" stroke-width="1.5"/>`
 const line=(x,y,u,v,c=ink,dash='')=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="1.3" stroke-dasharray="${dash}"/>`
 const text=(x,y,t,anchor='start',c=ink)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${c}">${t}</text>`
 const cross=(x,y)=>line(x-5,y-5,x+5,y+5)+line(x+5,y-5,x-5,y+5)
 function logistic(v,cost=4){
  const {z,p,cutoff,alert,skip}=calc.logistic(v,cost)
  const X=v=>54+.108*v,Y=p=>146-p*120
  const d=Array.from({length:101},(_,i)=>(i?'L':'M')+X(25*i)+' '+fmt(Y(calc.logistic(25*i).p))).join('')
  const chart=svg('The S curve maps card balance to default probability. '+pc(p)+' at '+money(v)+'. Cutoff '+pc(cutoff)+'.',
   line(54,26,54,146)+line(54,146,324,146)+
   text(48,31,'100%','end')+text(48,150,'0%','end')+text(54,168,'$0')+text(324,168,'$2,500','end')+
   text(177,168,'Balance','middle')+text(62,23,'Default probability')+
   line(54,Y(cutoff),324,Y(cutoff),red,'4 3')+text(61,Y(cutoff)-6,pc(cutoff)+' cutoff','start',red)+
   `<path d="${d}" fill="none" stroke="${blue}" stroke-width="3"/>`+
   line(X(v),146,X(v),Y(p),ink,'2 2')+dot(X(v),Y(p),5,ink,'white'))
  return [source('Default · 10,000 simulated cards')+chart+
    `<div class="mathStep"><span>Score ${fmt(z,2)}</span><b>Probability ${fmt(100*p,2)}%</b></div>`,
    (alert<=skip?'Flag':'Skip')+' · expected cost '+fmt(alert,3)+' to flag vs '+fmt(skip,3)+' to skip.',
    'A false alarm costs 1. A missed default costs '+cost+'. Changing costs moves the cutoff. The probability stays put.']
 }
 function neighbors(x,k=3){
  const {rows,red:r,blue:b,tie}=calc.neighbors(x,k)
  const X=u=>25+43*(u-1),Y=v=>151-43*(v-1)
  const lead=rows.slice(0,k)
  const plot=svg('Query at ('+x+', 2.6). Neighbors in order '+lead.map(row=>row.id).join(', ')+'.',
   line(X(1),Y(2.6),X(4),Y(2.6),'#aaa79e','3 3')+
   [1,2,3,4].map(i=>text(X(i),174,i,'middle')).join('')+
   lead.map(({u,v})=>line(X(x),Y(2.6),X(u),Y(v))).join('')+
   rows.map(({u,v,id,label},i)=>dot(X(u),Y(v),10,label>0?red:blue,i<k?ink:'none')+text(X(u),Y(v)+4,id,'middle','white')).join('')+
   cross(X(x),Y(2.6))+text(184,25,'× Query at y = 2.6')+text(184,50,'ID · distance')+
   rows.slice(0,5).map(({id,d,label},i)=>text(184,72+i*22,(i<k?'✓ ':'   ')+id+' · '+d.toFixed(2)+(label>0?' red':' blue'),'start',label>0?red:blue)).join(''))
  return [source('Exercise 9.3 · seven labeled points')+plot,
    'Vote · '+r+' red, '+b+' blue. Predict '+(r>b?'red.':'blue.'),
    'The lines connect the '+k+' closest '+(k===1?'point':'points')+' to ×. '+(tie?'A tie at the cutoff goes to the smaller ID.':'Move × horizontally and watch the distance order change.')]
 }
 function bayes(v,income=30){
  const {ratios:[prior,balanceFactor,incomeFactor],odds,p}=calc.bayes(v,income)
  const probability=odds=>odds/(1+odds)
  const row=(label,amount)=>`<div class="rateRow"><div><span>${label}</span><b>${fmt(100*amount,2)}%</b></div><div class="foundationRail"><i style="width:${100*amount}%"></i></div></div>`
  const factor=n=>String(fmt(n,3))
  return [source('Default · 10,000 simulated cards')+
   row('Before any clues',probability(prior))+row('After balance',probability(prior*balanceFactor))+row('After income',p)+
   `<div class="mathSum">Odds · ${fmt(prior,4)} × ${factor(balanceFactor)} × ${factor(incomeFactor)} ≈ <b>${fmt(odds,4)}</b></div>`,
   'Odds to probability · '+fmt(odds,4)+' / '+fmt(1+odds,4)+' ≈ '+fmt(100*p,2)+'%. Income '+(incomeFactor>1?'raises':'lowers')+' this estimate.',
   'Each factor compares the height of two bell curves, default divided by no default. Above 1 favors default. Below 1 favors repayment.']
 }
 // Resolve a 156 by 156 grid once per fitted model. Each colored row is
 // encoded as runs. Moving the probe only recomputes its exact score.
 const fields=[]
 function field(index,predict){
  if(fields[index])return fields[index]
  const spans=[]
  for(let j=0;j<156;j++){
   let start=-1
   for(let i=0;i<=156;i++){
    const positive=i<156&&predict(-4+(i+.5)/26,5-(j+.5)/26)>0
    if(positive&&start===-1)start=i
    if(!positive&&start!==-1){
     spans.push('M'+(8+start)+' '+(11+j)+'h'+(i-start)+'v1H'+(8+start)+'Z')
     start=-1
    }
   }
  }
  return fields[index]=`<rect x="8" y="11" width="156" height="156" fill="#d8e5f5"/><path d="${spans.join('')}" fill="#f9d1c6" shape-rendering="crispEdges"/>`
 }
 function svm(setting){
  const {score,gamma,weights,support,correct,predict}=calc.kernel(.7,setting)
  const X=u=>8+(u+4)*26,Y=v=>11+(5-v)*26
  const chart=svg('Pre-fitted SVM at gamma '+gamma+'. Background shows predicted classes. '+support+' support vectors.',
   field(setting,predict)+calc.rings.map(([u,v],i)=>dot(X(u),Y(v),3.4,i<9?red:blue)+
    (weights[i]!==0?dot(X(u),Y(v),5.6,'none',ink):'')).join('')+
   cross(X(.7),Y(2))+text(179,30,'× Probe at (0.7, 2)')+
   text(179,56,'Score '+fmt(score,3))+text(179,82,'Predict '+(score>0?'red':'blue'),'start',score>0?red:blue)+
   text(179,116,support+' support vectors')+text(179,138,'outlined in black'))
  return [source('Exercise 9.2 · illustrative points · C = 2')+chart,
   'Training · '+correct+' of 21 correct. '+(score>0?'The probe lands inside the red region.':'The probe lands in blue.'),
   'Positive score means red, negative means blue. '+(setting===0?'The reach is so wide that the inner group disappears.':'Higher γ shortens each point’s reach. Watch the sign at ×.')]
 }
 return {
  'logistic-regression':['Card balance',0,2500,25,750,1800,money,logistic,
    ['At $1,800, what if a miss costs just 1?',['Flag','Skip'],1,1800,'The cutoff rises to 50%. The same 32% estimate is now below it.',1],
    ['Cost of a miss',[1,4,9],4]],
  'nearest-neighbors':['Query x',1,4,.1,1,3.2,'',neighbors,
    ['Keep x = 3.2 and switch from three votes to one. Which color wins now?',['Blue','Red'],0,3.2,'Point 6 is closest at distance 0.89. The next two points are red, so three votes reverse the call.',1],
    ['Neighbors K',[1,3,5],3]],
  'gaussian-naive-bayes':['Card balance',1000,2500,25,1000,1800,money,bayes,
    ['At $2,000 balance and $60k income, does the estimate clear 50%?',['Yes','No'],1,2000,'The income factor brings the estimate down to 49.2%. Compare the very same balance at $30k income.',60],
    ['Income in $1,000s',[15,30,60],30]],
  'kernel-svm':['Kernel γ',0,3,1,0,1,i=>String([.03,.2,1,5][i]),svm,
    ['Going from γ = 0.2 to 1, does × stay red?',['Yes','No'],1,2,'The score flips from +0.056 to −0.106. Both models still classify all 21 training examples correctly.']]
 }
}
module.exports={data,calculate,examples}
