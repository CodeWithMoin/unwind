// Moving immediately after an instant jump should update the lesson, even before scrolling stops.
const launch=require('./launch.cjs'),assert=require('node:assert/strict')
const url=process.env.SITE_URL?new URL('course/data-foundations',process.env.SITE_URL).href:
 require('node:url').pathToFileURL(require('node:path').resolve('dist/course-data-foundations.html')).href
async function run(browser,width){
 const page=await browser.newPage({viewport:{width,height:768},reducedMotion:'reduce'})
 // A sticky menu must not scroll the page out from under the current lesson.
 async function openMenu(){
  const top=await page.evaluate(()=>scrollY),before=page.url()
  await page.locator('.railToggle').click()
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  assert.equal(await page.evaluate(()=>scrollY),top)
  assert.equal(page.url(),before)
 }
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(6000)
 page.setDefaultNavigationTimeout(40000)
 for(const motion of ['no-preference','reduce']){
  await page.emulateMedia({reducedMotion:motion})
  await page.goto(url+'#frame-the-problem--derive')
  const hits=await page.evaluate(async()=>{
   const tick=()=>new Promise(requestAnimationFrame)
   const read=()=>[location.hash,document.querySelector('.railToggle span').textContent,
    document.querySelector('[data-row][aria-current]').dataset.row]
   await tick();await tick()
   const initial=read()
   const reports=[]
   for(const id of ['center-and-spread','conditional-probability','frame-the-problem']){
    document.getElementById(id+'--derive').scrollIntoView({block:'center',behavior:'instant'})
    for(let k=0;k<5;k++){window.scrollBy(0,1);await tick()}
    reports.push(read())
   }
   return {initial,reports}
  })
  assert.equal(hits.initial[0],'#frame-the-problem--derive')
  assert.deepEqual(hits.reports,[
   ['#center-and-spread','What counts as typical?','learn-center-and-spread'],
   ['#conditional-probability','Which probability do you need?','learn-conditional-probability'],
   ['#frame-the-problem','What should the model learn?','learn-frame-the-problem']
  ])
  const toggle=page.locator('.railToggle')
  if(await toggle.isVisible())await openMenu()
  await page.locator('[data-row=learn-prepare-features]').click()
  await page.waitForFunction(()=>{
   const t=document.getElementById('prepare-features').getBoundingClientRect().top
   return t>=0&&t<160
  })
  await page.waitForTimeout(220)
  assert.equal(page.url(),url+'#prepare-features')
  assert.equal(await page.locator('[data-row][aria-current]').getAttribute('data-row'),'learn-prepare-features')
  await page.goto('about:blank')
 }
 if(width===1366){
  const book=process.env.SITE_URL?new URL('isl/introduction',process.env.SITE_URL).href:
   require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-introduction.html')).href
  await page.goto(book+'#rows-and-features--code')
  const editor=page.locator('#rows-and-features textarea')
  await editor.fill('function run(){return {result:"Draft"}}')
  await page.setViewportSize({width:375,height:750})
  await page.waitForTimeout(280)
  assert.equal(page.url(),book+'#rows-and-features--code')
  await openMenu()
  const field=page.locator('#bookMenu input')
  await field.fill('classification')
  await field.press('Enter')
  await page.waitForURL(book+'#market-classification')
  await page.goBack()
  await page.waitForURL(book+'#rows-and-features--code')
  assert.equal(await editor.inputValue(),'function run(){return {result:"Draft"}}')
  await page.goForward()
  await page.waitForURL(book+'#market-classification')
 }
 assert.deepEqual(errors,[])
 await page.close()
 console.log('PASS rapid scroll, direct link and sidebar jumps with motion enabled and reduced at',width)
}
;(async()=>{const b=await launch()
 try{for(const w of [1366,390,320])await run(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
