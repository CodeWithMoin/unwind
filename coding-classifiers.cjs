// JavaScript counterparts of the small worked cases in practice/catalog.json.
// Keep the individual contributions so learners can inspect each operation.
function calculate(){
 function gradient(mode,w,l2){
  const X=mode===0?[[1,2],[2,0]]:[[1000]],y=mode===0?[1,0]:[mode===1?0:1]
  const weights=mode===0?[w,0]:[w],n=X.length
  const rows=X.map((x,i)=>{
   const z=x[0]*w,s=y[i]?1:-1,m=s*z,t=Math.exp(-Math.abs(m))
   const loss=Math.max(-m,0)+Math.log1p(t)
   const error=-s*(m>=0?t:1)/(1+t)
   return {x,y:y[i],z,p:z<0?t/(1+t):1/(1+t),loss,error,part:x.map(v=>v*error)}
  })
  const avg=f=>rows.reduce((a,r)=>a+f(r),0)/n
  return {X,y,weights,rows,loss:avg(r=>r.loss)+l2*w*w/2,dw:weights.map((v,j)=>avg(r=>r.part[j])+l2*v),db:avg(r=>r.error)}
 }
 function tree(mode,min){
  const [x,y]=[[[3,1,1,2],[1,0,0,1]],[[1,1],[0,1]],[[1,2,3],[0,1,0]]][mode]
  const rows=x.map((v,i)=>({v,y:y[i]})).sort((a,b)=>a.v-b.v)
  const impurity=group=>{
   const p=group.filter(r=>r.y).length/group.length
   return 2*p*(1-p)
  }
  const parent=impurity(rows)
  const cuts=rows.slice(0,-1).map(({v},i)=>{
   const left=rows.slice(0,i+1),right=rows.slice(i+1)
   const pair=[impurity(left),impurity(right)]
   const child=(left.length*pair[0]+right.length*pair[1])/rows.length
   const invalid=v===right[0].v?'Same x':Math.min(left.length,right.length)<min?'Too small':''
   return {v,i,left,right,pair,child,gain:invalid?null:parent-child,invalid}
  })
  const best=cuts.reduce((win,c)=>c.gain>0&&(!win||c.gain>win.gain+1e-12)?c:win,null)
  return {x,y,rows,parent,cuts,best}
 }
 function threshold(capacity,fp,fn){
  const y=[1,0,1],scores=[8,7,7]
  const cuts=[Infinity,8,7].map(cut=>{
   const rows=scores.map((score,i)=>{
    const flag=score>=cut
    const cost=flag&&!y[i]?fp:!flag&&y[i]?fn:0
    return {flag,score,y:y[i],cost}
   })
   const reviews=rows.filter(r=>r.flag).length
   return {cut,rows,reviews,cost:rows.reduce((n,r)=>n+r.cost,0),can:reviews<=capacity}
  })
  const best=cuts.reduce((a,r)=>r.can&&r.cost<a.cost?r:a)
  return {y,scores,cuts,best}
 }
 return {gradient,tree,threshold}
}
function run(ui,calc){
 const {exercise,table,stats,group,range,fmt}=ui
 const row=content=>`<div class="runCalculation">${content}</div>`
 const signed=x=>x<0?'−'+fmt(-x):fmt(x)
 exercise('logistic-gradient',{mode:0,w:0,l2:0,step:0},
  group('mode','Batch',['Two rows','Label 0 · x=1000','Label 1 · x=1000'])+
  '<div class="runPair">'+range('w','First weight',-2,2,0.1)+range('l2','L2 penalty',0,1,0.1)+'</div>'+
  group('step','Gradient calculation',['1. Predict','2. Multiply','3. Average']),
  ({mode,w,l2,step})=>{
   const {rows,dw,db,loss}=calc.gradient(mode,w,l2)
   const probs=rows.map(r=>[r.x.join(', '),r.y,fmt(r.z),fmt(r.p),signed(r.error)])
   const mult=rows.map(r=>[r.x.join(', '),signed(r.error),...r.part.map(signed)])
   const list=step===0?table(['Inputs','Label','Score','Chance','Error'],probs,'Probabilities and signed errors'):
    table(['Inputs','Error','× first',...(mode?[]:['× second'])],mult,'Each row’s contribution to the gradient')
   const contributions=rows.map(r=>'('+signed(r.part[0])+')').join(' + ')
   const lossParts=rows.map(r=>fmt(r.loss)).join(' + ')
   const explanation=[
    'Score = first input × first weight. The sigmoid turns this into a chance of label 1. Error here means chance minus label.',
    'Multiply each error by each input. A large input gives the same error more influence over that weight.',
    'Average each column, then add L2 × weight to its gradient. The intercept gets just the average error.'
   ][step]
   const result=step===2?row(`First weight · (${contributions}) / ${rows.length} + ${fmt(l2*w)} ≈ <b>${signed(dw[0])}</b><br>Loss · (${lossParts}) / ${rows.length} + ${fmt(l2*w*w/2)} ≈ <b>${fmt(loss)}</b>`)+
    stats([['First',signed(dw[0])],...(mode?[]:[['Second',signed(dw[1])]]),['Intercept',signed(db)]]):''
   const note=mode?`Score ${fmt(rows[0].z)}, loss ${fmt(loss)} including the penalty. Compute the tiny tail exp(−|score|) to avoid overflow. Displayed probabilities can round to 0 or 1.${w===0?' Move the weight to 1 to test a score of 1000.':''}`:
    w===0?['The two errors cancel. That only tells us there’s no push on the intercept. Do they cancel after multiplying by the inputs?',
     'The first input produces −0.5 and 1. The second produces −1 and 0. Neither pair cancels.',
     'To reduce loss, step against the gradient. Lower the first weight and raise the second. The intercept stays put on this step.'][step]:
     `The first gradient is ${signed(dw[0])}. ${dw[0]===0?'No first-weight change this step.':'A small step would '+(dw[0]>0?'lower':'raise')+' the first weight.'} The second weight stays at zero in this experiment.`
   return ['<p class="runRule">'+explanation+'</p>'+list+result,note,step<2?['Multiply each error →','Average the rows →'][step]:mode?'Return to two rows':'Test a score of 1000 →']
  },s=>s.step<2?{step:s.step+1}:s.mode?{mode:0,w:0,step:0,l2:0}:{mode:1,w:1,l2:0,step:2})
 exercise('best-split',{mode:0,min:1,pos:1},
  group('mode','Dataset',['Four rows','Same input','Equal gains'])+
  range('min','Minimum rows per side',1,3,1)+
  group('pos','Cut position',['After 1st','After 2nd','After 3rd']),
  ({mode,min,pos})=>{
   const {parent,cuts,rows,best}=calc.tree(mode,min)
   const cut=cuts[pos]
   const strip=rows.map(({v,y},i)=>`<div class="${!cut||cut.invalid?'no':i<=pos?'left':'right'}">x = ${v}<b>Label ${y}</b></div>${i===pos&&cut?'<i></i>':''}`).join('')
   const candidates=cuts.map(c=>[c.i===pos?`<span class="current">${c.i+1}</span>`:c.i+1,c.v,c.invalid||fmt(c.child),c.invalid?'—':fmt(c.gain),c===best?'<span class="winner">Best</span>':c.invalid?'Skip':'Valid'])
   const reason=!cut?'There are too few rows for a cut here. Pick an earlier position.':cut.invalid==='Same x'?
    'The dashed line splits equal inputs. A rule based only on x must send them to the same side.':cut.invalid?
    'One side has fewer rows than your minimum. Skip this cut.':
    `Gini measures how mixed the labels are. Weight each side by its size. (${cut.left.length} × ${fmt(cut.pair[0])} + ${cut.right.length} × ${fmt(cut.pair[1])}) / ${rows.length} ≈ ${fmt(cut.child)}. Gain ≈ ${fmt(parent)} − ${fmt(cut.child)} = ${fmt(cut.gain)}. Values rounded.`
   const note=!best?'No permitted cut improves the score. Return None.':mode===2?
    'Both cuts gain the same amount. Use the smaller threshold, x ≤ 1. Scanning from left to right keeps this tie rule simple.':
    'The cut at x ≤ 1 makes two pure groups. Sort once, then keep running label counts so each candidate needs only a few operations.'
   return [`<p class="runRule compact">Leave at least ${min} ${min===1?'row':'rows'} on each side. Equal x values always stay together.</p><div class="runTokens">${strip}</div>`+table(['After row','x ≤','Child Gini','Gain','Choice'],candidates,'Candidate positions')+row(reason),note,best&&best.i!==pos?'Show best cut →':'Change the rows →']
  },s=>{const b=calc.tree(s.mode,s.min).best;return b&&b.i!==s.pos?{pos:b.i}:{mode:(s.mode+1)%3,min:1,pos:0}})
 exercise('choose-threshold',{cap:2,fp:1,fn:4,rule:1},
  range('cap','Review slots',0,3,1)+'<div class="runPair">'+range('fp','False alarm cost',0,6,1)+range('fn','Miss cost',0,6,1)+'</div>'+
  group('rule','Rule to inspect',['Flag none','Score ≥ 8','Score ≥ 7']),
  ({cap,fp,fn,rule})=>{
   const {cuts,best}=calc.threshold(cap,fp,fn),c=cuts[rule]
   const strip=c.rows.map(r=>`<div class="${r.flag?'left':'no'}"><small>Score ${r.score}</small>${r.y?'Positive':'Negative'}<b>${r.flag?'Review':'Skip'}</b><small>Cost ${r.cost}</small></div>`).join('')
   const name=r=>r.reviews?'≥ '+r.cut:'None'
   const choices=cuts.map(r=>[r===c?`<span class="current">${name(r)}</span>`:name(r),r.reviews,r.rows.filter(z=>z.flag&&!z.y).length,r.rows.filter(z=>!z.flag&&z.y).length,r.cost,r===best?'<span class="winner">Best</span>':r.can?'Fits':'Over limit'])
   const why=!c.can?'This rule exceeds capacity.':c===best?'This is the cheapest feasible rule, using fewer reviews to break a tie.':'Another rule costs less or uses fewer slots at the same cost.'
   const note=`${why} ${cap===2?'One slot stays empty even if we choose ≥ 8. Both 7s must move together.':cap===0?'Use +∞ as the cutoff to flag nobody.':'Flagging a negative costs '+fp+'. Skipping a positive costs '+fn+'.'}`
   return [`<div class="runTokens">${strip}</div><p class="runRule compact">Cost = false alarms × ${fp} + misses × ${fn}</p>`+table(['Rule','Slots','False alarms','Misses','Cost','Fits?'],choices,'Cost of each cutoff'),note,c===best?'Try '+(cap===3?2:3)+' slots →':'Show best rule →']
  },s=>{const {cuts,best}=calc.threshold(s.cap,s.fp,s.fn);return cuts[s.rule]===best?{cap:s.cap===3?2:3}:{rule:cuts.indexOf(best)}})
}
module.exports={calculate,run}
