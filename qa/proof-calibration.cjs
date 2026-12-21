// Group the 1,024 ordered ten-card outcomes by their number of defaults.
const probability=Array(11).fill(0)
for(let mask=0;mask<1024;mask++){
 let n=0,p=1
 for(let i=0;i<10;i++){
  const event=mask>>i&1
  n+=event
  p*=event ? .6 : .4
 }
 probability[n]+=p
}
require('./proof-scenes.cjs')('model-evaluation',{
 'probability-calibration'(stage,{v,values,dots,cells,hint},close){
  if(stage===2){
   close(hint.split('probability ')[1],100*probability[v],.000501)
   close(values[0],10*v)
   close(values[1],v*(10-v)/100)
   close(values[2],.24+((v-6)/10)**2)
   return
  }
  const p=stage?v/100:.6,q=stage ? .8 : v/100
  const base=p-p*p,d=(p-q)**2
  for(const [i,t] of [base,base+d,d].entries())close(values[i],t,.000051)
  if(!stage){
   close(cells[2],.6*(1-q)**2,.000051)
   close(cells[5],.4*q*q,.000051)
  }else{
   close(dots[0][1],130-170*(base+d),.0001)
   close(dots[1][1],130-170*base,.0001)
  }
 }
})
