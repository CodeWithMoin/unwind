// Browser checks for the in-place calculators. Counts come from direct
// evaluations of the NumPy fit in qa/classification-data.py at each threshold.
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
const launch=require('./launch.cjs')
const url=process.env.SITE_URL?new URL('glossary',process.env.SITE_URL).href:pathToFileURL(path.resolve('dist/glossary.html')).href
const positives=[79,63,58,54,49,44,40,33,29,25,24,23,19,15,11,7,6,3,2,0,0]
const negatives=[1921,192,107,79,55,39,30,23,18,13,10,7,6,3,2,0,0,0,0,0,0]
async function read(page,width){
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(6500);page.setDefaultNavigationTimeout(40000)
 await page.goto(url+'#precision')
 const box=page.locator('#precision .refCalc')
 await box.locator('summary').press('Enter')
 await box.locator('table').first().waitFor()
 await box.locator('input').press('Home')
 assert.match(await box.locator('[role=status]').innerText(),/2,000/)
 await box.locator('input').press('End')
 assert.match(await box.locator('[role=status]').innerText(),/No flags/)
 await box.getByRole('button',{name:'20%',exact:true}).click()
 assert.match(await box.locator('[role=status]').innerText(),/104 flags include 55/)
 await box.locator('summary').press('Enter')
 const results=await page.evaluate(async()=>{
  const outputs=[]
  for(const w of document.querySelectorAll('.refCalc')){
   w.open=true
   if(!w.querySelector('table'))await new Promise(r=>w.addEventListener('toggle',r,{once:true}))
   const id=w.closest('.refterm').id,input=w.querySelector('input')
   const options=input?Array.from({length:21},(_,i)=>5*i):Array.from(w.querySelectorAll('button'))
   for(const option of options){
    if(input){input.value=option;input.dispatchEvent(new Event('input'))}
    else option.click()
    const [counts,scores]=Array.from(w.querySelectorAll('tbody'),body=>
      Array.from(body.rows,r=>Array.from(r.cells,c=>c.firstChild.textContent.replace('−','-'))))
    outputs.push({id,v:input?option:+option.value,counts,scores:scores.map(r=>r[2]),
      overflow:w.scrollWidth>w.clientWidth+1||document.documentElement.scrollWidth>innerWidth})
   }
   w.open=false
  }
  return outputs
 })
 assert.equal(results.length,255)
 const pc=(num,den)=>den?(Math.floor((num*2000+den)/(2*den))/10).toFixed(1)+'%':'Undefined'
 for(const {id,v,counts,scores,overflow} of results){
  assert(!overflow,id+' '+v)
  if(counts.length===2){
   const hit=positives[v/5],falseAlarm=negatives[v/5],miss=79-hit,ok=1921-falseAlarm
   assert.deepEqual(counts.map(row=>row.slice(1).map(Number)),[[hit,miss],[falseAlarm,ok]])
   assert.deepEqual(scores,[pc(hit+ok,2000),pc(hit,hit+falseAlarm),pc(hit,79),pc(2*hit,2*hit+falseAlarm+miss),pc(falseAlarm,1921),pc(ok,1921)])
  }else{
   const obs=[18,19,22],sse=26/3+3*(v-59/3)**2
   for(let i=0;i<3;i++){
    const e=obs[i]-v
    const values=[obs[i],e,Math.abs(e),e**2]
    assert(counts[i].every((a,j)=>Math.abs(+a-values[j])<.0051))
   }
   const expected=[obs.reduce((s,x)=>s+Math.abs(x-v),0)/3,sse,sse/3,Math.sqrt(sse/3),1-sse*3/26]
   assert(scores.every((s,i)=>Math.abs(parseFloat(s)-expected[i])<.0051))
  }
 }
 await page.locator('#refquery').fill('MSE')
 const mse=page.locator('#mean-squared-error .refCalc')
 await mse.locator('summary').click()
 await mse.getByRole('button',{name:'Mean',exact:true}).press('Enter')
 assert.match(await mse.locator('[role=status]').innerText(),/R² is 0/)
 if(process.env.AXE){
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  for(const id of ['mean-squared-error','precision']){
   await page.locator('#refquery').fill(id==='precision'?id:'MSE')
   if(id==='precision')await box.locator('summary').click()
   const violations=await page.evaluate(async()=> (await window.axe.run(document)).violations.map(v=>[v.id,v.nodes[0].failureSummary]))
   assert.deepEqual(violations,[])
  }
 }
 assert.deepEqual(errors,[])
 console.log('PASS',results.length,'worked scores at',width,process.env.AXE?'including 2 axe scans':'')
}
;(async()=>{
 const b=await launch()
 try{
  for(const width of [1366,390,320]){
   const page=await b.newPage({viewport:{width,height:760},reducedMotion:'reduce'})
   await read(page,width);await page.close()
  }
 }finally{await b.close()}
})()
