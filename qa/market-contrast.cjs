const assert=require('node:assert/strict')
const launch=require('./launch.cjs')
const url=process.env.SITE_URL?process.env.SITE_URL+'isl/linear-regression':require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-linear-regression.html')).href
;(async()=>{
 const b=await launch()
 try{
  for(const width of [1366,1024,390,320]){
   const p=await b.newPage({viewport:{width,height:790},reducedMotion:'reduce',hasTouch:width<500})
   p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(45000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#least-squares')
   const r=s=>p.locator('#least-squares '+s)
   const pick=async id=>{
    const btn=r('[data-scenario='+id+']')
    if(width<500)await btn.tap()
    else await btn.press('Enter')
    assert(await btn.evaluate(el=>el===document.activeElement))
    assert.equal(await btn.getAttribute('aria-pressed'),'true')
    assert(await r('.answerCompare').isHidden())
    assert.equal(await r('.prediction p').textContent(),'')
   }
   const check=async tilt=>{
    assert.deepEqual(await r('.knob input').evaluateAll(els=>els.map(el=>el.valueAsNumber)),[6,tilt?60:70])
    assert.deepEqual(await r('.marketContrast td').allTextContents(),['7','2,294','4,412','3,511'])
    assert.deepEqual(await r('.marketContrast td.selected').allTextContents(),tilt?['2,294','3,511']:['7','4,412'])
    assert.equal(await r('.marketContrast thead .selected').textContent(),tilt?'Gain 60':'Gain 70')
    assert.equal(await r('.fitScores b').last().textContent(),tilt?'3,506':'4,401')
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
   await pick('hit');await check(false)
   await r('.prediction button').first().press('Enter')
   await check(true)
   assert.match(await r('.prediction p').innerText(),/^Right.*other 199 markets save/)
   await r('.compareKeys button').first().press('Enter')
   await check(false)
   await pick('tilt');await check(true)
   await r('.marketPicks').evaluate(el=>el.scrollIntoView({block:'center'}))
   if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/step-contrast-'+width+'.jpg',quality:94})
   await r('[data-local=roomReset]').click()
   assert.equal(await r('.marketContrast').count(),0)
   assert.deepEqual(errors,[])
   console.log('PASS',width,'opposing residual and overall RMSE, presets, focus, return, reset')
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
