const {p,q,r}=require('../src/content/isl/isl-6.cjs').lessons[2].run(0,1)
const assert=require('node:assert/strict')
require('./proof-scenes.cjs')('regression',{
 'ridge-and-lasso'(stage,{v,values,dots,hint},close){
  if(stage===0){
   const F=w=>.5*((w-p)**2+1-p*p)
   close(values[0],F(v),.0000051)
   close(values[1],(F(v+.00001)-F(v-.00001))/.00002,.0000051)
   close(dots[0][1],121-100*(F(v)-.4)/.15,.0001)
  }else if(stage===1){
   const w=p/(1+v),u=Math.max(p-v,0)
   close(values[0],w,.000051)
   close(values[1],u,.000051)
   ;[w,u].forEach((x,i)=>close(dots[i][1],120-232*x,.0001))
  }else{
   // Solve the two-feature problem on the active positive/negative branch,
   // then check both KKT conditions, including the one-feature and zero cases.
   const b=Math.min(0,(q+v-r*(p-v))/(1-r*r))
   const a=Math.max(p-v-r*b,0),res=q-r*a
   close(values[0],a,.000501)
   close(values[1],res,.000501)
   close(values[2],b,.000501)
   const limit=Array.from({length:10},(_,i)=>(i+1)/20).find(x=>x>=Math.abs(res)&&x>=v)
   close((dots[0][0]-180)/145*limit,res,.000001)
   for(const [coef,g] of [[a,a+r*b-p],[b,b+r*a-q]]){
    if(coef===0)assert(Math.abs(g)<=v+1e-10)
    else close(g,-Math.sign(coef)*v,1e-10)
   }
   if(v===.01)assert.match(hint,/Outside/)
   if(v===.02)assert.match(hint,/Inside/)
  }
 }
})
