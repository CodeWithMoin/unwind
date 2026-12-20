const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-linear-regression.html')).href
// From the two original least squares fits verified with the Advertising data.
const slope=(radio,on)=>on?19.10107383+1.08649470*radio:45.7548151
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await b.newPage({viewport:{width,height:768},hasTouch:width<500,reducedMotion:'reduce'})
   p.setDefaultNavigationTimeout(40000)
   p.setDefaultTimeout(12000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#interactions')
   const r=p.locator('#interactions'),el=s=>r.locator(s)
   await el('.chartMath summary').press('Enter')
   const rows=await r.evaluate(root=>{
    const set=(s,v)=>{
     const slider=root.querySelector(s)
     slider.value=v;slider.dispatchEvent(new Event('input'))
    }
    const rows=[]
    for(let on=0;on<=1;on++){
     root.querySelectorAll('.modeChoices button')[on].click()
     for(let radio=0;radio<=45;radio++){
      set('.knob input',radio)
      for(const budget of [101,125,150,200,250]){
       set('.chartProbe',budget)
       const parse=s=>Array.from(root.querySelectorAll(s),x=>Number(x.textContent.replaceAll(',','')))
       const steps=Array.from(root.querySelectorAll('.mathTrace line:nth-child(2)'),l=>(l.y1.baseVal.value-l.y2.baseVal.value)*30000/152)
       rows.push([on,radio,budget,parse('.tvGains b'),parse('.chartMath tbody tr:last-child td'),steps])
      }
     }
    }
    return rows
   })
   for(const [on,radio,budget,gains,table,steps] of rows){
    const expected=[5,radio].map(v=>slope(v,on)*(budget-100))
    assert.deepEqual(gains,expected.map(Math.round))
    assert.deepEqual(gains,table)
    assert.equal(steps.length,2)
    steps.forEach((v,i)=>assert(Math.abs(v-expected[i])<.01))
   }
   const probe=el('.chartProbe')
   await probe.press('Home')
   assert.equal(await probe.inputValue(),'101')
   await el('[data-local=roomReset]').click()
   assert.equal(await probe.inputValue(),'150')
   await el('.prediction button').first().click()
   assert.deepEqual(await el('.tvGains b').allTextContents(),['+1,227','+2,856'])
   await el('[data-view=derive]').click()
   assert(await probe.isHidden())
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS',rows.length,'paired sales gains, drawn steps, keyboard, math and reset at',width)
  }
 }finally{await b.close()}
})()
