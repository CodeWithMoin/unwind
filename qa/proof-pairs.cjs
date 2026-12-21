const assert=require('node:assert/strict')
require('./proof-scenes.cjs')('statistical-inference',{
 'paired-and-clustered-data'(stage,{v,values,svgLabels,cells},close){
  const k=stage===2?2:v
  const diff=Array.from({length:100},(_,i)=>i<k?-1:i<2*k+8?1:0)
  const sq=diff.reduce((a,b)=>a+(b-.08)**2,0)
  if(!stage){
   const [a,b,c,d]=cells.map(Number)
   assert.equal(a+b,80)
   assert.equal(a+c,88)
   assert.equal(a+b+c+d,100)
   close(values[0],c);close(values[1],b);close(values[2],c-b)
  }else if(stage===1){
   let p=[1]
   for(const d of diff)if(d)p=Array.from({length:p.length+1},(_,j)=>((p[j-1]||0)+(p[j]||0))/2)
   close(values[2],p.reduce((s,r,j)=>s+(Math.abs(j-(4+k))>=4?r:0),0),.000051)
   close(values[1],p.length-1)
   close(svgLabels[1],Math.sqrt(sq))
   close(svgLabels[3],Math.sqrt(80*.2+88*.12))
  }else{
   let variance=0
   for(let i=0;i<100;i++)for(let j=0;j<100;j++)variance+=i===j?1:Math.floor(i/10)===Math.floor(j/10)?v:0
   close(values[0],variance/100)
   close(values[1],Math.sqrt(variance/100))
   close(values[2],1e4/variance,.05001)
   close(svgLabels[3],Math.sqrt(sq*variance/100))
  }
 }
})
