// Follow the links a reader can share, on both the local and web editions.
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
const chapters=require('../src/content/course/curriculum.cjs').modules,launch=require('./launch.cjs')
const address=chapter=>process.env.SITE_URL?new URL('course/'+chapter,process.env.SITE_URL).href:
 pathToFileURL(path.resolve('dist/course-'+chapter+'.html')).href
async function visit(browser,width){
 const page=await browser.newPage({viewport:{width,height:width<500?693:768},reducedMotion:'reduce',hasTouch:width<500})
 const errors=[]
 page.setDefaultTimeout(6000);page.setDefaultNavigationTimeout(40000)
 page.on('pageerror',e=>errors.push(e.message))
 const routes=new Set()
 for(const chapter of chapters){
  await page.goto(address(chapter))
  await page.evaluate(()=>document.fonts.ready)
  const results=await page.evaluate(()=>{
   const seen=[],issues=[]
   for(const root of document.querySelectorAll('.paper')){
    const nav=root.querySelector('.proofSteps'),links=[...nav.querySelectorAll('a')]
    if(links.length!==3)issues.push([root.id,'missing steps'])
    for(const a of links){
     a.click()
     const id=a.hash.slice(1),target=document.getElementById(id)
     const y=Math.max(...['#mast','.railToggle'].map(s=>document.querySelector(s).getBoundingClientRect().bottom))
     const top=nav.getBoundingClientRect().top
     const visible=[...root.querySelectorAll('.proofPart:not([hidden])')]
     if(!target||target!==visible[0]||visible.length!==1||document.activeElement!==target||
      location.hash!==a.hash||a.getAttribute('aria-current')!=='step'||!target.querySelector('.proofFigure:not([hidden])')||
      a.scrollWidth>a.clientWidth+1||nav.scrollWidth>nav.clientWidth+1||top<y-1||top>y+100)
       issues.push([id,location.hash,a.scrollWidth,a.clientWidth,top,y])
     seen.push(id)
    }
   }
   return {seen,issues}
  })
  assert.deepEqual(results.issues,[],chapter+' '+width+' '+JSON.stringify(results.issues))
  results.seen.forEach(id=>routes.add(id))
 }
 assert.equal(routes.size,141)
 const base=address('regression')+'#linear-regression--derive'
 await page.goto(base)
 const root=page.locator('#linear-regression'),links=root.locator('.proofSteps a')
 async function current(name,n){
  await page.waitForURL(base+'-'+name)
  await root.locator('[data-local=derive-'+name+']:visible').waitFor()
  assert.equal(await links.nth(n).getAttribute('aria-current'),'step')
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const gap=await root.evaluate(r=>r.querySelector('.proofSteps').getBoundingClientRect().top-
   Math.max(...['#mast','.railToggle'].map(s=>document.querySelector(s).getBoundingClientRect().bottom)))
  assert(gap>=-1&&gap<100,'Occluded step '+name+' '+gap)
 }
 await links.nth(0).press('Enter');await current('shift',0)
 const slider=root.locator('.proofFigure:visible input')
 await slider.press('Home')
 const value=await slider.inputValue()
 if(width<500)await links.nth(1).tap()
 else await links.nth(1).press('Enter')
 await current('tilt',1)
 await page.goBack();await current('shift',0)
 assert.equal(await slider.inputValue(),value)
 await page.goForward();await current('tilt',1)
 await page.reload();await current('tilt',1)
 await root.locator('[data-local=proofNext]').click()
 await current('unique-fit',2)
 await root.locator('[data-local=proofNext]').click()
 await page.waitForURL(base+'-all')
 await page.reload()
 assert.equal(await root.locator('.proofPart:visible').count(),3)
 await page.goto(base)
 await root.locator('[data-local=derive-shift]:visible').waitFor()
 assert.equal(await root.locator('.proofPart:visible').count(),1)
 assert.deepEqual(errors,[])
 await page.close()
 console.log('PASS 141 step anchors, direct links, keyboard, focus, history, preserved slider, reload, read-all and original link at',width)
}
;(async()=>{const b=await launch()
 try{for(const width of [1366,390,320,920])await visit(b,width)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
