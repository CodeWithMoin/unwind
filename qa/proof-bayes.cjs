const assert=require('node:assert/strict')
// Held-out Default risk scores recomputed in classification-data.py at 5-point cutoffs.
const hits=[79,63,58,54,49,44,40,33,29,25,24,23,19,15,11,7,6,3,2,0,0]
const alarms=[1921,192,107,79,55,39,30,23,18,13,10,7,6,3,2,0,0,0,0,0,0]
require('./proof-scenes.cjs')('data-foundations',{
 'conditional-probability'(stage,{v,values,cells,selected,bars,hint},close,num){
  if(stage===0){
   assert.deepEqual(selected,v?['49','55','104']:['49','30','79'])
   close(values[1],4900/(v?104:79),.051)
  }else if(stage===1){
   const h=hits[v/5],n=h+alarms[v/5]
   close(cells[1],h/20)
   close(cells[3],n/20)
   if(n)close(values[1],100*h/n,.051)
   else assert.equal(values[1],'Undefined')
  }else{
   const a=49/79,b=55/1921,p=v/100
   const precision=a*p/(a*p+b*(1-p))
   assert.deepEqual(cells.map(num),[Math.round(v*100),62,Math.round(p*10000*a),10000-Math.round(v*100),2.9,Math.round((1-p)*10000*b)])
   close(values[0],4900/104,.051)
   close(values[1],precision*100,.051)
   if(v===1)assert.match(hint,/9,900 repayers × .* ≈ 283 false alarms, against 62 true alerts/)
   close(bars[0],precision*100,.0001)
   close(bars[1],(1-precision)*100,.0001)
  }
 }
})
