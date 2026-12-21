// Reuse the ISL fits so that the lab links and the plan agree on the data,
// split, objective and standardization. Only derived statistics go to the page.
const fit=require('../isl/isl-3.cjs').lessons[0].run(8,48)
const shrink=require('../isl/isl-6.cjs').lessons[2].run
const data={
 ads:{dots:require('../../../ad-dots.json'),x:fit.xMean,y:fit.yMean,xx:fit.xx,xy:fit.xy,yy:fit.bars[2][1]},
 auto:require('../../../auto-curves.json'),
 preview:require('../../../auto-guide.json'),
 penalties:Array.from({length:51},(_,i)=>{
  const {ridge,lasso,errors}=shrink(i/100,1)
  return [ridge,lasso,errors]
 })
}

function calculate({ads,auto,preview,penalties}){
 const {x,y,xx,xy,yy,dots}=ads
 const n=dots.length
 const best=xy/xx
 function line(gain){
  const b=gain/1000
  const a=y-b*x
  const predicted=a+b*dots[0][0]
  const residual=dots[0][1]-predicted
  const mse=(yy-2*b*xy+b*b*xx)/n
  return {a,b,predicted,residual,mse,rmse:Math.sqrt(mse),best:1000*best}
 }
 function descent(steps,rate=.25){
  // z is TV spending standardized using the training population denominator.
  const scale=Math.sqrt(xx/n)
  let w=0
  const path=[]
  for(let i=0;i<=steps;i++){
   const grad=2*(w-xy/(n*scale))
   const gain=1000*w/scale
   path.push({gain,w,grad,mse:line(gain).mse})
   w-=rate*grad
  }
  return {path,best:1000*best}
 }
 function curves(degree){
  const {beta,train,validation}=auto.models[degree-1]
  const predict=hp=>beta.reduceRight((sum,b)=>sum*((hp-100)/50)+b,0)
  return {train,validation,predicted:predict(auto.hp),actual:auto.mpg,
   points:Array.from({length:185},(_,i)=>predict(46+i))}
 }
 function penalty(lambda){
  const [ridge,lasso,errors]=penalties[Math.round(lambda*100)]
  return {ridge,lasso,errors,baseline:penalties[0][2][0]}
 }
 return {line,descent,curves,penalty,dots,preview}
}

