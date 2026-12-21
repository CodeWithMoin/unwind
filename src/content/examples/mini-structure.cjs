// Teaching extensions using the preceding clustering map, USArrests and
// the same every-fifth-row holdout as the introductory Default lesson.
const {points}=require('./mini-groups.cjs').data
const {r,dots}=require('../isl/isl-10.cjs').lessons[0].run(0,1)
const data={x:points.map(p=>p[0]),r,dots,
 // Cumulative defaults found and cutoff scores at each block of ten reviews.
 ranks:[
  [[7,12,16,20,25,29,34,35,36,37,39,41,42,43,45,47,48,50,50,52],
   [2.9327,2.7942,2.7129,2.6092,2.5318,2.4793,2.4008,2.3356,2.3125,2.2819,2.2483,2.2096,2.1904,2.1689,2.1479,2.1283,2.1191,2.0873,2.0684,2.0444]],
  [[9,17,23,26,30,35,40,42,45,49,52,53,54,54,54,57,58,58,59,61],
   [2.6917,2.5085,2.4341,2.2154,2.1266,2.0406,1.9865,1.9117,1.8583,1.811,1.7445,1.7074,1.6693,1.6071,1.5476,1.5077,1.4547,1.4309,1.4047,1.372]]
 ]}
function calculate({x,r,dots,ranks}){
 function mixture(rounds,sd=8){
  const sum=a=>a.reduce((s,v)=>s+v,0)
  const density=(v,c)=>Math.exp(-.5*((v-c)/sd)**2)/(sd*Math.sqrt(2*Math.PI))
  let a=20,b=40,p=.5
  for(let i=0;i<=rounds;i++){
   const left=v=>p*density(v,a),right=v=>(1-p)*density(v,b)
   const total=v=>left(v)+right(v)
   const credits=x.map(v=>left(v)/total(v))
   const count=sum(credits)
   if(i===rounds)return {a,b,p,credits,count,left,right,loglik:sum(x.map(v=>Math.log(total(v))))}
   a=sum(x.map((v,j)=>v*credits[j]))/count
   b=sum(x.map((v,j)=>v*(1-credits[j])))/(x.length-count)
   p=count/x.length
  }
 }
 function pca(angle,scale=1){
  const u=Math.cos(angle*Math.PI/180),v=Math.sin(angle*Math.PI/180)
  const rows=dots.map(([x,y])=>{
   const s=x*u+scale*y*v
   return {x,y:y*scale,score:s,px:s*u,py:s*v}
  })
  const kept=(u*u+scale*scale*v*v+2*scale*r*u*v)/(1+scale*scale)
  return {rows,u,v,kept,lost:1-kept}
 }
 function review(n,rule='Unusual'){
  const i=n/10-1
  const [hits,scores]=ranks[rule==='Unusual'?0:1]
  const found=hits[i]
  return {found,missed:79-found,alarms:n-found,precision:found/n,recall:found/79,score:scores[i],other:ranks[rule==='Unusual'?1:0][0][i]}
 }
 return {x,mixture,pca,review}
}

