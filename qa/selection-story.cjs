// Sweep every interactive setting in the built lesson, including diagram labels.
const launch=require('./launch.cjs')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const path=require('node:path')
const {lessons}=require('../src/content/isl/isl-6.cjs')
const url=process.env.SITE_URL?process.env.SITE_URL+'isl/model-selection':process.env.CHAPTER_URL||pathToFileURL(path.resolve('dist/isl-model-selection.html')).href
;(async()=>{
 const b=await launch()
 try{
  for(const width of [1366,390]){
   const page=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce'})
   const issues=[]
   page.on('pageerror',e=>issues.push(e.message))
   page.setDefaultTimeout(6000)
   page.setDefaultNavigationTimeout(30000)
   await page.goto(url+'#subset-selection')
   const cases=await require('./sweep.cjs')(page,lessons)
   const chance=page.locator('#high-dimensional-data')
   await chance.locator('.modeChoices button').last().click()
   await chance.locator('.prediction button').first().click()
   assert.match(await chance.locator('.prediction p').textContent(),/^Right.*0\.65%/)
   await chance.locator('[data-range="10"]').click()
   assert.match(await chance.locator('.readout').innerText(),/99\.87%/)
   await page.goto(url+'#subset-selection--explain')
   await page.getByRole('link',{name:/Test on the other 66/}).click()
   await page.waitForURL(/#choosing-model-size$/)
   assert.deepEqual(issues,[])
   console.log('PASS',cases,'settings, chart bounds, chance prediction and chapter link at',width)
   await page.close()
  }
 }finally{await b.close()}
})()
