// Two connected case studies. Market 171 from Advertising, plus days and scores
// from the same Smarket split as the preceding lesson. No external requests.
const {days,scores}=require('./mini-foundations.cjs').data
const data={days,scores,weights:[2.92,.46,1.88],ad:[5,1.16,8.4]}

function calculate({days,scores,weights,ad}){
 const [base,tv,radio]=weights
 const [x,r,y]=ad
 const fixed=Math.round((base+r*radio)*10)/10
 let draws
 function bootstrap(){
  // Sort the test outcomes by correctness. Sampling an integer index uniformly
  // is equivalent to drawing one of the 252 binary outcomes with replacement.
  const [correct,n]=scores
  let seed=47
  const sample=()=>{
   let hits=0
   const preview=[]
   for(let i=0;i<n;i++){
    seed=seed*16807%2147483647
    const index=Math.floor(seed*n/2147483647)
    if(i<6)preview.push(index+1)
    hits+=Number(index<correct)
   }
   return {hits,preview}
  }
  const all=Array.from({length:1000},sample)
  const sorted=all.map(d=>d.hits).sort((a,b)=>a-b)
  const hist=Array(n+1).fill(0)
  for(const v of sorted)hist[v]++
  const first=sorted[0],last=sorted[sorted.length-1]
  // Nearest-rank empirical quantiles.
  return {all,hist:hist.slice(first,last+1),first,last,lo:sorted[24],hi:sorted[974],n,correct}
 }
 return {
  vectors(budget){
   const parts=[base,tv*budget,radio*r]
   return {parts,pred:parts.reduce((a,b)=>a+b),tv,radio,base,r,y}
  },
  distributions(n){
   const p=[.5**n]
   for(let k=1;k<=n;k++)p.push(p[k-1]*(n-k+1)/k)
   return {p,mean:n/2,variance:n/4}
  },
  likelihood(n,prior=2){
   const directions=days.slice(0,n).map(d=>d[1]>0?'Up':'Down')
   const down=directions.filter(x=>x==='Down').length
   return {directions,down,up:n-down,raw:n?down/n:null,posterior:(prior+down)/(2*prior+n)}
  },
  gradients(w){
   const loss=a=>(fixed+x*a-y)**2
   const prediction=fixed+x*w
   const slope=2*x*(prediction-y)
   const next=w-.01*slope
   return {prediction,loss:loss(w),slope,next,nextLoss:loss(next),minimum:(y-fixed)/x,x,y,fixed}
  },
  uncertainty(which){
   draws??=bootstrap()
   const {all,...summary}=draws
   return {...summary,...all[which-1]}
  }
 }
}

