// Check the interactive explanations with keyboard and axe in their expanded states.
const assert=require('node:assert/strict')
const path=require('node:path')
const launch=require('./launch.cjs')
const url=process.env.SITE_URL?process.env.SITE_URL+'isl/unsupervised-learning':
 require('node:url').pathToFileURL(path.resolve('dist/isl-unsupervised-learning.html')).href
;(async()=>{
 const browser=await launch()
 try{
  for(const width of [1366,390,320]){
   const page=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   await page.goto(url+'#choosing-a-distance')
   await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
   for(const id of ['principal-components','k-means','hierarchical-clustering','choosing-a-distance']){
    const root=page.locator('#'+id)
    await root.locator('.picture').waitFor()
    await root.locator('.chartMath summary').click()
    const issues=await root.evaluate(async el=>(await window.axe.run(el,{resultTypes:['violations']})).violations.map(v=>v.id))
    assert.deepEqual(issues,[],id+' at '+width)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
    await root.locator('.chartMath summary').click()
   }
   const distance=page.locator('#choosing-a-distance')
   await distance.locator('.modeChoices button').nth(1).press('Enter')
   await distance.locator('.rankChoices button').first().press('Space')
   assert.equal(await distance.locator('.rankChoices [aria-pressed=true]').count(),1)
   assert.match(await distance.locator('.distanceParts').innerText(),/On map.*outside map/s)
   await page.close()
   console.log('PASS expanded accessibility and keyboard at',width)
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
