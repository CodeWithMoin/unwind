const assert=require('node:assert/strict')
const joint=[]
for(let saved=0;saved<=100;saved++)for(let harmed=0;harmed<=100;harmed++){
 const both=40-saved,none=60-harmed
 if(both>=0&&none>=0&&both+harmed===24)joint.push({both,none,saved,harmed})
}
assert.equal(joint.length,25)
require('./proof-scenes.cjs')('applied-ml',{
 'treatment-uplift'(stage,{v,values,cells,dots},close){
  const row=joint.find(r=>r.both===v)
  if(!stage){
   close(values[0],row.both);close(values[1],row.none);close(values[2],100-row.none)
  }else if(stage===1){
   assert.deepEqual(cells.map(Number),[row.both,row.harmed,row.saved,row.none])
   close(values[0],row.saved);close(values[1],row.harmed);close(values[2],row.saved-row.harmed)
  }else{
   const possible=joint.filter(r=>r.harmed<=v).map(r=>r.saved)
   assert.deepEqual(dots.map(([x])=>16+(x-22)/13),possible)
   close(values[0],Math.min(...possible));close(values[1],Math.max(...possible))
  }
 }
})
