// Graph marks enter on screen, stay still after input and respect reduced motion.
const launch=require('./launch.cjs'),path=require('node:path'),assert=require('node:assert/strict')
const pageURL=process.env.SITE_URL?new URL('primer',process.env.SITE_URL).href:
 require('node:url').pathToFileURL(path.resolve('dist/primer.html')).href
;(async()=>{
 const browser=await launch()
 try{
  for(const width of [1366,390,320]){
   const page=await browser.newPage({viewport:{width,height:780},reducedMotion:'no-preference'})
   page.setDefaultTimeout(7000);page.setDefaultNavigationTimeout(40000)
   await page.addInitScript(()=>{
    window.motions=[]
    document.addEventListener('animationstart',e=>{
     const id=e.target.closest('.autoTrial')?.id
     if(id)window.motions.push([id,e.animationName])
    })
   })
   await page.goto(pageURL+'#data')
   await page.waitForFunction(()=>window.motions.some(([id])=>id==='guessTrial'))
   assert.equal(await page.locator('#fitTrial .arrived').count(),0)
   for(const [id,name] of [['guessTrial','markCar'],['splitTrial','markCar'],['fitTrial','traceFit'],['spreadTrial','markCar']]){
    await page.locator('#'+id).evaluate(el=>el.scrollIntoView({block:'center'}))
    await page.waitForFunction(([target,key])=>window.motions.some(([id,n])=>id===target&&key===n),[id,name])
    assert.equal(await page.locator('#mpgGuess').inputValue(),'24')
    if(id==='guessTrial'){
     await page.locator('#mpgGuess').press('Home')
     assert.equal(await page.locator('#guessTrial .autoPlot').evaluate(el=>el.getAnimations({subtree:true}).length),0)
     await page.locator('#mpgGuess').press('ArrowRight')
     assert.equal(await page.locator('#mpgGuess').inputValue(),'6')
     await page.locator('#guessTrial [data-reset]').click()
    }
   }
   await page.emulateMedia({reducedMotion:'reduce'})
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
   assert.equal(await page.evaluate(()=>document.getAnimations().filter(a=>a.animationName==='markCar'||a.animationName==='traceFit').length),0)
   console.log('PASS',width,'4 arrivals, interrupted guess, inputs unchanged and live reduced motion')
   await page.close()
  }
 }finally{await browser.close()}
})()
