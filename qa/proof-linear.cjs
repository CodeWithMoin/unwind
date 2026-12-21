// With ADVERTISING_CSV, independently recompute loss by scoring 200 raw rows.
const launch=require('./launch.cjs'),assert=require('node:assert/strict'),path=require('node:path')
const base=process.env.SITE_URL?new URL('course/regression',process.env.SITE_URL).href:
 require('node:url').pathToFileURL(path.resolve('dist/course-regression.html')).href
function read(csv){
 const [header,...rows]=require('node:fs').readFileSync(csv,'utf8').replaceAll('"','').trim().split(/\r?\n/)
 const keys=header.split(',')
 const data=rows.map(r=>{const a=r.split(',');return [+a[keys.indexOf('TV')],1000*a[keys.indexOf('sales')]]})
 assert.equal(data.length,200)
 const avg=func=>data.reduce((s,[x,y])=>s+func(x,y),0)/data.length
 const mx=avg(x=>x),my=avg((x,y)=>y)
 const slope=avg((x,y)=>(x-mx)*(y-my))/avg(x=>(x-mx)**2)
 return {mx,my,slope,avg}
}
const raw=process.env.ADVERTISING_CSV&&read(process.env.ADVERTISING_CSV)
async function run(browser,width){
 const page=await browser.newPage({viewport:{width,height:width===320?640:768},reducedMotion:'reduce'})
 page.setDefaultTimeout(6500)
 page.setDefaultNavigationTimeout(40000)
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.goto(base+'#linear-regression--derive')
 const root=page.locator('#linear-regression')
 const next=root.locator('[data-local=proofNext]')
 const selected=root.locator('.proofFigure:visible')
 const slide=selected.locator('input')
 const presets=[[3500,0],[15,47.54],[47.54,80]]
 let checked=0
 for(const [stage,[initial,end]] of presets.entries()){
  await selected.waitFor()
  await selected.evaluate(el=>el.closest('.board').scrollIntoView({block:'center'}))
  if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'step-lineproof-'+width+'-'+stage+'.jpg')})
  assert.equal(await slide.inputValue(),String(end))
  const options=selected.locator('button')
  await options.last().click()
  assert.equal(await slide.inputValue(),String(initial))
  await slide.press('Home')
  assert.equal(await slide.inputValue(),stage?'0':'-5000')
  const values=await selected.evaluate((box,stage)=>{
   const el=box.querySelector('input')
   const list=Array.from({length:stage?191:101},(_,i)=>stage?i/2:i*100-5000)
   if(stage)list.push(47.54)
   return list.map(v=>{
    el.value=v;el.dispatchEvent(new Event('input'))
    const stats=Array.from(box.querySelectorAll('.proofValues b'),t=>Number(t.textContent.replaceAll(',','')))
    const y=Array.from(box.querySelectorAll('.proofChart circle'),c=>Number(c.getAttribute('cy')))
    const line=box.querySelector('.proofData line')
    return {x:v,stats,y,intercept:+line.getAttribute('y1'),far:+line.getAttribute('y2')}
   })
  },stage)
  if(raw)for(const {x,stats,y,intercept:low,far} of values){
   const {mx,my,slope,avg}=raw
   const b=stage&&x!==47.54?x:slope
   const intercept=my-mx*b+(stage?0:x)
   const rmse=Math.sqrt(avg((tv,sales)=>(sales-intercept-b*tv)**2))
   const flat=Math.sqrt(avg((tv,sales)=>(sales-my)**2))
   const close=(a,b,t=.50001)=>assert(Math.abs(a-b)<t,a+' differs from '+b)
   close(stats[0],rmse)
   close(low,91-80*intercept/30000,1e-7)
   close(far,91-80*(intercept+300*b)/30000,1e-7)
   if(stage===1)close(stats[2],avg((tv,y)=>tv*(y-intercept-b*tv))/mx,.00501)
   close(stats[1],[Math.abs(x)?-x:0,intercept,flat][stage])
   close(y[0],91-80*(rmse-3000)/3200,1e-6)
   if(stage===2)close(y[1],91-80*(flat-3000)/3200,1e-6)
   checked++
  }
  const xs=await selected.locator('.proofData g circle').evaluateAll(pts=>new Set(pts.map(c=>c.getAttribute('cx'))).size)
  assert(stage===2?xs===1:xs>10)
  await options.first().click()
  assert.equal(await slide.inputValue(),String(end))
  await root.locator('.proofDeep:visible summary').press('Enter')
  const deep=root.locator('.proofDeep:visible p')
  assert(await deep.isVisible())
  assert(await deep.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&document.documentElement.scrollWidth===innerWidth))
  await next.click()
 }
 assert.equal(await selected.count(),3)
 await next.click()
 assert.equal(await selected.count(),1)
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.reload()
 await selected.waitFor()
 await selected.evaluate(el=>el.scrollIntoView({block:'center'}))
 await page.waitForFunction(()=>document.querySelector('#linear-regression .proofFigure input').value==='0')
 assert.equal(await selected.locator('.proofValues b').last().textContent(),'0')
 await next.click()
 await selected.evaluate(el=>el.scrollIntoView({block:'center'}))
 await page.waitForFunction(()=>document.querySelectorAll('#linear-regression .proofFigure input')[1].valueAsNumber>15)
 await slide.press('End')
 await page.waitForTimeout(2100)
 assert.equal(await slide.inputValue(),'95')
 assert.deepEqual(errors,[])
 await page.close()
 console.log('PASS normal equations, controls, advanced math, full reading and',checked,'raw data fits at',width)
}
;(async()=>{const b=await launch()
 try{for(const w of [1366,390,320])await run(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
