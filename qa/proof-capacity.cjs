const assert=require('node:assert/strict')
function distribution(group){
 const d=new Float64Array(1001)
 d[0]=1
 for(let n=0;n<1000;n+=group){
  const p=n<600?.05:.25
  for(let j=n+group;j>=0;j-=group)d[j]=d[j]*(1-p)+(j?d[j-group]*p:0)
 }
 return d
}
const cache=[1,2,5,10,20].map(distribution)
const tail=(d,c)=>d.slice(c+1).reduce((s,p)=>s+p,0)
require('./proof-scenes.cjs')('applied-ml',{
 'deployment-drift'(stage,{v,values},close){
  if(!stage){
   close(values[0],(100-v)*.5);close(values[1],v*2.5)
   close(values[2],50+2*v)
  }else{
   const dist=cache[stage===1?0:v],cap=stage===1?v:150
   const mean=dist.reduce((s,p,i)=>s+i*p,0)
   const variance=dist.reduce((s,p,i)=>s+(i-mean)**2*p,0)
   close(values[0],mean);close(values[1],Math.sqrt(variance))
   const prob=tail(dist,cap)
   if(values[2].startsWith('<'))assert(prob>0&&prob<.0001)
   else if(values[2].startsWith('>'))assert(prob>.9999&&prob<1)
   else close(values[2],prob*100)
  }
 }
})
