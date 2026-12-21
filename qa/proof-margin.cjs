const assert=require('node:assert/strict')
const lessons=require('../src/content/isl/isl-9.cjs').lessons
require('./proof-scenes.cjs')('classification',{
 'kernel-svm'(stage,{v,values,contributions,dots,bars,hint},close,num){
  if(stage===0){
   const {rows,safe,gap,nearest}=lessons[0].run(v,0)
   assert.equal(safe,7)
   assert.equal(dots.length,7+nearest.length)
   close(values[1],gap,.000501)
   close(values[2],gap*2,.000501)
   for(const {x,y} of rows)assert(dots.some(([a,b])=>a===40+x*56&&b===239-y*56))
  }else if(stage===1){
   const {point}=lessons[1].run(v,1)
   close(values[0],point.signed,.000051)
   close(values[1],point.slack,.000051)
   close(dots[0][0],76+145*point.signed,.0001)
   if(v===2)assert.match(hint,/correct but inside/)
  }else{
   const {score,redSum,blueSum,b}=lessons[2].run(.7,v)
   const max=Math.max(redSum,-blueSum,-b)
   close(values[0],score,.000051)
   assert.equal(values[1],score>0?'Red':'Blue')
   ;[redSum,blueSum,b].forEach((n,i)=>{
    close(num(contributions[i]),n,.000501)
    close(bars[i],50*Math.abs(n)/max,.0001)
   })
  }
 }
})
