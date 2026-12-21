const assert=require('node:assert/strict')
const {intervals,probability}=require('../src/content/theory/proof-audit.cjs')
require('./proof-scenes.cjs')('unsupervised-learning',{
 'anomaly-detection'(stage,{v,values,dots,hint},close){
  if(!stage){
   close(values[0],100*v/1980)
   close(values[1],1980/v)
   close(values[2],6*1980/v,.05001)
  }else if(stage===1){
   const [lo,hi]=intervals[v]
   close(values[0],lo)
   close(values[1],v*10)
   close(values[2],hi)
   close(dots[0][0],24+v*10)
   close(hint.split('≈ ')[1],1200/(12+v*10),.05001)
   assert(lo<=10*v&&10*v<=hi)
  }else{
   close(values[0],1200/(12+10*v),.05001)
   close(values[1],1200/79,.05001)
   close(values[2],100*.16973882036094112,.05001)
   close(hint.split('≈ ')[1],100*probability[v],v>16?.00000501:.000501)
  }
 }
})
