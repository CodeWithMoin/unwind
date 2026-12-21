// Let the actual clocks run. Each chapter gets its own viewport so scrolling
// through one lesson cannot accidentally start a distant figure in another.
const path=require('node:path'),assert=require('node:assert/strict'),launch=require('./launch.cjs')
const chapters=require('../src/content/course/curriculum.cjs').modules
const url=c=>process.env.SITE_URL?new URL('course/'+c,process.env.SITE_URL).href:
 require('node:url').pathToFileURL(path.resolve('dist/course-'+c+'.html')).href
async function chapter(browser,slug){
 const width=Number(process.env.WIDTH||390)
 const page=await browser.newPage({viewport:{width,height:width===320?568:768},reducedMotion:'no-preference'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(url(slug))
 await page.evaluate(()=>document.fonts.ready)
 const groups=await page.locator('.paper').evaluateAll(papers=>papers.map(p=>p.id))
 let n=0
 for(const id of groups){
  const root=page.locator('#'+id)
  for(const i of [0,1,2]){
   const nav=root.locator('.proofSteps a').nth(i)
   await nav.evaluate(a=>a.click())
   const box=root.locator('.proofFigure:visible')
   await box.waitFor({timeout:4000})
   const f=box.locator('input')
   const [,,,,start,end]=JSON.parse(await box.getAttribute('data-config'))
   const plot=box.locator(':scope > :first-child')
   await plot.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
   const before=await f.inputValue()
   const where=slug+' '+id+' '+i
   assert.equal(+before,start,where+' missed start')
   if(start===end)throw Error(where+' no movement expected')
   try{
    await page.waitForFunction(el=>el.valueAsNumber===JSON.parse(el.parentNode.dataset.config)[5],await f.elementHandle(),{timeout:11500})
   }catch(e){
    throw Error(where+' stuck at '+await f.inputValue()+' of '+end+' '+e.message)
   }
   assert(!/NaN|undefined|Infinity/.test(await box.innerText()),where)
   n++
  }
 }
 assert.deepEqual(errors,[])
 await page.close()
 console.log('PASS',slug,n,'automatic scenes at',width)
 return n
}
;(async()=>{
 const b=await launch()
 try{
  const jobs=process.argv.length>2?process.argv.slice(2):chapters
  const counts=await Promise.all(jobs.map(c=>chapter(b,c)))
  if(jobs===chapters)assert.equal(counts.reduce((a,v)=>a+v,0),141)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
