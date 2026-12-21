// Independent variational bound via the gap, using the chapter's exact fits.
const m=require('../src/content/examples/mini-structure.cjs')
const {mixture,x}=m.calculate(m.data)
const initial=mixture(0),final=mixture(1)
const logsum=(a,b)=>Math.max(a,b)+Math.log1p(Math.exp(-Math.abs(a-b)))
const ln=(z,m,s)=>-.5*((z-m)/s)**2-Math.log(s)-Math.log(2*Math.PI)/2
const part=(a,b)=>a?a*Math.log(a/b):0
require('./proof-scenes.cjs')('unsupervised-learning',{
 'gaussian-mixtures'(stage,{v,values,dots},close){
  if(stage===2){
   const log=x.map(z=>logsum(ln(z,31.2,8/10**v),ln(z,30,15))-Math.log(2))
   close(values[1],log[6])
   close(values[2],log.reduce((a,b)=>a+b))
   return
  }
  const w=stage?v/100:0
  const param=k=>initial[k]*(1-w)+final[k]*w
  let actual=0,gap=0
  for(const [i,z] of x.entries()){
   if(!stage&&i!==6)continue
   const a=ln(z,param('a'),8)+Math.log(param('p')),b=ln(z,param('b'),8)+Math.log(1-param('p'))
   const p=1/(1+Math.exp(b-a)),q=stage||v===40.7?initial.credits[i]:v/100
   actual+=logsum(a,b)
   gap+=part(q,p)+part(1-q,1-p)
  }
  close(values[0],actual,.000051)
  close(values[1],actual-gap,.000051)
  if(values[2][0]==='<')require('node:assert')(gap>0&&gap<.0001)
  else close(values[2],gap,.000051)
  if(stage)require('node:assert')(actual-gap>=initial.loglik-1e-10)
  for(const [,y] of dots)require('node:assert')(y>16&&y<130)
 }
})
