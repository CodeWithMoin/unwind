const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-linear-regression.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await b.newPage({viewport:{width,height:768},hasTouch:width<500,reducedMotion:'reduce'})
   p.setDefaultNavigationTimeout(40000)
   p.setDefaultTimeout(10000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#leverage-and-influence')
   const r=p.locator('#leverage-and-influence')
   const el=s=>r.locator(s)
   await el('.chartMath summary').press('Enter')
   const surprise=el('.knob input').last()
   for(const [budget,h,delta,cook] of [[110,'0.077','+616','0.175'],[600,'0.76','+6,080','2.416']]){
    const pick=el('button[data-range="'+budget+'"]')
    if(width<500)await pick.tap()
    else await pick.press('Enter')
    assert.equal(await pick.getAttribute('aria-pressed'),'true')
    assert(await pick.evaluate(e=>e===document.activeElement))
    assert.equal(await surprise.inputValue(),'8')
    assert.equal(await el('.readout strong').textContent(),h)
    assert.equal(await el('.probeText b').textContent(),delta+' units')
    assert.equal(await el('.chartMath b').textContent(),'Cook’s distance = '+cook)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
   await surprise.press('Home')
   assert.equal(await el('.probeText b').textContent(),'-4,560 units')
   assert.equal(await el('.readout strong').textContent(),'0.76')
   await el('.prediction button').last().click()
   assert.match(await el('.prediction p').innerText(),/^Right/)
   assert.equal(await el('.probeText b').textContent(),'0 units')
   assert.equal(await el('.chartMath b').textContent(),'Cook’s distance = 0')
   assert.doesNotMatch(await el('.picture').innerText(),/[+-]0 units/)
   await el('[data-local=roomReset]').click()
   assert.equal(await el('.knob input').first().inputValue(),'400')
   assert.equal(await surprise.inputValue(),'8')
   assert.equal(await el('.leveragePicks [aria-pressed=true]').count(),0)
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS budget presets, fixed surprise, keyboard focus, zero influence with high leverage and reset at',width)
  }
 }finally{await b.close()}
})()
