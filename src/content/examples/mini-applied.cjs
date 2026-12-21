// Use the same 100-dimensional neighbourhood as the word lab. Recompute at
// build time and send only the short list to the course reader.
function suggestions(){
 const words=require('../../../words.json'),bin=require('node:fs').readFileSync(require.resolve('../../../vec.bin'))
 const v=new Float32Array(bin.buffer,bin.byteOffset,bin.length/4)
 const vec=i=>v.subarray(100*i,100*i+100)
 const q=vec(words.indexOf('tennis'))
 const sports=['badminton','volleyball','golf']
 const events=['tournament','wimbledon','championships']
 const top=words.map((word,i)=>{
  const a=vec(i)
  const score=q.reduce((dot,x,j)=>dot+a[j]*x,0)/(Math.hypot(...q)*Math.hypot(...a))
  return {word,score,kind:sports.includes(word)?'Sports':events.includes(word)?'Events':null}
 }).filter(x=>x.word!=='tennis').sort((a,b)=>b.score-a.score).slice(0,6)
 if(top.some(r=>!r.kind||!Number.isFinite(r.score)))throw Error('Check tennis judgments against the word map')
 return top
}
const data={top:suggestions(),actual:[30,35,33,37]}
function calculate({top,actual}){
 function backtest(last){
  const sold=actual.slice(1),baseline=actual.slice(0,-1),method=[32,34,last]
  const miss=xs=>xs.map((x,i)=>Math.abs(sold[i]-x))
  const mae=xs=>miss(xs).reduce((a,b)=>a+b,0)/xs.length
  return {sold,baseline,method,oldMiss:miss(baseline),newMiss:miss(method),before:mae(baseline),after:mae(method)}
 }
 function rank(k,goal='Sports'){
  const hits=top.slice(0,k).filter(r=>r.kind===goal).length
  const count=top.filter(r=>r.kind===goal).length
  return {top,hits,count,precision:hits/k,recall:hits/count}
 }
 function trial(returns){
  const p=returns/500,d=(returns-100)/5
  const margin=196*Math.sqrt((p*(1-p)+.2*.8)/500)
  return {p,d,lo:d-margin,hi:d+margin}
 }
 function shift(v,mode='Same rates'){
  const rate=mode==='Same rates'?25:35
  const printed=(100-v)/2,handwritten=rate*v/10
  return {rate,printed,handwritten,total:printed+handwritten,standard:45+rate}
 }
 return {backtest,rank,trial,shift}
}
function examples({fmt,pc},calc){
 const head=s=>`<div class="paySource">${s}</div>`
 const pair=(name,value)=>`<div class="mathStep"><span>${name}</span><b>${value}</b></div>`
 const sum=v=>`<div class="mathSum">${v}</div>`
 const row=(label,values)=>`<tr><th scope="row">${label}</th>${values.map(t=>'<td>'+t+'</td>').join('')}</tr>`
 function forecast(v){
  const {sold,baseline,method,oldMiss,newMiss,before,after}=calc.backtest(v)
  const edge=fmt(Math.abs(before-after))
  return [head('Practice data · three historical Monday forecasts')+
   `<table class="mixCase"><thead><tr><th>Week</th><th>2</th><th>3</th><th>4</th></tr></thead><tbody>
   ${row('Sold',sold)}${row('Last week’s sales',baseline)}${row('Your forecast',method)}${row('Your miss',newMiss)}</tbody></table>`+
   pair('Baseline miss', '('+oldMiss.join(' + ')+') / 3 ≈ '+fmt(before))+
   pair('Your mean miss','('+newMiss.join(' + ')+') / 3 ≈ '+fmt(after)),
   before===after?'A tie. Both methods miss by the same amount on average.':(after<before?'Your method':'Last week’s rule')+' wins by '+edge+(edge===1?' roll':' rolls')+' per Monday on average.',
   'Week 4 already happened. Its miss of |37 − '+v+'| = '+Math.abs(v-37)+' counts in the average. Compare the totals before rounding. Test any changes on fresh weeks.']
 }
 function ranking(k,goal='Sports'){
  const {top,hits,count,precision,recall}=calc.rank(k,goal)
  const list=top.map(({word,score,kind},i)=>{
   const hidden=i>=k,match=kind===goal
   return `<li class="${hidden?'outside':match?'relevant':'other'}"><span>${i+1}. ${word==='wimbledon'?'Wimbledon':word}</span><span>${score.toFixed(3)}</span><b>${hidden?'Outside':match?'Match':'Miss'}</b></li>`
  }).join('')
  return [head('Tennis · GloVe cosine similarity · 100 dimensions')+
   `<ol class="rankSix" aria-label="Nearest words, similarity and relevance">${list}</ol>`+
   pair('Precision@'+k,hits+' / '+k+' = '+pc(precision))+pair('Recall@'+k+' (pool of 6)',hits+' / '+count+' = '+pc(recall)),
   hits+' of the first '+k+' match the request for '+goal.toLowerCase()+'.',
   'Precision counts matches among the '+k+' shown. Recall counts how many of the '+count+' possible matches you found. Change the request and the order stays fixed. We treat Wimbledon as an event.']
 }
 function experiment(v,design='Random'){
  const {p,d,lo,hi}=calc.trial(v)
  const x=n=>15+10*(n+12)
  const crosses=lo<=0&&hi>=0
  const interval=fmt(lo,1)+' to '+fmt(hi,1)+' points'
  return [head('Practice data · 500 readers in each group')+
   pair('Usual service','100 / 500 = 20%')+pair('Reminder',v+' / 500 = '+pc(p))+
   `<svg viewBox="0 0 330 77" role="img" aria-label="Return rate difference ${d} percentage points. Approximate 95% interval from ${interval}.">
    <path d="M15 43H315" stroke="#bbb7aa"/><path d="M${x(0)} 4V43" stroke="#23241f"/>
    <path d="M${x(lo)} 12v20m0 -10H${x(hi)}m0 -10v20" stroke="#2659a0" stroke-width="2.5" fill="none"/>
    <circle cx="${x(d)}" cy="22" r="5" fill="#b63920"/>
    ${[-10,-5,0,5,10,15].map(n=>`<text text-anchor="middle" x="${x(n)}" y="65">${n}</text>`).join('')}</svg>`+
   sum('Approx. 95% interval · <b>'+interval+'</b>'),
   pc(p)+' − 20% = '+d+' percentage '+(Math.abs(d)===1?'point.':'points.')+' The interval '+(crosses?'includes':'excludes')+' zero.',
   design==='Random'?'Random assignment lets us estimate the effect of offering a reminder. Over many such trials, about 95% of intervals built this way would cover the true effect.':'Same numbers, different study. Readers chose reminders. Motivation alone could explain a gap, even if the interval excludes zero.']
 }
 function drift(v,mode='Same rates'){
  const {rate,printed,handwritten,total,standard}=calc.shift(v,mode)
  const bar=(label,n)=>`<div class="shiftBar"><span>${label}</span><i><b style="width:${n/3.5}%"></b></i><strong>${n/10}%</strong></div>`
  return [head('Practice data · 1,000 labels per week')+
   bar('Last week',70)+bar('This week',total)+bar('Old mix',standard)+
   pair('Printed','5% × '+(1000-10*v)+' = '+printed)+pair('Handwritten',rate+'% × '+v*10+' = '+handwritten)+
   sum(printed+' + '+handwritten+' = <b>'+total+' mistakes</b>'),
   'This week’s error is '+total/10+'%. At last week’s mix of 10% handwritten, the same rates give '+standard/10+'%.',
   rate===25?'The error rates for each kind of label stay fixed. Change the mix and the total can still move.':'Handwriting errors rose from 25% to 35%. Even if traffic returned to last week’s mix, errors would rise from 70 to '+standard+'.']
 }
 return {
  forecasting:['Week 4 forecast',25,46,1,26,34,' rolls',forecast,
   ['What if you guessed 30 in week 4?',['Tie','Your method wins'],0,30,'Missing by 7 gives 3 + 1 + 7 = 11 rolls off in total, just like the other rule.']],
  'ranking-recommendations':['Suggestions shown',1,6,1,1,3,'',ranking,
   ['If you show four instead of three, does precision for sports rise?',['Yes','No'],0,4,'Volleyball is a match. The fraction rises from 2 / 3 to 3 / 4.','Sports'],
   ['Find',['Sports','Events']]],
  'causal-experiments':['Books returned after reminder',70,160,5,100,130,' of 500',experiment,
   ['If readers opted in, does the six-point gap prove reminders worked?',['Yes','No'],1,130,'Readers who opt in may already be more likely to return books. Compare groups assigned at random.','Opt-in'],
   ['Assignment',['Random','Opt-in']]],
  'deployment-drift':['Handwritten share',0,100,10,10,40,'%',drift,
   ['With 40% handwritten and a 35% error rate on those labels, will last week’s mix bring errors back to 7%?',['Yes','No'],1,40,'At the old mix there are now 45 printed errors and 35 handwritten ones. That is 8%.','Worse'],
   ['Handwriting',['Same rates','Worse']]]
 }
}
module.exports={data,calculate,examples}
