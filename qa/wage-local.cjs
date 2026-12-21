const launch=require('./launch.cjs')
const assert=require('node:assert/strict')
const url=process.env.SITE_URL?process.env.SITE_URL+'isl/nonlinear-models':process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-nonlinear-models.html')).href
const run=require('../src/content/isl/isl-7.cjs').lessons[3].run
;(async()=>{
 const b=await launch()
 try{
  for(const width of [1366,390,320]){
   const p=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(8000)
   p.setDefaultNavigationTimeout(40000)
   await p.goto(url+'#local-regression')
   const r=p.locator('#local-regression')
   const probe=r.locator('.chartProbe')
   await probe.press('ArrowRight')
   assert.equal(await probe.inputValue(),'71')
   assert.match(await r.locator('.refitShift').textContent(),/8 workers · \+\$298/)
   assert(await probe.evaluate(e=>e===document.activeElement))
   const bar=r.locator('[data-probe="70"]')
   if(width<500)await bar.tap()
   else await bar.click()
   assert.match(await r.locator('.refitShift').textContent(),/6 workers · \+\$236/)
   let cases=0
   for(const [a,d] of [[70,4],[70,15],[18,4],[35,25],[80,4],[78,6],[77,25],[40,13]]){
    const shown=await r.evaluate((root,[a,d])=>{
     const set=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input'))}
     root.querySelectorAll('.knob input').forEach((e,i)=>set(e,[a,d][i]))
     const slider=root.querySelector('.chartProbe')
     const results=[]
     for(let u=+slider.min;u<=+slider.max;u++){
      set(slider,u)
      const desc=slider.getAttribute('aria-valuetext')
      const rect=root.querySelector('[data-probe="'+u+'"] rect')
      const zero=root.querySelector('.picture svg:last-of-type line').y1.baseVal.value
      const chart=Array.from(root.querySelectorAll('.localWeight'),row=>[Number(row.dataset.distance),row.dataset.picked==='true',parseFloat(row.querySelector('i i').style.width),parseFloat(row.lastElementChild.textContent)])
      results.push([u,desc,chart,rect.y.baseVal.value,rect.height.baseVal.value,zero,root.ownerDocument.documentElement.scrollWidth])
     }
     return results
    },[a,d])
    const o=run(a,d)
    const money=v=>'$'+Math.round(1000*v).toLocaleString('en-US')
    assert.equal(shown.length,Math.min(80,a+d-1)-Math.max(18,a-d+1)+1)
    const values=o.shifts.map(s=>s.dollars)
    const scale=58/(Math.max(...values)-Math.min(0,...values))
    for(const [age,desc,chart,y,h,y0,w] of shown){
     assert.deepEqual(chart.filter(r=>r[1]).map(r=>r[0]),[Math.abs(age-a)])
     for(const [distance,,bar,text] of chart){
      const pct=100*(1-Math.pow(distance/d,3))**3
      assert(Math.abs(pct-bar)<.0001&&Math.abs(text-pct)<=.005001)
     }
     assert.equal(chart[0][2],100)
     assert.equal(chart.at(-1)[2],0)
     const t=o.shifts.find(s=>s.a===age)||{changed:o.prediction,dollars:0}
     assert(desc.includes(money(o.prediction)+' → '+money(t.changed)))
     assert(Math.abs(Math.abs(t.dollars)*scale-h)<.001)
     assert(Math.abs(y0-y-scale*Math.max(t.dollars,0))<.001)
     assert.equal(w,width)
     cases++
    }
    if(process.env.SHOTS&&a===18)await r.locator('.picture').screenshot({path:process.env.SHOTS+'/step-local'+width+'.jpg'})
   }
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await probe.inputValue(),'70')
   assert.deepEqual(errors,[])
   console.log('PASS',cases,'group effects, signs, bounds, focus and reset at',width)
   await p.close()
  }
 }finally{await b.close()}
})()
