// Run each scene like a reader, then compare every tick with an independent calculation.
const launch=require('./launch.cjs'),assert=require('node:assert/strict'),path=require('node:path')
const numeric=s=>parseFloat(s.replace(/[,$]/g,'').replace('−','-'))
function close(actual,expected,tolerance=.00501){
 const x=typeof actual==='number'?actual:numeric(actual)
 assert(Math.abs(x-expected)<tolerance,actual+' vs '+expected)
}
async function check(browser,chapter,id,width,inspect){
 const base=process.env.SITE_URL?new URL('course/'+chapter,process.env.SITE_URL).href:
  require('node:url').pathToFileURL(path.resolve('dist/course-'+chapter+'.html')).href
 const page=await browser.newPage({viewport:{width,height:width===320?640:780},reducedMotion:'reduce',hasTouch:width<500})
 page.setDefaultTimeout(7000)
 page.setDefaultNavigationTimeout(45000)
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.goto(base+'#'+id+'--derive')
 const root=page.locator('#'+id),box=root.locator('.proofFigure:visible')
 let n=0
 for(const i of [0,1,2]){
  await box.waitFor()
  await box.evaluate(el=>el.closest('.board').scrollIntoView({block:'center'}))
  if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'step-scene-'+width+'-'+id+'-'+i+'.jpg')})
  const [start,end]=JSON.parse(await box.getAttribute('data-config')).slice(4,6)
  const slider=box.locator('input')
  assert.equal(await slider.inputValue(),String(end))
  const button=x=>box.locator('.proofOptions button').nth((x-Number(config[1]))/Number(config[3]))
  const config=JSON.parse(await box.getAttribute('data-config'))
  const options=await box.locator('.proofOptions').count()
  await (options?button(start):box.locator('button').last()).press('Enter')
  assert.equal(await slider.inputValue(),String(start))
  const rows=await box.evaluate(el=>{
   const input=el.querySelector('input'),read=s=>Array.from(el.querySelectorAll(s),e=>e.textContent)
   const results=[],step=+input.step,min=+input.min,cnt=Math.round((+input.max-min)/step)
   for(let j=0;j<=cnt;j++){
    input.value=(min+j*step).toFixed(5)
    input.dispatchEvent(new Event('input'))
    const v=input.valueAsNumber
    const overflow=Array.from(el.querySelectorAll('th,td,.proofValues,.proofWork,.proofActions,label')).find(e=>e.scrollWidth>e.clientWidth+1)
    if(overflow||el.scrollWidth>el.clientWidth+1)throw Error('Overflow at '+v+' in '+(overflow||el).outerHTML.slice(0,145))
    if(/NaN|Infinity|undefined|\\n/.test(el.textContent))throw Error(el.textContent)
    const dots=Array.from(el.querySelectorAll('.scenePlot circle'),c=>[c.cx.baseVal.value,c.cy.baseVal.value])
    if(Array.from(el.querySelectorAll('.votePatterns b')).some(b=>b.offsetTop!==b.parentNode.firstElementChild.offsetTop))throw Error('Vote pattern wrapped')
    const votes=Array.from(el.querySelectorAll('.voteDot[data-votes="1"]'),g=>Number(g.dataset.id))
    const labels=Array.from(el.querySelectorAll('.clusterPoint'),e=>e.dataset.group).join('')
    results.push({v,dots,votes,labels,svgLabels:read('.scenePlot text'),grid:read('.loanCell[data-on="1"]').length,contributions:read('.kernelPart strong'),patterns:read('.votePatterns span'),parts:read('.deadlineClock div,.waitingGrid div').map(x=>x.trim()),values:read('.proofValues b'),cells:read('tbody td'),selected:read('.emphasis'),bars:Array.from(el.querySelectorAll('i[style]'),b=>parseFloat(b.style.width)),hint:read('.proofHint')[0]})
   }
   return results
  })
  for(const row of rows){inspect(i,row,close,numeric);n++}
  const action=options?button(end):box.locator('button').first()
  if(width<500)await action.tap()
  else await action.press('Enter')
  assert.equal(await slider.inputValue(),String(end))
  if(options)assert.equal(await action.getAttribute('aria-pressed'),'true')
  const deep=root.locator('.proofDeep:visible')
  await deep.locator('summary').press('Enter')
  assert(await deep.locator('p').isVisible())
  await root.locator('[data-local=proofNext]').click()
 }
 assert.equal(await box.count(),3)
 assert(await root.evaluate(()=>document.documentElement.scrollWidth===innerWidth))
 assert.deepEqual(errors,[])
 await page.close()
 console.log('PASS',id,n,'settings, presets, reset, details and read-all at',width)
}
module.exports=(chapter,lessons)=>(async()=>{
 const browser=await launch()
 try{for(const [id,inspect] of Object.entries(lessons))for(const width of [1366,390,320])await check(browser,chapter,id,width,inspect)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
