const assert=require('node:assert/strict')
require('./proof-scenes.cjs')('math',{
 distributions(stage,{v,values,patterns},close){
  if(!stage){
   const matches=[1,3,3,1][v]
   assert.equal(patterns.filter(s=>s==='Yes').length,matches)
   close(values[0],matches)
   close(values[1],12.5*matches)
  }else if(stage===1){
   const p=v/100,q=1-p
   const risks=[q**3,q*q*p,q*p*q,q*p*p,p*q*q,p*q*p,p*p*q,p**3]
   patterns.forEach((s,i)=>s.startsWith('<')?assert(risks[i]>0&&risks[i]<.001):close(s,100*risks[i],.05001))
   close(values[0],100*p*p*q)
   close(values[1],100*(risks[3]+risks[5]+risks[6]))
  }else{
   close(values[0],1.5)
   close(values[1],(100-v)*3/8)
   close(values[2],(100-v)/8+v/2)
  }
 }
})
