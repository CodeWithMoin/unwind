require('./proof-scenes.cjs')('statistical-inference',{
 'censoring-and-survival'(stage,{v,values,dots},close){
  if(!stage){
   close(values[0],v>7?7:v)
   close(values[1],v>7?v-7:0)
   close(dots[0][0],22+26*v)
   return
  }
  const rate=[15,15,12,12,8,8,4,4]
  const area=Array.from({length:Math.round(v*10)},(_,i)=>rate[Math.floor(i/10)]).reduce((a,b)=>a+b,0)/150
  const p=rate[Math.floor(v)]/15
  close(dots[0][1],126-102*p)
  close(dots[0][0],54+41*v)
  if(stage===1){
   close(values[0],p*100,.05001)
   close(values[1],area)
  }else{
   close(values[0],area)
   close(values[1],(7-v)*p)
   close(values[2],area+(7-v)*p)
  }
 }
})
