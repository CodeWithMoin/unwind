// Sum the variance of each household total over its 25 ordered pairs.
function se(n,r){
 let variance=0
 for(const p of [.09,.08]){
  for(let i=0;i<5;i++)for(let j=0;j<5;j++)variance+=p*(1-p)*(i===j?1:r)*(n/5)
 }
 return Math.sqrt(variance)*100/n
}
require('./proof-scenes.cjs')('model-evaluation',{
 'randomized-experiments'(stage,{v,values,cells,dots},close){
  if(!stage){
   close(cells[6],90+v)
   close(cells[7],1100)
   close(cells[8],(90+v)/11)
   close(values[1],(2+v)/11)
  }else{
   const s=stage===1?se(v,0):se(11000,v)
   close(values[0],s,.000501)
   close(values[1],1-1.96*s,.000501)
   close(values[2],1+1.96*s,.000501)
   for(const dot of dots)close(dot[0],180)
  }
 }
})
