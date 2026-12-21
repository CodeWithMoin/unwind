const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-nonlinear-models.html')).href
const run=require('../src/content/isl/isl-7.cjs').lessons[4].run
const scores=[['$34,858','$34,808'],['$37,008','$36,828'],['$23,631','$23,082'],['$36,330','$36,142'],['$31,628','$30,921'],['$35,530','$35,573'],['$50,075','$50,143']]
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   p.setDefaultTimeout(10000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#generalized-additive-models')
   const r=p.locator('#generalized-additive-models')
   const go=async b=>width<500?b.tap():b.press('Enter')
   for(const model of [0,1]){
    await go(r.locator('.knob button').nth(model))
    for(const k of [1,3,5]){
     const btn=r.locator('.groupPicks [data-probe="'+k+'"]')
     await go(btn)
     assert(await btn.evaluate(e=>e===document.activeElement))
     assert.equal(await btn.getAttribute('aria-pressed'),'true')
     const rows=await r.evaluate(root=>{
      const q=s=>root.querySelector(s)
      const slider=q('.knob input')
      return Array.from({length:41},(_,i)=>{
       slider.value=i+25
       slider.dispatchEvent(new Event('input'))
       return [q('.readout strong').textContent,Array.from(root.querySelectorAll('.heldScores b'),e=>e.textContent),q('.heldScores .chartNote').textContent]
      })
     })
     rows.forEach(([v,s,note],i)=>{
      assert.equal(v,'$'+run(i+25,model).gap.toFixed(1)+'k')
      assert.deepEqual(s,scores[k])
      assert(note.includes(k===5?'higher':'lower'))
     })
     const details=r.locator('.chartMath')
     await go(details.locator('summary'))
     const tab=details.locator('table').last()
     assert.deepEqual(await tab.locator('.markedFit td').allTextContents(),[String(run(25,model).evaluation[k][0]),...scores[k]])
     assert.deepEqual(await tab.locator('tbody tr').evaluateAll(tr=>tr.map(row=>Array.from(row.cells,c=>c.textContent).slice(2))),scores)
     assert(await tab.evaluate(e=>e.getBoundingClientRect().right<=window.innerWidth))
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
     if(process.env.SHOTS&&model&&k===5)await details.screenshot({path:process.env.SHOTS+'/step-eval'+width+'.jpg'})
     await go(details.locator('summary'))
    }
   }
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await r.locator('.groupPicks [aria-pressed=true]').textContent(),'All')
   assert.deepEqual(errors,[])
   console.log('PASS 246 age and validation settings with seven score rows and reset at',width)
   await p.close()
  }
 }finally{await b.close()}
})()
