const assert=require('node:assert/strict')
const a=require('../src/content/isl/isl-1.cjs').lessons[4].run(0,252).actualUp
const c=[0]
a.forEach(b=>c.push(c.at(-1)+b))
require('./proof-scenes.cjs')('applied-ml',{
 forecasting(stage,{v,values,dots,svgLabels},close){
  if(stage<2){
   let paths=[37]
   for(let h=1;h<=v;h++)paths=paths.flatMap(t=>[t+4,t-4])
   if(!stage){
    close(values[0],paths.length);close(values[1],paths.reduce((a,b)=>a+b)/paths.length)
    assert.equal(values[2],Math.min(...paths)+'–'+Math.max(...paths))
    assert.equal(dots.length,(v+1)*(v+2)/2)
    assert.deepEqual(svgLabels.slice(0,v+1).map(Number),[...new Set(paths)].sort((a,b)=>a-b))
   }else{
    const mse=paths.reduce((s,t)=>s+(t-37)**2,0)/paths.length
    close(values[0],Math.sqrt(mse));close(values[1],4)
    close(dots[0][1],135-9*Math.sqrt(mse))
   }
  }else{
   const squared=c.slice(v,v+243).map((s,i)=>(s-c[i]-v/2)**2)
   const mse=squared.reduce((a,b)=>a+b)/243
   close(values[0],v/2)
   close(values[1],Math.sqrt(v*.25),.000501)
   close(values[2],Math.sqrt(mse),.000501)
   close(dots[0][1],135-70*Math.sqrt(mse))
  }
 }
})
