// Independent Python counts from Smarket. Each prefix grows by 21 trading days.
// Column pairs count only the days when the predictions differ from Always Up.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.INTRO_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-introduction.html')).href
const base=[10,24,33,45,58,68,84,94,107,115,130,141]
const pairs=[base.map(()=>[0,0]),[[5,4],[12,11],[19,13],[26,19],[32,25],[38,29],[43,40],[51,42],[55,51],[60,54],[65,65],[70,71]],
 [[1,1],[4,5],[7,6],[10,7],[13,9],[15,9],[18,11],[18,11],[21,13],[26,14],[28,20],[30,20]]]
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await b.newPage({viewport:{width,height:768},hasTouch:width<500,reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(9000)
   p.setDefaultNavigationTimeout(40000)
   await p.goto(url+'#testing-on-future-days')
   const r=p.locator('#testing-on-future-days')
   const el=s=>r.locator(s)
   await el('.inspectDay input').press('End')
   assert.match(await el('.inspectDay span').textContent(),/Day 252 /)
   await el('.modeChoices button').nth(1).press('Enter')
   assert.match(await el('.inspectDay span').textContent(),/Day 252 /)
   for(let rule=0;rule<=2;rule++){
    await el('.modeChoices button').nth(rule).press('Enter')
    await el('.inspectDay input').press('End')
    const out=await r.evaluate(root=>{
     const size=root.querySelector('.knob input')
     const q=s=>root.querySelector(s)
     const count=c=>root.querySelectorAll('.daysGrid .'+c).length
     return Array.from({length:12},(_,i)=>{
      size.value=21*(i+1)
      size.dispatchEvent(new Event('input'))
      if(+q('.inspectDay input').value!==21)throw Error('Day out of sync')
      return [count('hit'),count('gain'),count('loss'),count('same'),q('[data-local=readingResult]').textContent]
     })
    })
    for(const [i,row] of out.entries()){
     const [a,d]=pairs[rule][i],total=21*(i+1),score=base[i]+a-d
     assert.deepEqual(row.slice(0,4),[score,rule?a:score,rule?d:total-score,rule?total-a-d:0])
     assert(row[4].startsWith(score+' of '+total))
    }
    const day=el('[data-day="1"]')
    if(width<500)await day.tap()
    else await day.click()
    assert.match(await el('.inspectDay span').textContent(),/Day 1 · guessed Up · actual Down/)
    assert.equal(await el('.inspectDay input').inputValue(),'1')
    assert.equal(await el('.inspected').count(),1)
    if(rule){
     assert.match(await el('.inspectDay span').innerText(),/both wrong/)
     await el('.chartMath summary').press('Enter')
     const details=await el('.chartMath p').innerText()
     const [gain,loss]=pairs[rule][11]
     assert(details.includes('Add '+gain+' days')&&details.includes('subtract '+loss+' days'))
     if(process.env.SHOTS)await el('.classroom').screenshot({path:process.env.SHOTS+'/step-days'+width+rule+'.jpg'})
     await el('.chartMath summary').press('Enter')
    }
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
   await el('.prediction button').last().click()
   assert.match(await el('.prediction p').innerText(),/^Right.*70.*71/)
   await el('.inspectDay input').press('ArrowRight')
   assert.match(await el('.inspectDay span').innerText(),/Day 2 /)
   await el('[data-local=roomReset]').click()
   assert.match(await el('.inspectDay span').innerText(),/Day 1 .*wrong/)
   assert.equal(await el('.same').count(),0)
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS all 36 comparisons, day selection and reset at',width)
  }
 }finally{await b.close()}
})()
