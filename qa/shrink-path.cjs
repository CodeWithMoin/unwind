const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-model-selection.html')).href
const run=require('../isl-6.cjs').lessons[2].run
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   p.setDefaultTimeout(10000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#ridge-and-lasso')
   const r=p.locator('#ridge-and-lasso')
   for(const method of [0,1]){
    await r.locator('.modeChoices button').nth(method).click()
    for(const lambda of [.01,.02,.1,.41]){
     const b=r.locator('[data-range="'+lambda+'"]')
     if(width<500)await b.tap()
     else await b.press('Enter')
     assert(await b.evaluate(e=>document.activeElement===e))
     assert.equal(await b.getAttribute('aria-pressed'),'true')
     assert.equal(await r.locator('.knob input').inputValue(),String(lambda))
     const [a,t]=await r.locator('tbody tr td:nth-child(3)').allTextContents()
     assert.equal(+t===0,lambda>=.02)
     assert.equal(+a>0,lambda>=.10)
     if(process.env.SHOTS&&lambda===.02&&method===1)await r.locator('.picture').screenshot({path:process.env.SHOTS+'/step-shrink'+width+'.jpg'})
    }
    const actual=await r.evaluate(root=>{
     const slider=root.querySelector('.knob input')
     return Array.from({length:51},(_,i)=>{
      slider.value=i/100
      slider.dispatchEvent(new Event('input'))
      const get=s=>root.querySelector(s)
      return [get('.readout strong').textContent,
       Array.from(root.querySelectorAll('.weightPair td'),e=>e.textContent),
       Array.from(root.querySelectorAll('.picture svg circle'),e=>e.cy.baseVal.value)]
     })
    })
    for(const [i,[label,nums,marks]] of actual.entries()){
     const {ridge,lasso,a,b,errors}=run(i/100,method)
     const fmt=(n,j)=>[...n.map(x=>String(+x.toFixed(4))),'$'+errors[j].toFixed(1)+'k']
     assert.deepEqual(nums,[...fmt(ridge,0),...fmt(lasso,1)])
     assert.equal(label,[a,b].filter(v=>v!==0).length+' of 2 kept')
     assert(marks.every((y,j)=>Math.abs(101-94*[a,b][j]-y)<.001))
    }
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await r.locator('.knob input').inputValue(),'0')
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 102 penalty settings with both model weights, validation scores, sign switch and zero at',width)
  }
 }finally{await browser.close()}
})()
