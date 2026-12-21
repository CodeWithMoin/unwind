const assert=require('node:assert/strict')
const {distances:d,trees}=require('../src/content/examples/mini-groups.cjs').data
const correct=trees.Average[2].height
const branch=(d[0][3]+d[1][3]+2*d[2][3])/4
require('./proof-scenes.cjs')('unsupervised-learning',{
 'hierarchical-clustering'(stage,{v,dots,values,cells,selected,svgLabels},close){
  if(!stage){
   const sum=d[3].slice(0,v).reduce((a,b)=>a+b)
   close(values[0],sum)
   close(values[2],sum/v)
   for(let i=0;i<3;i++)close(dots[i][0],114+(d[3][i]-90)*8.2,.0001)
  }else if(stage===1){
   let sum=0
   for(let j=0;j<v;j++)for(let i=0;i<3;i++){
    sum+=d[j+3][i]
    close(cells[j*3+i],d[j+3][i],.05001)
   }
   assert.equal(selected.length,2*v)
   close(values[2],sum/(3*v))
  }else{
   close(values[0],correct,.000501)
   close(values[1],branch,.000501)
   assert.equal(svgLabels[3],v>=correct?'Joined':'Apart')
   assert.equal(svgLabels[7],v>=branch?'Joined':'Apart')
  }
 }
})
