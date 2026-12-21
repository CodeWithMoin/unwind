// Playwright uses a temporary profile. Never read or change a learner's actual progress.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const clean=!!process.env.SITE_URL
const root=process.env.SITE_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist')+'/').href
const target=(name,hash='')=>new URL((clean?name:name+'.html')+hash,root).href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce'})
   const issues=[]
   p.on('pageerror',e=>issues.push(e.message))
   const failures=[]
   p.on('response',r=>{if(r.status()>=400)failures.push(r)})
   p.setDefaultTimeout(8000)
   p.setDefaultNavigationTimeout(45000)
   const href=s=>p.locator(s).evaluate(el=>el.href)
   await p.goto(clean?root:target('index'))
   await p.locator('#stars').press('Enter')
   await p.waitForURL(target('embeddings','#words/moon'))
   await p.waitForFunction(()=>document.getElementById('report')?.textContent.toLowerCase().includes('moon'))
   await p.goto(target('regression'))
   await p.locator('#method input[value=ridge]').check()
   assert.equal(await href('#symptomLink'),target('debug','#ridge'))
   await p.locator('#symptomLink').click()
   await p.waitForURL(target('debug','#ridge'))
   await p.locator('#ridge').waitFor()
   const complete=async(s,make)=>{
    const patch=await p.locator(s).evaluateAll(make)
    await p.evaluate(state=>localStorage.setItem('unwind.course.v1',JSON.stringify(state)),patch)
    await p.reload()
   }
   await p.goto(target('course'))
   await complete('.unitLink',links=>({done:links.map(a=>a.dataset.lesson),applied:Array.from(document.querySelectorAll('[data-pass]'),el=>el.dataset.pass),ratings:{'frame-the-problem':'again'}}))
   assert.equal(await href('#reviewLink'),target('interview','#review'))
   assert.equal(await href('#resume'),target('design'))
   await p.goto(target('reading'))
   await complete('[data-read]',items=>({reading:items.map(a=>a.dataset.read)}))
   assert.equal(await href('#readNext'),target('book-lab'))
   await p.goto(target('isl'))
   await complete('[data-unit]',links=>({study:links.map(a=>a.dataset.unit)}))
   assert.equal(await href('.resumePath'),target('interview'))
   for(const r of failures){
    // Speed Brain can decline a prefetch even when the actual document is served.
    const request=r.request()
    if(r.status()===503&&request.resourceType()==='other'&&(await request.allHeaders())['sec-purpose']==='prefetch'){
     console.log('Prefetch declined',r.url())
    }else issues.push(r.status()+' '+r.url())
   }
   assert.deepEqual(issues,[])
   console.log('PASS six dynamic destinations, including the moon map and ridge diagnosis at',width)
   await p.close()
  }
 }finally{await browser.close()}
})()