function examples({fmt},calc){
 const blue='#2659a0',red='#b63920',ink='#23241f'
 const source=text=>'<div class="paySource">ISL · '+text+'</div>'
 const svg=(label,inside)=>`<svg class="fitScene" role="img" aria-label="${label}" viewBox="0 0 360 165">${inside}</svg>`
 const dot=(x,y,r=2.3,c=blue)=>`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${r}" fill="${c}"/>`
 const line=(x1,y1,x2,y2,c='#bcb8ab',width=1,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${width}" stroke-dasharray="${dash}"/>`
 const text=(x,y,t,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}">${t}</text>`
 const pair=(a,b)=>`<div class="mathStep"><span>${a}</span><b>${b}</b></div>`
 const number=v=>Math.round(v*1000).toLocaleString('en-US')
 const X=x=>30+x/300*315,Y=y=>132-y*4
 const background=calc.dots.slice(1).map(([x,y])=>dot(X(x),Y(y))).join('')
 function linear(v){
  const {a,b,predicted,residual,rmse,best}=calc.line(v)
  const [hx,hy]=calc.dots[0]
  const near=Math.abs(v-best)<.25
  const marks=svg('Sales versus TV spending. The vertical red segment is the error at $230,100.',
    line(X(0),Y(0),X(300),Y(0))+text(30,154,'$0','start')+text(180,154,'TV budget')+text(345,154,'$300k','end')+
    text(4,14,'30k','start')+text(8,135,'0','start')+text(39,14,'Sales','start')+
    '<g opacity=".6">'+background+'</g>'+line(X(0),Y(a),X(300),Y(a+300*b),ink,2.2)+
    line(X(hx),Y(predicted),X(hx),Y(hy),red,3)+dot(X(hx),Y(predicted),3.5,ink)+dot(X(hx),Y(hy),5,red))
  return [source('Advertising · 200 markets · background dots rounded')+marks+
    pair('Sold 22,100','Predicted '+number(predicted)),
    'Across 200 markets · RMSE '+number(rmse)+' units. '+(near?'Best slider setting.':'Try to get below 3,243.'),
    'Red market · '+number(Math.abs(residual))+' units too '+(residual>0?'low':'high')+'. The line pivots around the average budget and average sales.']
 }
 function descent(v,rate=.25){
  const {path,best}=calc.descent(v,rate)
  const last=path[v],prev=path[Math.max(v-1,0)]
  const X=i=>26+51*i,Y=g=>136-(g+50)*.62
  const direction=Math.abs(last.mse-prev.mse)<1e-8?'Unchanged':last.mse<prev.mse?'Smaller error':'Larger error'
  const chart=svg('TV slope after each update. Dashed line marks the least squares slope.',
    line(X(0),Y(best),X(6),Y(best),blue,1.5,'4 3')+line(X(0),Y(0),X(6),Y(0))+
    text(8,18,'Slope per $1k of TV','start')+text(14,Y(0)+4,'0')+text(353,18,'Target 47.54','end')+
    Array.from({length:7},(_,i)=>text(X(i),157,i)).join('')+
    path.map(({gain},i)=>(i?line(X(i-1),Y(path[i-1].gain),X(i),Y(gain),ink,2):'')+dot(X(i),Y(gain),i===v?5:3,i===v?red:ink)).join(''))
  return [source('Advertising · same 200 markets · step by step')+chart+
    pair('Step '+v+' · slope '+fmt(last.gain),'Loss '+fmt(last.mse,3)),
    v?direction+' · '+fmt(prev.mse,3)+' → '+fmt(last.mse,3)+'.':'Start flat. Always predict the mean.',
    (v?'Slope change · '+fmt(prev.gain)+' + '+fmt(2*rate)+' × ('+fmt(best)+' − '+fmt(prev.gain)+') ≈ '+fmt(last.gain)+'. ':'Loss is mean squared error. ')+(v===0?'Increase the step count to train.':rate===1?'The slope keeps jumping back and forth.':rate>1?'The jumps grow. Try a smaller learning rate.':rate===.5?'One update lands on the target for this scaling.':rate>.5?'We cross the target, but the misses shrink.':'Each step closes half the remaining gap.')]
 }
 function curves(degree){
  const {train,validation,predicted,actual,points}=calc.curves(degree)
  const X=hp=>30+(hp-46)*1.69,Y=mpg=>133-mpg*1.55
  const curve=points.map((v,i)=>(i?'L':'M')+fmt(X(i+46))+' '+fmt(Y(v))).join('')
  const plot=svg('Miles per gallon against horsepower. Beyond 220 hp the fitted curve has no training examples.',
    `<rect x="${X(220)}" y="7" width="24" height="126" fill="#f4e4d8"/>`+
    line(30,133,X(230),133)+text(6,16,'75','start')+text(10,136,'0','start')+text(36,16,'mpg','start')+
    text(30,156,'46','start')+text(178,156,'Horsepower')+text(348,156,'230','end')+
    calc.preview.slice(0,10).map(([hp,v])=>dot(X(hp),Y(v),3)).join('')+
    `<path d="${curve}" fill="none" stroke="${ink}" stroke-width="2.2"/>`+
    line(X(230),Y(predicted),X(230),Y(actual),red,2,'3 2')+
    dot(X(230),Y(actual),4,red)+`<circle cx="${X(230)}" cy="${Y(predicted)}" r="6" stroke="${ink}" stroke-width="2" fill="none"/>`)
  return [source('Auto · split C · 196 train, 196 validation')+plot+
   pair('Train '+fmt(train,3),'Validation '+fmt(validation,3)+' mpg'),
   'Validation car · 230 hp. Predicted '+fmt(predicted,1)+' mpg, measured '+actual+' mpg.',
   'Same cars at every degree. Lower validation RMSE wins. Blue shows 10 training cars. Shading starts beyond the training limit of 220 hp. '+(degree===8?'The curve shoots up here.':'Try degree 8.')]
 }
 function penalty(v){
  const {ridge,lasso,errors,baseline}=calc.penalty(v)
  const cell=w=>`<div class="weightCell"><span>${w===0?'Dropped':w.toFixed(3)}</span><i style="width:${50*Math.abs(w)}%;left:${50+Math.min(0,50*w)}%"></i></div>`
  const row=(name,weights,rmse)=>`<div>${name}</div>${weights.map(cell).join('')}<b>$${rmse.toFixed(1)}k</b>`
  return [source('Hitters · 197 train, 66 validation')+
   `<div class="shrinkGrid"><span>Model</span><span>Hits</span><span>At-bats</span><span>Error</span>
    ${row('Ridge',ridge,errors[0])}${row('Lasso',lasso,errors[1])}</div>
    <div class="mathSum">No penalty · $${baseline.toFixed(1)}k validation RMSE</div>`,
   !v?'Both start at the same least squares weights.':!lasso[0]?'Lasso predicts $506,870 for every player.':!lasso[1]?'Lasso keeps hits and drops at-bats.':'Both models still use both counts.',
   'Weight bars run from −1 to +1. Lower validation error wins on the same 66 players.']
 }
 return {
  'linear-regression':['Extra units per $1k of TV',0,100,.5,0,47.5,'',linear,
   ['Predict before trying 97. Will overall error rise or fall as the red miss shrinks?',['Falls','Rises'],1,97,'At slope 97 the red miss is only 21 units. Many other misses grow. The whole fit is even worse than a flat line.']],
  'gradient-descent':['Training steps',0,6,1,0,2,'',descent,
   ['Can the slope cross the target and still cut loss?',['Yes','No'],0,1,'At rate 0.75 the first update goes past 47.54 to 71.30. Loss still falls to 14.656.',.75],
   ['Learning rate',[.25,.5,.75,1,1.05]]],
  'polynomial-regression':['Polynomial degree',1,8,1,1,2,'',curves,
   ['From degree 7 to 8, training improves. Does validation also improve?',['Yes','No'],1,8,'Validation error jumps from 4.332 to 6.510 mpg. The 230 hp car is beyond the training range.']],
  'ridge-and-lasso':['Penalty λ',0,.5,.01,0,.05,'',penalty,
   ['If lasso drops both inputs at 0.50, what does it predict?',['Zero pay','Mean training pay'],1,.5,'We keep the intercept. With no inputs the prediction is the training mean, about $506,870.']]
 }
}
module.exports={data,calculate,examples}
