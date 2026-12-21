const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=process.env.SITE_URL?process.env.SITE_URL+'isl/unsupervised-learning':process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-unsupervised-learning.html')).href
const {lessons}=require('../src/content/isl/isl-10.cjs')
async function project(page,width){
 const r=page.locator('#principal-components')
 const rows=await r.evaluate(root=>{
  const rows=[]
  const a=root.querySelector('.knob input')
  root.querySelectorAll('.modeChoices button').forEach((b,i)=>{
   b.click()
   for(let d=0;d<=180;d+=3){
    a.value=d
    a.dispatchEvent(new Event('input'))
    const marks=[...root.querySelectorAll('.pcTick')].map(g=>Number(g.firstElementChild.getAttribute('x1')??g.firstElementChild.getAttribute('cx')))
    const arrow=root.querySelector('.scoreArrow')
    rows.push([d,i+1,marks,root.querySelector('.readout strong').textContent,+arrow.dataset.u,+arrow.dataset.v])
   }
  })
  return rows
 })
 assert.equal(rows.length,122)
 for(const [d,s,marks,readout,u,v] of rows){
  const {allScores,kept,u:expectedU,v:expectedV}=lessons[0].run(d,s)
  assert(Math.abs(u-expectedU)<1e-10&&Math.abs(v-expectedV)<1e-10)
  assert.equal(marks.length,51)
  marks.forEach((m,i)=>assert(Math.abs(m-(180+allScores[i%50]*36))<1e-8))
  assert(marks.every(x=>x>=10&&x<=350))
  assert.equal(parseFloat(readout),+kept.toFixed(1))
 }
 await r.locator('[data-local=roomReset]').click()
 const choose=d=>r.locator('button[data-range="'+d+'"]')
 if(width<500)await choose(45).tap()
 else await choose(45).press('Enter')
 assert.equal(await r.locator('.readout strong').innerText(),'90.1%')
 await r.locator('.modeChoices button').last().click()
 await choose(66).click()
 assert.equal(await r.locator('.readout strong').innerText(),'93.9%')
 await r.locator('[data-local=roomReset]').click()
 assert.equal(await r.locator('.readout strong').innerText(),'50%')
}
async function reconstruct(page,width){
 const r=page.locator('#pca-reconstruction')
 const rows=await r.evaluate(root=>{
  const rows=[]
  const slider=root.querySelector('.knob input')
  root.querySelectorAll('.modeChoices button').forEach((b,j)=>{
   b.click()
   for(let k=0;k<5;k++){
    slider.value=k
    slider.dispatchEvent(new Event('input'))
    for(let i=0;i<4;i++){
     root.querySelector('[data-probe="'+i+'"]').click()
     rows.push([j,k,i,root.querySelector('.pcUnits').innerText,root.querySelector('.readout').innerText,root.querySelector('.classPair b').innerText])
    }
   }
  })
  return rows
 })
 assert.equal(rows.length,80)
 for(const [j,k,i,info,summary,change] of rows){
  const o=lessons[1].run(j,k)
  const unit=v=>Number(v.toFixed(1))+(i===2?'%':'')
  assert(info.includes('Observed '+unit(o.observed[i])))
  assert(info.includes('Estimate '+(k?unit(o.prior[i])+' → ':'')+unit(o.estimated[i])))
  assert(summary.includes('50 states'))
  assert(summary.includes(+o.kept.toFixed(1)+'%'))
  assert.equal(change,(k?+o.previousError.toFixed(3)+' → ':'')+Number(o.error.toFixed(3)))
 }
 await r.locator('[data-local=roomReset]').click()
 const slider=r.locator('.knob input')
 await slider.press('ArrowRight')
 assert.match(await r.locator('.pcUnits').innerText(),/75.6% → 94.9%/)
 const assault=r.locator('button[data-probe="1"]')
 if(width<500)await assault.tap()
 else await assault.press('Enter')
 await slider.press('ArrowRight')
 assert.match(await r.locator('.pcUnits').innerText(),/Observed 276.*268.3 → 255.*Further away/s)
 assert.equal(await r.locator('.classPair b').innerText(),'0.466 → 0.115')
 await slider.press('End')
 assert.match(await r.locator('.pcUnits').innerText(),/Exact match/)
 await r.locator('[data-local=roomReset]').click()
 assert.equal(await r.locator('[data-probe="2"]').getAttribute('aria-pressed'),'true')
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const page=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   page.setDefaultTimeout(7000)
   page.setDefaultNavigationTimeout(40000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(url+'#principal-components')
   await project(page,width)
   const r=page.locator('#principal-components')
   const run=()=>r.evaluate(root=>{
    root.querySelector('button[data-range="45"]').click()
    return root.querySelectorAll('.pcTick')[0].getAnimations().length
   })
   assert.equal(await run(),0)
   await page.emulateMedia({reducedMotion:'no-preference'})
   await r.locator('button[data-range="0"]').click()
   assert.equal(await run(),1)
   await page.emulateMedia({reducedMotion:'reduce'})
   await reconstruct(page,width)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   assert.deepEqual(errors,[])
   await page.close()
   console.log('PASS 6,100 score positions at 122 settings, presets, 80 comparisons in original units and reset at',width)
  }
 }finally{await b.close()}
})()
