const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-model-selection.html')).href
const lessons=require('../src/content/isl/isl-6.cjs').lessons
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   p.setDefaultTimeout(10000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#subset-selection')
   const s=p.locator('#subset-selection')
   const r=p.locator('#choosing-model-size')
   const slider=(root,n)=>root.locator('.knob input').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},n)
   const {names,errors:loss}=lessons[0].run(1,0)
   for(let i=0;i<5;i++){
    const cell=s.locator('.statRow').nth(i)
    if(width<500)await cell.tap()
    else await cell.click()
    assert.equal(await s.locator('.chartProbe').inputValue(),String(i+1))
    const details=await s.locator('.statInfo').innerText()
    assert(details.startsWith(names[i]+' · '))
    assert(details.endsWith('$'+loss[1<<i][0].toFixed(1)+'k'))
   }
   await s.locator('.chartProbe').press('Home')
   assert.match(await s.locator('.statInfo').innerText(),/^Hits/)
   await s.locator('.chartMath summary').click()
   for(const m of [0,1]){
    await s.locator('.modeChoices button').nth(m).click()
    for(let i=1;i<=5;i++){
     await slider(s,i)
     const {allowed,all}=lessons[0].run(i,m).selected
     assert.equal(await s.locator('tbody tr').count(),all.length)
     const permitted=await s.locator('tbody tr td:first-of-type').allTextContents()
     assert.equal(permitted.filter(x=>x==='Yes').length,allowed.length)
    }
   }
   for(let rule=0;rule<4;rule++){
    await r.locator('.modeChoices button').nth(rule).press('Enter')
    for(let i=0;i<=5;i++){
     await slider(r,i)
     const {rows,winner}=lessons[1].run(i,rule)
     const selected=i?lessons[0].run(i,0).selected.best:0
     const labels=names.filter((_,j)=>selected&(1<<j)).join(', ')||'Training mean only'
     assert((await r.locator('.chosenInputs').innerText()).endsWith(labels))
     assert.equal(await r.locator('.readout strong').innerText(),winner+' inputs')
     const points=await r.locator('.picture polyline').last().evaluate(el=>Array.from(el.points,p=>p.y))
     const expected=rows.map(v=>rule===0?157-(v[0]-350)*1.12:rule===3?157-450*v[3]:157-(v[rule]-150000)*.00225)
     assert.equal(points.length,6)
     assert(points.every((v,j)=>Math.abs(v-expected[j])<.001))
     const ring=await r.locator('.winningSize').evaluate(el=>[el.cx.baseVal.value,el.cy.baseVal.value])
     assert(Math.abs(ring[0]-36-308*winner/5)<.001&&Math.abs(ring[1]-expected[winner])<.001)
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
    }
    if(process.env.SHOTS&&width===390)await r.locator('.picture').screenshot({path:process.env.SHOTS+'/step-criterion'+rule+'.jpg'})
   }
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 5 feature definitions, 10 subset paths and 24 metric plots with selected inputs and winners at',width)
  }
 }finally{await browser.close()}
})()
