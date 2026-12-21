const data={learnerShows:80,learnerClicks:40,visitors:200}
function calculate({learnerShows,learnerClicks,visitors}){
 function estimate(n,mode='Original'){
  const clicks=n/10+Number(n>0&&mode==='One more')
  const raw=(learnerClicks+clicks)/(learnerShows+n)
  const learners=learnerClicks/(learnerShows/100)
  const fans=n?clicks/(n/100):null
  return {raw,clicks,learners,fans,weighted:n?(learners+fans)/visitors:null}
 }
 function uplift(n,mode='Equal'){
  const school=40-n,stadium=70-65,diff=school-stadium
  const cost=mode==='Equal'?4:16
  const variance=[.7,.65,.4,n/100].reduce((s,p)=>s+p*(1-p)/100,0)
  const half=196*Math.sqrt(variance)
  return {school,stadium,diff,lo:diff-half,hi:diff+half,cost,netSchool:school-cost,netStadium:stadium-4}
 }
 return {estimate,uplift}
}
function examples({fmt,pc},calc){
 const head=s=>`<div class="paySource">${s}</div>`
 const pair=(name,value)=>`<div class="mathStep"><span>${name}</span><b>${value}</b></div>`
 const sum=v=>`<div class="mathSum">${v}</div>`
 const row=(label,a,b)=>`<tr><th scope="row">${label}</th><td>${a}</td><td>${b}</td></tr>`
 function evaluate(n,mode='Original'){
  const {raw,clicks,learners,fans,weighted}=calc.estimate(n,mode)
  const picture=head('Practice data · 100 learners and 100 concert fans')+
   `<table class="mixCase"><thead><tr><th>Audience</th><th>Learners</th><th>Fans</th></tr></thead><tbody>
    ${row('Shown','80 of 100',n+' of 100')}${row('Clicks',40,clicks)}
    ${row('Weighted', '40 ÷ 0.8 = '+learners,n?clicks+' ÷ '+n/100+' = '+fmt(fans,1):'Unknown')}</tbody></table>`+
   pair('Viewers',(40+clicks)+' / '+(80+n)+' = '+pc(raw))+
   pair('All visitors',n?'('+learners+' + '+fmt(fans,1)+') / 200 ≈ '+pc(weighted):'Unknown')
  if(!n)return [picture,'No fan saw the tutorial. We cannot estimate how fans would respond.',
   'The 50% describes learners only. Even the extra click needs a fan who saw the tutorial. Raise exposure to collect evidence.']
  return [picture,'If everyone saw the tutorial, we estimate '+pc(weighted)+' would click.',
   'Rarer views represent more visitors. Divide clicks by the chance of seeing the tutorial. One learner click counts as 1.25 and one fan click as '+fmt(100/n)+'. '+(mode==='Original'?'Try one extra fan click.':'That one extra click adds '+fmt(50/n,2)+' percentage points to the estimate.')]
 }
 function van(n,mode='Equal'){
  const {school,stadium,diff,lo,hi,cost,netSchool,netStadium}=calc.uplift(n,mode)
  const money=x=>x<0?'−$'+Math.abs(x):'$'+x
  const call=netSchool===netStadium?'Both trips have the same estimated value.':(netSchool>netStadium?'School':'Stadium')+' leads by '+money(Math.abs(netSchool-netStadium))+' per trip after costs.'
  const x=v=>18+3.5*(v+35)
  const picture=head('Trial example · 100 mornings per group, per station')+
   `<table class="mixCase"><thead><tr><th>Station</th><th>Stadium</th><th>School</th></tr></thead><tbody>
    ${row('No van → van','70 → 65','40 → '+n)}${row('Prevented',stadium,school)}
    ${row('Trip cost','$4',money(cost))}${row('Net per trip',money(netStadium),money(netSchool))}</tbody></table>`+
   pair('School − stadium, before costs',diff+' points')+
   `<svg viewBox="0 0 340 62" role="img" aria-label="Difference in risk reduction, approximate 95% interval from ${fmt(lo,1)} to ${fmt(hi,1)} points.">
    <path d="M18 33H322" stroke="#bbb7aa"/><path d="M${x(0)} 2V33" stroke="#23241f"/>
    <path d="M${x(lo)} 6v20m0 -10H${x(hi)}m0 -10v20" stroke="#2659a0" stroke-width="2.5" fill="none"/>
    <circle cx="${x(diff)}" cy="16" r="5" fill="#b63920"/>
    ${[-20,0,20,40].map(n=>`<text text-anchor="middle" x="${x(n)}" y="54">${n}</text>`).join('')}</svg>`+
   sum('Approx. 95% interval · <b>'+fmt(lo,1)+' to '+fmt(hi,1)+' points</b>')
  return [picture,call,'Preventing a shortage saves $100. For school, '+school+' / 100 × $100 − '+money(cost)+' = '+money(netSchool)+'. '+(lo<=0&&hi>=0?'The interval includes zero. Either station could benefit more before costs.':'The interval favors '+(lo>0?'school':'stadium')+' before costs.')]
 }
 return {
  'off-policy-evaluation':['Fans shown',0,100,10,80,20,' of 100',evaluate,
   ['At zero fan exposure, can we still estimate the full rate from these logs?',['Yes','No'],1,0,'Without any fan observations we cannot divide by their exposure probability. We need some random exposure.','Original'],
   ['Fan clicks',['Original','One more']]],
  'treatment-uplift':['School shortages with van',5,50,1,38,24,' of 100',van,
   ['At 24 school shortages with a van, which trip wins if school costs $16 and stadium costs $4?',['School','Stadium'],1,24,'Stadium saves $5 for $4. School saves $16 for $16. The best estimate changes when costs change.','School $16'],
   ['Trip costs',['Equal','School $16']]]
 }
}
module.exports={data,calculate,examples}
