const assert=require('node:assert/strict')
const marks=[[100,100,50,50,0,0],[100,50,-50,50,-50,0],[100,0]]
require('./proof-scenes.cjs')('applied-ml',{
 'causal-experiments'(stage,{v,values,dots,selected},close){
  if(!stage){
   assert.equal(selected.length,4)
   close(values[2],marks[0][v])
   close(values[0],v<=3&&v!==2?2:1)
   close(values[1],v>=3?1:0)
  }else{
   const grades=stage===1?marks[0].slice(0,v):marks[v]
   close(values[0],grades.length)
   close(values[1],grades.reduce((a,b)=>a+b)/grades.length,.05001)
   assert.equal(dots.length,grades.length)
   dots.forEach(([,y],i)=>{close((92-y)/.7,grades[i]);assert(y>6&&y<136)})
  }
 }
})
