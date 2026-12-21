const assert=require('node:assert/strict')
const rows=require('../src/content/isl/isl-4.cjs').lessons[1].run(0,0).strata
const sum=a=>a.reduce((x,y)=>x+y)
require('./proof-scenes.cjs')('statistical-inference',{
 'confounding-and-standardization'(stage,{v,values,cells,dots},close){
  if(!stage){
   const [a,b,c,d]=rows[v]
   close(cells[2],100*d/c)
   close(cells[3],100*b/a)
   close(values[0],100*c/2944,.05001)
   close(values[1],100*a/7056,.05001)
  }else{
   function adjusted(i){
    return sum(rows.map(r=>{
     const rate=r[i+1]/r[i]
     const weights=[r[0]/7056,r[2]/2944]
     return rate*(stage===1?(100-v)*weights[i/2]+v*(r[0]+r[2])/10000:
      (100-v)*weights[0]+v*weights[1])
    }))
   }
   const a=adjusted(2),b=adjusted(0)
   if(stage===1){
    close(values[0],a);close(values[1],b);close(values[2],a-b,.000501)
    close(dots[0][1],124-36*(a-2));close(dots[1][1],124-36*(b-2))
    assert.equal(a<b,v>=55)
   }else{
    close(values[0],(100-v)*487/7056+v*424/2944)
    close(values[1],a-b)
    assert(a<b)
   }
  }
 }
})
