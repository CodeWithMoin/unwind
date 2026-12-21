// Compute the distribution of sums directly, without the 1/n variance shortcut.
const y=[18,19,22],assert=require('node:assert/strict')
const sums=[new Map([[0,1]])]
for(let n=1;n<=100;n++){
 const next=new Map()
 for(const [s,p] of sums[n-1])for(const a of y)next.set(s+a,(next.get(s+a)||0)+p/3)
 sums.push(next)
}
function expected(n,w){
 let value=0
 for(const [s,p] of sums[n])for(const t of y)value+=p*(t-(s*w/n+19*(1-w)))**2/3
 return value
}
require('./proof-scenes.cjs')('model-evaluation',{
 'bias-variance-and-learning-curves'(stage,{v,cells,values,dots,hint},close,num){
  if(!stage){
   close(values[0],y[v-1]-59/3)
   close(values[1],(y[v-1]-59/3)**2)
   close(values[2],26/9)
  }else if(stage===1){
   const w=v/100
   y.forEach((train,i)=>y.forEach((actual,j)=>close(cells[3*i+j],(train*w+19*(1-w)-actual)**2)))
   close(values.map(num).reduce((a,b)=>a+b),expected(1,w),.00151)
   close(hint.split('≈ ')[1],num(cells[2]))
   close(hint.split('≈ ')[2],expected(1,w),.000501)
  }else{
   const w=(dots[0][0]-27)/306
   close(values[0],expected(v,0),.000501)
   close(values[1],expected(v,w),.000501)
   close(values[2],expected(v,1),.000501)
   close(dots[0][1],119-30*(expected(v,w)-26/9),.0001)
   for(const h of [.0001,-.0001])assert(expected(v,w)<expected(v,w+h))
  }
 }
})
