const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.env.SITE_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist')+'/').href
const labs=['regression','classification','trees','clustering','pca','descent']
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [390,320,720,1366]){
   const page=await browser.newPage({viewport:{width,height:width===320?610:768},reducedMotion:'reduce',hasTouch:width<768})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(6000)
   page.setDefaultNavigationTimeout(40000)
   for(const id of labs){
    const url=new URL(id+(process.env.SITE_URL?'':'.html'),base).href
    await page.goto(url)
    await page.evaluate(()=>document.fonts.ready)
    assert.match(await page.locator('#inspector').innerText(),/synthetic data/i)
    const summary=page.locator('#quickRead')
    assert.equal(await summary.isVisible(),width<768)
    const index=['clustering','pca'].includes(id)?0:1
    const verify=async()=>{
     const value=await page.locator('#metricsGrid strong').nth(index).textContent()
     assert((await page.locator('#quickValue').textContent()).endsWith(value))
    }
    await verify()
    if(width<768){
     await page.locator('#inspector').evaluate(el=>window.scrollBy(0,el.getBoundingClientRect().top+90))
     const bar=await page.locator('#toolbar').boundingBox(),sticky=await summary.boundingBox()
     assert(Math.abs(sticky.y-bar.y-bar.height)<2,JSON.stringify({width,id,sticky,bar}))
     await page.locator('#param-noise').press('End')
     await verify()
     const before=page.url()
     await page.tap('#showResults')
     assert.equal(page.url(),before)
     assert.equal(await page.evaluate(()=>document.activeElement.id),'results')
     const box=await page.locator('#results').boundingBox()
     assert(box.y>=bar.height+sticky.height-1&&box.y+box.height<=768)
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
    if(id==='regression'){
     await page.goto(url+'#lab-m=linear&d=1&n=10&s=4294967295&t=0')
     await page.locator('#shuffle').click()
     assert.match(await page.locator('#sampleCount').textContent(),/seed 0$/)
     await page.locator('#share').click()
     await page.reload()
     assert.match(await page.locator('#sampleCount').textContent(),/seed 0$/)
    }
   }
   assert.deepEqual(errors,[])
   console.log('PASS six lab summaries, focus, metric changes and seed rollover at',width)
   await page.close()
  }
 }finally{await browser.close()}
})()
