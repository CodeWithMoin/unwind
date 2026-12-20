// Run on the offline build or set SITE_URL to the published origin.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const local=require('node:path').resolve(process.argv[2]||'dist','clustering.html')
const url=process.env.SITE_URL?new URL('clustering',process.env.SITE_URL).href:require('node:url').pathToFileURL(local).href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const [width,height] of [[1366,768],[390,844],[320,640]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,reducedMotion:'reduce'})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(10000)
   page.setDefaultNavigationTimeout(40000)
   const result=()=>page.innerText('#walkResult')
   const scores=()=>page.locator('.walkStats strong').allTextContents()
   const next=()=>page.click('#walkNext')
   const slide=n=>page.locator('#walkSlider').evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input'))},n)
   await page.goto(url+'#guide-1')
   assert.equal(await page.evaluate(()=>probe==null),true)
   await page.locator('#chart').press('ArrowRight')
   assert.equal(await page.evaluate(()=>probe.x),.05)
   for(let n=1;n<=6;n++){
    await slide(n)
    assert.deepEqual(await scores(),[String(n),'165'])
    const costs=['57.79','31.74','5.21','4.54','4.11','3.74'],silhouettes=['—','0.51','0.76','0.60','0.44','0.44']
    const chosen=page.locator('.groupChoice')
    assert.deepEqual(await chosen.locator('b').allTextContents(),[costs[n-1],silhouettes[n-1]])
    const curves=chosen.locator('svg')
    assert.equal(await curves.first().locator('circle').count(),6)
    assert.equal(await curves.last().locator('circle').count(),5)
    assert.equal(await chosen.locator('circle[r="5"]').count(),n===1?1:2)
    if(n===3){
     const work=page.locator('.gradientWork')
     await work.locator('summary').press('Enter')
     assert.match(await work.innerText(),/55 \+ 55 \+ 55/)
     assert.match(await work.innerText(),/elbow/)
     await work.locator('summary').press('Enter')
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   }
   await next()
   const sample=await page.evaluate(()=>JSON.stringify(points.train))
   for(const [step,moved,total] of [[1,'0.665','23.119'],[2,'0.013','23.112'],[3,'0.000','23.112']]){
    await slide(step)
    assert.deepEqual(await scores(),[moved,total])
   }
   await next()
   await page.click('#walkTools button:last-child')
   assert.equal(await page.evaluate(()=>JSON.stringify(points.train)),sample)
   assert.deepEqual(await scores(),['2','0'])
   await next()
   assert.match(await result(),/21 in reach/)
   for(const [r,k,noise,count] of [[.30,'1','0',21],[.15,'2','0',6],[.06,'16','14',2]]){
    await slide(r)
    assert.deepEqual(await scores(),[k,noise])
    assert((await result()).includes(count+' in reach'))
    assert.equal(await page.evaluate(()=>JSON.stringify(points.train)),sample)
   }
   const observed=await page.evaluate(()=>{
    const roles=new Set()
    for(let i=0;i<points.train.length;i++){
     const j=points.train.indexOf(probe)
     const role=model.core[j]?'Core':model.labels[j]===-1?'Noise':'Border'
     const count=points.train.filter(p=>Math.hypot(p.x-probe.x,p.y-probe.y)<=.06).length
     const message=document.querySelector('#walkResult p').textContent
     if(!message.includes(role+' · '+count+' in reach'))throw Error(message+' '+j)
     roles.add(role)
     plots.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))
    }
    return [...roles].sort()
   })
   assert.deepEqual(observed,['Border','Core','Noise'])
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   await page.click('#walkAgain')
   assert.deepEqual(await scores(),['2','165'])
   assert.deepEqual(errors,[])
   console.log(width,'six group counts, three center moves, radius changes and 165 point roles passed')
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
