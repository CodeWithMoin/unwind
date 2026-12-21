const assert=require('node:assert/strict')
const hp=38.46944359711783,lb=848.9841965154478
require('./proof-scenes.cjs')('data-foundations',{
 'prepare-features'(stage,{v,values,cells,bars,hint},close){
  const parts=[[1,335],[53,26]].map(([x,y])=>stage?[x/hp,y/lb*Math.sqrt(stage===2?v:1)]:[x,y/10**v])
  const dist=parts.map(([x,y])=>Math.hypot(x,y))
  dist.forEach((d,i)=>close(values[i],stage===1?d:d*d,stage===1?.000051:.000501))
  if(stage===1){
   close(cells[1],3504/10**v,.000501)
   close(cells[3],335/10**v,.000501)
   close(cells[5],lb/10**v,.000501)
   close(cells[6],335/lb,.000051)
   assert.equal(cells[6],cells[7])
  }else{
   assert(hint.startsWith(dist[0]<dist[1]?'Mustang':'Mercedes'))
   const max=Math.max(...dist)
   assert.equal(bars.length,4)
   parts.flat().forEach((f,i)=>close(bars[i],100*(f/max)**2,.0001))
  }
 }
})
