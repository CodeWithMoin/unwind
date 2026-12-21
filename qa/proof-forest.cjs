// Count all diagonal and ordered covariance terms to independently check the simplified curve.
require('./proof-scenes.cjs')('trees-and-ensembles',{
 'random-forests'(stage,{v,dots,values},close){
  const n=stage===2?10:v,rho=stage===2?v:.2,s2=stage===2?1.5:1
  let sum=0
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)sum+=i===j?s2:rho*s2
  const y=sum/n**2
  if(!stage){
   close(values[0],n*n)
   close(values[1],sum)
   close(values[2],y,.000501)
  }else if(stage===1){
   close(values[1],100*y-20,.05001)
   close(values[2],100*y,.05001)
   close(dots[0][1],132-y*109,.0001)
  }else{
   close(values[0],y,.000501)
   close(values[1],.28)
   close(dots[0][1],140-y*80,.0001)
  }
 }
})
