const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-linear-regression.html')).href
// Independent least-squares slope intervals from advertising-fit.py
const expected=[[22.00548522434,87.3807117202],[-12.61595318027,10.54096709532]]
const slopes=[54.69309847227,-1.03749304248]
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await b.newPage({viewport:{width,height:780},reducedMotion:'reduce'})
   p.setDefaultTimeout(10000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#multiple-regression')
   const r=p.locator('#multiple-regression')
   const el=s=>r.locator(s)
   await el('.chartMath summary').press('Enter')
   for(const [i,[a,b]] of expected.entries()){
    await el('.modeChoices button').nth(i).press('Enter')
    const range=el('.chartMath svg')
    const description=await range.getAttribute('aria-label')
    assert(description.includes(+a.toFixed(1)+' to '+ +b.toFixed(1)))
    const xx=await range.locator('line').nth(2).evaluate(l=>[l.x1.baseVal.value,l.x2.baseVal.value])
    const values=xx.map(x=>(x-28)/2.76-20)
    assert(Math.abs(values[0]-a)<.001&&Math.abs(values[1]-b)<.001)
    const entries=await r.evaluate(root=>{
     const slider=root.querySelector('.knob input')
     return Array.from({length:21},(_,j)=>{
      slider.value=j*5
      slider.dispatchEvent(new Event('input'))
      return [root.querySelector('.picture strong').textContent,
        Array.from(root.querySelectorAll('.chartMath tbody th'),c=>c.textContent)]
     })
    })
    for(const [j,[value,amounts]] of entries.entries()){
     const change=(j*5-30)*slopes[i]
     assert.equal(value,(change>0?'+':'')+(Math.round(change)||0).toLocaleString('en-US')+' units')
     assert(amounts.includes('$'+(j*5)+'k')&&amounts.includes('$30k'))
    }
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
   await el('[data-local=roomReset]').click()
   await el('.prediction button').last().click()
   assert.match(await el('.prediction p').innerText(),/^Right.*31 fewer/)
   assert.match(await el('.chartMath').innerText(),/crosses zero/)
   if(process.env.SHOTS)await el('.chartMath').screenshot({path:process.env.SHOTS+'/step-partial'+width+'.jpg'})
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 42 budget changes, both slope intervals, selected table rows and reset at',width)
  }
 }finally{await b.close()}
})()
