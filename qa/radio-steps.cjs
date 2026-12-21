const launch=require('./launch.cjs')
const assert=require('node:assert/strict')
const url=process.env.SITE_URL?new URL('isl/linear-regression',process.env.SITE_URL).href:process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-linear-regression.html')).href
// From the two original least squares fits verified with the Advertising data.
const slope=(radio,on)=>on?19.10107383+1.08649470*radio:45.7548151
;(async()=>{
 const b=await launch()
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
       rows.push([on,radio,budget,parse('.tvGains b'),parse('.chartMath tbody tr:last-child td'),steps,parse('.slopePair b'),parse('.slopePair .chosen b'),root.querySelector('.sameRadio div:last-child').textContent])
      }
     }
    }
    return rows
   })
   for(const [on,radio,budget,gains,table,steps,both,chosen,description] of rows){
    const expected=[5,radio].map(v=>slope(v,on)*(budget-100))
    assert.deepEqual(gains,expected.map(Math.round))
    assert.deepEqual(gains,table)
    assert.equal(steps.length,2)
    const rates=[0,1].map(mode=>slope(radio,mode))
    assert.deepEqual(both,rates.map(n=>+n.toFixed(1)))
    assert.deepEqual(chosen,[both[on]])
    assert(description.includes(Math.abs(rates[1]-rates[0]).toFixed(1).replace(/\.0$/,'')+' '+(rates[1]>rates[0]?'more':'fewer')))
    steps.forEach((v,i)=>assert(Math.abs(v-expected[i])<.01))
   }
   const probe=el('.chartProbe')
   await probe.press('Home')
   assert.equal(await probe.inputValue(),'101')
   await el('[data-local=roomReset]').click()
   assert.equal(await probe.inputValue(),'150')
   await el('.prediction button').first().click()
   assert.deepEqual(await el('.tvGains b').allTextContents(),['+1,227','+2,856'])
   await el('.sameRadio').evaluate(el=>el.scrollIntoView({block:'center'}))
   if(process.env.SHOTS)await p.screenshot({path:require('node:path').join(process.env.SHOTS,'step-rates-'+width+'.jpg'),quality:94})
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   await el('[data-view=derive]').click()
   assert(await probe.isHidden())
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS',rows.length,'paired sales gains, drawn steps, keyboard, math and reset at',width)
  }
 }finally{await b.close()}
})()
