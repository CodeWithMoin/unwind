// Evidence, uncertainty and design. Illustrations use the sample sizes from the course.

 function contestProof(counts,stage){
  const ways=k=>total(counts.slice(k))
  const tail=(k,p)=>total(counts.slice(k).map((n,i)=>n*p**(k+i)*(1-p)**(20-k-i)))
  const chosen=v=>counts.findIndex((_,k)=>ways(k)<=v*2**20/100)
  let seed=47
  const voters=Array.from({length:20},()=>{seed=seed*16807%2147483647;return seed/2147483647})
  const source=[
   '20 independent choices · 1,048,576 equally likely vote sequences. Add the first two rows to get the last row.',
   'One simulated contest · Each dot is a draw from 0 to 1. Blue dots left of the line are wins. The probability below uses all possible contests.',
   'Illustration · Blue marks the lowest cutoff that meets the limit. Power is the chance of reaching the cutoff if each vote favors the new result with probability 70%.'
  ][stage]
  function draw(v){
   if(!stage)return `<table class="proofLedger"><thead><tr><th>Votes</th><th>Ways</th><th>Chance</th></tr></thead><tbody>${[counts[v],ways(v+1),ways(v)].map((m,i)=>
    `<tr><th>${[v,'Over '+v,v+'+'][i]}</th><td>${number(m)}</td><td class="${i===2?'emphasis':''}">${percent(m/2**20,3)}</td></tr>`).join('')}</tbody></table>`
   if(stage===1){
    const X=t=>24+t*312
    const pos=[]
    return figureSvg(148,trace([[X(0),108],[X(1),108]],'#a39f93')+trace([[X(v/100),8],[X(v/100),108]],'var(--fg)',true)+
     voters.slice().sort((a,b)=>a-b).map(t=>{
      let i=0
      while(X(t)-pos[i]<15)i++
      pos[i]=X(t)
      return spot(X(t),96-i*16,t<v/100?colors[0]:'#8d8b7f',7)
     }).join('')+[0,.25,.5,.75,1].map(t=>labelAt(X(t),134,percent(t,0))).join(''))
   }
   const cutoff=chosen(v)
   return `<table class="proofLedger"><thead><tr><th>Need</th><th>False alarm</th><th>Power</th></tr></thead><tbody>${[cutoff-1,cutoff,cutoff+1].map(k=>
    `<tr><th>${k}+</th><td class="${k===cutoff?'emphasis':''}">${percent(ways(k)/2**20,2)}</td><td>${percent(tail(k,.7),2)}</td></tr>`).join('')}</tbody></table>`
  }
  function render(v){
   if(!stage)return {display:v,values:[['At least '+v,percent(ways(v)/2**20,2)],['Under 5%?',ways(v)/2**20<.05?'Yes':'No']],
    hint:`Requiring ${v} instead of ${v+1} adds ${number(counts[v])} sequences. ${v===14?'These alone are more numerous than all 15+ results combined.':'Try 14 and 15 on the same voters.'}`}
   if(stage===1){
    const p=v/100,q=tail(15,p)
    return {display:v+'%',values:[['Wins here',voters.filter(x=>x<p).length+' / 20'],['Chance of 15+',p>0&&q<.00001?'<0.001%':percent(q,3)]],
     hint:'Moving right can only add wins. Of all chances up to 50%, a tie gives the greatest risk of seeing 15 or more.'}
   }
   const k=chosen(v)
   return {display:number(v,1)+'%',values:[['Need',k+' / 20'],['False alarm',percent(ways(k)/2**20,2)],['Power',percent(tail(k,.7),2)]],
    hint:`Asking for ${k-1} votes would raise power, but false alarms would reach ${percent(ways(k-1)/2**20,2)}. Choose the rule before collecting votes.`}
  }
  return {source,draw,render}
 }
 const inferenceFigures={'testing-a-claim':contestProof,}
