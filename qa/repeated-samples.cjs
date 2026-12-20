const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-statistical-learning.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:768},reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(12000)
   p.setDefaultNavigationTimeout(40000)
   await p.goto(url+'#bias-variance-and-noise')
   const r=p.locator('#bias-variance-and-noise')
   const el=s=>r.locator(s)
   await el('.chartMath summary').press('Enter')
   const table=el('.chartMath tr.selected td')
   assert.deepEqual(await table.allTextContents(),['48','4','24'])
   const samples=await r.evaluate(root=>{
    const q=s=>root.querySelector(s),read=s=>q(s).textContent
    const controls=root.querySelectorAll('.knob input')
    const change=(s,v)=>{s.value=v;s.dispatchEvent(new Event('input'))}
    const output=[]
    for(let n=1;n<=25;n++){
     change(controls[0],n)
     for(let percent=0;percent<=100;percent+=5){
      change(controls[1],percent)
      const bars=Array.from(root.querySelectorAll('svg .unfold line'),e=>[
       (e.x1.baseVal.value-49)/36+46,(144-e.y2.baseVal.value)/110
      ])
      const parts=Array.from(root.querySelectorAll('.dotProduct b'),x=>Number(x.textContent))
      output.push({n,w:percent/100,bars,parts,center:Number(read('.readout strong'))})
     }
    }
    return output
   })
   // Binomial probabilities from Pascal's triangle, independent of the
   // lesson's multiplicative formula. Integrate the two test outcomes.
   let coeffs=[1]
   for(const {n,w,bars,parts,center} of samples){
    if(coeffs.length===n)coeffs=Array.from({length:n+1},(_,i)=>(coeffs[i]||0)+(coeffs[i-1]||0))
    assert.equal(bars.length,w?n+1:1)
    let total=0,v=0,mean=0
    for(const [i,[a,b]] of bars.entries()){
     const prob=w?coeffs[i]/2**n:1
     const x=46+8*i*w/n
     assert(Math.abs(a-x)<.00001&&Math.abs(b-prob)<.00001)
     mean+=x*prob
     v+=prob*(x-center)**2
     total+=prob*((x-46)**2+(x-54)**2)/2
    }
    assert(Math.abs(mean-center)<1e-8)
    ;[(center-50)**2,v,16,total].forEach((e,i)=>assert(Math.abs(parts[i]-e)<.00051))
   }
   const probe=el('.chartProbe')
   await probe.press('Home')
   assert.match(await el('.probeText').innerText(),/0 of 25.*\n.*predict 46.*less than 0.01%/)
   await probe.press('End')
   assert.match(await el('.probeText').innerText(),/25 of 25.*\n.*predict 54/)
   await el('.knob input').last().press('Home')
   assert.match(await el('.chartMath').innerText(),/All mixes predict 46/)
   await el('[data-local=roomReset]').click()
   assert.equal(await probe.inputValue(),'1')
   await el('[data-view=derive]').click()
   for(const part of ['Noise','Bias²','Variance']){
    if(part!=='Noise')await el('[data-local=stepNext]').click()
    assert((await el('.activePart').textContent()).startsWith(part))
    assert.equal(await probe.isVisible(),part==='Variance')
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS',samples.length,'probability charts and integrated losses, extreme samples, reset and math at',width)
  }
 }finally{await browser.close()}
})()
