const assert=require('node:assert/strict')
require('./proof-scenes.cjs')('data-foundations',{
 'split-without-leakage'(stage,{v,values,parts,bars},close){
  if(stage===0){
   assert.deepEqual(values,['Up',v?'Down':'Unknown'])
   assert.deepEqual(parts,['Day 4 close+0.351%','Day 5 guessUp','Day 5 close'+(v?'−0.143%':'Pending')])
  }else if(stage===1){
   const days=Array.from({length:8},(_,i)=>i+1)
   assert.deepEqual(parts,days.map(t=>t+' → '+(t+v)+(t+v<9?'Ready':'Wait')))
   const n=days.filter(t=>t+v<9).length
   assert.deepEqual(values,[n+' of 8',String(8-n)])
  }else{
   const days=Array.from({length:30},(_,j)=>j+1+v)
   const seen=days.filter(t=>t<121).length
   assert.deepEqual(values,['Day '+days.at(-1),seen===30?'Yes':'No'])
   close(bars[0],100*seen/90,.0001)
   close(bars[1],100*(30-seen)/90,.0001)
  }
 }
})
