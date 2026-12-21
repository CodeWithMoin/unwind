const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-resampling.html')).href
const run=require('../src/content/isl/isl-5.cjs').lessons[1].run
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce'})
   p.setDefaultTimeout(10000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#leave-one-out')
   const r=p.locator('#leave-one-out')
   const probe=r.locator('.chartProbe')
   for(let i=0;i<4;i++)for(const d of [1,2]){
    await r.locator('.modeChoices').first().locator('button').nth(i).click()
    await r.locator('.modeChoices').last().locator('button').nth(d-1).click()
    const {changes,actual,refit,full,residual,omitted}=run(i,d)
    const pairs=await r.evaluate(root=>{
      const slider=root.querySelector('.chartProbe')
      return Array.from({length:11},(_,j)=>{
       slider.value=j-5
       slider.dispatchEvent(new Event('input'))
       return [root.querySelector('.tryMileage').innerText,root.querySelector('.picture .classPair b').innerText,root.querySelector('.picture svg').textContent]
      })
    })
    const val=v=>String(+v.toFixed(3))
    for(const [j,[text,miss,plot]] of pairs.entries()){
     assert(text.includes('were '+ +(actual+j-5).toFixed(1)+' mpg'))
     assert(text.includes('With this car · '+val(changes[j])+' mpg'))
     assert(text.includes('Without it · '+val(refit.prediction)+' mpg (unchanged)'))
     assert.equal(miss,val(Math.abs(residual))+' → '+val(Math.abs(omitted))+' mpg')
     assert(plot.includes('Guess '+val(full.prediction)+' mpg'))
    }
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
   await probe.press('Home')
   assert.equal(await probe.inputValue(),'-5')
   assert(await probe.evaluate(e=>e===document.activeElement))
   await r.locator('[data-view=derive]').click()
   assert(!await probe.isVisible())
   await r.locator('[data-view=explore]').click()
   assert.equal(await probe.inputValue(),'-5')
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await probe.inputValue(),'1')
   assert.match(await r.locator('.tryMileage').innerText(),/3.661 mpg/)
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 88 hypothetical measurements, original errors, math return and reset at',width)
  }
 }finally{await browser.close()}
})()
