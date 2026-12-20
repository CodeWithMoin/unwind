// Small, deterministic examples. course.cjs serializes both functions for offline use.
const data={followup:[[2,1],[3,0],[4,1],[6,1],[7,0]]}
function calculate({followup}){
 function fair(n,k,two){
  // Count equally likely binary sequences. The middle bin counts once.
  let count=1,total=0
  const rows=Array.from({length:n+1},(_,i)=>{
   if(i)count=count*(n-i+1)/i
   const extreme=two?Math.abs(i-n/2)>=Math.abs(k-n/2):i>=k
   if(extreme)total+=count
   return {count,extreme}
  })
  return {rows,total,p:total/2**n}
 }
 function size(delta,power='80%'){
  const z=power==='90%'?1.2815515655446004:.8416212335729143
  return Math.ceil(2*(10*(1.959963984540054+z)/delta)**2)
 }
 function family(n,mode='Unadjusted'){
  const alpha=mode==='Bonferroni'?.05/n:.05
  return {alpha,risk:1-(1-alpha)**n}
 }
 function mix(v){
  const share=v/100
  return {help:share*.5+(1-share)*.9,usual:share*.4+(1-share)*.8}
 }
 function paired(newOnly){
  const oldOnly=12-newOnly
  return {oldOnly,delta:newOnly-oldOnly,p:fair(12,newOnly,true).p}
 }
 function survival(day,day3='Last seen'){
  let n=followup.length,prob=1
  const factors=[]
  const events=followup.filter(([t])=>t<=day).map(([t,e])=>{
   const cancel=t===3?day3==='Canceled':!!e
   if(cancel){
    factors.push((n-1)+'/'+n)
    prob*=(n-1)/n
   }
   return {t,cancel,prob,before:n--}
  })
  return {events,factors,n,prob}
 }
 return {fair,size,family,mix,paired,survival}
}
function examples({fmt,pc},calc){
 const blue='#2659a0',red='#b63920',ink='#23241f',rule='#d0cdbf'
 const head=s=>`<div class="paySource">${s}</div>`
 const pair=(name,value)=>`<div class="mathStep"><span>${name}</span><b>${value}</b></div>`
 const sum=value=>`<div class="mathSum">${value}</div>`
 const chart=(h,label,body)=>`<svg viewBox="0 0 330 ${h}" role="img" aria-label="${label}">${body}</svg>`
 const path=(d,c=rule,w=1.5)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`
 const dot=(x,y,c=red,r=5)=>`<circle cx="${x}" cy="${y}" fill="${c}" r="${r}"/>`
 const text=(x,y,t,pos='middle',c=ink)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${pos}">${t}</text>`
 const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="1"/>`
 const percent=p=>p===1?'100%':p>.99995?'over 99.99%':p<.0001?'under 0.01%':fmt(100*p,2)+'%'
 const number=n=>n.toLocaleString('en-US')
 function contest(wins,mode='One-sided'){
  const both=mode==='Two-sided', {rows,total,p}=calc.fair(20,wins,both)
  const bars=rows.map(({count,extreme},i)=>{
   const h=count*485/2**20,x=10+15.5*i
   return rect(x-6,96-h,12,h,extreme?red:blue)+(i%5===0?text(x,118,i):'')+
    (extreme?rect(x-6,98,12,3,red):'')+(i===wins?dot(x,88-h,ink,3.3):'')
  }).join('')
  const low=Math.min(wins,20-wins)
  const tail=!both?wins+' or more wins':low===10?'Every possible count':low===0?'0 or 20 wins':'0–'+low+' or '+(20-low)+'–20 wins'
  const expected=p<.01?'Fewer than 1 in 100':p>=.995?'Almost 100 in 100':'About '+Math.round(100*p)+' in 100'
  return [head('20 independent choices · 2²⁰ possible sequences')+
   chart(123,'Possible wins for the new version. The dot marks '+wins+'. Count '+tail+'.',bars)+
   pair('Count in red',tail)+sum(number(total)+' of 1,048,576 sequences · <b>'+percent(p)+'</b>'),
   (p===1?'Every study meets this cutoff.':expected+' similar studies would give a result at least this extreme if the choice were 50–50.'),
   'The dot marks your result. '+(both?'Count extremes in both directions.':'Count that many wins or more for the new version.')+' Pick the test in advance. A p-value assumes a tie. It cannot tell you how likely a tie is.']
 }
 function sample(delta,power='80%'){
  const n=calc.size(delta,power),base=calc.size(delta,'80%')
  const x=d=>48+(d-1)*66,y=d=>106-98*calc.size(d,power)/2200
  const line=Array.from({length:81},(_,i)=>{const t=1+i/20;return (i?'L':'M')+x(t)+' '+y(t)}).join('')
  return [head('Minutes saved → · people per group ↑')+chart(134,n+' people per group to detect '+delta+' minutes at '+power+' power.',
   path('M48 8V106H315')+path(line,blue,2.6)+dot(x(delta),y(delta))+
   text(40,20,'2,000','end')+text(40,110,'0','end')+[1,2,3,4,5].map(d=>text(x(d),128,d)).join(''))+
   pair('Per group',number(n)+' people')+pair('Two groups',number(2*n)+' people'),
   'If the true improvement is '+delta+(delta===1?' minute':' minutes')+', we aim to detect it in '+power+' of repeats.',
   'Assume independent groups, a 10-minute standard deviation and a two-sided 5% test that checks both directions. '+(power==='80%'?'Try 90% power.':'That takes '+number(n-base)+' more people per group than 80% power.')]
 }
 function multiple(n,mode='Unadjusted'){
  const {alpha,risk}=calc.family(n,mode)
  const base=calc.family(n).risk,adjusted=calc.family(n,'Bonferroni').risk
  const bar=(label,prob,y,c)=>text(4,y,label,'start')+text(324,y,percent(prob),'end')+rect(4,y+8,320,12,'#e3e0d6')+rect(4,y+8,320*prob,12,c)
  const threshold=alpha===.05?'5%':'5% ÷ '+n+' ≈ '+fmt(100*alpha,4)+'%'
  return [head('Chance of at least one false alarm')+
   chart(101,'Independent tests. Unadjusted '+percent(base)+', Bonferroni '+percent(adjusted)+'.',
    bar('Unadjusted',base,18,red)+bar('Bonferroni',adjusted,70,blue))+
   pair('Limit per test',threshold),
   percent(risk)+' chance of a false alarm across '+n+(n===1?' test.':' tests.'),
   'Suppose all effects are zero and tests are independent. '+(mode==='Bonferroni'?'Splitting 5% across tests makes small real effects harder to detect.':'A 5% limit applies to one test. Try splitting that limit across all tests.')]
 }

 function standardize(v){
  const {help,usual}=calc.mix(v)
  const row=(name,a,b)=>`<tr><th scope="row">${name}</th><td>${a}</td><td>${b}</td></tr>`
  return [head('Resolved cases · two groups of 100')+
   `<table class="mixCase"><thead><tr><th>Cases</th><th>Extra help</th><th>Usual</th></tr></thead><tbody>${row('Hard','45 / 90','4 / 10')}${row('Easy','9 / 10','72 / 90')}${row('Observed','54%','76%')}${row('Same mix',pc(help),pc(usual))}</tbody></table>`+
   pair('Shared mix',v+'% hard · '+(100-v)+'% easy'),
   'With the same mix, help leads by 10 percentage points. In the original groups it trails by 22.',
   'Reweight the observed rates. For extra help, '+v+'% × 50% + '+(100-v)+'% × 90% = '+pc(help)+'. Hidden differences may still matter.']
 }
 function paired(v){
  const {oldOnly,delta,p}=calc.paired(v)
  const units=Array.from({length:12},(_,i)=>i<v?dot(11+i*28,13,blue,8):rect(3+i*28,5,16,16,red)).join('')
  return [head('100 questions · 78 both right · 10 both wrong')+
   chart(32,v+' only new correct, '+oldOnly+' only old correct.',units)+
   pair('Only new · circles',v)+pair('Only old · squares',oldOnly)+
   pair('New accuracy','(78 + '+v+') / 100 = '+(78+v)+'%')+
   pair('Old accuracy','(78 + '+oldOnly+') / 100 = '+(78+oldOnly)+'%')+
   sum('New minus old · <b>'+delta+' percentage points</b>'),
   'Exact paired test · two-sided p ≈ '+fmt(p,5)+'.',
   'Only the 12 disagreements change the gap. For equally good models, count splits at least this uneven in either direction. Assume independent pairs.']
 }
 function timeline(day,day3='Last seen'){
  const {events,factors,n,prob}=calc.survival(day,day3)
  const x=t=>52+37*t,y=p=>105-80*p
  let curve='M52 25',ticks='',last
  for(const e of events){
   curve+='H'+x(e.t)
   if(e.cancel)curve+='V'+y(e.prob)
   else ticks+=path('M'+x(e.t)+' '+(y(e.prob)-8)+'v16',red,3)
   if(e.t===day)last=e
  }
  const message=last?(last.cancel?'One of '+last.before+' at risk canceled. Keep '+(last.before-1)+'/'+last.before+' of the prior estimate.':'One subscriber left observation while active. The estimate stays flat. Later counts exclude them.'):'No one canceled or left observation today.'
  const plot=path('M52 25V105H314')+path(curve+'H'+x(day),blue,2.8)+dot(x(day),y(prob),blue,4)+ticks+
    Array.from({length:8},(_,i)=>text(x(i),126,i)).join('')+text(50,16,'100%','end')+text(46,109,'0%','end')
  return [head('5 subscriptions · day → · retention ↑')+
   chart(133,'Estimated retention through day '+day+' is '+pc(prob)+'. Red ticks mark the end of observation.',plot)+
   pair('Observed after day '+day,n+' of 5')+
   sum((factors.join(' × ')||'1')+' ≈ <b>'+pc(prob)+'</b>'),
   'Day '+day+' · '+message,
   'Blue steps are cancellations. A red tick ends follow-up. Someone last seen active is censored. They might still cancel later.']
 }
 return {
  'testing-a-claim':['Wins out of 20',0,20,1,10,15,'',contest,
   ['With 14 wins, is the one-sided p-value below 5%?',['Yes','No'],1,14,'14 or more wins happen about 5.77% of the time under a tie. One more win changes the tail to 2.07%.','One-sided'],
   ['Test',['One-sided','Two-sided']]],
  'power-and-sample-size':['Target improvement',1,5,.25,1,2,' min',sample,
   ['Can 400 people per group detect two minutes at 90% power under this plan?',['Yes','No'],1,2,'The approximation requires 526 per group at 90% power, versus 393 at 80%.','90%'],
   ['Power',['80%','90%']]],
  'multiple-tests-and-stopping':['Independent tests',1,40,1,1,20,'',multiple,
   ['With 20 tests, can Bonferroni keep the overall false alarm risk below 5% here?',['Yes','No'],0,20,'Each cutoff is 0.25%. For independent tests the combined chance is about 4.88%.','Bonferroni'],
   ['Rule',['Unadjusted','Bonferroni']]],
  'confounding-and-standardization':['Hard cases in each group',0,100,5,80,50,'%',standardize,
   ['If every case is hard, which group has the higher observed rate?',['Extra help','Usual'],0,100,'Compare hard cases alone. With help 45 of 90 succeed, versus 4 of 10 without help.']],
  'paired-and-clustered-data':['New wins among the 12',0,12,1,6,10,'',paired,
   ['If the new model wins nine disagreements, how many extra questions does it get right?',['6','9'],0,9,'It gains nine and loses three. The 88 ties cancel out.']],
  'censoring-and-survival':['Day',1,7,1,1,6,'',timeline,
   ['If day 3 were a cancellation, would estimated retention on day 4 be lower?',['Yes','No'],0,4,'It would fall to 40%. When day 3 only ends observation, the estimate on day 4 is about 53.3%.','Canceled'],
   ['Day 3',['Last seen','Canceled']]]
 }
}
module.exports={data,calculate,examples}
