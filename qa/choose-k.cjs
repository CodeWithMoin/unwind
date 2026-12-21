// Compare the K-means table with the full plot without refreshing the dots.
const assert=require('node:assert/strict'),path=require('node:path'),launch=require('./launch.cjs')
const root=process.env.SITE_URL||require('node:url').pathToFileURL(path.resolve('dist')+'/').href
const link=name=>new URL(name+(process.env.SITE_URL?'':'.html'),root).href
async function check(b,width){
 const p=await b.newPage({viewport:{width,height:width<600?710:768},reducedMotion:'reduce',hasTouch:width<600})
 const el=s=>p.locator(s),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(40000)
 await p.goto(link('glossary')+'#silhouette-score')
 await el('#silhouette-score a').click()
 await el('#kCompare[open] table').waitFor()
 await p.waitForURL('**#compare-k')
 const trigger=el('#compareGroups')
 const snapshot=()=>p.evaluate(()=>[current.seed,current.shape,current.noise,model.params.steps,model.train,extra])
 const aim=async()=>{
  await p.waitForFunction(()=>document.activeElement===document.querySelector('#kCompare summary'))
  assert(await p.evaluate(()=>{
   const s=document.querySelector('#scoreSheet'),rect=s.getBoundingClientRect()
   const top=document.querySelector('#kCompare summary').getBoundingClientRect().top
   return top>=s.querySelector('.scoreHead').getBoundingClientRect().bottom-1&&top<rect.bottom-150&&s.scrollWidth<=s.clientWidth+1
  }),'clip or overlap at '+width)
 }
 if(process.env.AXE)await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
 for(const edited of [false,true]){
  if(edited){
   await el('#shapes button').nth(1).click()
   await el('#shuffle').click()
   await el('#param-steps').press('Home')
   await el('#edit label').last().click()
   await el('#chart').press('ArrowRight')
   await el('#chart').press('Enter')
   assert.equal((await snapshot()).at(-1).length,1)
   await trigger.click()
  }
  const before=await snapshot()
  for(let k=1;k<=8;k++){
   if(k>1)await trigger.click()
   await aim()
   if(k===1){
    const images=await el('.kPick canvas').evaluateAll(all=>all.map(c=>c.toDataURL()))
    assert.equal(new Set(images).size,8)
    if(process.env.AXE){
     const issues=await p.evaluate(async()=> (await window.axe.run(document)).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]))
     assert.deepEqual(issues,[])
    }
   }
   const button=el('.kPick[value="'+k+'"]')
   const scores=await button.locator('xpath=../..').locator('td').allTextContents()
   if(width<600)await button.tap()
   else await button.press('Enter')
   if(k===1&&!edited)await p.waitForURL('**#try-kmeans')
   assert.equal(await el('#scoreSheet').isVisible(),false)
   assert(await el('#chart').evaluate(c=>document.activeElement===c))
   assert.equal(await el('#param-k').inputValue(),String(k))
   assert.deepEqual(await snapshot(),before)
   const calc=await p.evaluate(()=>{
    const {cost,separation}=ML.clusterScores(model)
    return [cost.toFixed(3),separation===null?'—':separation.toFixed(3)]
   })
   assert.deepEqual(scores,calc)
   assert((await el('#message').innerText()).includes(scores[0]))
  }
  await trigger.press('Enter');await aim();await p.keyboard.press('Escape')
  await p.waitForFunction(()=>document.activeElement.id==='compareGroups')
  assert.deepEqual(await snapshot(),before)
 }
 await el('#method label').nth(1).click()
 assert(await trigger.isHidden())
 await el('#method label').first().click()
 assert(await trigger.isVisible())
 await p.goto(link('clustering')+'#compare-k')
 await aim()
 await p.keyboard.press('Escape')
 await p.waitForURL('**#try-kmeans')
 await p.waitForFunction(()=>document.activeElement.id==='chart')
 assert.deepEqual(errors,[])
 console.log('PASS',width,'16 fitted thumbnails, scores and plot changes, added point, reshuffle, keyboard, close, focus, method and link')
 await p.close()
}
;(async()=>{
 const browser=await launch()
 try{for(const w of [1366,390,320,768])await check(browser,w)}finally{await browser.close()}
})()
