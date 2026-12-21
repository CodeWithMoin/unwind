const assert=require('node:assert/strict'),launch=require('./launch.cjs')
const url=process.env.SITE_URL?process.env.SITE_URL+'isl/classification':require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-classification.html')).href
const run=require('../src/content/isl/isl-4.cjs').lessons[2].run
async function visit(b,width){
 const p=await b.newPage({viewport:{width,height:815},hasTouch:width<500,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(12000);p.setDefaultNavigationTimeout(60000)
 await p.goto(url+'#linear-discriminant-analysis')
 const root=p.locator('#linear-discriminant-analysis'),get=s=>root.locator(s)
 const rows=await root.evaluate(el=>{
  const [x,y]=el.querySelectorAll('.knob input')
  const q=s=>el.querySelector(s)
  const cases=[]
  for(let i=-30;i<=30;i++){
   y.value=i/10
   y.dispatchEvent(new Event('input'))
   cases.push([0,1].map(j=>{
    el.querySelectorAll('.crossing button')[j].click()
    const btn=q('.crossing button[aria-pressed=true]')
    if(document.activeElement!==btn||y.valueAsNumber!==i/10)throw Error('context lost')
    return [x.valueAsNumber,y.valueAsNumber,btn.innerText,q('.readout strong').textContent]
   }))
  }
  return cases
 })
 for(const [i,row] of rows.entries()){
  const y=(i-30)/10
  const values=Array.from({length:61},(_,j)=>(j-30)/10)
  const ix=values.findIndex(x=>run(x,y).up<.5)
  for(const [j,[x,earlier,label,reading]] of row.entries()){
   assert.equal(x,values[ix-1+j]);assert.equal(earlier,y)
   assert(label.includes(j?'Down':'Up'))
   assert(label.includes(reading))
   const up=run(x,y).up
   assert.equal(reading,(100*up).toFixed(Math.abs(up-.5)<.00005?4:2)+'%')
   assert(!reading.match(/^50\.0+%$/))
  }
 }
 await get('[data-local=roomReset]').click()
 const down=get('.crossing button').last()
 if(width<500)await down.tap()
 else await down.press('Enter')
 assert.equal(await get('.readout strong').innerText(),'49.95%')
 if(process.env.SHOTS){
  await get('.crossing').evaluate(el=>el.scrollIntoView({block:'center'}))
  await p.screenshot({path:process.env.SHOTS+'/step-cross-'+width+'.jpg',quality:93})
 }
 for(const id of ['linear','quadratic']){
  const r=p.locator('#'+id+'-discriminant-analysis')
  await r.locator('.prediction button').first().click()
  const chart=r.locator('svg[data-market-map]')
  await chart.scrollIntoViewIfNeeded()
  const box=await chart.boundingBox()
  await p.mouse.click(box.x+box.width*.50,box.y+box.height*.5)
  assert.equal(await r.locator('.prediction p').textContent(),'')
  assert(await r.locator('.answerCompare').isHidden())
  const y=await r.locator('.knob input').last().inputValue()
  assert((await r.locator('.prediction span').textContent()).includes('at '+y+'%'))
 }
 const alerts=p.locator('#decision-thresholds')
 assert((await alerts.locator('.selectionSummary').textContent()).includes('79 missed × 5 = 395'))
 await alerts.locator('.knob input').last().press('Home')
 assert((await alerts.locator('.selectionSummary').textContent()).includes('79 missed × 1 = 79'))
 assert.equal(await alerts.locator('.knob input').first().inputValue(),'100')
 await p.locator('#confounding .mixLesson').click()
 const target='#confounding-and-standardization--derive-reweight'
 await p.locator(target+' .proofFigure').waitFor({state:'visible'})
 assert(p.url().endsWith(target))
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
 assert.deepEqual(errors,[])
 console.log('PASS',width,'61 boundaries, 122 classification changes, map taps, cost and reweight link')
 await p.close()
}
;(async()=>{const b=await launch();try{for(const w of [1366,1024,390,320])await visit(b,w)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
