// Recalculate the displayed updates using central differences of the loss.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const local=require('node:path').resolve(process.argv[2]||'dist','descent.html')
const url=process.env.SITE_URL?new URL('descent',process.env.SITE_URL).href:require('node:url').pathToFileURL(local).href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const [width,height] of [[1366,768],[390,844],[320,640]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,reducedMotion:'reduce'})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(10000)
   page.setDefaultNavigationTimeout(40000)
   const next=()=>page.click('#walkNext')
   const result=()=>page.textContent('#walkResult')
   const choose=i=>page.locator('#walkTools button').nth(i).click()
   const shot=async step=>{
    if(process.env.SHOTS)await page.screenshot({path:require('node:path').join(process.env.SHOTS,'step-loss-'+width+'-descent-'+step+'.jpg'),quality:92})
   }
   await page.goto(url+'#guide-1')
   const points=await page.evaluate(()=>points.train)
   function reference(rate,n){
    let w=-.8,b=-.5
    const mse=(s,h)=>points.reduce((total,p)=>total+(s*p.x+h-p.y)**2,0)/points.length
    const results=[{w,b,loss:mse(w,b)}]
    const eps=.0001
    for(let i=0;i<n;i++){
     const dw=(mse(w+eps,b)-mse(w-eps,b))/(2*eps)
     const db=(mse(w,b+eps)-mse(w,b-eps))/(2*eps)
     w-=rate*dw;b-=rate*db
     results.push({w,b,dw,db,loss:mse(w,b)})
    }
    return results
   }
   assert.equal(points.length,70)
   assert.deepEqual(await page.locator('.walkScores td').allTextContents(),['-0.800','-0.500','1.1409','-0.629','-0.217','0.6819'])
   await choose(1)
   assert.match(await result(),/1.168/)
   await next()
   await page.press('.gradientWork summary','Enter')
   await shot('math')
   const details=page.locator('.gradientWork')
   assert.match(await details.innerText(),/slope gradient is -0.857/)
   assert(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth))
   const series=await page.evaluate(()=>Array.from({length:40},(_,i)=>{
    const input=document.querySelector('#walkSlider')
    input.value=i+1;input.dispatchEvent(new Event('input'))
    return {
     stats:[...document.querySelectorAll('.walkStats strong')].map(e=>e.textContent),
     detail:document.querySelector('.gradientWork[open]').innerText
    }
   }))
   const path=reference(.2,40)
   series.forEach(({stats,detail},i)=>{
    const r=path[i+1]
    assert.deepEqual(stats,[r.w.toFixed(3),r.loss.toFixed(4)])
    assert(detail.includes('slope gradient is '+r.dw.toFixed(3)))
    assert(detail.includes('height gradient is '+r.db.toFixed(3)))
   })
   await page.press('#walkSlider','Home')
   assert(await details.isHidden())
   await next()
   await shot(3)
   for(const [i,rate] of [.03,.5,.95].entries()){
    await choose(i)
    const active=page.locator('.walkScores tr[aria-current=true]')
    const r=reference(rate,12)
    assert.deepEqual(await active.locator('td').allTextContents(),['',r[1].loss.toFixed(4),r[12].loss.toFixed(4)])
    const ys=(await active.locator('polyline').getAttribute('points')).split(' ').map(pair=>+pair.split(',')[1])
    assert.equal(ys.length,13)
    ys.forEach((y,t)=>assert(Math.abs(y-(20-18*r[t].loss/r[0].loss))<1e-8))
   }
   assert(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth))
   await next()
   await page.press('#walkSlider','End')
   await shot(4)
   const trajectory=(await page.getAttribute('.heightTrace polyline','points')).split(' ').map(pair=>+pair.split(',')[1])
   const fast=reference(.95,15)
   assert.equal(trajectory.length,16)
   fast.forEach((p,i)=>{
    assert(Math.abs(trajectory[i]-(27-28*(p.b-.210147707486447)))<1e-8)
    if(i>0){
     assert((trajectory[i]-27)*(trajectory[i-1]-27)<0)
     assert(p.loss<fast[i-1].loss)
    }
   })
   await page.click('#walkAgain')
   assert(await details.isHidden())
   assert.deepEqual(errors,[])
   console.log(width,'40 gradient pairs, 39 rate chart samples and 16 alternating heights passed')
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
