// ISL Default, training on 8,000 cards, checking on the other 2,000.
// Each group aggregates two adjacent 5-point bins in Chapter 4.
const data={
 bins:require('../isl/isl-4.cjs').lessons[4].run(50,5).bins,
 expected:[16.9730208,8.8888402,8.2974146,7.913751,5.7986298,5.0472411,7.7906625,5.1609394,3.3635861,1.8285917],
 brier:[.0110994,.1255599,.1970452,.2724219,.2481411,.2272281,.2113343,.1974678,.0254959,.0074347]
}
function calculate({bins,expected,brier}){
 const sum=values=>values.reduce((a,b)=>a+b,0)
 function threshold(t,cost=5){
  const [tp,fp]=bins.map(row=>sum(row.slice(t/5)))
  const fn=79-tp,tn=1921-fp,n=tp+fp
  return {tp,fp,fn,tn,n,recall:tp/79,precision:n?tp/n:null,accuracy:(tp+tn)/2000,
    fpr:fp/1921,penalty:fp+cost*fn}
 }
 function calibration(t){
  const i=t/10
  const [hits,rest]=bins.map(row=>sum(row.slice(2*i,2*i+2)))
  const count=hits+rest,p=expected[i]/count,rate=hits/count
  return {hits,count,p,rate,expected:expected[i],gap:rate-p,score:brier[i]}
 }
 function audit(extra){
  const rate=(90+extra)/1100
  const delta=rate-.08
  const half=1.96*Math.sqrt((rate*(1-rate)+.08*.92)/1100)
  return {rate,delta,lo:delta-half,hi:delta+half}
 }
 return {threshold,calibration,audit}
}

