const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-tree-based-methods.html')).href
const run=require('../src/content/isl/isl-8.cjs').lessons[0].run
const cash=v=>'$'+v.toFixed(1)+'k'
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const page=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   page.setDefaultTimeout(8000)
   page.setDefaultNavigationTimeout(40000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(url+'#splitting-a-tree')
   const r=page.locator('#splitting-a-tree')
   const cases=await r.evaluate(root=>{
    const q=s=>root.querySelector(s)
    const rows=[]
    root.querySelectorAll('.knob button').forEach((b,player)=>{
     b.click()
     for(let k=1;k<=20;k++){
      q('[data-range="'+k+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))
      rows.push([k,player,q('.readout span').textContent,q('.readout strong').textContent,
       q('.logGuess').textContent,q('.classPair b').textContent,q('.picture svg').textContent,
       +q('[data-range="'+k+'"] rect').getAttribute('height'),root.ownerDocument.documentElement.scrollWidth])
     }
    })
    return rows
   })
   assert.equal(cases.length,60)
   for(const [k,player,side,pay,mean,arithmetic,chart,h,w] of cases){
    const {prediction,chosen,parent,goLeft}=run(k,player)
    assert(side.includes(goLeft?'left':'right'))
    assert.equal(w,width)
    assert.equal(pay,cash(prediction.pay))
    assert.equal(arithmetic,cash(prediction.meanPay))
    assert(mean.includes(prediction.n+' players'))
    assert(mean.includes('exp('+Number(prediction.mean.toFixed(4))+') × $1,000 ≈ '+pay))
    assert(Math.abs(h/46-chosen.rss/parent.rss)<1e-8)
    if(k===20){
     assert(chart.includes('Years below 22?'))
     assert(chart.includes('No · 22 or more'))
     assert(chart.includes('1 player'))
    }
   }
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await r.locator('.readout strong').textContent(),'$574.8k')
   assert.deepEqual(errors,[])
   await page.close()
   console.log('PASS 60 log and ordinary pay comparisons, threshold gap, RSS bars and reset at',width)
  }
 }finally{await b.close()}
})()
