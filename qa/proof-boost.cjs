const assert=require('node:assert/strict')
const {boost}=require('../src/content/examples/mini-models.cjs').data
const raw=JSON.parse(boost.toString().split('/*boost*/')[1].split('\n')[0])
const training=raw.slice(0,24),mean=training.reduce((s,row)=>s+Math.log(row[2])/24,0)
const y=training.filter(row=>row[0]<5.5).map(row=>Math.log(row[2])-mean)
const avg=y.reduce((a,b)=>a+b)/y.length
const loss=d=>y.reduce((s,t)=>s+.5*(t-d)**2,0)
require('./proof-scenes.cjs')('trees-and-ensembles',{
 'gradient-boosting'(stage,{v,values,dots},close,num){
  if(!stage){
   const d=v===-.825?avg:v===-1.543?y[0]:v
   close(values[0],y[0]-d,.000501)
   close(values[1],avg-d,.000501)
   close(values[2],loss(d)-loss(0),.000501)
   close(dots[0][1],39-23*(loss(d)-loss(0)),.0001)
  }else if(stage===1){
   const objective=d=>loss(d)+.5*v*d*d
   const d=num(values[1])
   assert(objective(d)<objective(d+.001)&&objective(d)<objective(d-.001))
   close(values[2],d/2,.0008)
   close(dots[0][1],57-10*(objective(avg*11/(11+v))-loss(0)),.0001)
  }else{
   const cost=d=>4*Math.log1p(Math.exp(d))-v*d+.5*d**2
   const h=.001,g=(cost(h)-cost(-h))/(2*h),H=(cost(h)+cost(-h)-2*cost(0))/(h*h)
   close(values[1],-g/H)
   close(values[2],100/(1+Math.exp(g/H)))
   assert.equal(dots.length,4)
  }
 }
})
