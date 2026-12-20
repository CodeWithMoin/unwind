// Actual 50-state coordinates are independently checked in qa/unsupervised-data.py.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const rates=require('../pca-rates.json')
const local=require('node:path').resolve(process.argv[2]||'dist','pca.html')
const url=process.env.SITE_URL?new URL('pca',process.env.SITE_URL).href:require('node:url').pathToFileURL(local).href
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
   const choice=i=>page.locator('#walkTools button').nth(i).click()
   const shot=async n=>{
    if(process.env.SHOTS)await page.screenshot({path:require('node:path').join(process.env.SHOTS,'step-rates-'+width+'-pca-'+n+'.jpg'),quality:92})
   }
   await page.goto(url+'#guide-1')
   assert.match(await result(),/California.*0.28/)
   await shot(1)
   await choice(1)
   assert.match(await result(),/\(0.28 \+ 1.26\) ÷ √2 ≈ 1.09/)
   await shot('1b')
   // Check every name, score and strip marker on a complete keyboard circuit.
   const rows=await page.evaluate(()=>Array.from({length:50},()=>{
    const [name,score]=[...document.querySelectorAll('.walkStats strong')].map(n=>n.textContent)
    const tick=+document.querySelector('.shadowStrip circle').getAttribute('cx')
    const overflow=document.documentElement.scrollWidth-innerWidth
    plots.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))
    return {name,score,tick,overflow}
   }))
   rows.forEach(({name,score,tick,overflow},i)=>{
    const [state,x,y]=rates[(i+4)%50],expected=(x+y)/Math.SQRT2
    assert.equal(name,state)
    assert.equal(score,expected.toFixed(2))
    assert.equal(overflow,0,state)
    assert(Math.abs(tick-150-98*expected/3)<1e-8)
   })
   await page.press('#chart','ArrowRight')
   assert.match(await result(),/Colorado/)
   await next()
   const angles=await page.evaluate(()=>Array.from({length:181},(_,i)=>{
    const input=document.querySelector('#walkSlider')
    input.value=i-90;input.dispatchEvent(new Event('input'))
    return [model.explained,+document.querySelector('.shadowStrip circle').getAttribute('cx')]
   }))
   angles.forEach(([kept,cx],i)=>{
    const theta=(i-45)*Math.PI/180
    // Dot products in the original standardized coordinates, without renderer scaling.
    const scores=rates.map(([,x,y])=>x*Math.cos(theta)+y*Math.sin(theta))
    const fraction=scores.reduce((s,v)=>s+v*v,0)/98
    assert(Math.abs(fraction-kept)<1e-9)
    assert(Math.abs(cx-150-98*scores[5]/3)<1e-8)
   })
   await page.press('#walkSlider','Home')
   assert.match(await result(),/9.9%/)
   await next()
   assert.match(await result(),/1.802 ÷ 2 ≈ 90.1%.*Colorado/)
   await shot(3)
   await choice(1)
   assert.match(await result(),/0.198 ÷ 2 ≈ 9.9%/)
   await shot('3b')
   await next()
   assert.match(await result(),/51.2%.*90.1%/)
   assert.equal(await page.evaluate(()=>points.train.length),165)
   await page.click('#walkAgain')
   assert.match(await result(),/California.*0.28/)
   assert.deepEqual(errors,[])
   console.log(width,'50 state scores, 181 axis angles, variance split, state continuity and simulated ring passed')
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
