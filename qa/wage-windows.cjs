const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
const url=process.env.INTRO_URL||pathToFileURL(path.resolve('dist/isl-introduction.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const [width,height] of [[1366,768],[390,844],[320,568]]){
   const p=await browser.newPage({viewport:{width,height},hasTouch:width<500,reducedMotion:'reduce'})
   p.setDefaultTimeout(7000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url)
   const r=p.locator('#wage-regression'),el=s=>r.locator(s)
   const [age,band]=await el('.knob input').all()
   const read=async()=>el('.readout').textContent()
   const shot=async name=>{
    if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'step-new-'+width+'-band-'+name+'.jpg'),quality:94})
   }
   const room=el('.experiment')
   const show=async name=>{
    await room.evaluate(el=>el.scrollIntoView({block:'start'}))
    await shot(name)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
   await p.evaluate(()=>document.fonts.ready)
   if(width===1366)assert((await el('[data-local=stepNext]').boundingBox()).y+40<=height)
   const chart=el('svg.introPlot')
   await chart.scrollIntoViewIfNeeded()
   const edge=await chart.evaluate(s=>{
    const pt=new DOMPoint(351,80).matrixTransform(s.getScreenCTM())
    return {x:pt.x,y:pt.y}
   })
   if(width<500)await p.touchscreen.tap(edge.x,edge.y)
   else await p.mouse.click(edge.x,edge.y)
   assert.equal(await age.inputValue(),'80')
   assert.match(await read(),/Age 80 · 4 workers/)
   for(const n of [79,78]){
    await age.press('ArrowLeft')
    assert.equal(await age.inputValue(),String(n))
    assert.match(await read(),/no matches\$111.7k/)
    assert.match(await el('[data-local=readingResult]').innerText(),/fall back/)
    assert.equal(await el('.chartMath').isVisible(),false)
   }
   await show('empty')
   await el('[data-view=derive]').click()
   await el('[data-local=stepNext]').click()
   assert.match(await el('.mathPart:visible output').textContent(),/zero matches/)
   await el('[data-view=explore]').click()
   await band.press('ArrowRight')
   assert.match(await read(),/77–79 · 1 worker\$99.7k/)
   await band.press('End')
   assert.match(await read(),/68–80/)
   assert.equal(await el('.chartMath').isVisible(),true)
   await el('[data-local=roomReset]').press('Enter')
   await el('.prediction button').first().press('Enter')
   assert.equal(await age.inputValue(),'70')
   assert.equal(await band.inputValue(),'5')
   await el('.chartMath summary').press('Enter')
   assert.equal(await el('.chartMath tbody tr').count(),11)
   assert.match(await el('.chartMath').innerText(),/6 workers/)
   assert.match(await read(),/65–75 · 64 workers\$102.5k/)
   await show('pooled')
   await el('[data-local=roomReset]').click()
   assert.match(await read(),/Age 40 · 113 workers/)
   assert.deepEqual(errors,[])
   await p.emulateMedia({reducedMotion:'no-preference'})
   const vote=el('.prediction button').last()
   await r.evaluate(root=>{
    window.radii=[]
    new MutationObserver(()=>{
     const fields=root.querySelectorAll('.knob input')
     window.radii.push([+fields[1].value,root.querySelector('.readout').textContent])
    }).observe(root.querySelector('.picture'),{childList:true})
   })
   const answers=el('.prediction p')
   await vote.click()
   await p.waitForFunction(()=>document.querySelector('#wage-regression .prediction p').textContent.startsWith('Look again.'))
   const frames=await p.evaluate(()=>window.radii)
   const lesson=require('../isl-1.cjs').lessons[0]
   for(let radius=0;radius<=5;radius++){
    const {count,guess}=lesson.run(70,radius)
    assert(frames.some(([j,text])=>j===radius&&text.includes(count+' workers')&&text.includes('$'+Number(guess.toFixed(1))+'k')),JSON.stringify(frames))
   }
   await vote.click()
   await band.press('End')
   await p.waitForTimeout(600)
   assert.equal(await band.inputValue(),'10')
   assert.equal(await answers.innerText(),'')
   await vote.click()
   await el('[data-local=roomReset]').click()
   await p.waitForTimeout(600)
   assert.equal(await age.inputValue(),'40')
   assert.equal(await band.inputValue(),'0')
   await vote.click()
   await p.emulateMedia({reducedMotion:'reduce'})
   await p.waitForFunction(()=>document.querySelectorAll('#wage-regression .knob input')[1].value==='5')
   assert.equal(await el('[aria-busy=true]').count(),0)
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 6-step prediction, keyboard, reset, motion change, age 80, both fallback cases, math, singleton and pooled wage table at',width)
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
