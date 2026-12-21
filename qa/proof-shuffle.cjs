// Re-evaluate all 8! permutations directly from the five fitted stumps.
// Heap's algorithm visits each ordering once, including duplicate years.
const assert=require('node:assert/strict')
const {base,heldOut,history}=require('../src/content/examples/mini-models.cjs').data.boost(5,2)
function score(i,j){
 const [years]=heldOut[j],[,hits,pay]=heldOut[i]
 const pred=base+history.reduce((s,h)=>s+([years,hits][h.j]<h.cut?h.a:h.b)/2,0)
 return {years,pred,loss:(pred-Math.log(pay))**2}
}
const loss=p=>p.reduce((s,j,i)=>s+score(i,j).loss/8,0)
const order=heldOut.map((_,i)=>i)
const shifts=order.map(k=>loss(order.map(j=>(j+k)%8)))
const all=[]
function permute(n){
 if(n===1)return all.push(loss(order))
 permute(n-1)
 for(let i=0;i<n-1;i++){
  const j=n%2===0?i:0
  ;[order[j],order[n-1]]=[order[n-1],order[j]]
  permute(n-1)
 }
}
permute(8)
const mean=values=>values.reduce((a,b)=>a+b)/values.length
assert.equal(all.length,40320)
assert(Math.abs(mean(shifts)-mean(all))<1e-11)
require('./proof-scenes.cjs')('trees-and-ensembles',{
 'model-interpretation'(stage,{v,values,hint,dots,grid},close){
  if(stage===0){
   const s=score(0,v-1)
   close(values[0],s.years)
   close(values[1],s.pred,.000501)
   close(values[2],Math.log(heldOut[0][2]),.000501)
   close(dots[v-1][1],107-(s.pred-5.4)*64,.0001)
   close(hint.split('≈ ')[1],s.loss,.000501)
  }else if(stage===1){
   assert.equal(grid,8*v)
   close(values[1],shifts[v-1],.000501)
   close(values[2],mean(shifts.slice(0,v)),.000501)
   if(v===8)close(hint.split('importance ')[1],mean(all)-loss(heldOut.map((_,i)=>i)),.000501)
  }else{
   close(values[0],100*shifts.filter(x=>x>=v).length/8)
   close(values[1],100*all.filter(x=>x>=v).length/40320)
  }
 }
})