function examples({fmt,pc},calc){
 const ink='#23241f',blue='#255c9f',red='#ad391e',gray='#656358'
 const chart=(h,aria,parts)=>`<svg viewBox="0 0 340 ${h}" role="img" aria-label="${aria}">${parts}</svg>`
 const text=(x,y,s,c=ink,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${c}">${s}</text>`
 const line=(x,y,u,v,c,w=1.5)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${w}"/>`
 const dot=(x,y,c,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const source=s=>'<div class="paySource">'+s+'</div>'
 const pair=(a,b)=>`<div class="mathStep"><span>${a}</span><b>${b}</b></div>`
 const pp=(n,d=1)=>(n>0?'+':'')+fmt(n*100,d)
 const rate=p=>p==null?'No alerts':pc(p)
 const series=Array.from({length:21},(_,i)=>calc.threshold(i*5))
 function threshold(t,cost=5){
  const {tp,fp,fn,tn,n,recall,precision,accuracy,fpr,penalty}=calc.threshold(t,cost)
  function plot(x,key,left,title,axis){
   const X=p=>x+8+125*p,Y=p=>125-91*p
   const path=series.filter(p=>p[key]!=null).map(p=>X(p[left])+','+Y(p[key])).join(' ')
   const point=series[t/5]
   return text(x+71,17,title)+text(x+71,148,axis,gray)+
    line(x+8,31,x+8,125,gray)+line(x+8,125,x+133,125,gray)+
    (key==='precision'?line(x+8,Y(79/2000),x+133,Y(79/2000),'#aaa69a'):line(x+8,125,x+133,Y(1),'#aaa69a'))+
    `<polyline points="${path}" stroke="${blue}" stroke-width="2.2" fill="none"/>`+
    (point[key]==null?text(x+61,75,'No alerts',red):dot(X(point[left]),Y(point[key]),red,5))
  }
  const picture=chart(155,'ROC and precision versus recall, both axes zero to one. False positive rate '+pc(fpr)+', recall '+pc(recall)+', precision '+rate(precision)+'.',
   plot(7,'recall','fpr','ROC · recall ↑','False alarm rate →')+
   plot(189,'precision','recall','Precision ↑','Recall →'))
  return [source('Default · red = '+t+'% cutoff · axes 0–100%')+picture+
    pair('Recall',tp+' / 79 = '+pc(recall))+
    pair('Precision',n?tp+' / '+n+' = '+pc(precision):'No alerts')+
    pair('False alarms',fp+' / 1,921 = '+pc(fpr))+
    pair('Missed '+fn,'Correctly quiet '+tn),
   n+' alerts · '+fmt(accuracy*100,2)+'% accurate · cost '+penalty+'.',
   fp+' false alarms + '+fn+' misses × '+cost+' = '+penalty+'. '+(n?'Changing the cost leaves both curves in place.':'Precision has no denominator when nothing is flagged.')]
 }
 function calibration(t){
  const {p,rate,hits,count,expected,gap,score}=calc.calibration(t)
  const X=v=>17+134*v,Y=v=>150-126*v
  const plot=chart(180,'Score groups and their observed default rates. Selected group: '+count+' cards, expected '+fmt(expected)+', observed '+hits+'.',
   line(17,20,17,150,gray)+line(17,150,151,150,gray)+line(17,150,151,24,'#9c9889',2)+
   Array.from({length:10},(_,i)=>{
    const g=calc.calibration(i*10)
    return dot(X(g.p),Y(g.rate),blue,3)
   }).join('')+
   line(X(p),Y(p),X(p),Y(rate),red,2.5)+dot(X(p),Y(rate),red,5)+
   text(5,14,'Observed ↑',gray,'start')+text(17,172,'Predicted →',gray,'start')+
   text(190,29,'Predicted',gray,'start')+text(190,50,pc(p),ink,'start')+
   text(190,78,'Observed · '+hits+'/'+count,gray,'start')+text(190,99,pc(rate),red,'start')+
   text(190,127,'Gap in points',gray,'start')+text(190,148,pp(gap),ink,'start'))
  return [source('Default · 2,000 simulated cards · both axes 0–100%')+plot+
    pair('One outcome changes the rate by',fmt(100/count,2)+' pts')+pair('Expected defaults',fmt(expected))+pair('Observed defaults',hits+' of '+count),
   'Brier score '+score.toFixed(4)+' · lower is better.',
   'Each dot groups similar predictions. On the diagonal, the two rates match. '+(count<20?'Only '+count+' cards here. A few outcomes can move this dot a long way.':'Look for a pattern across groups and check it on new data.')]
 }
 function audit(extra){
  const {rate,delta,lo,hi}=calc.audit(extra)
  const x=v=>50+1250*v
  const interval=chart(79,'Approximate 95% interval from '+pp(lo,2)+' to '+pp(hi,2)+' percentage points. Zero means no difference.',
   text(5,19,'95% interval · change in points',gray,'start')+
   line(x(-.03),43,x(.22),43,'#cdc8bc',1)+line(x(0),24,x(0),57,ink,1.6)+
   line(x(lo),43,x(hi),43,blue,4)+line(x(lo),36,x(lo),50,blue,2)+line(x(hi),36,x(hi),50,blue,2)+dot(x(delta),43,red,5)+
   [-3,0,5,10,15,20].map(t=>text(x(t/100),73,t,gray)).join(''))
  const bar=(name,seen,label)=>pair(name,label)+`<div class="foundationRail"><i style="width:${seen/11}%"></i></div>`
  return [source('Illustrative A/B test · 1,100 assigned to each page')+
   `<div class="clockScores">${bar('Old page',1100,'1,100 logged')}${bar('New page',900,'900 logged · 200 missing')}</div>`+
   pair('Old click rate','88 / 1,100 = 8%')+pair('New report','90 / 900 = 10%')+
   pair('Clicks','90 + '+extra+' = '+(90+extra))+
   pair('Visitors','900 + 200 = 1,100')+
   `<div class="mathSum">(90 + ${extra}) ÷ 1,100 = <b>${fmt(100*rate,2)}%</b></div>`+interval,
   'Estimated change · '+pp(delta,2)+(fmt(delta*100,2)===1?' percentage point.':' percentage points.'),
   'If those clicks are confirmed, an approximate 95% interval runs from '+pp(lo,2)+' to '+pp(hi,2)+' points. '+(lo<=0?'A loss remains plausible.':'Confirm the missing data before drawing conclusions.')]
 }
 return {
  'thresholds-roc-and-precision-recall':['Alert cutoff',0,100,5,50,20,'%',threshold,
   ['At 5 per miss, which cutoff costs less?',['20%','50%'],0,20,'The 20% rule costs 205 versus 285 at 50%. It also sends 104 alerts instead of 34.',5],
   ['Cost per miss',[1,5,10],5]],
  'probability-calibration':['Score group',0,90,10,0,80,v=>v+'% to <'+(v+10)+'%',calibration,
   ['In the 80–90% group, would one fewer default bring the rate below the average prediction?',['Yes','No'],0,80,'Three out of four is 75%, below the 84.1% average prediction. Small groups are sensitive to a single result.']],
  'randomized-experiments':['Clicks among the missing 200',0,200,1,0,9,'',audit,
   ['If nine missing visitors clicked, can the interval still include a loss?',['Yes','No'],0,9,'99 out of 1,100 is 9%. The estimated lift is one point and the interval crosses zero.']]
 }
}
module.exports={data,calculate,examples}
