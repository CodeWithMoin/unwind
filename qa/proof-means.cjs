const assert=require('node:assert/strict')
const {data,calculate}=require('../src/content/examples/mini-groups.cjs')
const {points,runs}=data,calc=calculate(data)
const run=runs['1 & 2'],other=runs['1 & 8']
const d2=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1])**2
const cost=(centers,labels)=>points.map((point,i)=>d2(point,centers[labels[i]])).reduce((s,v)=>s+v)
require('./proof-scenes.cjs')('unsupervised-learning',{
 'k-means'(stage,{v,values,dots,labels,hint},close){
  const first=run[0],second=run[1]
  if(stage===0){
   const extra=7*d2(first.centers[1],first.next[1])*(1-v/100)**2
   close(values[0],first.after+extra,.0501)
   close(values[1],extra,.0501)
   assert.equal(labels,first.groups.join(''))
   const ring=dots.at(-1)
   const expected=first.next[1].map((m,k)=>first.centers[1][k]*(1-v/100)+m*v/100)
   close((ring[0]-23)/8.8+19.68,expected[0],.0001)
   close(10.31-(ring[1]-20)/8.8,expected[1],.0001)
  }else if(stage===1){
   const ids=second.groups.slice(0,v).concat(first.groups.slice(v))
   assert.equal(labels,ids.join(''))
   close(values[2],cost(second.centers,ids),.0501)
   if(v===8)assert.match(hint,/Dot 8 switches to A, saving 123\.1.*dots 2 and 8 save 215\.8/)
   if(v===2)assert.match(hint,/saving 92\.7/)
   if(v)second.centers.forEach((c,i)=>close(values[i],d2(c,points[v-1]),.0501))
  }else{
   for(const [i,path] of [run,other].entries()){
    const step=Math.min(v,path.length*2)
    const {centers,groups,loss}=calc.means(step,i?'1 & 8':'1 & 2')
    assert.equal(labels.slice(i*8,i*8+8),groups.join(''))
    close(values[i],cost(centers,groups),.051)
    close(values[i],loss,.051)
   }
  }
 }
})
