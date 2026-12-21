const launch=require('./launch.cjs')
const assert=require('node:assert/strict')
const url=process.env.SITE_URL?process.env.SITE_URL+'isl/resampling':process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-resampling.html')).href
const {cars}=require('../src/content/isl/isl-5.cjs').lessons[2].run(1,1)
const yes=v=>v?'Yes':'No'
;(async()=>{
 const browser=await launch()
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'no-preference',hasTouch:width<500})
   p.setDefaultTimeout(12000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#cross-validation')
   const r=p.locator('#cross-validation')
   const probe=r.locator('.chartProbe')
   const car=i=>r.locator('.foldCar').nth(i-1)
   const hit=async i=>{
    if(width<500)await car(i).tap()
    else await car(i).click()
    assert.equal(await probe.inputValue(),String(i))
   }
   await r.locator('.picture').evaluate(e=>e.scrollIntoView({block:'center'}))
   await r.getByRole('button',{name:'Pause',exact:true}).waitFor()
   await hit(8)
   assert.equal(await r.locator('.playMap').textContent(),'Play')
   await r.locator('.knob input').press('ArrowRight')
   assert.equal(await probe.inputValue(),'8')
   await r.locator('.modeChoices button').first().click()
   assert.equal(await probe.inputValue(),'8')
   assert.equal(await r.locator('.playMap').textContent(),'Replay')
   await p.waitForTimeout(1750)
   assert.equal(await probe.inputValue(),'8')
   await p.emulateMedia({reducedMotion:'reduce'})
   await r.locator('.chartMath summary').click()
   const records=await r.evaluate(el=>{
    const get=s=>el.querySelector(s),rows=[]
    for(const button of el.querySelectorAll('.modeChoices button')){
     button.click()
     const folds=+button.textContent
     const k=get('.knob input'),inspect=get('.chartProbe')
     for(const voters of [1,3,5]){
      k.value=voters
      k.dispatchEvent(new Event('input'))
      for(let n=1;n<=12;n++){
       inspect.value=n
       inspect.dispatchEvent(new Event('input'))
       const before=get('.voterTrace b').textContent
       get('.prediction button').click()
       if(inspect.valueAsNumber!==n||k.valueAsNumber!==(voters===3?1:3))throw Error('Prediction moved to a different car or K')
       get('.compareKeys button').click()
       if(inspect.valueAsNumber!==n||k.valueAsNumber!==voters||get('.voterTrace b').textContent!==before)throw Error('Lost car on return '+[folds,voters,n,before,inspect.value,k.value,get('.voterTrace b').textContent])
       const rings=Array.from(el.querySelectorAll('.foldCar:has(circle[stroke="#126857"])'),c=>+c.dataset.probe)
       rows.push({folds,voters,n,rings,guide:get('.roundGuide').textContent,shown:Array.from(el.querySelectorAll('.nearVotes span'),e=>e.textContent),round:get('.round b').textContent,answer:get('.voterTrace b').textContent,
        table:Array.from(get('.chartMath table').querySelectorAll('tbody tr'),tr=>Array.from(tr.cells,x=>x.textContent))})
      }
     }
    }
    return rows
   })
   assert.equal(records.length,180)
   for(const {folds,voters,n,rings,guide,shown,round,answer,table} of records){
    const t=(n-1)%folds
    assert.equal(round,'Round '+(t+1)+' of '+folds)
    const [weight,label]=cars[n-1]
    const order=cars.flatMap(([w,v],i)=>i%folds===t?[]:[[i+1,w,Math.abs(weight-w),yes(v)]])
    order.sort((a,b)=>a[2]-b[2]||a[0]-b[0])
    const votes=order.slice(0,voters)
    const hidden=cars.flatMap((_,j)=>j%folds===(n-1)%folds?[j+1]:[])
    assert(guide.includes(hidden.join(', ')+'. Only the '+(12-hidden.length)+' blue cars can vote.'))
    assert.deepEqual(shown,votes.map(([id,,distance,vote])=>'Car '+id+' · '+distance+' lb away · '+vote))
    assert.deepEqual(table,votes.map(a=>a.map(String)))
    assert.deepEqual(rings,votes.map(a=>a[0]).sort((a,b)=>a-b))
    const expected=votes.filter(a=>a[3]==='Yes').length>voters/2
    assert.equal(answer,'Car '+n+' · '+weight+' lb · Guess '+yes(expected)+', actual '+yes(label))
   }
   await hit(1)
   await probe.press('End')
   assert.equal(await probe.inputValue(),'12')
   await r.locator('[data-move="-1"]').click()
   assert.equal(await probe.inputValue(),'11')
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await probe.inputValue(),'3')
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 180 voter sets, answer restores and weight gaps, pointer seek, playback interruption, keyboard and reset at',width)
  }
 }finally{await browser.close()}
})()
