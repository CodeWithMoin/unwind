const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-linear-regression.html')).href
// Full simulated regressions on the Advertising design, see advertising-fit.py.
const expected=[[91,90,7],[98,93,10],[98,99,14]]
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce'})
   p.setDefaultNavigationTimeout(40000)
   p.setDefaultTimeout(9500)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#confidence-and-prediction-intervals')
   const r=p.locator('#confidence-and-prediction-intervals')
   const el=s=>r.locator(s)
   await el('.chartMath summary').press('Enter')
   const counts=()=>el('.coverRow').evaluateAll(rows=>rows.map(row=>{
    const score=row.querySelectorAll('.contains').length,misses=row.querySelectorAll('.outside').length
    if(score+misses!==100||row.querySelector('b').textContent!==score+' / 100')throw Error('coverage mismatch')
    return score
   }))
   assert.deepEqual(await counts(),expected[1])
   if(process.env.SHOTS)await el('.chartMath').screenshot({path:process.env.SHOTS+'/step-interval'+width+'.jpg'})
   for(const [i,row] of expected.entries()){
    await el('.modeChoices button').nth(i).press('Enter')
    assert.deepEqual(await counts(),row)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
   await el('.knob input').press('Home')
   assert.match(await el('.picture').innerText(),/cannot be negative/)
   await el('.knob input').press('End')
   assert.match(await el('.picture').innerText(),/Beyond the highest/)
   await el('[data-local=roomReset]').click()
   assert.deepEqual(await counts(),expected[1])
   await p.emulateMedia({reducedMotion:'no-preference'})
   await el('.modeChoices button').last().press('Enter')
   assert.deepEqual(await counts(),expected[2])
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS coverage counts, 300 markers, both warnings, motion, reset at',width)
  }
 }finally{await b.close()}
})()
