const assert=require('node:assert/strict')
function distribution(p){
 let a=[1]
 for(let j=0;j<20;j++)a=Array.from({length:j+2},(_,i)=>(a[i-1]||0)*p+(a[i]||0)*(1-p))
 return a
}
const risk=(k,p=.5)=>distribution(p).slice(k).reduce((a,b)=>a+b)
require('./proof-scenes.cjs')('statistical-inference',{
 'testing-a-claim'(stage,{v,values,cells,dots},close,num){
  if(!stage){
   close(cells[0],distribution(.5)[v]*2**20)
   close(cells[2],risk(v+1)*2**20)
   close(cells[4],risk(v)*2**20)
   close(values[0],100*risk(v))
   assert.equal(values[1],risk(v)<.05?'Yes':'No')
  }else if(stage===1){
   assert.equal(dots.length,20)
   assert(dots.every(([x,y])=>y>=7&&x>=24&&x<=336))
   close(values[0],dots.filter(([x])=>x<24+312*v/100).length)
   const t=risk(15,v/100)
   if(values[1].startsWith('<'))assert(t>0&&t<.00001)
   else close(values[1],100*t,.000501)
  }else{
   const k=num(values[0])
   assert(risk(k)<=v/100&&risk(k-1)>v/100)
   close(values[1],100*risk(k))
   close(values[2],100*risk(k,.7))
   for(let i=0;i<3;i++){
    close(cells[2*i],100*risk(k+i-1))
    close(cells[2*i+1],100*risk(k+i-1,.7))
   }
  }
 }
})
