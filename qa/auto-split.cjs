const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-resampling.html')).href
const model=require('../src/content/isl/isl-5.cjs').lessons[0].run
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   p.setDefaultNavigationTimeout(40000)
   p.setDefaultTimeout(10000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#validation-split')
   const r=p.locator('#validation-split'),pick=r.locator('.chartProbe')
   const groups=r.locator('.modeChoices')
   assert.equal(await pick.inputValue(),'18')
   for(const s of [0,1,2]){
    await groups.first().locator('button').nth(s).click()
    assert.equal(await pick.getAttribute('aria-valuetext'),'180 hp · 12 mpg · '+(s===1?'Train':'Validate'))
   }
   const coords=()=>r.locator('.autoSample circle:last-child').evaluateAll(els=>els.map(el=>[el.cx.baseVal.value,el.cy.baseVal.value]))
   const initial=await coords()
   assert.equal(initial.length,20)
   for(const s of [0,1,2]){
    await groups.first().locator('button').nth(s).click()
    for(const d of [1,2]){
     await groups.last().locator('button').nth(d-1).press('Enter')
     const {a,b,c,dots,held}=model(s,d)
     assert.deepEqual(await coords(),initial)
     assert.equal(await r.locator('.readout strong').textContent(),+Math.sqrt(held).toFixed(2)+' mpg')
     assert.equal(await r.locator('[data-role=Train]').count(),10)
     const rows=await r.evaluate(el=>Array.from({length:20},(_,i)=>{
       const slider=el.querySelector('.chartProbe')
       slider.value=i+1
       slider.dispatchEvent(new Event('input'))
       return [slider.getAttribute('aria-valuetext'),el.querySelector('.carRole').innerText,
        el.querySelector('[data-probe="'+(i+1)+'"]').dataset.role]
     }))
     for(const [i,[hp,mpg,...states]] of dots.entries()){
      const t=(hp-100)/50,v=a+b*t+c*t*t
      const role=states[s]?'Train':'Validate'
      assert.equal(rows[i][0],hp+' hp · '+mpg+' mpg · '+role)
      assert(rows[i][1].includes('Prediction '+ +v.toFixed(2)+' mpg'))
      assert.equal(rows[i][2],role)
     }
    }
   }
   for(const i of [1,18,20]){
    const dot=r.locator('[data-probe="'+i+'"] circle:last-child')
    if(width<500)await dot.tap()
    else await dot.click()
    assert.equal(await pick.inputValue(),String(i))
   }
   await pick.press('Home')
   await pick.press('ArrowRight')
   assert.equal(await pick.inputValue(),'2')
   assert(await pick.evaluate(e=>document.activeElement===e))
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await pick.inputValue(),'18')
   await groups.first().locator('button').nth(1).click()
   await r.locator('[data-view=derive]').click()
   assert.equal(await r.locator('[data-role=Validate]').count(),0)
   assert(!await r.locator('.chartMath').isVisible())
   assert.equal(await r.locator('.readout span').textContent(),'Training RMSE')
   await r.locator('[data-local=stepNext]').click()
   assert.equal(await r.locator('[data-role=Validate]').count(),10)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 120 car predictions and roles, fixed coordinates, direct inspection and hidden answers at',width)
  }
 }finally{await browser.close()}
})()
