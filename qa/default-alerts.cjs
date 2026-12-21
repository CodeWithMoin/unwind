const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-classification.html')).href
// Unrounded held-out scores counted from the ISLR fit in classification-data.py
const caught=[79,63,58,54,49,44,40,33,29,25,24,23,19,15,11,7,6,3,2,0,0]
const falseAlerts=[1921,192,107,79,55,39,30,23,18,13,10,7,6,3,2,0,0,0,0,0,0]
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   p.setDefaultTimeout(12000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#decision-thresholds')
   const r=p.locator('#decision-thresholds')
   const knob=r.locator('.knob input'),reset=r.locator('[data-local=roomReset]')
   const brief=r.locator('.selectionSummary')
   assert.match(await brief.innerText(),/96\.05% accurate · 0 of 79 defaults caught\. 0 false alarms \+ 79 missed × 5 = 395 points lost/)
   assert(await brief.isVisible())
   for(const t of [50,20,100]){
    const button=r.locator('[data-range="'+t+'"]')
    if(width<500)await button.tap()
    else await button.press('Enter')
    assert.equal(await button.getAttribute('aria-pressed'),'true')
    assert(await button.evaluate(el=>document.activeElement===el))
    assert.equal(await knob.first().inputValue(),String(t))
    assert.equal(await knob.last().inputValue(),'5')
    assert.equal(await r.locator('.rowScale i').evaluateAll(els=>els.flatMap(e=>e.getAnimations()).length),0)
   }
   await r.locator('.chartMath summary').click()
   const scores=await r.evaluate(el=>{
    const [threshold,cost]=el.querySelectorAll('.knob input')
    const rows=[]
    for(let k=1;k<=20;k++){
     cost.value=k
     cost.dispatchEvent(new Event('input'))
     for(let t=0;t<=100;t+=5){
      threshold.value=t
      threshold.dispatchEvent(new Event('input'))
      const read=s=>Array.from(el.querySelectorAll(s),b=>b.textContent)
      rows.push({k,t,counts:read('.alertGrid td b').map(v=>+v.replace(',','')),metrics:read('.decisionDisplay .classPair b'),
       bars:Array.from(el.querySelectorAll('.rowScale i'),b=>parseFloat(b.style.width)/100),
       costText:read('.decisionDisplay .chartNote').at(-2),summary:read('.selectionSummary')[0],
       options:Array.from(el.querySelectorAll('.costDot'),e=>Math.round((140-e.cy.baseVal.value)*2000/122)),
       best:el.querySelector('.observedCost').innerText,
       chosen:el.querySelector('.chosenCost').cx.baseVal.value})
     }
    }
    return rows
   })
   for(const {k,t,counts,metrics,bars,costText,summary,options,best,chosen} of scores){
    const tp=caught[t/5],fp=falseAlerts[t/5],fn=79-tp,tn=1921-fp
    assert.deepEqual(counts,[tp,fn,fp,tn])
    ;[tp/79,fn/79,fp/1921,tn/1921].forEach((v,i)=>assert(Math.abs(bars[i]-v)<1e-6))
    const trial=caught.map((n,i)=>falseAlerts[i]+k*(79-n))
    assert.deepEqual(options,trial)
    const winners=trial.flatMap((v,i)=>v===Math.min(...trial)?[i*5+'%']:[])
    assert(best.includes(winners.join(' and ')+' gave'))
    assert(Math.abs(chosen-36-t*3.08)<.0001)
    const total=fp+k*fn
    assert(summary.includes(`${fp.toLocaleString('en-US')} false ${fp===1?'alarm':'alarms'} + ${fn} missed × ${k} = ${total.toLocaleString('en-US')} points lost.`))
    assert.deepEqual(metrics,[(100*((tp+tn)/2000)).toFixed(2)+'%',(100*(tp/79)).toFixed(1)+'%',tp+fp?(100*(tp/(tp+fp))).toFixed(1)+'%':'Undefined',fp+' + '+fn+' × '+k+' = '+total])
    const diff=total-10-k*55
    if(diff!==0)assert(costText.includes(Math.abs(diff)+' point')&&costText.includes(diff>0?'more':'less'))
   }
   for(const k of [1,2,5,20]){
    await knob.first().evaluate(el=>{el.value=50;el.dispatchEvent(new Event('input'))})
    await knob.last().evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},k)
    await r.locator('.prediction button').first().click()
    assert.equal(await knob.last().inputValue(),String(k))
    assert.match(await r.locator('.prediction p').innerText(),new RegExp('^Right.*from '+(10+k*55)+' to '+(55+k*30)+' points'))
   }
   await reset.click()
   assert.equal(await knob.first().inputValue(),'100')
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   await p.emulateMedia({reducedMotion:'no-preference'})
   const animated=await r.evaluate(el=>{
    el.querySelector('[data-range="20"]').click()
    return Array.from(el.querySelectorAll('.rowScale i'),b=>b.getAnimations().length)
   })
   assert.deepEqual(animated,[1,1,1,1])
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 420 alert matrices, cost changes, challenge, motion and reset at',width)
  }
 }finally{await browser.close()}
})()