function examples({fmt,pc},calc){
 const blue='#255c9f',red='#b63920',ink='#23241f'
 const source=s=>'<div class="paySource">'+s+'</div>'
 const svg=(label,inside)=>`<svg viewBox="0 0 340 182" role="img" aria-label="${label}">${inside}</svg>`
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const line=(x,y,u,v,c,w=1.4,dash='none')=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}"/>`
 const label=(x,y,s,c=ink)=>`<text x="${x}" y="${y}" fill="${c}">${s}</text>`
 const pair=(a,b)=>`<div class="mathStep"><span>${a}</span><b>${b}</b></div>`
 function mixture(v,sd=8){
  const {a,b,p,credits,left,right,loglik}=calc.mixture(v,sd)
  const X=x=>10+5*x
  const Y=d=>145-1740*d
  const path=(f,c)=>`<path stroke="${c}" stroke-width="2.5" fill="none" d="${Array.from({length:129},(_,i)=>(i?'L':'M')+X(i/2)+' '+fmt(Y(f(i/2)))).join('')}"/>`
  const probe=calc.x[6],share=credits[6]
  const chart=svg('Weighted Gaussian curves and the eight map coordinates. Sample 7 gets '+pc(share)+' in A.',
   label(9,19,'A · center '+fmt(a,1),blue)+label(196,19,'B · center '+fmt(b,1),red)+
   line(10,145,330,145,'#aaa69a')+path(left,blue)+path(right,red)+
   line(X(probe),33,X(probe),145,ink,1.4,'4 3')+label(X(probe)+5,42,'x = '+probe)+
   dot(X(probe),Y(left(probe)),4,blue)+dot(X(probe),Y(right(probe)),4,red)+
   calc.x.map((x,i)=>dot(X(x),145,i===6?5:2.5,ink)).join('')+label(10,170,'0')+label(83,170,'Map coordinate →')+label(306,170,'64'))
  return [source('NCI60 · first map coordinate · weighted bell curves')+chart+pair('Sample 7 only','A '+pc(share)+' · B '+pc(1-share)),
   'All 8 samples · A’s mixture weight is '+pc(p)+'.',
   'At the dashed line, blue height ÷ combined height gives A’s share of sample 7. Log likelihood measures the overall fit ('+loglik.toFixed(3)+').']
 }
 function pca(angle,scale=1){
  const {rows,u,v,kept,lost}=calc.pca(angle,scale)
  const X=x=>102+x*(scale===1?29:17),Y=y=>92-y*(scale===1?29:17)
  const size=scale===1?2.62:4.35
  const focal=rows[0]
  const chart=svg('Sixteen example states with perpendicular lines from each measurement to its projection. '+pc(kept)+' of variance retained over all 50.',
   line(21,92,183,92,'#bfbdb5')+line(102,10,102,174,'#bfbdb5')+
   line(X(-size*u),Y(-size*v),X(size*u),Y(size*v),ink,2)+
   rows.map(({x,y,px,py},i)=>line(X(x),Y(y),X(px),Y(py),i===0?ink:'#b3ada1',i===0?2:1)+dot(X(x),Y(y),i===0?5:3,blue)+dot(X(px),Y(py),i===0?4:2.3,red)).join('')+
   label(196,34,'Blue · original',blue)+label(196,57,'Red · projection',red)+
   label(196,92,'California')+label(196,111,'Position '+fmt(focal.score))+
   label(196,144,'All 50 states')+label(196,163,'Lost '+pc(lost)))
  return [source('USArrests · murder → · assault ↑ · 16 states shown')+chart,
   'One direction keeps '+pc(kept)+' of the variation.',
   'The score is a position along the black line, measured from its center. Follow California’s large red dot. '+(scale===1?'Both columns have unit spread.':'Doubling vertical spread changes the best angle.')]
 }
 function review(n,rule='Unusual'){
  const {found,alarms,missed,precision,recall,score,other}=calc.review(n,rule)
  const bar=(left,right,fraction)=>pair(left,right)+`<div class="foundationRail"><i style="width:${100*fraction}%"></i></div>`
  return [source('Default · 2,000 simulated cards · rank first, then reveal outcomes')+
    `<div class="clockScores">${bar('Of '+n+' reviewed',found+' defaulted',precision)}
    ${bar('Of 79 defaults',found+' found',recall)}</div>`+
    `<div class="mathSum">${alarms} false alarms · ${missed} defaults missed</div>`,
   'Precision '+pc(precision)+' · recall '+pc(recall)+'.',
   (rule==='Unusual'?'An unusual income or balance raises the score.':'Only a higher balance raises this score.')+' Cutoff '+fmt(score,2)+'. With '+n+' reviews, '+(rule==='Unusual'?'High balance':'Unusual')+' finds '+other+' of 79.']
 }
 return {
  'gaussian-mixtures':['EM rounds',0,6,1,0,2,'',mixture,
   ['At spread 8, does sample 7 favor A after one update?',['Yes','No'],0,1,'Its share in A rises from 40.7% to 64.1% after the centers and weights change.',8],
   ['Fixed spread',[5,8,12],8]],
  'pca-svd':['Direction',0,180,1,0,45,'°',pca,
   ['At equal scale, does rotating 90° from 45° retain the same amount?',['Yes','No'],1,135,'At 135° the line captures only 9.9%. It points across the cloud instead of along it.',1],
   ['Vertical scale',[1,2]]],
  'anomaly-detection':['Review budget',10,200,10,10,20,' cards',review,
   ['With 20 reviews, does high balance alone catch more defaults?',['Yes','No'],0,20,'It catches 17. Distance from average catches 12, because an unusual income can also increase that score.','High balance'],
   ['Rank by',['Unusual','High balance']]]
 }
}
module.exports={data,calculate,examples}
