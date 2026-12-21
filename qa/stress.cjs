const assert=require('node:assert/strict')
const ML=require('../src/client/labs/models.js'),lessons=require('../lessons.json')
let total=0
function cartesian(controls){
 if(!controls.length)return [{}]
 const [{key,min,max},...rest]=controls
 return cartesian(rest).flatMap(x=>[{...x,[key]:min},{...x,[key]:max}])
}
function check(lab,method,train,test,params){
 const m=ML.fit(lab,method,train,params)
 const score=ML.metrics(m,test)
 assert(score.length===2&&score.every(([k,v])=>k&&v&&!/NaN|Infinity/.test(v)),JSON.stringify({lab,method,score,params}))
 for(let y=-1;y<=1;y+=.25)for(let x=-1;x<=1;x+=.25){
  const v=m.predict(x,y)
  assert(Number.isFinite(v),JSON.stringify({lab,method,params,x,y,v}))
  if(lab==='trees'||lab==='classification')assert(v>=0&&v<=1)
  if(lab==='clustering')assert(Number.isInteger(v)&&v>=-1&&v<m.centers.length)
 }
 if(lab==='pca')assert(m.explained<=m.optimal+1e-10)
 if(lab==='clustering'){assert.equal(m.labels.length,train.length);assert(m.labels.every(x=>x>=-1&&x<m.centers.length))}
 total++
}
for(const [lab,meta] of Object.entries(ML.labs)){
 for(const [id,{controls}] of Object.entries(meta.methods)){
  for(const params of cartesian(controls)){
   for(let shape=0;shape<3;shape++)for(const noise of [0,10,45])for(const seed of [42,47]){
    const {train,test}=ML.data(lab,shape,noise,seed)
    check(lab,id,train,test,params)
   }
   for(const train of [[{x:0,y:0,c:1}],Array.from({length:5},(_,i)=>({x:1,y:1,c:i%2}))])check(lab,id,train,[],params)
  }
 }
 for(const [title,line,patch] of lessons[lab].story){
  const {method,shape,noise,params={}}=patch
  const {train,test}=ML.data(lab,shape,noise)
  assert(meta.methods[method]&&meta.shapes[shape]&&title&&line)
  const m=ML.fit(lab,method,train,params)
  for(const key of Object.keys(params))assert.equal(m.params[key],params[key])
  check(lab,method,train,test,params)
 }
}
console.log('PASS',total,'model fits, including control endpoints, degenerate data and story presets.')
