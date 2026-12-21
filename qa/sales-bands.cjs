const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-statistical-learning.html')).href
const data=require('../src/content/isl/isl-2.cjs').lessons[0]
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:768},hasTouch:width<500,reducedMotion:'reduce'})
   p.setDefaultTimeout(10000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#prediction-and-inference')
   const r=p.locator('#prediction-and-inference')
   const el=s=>r.locator(s)
   await el('.chartMath summary').press('Enter')
   for(const mode of [0,1]){
    await el('.modeChoices button').nth(mode).press('Enter')
    for(let i=0;i<6;i++){
     const plot=el('[data-range="'+i+'"]')
     if(width<500)await plot.tap()
     else await plot.click()
     const out=data.run(i,mode)
     const dots=el('.chartMath circle')
     assert.equal(await dots.count(),out.n)
     assert.equal(await el('.chartMath g:nth-child(n+4) circle').count(),out.met)
     assert.equal(await el('[data-local=readingResult]').textContent(),out.result)
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
    }
   }
   await el('[data-local=roomReset]').click()
   await el('.prediction button').last().click()
   assert.match(await el('.prediction p').innerText(),/^Right.*17 Yes.*32/)
   await el('[data-view=derive]').click()
   assert.match(await el('.picture').innerText(),/18,500 units/)
   await el('[data-local=stepNext]').click()
   assert.match(await el('.picture').innerText(),/15,881 units/)
   await el('[data-local=stepNext]').click()
   assert.equal(await el('.picture circle').count(),32)
   assert.equal(await el('.picture g:nth-child(n+4) circle').count(),17)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   if(process.env.SHOTS)await el('.picture').screenshot({path:process.env.SHOTS+'/step-sales'+width+'.jpg'})
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS all six budgets, both tasks, actual versus mean and 17 of 32 market dots at',width)
  }
 }finally{await browser.close()}
})()
