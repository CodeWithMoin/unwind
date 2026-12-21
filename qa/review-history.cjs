// Start a secondary tab with its navigation at the viewport edge. Back must
// show the review even if restoring scroll takes us past the previous lesson.
const path=require('node:path'),assert=require('node:assert/strict'),launch=require('./launch.cjs')
const base=process.env.SITE_URL?new URL('isl/classification',process.env.SITE_URL).href:
 require('node:url').pathToFileURL(path.resolve('dist/isl-classification.html')).href
async function run(b,width){
 const page=await b.newPage({viewport:{width,height:width===320?640:768},reducedMotion:'reduce'})
 page.setDefaultTimeout(4500)
 page.setDefaultNavigationTimeout(30000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const fragment='#quadratic-discriminant-analysis'
 const url=base+fragment+'--review'
 await page.goto(url)
 const root=page.locator(fragment)
 const card=root.locator('.reviewCard')
 await card.waitFor()
 for(let i=0;i<16;i++){
  const view=['explain','derive','check','code'][i%4]
  await root.locator('.stepTabs').evaluate((el,n)=>{
   const b=el.getBoundingClientRect()
   scrollBy({top:b.bottom-innerHeight+n*10,behavior:'instant'})
  },i%5)
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  await root.locator('[data-view='+view+']').click()
  assert.equal(new URL(page.url()).hash,fragment+'--'+view)
  await page.goBack()
  await card.waitFor().catch(e=>{throw Error([width,i,page.url(),e.message].join(' '))})
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  assert.equal(page.url(),url)
  assert.equal(await root.locator('.classroom').getAttribute('data-stage'),'explore')
  assert.equal(await root.locator('[data-local=fnCall]').textContent(),'run(2, -2)')
  assert(await card.evaluate(el=>el.getBoundingClientRect().bottom>0&&el.getBoundingClientRect().top<innerHeight))
 }
 assert.deepEqual(errors,[])
 console.log('PASS',width,'16 review history traversals across four lesson tabs')
 await page.close()
}
;(async()=>{const b=await launch()
 try{await Promise.all([1366,390,320].map(w=>run(b,w)))}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
