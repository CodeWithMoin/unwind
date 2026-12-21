const assert=require('node:assert/strict')
require('./proof-scenes.cjs')('unsupervised-learning',{
 dbscan(stage,{v,svgLabels,values,dots},close){
  if(!stage){
   const n=1+(v>=13.30)+(v>=17.61)+(v>=19.49)
   close(values[0],n)
   assert.equal(values[1],n>=3?'Core':'Noise')
   assert.equal(values[2],n>=3?'Border':'Noise')
   const d=[13.2955218,17.6076347,19.4842808]
   for(let i=0;i<3;i++)close(dots[i][0],112+25*(d[i]-12),.0001)
  }else if(stage===1){
   assert.deepEqual(values,[v===8?'Noise':'Core',v<=3?'Core':v===8?'Noise':'Border',v===2?'Core':v===3?'Border':'Noise'])
   assert.equal(svgLabels[0],v===8?'stop':'pass →')
   assert.equal(svgLabels[5],v>3?'stop':'pass →')
  }else{
   assert.deepEqual(values,v?['3','B','6']:['4','A','5'])
   assert.deepEqual(svgLabels.filter(s=>s.startsWith('Group ')),['Group A',v?'Group B':'Group A','Group B'])
   assert.deepEqual(svgLabels.filter(s=>s.endsWith('in reach')),['4 in reach','3 in reach','4 in reach'])
  }
 }
})
