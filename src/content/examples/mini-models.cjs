// Reuse the exact Chapter 8 learners. No fit includes the eight validation players.
const [,,split,forest,boost]=require('../isl/isl-8.cjs').lessons.map(l=>l.run)
const data={split,forest,boost}
function calculate({split,forest,boost}){
 const runs=new Map()
 function tree(price,criterion='Gini'){
  return split(price,criterion==='Gini'?0:2)
 }
 function bag(n,mode='One random'){
  return forest(n,mode==='Both'?2:1)
 }
 function fit(rate){
  if(!runs.has(rate))runs.set(rate,boost(30,[.1,.25,.5,1].indexOf(rate)))
  return runs.get(rate)
 }
 function stage(n,rate=.5){
  const {history,base,actual,initialValidation,start}=fit(rate)
  const seq=[{train:start,validation:initialValidation,after:base},...history.slice(0,n)]
  return {seq,actual,last:seq[n],best:seq.reduce((i,h,j)=>h.validation<seq[i].validation?j:i,0)}
 }
 // For eight players, averaging over all seven other donors and the
 // original gives the exact expected loss under a uniform shuffle.
 function shuffle(offset,feature='Years'){
  const {history,base,heldOut}=fit(.5)
  const steps=history.slice(0,5)
  const column=feature==='Years'?0:1
  function trial(shift){
   const rows=heldOut.map((row,i)=>{
    const donor=(i+shift)%heldOut.length
    const input=row.slice()
    input[column]=heldOut[donor][column]
    const pred=steps.reduce((value,h)=>value+.5*(input[h.j]<h.cut?h.a:h.b),base)
    return {donor,original:row[column],replacement:input[column],pred,actual:Math.log(row[2])}
   })
   const loss=rows.reduce((s,r)=>s+(r.pred-r.actual)**2,0)/rows.length
   return {loss,rows}
  }
  const results=heldOut.map((_,i)=>trial(i))
  const baseline=results[0].loss
  const mean=results.reduce((s,r)=>s+r.loss,0)/results.length
  const chosen=results[offset]
  return {...chosen,baseline,mean,importance:mean-baseline,change:chosen.loss-baseline}
 }
 return {tree,bag,stage,shuffle}
}

