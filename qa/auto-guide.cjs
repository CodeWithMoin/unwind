// Chrome on the offline build, or SITE_URL=https://unwind.moinuddin.app/.
// Reference values from numpy.polyfit on the Auto sample shown in ISL 5,
// split C, first ten cars in each part. See qa/resampling-data.py.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const local=require('node:path').resolve(process.argv[2]||'dist','regression.html')
const url=process.env.SITE_URL?new URL('regression',process.env.SITE_URL).href:require('node:url').pathToFileURL(local).href
const train=[[68,31.5],[170,16],[145,13],[85,19.8],[71,31.9],[145,13],[65,31],[150,13],[140,16],[98,18.5]]
function predict(rows,power){
 const sum=fn=>rows.reduce((total,[x,y])=>total+fn(x,y),0)
 const mx=sum(x=>x)/rows.length,my=sum((x,y)=>y)/rows.length
 return my+(power-mx)*sum((x,y)=>(x-mx)*(y-my))/sum(x=>(x-mx)**2)
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const [width,height] of [[1366,768],[390,844],[320,640]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,reducedMotion:'reduce'})
   page.setDefaultTimeout(10000)
   page.setDefaultNavigationTimeout(40000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   const result=()=>page.textContent('#walkResult')
   const choose=i=>page.locator('#walkTools button').nth(i).click()
   const open=async step=>{
    await page.goto(url+'#guide-'+step)
    await page.reload()
    await page.waitForSelector('#walkPanel')
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
    assert.equal(await page.getAttribute('#walkSteps button:nth-child('+step+')','aria-current'),'step')
   }
   await open(1)
   const coordinates=await page.evaluate(()=>[...points.train,...points.test].map(p=>[Plots.cars.hp(p.x),+Plots.cars.mpg(p.y).toFixed(4)]))
   assert.deepEqual(coordinates,require('../auto-guide.json'))
   assert.match(await result(),/98 hp.*18\.5 mpg/)
   await choose(1)
   assert.match(await result(),/Prediction 23.15 mpg. Miss 4.65 mpg/)
   for(const [hp,mpg] of train){
    await page.press('#chart','ArrowRight')
    assert((await result()).includes(hp+' hp. Actual '+mpg.toFixed(1)+' mpg.'),await result())
   }
   await open(2)
   const powerButton=n=>page.locator('[data-power="'+n+'"]')
   const inspect=page.locator('.gradientWork')
   for(const power of [173,114]){
    await powerButton(power).press('Enter')
    assert.equal(await powerButton(power).getAttribute('aria-pressed'),'true')
    const results=await page.evaluate(()=>Array.from({length:61},(_,i)=>{
     const slider=document.querySelector('#walkSlider')
     slider.value=(i-30)/40
     slider.dispatchEvent(new Event('input'))
     return [slider.getAttribute('aria-valuetext'),...Array.from(document.querySelectorAll('.walkStats strong'),x=>x.textContent)]
    }))
    results.forEach((row,i)=>{
     const mpg=10+i/2
     assert.deepEqual(row,[mpg.toFixed(1)+' mpg',predict(train,power).toFixed(2)+' mpg',predict([...train,[power,mpg]],power).toFixed(2)+' mpg'])
    })
    const leverage=predict([...train,[power,36]],power)-predict([...train,[power,35]],power)
    assert((await result()).includes(leverage.toFixed(2)+' mpg'))
    await inspect.locator('summary').press('Enter')
    assert((await inspect.innerText()).includes('h = '+leverage.toFixed(3)))
    await inspect.locator('summary').press('Enter')
   }
   await page.click('#walkNext')
   await page.click('#walkPrev')
   assert.equal(await powerButton(114).getAttribute('aria-pressed'),'true')
   assert.equal(await page.innerText('#walkAmount'),'40.0 mpg')
   await open(3)
   assert.match(await result(),/3.49 mpg.*4.65 mpg/)
   await choose(1)
   assert.match(await result(),/1.74 mpg.*0.33 mpg/)
   assert(await page.evaluate(()=>!!window.walkPaint.reference))
   await open(4)
   assert.match(await result(),/49 hp. Actual 29.0 mpg. Prediction 41.37 mpg. Miss 12.37 mpg/)
   const scores=()=>page.locator('.walkScores td').allTextContents()
   const active=()=>page.textContent('.walkScores tr[aria-current=true] th')
   assert.equal(await active(),'Curve')
   assert.deepEqual(await scores(),['3.49','4.96','1.74','6.95'])
   await choose(0)
   assert.equal(await active(),'Line')
   assert.deepEqual(await scores(),['3.49','4.96','1.74','6.95'])
   assert.match(await result(),/Prediction 31.81 mpg. Miss 2.81 mpg/)
   assert.match(await result(),/49 hp is outside.*2\.81 mpg.*12\.37 mpg/)
   await powerButton(100).click()
   assert.match(await result(),/100 hp is inside.*10\.11 mpg.*14\.63 mpg/)
   await inspect.locator('summary').press('Enter')
   assert.match(await inspect.innerText(),/9 test cars inside.*5\.15 mpg.*6\.05 mpg/)
   await inspect.locator('summary').press('Enter')
   await choose(1)
   assert.equal(await powerButton(100).getAttribute('aria-pressed'),'true')
   assert.match(await result(),/Prediction 18\.27 mpg. Miss 14\.63 mpg/)
   await powerButton(49).press('Enter')
   assert.match(await result(),/49 hp is outside/)
   const position=await page.evaluate(()=>Plots.pixel(plots,0,(18.5-25)/20))
   if(width<500)await page.tap('#chart',{position})
   else await page.click('#chart',{position})
   assert.match(await result(),/110 hp. Actual 18.5 mpg/)
   await page.click('#walkAgain')
   assert.match(await result(),/98 hp.*18\.5 mpg/)
   await page.click('#walkSteps button:last-child')
   await page.click('#walkNext')
   assert.match(await page.textContent('#message'),/synthetic/)
   assert.deepEqual(errors,[])
   console.log(width,'Auto keyboard, 122 refits, both leverages, in-range and overall RMSE, direct links, restart and free practice passed')
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
