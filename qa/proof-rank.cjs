const assert=require('node:assert/strict')
const items=require('../src/content/examples/mini-applied.cjs').data.top
const score=names=>names.reduce((a,name,i)=>a+(name==='tournament'?0:Math.LN2/Math.log(i+2)),0)
require('./proof-scenes.cjs')('applied-ml',{
 'ranking-recommendations'(stage,{v,values,cells},close){
  const list=[cells[0],cells[2],cells[4]],best=stage===2&&v>3?2.1309297535714573:1.6309297535714573
  assert.deepEqual(list.slice().sort(),['badminton','golf','tournament'])
  if(!stage){
   assert.equal(list[v-1],'golf')
   list.forEach((name,i)=>close(cells[i*2+1],items.find(x=>x.word===name).score,.000501))
   close(values[1],200/3,.051);close(values[2],score(list),.000501)
  }else{
   if(stage===1){
    assert.equal(list[v-1],'tournament')
    close(values[0],score(list),.000501)
   }else{
    assert.equal(cells[5],v===3?'tournament':'volleyball')
    close(values[0],v===3?100:200/3,.051)
   }
   close(values[1],best,.000501);close(values[2],score(list)/best,.000501)
  }
 }
})
