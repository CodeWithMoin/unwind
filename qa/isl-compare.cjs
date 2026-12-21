// Use the published content and controls just as a reader would. Verify the input
// labels and the result after switching, even when the example changes both inputs.
const launch=require('./launch.cjs'),path=require('node:path'),assert=require('node:assert/strict')
const chapters=require('../src/content/course/curriculum.cjs').books.isl.chapters
const url=s=>process.env.SITE_URL?process.env.SITE_URL+'isl/'+s:require('node:url').pathToFileURL(path.resolve('dist/isl-'+s+'.html')).href
async function test(browser,width){
 const p=await browser.newPage({viewport:{width,height:780},hasTouch:width<500,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(65000)
 let count=0,branches=0
 for(const slug of chapters){
  await p.goto(url(slug))
  if(process.env.CHECK_AXE)await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  await p.locator('.answerCompare').first().waitFor({state:'attached'})
  const items=p.locator('.paper')
  assert.equal(await items.count(),5)
  for(const r of await items.all()){
   const id=await r.getAttribute('id')
   const result=await r.evaluate(root=>{
    const q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s))
    const fail=s=>{throw Error(root.id+': '+s)}
    function snap(){
     const fields=all('.knob').map(c=>c.querySelector('button[aria-pressed=true]')?.textContent??c.querySelector('input').value)
     return JSON.stringify({fields,result:q('[data-local=readingResult]').textContent,
      probe:q('.chartProbe')?.hidden?null:q('.chartProbe')?.value,
      day:q('.inspectDay input')?.value,round:q('.round')?.textContent})
    }
    const click=(el,last)=>el.querySelectorAll('button')[last?el.querySelectorAll('button').length-1:0].click()
    function setup(toEnd){
     q('[data-local=roomReset]').click()
     for(const el of all('.knob')){
      const s=el.querySelector('input')
      if(!s){click(el,toEnd);continue}
      s.value=toEnd?s.max:s.min
      s.dispatchEvent(new Event('input',{bubbles:true}))
     }
     const probe=q('.chartProbe:not([hidden])')||q('.inspectDay input')
     if(probe){probe.value=probe.max;probe.dispatchEvent(new Event('input'))}
    }
    let runs=0
    for(const atEnd of [true,false]){
     setup(atEnd)
     const old=snap()
     for(const answer of all('.prediction button')){
      answer.click()
      const current=snap()
      const box=q('.answerCompare')
      if(box.hidden){
       if(JSON.stringify(JSON.parse(old).fields)!==JSON.stringify(JSON.parse(current).fields))fail('Missing comparison '+old+' → '+current)
       continue
      }
      if(!q('.answerChange').textContent.includes('→'))fail('Missing diff')
      const [mine,example]=all('.compareKeys button')
      mine.click()
      if(snap()!==old)fail('Lost original '+old+' → '+snap())
      if(!q('.prediction p').hidden)fail('Answer left on original')
      example.click()
      if(snap()!==current)fail('Lost answer '+current+' → '+snap())
      if(q('.prediction p').hidden)fail('Answer missing')
      mine.click()
      runs++
     }
     if(runs)break
    }
    if(!runs)fail('No changed example')
    if(document.documentElement.scrollWidth>innerWidth)fail('Overflow')
    return runs
   })
   count++;branches+=result
   if(id==='wage-regression'||id==='overfitting'||id==='least-squares'||id==='gene-expression-clustering'){
    const buttons=r.locator('.compareKeys button')
    await buttons.nth(1).press('Enter')
    assert.equal(await buttons.nth(1).getAttribute('aria-pressed'),'true')
    if(process.env.CHECK_AXE){
     const issues=await r.evaluate(async el=>(await window.axe.run(el)).violations.map(v=>v.id))
     assert.deepEqual(issues,[])
    }
    if(process.env.SHOTS){
     await r.locator('.prediction').evaluate(el=>el.scrollIntoView({block:'center'}))
     await p.screenshot({path:path.join(process.env.SHOTS,'step-compare-'+width+'-'+id+'.jpg')})
    }
    if(width<851){
     await buttons.last().click()
     assert(await r.locator('.experiment').evaluate(el=>document.activeElement===el&&el.getBoundingClientRect().top>=60&&el.getBoundingClientRect().top<=220))
    }
    await buttons.first().press('Enter')
    assert.equal(await buttons.first().getAttribute('aria-pressed'),'true')
   }
   await r.locator('[data-local=roomReset]').evaluate(el=>el.click())
   assert(await r.locator('.answerCompare').isHidden())
  }
  assert.deepEqual(errors,[])
 }
 await p.close()
 console.log('PASS',width,count,'ISL examples,',branches,'answer restores, focus, chart jump, reset')
}
;(async()=>{const b=await launch();try{for(const width of [1366,390,320])await test(b,width)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
