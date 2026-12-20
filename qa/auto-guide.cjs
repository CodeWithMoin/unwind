// Chrome on the offline build, or SITE_URL=https://unwind.moinuddin.app/.
// Reference values from numpy.polyfit on the Auto sample shown in ISL 5,
// split C, first ten cars in each part. See qa/resampling-data.py.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const local=require('node:path').resolve(process.argv[2]||'dist','regression.html')
const url=process.env.SITE_URL?new URL('regression',process.env.SITE_URL).href:require('node:url').pathToFileURL(local).href
const train=[[68,31.5],[170,16],[145,13],[85,19.8],[71,31.9],[145,13],[65,31],[150,13],[140,16],[98,18.5]]
function predict173(rows){
 const sum=fn=>rows.reduce((total,[x,y])=>total+fn(x,y),0)
 const mx=sum(x=>x)/rows.length,my=sum((x,y)=>y)/rows.length
 return my+(173-mx)*sum((x,y)=>(x-mx)*(y-my))/sum(x=>(x-mx)**2)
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
   assert.match(await result(),/98 hp.*18\.5 mpg/)
   await choose(1)
   assert.match(await result(),/Prediction 23.15 mpg. Miss 4.65 mpg/)
   for(const [hp,mpg] of train){
    await page.press('#chart','ArrowRight')
    assert((await result()).includes(hp+' hp. Actual '+mpg.toFixed(1)+' mpg.'),await result())
   }
   await open(2)
   const results=await page.evaluate(()=>Array.from({length:61},(_,i)=>{
    const slider=document.querySelector('#walkSlider')
    slider.value=(i-30)/40
    slider.dispatchEvent(new Event('input'))
    return [slider.getAttribute('aria-valuetext'),...Array.from(document.querySelectorAll('.walkStats strong'),x=>x.textContent)]
   }))
   results.forEach((row,i)=>{
    const mpg=10+i/2
    assert.deepEqual(row,[mpg.toFixed(1)+' mpg','9.88 mpg',predict173([...train,[173,mpg]]).toFixed(2)+' mpg'])
   })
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
   console.log(width,'Auto keyboard, 61 refits, both RMSE pairs, direct links, restart and free practice passed')
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
