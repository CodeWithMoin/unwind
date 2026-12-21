const {split}=require('../src/content/examples/mini-models.cjs').data
require('./proof-scenes.cjs')('trees-and-ensembles',{
 'decision-trees'(stage,{v,dots,bars,values,cells,hint},close){
  if(!stage){
   close(values[0],v/4)
   close(values[1],100-v/4)
   close(values[2],1-(v/400)**2-(1-v/400)**2,.000051)
   return
  }
  const {left,right}=split(stage===1?v:95,0)
  const weight=(stage===1?left.total:v)/400
  const delta=stage===1?left.p-right.p:1-(164-v)/(400-v)
  const gain=2*weight*(1-weight)*delta**2
  if(stage===1){
   const [a,,x,b,,y]=hint.match(/[0-9.]+/g).map(Number)
   close((a*x+b*y)/400,Number(values[1]),.00005)
   close(bars[0],100*weight)
   close(bars[1],100*(1-weight))
   close(cells[2],weight*left.loss,.000051)
   close(cells[5],(1-weight)*right.loss,.000051)
  }else close(dots[0][1],131-gain*210,.0001)
  close(values[0],.4838,.000051)
  close(values[1],.4838-gain,.000051)
  close(values[2],gain,.000051)
 }
})
