// Set SITE_URL to check the same journey online.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const local=require('node:path').resolve(process.argv[2]||'dist','classification.html')
const url=process.env.SITE_URL?new URL('classification',process.env.SITE_URL).href:require('node:url').pathToFileURL(local).href
// Reference counts from scipy.spatial.distance.cdist and majority vote,
// for odd k from 1 through 15 on the same ring sample (seed 47, noise 40).
const reference=[[144,73],[135,75],[125,79],[126,82],[127,82],[122,84],[121,84],[123,84]]
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const [width,height] of [[1366,768],[390,844],[320,640]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,reducedMotion:'reduce'})
   page.setDefaultTimeout(10000)
   page.setDefaultNavigationTimeout(40000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   const result=()=>page.innerText('#walkResult')
   const choose=i=>page.locator('#walkTools button').nth(i).click()
   const active=()=>page.textContent('.walkScores tr[aria-current=true] th')
   const scores=()=>page.locator('.walkScores td').allTextContents()
   const next=()=>page.click('#walkNext')
   const sample=()=>page.evaluate(()=>JSON.stringify(points))
   await page.goto(url+'#guide-1')
   assert.match(await result(),/0.140/)
   assert.match(await result(),/Predicted class A/)
   await choose(1)
   assert.match(await result(),/Predicted class B/)
   await next()
   const ring=await sample()
   assert.deepEqual(await scores(),['47 / 96','49.0%','82 / 96','85.4%'])
   assert.equal(await active(),'Straight cut')
   assert.equal(await page.evaluate(()=>model.method),'logistic')
   await choose(1)
   assert.equal(await active(),'7 neighbors')
   assert.equal(await page.evaluate(()=>model.params.k),7)
   const anchor=await page.evaluate(()=>probe)
   assert.equal(await sample(),ring)
   await next()
   assert.deepEqual(await page.evaluate(()=>probe),anchor)
   const counts=await page.evaluate(()=>Array.from({length:8},(_,i)=>{
    const k=1+2*i,slider=document.querySelector('#walkSlider')
    slider.value=k
    slider.dispatchEvent(new Event('input'))
    const count=rows=>rows.filter(t=>Number(model.predict(t.x,t.y)>=.5)===t.c).length
    const tally=[...document.querySelectorAll('.walkStats strong')].map(el=>Number(el.textContent))
    const distance=p=>(p.x-probe.x)**2+(p.y-probe.y)**2
    const neighbors=[...points.train].sort((a,b)=>distance(a)-distance(b)).slice(0,k)
    const b=neighbors.filter(t=>t.c===1).length
    if(tally[0]!==k-b||tally[1]!==b||document.querySelectorAll('.voteStrip i').length!==k)throw Error('Bad tally at k='+k)
    return [count(points.train),count(points.test)]
   }))
   assert.deepEqual(counts,reference)
   assert.equal(await sample(),ring)
   await page.press('#walkSlider','Home')
   for(let i=0;i<3;i++)await page.press('#walkSlider','ArrowRight')
   assert.deepEqual(await page.locator('.walkStats strong').allTextContents(),['6','1'])
   await next()
   assert.equal(await sample(),ring)
   assert.deepEqual(await scores(),['100.0%','76.0%','87.5%','85.4%'])
   assert.equal(await active(),'1 neighbor')
   assert.match(await result(),/Actual class A. Predicted B/)
   await choose(1)
   assert.match(await result(),/Actual class A. Predicted A/)
   assert.equal(await active(),'7 neighbors')
   assert.equal(await sample(),ring)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   await page.press('#chart','ArrowRight')
   assert.equal(await active(),'7 neighbors')
   await page.click('#walkAgain')
   assert.match(await result(),/0.140/)
   assert.deepEqual(errors,[])
   console.log(width,'classification comparison, same sample, 8 vote counts, 16 scores and reset passed')
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
