const launch=require('./launch.cjs'),assert=require('node:assert/strict'),path=require('node:path')
const chapter=process.env.PROOF_CHAPTER||'data-foundations'
const base=process.env.SITE_URL?new URL('course/'+chapter,process.env.SITE_URL).href:
 require('node:url').pathToFileURL(path.resolve('dist/course-'+chapter+'.html')).href
const id=process.env.PROOF_ID||'split-without-leakage'
async function check(browser,width,height){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'})
 page.setDefaultTimeout(5400)
 page.setDefaultNavigationTimeout(45000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(base+'#'+id+'--derive')
 const section=page.locator('#'+id)
 for(let i=0;i<3;i++){
  const box=section.locator('.proofFigure:visible')
  await box.waitFor()
  const input=box.locator('input')
  const [,min,max,step,start,end]=JSON.parse(await box.getAttribute('data-config'))
  const pos=await box.evaluate(el=>{
   const part=el.closest('.proofPart')
   const mast=document.querySelector('#mast'),rail=document.querySelector('.railToggle')
   const limit=Math.max(mast.getBoundingClientRect().bottom,rail.getBoundingClientRect().bottom)
   const r=el.getBoundingClientRect()
   return {top:part.getBoundingClientRect().top,limit,ratio:(Math.min(innerHeight,r.bottom)-Math.max(r.top,limit))/r.height}
  })
  if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'step-arrive-'+width+'-'+id+'-'+i+'.jpg')})
  assert(pos.top>=pos.limit-2,'Text under header '+JSON.stringify({width,i,pos}))
  if(pos.ratio<.45)await box.evaluate(el=>el.scrollIntoView({block:'start'}))
  assert.equal(await input.inputValue(),String(start))
  if(i===1&&max-min>step){
   await page.waitForFunction(el=>el.valueAsNumber!==JSON.parse(el.parentNode.dataset.config)[4],await input.elementHandle())
   if(await input.isVisible())await input.press('Home')
   else await box.locator('.proofOptions button').first().press('Enter')
   assert.equal(await input.inputValue(),String(min),'Could not change the current step')
   await page.waitForTimeout(2050)
   assert.equal(await input.inputValue(),String(min),'Animation overrode keyboard edit')
  }else{
   await page.waitForFunction(el=>el.valueAsNumber===JSON.parse(el.parentNode.dataset.config)[5],await input.elementHandle())
   assert.equal(await input.inputValue(),String(end))
  }
  if(i!==2)await section.locator('[data-local=proofNext]').click()
 }
 assert.deepEqual(errors,[])
 await page.close()
 console.log('PASS',id,width,'automatic arrival, title placement and user interruption')
}
;(async()=>{const b=await launch()
 try{for(const pair of [[1366,768],[390,780],[320,568]])await check(b,...pair)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
