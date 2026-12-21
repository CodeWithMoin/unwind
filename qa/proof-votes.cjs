const assert=require('node:assert/strict')
const coords=[[3,4],[2,2],[4,4],[1,4],[2,1],[4,3],[4,1]]
require('./proof-scenes.cjs')('classification',{
 'nearest-neighbors'(stage,{v,votes,patterns,values,bars},close){
  if(!stage){
   // Work on an integer grid with ties ordered by ID.
   const ranking=coords.map(([x,y],i)=>[i+1,(10*x-Math.round(10*v))**2+(10*y-26)**2]).sort((a,b)=>a[1]-b[1])
   const [a,b,c]=ranking.map(([i])=>i)
   assert.deepEqual(votes,[a,a,b,c])
   assert.deepEqual(values,[a<=4?'Red':'Blue',[a,b,c].filter(x=>x<=4).length>1?'Red':'Blue'])
   return
  }
  if(stage===1){
   const p=v/100
   close(values[0],v)
   close(values[1],100*p*p*(3-2*p),.05001)
   const counts=[3,2,2,2,0,1,1,1]
   assert.equal(patterns.length,8)
   counts.forEach((k,i)=>close(patterns[i],100*p**k*(1-p)**(3-k),.05001))
  }else{
   close(bars[0],(100-v)*.896,.0001)
   close(bars[1],v*.8,.0001)
   close(values[0],89.6-.096*v,.05001)
   close(values[1],9.6-.096*v,.05001)
  }
 }
})
