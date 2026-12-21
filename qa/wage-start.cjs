// After building dist, run node qa/wage-start.cjs or set COURSE_URL to a deployed foundations page.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const url=process.env.COURSE_URL||require('node:url').pathToFileURL(path.resolve('dist/course-data-foundations.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce'})
   const issues=[]
   p.on('pageerror',e=>issues.push(e.message))
   p.setDefaultTimeout(5000)
   p.setDefaultNavigationTimeout(25000)
   await p.goto(url+'#frame-the-problem')
   const first=p.locator('#frame-the-problem')
   const second=p.locator('#center-and-spread')
   const choice=first.locator('.payChoice button')
   const sweep=async root=>root.evaluate(el=>{
    const control=el.querySelector('[data-local=miniRange]')
    const out=[]
    for(let n=+control.min;n<=+control.max;n+=+control.step){
     control.value=n
     control.dispatchEvent(new Event('input'))
     const text=s=>el.querySelector(s).textContent
     if(document.documentElement.scrollWidth>innerWidth)throw Error('Overflow at '+n)
     out.push([n,text('[data-local=verdict]'),text('[data-local=miniNote]'),
       Array.from(el.querySelectorAll('.payWorker strong,.payMeans b'),b=>b.textContent)])
    }
    return out
   })
   const pay=[88,93,189]
   const cash=n=>'$'+Number(n.toFixed(1))+'k'
   const input=first.locator('[data-local=miniRange]'),shortcut=first.locator('.payPreset')
   const verdict=first.locator('[data-local=verdict]')
   const shot=async mode=>{
    await first.locator('[data-local=mini]').evaluate(el=>el.scrollIntoView({block:'center'}))
    if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'step-pay-'+mode+'-'+width+'.jpg'),quality:90})
   }
   assert.match(await verdict.innerText(),/1 of 3 above \$100k. Predict no/)
   await shot('votes')
   await shortcut.press('Enter')
   assert.match(await verdict.innerText(),/2 of 3 above \$90k. Predict yes/)
   await choice.first().click()
   assert.equal(await input.inputValue(),'100')
   await shortcut.click()
   assert.equal(await input.inputValue(),'123')
   assert.match(await verdict.innerText(),/Lowest error/)
   await shot('number')
   await choice.last().click()
   assert.equal(await input.inputValue(),'90')
   await choice.first().click()
   assert.equal(await input.inputValue(),'123')
   await first.locator('.miniRow button').click()
   await choice.first().click()
   assert.equal(await input.inputValue(),'100')
   await choice.last().click()
   assert.equal(await input.inputValue(),'100')
   const decisions=await sweep(first)
   assert.equal(decisions.length,131)
   for(const [v,result,,answers] of decisions){
    assert.deepEqual(answers,pay.map(n=>n>v?'Yes':'No'))
    assert(result.endsWith(v<93?'yes.':'no.'))
   }
   await choice.first().focus()
   await p.keyboard.press('Space')
   assert.equal(await choice.first().getAttribute('aria-pressed'),'true')
   const numeric=await sweep(first)
   assert.equal(numeric.length,131)
   for(const [v,result,note,misses] of numeric){
    assert.deepEqual(misses,pay.map(n=>cash(Math.abs(n-v))))
    assert(result.includes('$123.3k'))
    const expected=Math.sqrt(6480.666666666667/3+(v-370/3)**2)
    assert(note.endsWith(cash(expected)+'.'))
   }
   await first.locator('.miniRow button').click()
   assert.equal(await choice.last().getAttribute('aria-pressed'),'true')
   assert.equal(await first.locator('[data-local=miniRange]').inputValue(),'100')
   const summaries=await sweep(second)
   assert.equal(summaries.length,308)
   for(const [v,result,,labels] of summaries){
    assert.deepEqual(labels,['Median $93k','Mean '+cash((181+v)/3)])
    assert(result.includes('$'+(181+v)+'k'))
   }
   await second.locator('.twice').click()
   assert.equal(await second.locator('[data-local=miniRange]').inputValue(),'378')
   assert.match(await second.locator('[data-local=miniNote]').innerText(),/\$63k/)
   await first.locator('.pairedLesson').click()
   await p.waitForURL(/introduction(\.html)?#wage-regression$/)
   const intro=p.locator('#wage-regression')
   await intro.locator('[data-view=explain]').click()
   await intro.locator('a').filter({hasText:'Compare a wage'}).click()
   await p.waitForURL(url+'#frame-the-problem')
   assert.deepEqual(issues,[])
   console.log('PASS 570 Wage settings, both presets, retained guess vs cutoff, keyboard, reset, double and companion round trip at',width)
   await p.close()
  }
 }finally{await b.close()}
})()
