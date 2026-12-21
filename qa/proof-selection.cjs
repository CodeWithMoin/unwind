const assert=require('node:assert/strict')
require('./proof-scenes.cjs')('model-evaluation',{
 'cross-validation-and-tuning'(stage,{v,values,dots,cells,selected},close){
  const delta=stage===1?v:2,matched=stage===2?v/100:.5
  let sum=0,count=0
  for(const a of [-1,1])for(const b of [-1,1]){
   if(!stage&&count===v)continue
   const weight=stage?(a===b?matched:1-matched)/2:1/v
   if(stage===2)close(cells[3*count],100*weight)
   sum+=Math.max(90+delta*a,90+delta*b)*weight
   count++
  }
  if(!stage)assert.equal(selected.length,v)
  else close(values[0],sum-90)
  close(values.at(-2),sum)
  close(values.at(-1),90)
  if(stage===1)close(dots[0][1],119-17*(sum-90))
 }
})
