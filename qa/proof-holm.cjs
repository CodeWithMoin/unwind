const assert=require('node:assert/strict')
// Exhaust the 2^20 complete sequences once. For each scheduled set of
// final looks, count paths whose smallest p-value reaches the limit.
const at=Array.from({length:21},(_,i)=>{
 let a=1,sum=0
 return Array.from({length:i+1},(_,j)=>{
  if(j)a=a*(i-j+1)/j
  sum+=a;return sum/2**i
 }).reverse()
})
const stop=Array(17).fill(0),split=Array(17).fill(0)
function walk(i,k,path){
 if(i===20){
  let best=1
  for(let n=1;n<=16;n++){
   best=Math.min(best,path[21-n])
   if(best<=.05)stop[n]++
   if(best<=.05/n)split[n]++
  }
  return
 }
 for(const next of [k,k+1]){path[i+1]=at[i+1][next];walk(i+1,next,path)}
}
walk(0,0,[])
console.log('Out of 1,048,576 · fixed',stop[1],'sequential',stop[16],'split',split[16])
require('./proof-scenes.cjs')('statistical-inference',{
 'multiple-tests-and-stopping'(stage,{v,values,cells,svgLabels},close){
  if(!stage){
   const valuesP=[.013,v,.04]
   let i=0
   while(i<3&&valuesP[i]*(3-i)<=.05)i++
   close(values[0],i);close(values[1],valuesP.filter(p=>p*3<=.05).length)
   assert.equal(cells[5],i===3?'Pass':'Skipped')
  }else if(stage===1){
   close(values[0],cells.filter(x=>x==='Real').length+1)
   close(cells[2*(3-v)],.05/v,.000051)
   close(values[2],5)
  }else{
   close(values[1],100*stop[v]/2**20)
   close(values[2],100*split[v]/2**20)
   close(svgLabels[1],100*stop[1]/2**20)
   assert(split[v]/2**20<=.05)
  }
 }
})
