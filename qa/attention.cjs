const assert=require('node:assert/strict')
const bert=require('vm').runInNewContext(require('fs').readFileSync('legacy/bert.js','utf8')+';bert',{atob,TextDecoder})
let err={att:0,outputs:0,scores:0}
for(const [[text,mask,t,l],expected] of require('./expected.json')){
 const tok=['[CLS]',...bert.tokenize(text),'[SEP]']
 const net=bert.evaluate(tok,t,mask,l)
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  const head=net[i][j]
  for(const key of Object.keys(err))head[key].forEach((row,k)=>row.forEach((v,r)=>err[key]=Math.max(err[key],Math.abs(v-expected[i][key][j][k][r]))))
  head.att.forEach((r,p)=>{
   assert(Math.abs(r.reduce((a,b)=>a+b,0)-1)<1e-12)
   if(mask)assert(r.slice(p+1).every(x=>x===0))
  })
 }
}
console.log(err)
assert(err.att<.000001)
