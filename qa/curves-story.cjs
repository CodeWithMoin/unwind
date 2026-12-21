// Sweep every interactive setting in the built lesson, including diagram labels.
const launch=require('./launch.cjs')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const path=require('node:path')
const {lessons}=require('../src/content/isl/isl-7.cjs')
const url=process.env.SITE_URL?process.env.SITE_URL+'isl/nonlinear-models':process.env.CHAPTER_URL||pathToFileURL(path.resolve('dist/isl-nonlinear-models.html')).href
;(async()=>{
 const b=await launch()
 try{
  for(const width of [1366,390]){
   const page=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce'})
   const issues=[]
   page.on('pageerror',e=>issues.push(e.message))
   page.setDefaultTimeout(6000)
   page.setDefaultNavigationTimeout(30000)
   await page.goto(url+'#basis-functions')
   const cases=await require('./sweep.cjs')(page,lessons)
   const local=page.locator('#local-regression')
   await local.locator('.prediction button').first().click()
   assert.match(await local.locator('[data-local=roomCaption]').innerText(),/410 .*56–80/i)
   const root=page.locator('#smoothing-splines')
   await root.locator('svg [data-range="40"]').click()
   assert.match(await root.locator('.picture').textContent(),/113 workers/)
   await root.getByRole('button',{name:'Age 77',exact:true}).click()
   assert.match(await root.locator('.picture').textContent(),/Without this worker/)
   await root.getByRole('button',{name:'Age 40',exact:true}).click()
   assert.match(await root.locator('.picture').textContent(),/113 workers/)
   await root.getByRole('button',{name:'Age 72',exact:true}).click()
   await root.locator('.modeChoices button').nth(3).click()
   await root.locator('.prediction button').first().click()
   assert.match(await root.locator('.prediction p').textContent(),/^Right.*1\.9k/)
   await page.goto(url+'#basis-functions--explain')
   await page.getByRole('link',{name:/original Wage averages/}).click()
   await page.waitForURL(/introduction(\.html)?#wage-regression$/)
   assert.deepEqual(issues,[])
   console.log('PASS',cases,'Wage settings, age selection, worker counts and Chapter 1 link at',width)
   await page.close()
  }
 }finally{await b.close()}
})()
