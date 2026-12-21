const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-nonlinear-models.html')).href
const run=require('../src/content/isl/isl-7.cjs').lessons[2].run
const scores=[['$39,524','$40,284'],['$39,688','$40,055'],['$39,771','$39,981'],['$39,835','$39,918'],['$40,359','$40,391']]
const cash=x=>'$'+x.toFixed(1)+'k'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   p.setDefaultTimeout(10000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#smoothing-splines')
   const r=p.locator('#smoothing-splines')
   const go=async b=>width<500?b.tap():b.press('Enter')
   for(let k=0;k<5;k++){
    await go(r.locator('.knob button').nth(k))
    const vals=await r.evaluate(root=>{
     const q=s=>root.querySelector(s)
     const slider=q('.knob input')
     return Array.from({length:63},(_,i)=>{
      slider.value=i+18
      slider.dispatchEvent(new Event('input'))
      return [i+18,q('.picture .readout strong').textContent,
       ...Array.from(root.querySelectorAll('.smoothScores b'),b=>b.textContent),
       ...Array.from(root.querySelectorAll('.picture > .classPair b'),b=>b.textContent)]
     })
    })
    for(const [age,pred,train,test,mean,distance] of vals){
     const o=run(age,k)
     assert.equal(pred,cash(o.prediction))
     assert.deepEqual([train,test],scores[k])
     assert.equal(mean,o.count?cash(o.observed):'No data')
     assert.equal(distance,o.count?cash(Math.abs(o.miss)):undefined)
    }
    const preset=r.locator('button[data-range="77"]')
    await go(preset)
    assert(await preset.evaluate(e=>document.activeElement===e))
    assert((await r.locator('.picture').textContent()).includes('Without this worker the refit predicts '+cash(run(77,k).metrics[2])))
    const details=r.locator('.chartMath')
    await go(details.locator('summary'))
    assert.deepEqual(await details.locator('.markedFit td').allTextContents(),scores[k])
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
    await go(details.locator('summary'))
    if(process.env.SHOTS&&k===0)await r.locator('.picture').screenshot({path:process.env.SHOTS+'/step-penalty'+width+'.jpg'})
   }
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await r.locator('.readout strong').textContent(),'$123.4k')
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 315 smoothing scores, missing ages, 5 leave-one-out examples, keyboard and reset at',width)
  }
 }finally{await browser.close()}
})()
