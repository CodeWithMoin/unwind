const assert=require('node:assert/strict')
require('./proof-scenes.cjs')('math',{
 vectors(stage,{v,dots,cells,values},close,num){
  if(!stage){
   const prediction=2920+460*6+1880*(1.16-(v===2450?460/1880:v/10000))
   close(values[2],prediction-7400.8,.0501)
   close(values[1],7860.8-prediction,.0501)
  }else if(stage===1){
   close(values[0],50000+v)
   close(values[1],11600-v*46/188,.5001)
   close(values[2],7401)
   const [[a,b],[x,y]]=dots
   close((a-62)*(x-62)+(b-121)*(y-121),0,.004)
   close(2920+num(values[0])*.046+num(values[1])*.188,7400.8,.1)
   assert(num(values[1])>0)
  }else{
   close(values[0],v)
   close(values[1],2.34-v)
   close(values[2],2.34)
   close(cells[0],5260)
   close(cells[1],5260)
   close(cells[2],7401)
   close(cells[3],7400.8+(v-.46)*3840,.5001)
  }
 }
})
