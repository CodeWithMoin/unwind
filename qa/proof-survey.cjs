const assert=require('node:assert/strict')
require('./proof-scenes.cjs')('data-foundations',{
 'sampling-and-selection'(stage,{v,values,cells,bars},close,num){
  const x=134.5851391433311,y=98.2460217135995
  if(stage===0){
   const targets=[v*30,3000-v*30]
   close(values[0],(x*1111+y*1889)/3000)
   close(values[1],y+(x-y)*v/100)
   assert.deepEqual([cells[1],cells[4]].map(num),targets)
   close(cells[2],targets[0]/1111);close(cells[5],targets[1]/1889)
   assert.deepEqual(bars,[v,100-v])
  }else if(stage===1){
   close(cells[1],x-v)
   close(values[0],(3*x+2*y)/5)
   close(values[1],(3*(x-v)+2*y)/5)
  }else{
   const p=v/3000
   // Normalized weights. The sum of their squares is the variance for unit variance.
   const variance=p*p/1111+(1-p)**2/1889
   close(bars[0],100/variance/3000,.0001)
   close(cells[1],v/1111,.00051)
   close(cells[3],(3000-v)/1889,.00051)
   assert.equal(num(values[0]),3000)
   assert.equal(num(values[1].replace('≈ ','')),Math.round(1/variance))
  }
 }
})
