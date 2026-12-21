const assert=require('node:assert/strict')
const r=require('../src/content/examples/mini-structure.cjs').data.r
const states=require('../pca-rates.json')
const [,a,b]=states.find(([name])=>name==='California')
require('./proof-scenes.cjs')('unsupervised-learning',{
 'pca-svd'(stage,{v,dots,values},close){
  const angle=(stage===2?[45,225,135,315][v]:v)*Math.PI/180
  const variance=1+r*Math.sin(2*angle),ca=a*Math.cos(angle)+b*Math.sin(angle)
  close(values[2],50*variance,.05001)
  if(!stage){
   close(values[0],ca,.000501)
   close(values[1],variance,.000501)
   assert.equal(dots.length,50)
   const coords=states.map(([,x,y])=>Math.hypot(x,y)*Math.cos(angle-Math.atan2(y,x))).sort((a,b)=>a-b)
   dots.forEach(([x,y],j)=>{
    close(x,180+51*coords[j],.0001)
    assert(y>=5&&y<149,x+' '+y)
    assert(!dots.slice(0,j).some(([u,w])=>Math.hypot(x-u,y-w)<9))
   })
  }else if(stage===1){
   close(values[0],variance,.000501)
   close(values[1],r*Math.cos(2*angle),.000501)
   close(dots[1][0],180+66*(Math.cos(angle)+r*Math.sin(angle)),.0001)
   close(dots[1][1],100-66*(Math.sin(angle)+r*Math.cos(angle)),.0001)
  }else{
   close(values[0],ca,.000501)
   close(values[1],Math.sqrt(49*variance),.000501)
   close(dots[2][0],180+27*(a+(v<2?b:-b)),.0001)
   close(dots[2][1],85-27*(b+(v<2?a:-a)),.0001)
  }
 }
})
