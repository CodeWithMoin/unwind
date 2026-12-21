const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-linear-regression.html')).href
const run=require('../src/content/isl/isl-3.cjs').lessons[0].run
const units=v=>Math.round(v*1000).toLocaleString('en-US')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const page=await b.newPage({viewport:{width,height:790},reducedMotion:'reduce'})
   page.setDefaultNavigationTimeout(40000)
   page.setDefaultTimeout(10000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(url+'#least-squares')
   const r=page.locator('#least-squares'),el=s=>r.locator(s)
   await el('.chartMath summary').press('Enter')
   const rows=await r.evaluate(root=>{
    const inputs=root.querySelectorAll('.knob input')
    const texts=s=>Array.from(root.querySelectorAll(s),v=>v.textContent)
    const data=[]
    for(const a of [4,7,9,12]){
     inputs[0].value=a
     inputs[0].dispatchEvent(new Event('input'))
     for(let b=0;b<=80;b++){
      inputs[1].value=b
      inputs[1].dispatchEvent(new Event('input'))
      data.push([a,b,texts('.fitScores b'),texts('.marketMath b'),texts('.chartMath p')])
     }
    }
    return data
   })
   for(const [a,b,scores,market,detail] of rows){
    const out=run(a,b)
    const [trial,best]=out.bars.map(row=>row[1])
    assert.deepEqual(scores,[units(Math.sqrt(best/200)),units(Math.sqrt(trial/200))])
    assert.deepEqual(market,['22,100',units(out.predicted),(out.miss>0?'+':'')+units(out.miss)])
    assert(detail[1].includes(String(+(trial-out.miss**2).toFixed(3))))
    assert(detail[2].includes(scores[1]+' units'))
   }
   await el('[data-local=roomReset]').click()
   assert.deepEqual(await el('.fitScores b').allTextContents(),['3,242','3,625'])
   await el('.prediction button').first().click()
   assert.match(await el('.prediction p').innerText(),/^Right/)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   assert.deepEqual(errors,[])
   await page.close()
   console.log('PASS',rows.length,'RSS contributions, signed residuals, RMSE scores and reset at',width)
  }
 }finally{await b.close()}
})()
