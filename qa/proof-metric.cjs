const assert=require('node:assert/strict')
require('./proof-scenes.cjs')('model-evaluation',{
 'regression-metrics'(stage,{v,values,cells,selected,dots},close){
  if(!stage){
   close(values[0].slice(1),v-22)
   close(values[1].slice(1),(v-22)/3)
   close(dots.at(-1)[0],24+14*((37+v)/3-18),.0001)
   close(dots.at(-2)[0],38)
  }else if(stage===1){
   const c=v===19.67?59/3:v,extra=3*(c-59/3)**2
   close(values[0],26/3,.000501)
   close(values[1],extra,.000501)
   close(values[2],Math.sqrt(26/9+extra/3),.000501)
   close(dots[0][1],116-2.65*extra,.0001)
  }else{
   let change=0
   for(let i=0;i<3;i++){
    const y=[18,19,22][i],d=y>v?-.1:.1
    close(cells[3*i],Math.abs(y-v))
    close(cells[3*i+1],Math.abs(y-v)+d)
    close(cells[3*i+2],d)
    change+=d
   }
   const old=[18,19,22].reduce((s,x)=>s+Math.abs(x-v),0)
   close(values[0],old)
   close(values[1],old+change)
   close(values[2],(old+change)/3,.000501)
   assert.equal(selected.length,[18,19,22].filter(y=>y>v).length)
  }
 }
})
