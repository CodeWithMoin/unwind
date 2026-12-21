// Run after node build.cjs dist. Set INTRO_URL to exercise the hosted copy.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const path=require('node:path')
const url=process.env.INTRO_URL||require('node:url').pathToFileURL(path.resolve('dist/isl-introduction.html')).href
const lessons=require('../src/content/isl/isl-1.cjs').lessons
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const page=await b.newPage({reducedMotion:'reduce',viewport:{width:1366,height:820}})
  const issues=[]
  page.on('pageerror',e=>issues.push(e.message))
  page.on('response',r=>{if(r.status()>=400)issues.push(r.url())})
  page.setDefaultTimeout(5000)
  if(url.startsWith('https://'))page.setDefaultNavigationTimeout(25000)
  await page.goto(url)
  const shot=async name=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'step-'+name+'.jpg')})}
  await shot('actual')
  for(const width of [1366,390,320,1024]){
   await page.setViewportSize({width,height:820})
   await page.goto(url)
   for(const [i,l] of lessons.entries()){
    const r=page.locator('#'+l.slug)
    const find=k=>r.locator('[data-local='+k+']')
    await page.goto(url+'#'+l.slug)
    await page.waitForTimeout(210)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,'overflow '+l.slug)
    const top=(await r.locator('.paperTitle').boundingBox()).y
    assert(top>=(width<=1020?95:65),l.slug+' title clipped at '+width+' y='+top)
    if(width===390||width===1366)await shot('actual'+width+i)
    const original=await find('readingResult').textContent()
    assert.equal(original,l.run(...l.controls.map(c=>c[4])).result)
    for(const btn of await r.locator('.prediction button').all()){
     await btn.click()
     assert.match(await r.locator('.prediction p').textContent(),/^(Right|Look again)/)
    }
    await find('roomReset').click()
    assert.equal(await find('readingResult').textContent(),original)
    assert.equal(await r.locator('.prediction p').textContent(),'')
    const params=l.controls.map(c=>c[4])
    for(const [j,c] of l.controls.entries()){
     const knob=r.locator('.knob').nth(j)
     if(c[6])await knob.locator('button').last().click()
     else await knob.locator('input').press('End')
     params[j]=c[2]
     assert.equal(await find('readingResult').textContent(),l.run(...params).result)
    }
    if(i===2)assert.equal(await r.locator('.groupLabels p').count(),5)
    if(i===4)assert.equal(await r.locator('.hit').count(),151)
    if(width===1366){
     await r.locator('[data-view=derive]').click()
     for(let n=0;n<3;n++){
      if(n>0)await find('stepNext').click()
      const math=r.locator('.mathPart:visible output')
      assert((await math.textContent()).length>10)
      if(i===1&&n===0)assert.equal(await r.locator('.picture .wages tr.selected').count(),4)
     }
     await r.locator('[data-view=check]').click()
     const wrong=(l.quiz[4]+1)%3
     await r.locator('.answerChoice').nth(wrong).click()
     assert.equal(await find('answerFeedback').textContent(),l.hints[wrong])
     await r.locator('.interviewFollow summary').click()
     assert(await r.locator('.interviewFollow details p').isVisible())
     await r.locator('[data-view=explore]').click()
    }
    await find('roomReset').click()
   }
   console.log('5 lessons passed at',width)
  }
  await page.goto(url+'#predicting-a-shortage--derive')
  await page.waitForURL(url+'#market-classification--derive')
  await page.locator('#market-classification .mathPart:visible').waitFor()
  await page.goto(url+'#gene-expression-clustering')
  const map=page.locator('#gene-expression-clustering')
  const play=map.locator('.playMap')
  assert.equal(await play.textContent(),'Replay')
  await map.locator('[data-move="-1"]').click()
  assert.match(await map.locator('.round').textContent(),/Move/)
  await map.locator('[data-move="1"]').click()
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.reload()
  await page.waitForFunction(()=>document.querySelector('.playMap').textContent==='Pause')
  await play.click()
  const paused=await map.locator('.round').textContent()
  await page.waitForTimeout(1250)
  assert.equal(await map.locator('.round').textContent(),paused)
  await play.click()
  await page.waitForFunction(()=>document.querySelector('.playMap').textContent==='Replay',null,{timeout:13500})
  assert.match(await map.locator('.round').textContent(),/Settled/)
  assert.deepEqual(issues,[])
  console.log('PASS legacy bookmarks, reduced motion, K-means playback, pause and resume')
 }finally{await b.close()}
})()
