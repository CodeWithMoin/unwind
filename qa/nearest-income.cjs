const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-statistical-learning.html')).href
const run=require('../src/content/isl/isl-2.cjs').lessons[1].run
const fmt=v=>String(+v.toFixed(2))
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await b.newPage({viewport:{width,height:768},reducedMotion:'reduce',hasTouch:width<500})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(10000)
   p.setDefaultNavigationTimeout(40000)
   await p.goto(url+'#overfitting')
   const r=p.locator('#overfitting')
   const el=s=>r.locator(s)
   const probe=el('.chartProbe')
   const entry=el('[data-probe="8"]')
   if(width<500)await entry.tap()
   else await entry.click()
   assert.equal(await probe.inputValue(),'8')
   await probe.press('ArrowRight')
   assert.equal(await probe.inputValue(),'9')
   await el('.chartMath summary').press('Enter')
   for(const offset of [0,1,2]){
    await el('.modeChoices button').nth(offset).press('Enter')
    const samples=await r.evaluate(root=>{
     const q=s=>root.querySelector(s)
     function change(s,v){
      const slider=q(s)
      slider.value=v
      slider.dispatchEvent(new Event('input'))
     }
     const results=[]
     for(let k=1;k<=19;k+=2){
      change('.knob input',k)
      const d=q('path.sweep').getAttribute('d')
      if(d.split(' V').length!==21-k)throw Error('step count')
      for(let j=1;j<=10;j++){
       change('.chartProbe',j)
       results.push([k,j,q('.probeText span').textContent,q('.chartMath b').textContent,
        q('.chartMath .selected td').textContent,q('.chartProbe').getAttribute('aria-valuetext')])
      }
     }
     return results
    })
    for(const [k,j,text,score,fold,name] of samples){
     const fit=run(k,offset)
     const i=fit.validation[j-1]
     const pred=fit.fitted[i]
     assert.equal(text,'Person '+(i+1)+' · guess '+fmt(pred)+' · actual '+fit.income[i]+' · miss² '+fmt((fit.income[i]-pred)**2))
     assert.equal(text,name)
     assert.equal(score,fmt(fit.folds.reduce((a,b)=>a+b,0)/3))
     assert.equal(fold,fmt(fit.bars[1][1]))
    }
   }
   await el('[data-local=roomReset]').click()
   assert.equal(await probe.inputValue(),'5')
   await el('[data-view=derive]').click()
   await probe.press('Home')
   assert.match(await el('.mathPart:visible output').innerText(),/person 2/)
   const diagrams=new Set()
   for(let i=0;i<3;i++){
    if(i)await el('[data-local=stepNext]').click()
    diagrams.add(await el('svg.introPlot').innerHTML())
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
   assert.equal(diagrams.size,3)
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 300 hidden predictions, KNN steps, three folds, keyboard, pointer, math and reset at',width)
  }
 }finally{await b.close()}
})()
