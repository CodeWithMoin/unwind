const {data,calculate}=require('../src/content/examples/mini-regression.cjs'),calc=calculate(data)
const models=Array.from({length:8},(_,i)=>calc.curves(i+1))
require('./proof-scenes.cjs')('regression',{
 'polynomial-regression'(stage,{v,values,dots,bars},close){
  if(stage===1){
   for(const j of [0,1]){
    const pred=models[6+j].points[v-46]
    close(values[j],pred)
    close(dots[j][0],40+9.8*(v-200),.0001)
    close(dots[j][1],122-1.4*pred,.0001)
   }
   return
  }
  const {train,validation,predicted}=models[v-1]
  if(stage===0){
   for(const [i,e] of [train,validation].entries()){
    close(values[i],e,.000051)
    close(dots[i][1],122-40*(e-4),.0001)
   }
  }else{
   close(values[0],validation,.000501)
   close(values[1],Math.sqrt((validation**2*196-(predicted-16)**2)/195),.000501)
   for(const [i,fit] of models.slice(6).entries()){
    close(bars[2*i+1],100*((fit.predicted-16)/fit.validation)**2/196,.0001)
    close(bars[2*i]+bars[2*i+1],100,.0001)
   }
  }
 }
})