function examples({fmt,pc},calc){
 const ink='#23241f',blue='#255c9f',red='#ad391e',gray='#69675e'
 const source=s=>'<div class="paySource">'+s+'</div>'
 const chart=(aria,h,s)=>`<svg viewBox="0 0 340 ${h}" role="img" aria-label="${aria}">${s}</svg>`
 const text=(x,y,s,c=ink,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${c}">${s}</text>`
 const line=(x,y,u,v,c=gray,w=1.5)=>`<path d="M${x} ${y}L${u} ${v}" fill="none" stroke="${c}" stroke-width="${w}"/>`
 const pair=(a,b)=>`<div class="mathStep"><span>${a}</span><b>${b}</b></div>`
 const signed=n=>(n<0?'−':n>0?'+':'')+Math.abs(n).toFixed(3)
 const fixed=n=>n.toFixed(3)
 function tree(price,criterion='Gini'){
  const {left,right,parent,after,gain,misses}=calc.tree(price,criterion)
  const leaf=(x,cond,g)=>{
   const c=g.guess==='Yes'?blue:red
   return text(x,82,cond)+text(x,106,g.positive+' / '+g.total+' high')+
     line(x-61,121,x+61,121,'#d7d3c8',7)+line(x-61,121,x-61+122*g.p,121,blue,7)+line(x,114,x,128,ink,1.4)+
     text(x,146,pc(g.p)+' → '+g.guess,c)
  }
  const label=g=>g.positive+' high out of '+g.total+', predict '+g.guess
  const diagram=chart('High sales in 164 of 400 stores. Below $'+price+': '+label(left)+'. At or above: '+label(right)+'.',158,
   text(170,18,'Before · 164 / 400 high → No')+text(170,40,'Price below $'+price+'?')+
   line(170,45,84,62)+line(170,45,256,62)+leaf(84,'Below $'+price,left)+leaf(256,'$'+price+' or more',right))
  const cuts=Array.from({length:20},(_,i)=>65+5*i)
  const gains=cuts.map(x=>calc.tree(x,criterion).gain)
  const peak=Math.max(...gains)
  const best=cuts[gains.indexOf(peak)]
  const comparison=chart('Gain for each of the 20 price cuts from $65 to $160. Best at $'+best+'.',59,
   gains.map((g,i)=>line(18+16*i,32,18+16*i,31-28*g/peak,cuts[i]===price?blue:'#aaa799',10)).join('')+
   text(4,54,'$65',gray,'start')+text(170,54,'Best gain at $'+best,ink)+text(336,54,'$160',gray,'end'))
  return [source('Carseats · high means more than 8,000 units sold')+diagram+
    pair('Training mistakes','164 → '+misses)+comparison,
   criterion+' drops from '+parent.loss.toFixed(4)+' to '+after.toFixed(4)+'. Gain '+(gain+1e-12).toFixed(4)+'.',
   (left.guess===right.guess?'Both leaves still say No. ':'The leaves now give different answers. ')+(criterion==='Gini'?'Gini measures mixing. Each bar below the tree shows a cut’s gain. Blue marks yours.':'Error counts the fraction of wrong labels.')]
 }
 function bag(n,mode='One random'){
  const {first,all,oob,covered}=calc.bag(n,mode)
  const icons=Array.from({length:20},(_,i)=>{
   const x=17+34*(i%10),y=19+35*Math.floor(i/10)
   if(i>=n)return `<circle cx="${x}" cy="${y}" r="3" fill="#d8d3c6"/>`
   const count=first.votes[i].copies
   return `<circle cx="${x}" cy="${y}" r="14" fill="${count?'#e6e2d8':blue}"/>`+text(x,y+5,count,count?ink:'white')
  }).join('')
  const avg=first.oob===null?'No eligible tree yet':fixed(first.oob)
  return [source('Hitters · 24 players · copies of player 1 in each tree')+
    chart('Copies of player 1 in tree order: '+first.votes.map(v=>v.copies).join(', ')+'. Only zero counts can grade this player.',101,icons+text(72,93,'0 · left out',blue)+text(226,93,'1 or more · trained on',ink))+
    pair('Eligible trees',first.eligible+' / '+n)+pair('Their average log pay',avg)+pair('Players with a grade',covered+' / 24'),
   'Mean squared error on those '+covered+' players · all trees '+fixed(all)+' · unseen trees '+fixed(oob)+'.',
   'Only trees with zero copies can grade a player. '+(mode==='Both'?'Bagging tries both years and hits at each split.':'The forest tries either years or hits at each split.')]
 }
 function stage(n,rate=.5){
  const {seq,actual,last,best}=calc.stage(n,rate)
  const span=n<=5?5:n<=10?10:n<=20?20:30
  const X=i=>32+284*i/span,Y=v=>117-108*v
  function path(key,c){
   const d=seq.map((h,i)=>(i?'L':'M')+X(i)+' '+fmt(Y(h[key]))).join('')
   return `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.5"/><circle cx="${X(n)}" cy="${Y(last[key])}" r="4" fill="${c}"/>`
  }
  const plot=chart('Mean squared error through round '+n+'. Training '+fixed(last.train)+', validation '+fixed(last.validation)+'.',142,
   text(8,15,'Train '+fixed(last.train),blue,'start')+text(332,15,'Validation '+fixed(last.validation),red,'end')+
   text(24,36,'0.8',gray,'end')+text(24,119,'0',gray,'end')+line(32,25,32,117)+line(32,117,316,117)+path('train',blue)+path('validation',red)+
   [0,Math.floor(span/2),span].map(i=>text(X(i),137,i)).join(''))
  const sum=n?fixed(last.before)+' '+signed(rate*last.correction)+' ≈ '+fixed(last.after):'Start at '+fixed(last.after)
  return [source('Hitters · squared error by round · 24 train, 8 validation')+plot+
    pair('Player 1 · actual log pay',fixed(actual))+pair('Prediction',sum),
   n?'Round '+n+' · '+(last.j?'hits':'years')+' below '+last.cut+'? '+([2,81][last.j]<last.cut?'Yes':'No')+'. Add '+rate+' × ('+signed(last.correction)+') to the last guess.':'Everyone starts at the average training log pay.',
   'A new tree estimates what is still missing. The rate sets how much to add. Best validation error so far · '+fixed(seq[best].validation)+' at round '+best+'.']
 }
 function shuffle(offset,feature='Years'){
  const {baseline,rows,loss,change,importance}=calc.shuffle(offset,feature)
  const row=rows[0]
  const diagram=chart(feature+' values in validation order. Before: '+rows.map(r=>r.original).join(', ')+'. After: '+rows.map(r=>r.replacement).join(', '),121,
   text(6,15,'Original '+feature.toLowerCase(),ink,'start')+text(6,112,offset?'Shifted '+feature.toLowerCase():'Unchanged',ink,'start')+
   rows.map((r,i)=>line(23+42*r.donor,45,23+42*i,77,'#c2bdb1')).join('')+
   line(23+42*row.donor,45,23,77,blue,3)+
   rows.map((r,i)=>text(23+42*i,38,r.original,i===row.donor?blue:ink)+text(23+42*i,93,r.replacement,i===0?blue:ink)).join(''))
  return [source('Hitters · 8 validation players · model and salaries fixed')+diagram+
    pair('First player · log prediction',fixed(row.pred))+pair('Their actual log pay',fixed(row.actual))+pair('Mean squared error',fixed(baseline)+' → '+fixed(loss)),
   'This shift changes error by '+signed(change)+'. Average over all 8 shifts · '+signed(importance)+'.',
   'Only the '+feature.toLowerCase()+' column moves. Blue traces the value given to the first player. This measures the model’s reliance on an input. It cannot tell us what causes higher salaries.']
 }
 return {
  'decision-trees':['Price cut',65,160,5,65,95,n=>'$'+n,tree,
   ['At $130, does a positive Gini gain mean fewer mistakes?',['Yes','No'],1,130,'The fractions change but both leaves still predict No. There are 164 errors either way.','Gini'],
   ['Compare',['Gini','Error']]],
  'random-forests':['Trees',1,20,1,1,10,'',bag,
   ['With 3 trees, how many can grade player 1?',['Two','Three'],0,3,'The first tree drew this player three times. Only trees 2 and 3 left them out.','One random'],
   ['Inputs per split',['One random','Both']]],
  'gradient-boosting':['Rounds',0,30,1,0,5,'',stage,
   ['At rate 0.5, does round 4 improve validation over round 3?',['Yes','No'],1,4,'Training error falls but validation error rises from 0.150 to 0.165.',.5],
   ['Learning rate',[.1,.25,.5,1],.5]],
  'model-interpretation':['Shift by',0,7,1,0,3,n=>n+(n===1?' place':' places'),shuffle,
   ['Which input costs more to shuffle on average?',['Years','Hits'],0,3,'Mean squared error rises by 0.606 for years and 0.077 for hits. Compare the averages across all eight shifts.','Years'],
   ['Move only',['Years','Hits']]]
 }
}
// Carry the original self-contained chapter functions into the offline course.
const browserData='{'+Object.entries(data).map(([k,v])=>k+':'+v.toString()).join(',')+'}'
module.exports={data,browserData,calculate,examples}
