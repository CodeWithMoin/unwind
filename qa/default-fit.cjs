const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-classification.html')).href
const rows=[[237,2613,0],[757,3755,6],[1216,2721,69],[1685,805,177],[2157,106,81]]
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'no-preference'})
   p.setDefaultTimeout(12000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#logistic-regression')
   const r=p.locator('#logistic-regression')
   const play=r.locator('.fitReplay button')
   const balance=r.locator('.knob input').first(),iteration=r.locator('.knob input').last()
   await r.getByRole('button',{name:'Pause fit'}).waitFor()
   await play.press('Enter')
   const saved=await iteration.inputValue()
   assert(+saved<9)
   await p.waitForTimeout(730)
   assert.equal(await iteration.inputValue(),saved)
   await play.click()
   await balance.press('End')
   assert.equal(await play.textContent(),'Play fit')
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await play.textContent(),'Replay fit')
   await play.press('Enter')
   assert.equal(await iteration.inputValue(),'0')
   assert.equal(await r.locator('.readout strong').textContent(),'50.00%')
   if(width===1366){
    await r.getByRole('button',{name:'Replay fit'}).waitFor()
    assert.equal(await iteration.inputValue(),'9')
    assert.equal(await r.locator('.readout strong').textContent(),'8.29%')
   }
   await r.locator('.prediction button').first().click()
   assert.match(await r.locator('.prediction p').innerText(),/^Right/)
   assert.equal(await iteration.inputValue(),'9')
   await p.emulateMedia({reducedMotion:'reduce'})
   await p.reload()
   await p.waitForTimeout(760)
   assert.equal(await iteration.inputValue(),'9')
   assert.equal(await play.innerText(),'Replay fit')
   for(const [i,[m,n,k]] of rows.entries()){
    await balance.evaluate((e,b)=>{e.value=b;e.dispatchEvent(new Event('input'))},i*500)
    assert((await r.locator('.bandReading').innerText()).includes(k+' of '+n.toLocaleString('en-US')+' defaulted ('+(100*k/n).toFixed(2)+'%)'))
    const pos=await r.locator('.bandRate[r="5"]').evaluate(e=>[e.cx.baseVal.value,e.cy.baseVal.value])
    assert(Math.abs(pos[0]-36-308*m/2500)<.001&&Math.abs(pos[1]-159+139*k/n)<.001)
   }
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   await play.click()
   await r.locator('[data-view=derive]').click()
   const now=await iteration.inputValue()
   await p.waitForTimeout(820)
   assert.equal(await iteration.inputValue(),now)
   assert(!await play.isVisible())
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 5 observed groups, replay, manual interruption, step reset, math and reduced motion at',width)
  }
 }finally{await browser.close()}
})()
