const m=require('../src/content/examples/mini-audit.cjs'),assert=require('node:assert/strict')
const cases=m.calculate(m.data)
require('./proof-scenes.cjs')('model-evaluation',{
 'thresholds-roc-and-precision-recall'(stage,{v,dots,cells,values,hint},close){
  if(!stage){
   close(values[0],100-v)
   close(values[1],4*v)
   for(let i=0;i<2;i++)close(dots[i][1],138-.29*(i?4*v:100-v),.0001)
   return
  }
  const c=stage===1?v:5
  let min=Infinity,winner
  for(let t=100;t>=0;t-=5){
   const r=cases.threshold(t,c)
   if(stage===2&&r.n>v)continue
   if(r.penalty<min){min=r.penalty;winner=t}
  }
  close(values[2],min)
  if(stage===1){
   close(values[0],100/(c+1))
   close(values[1],winner)
   for(let i=0;i<cells.length;i+=3)close(cells[i+2],+cells[i]+c*cells[i+1])
  }else{
   close(values[0],winner)
   close(values[1],cases.threshold(winner,c).n)
   assert(+values[1]<=v)
   const lo=winner===100?90:winner-5
   const {tp,fp}=cases.threshold(lo)
   assert(hint.includes((tp-cases.threshold(winner).tp)+' defaults and '+(fp-cases.threshold(winner).fp)+' false alarms'))
   assert.equal(dots.length,19)
   const {n}=cases.threshold(winner,c)
   close(dots[winner/5-2][0],34+1.81*n,.0001)
   close(dots[winner/5-2][1],137-.51*(min-200),.0001)
  }
 }
})
