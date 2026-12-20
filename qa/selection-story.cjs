// Sweep every interactive setting in the built lesson, including diagram labels.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const path=require('node:path')
const {lessons}=require('../isl-6.cjs')
const url=process.env.CHAPTER_URL||pathToFileURL(path.resolve('dist/isl-model-selection.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390]){
   const page=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce'})
   const issues=[]
   page.on('pageerror',e=>issues.push(e.message))
   page.setDefaultTimeout(6000)
   page.setDefaultNavigationTimeout(30000)
   await page.goto(url+'#subset-selection')
   await page.evaluate(()=>document.fonts.ready)
   let cases=0
   for(const [i,lesson] of lessons.entries()){
    const root=page.locator('.paper').nth(i)
    const samples=await root.evaluate((el,controls)=>{
     const q=s=>el.querySelector(s)
     const knobs=Array.from(el.querySelectorAll('.knob'))
     const values=controls.map(([label,min,max,step])=>Array.from({length:1+Math.round((max-min)/step)},(_,j)=>+(min+j*step).toPrecision(9)))
     function set(k,v){
      const slider=knobs[k].querySelector('input')
      if(slider){
       slider.value=v
       slider.dispatchEvent(new Event('input'))
      }else knobs[k].querySelectorAll('button')[values[k].indexOf(v)].click()
     }
     const results=[]
     for(const second of values[1]){
      set(1,second)
      for(const first of values[0]){
       set(0,first)
       const svg=q('.picture svg')
       const labels=Array.from(svg.querySelectorAll('text'))
       for(const label of labels){
        const rect=label.getBBox()
        if(rect.x<-.5||rect.x+rect.width>360.5)throw Error(el.id+' clipped '+label.textContent+' at '+rect.x)
       }
       if(!svg.getAttribute('aria-label')||/NaN|undefined|Infinity/.test(svg.outerHTML))throw Error(el.id+' invalid chart')
       results.push([first,second,q('[data-local=readingResult]').textContent])
      }
     }
     return results
    },lesson.controls)
    for(const [a,d,text] of samples)assert.equal(text,lesson.run(a,d).result,lesson.title+' '+a+' '+d)
    cases+=samples.length
    await root.locator('[data-local=roomReset]').click()
   }
   const chance=page.locator('#high-dimensional-data')
   await chance.locator('.prediction button').first().click()
   assert.match(await chance.locator('.prediction p').textContent(),/^Right.*0\.65%/)
   await chance.locator('[data-range="10"]').click()
   assert.match(await chance.locator('.readout').innerText(),/99\.87%/)
   await page.goto(url+'#subset-selection--explain')
   await page.getByRole('link',{name:/Test on the other 66/}).click()
   await page.waitForURL(/#choosing-model-size$/)
   assert.deepEqual(issues,[])
   console.log('PASS',cases,'settings, chart bounds, chance prediction and chapter link at',width)
   await page.close()
  }
 }finally{await b.close()}
})()
