const assert=require('node:assert/strict')
require('./proof-scenes.cjs')('math',{
 likelihood(stage,{v,dots,values},close){
  if(stage<2){
   const p=v/100,q=p*p*p*(stage?1-p:1)
   if(values[0].startsWith('<'))assert(q>0&&q<1e-5)
   else close(values[0],100*q,.000501)
   if(q)close(values[1],3*Math.log(p)+(stage?Math.log1p(-p):0),.000501)
   else assert.equal(values[1],'−∞')
   close(dots[0][0],22+316*p)
   close(dots[0][1],123-100*q/(stage?27/256:1))
  }else{
   // Numerical integration and search independent of the analytic Beta formulas.
   let count=0,sum=0,best=-1,peak
   for(let j=0;j<=20000;j++){
    const p=j/20000,density=(p*(1-p))**(v-1)*p**3
    if(density>best){peak=p;best=density}
    sum+=density*p;count+=density
   }
   close(values[0],peak*100,.054)
   close(values[1],sum/count*100,.054)
   close(dots[0][0],22+316*peak,.01)
   assert.equal(values[2],(v+3)+' / '+(2*v+3))
  }
 }
})
