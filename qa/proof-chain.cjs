const assert=require('node:assert/strict')
require('./proof-scenes.cjs')('math',{
 gradients(stage,{v,dots,values,cells},close){
  const w=.46,h=stage===2?v*10:v,p=t=>5.1+5*t,loss=t=>(p(t)-8.4)**2
  if(!stage){
   close(cells[1],w+v)
   close(cells[3],1000*p(w+v))
   close(cells[5],1000*(p(w+v)-8.4))
   close(cells[7],loss(w+v),.00005001)
   close(values[1],1000*(p(w+v)-p(w)))
  }else{
   if(stage===1){
    close(values[0],loss(w+h)-loss(w),.00000501)
    close(values[1],(loss(w+h)-loss(w))/h,.000501)
    close(values[2],(loss(w+1e-6)-loss(w-1e-6))/2e-6)
   }else{
    close(values[0],h)
    close(values[1],w+h)
    close(values[2],loss(w+h),.00005001)
    assert.equal(loss(w+h)<1-1e-9,v>0&&v<.04)
   }
   close(dots[1][0],28+600*h)
   close(dots[1][1],142-55*loss(w+h))
  }
 }
})
