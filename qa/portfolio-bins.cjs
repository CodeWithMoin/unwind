const launch=require('./launch.cjs')
const assert=require('node:assert/strict')
const url=process.env.SITE_URL?process.env.SITE_URL+'isl/resampling':process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-resampling.html')).href
const model=require('../src/content/isl/isl-5.cjs').lessons[4].run
;(async()=>{
 const b=await launch()
 try{
  for(const width of [1366,390,320]){
   const p=await b.newPage({viewport:{width,height:820},hasTouch:width<500,reducedMotion:'reduce'})
   p.setDefaultTimeout(10000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#bootstrap-uncertainty')
   const r=p.locator('#bootstrap-uncertainty')
   const probe=r.locator('.chartProbe')
   for(let seed=0;seed<3;seed++)for(let size=0;size<4;size++){
    await r.locator('.modeChoices').first().locator('button').nth(size).press('Enter')
    await r.locator('.modeChoices').last().locator('button').nth(seed).press('Enter')
    const {estimates,mean,se}=model(size,seed)
    assert.equal(await r.locator('.bootLabel').innerText(),'X shares from '+estimates.length.toLocaleString('en-US')+' resamples · 100 pairs each')
    const values=await r.evaluate(el=>{
     const slider=el.querySelector('.chartProbe')
     return Array.from({length:18},(_,i)=>{
      slider.value=i
      slider.dispatchEvent(new Event('input'))
      return [el.querySelector('.binCount').innerText,el.querySelectorAll('.estimatesBar')[i].height.baseVal.value]
     })
    })
    const expected=values.map((_,i)=>estimates.filter(v=>v>=(20+i*5)/100&&v<(25+i*5)/100).length)
    assert.equal(expected.reduce((a,b)=>a+b),estimates.length)
    for(const [i,[text,h]] of values.entries()){
     assert(text.includes((20+i*5)+'% to under '+(25+i*5)+'% X'))
     assert(text.includes(expected[i].toLocaleString('en-US')+' of '+estimates.length.toLocaleString('en-US')+' estimates'))
     const j=estimates.findIndex(v=>v>=(20+i*5)/100&&v<(25+i*5)/100)
     assert(text.includes(j===-1?'No resample here':'Resample '+(j+1).toLocaleString('en-US')+' gave '+Number((100*estimates[j]).toFixed(3))+'% X.'))
     assert(Math.abs(h-113*expected[i]/Math.max(...expected))<.0001)
    }
    const btn=r.locator('.firstDraw')
    if(width<500)await btn.tap()
    else await btn.press('Enter')
    assert.equal(await probe.inputValue(),String(Math.floor(20*estimates[0])-4))
    assert(await btn.evaluate(el=>el===document.activeElement))
    assert.match(await r.locator('.binExample').innerText(),/^Resample 1 gave/)
    assert.equal(await r.locator('.classPair b').first().innerText(),+(se*100).toFixed(2)+' percentage points')
    assert.equal(await r.locator('.classPair b').last().innerText(),+(mean*100).toFixed(1)+'%')
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
   const bar=r.locator('.shareBin').nth(7)
   if(width<500)await bar.tap()
   else await bar.click()
   assert.equal(await probe.inputValue(),'7')
   await probe.press('Home')
   assert.match(await probe.getAttribute('aria-valuetext'),/^20% to under 25% X/)
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await probe.inputValue(),'7')
   await r.locator('[data-view=derive]').click()
   assert(!await probe.isVisible())
   const svg=r.locator('.picture svg')
   const original=model(1,0).original
   const variance=a=>a*a*original.vx+(1-a)**2*original.vy+2*a*(1-a)*original.cov
   const points=await svg.locator('path').evaluate(el=>el.getAttribute('d').slice(1).split(' L').map(pt=>pt.split(' ').map(Number)))
   assert.equal(points.length,101)
   for(const [j,[x,y]] of points.entries()){
    assert(Math.abs((x-39)/303-j/100)<1e-8)
    assert(Math.abs(.8+(160-y)*.6/119-variance(j/100))<1e-8)
   }
   if(process.env.SHOTS)await r.locator('.picture').screenshot({path:process.env.SHOTS+'/step-mixmin'+width+'.jpg'})
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 216 histogram counts and heights, 101 variance values, tap, keyboard, reset at',width)
  }
 }finally{await b.close()}
})()