function examples({fmt,pc},calc){
 const source=text=>'<div class="paySource">ISL · '+text+'</div>'
 const money=v=>'$'+fmt(v*10,1)+'k'
 function vectors(v){
  const {parts,pred,tv,radio,base,r,y}=calc.vectors(v)
  const col=(label,x,b,p)=>`<div><span>${label}</span><span>${x}</span><span>${b}</span><b>${fmt(p)}</b></div>`
  return [source('Advertising · market 171 · rounded model')+`
   <div class="mathTable">
    <div><span>Channel</span><span>× $10k</span><span>Weight</span><span>Sales (k)</span></div>
    ${col('TV',v,tv,parts[1])}${col('Radio',r,radio,parts[2])}
   </div>
   <div class="mathSum">${base} base + ${fmt(parts[1])} TV + ${fmt(parts[2])} radio = <b>${fmt(pred)}k</b></div>`,
   'Sales prediction · '+fmt(pred)+' thousand units.',
   (v===5?'This market sold '+y+'k units. ':'This is a what-if budget. ')+'Every extra $10k of TV adds 460 predicted units. Radio stays at '+money(r)+'.']
 }
 function distributions(n){
  const {p,mean}=calc.distributions(n)
  const peak=Math.max(...p)
  const bars=p.map((prob,i)=>`<div><i style="height:${85*prob/peak}px"></i><span>${i}</span></div>`).join('')
  const label=p.map((prob,k)=>k+' Down '+pc(prob)).join(', ')
  return [source('Smarket · a 50/50 model for comparison')+
    `<div class="mathKey">Number of Down days · taller bars are more likely</div>
     <div class="coinPlot" role="img" aria-label="${label}">${bars}</div>
     <div class="mathSum">Average · ${n} × ½ = <b>${mean}</b> down</div>`,
   'All '+n+' down · 1 in '+2**n+' equally likely sequences ('+fmt(100*p[n],2)+'%).',
   (n===3?'The first three days of 2005 really did go Down. ':'')+'The last bar counts a single sequence. '+(n%2?'The average falls between two possible counts.':'The average is possible, never guaranteed.')]
 }
 function likelihood(n,prior=2){
  const {directions,down,up,posterior,raw}=calc.likelihood(n,prior)
  const cells=directions.map(d=>`<span aria-label="${d}">${d==='Down'?'↓':'↑'}</span>`).join('')
  return [source('Smarket · first eight trading days of 2005')+`
   <div class="marketTape" aria-label="Days in order">${cells||'No days observed yet'}</div>
   <div class="mathTable">
    <div><span>Outcome</span><span>Prior</span><span>Seen</span><span>Total</span></div>
    <div><span>↓ Down</span><span>${prior}</span><span>+ ${down}</span><b>${prior+down}</b></div>
    <div><span>↑ Up</span><span>${prior}</span><span>+ ${up}</span><b>${prior+up}</b></div>
   </div><div class="mathSum">Down next · ${prior+down} / ${2*prior+n} = <b>${pc(posterior)}</b></div>`,
   n?'Observed · '+down+' of '+n+' down ('+pc(raw)+').':'Only the prior counts so far.',
   'Both choices start at 50%. More starting votes give each new day less influence. Only the arrows are real days.']
 }
 function gradients(v){
  const {loss,prediction,slope,next,nextLoss,minimum,x,y,fixed}=calc.gradients(v)
  const X=w=>20+320*w/(2*minimum),Y=l=>125-100*l/(fixed-y)**2
  const close=Math.abs(slope)<1e-8
  const move=close?'At the minimum':slope<0?'Move right':'Move left'
  const tangent=w=>Y(loss+slope*(w-v))
  const left=Math.max(0,v-.14),right=Math.min(minimum*2,v+.14)
  const plot=`<svg viewBox="0 0 360 153" role="img" aria-label="Squared error against TV weight. ${move}. The minimum is at 0.66.">
   <path d="M20 125H340" stroke="#aaa69a"/><path d="M20 25Q180 225 340 25" fill="none" stroke="#2659a0" stroke-width="2.5"/>
   <text x="180" y="16" text-anchor="middle">Squared error</text>
   <text x="20" y="146">0</text><text text-anchor="middle" x="180" y="146">Best weight here · 0.66</text><text x="340" y="146" text-anchor="end">1.32</text>
   <path d="M${X(left)} ${tangent(left)}L${X(right)} ${tangent(right)}" stroke="#b63920" stroke-width="2"/>
   <path d="M${X(v)} ${Y(loss)}L${X(next)} ${Y(nextLoss)}" stroke="#393931" stroke-dasharray="3 3"/>
   <circle cx="${X(v)}" cy="${Y(loss)}" r="5" fill="#b63920"/>
   <circle cx="${X(next)}" cy="${Y(nextLoss)}" r="7" stroke="#393931" stroke-width="2" fill="none"/></svg>`
  return [source('Advertising · market 171 · one training row')+plot+
    `<div class="mathStep"><span>● Now · ${fmt(v)}</span><span>○ Next · ${fmt(next)}</span></div>
    <div class="mathSum">Squared error · ${fmt(loss,4)} now → <b>${fmt(nextLoss,4)} next</b></div>`,
   'Slope · 2 × ('+fmt(prediction)+' − '+y+') × '+x+' = '+fmt(slope)+'. '+move+'.',
   'Prediction · '+fixed+' + '+x+' × '+fmt(v)+' = '+fmt(prediction)+'k. Step · '+fmt(v)+' − 0.01 × ('+fmt(slope)+') = '+fmt(next)+'. The red line shows the slope.']
 }
 function uncertainty(v){
  const {hist,first,last,n,correct,hits,preview,lo,hi}=calc.uncertainty(v)
  const peak=Math.max(...hist)
  const bars=hist.map((count,i)=>`<i class="${i+first===hits?'selected':i+first>=lo&&i+first<=hi?'within':''}" style="height:${count*78/peak}px"></i>`).join('')
  const chips=preview.map((idx,i)=>`<span class="${preview.indexOf(idx)!==i?'again':''}">${idx}</span>`).join('')
  return [source('Smarket · copy yesterday’s direction · 2005')+
    `<div class="mathKey">First 6 slips · 1–112 right, 113–252 wrong</div><div class="marketTape bootTape">${chips}</div>
    <div class="mathKey">1,000 scores · red marks resample ${v}</div>
    <div class="bootPlot" role="img" aria-label="Bootstrap accuracy histogram. Central 95% from ${pc(lo/n)} to ${pc(hi/n)}. This score occurred ${hist[hits-first]} times.">${bars}</div>
    <div class="mathStep"><span>${pc(first/n)}</span><b>95% · ${pc(lo/n)}–${pc(hi/n)}</b><span>${pc(last/n)}</span></div>`,
   'Sample '+v+' · '+hits+'/'+n+' correct ('+pc(hits/n)+'). Original · '+correct+'/'+n+' ('+pc(correct/n)+').',
   (new Set(preview).size<preview.length?'A slip came back twice! ':'Each slip goes back before the next draw. ')+'The interval describes uncertainty in average accuracy. One day can only be right or wrong.']
 }
 return {
  vectors:['TV budget',0,25,1,0,5,money,vectors,
   ['What if TV goes from $50k to $60k?',['Add 460 units','Add 1,880 units'],0,6,'TV adds 0.46 thousand units per $10k. The 1.88 weight belongs to radio.']],
  distributions:['Trading days',1,10,1,1,3,'',distributions,
   ['How often would four days all go Down?',['1 in 8','1 in 16'],1,4,'Each day halves the chance of keeping the streak. Four halves multiply to 1/16.']],
  likelihood:['Days observed',0,8,1,0,3,'',likelihood,
   ['Day 4 was Up. What happens to Down next?',['It falls','It rises'],0,4,'One more Up increases the total. The Down votes stay put, so their share shrinks.'],
   ['Starting votes per direction',[2,10]]],
  gradients:['TV weight',0,1.32,.02,.04,.46,'',gradients,
   ['At 0.86 we predict too much. Which way now?',['Raise the weight','Lower the weight'],1,.86,'The slope is +10. Subtract 0.1 to get 0.76 and cut the loss from 1 to 0.25.']],
  uncertainty:['Inspect a resample',1,1000,1,1,7,'',uncertainty,
   ['Can one row count twice in the same sample?',['Yes','No'],0,32,'With replacement, the same row can be selected again. Others are left out. The total stays at 252.']]
 }
}
module.exports={data,calculate,examples}
