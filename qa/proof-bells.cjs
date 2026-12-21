const {groups}=require('../src/content/examples/mini-classification.cjs').data
const assert=require('node:assert/strict')
const pooled=groups.reduce((s,g)=>s+g[0]*g[3]**2,0)/10000
const height=(x,m,variance)=>-.5*(Math.log(2*Math.PI*variance)+(x-m)**2/variance)
function scores(x,v=0){
 const d=groups.map(([n,b,i,s,t])=>[Math.log(n),height(x,b,(s*s*(100-v)+pooled*v)/100),height(30,i,t*t)])
 const [a,b]=d
 return {a:Math.exp(a[1]),b:Math.exp(b[1]),extra:b[1]-a[1],odds:b.reduce((s,n,i)=>s+n-a[i],0)}
}
require('./proof-scenes.cjs')('classification',{
 'gaussian-naive-bayes'(stage,{v,dots,bars,values,hint},close){
  if(stage===2){
   const s=[1,1.5,2].map(x=>scores(x,v).odds)
   for(const [i,value] of s.entries())close(dots[i][1],44-13*value,.0001)
   close(values[0],s[1]-s[0],.000501)
   close(values[1],s[2]-s[1],.000501)
   if(v===100)assert.equal(values[0],values[1])
   return
  }
  const {a,b,extra,odds}=scores(v/1000)
  if(stage===0){
   close(values[0],a,.000051)
   close(values[1],b,.000051)
   close(values[2],Math.exp(extra))
   for(const [i,d] of [a,b].entries())close(dots[i][1],117-86*d,.0001)
   const balanceOdds=333/9667*Math.exp(extra)
   close(hint.split('about ')[1],100*balanceOdds/(1+balanceOdds))
  }else for(let i=0;i<2;i++){
   close(bars[i],100/(1+Math.exp(-odds-i*extra)),.0001)
   close(values[i],Math.exp(odds+i*extra),.000051)
  }
 }
})
