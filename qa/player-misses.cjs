const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-model-selection.html')).href
const run=require('../src/content/isl/isl-6.cjs').lessons[3].run
const money=x=>'$'+x.toFixed(1)+'k'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   p.setDefaultTimeout(8000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#pcr-and-pls')
   const r=p.locator('#pcr-and-pls')
   const click=async(i,k)=>{
    const b=r.locator('.knob').nth(i).locator('button').nth(k)
    if(width<500)await b.tap()
    else await b.press('Enter')
   }
   for(const player of [1,0,2]){
    await click(0,player)
    for(const scores of [1,2]){
     await click(1,scores-1)
     const o=run(player,scores)
     const miss=f=>Math.abs(f.guess-o.actual)
     assert.equal(await r.locator('.readout strong').textContent(),money(miss(o.pcr)))
     const table=r.locator('.scoreCompare')
     assert.equal(await table.getAttribute('data-method'),String(scores-1))
     assert.deepEqual(await table.locator('td').allTextContents(),[1,2].flatMap(n=>{
      const fit=run(player,n).pcr
      return [money(miss(fit)), money(fit.error)]
     }))
     assert.equal(miss(o.comparison[0])<miss(o.comparison[1]),player===1)
     assert(o.comparison[0].error>o.comparison[1].error)
     assert.deepEqual(await r.locator('.picture .classPair b').allTextContents(),[money(o.pls.error),Number((o.retained*100).toFixed(1))+'%'])
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
     if(process.env.SHOTS&&scores===2&&player===1)await r.locator('.picture').screenshot({path:process.env.SHOTS+'/step-miss'+width+'.jpg'})
    }
   }
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await r.locator('.readout strong').textContent(),'$82.3k')
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 6 player and group comparisons, signs, variance and reset at',width)
  }
 }finally{await browser.close()}
})()
