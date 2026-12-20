const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(path.resolve('dist/isl-statistical-learning.html')).href
const lessons=require('../isl-2.cjs').lessons
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const issues=[]
 try{
  const page=await b.newPage({viewport:{width:1366,height:820},reducedMotion:'reduce'})
  page.on('pageerror',e=>issues.push(e.message))
  page.on('response',r=>{if(r.status()>=400)issues.push(r.url())})
  page.setDefaultTimeout(5000)
  await page.goto(url)
  for(const width of [1366,390,320,1024]){
   await page.setViewportSize({width,height:820})
   const links=page.locator('[data-selected] [data-row]')
   for(const [i,l] of lessons.entries()){
    const r=page.locator('.paper').nth(i)
    if(width<=1020)await page.locator('.railToggle').click()
    await links.nth(i).click()
    await page.waitForTimeout(230)
    const find=k=>r.locator('[data-local='+k+']')
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
    assert((await r.locator('.paperTitle').boundingBox()).y>=65)
    const original=await find('readingResult').textContent()
    assert.equal(original,l.run(...l.controls.map(c=>c[4])).result)
    const shot=async type=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'step-basics'+width+'-'+i+type+'.jpg')})}
    await shot('start')
    for(const button of await r.locator('.prediction button').all()){
     await button.click()
     assert.match(await r.locator('.prediction p').textContent(),/^(Right|Look again)/)
    }
    if(i===0||i===3){
     await r.locator('[data-range="2"]').click()
     assert.equal(await r.locator('input[type=range]').first().inputValue(),'2')
    }
    await find('roomReset').click()
    const params=l.controls.map(c=>c[4])
    for(const [j,c] of l.controls.entries()){
     const knob=r.locator('.knob').nth(j)
     if(c[6])await knob.locator('button').last().click()
     else await knob.locator('input').press('End')
     params[j]=c[2]
     assert.equal(await find('readingResult').textContent(),l.run(...params).result)
    }
    await r.locator('[data-view=derive]').click()
    for(let n=0;n<3;n++){
     if(n>0)await find('stepNext').click()
     const formula=await r.locator('.mathPart:visible output').textContent()
     assert(!/NaN|undefined/.test(formula))
     if(n===1)await shot('math')
    }
    await r.locator('[data-view=check]').click()
    const wrong=(l.quiz[4]+1)%3
    await r.locator('.answerChoice').nth(wrong).click()
    assert.equal(await find('answerFeedback').textContent(),l.hints[wrong])
    await r.locator('.interviewFollow summary').click()
    await r.locator('[data-view=explore]').click()
    await find('roomReset').click()
    assert.equal(await find('readingResult').textContent(),original)
   }
   console.log('Chapter 2 passed at',width)
  }
  assert.deepEqual(issues,[])
 }finally{await b.close()}
})()
