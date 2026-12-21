// Calculations on held-out predictions and controlled sampling examples.

 function selectionProof(_,stage){
  const source=[
   'Thought experiment · Each row is one possible validation result. The fresh test score is an expectation over many tests.',
   'Illustration · Dashed line at 90% shows the true accuracy. Blue shows the expected winning validation score.',
   'Each model still gets 88% or 92% equally often. “Above mid” compares the higher score to the midpoint of that row.'
  ][stage]
  const pairs=[[88,88],[88,92],[92,88],[92,92]]
  const bonus=v=>stage===1?v/2:2*(1-v/100)
  function draw(v){
   if(!stage)return `<table class="proofLedger"><thead><tr><th>Case</th><th>A</th><th>B</th><th>Keep</th></tr></thead><tbody>${pairs.map(([a,b],i)=>
    `<tr><th>${i+1}</th><td>${a}%</td><td>${b}%</td><td class="${i<v?'emphasis':''}">${i<v?Math.max(a,b)+'%':'—'}</td></tr>`).join('')}</tbody></table>`
   if(stage===1){
    const x=s=>33+s*29,y=s=>119-17*s
    return figureSvg(155,trace([[33,y(0)],[323,y(0)]],colors[1],true)+trace([[33,y(0)],[323,y(5)]],colors[0])+
     spot(x(v),y(bonus(v)),colors[0],6)+labelAt(30,19,'Winner’s accuracy','start')+labelAt(323,19,'95%')+labelAt(30,106,'90%')+
     labelAt(33,145,0)+labelAt(178,145,'Swing in points')+labelAt(323,145,10))
   }
   return `<table class="proofLedger"><thead><tr><th>A / B</th><th>Chance</th><th>Keep</th><th>Above mid</th></tr></thead><tbody>${pairs.map(([a,b])=>
    `<tr><th>${a} / ${b}</th><td>${number((a===b?v:100-v)/2,1)}%</td><td>${Math.max(a,b)}%</td><td class="${a!==b?'emphasis':''}">+${Math.abs(b-a)/2} pts</td></tr>`).join('')}</tbody></table>`
  }
  function render(v){
   if(!stage){
    const winners=pairs.slice(0,v).map(([a,b])=>Math.max(a,b))
    return {display:v+' of 4',values:[['Validation',number(total(winners)/v,2)+'%'],['Test avg.','90%']],
     hint:v===4?'The higher validation score averages (88 + 92 + 92 + 92) ÷ 4 = 91%. Either choice still averages 90% on fresh data.':'Keep including cases. Only one of the four gives 88% to both models.'}
   }
   const b=bonus(v)
   const hint=stage===1?
    `${90-v}% vs ${90+v}% gives a ${2*v}-point gap. ${v?'Half the cases have that gap, and half are ties. Average upward bias = '+v+' ÷ 2.':'There is no room to win by luck.'}`:
    `92 beats the midpoint of 90 by 2 points. The scores differ ${100-v}% of the time. The average bias is 2 × ${number((100-v)/100,2)} = ${number(b,2)} points. ${v===100?'The scores always tie here.':'Use untouched data to grade the chosen model.'}`
   return {display:stage===1?'±'+v+' pts':v+'%',values:[['Bias (pts)',number(b,2)],['Validation',number(90+b,2)+'%'],['Test avg.','90%']],hint}
  }
  return {source,draw,render,duration:stage?null:3000}
 }
 const evaluationFigures={'cross-validation-and-tuning':selectionProof,}
