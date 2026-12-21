const assert=require('node:assert/strict')
const launch=require('./launch.cjs')
const url=process.env.SITE_URL?process.env.SITE_URL+'isl/tree-based-methods':process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-tree-based-methods.html')).href
const run=require('../src/content/isl/isl-8.cjs').lessons[4].run
const cash=v=>'$'+Math.exp(v).toFixed(1)+'k'
;(async()=>{
 const b=await launch()
 try{
  for(const width of [1366,390,320]){
   const p=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   p.setDefaultTimeout(8000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#boosting')
   const r=p.locator('#boosting')
   const rounds=r.getByRole('slider',{name:'Rounds to train'})
   const review=r.getByRole('slider',{name:'Review a boosting round'})
   await rounds.press('End')
   await r.locator('.chartMath summary').first().click()
   for(let k=0;k<4;k++){
    await r.locator('.knob button').nth(k).click()
    const rows=await r.evaluate(root=>{
     const q=s=>root.querySelector(s)
     const slider=q('.chartProbe')
     return Array.from({length:30},(_,i)=>{
      slider.value=i+1
      slider.dispatchEvent(new Event('input'))
      const ring=q('.picture circle[fill=none]')
      return [q('.readout span').textContent,q('.boostGuess b').textContent,q('.boostGuess + .chartNote').textContent,
       Array.from(root.querySelectorAll('.picture .classPair b'),e=>e.textContent),
       ring.cx.baseVal.value,ring.cy.baseVal.value,root.ownerDocument.documentElement.scrollWidth,
       Array.from(q('.chartMath table').tBodies[0].rows,tr=>Array.from(tr.cells,c=>Number(c.textContent)))]
     })
    })
    const o=run(30,k)
    rows.forEach(([round,dollars,note,values,x,y,w,misses],i)=>{
     const h=o.history[i],best=run(i+1,k).lowest
     assert.equal(round,'Round '+(i+1)+' of 30')
     assert.equal(dollars,cash(h.before)+' → '+cash(h.after))
     assert(note.includes(' '+h.groupSize+'-player group'))
     assert(note.includes(h.correction<0?'move down':'move up'))
     assert.deepEqual(values,[String(+h.train.toFixed(3)),String(+h.validation.toFixed(3)),'Round '+best.round+' · '+best.value.toFixed(4)])
     assert(Math.abs(x-(36+304*best.round/30))<.001)
     assert(Math.abs(y-(173-123*best.value))<.001)
     assert.equal(w,width)
     assert.deepEqual(misses,h.members.map(r=>[r.id,r.feature,...[r.actual,r.old,r.miss].map(v=>+v.toFixed(3)||0)]))
    })
    assert.equal(o.lowest.round,[22,15,29,9][k])
    const best=r.locator('[data-probe="'+o.lowest.round+'"]')
    if(width<500)await best.tap()
    else await best.click()
    assert.equal(await review.inputValue(),String(o.lowest.round))
    assert.equal(await rounds.inputValue(),'30')
    await review.press('ArrowRight')
    assert.equal(await review.inputValue(),String(o.lowest.round+1))
    assert(await review.evaluate(e=>document.activeElement===e))
   }
   await rounds.press('Home')
   assert(await review.isHidden())
   assert.match(await r.locator('.readout').textContent(),/Round 1 of 1/)
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await review.inputValue(),'5')
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 120 boosting updates, prefix minima, review by graph and keyboard and reset at',width)
  }
 }finally{await b.close()}
})()
