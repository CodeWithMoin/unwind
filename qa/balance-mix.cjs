const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-classification.html')).href
const bands=[[2140,0,473,0],[2709,6,1046,0],[1720,50,1001,19],[444,114,361,63],[43,36,63,45]]
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   p.setDefaultTimeout(12000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#confounding')
   const r=p.locator('#confounding')
   const buttons=r.locator('.balanceBands button')
   const balance=r.locator('.knob input').first(),income=r.locator('.knob input').last()
   await r.locator('.chartMath summary').press('Enter')
   for(const [j,[n,k,m,s]] of bands.entries()){
    if(width<500)await buttons.nth(j).tap()
    else await buttons.nth(j).press('Enter')
    assert(await buttons.nth(j).evaluate(el=>document.activeElement===el))
    assert.equal(await buttons.nth(j).getAttribute('aria-pressed'),'true')
    assert.equal(await balance.inputValue(),String(j*500))
    const totals=await r.locator('.chartMath table').first().locator('td').allTextContents()
    assert.deepEqual(totals,[String(n),String(m),String(k),String(s),(100*k/n).toFixed(2)+'%',(100*s/m).toFixed(2)+'%'])
    const values=await buttons.nth(j).locator('i').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().height/40/2.5))
    assert(Math.abs(values[0]-n/7056)<.0004&&Math.abs(values[1]-m/2944)<.0004)
    const status=r.locator('.balanceMix [role=status]')
    const text=await status.textContent()
    assert(text.includes((100*n/7056).toFixed(1)+'%')&&text.includes((100*m/2944).toFixed(1)+'%'))
    await income.press(j%2?'Home':'End')
    assert.equal(await status.textContent(),text)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
   await balance.press('End')
   assert.equal(await buttons.last().getAttribute('aria-pressed'),'true')
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await buttons.nth(3).getAttribute('aria-pressed'),'true')
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS five balance distributions, group-specific default rates, income independence, focus and reset at',width)
  }
 }finally{await browser.close()}
})()
