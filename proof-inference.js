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

 function designProof(_,stage){
  const sigma=stage===2?20:10
  const err=n=>Math.sqrt(sigma**2/n+100/(stage===1?n:800-n))
  const z=1.959963984540054
  const density=t=>Math.exp(-t*t/2)/Math.sqrt(2*Math.PI)
  // Composite Simpson integration over the bounded range used in this exercise.
  function cdf(x){
   let sum=density(0)+density(x)
   for(let i=1;i<128;i++)sum+=density(i*x/128)*(i%2?4:2)
   return .5+x*sum/384
  }
  const source=[
   'Illustration · Each block is one group. Standard error (SE) describes the spread of estimated time savings across repeated studies.',
   'Horizontal axis = measured minutes saved. Area in blue = power. Both tails count for this two-sided 5% test. Normal model with known group spreads.',
   'Horizontal axis = people in A. Lower means a smaller SE in minutes. The dashed line marks the even allocation. A and B cost the same per person.'
  ][stage]
  function draw(v){
   if(!stage){
    const w=320*v/800
    return figureSvg(116,labelAt(20,26,'A · '+number(v),'start')+labelAt(340,26,'B · '+number(800-v),'end')+
     `<rect x="20" y="40" width="${w-1}" height="27" fill="${colors[0]}"/><rect x="${21+w}" y="40" width="${319-w}" height="27" fill="${colors[1]}"/>`+
     trace([[180,32],[180,77]],'var(--fg)',true)+labelAt(180,100,'800 total'))
   }
   if(stage===1){
    const s=err(v),cut=z*s,X=t=>180+25*t,Y=t=>130-120*density((t-2)/s)/s
    const section=(a,b)=>Array.from({length:121},(_,i)=>{const t=a+(b-a)*i/120;return [X(t),Y(t)]})
    const area=(a,b)=>`<polygon points="${[[X(a),130],...section(a,b),[X(b),130]].map(p=>p.join(',')).join(' ')}" fill="${colors[0]}" fill-opacity=".68"/>`
    return figureSvg(165,area(-6,-cut)+area(cut,6)+trace(section(-6,6),'var(--fg)')+
     trace([[30,130],[330,130]],'#77756b')+[-cut,cut].map(t=>trace([[X(t),12],[X(t),130]],colors[1],true)).join('')+
     [-6,-4,-2,0,2,4,6].map(t=>labelAt(X(t),153,t)).join(''))
   }
   const p=t=>[24+.52*(t-100),132-(err(t)-1)*102]
   return figureSvg(164,trace([[24,10],[24,132],[336,132]],'#a39f93')+trace([[180,12],[180,132]],'#a39f93',true)+
    trace(Array.from({length:151},(_,i)=>p(100+i*4)),colors[0])+spot(...p(v),colors[1],6)+
    [100,250,400,550,700].map(t=>labelAt(p(t)[0],155,t)).join(''))
  }
  function render(v){
   const s=err(v)
   if(stage===1){
    const power=cdf(2/s-z)+cdf(-2/s-z)
    return {display:number(v),values:[['SE · min',number(s,3)],['Cutoffs','±'+number(z*s,2)],['Power',percent(power,2)]],
     hint:`If the saving is really 2 minutes, about ${number(100*power)} in 100 studies detect a difference. ${v<393?'Try 393 per group.':'A single study could still miss it.'}`}
   }
   return {display:number(v),values:[['SE of A',number(sigma/Math.sqrt(v),3)],['SE of B',number(10/Math.sqrt(800-v),3)],['SE of gap',number(s,3)]],
    hint:!stage?'Square both SEs, add them and take the square root. '+(v===400?'The balanced groups minimize that total.':'The smaller group contributes more uncertainty.'):
    `${v} in A and ${800-v} in B. ${v===533?'Best whole-number split. Group sizes are nearly proportional to the two standard deviations.':v<533?'Move more people to A.':'Moving some people back to B would help.'}`}
  }
  return {source,draw,render}
 }
 const inferenceFigures={'power-and-sample-size':designProof,'testing-a-claim':contestProof,}
