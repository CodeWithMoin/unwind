// Exercise the course plan and the homepage in a disposable Chrome context.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const home=process.env.SITE_URL||require('node:url').pathToFileURL(path.resolve('dist/index.html')).href
const course=new URL(process.env.SITE_URL?'course':'course.html',home).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320,812]){
   const p=await b.newPage({viewport:{width,height:width<500?820:768},reducedMotion:'reduce'})
   const issues=[]
   p.on('pageerror',e=>issues.push(e.message))
   p.setDefaultTimeout(7000)
   p.setDefaultNavigationTimeout(40000)
   await p.goto(course)
   const order=await p.evaluate(()=>Array.from(document.querySelectorAll('.unitLink,.milestone'),el=>el.matches('.unitLink')?
    {key:'done',id:el.dataset.lesson,url:el.href}:
    {key:'applied',id:el.querySelector('input').dataset.pass,url:location.href+'#'+el.id}))
   assert.equal(order.length,56)
   await p.goto(home)
   const call=p.locator('.copy .primary')
   const url=()=>call.evaluate(a=>a.href)
   assert.match(await call.innerText(),/Start lesson 1/i)
   assert.equal(await url(),order[0].url)
   assert.equal(await p.locator('#planLink').evaluate(a=>a.href),course)
   if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'step-start-'+width+'.jpg'),quality:94})
   if(width<500)assert(await p.locator('.practiceJump a').evaluateAll(links=>links.every(a=>a.clientWidth===a.parentElement.clientWidth&&a.clientHeight>=43)))
   await call.press('Enter')
   await p.waitForURL(order[0].url)
   assert.match(await p.locator('.paper').first().innerText(),/What should the model learn/)
   await p.goBack()
   const state={done:[],applied:[],ratings:{},reading:['isl-1']}
   const put=async progress=>p.evaluate(record=>{
    const key='unwind.course.v1'
    localStorage.setItem(key,JSON.stringify(record))
    window.dispatchEvent(new StorageEvent('storage',{key}))
    if(JSON.stringify(record)!==localStorage.getItem(key))throw Error('Progress overwritten')
   },progress)
   for(const [j,task] of order.entries()){
    await put(state)
    assert.equal(await url(),task.url)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
    if(j===6){
     if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'step-return-'+width+'.jpg'),quality:94})
     await call.click()
     await p.waitForURL(task.url)
     assert(await p.locator('.unit[open] [data-pass="1"]').isVisible())
     await p.goBack()
    }
    state[task.key].push(task.id)
   }
   await put(state)
   assert.match(await url(),/\/design(?:\.html)?$/)
   await put({done:[order[2].id],applied:['1']})
   assert.equal(await url(),order[0].url)
   await put({done:'unknown',applied:null})
   assert.equal(await url(),order[0].url)
   await p.evaluate(()=>{
    localStorage.setItem('unwind.course.v1','{')
    window.dispatchEvent(new StorageEvent('storage',{key:'unwind.course.v1'}))
   })
   assert.equal(await url(),order[0].url)
   await p.locator('.copy a[href="#library"]').click()
   assert(await p.locator('.tile').first().isVisible())
   assert.deepEqual(issues,[])
   console.log('PASS 47 lesson targets, 9 checkpoints, keyboard start, back, completion, invalid progress and lab link at',width)
   await p.close()
  }
 }finally{await b.close()}
})()
