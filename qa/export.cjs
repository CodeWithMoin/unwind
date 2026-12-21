const ML=require('../src/client/labs/models.js'),out=[]
for(const [lab,meta] of Object.entries(ML.labs)){
 for(let shape=0;shape<meta.shapes.length;shape++){
  const {train,test}=ML.data(lab,shape)
  const results={}
  for(const method of Object.keys(meta.methods)){
   const m=ML.fit(lab,method,train)
   const ev=test.length?test:train
   const predictions=ev.map(p=>m.predict(p.x,p.y))
   results[method]={predictions,metrics:ML.metrics(m,test),params:m.params,labels:m.labels,project:m.project&&ev.map(p=>m.project(p.x,p.y)),
    initial:method==='kmeans'?m.trace[0]:undefined,margin:m.margin&&ev.map(p=>m.margin(p.x,p.y)),roots:m.roots,trace:lab==='descent'?m.trace:undefined}
  }
  out.push({lab,shape,train,test,results})
 }
}
process.stdout.write(JSON.stringify(out))
