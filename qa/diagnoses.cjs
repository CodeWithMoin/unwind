// Follow symptom links into the exact exercises and reproduce the worked numbers.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const url=process.env.SITE_URL?new URL('debug',process.env.SITE_URL).href:pathToFileURL(path.resolve('dist/debug.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const page=await b.newPage({viewport:{width,height:770},reducedMotion:'reduce'})
   page.setDefaultTimeout(12000)
   page.setDefaultNavigationTimeout(35000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   const slide=(el,n)=>el.evaluate((s,n)=>{s.value=n;s.dispatchEvent(new Event('input'))},n)
   for(const id of ['predictions-too-low','high-rmse','k-means-starts','cluster-count']){
    await page.goto(url+'#'+id)
    const issue=page.locator('#'+id)
    assert(await issue.evaluate(e=>e.open))
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
    await issue.locator('a').first().click()
    const metric=page.locator('#regression-metrics [data-local=mini]')
    if(id==='cluster-count'){
     for(const k of [2,3,4]){
      await slide(page.locator('#walkSlider'),k)
      assert.deepEqual(await page.locator('.walkStats strong').allTextContents(),[String(k),'165'])
      assert.deepEqual(await page.locator('.groupChoice b').allTextContents(),[['31.74','0.51'],['5.21','0.76'],['4.54','0.60']][k-2])
     }
    }else if(id==='k-means-starts'){
     const sample=page.locator('#k-means')
     const scores=sample.locator('[data-local=verdict]')
     assert.match(await scores.innerText(),/217\.8/)
     await sample.locator('.miniChoices button').nth(1).press('Enter')
     await sample.locator('input[type=range]').first().press('End')
     assert.match(await scores.innerText(),/1246\.5/)
    }else if(id==='high-rmse'){
     const scores=metric.locator('[data-local=verdict]')
     assert.match(await scores.innerText(),/1\.33.*1\.83/)
     await slide(metric.locator('input'),19.7)
     assert.match(await scores.innerText(),/1\.57.*1\.70/)
    }else{
     await metric.getByText('Direction',{exact:true}).click()
     const result=metric.locator('[data-local=verdict]')
     await slide(metric.locator('input'),17)
     assert.match(await result.innerText(),/\+2.67.*Every guess is low/)
     assert.deepEqual(await metric.locator('svg text').allTextContents().then(a=>a.filter(t=>t.startsWith('+'))),['+1','+2','+5'])
     await slide(metric.locator('input'),19.7)
     assert.match(await result.innerText(),/-0.03/)
     await slide(metric.locator('input'),23)
     assert.match(await result.innerText(),/Every guess is high/)
    }
   }
   assert.deepEqual(errors,[])
   await page.close()
   console.log('PASS both regression and both clustering symptoms through the worked answers at',width)
  }
 }finally{await b.close()}
})()
