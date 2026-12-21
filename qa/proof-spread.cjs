const assert=require('node:assert/strict')
require('./proof-scenes.cjs')('math',{
 uncertainty(stage,{v,values,svgLabels},close){
  const p=4/9,s=p*(1-p)
  if(stage){
   for(const i of [0,1]){
    const se=Math.sqrt(s/(i&&stage===1?v:252)*(1+(i&&stage===2?251*v:0)))
    const bounds=svgLabels[1+2*i].split(' – ')
    bounds.forEach((text,j)=>close(text,100*(p+(2*j-1)*se*(stage===1?1.96:1)),.050001))
    assert.equal(bounds.length,2)
   }
  }
  if(!stage){
   let mean=0,m2=0
   for(let i=0;i<2**v;i++){
    const k=i.toString(2).split('1').length-1
    const w=p**k*(1-p)**(v-k)
    mean+=k*w
    m2+=k*k*w
   }
   close(values[0],mean)
   close(values[1],Math.sqrt(m2-mean**2))
   close(values[2],100*Math.sqrt(m2-mean**2)/v)
  }else if(stage===1){
   const se=Math.sqrt(s/v)
   close(values[0],se*100)
   close(values[1],(p-1.96*se)*100)
   close(values[2],(p+1.96*se)*100)
  }else{
   let sum=0
   for(let i=0;i<252;i++)for(let j=0;j<252;j++)sum+=s*(i===j?1:v)
   const se=Math.sqrt(sum)/252
   close(values[0],s/se**2,.051)
   close(values[1],se*100)
   close(values[2],se/Math.sqrt(s/252))
  }
 }
})
