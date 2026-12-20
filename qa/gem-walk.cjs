const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),{pathToFileURL}=require('node:url')
const dir=path.resolve(__dirname,'..',process.argv[2]||'proofref')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage({reducedMotion:'reduce'}),errors=[]
  p.setDefaultTimeout(3000)
  p.on('pageerror',error=>errors.push(error.message))
  const press=k=>p.keyboard.press(k)
  const button=s=>p.locator('#v'+s)
  // The guide quotes specific outcomes. Check its examples against the
  // independently counted ringed dots and incorrect predictions in the grid.
  const scores={
   leakage:[[82,0,0],[68,20,14],[61,19,21]],
   imbalance:[[0,0,10],[8,8,2],[10,11,0]],
   scaling:[[54,44,44],[91,6,7],[91,6,7]]
  }
  const snapshot=()=>button('Dots').evaluate(el=>Array.from(el.children,b=>({
   miss:b.classList.contains('miss'),
   ring:b.classList.contains('flaw'),
   animation:getComputedStyle(b,'::before').animationName
  })))
  // Leave reduced motion on for the other widths. The same predictions and
  // comparison text should be produced with or without the brief emphasis.
  for(const width of [390,320,751,812,1280]){
   const animated=width===812
   await p.emulateMedia({reducedMotion:animated?'no-preference':'reduce'})
   await p.setViewportSize({width,height:width===320?568:width===1280?720:width===812?768:800})
   for(const [id,initial,changed] of [['leakage','100%','83%'],['imbalance','95%','95%'],['scaling','56%','93.5%']]){
    await p.goto(pathToFileURL(path.join(dir,'validation.html')).href+'#'+id)
    await p.reload()
    assert.equal(await button('Acc').textContent(),initial)
    await button('After').click()
    assert.equal(await button('Acc').textContent(),changed)
    const keyboard=width>750
    if(keyboard){await button('Guide').focus();await press('Enter')}
    else await button('Guide').click()
    for(const [step,selector] of ['#vDots .walkGem.flaw','#vAfter','#vSetting','#vAction'].entries()){
     const target=p.locator(selector)
     assert(await target.isVisible())
     assert(await target.evaluate(el=>{
      const box=el.getBoundingClientRect(),mast=document.querySelector('#mast').getBoundingClientRect()
      return box.top>=mast.bottom && box.bottom<=innerHeight && document.querySelector('.vIntro').getBoundingClientRect().bottom<=mast.bottom
     }), 'Clipped action or stray intro at '+width+' '+id+' '+step)
     assert(await button('WalkForward').isDisabled())
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
     if(process.env.CAPTURE&&id==='leakage'&&[390,1280].includes(width))await p.screenshot({path:path.join(dir,'gem-'+width+'-'+step+'.jpg')})
     if(keyboard)assert(await target.evaluate(el=>el===document.activeElement),'Focus missing at '+id+' '+step)
     if(step===0)assert.equal(await p.locator('#vDots [aria-pressed=true]').count(),0)
     const before=await snapshot()
     assert(before.every(item=>item.animation==='none'))
     const top=(await target.boundingBox()).y
     if(step===2){
      if(id==='imbalance')for(let j=0;j<3;j++)await press('ArrowLeft')
      else await press('Home')
     }else if(keyboard)await press('Enter')
     else await target.click()
     assert(await button('WalkForward').isEnabled())
     const after=await snapshot()
     if(step===1||step===2&&id!=='imbalance'){
      let fixed=0,broken=0
      for(const [i,item] of after.entries()){
       assert.equal(item.ring,before[i].ring)
       const changed=before[i].miss!==item.miss
       if(changed){if(item.miss)broken++;else fixed++}
       const animation=item.miss?'gem-missed':'gem-corrected'
       assert.equal(item.animation,changed&&animated?animation:'none',id+' gem '+(i+1))
      }
      const report=await button('Summary').textContent()
      if(fixed)assert(report.includes(fixed+' mistake'+(fixed===1?'':'s')+' fixed'))
      if(broken)assert(report.includes(broken+' new mistake'))
      if(!fixed&&!broken)assert(report.includes('All 200 guesses stayed the same'))
     }
     if(step===2)assert(Math.abs(top-(await target.boundingBox()).y)<2,'Slider shifted at '+width+' '+id)
     if(step===3)assert(after.every(item=>item.animation==='none'))
     const [caught,falseAlarms,missed]=await button('Dots').evaluate(el=>['.flaw:not(.miss)','.miss:not(.flaw)','.flaw.miss'].map(sel=>el.querySelectorAll(sel).length))
     assert.equal(parseFloat(await button('Acc').textContent()),(200-falseAlarms-missed)/2)
     if(step===3){
      assert(await button('Before').isDisabled())
      assert((await button('WalkPrompt').textContent()).includes(await button('Acc').textContent()))
     }else{
      assert.deepEqual([caught,falseAlarms,missed],scores[id][step])
      const active=p.locator('#vDots .walkGem')
      assert.equal(await active.getAttribute('aria-pressed'),'true')
      const incorrect=await active.evaluate(el=>el.classList.contains('miss'))
      assert.equal(incorrect,id==='leakage'?step===1:step===0)
      if(step===1){
       assert((await button('WalkPrompt').textContent()).includes(incorrect?'red':'blue'))
       assert(await active.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight),'Gem fell below fold at '+width+' '+id)
      }
     }
     if(step===1||step===2)assert(await button('Action').isDisabled())
     if(keyboard){
      assert(await button('WalkForward').evaluate(el=>el===document.activeElement),'Next focus missing at '+id+' '+step)
      await press('Enter')
     }else await button('WalkForward').click()
    }
    assert(await button('Walk').isHidden())
    assert.equal(await button('Acc').textContent(),changed)
    await button('Action').click()
    const saved=await button('Summary').textContent()
    await button('Guide').click()
    await button('WalkShow').click()
    await button('WalkForward').click()
    await button('WalkBack').click()
    assert(await button('WalkForward').isDisabled())
    await press('Escape')
    assert(await button('Walk').isHidden())
    assert(await button('Before').isDisabled())
    assert.equal(await button('Summary').textContent(),saved)
    await button('Action').click()
    assert(await button('Before').isEnabled())
   }
   await p.goto(pathToFileURL(path.join(dir,'validation.html')).href+'#guide')
   await p.reload()
   assert(await button('Walk').isVisible())
   assert.equal(await button('WalkStep').textContent(),'Data leakage · Step 1 of 4')
   await button('WalkExit').click()
   assert(await button('Walk').isHidden())
   assert(p.url().endsWith('#leakage'))
   if(width===390){
    await button('Guide').click()
    await p.click('.choices a[href="#imbalance"]')
    await p.waitForFunction(()=>document.querySelector('#vWalkStep').textContent.startsWith('Class imbalance'))
    await p.click('#vDots button:first-child')
    assert(await button('WalkForward').isDisabled())
    const tests=[]
    for(let pass=0;pass<2;pass++){
     for(let step=0;step<4;step++){
      await button('WalkShow').click()
      if(step===1){
       await button('Reset').click()
       assert(await button('WalkForward').isDisabled())
       assert((await button('WalkStep').textContent()).includes('Step 2'))
       await button('WalkShow').click()
      }
      if(step<3)await button('WalkForward').click()
     }
     tests.push(await p.locator('#vDots button').evaluateAll(nodes=>nodes.map(b=>b.className)))
     await button('Action').click()
    }
    assert.notDeepEqual(tests[0],tests[1])
    await button('WalkExit').click()
    await button('After').click()
    await button('Action').click()
    const free=await p.locator('#vDots button').evaluateAll(nodes=>nodes.map(b=>b.className))
    assert.notDeepEqual(tests[0],free)
   }
   console.log(width,'passed')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
