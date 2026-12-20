const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-classification.html')).href
// Independently counted from the 2005 predictions in classification-data.py
const rows=[
 [[141,141,35,35],[33,32,7,8],[35,41,12,6],[39,38,7,8],[34,30,9,13]],
 [[141,151,15,5],[32,34,2,0],[41,40,3,4],[38,41,4,1],[30,36,6,0]]
]
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,1024,390,320]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   p.setDefaultTimeout(12000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#linear-discriminant-analysis')
   for(const [k,id] of ['linear','quadratic'].entries()){
    const r=p.locator('#'+id+'-discriminant-analysis')
    const pick=r.locator('[data-probe]'),slider=r.locator('.knob input').first()
    if(!k){
      assert.equal(await r.locator('.readout strong').innerText(),'50.08%')
      await slider.press('ArrowRight')
      assert.equal(await r.locator('.readout strong').innerText(),'49.95%')
      assert.match(await r.locator('.chartNote').first().innerText(),/picks Down/)
    }
    for(const [i,[before,after,gain,lost]] of rows[k].entries()){
     if(width<500)await pick.nth(i).tap()
     else await pick.nth(i).press('Enter')
     assert(await pick.nth(i).evaluate(el=>document.activeElement===el))
     assert.equal(await pick.nth(i).getAttribute('aria-pressed'),'true')
     assert(!await pick.evaluateAll(els=>els.some(el=>el.scrollWidth>el.clientWidth+1)))
     const n=i?63:252
     const scores=r.locator('.holdout [role=status]')
     assert.deepEqual(await scores.locator('.yearRow b').allTextContents(),[before+' / '+n,after+' / '+n])
     const text=await scores.innerText()
     assert(text.includes('corrected '+gain+' ')&&text.includes('made '+lost+' '))
     await slider.press(i%2?'Home':'End')
     assert.equal(await scores.innerText(),text)
     const size=await scores.locator('.yearRow i i').evaluateAll(bars=>bars.map(b=>b.getBoundingClientRect().width/b.parentElement.getBoundingClientRect().width))
     assert(Math.abs(size[0]-before/n)<.001&&Math.abs(size[1]-after/n)<.001)
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
    }
    await r.locator('[data-local=roomReset]').click()
    assert.equal(await pick.first().getAttribute('aria-pressed'),'true')
    if(process.env.SHOTS)await r.locator('.holdout').screenshot({path:process.env.SHOTS+'/step-holdout'+width+'-'+k+'.jpg'})
   }
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 50% crossing, ten paired scores, chart lengths, focus, reset and independence at',width)
  }
 }finally{await browser.close()}
})()
