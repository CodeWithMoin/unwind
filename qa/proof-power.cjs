const assert=require('node:assert/strict')
// Integral by the midpoint rule, independent of the UI's Simpson rule.
function power(s){
 const cut=1.959963984540054*s
 let miss=0
 for(let i=0;i<2000;i++){
  const z=(-cut+(i+.5)*cut/1000-2)/s
  miss+=Math.exp(-z*z/2)
 }
 return 1-miss*cut/1000/(s*Math.sqrt(2*Math.PI))
}
const error=n=>Math.hypot(20/Math.sqrt(n),10/Math.sqrt(800-n))
assert.equal(Array.from({length:799},(_,i)=>i+1).sort((a,b)=>error(a)-error(b))[0],533)
require('./proof-scenes.cjs')('statistical-inference',{
 'power-and-sample-size'(stage,{v,values,dots},close,num){
  if(stage===1){
   const s=10*Math.sqrt(2/v)
   close(values[0],s,.000501)
   close(values[1].slice(1),1.959963984540054*s)
   close(values[2],power(s)*100)
   assert.equal(power(s)>=.8,v>=393)
  }else{
   const a=(stage?20:10)/Math.sqrt(v),b=10/Math.sqrt(800-v)
   close(values[0],a,.000501)
   close(values[1],b,.000501)
   close(values[2],Math.hypot(a,b),.000501)
   if(stage===2)close(dots[0][1],132-(error(v)-1)*102)
  }
 }
})
