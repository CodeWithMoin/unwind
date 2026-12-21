// Exercise every question through both answer branches in isolated browser contexts.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const drills=require('../src/content/practice/interview-followups.cjs')
const url=process.env.SITE_URL?new URL('interview',process.env.SITE_URL).href:pathToFileURL(path.resolve('dist/interview.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const [width,height] of [[1366,768],[390,844],[320,568]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:width<400,reducedMotion:width===390?'no-preference':'reduce'})
   p.setDefaultTimeout(6000)
   p.setDefaultNavigationTimeout(35000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const q=s=>p.locator(s),extra=q('.followup'),checks=q('.answerReview input')
   await p.goto(url)
   const order=await q('#deck').evaluate(el=>JSON.parse(el.textContent).map(r=>r[0]))
   assert.deepEqual(order.slice().sort(),Object.keys(drills).sort())
   for(const id of order){
    const d=drills[id]
    assert.equal(new URL(p.url()).hash,'#'+id)
    assert.equal(await extra.count(),0)
    await q('#currentQ .primary').press('Enter')
    assert.deepEqual(await q('.answerReview label').allTextContents(),[d.idea,d.check],id)
    assert.equal(await q('.answerReview :checked').count(),0)
    await checks.first().press('Space')
    assert.equal(await checks.first().isChecked(),true)
    assert.equal(await extra.evaluate(el=>el.open),false)
    await extra.locator('summary').press('Enter')
    assert.equal(await extra.locator('legend').innerText(),d.question)
    assert.equal(await extra.locator('[role=status]').innerText(),'')
    for(const [value,target] of [[d.trap,'wrong'],[d.answer,'right']]){
     const choice=extra.getByRole('button',{name:value,exact:true})
     if(width===390)await choice.tap()
     else await choice.press('Enter')
     assert.equal(await extra.getAttribute('data-result'),target,id)
     assert.deepEqual(await extra.locator('button[aria-pressed=true]').allTextContents(),[value],id)
     assert((await extra.locator('[role=status]').innerText()).includes(d.why),id)
     const view=await p.evaluate(()=>{
      const rect=document.querySelector('.followup .response').getBoundingClientRect()
      return [document.documentElement.scrollWidth,rect.top,rect.bottom,document.querySelector('#mast').getBoundingClientRect().bottom]
     })
     assert(view[0]===width&&view[1]>=view[3]-1&&view[2]<=height+1,id+' '+view)
    }
    await q('#skipQ').press('Enter')
   }
   assert.match(await q('#currentQ h2').innerText(),/End of this set/)
   assert.deepEqual(errors,[])
   console.log('PASS',order.length,'self-check pairs, follow-ups and both feedback branches',width)
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
