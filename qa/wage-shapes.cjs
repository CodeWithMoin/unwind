const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-nonlinear-models.html')).href
const run=require('../src/content/isl/isl-7.cjs').lessons[0].run
const money=x=>'$'+Math.abs(x).toFixed(1)+'k'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   p.setDefaultTimeout(10000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#basis-functions')
   const r=p.locator('#basis-functions')
   const go=async b=>width<500?b.tap():b.press('Enter')
   for(const shape of [0,1,2,3]){
    await go(r.locator('.knob button').nth(shape))
    for(const age of [65,29,30,78]){
     const b=r.locator('button[data-range="'+age+'"]')
     await go(b)
     assert(await b.evaluate(e=>document.activeElement===e))
     assert.equal(await b.getAttribute('aria-pressed'),'true')
     assert.equal(await r.locator('input').first().inputValue(),String(age))
     if(process.env.SHOTS&&shape===3&&age!==65)await r.locator('.picture').screenshot({path:process.env.SHOTS+'/step-age'+age+'w'+width+'.jpg'})
    }
    const data=await r.evaluate(root=>Array.from(root.querySelectorAll('svg [data-range]'),el=>+el.dataset.range).map(age=>{
     root.querySelector('svg [data-range="'+age+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))
     const q=s=>root.querySelector(s)
     return [age,+q('.knob input').value,q('.readout strong').textContent,Array.from(root.querySelectorAll('.picture .classPair b'),e=>e.textContent),q('.picture svg').textContent,root.ownerDocument.documentElement.scrollWidth]
    }))
    assert.equal(data.length,63)
    for(const [age,value,label,nums,chart,w] of data){
     const o=run(age,shape)
     assert.equal(age,value)
     assert.equal(w,width)
     assert.equal(label,money(o.prediction))
     assert.equal(nums[0],o.count?money(o.observed):'No data')
     assert.equal(chart.includes('No workers'),age===78||age===79)
     if(o.count){
      const v=o.prediction-o.observed
      assert.equal(nums[1],Math.abs(v)<.05?'Within $50':money(v)+(v>0?' above':' below'))
     }
     if(shape!==0)assert.equal(nums[o.count?2:1],money(o.line))
     if(shape===3)assert.equal(nums.at(-1),o.group+' workers')
    }
   }
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await r.locator('.readout strong').textContent(),'$127.7k')
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 252 Wage shape cases, observed means, unsupported ages, preset focus and reset at',width)
  }
 }finally{await browser.close()}
})()
