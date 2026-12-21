const assert=require('node:assert/strict')
require('./proof-scenes.cjs')('applied-ml',{
 'off-policy-evaluation'(stage,{v,values,cells},close){
  if(!stage){
   close(values[0],v/10)
   close(cells[0],100-v);close(cells[2],.9*v);close(cells[4],.1*v)
   if(v){close(values[1],100/v);close(values[2],10)}
   else assert.equal(values[2],'Unknown')
   return
  }
  const p=stage===1?v/1000:.02,w=stage===1?100/v:v
  let a=[1]
  for(let j=0;j<100;j++)a=Array.from({length:j+2},(_,i)=>(1-p)*(a[i]||0)+p*(a[i-1]||0))
  const loss=c=>a.reduce((s,b,i)=>s+b*(w*i-c)**2,0)
  const mean=a.reduce((s,b,i)=>s+b*i*w,0)
  if(stage===1){
   close(values[0],100*a[0],.000501)
   close(values[1],mean);close(values[2],Math.sqrt(loss(mean)))
  }else{
   close(values[0],mean);close(values[1],Math.sqrt(loss(mean)))
   close(values[2],Math.sqrt(loss(10)))
  }
 }
})
