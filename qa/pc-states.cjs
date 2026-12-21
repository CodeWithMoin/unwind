const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-unsupervised-learning.html')).href
const {lessons}=require('../isl-10.cjs')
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
    rows.push([d,i+1,marks,root.querySelector('.readout strong').textContent])
   }
  })
  return rows
 })
 assert.equal(rows.length,122)
 for(const [d,s,marks,readout] of rows){
  const {allScores,kept}=lessons[0].run(d,s)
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
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   assert.deepEqual(errors,[])
   await page.close()
   console.log('PASS 6,100 score positions at 122 settings, presets and reset at',width)
  }
 }finally{await b.close()}
})()
