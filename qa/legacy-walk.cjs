const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage({reducedMotion:'reduce'})
  p.setDefaultTimeout(2500)
  const errors=[]
  p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
  const click=sel=>p.click(sel),txt=sel=>p.innerText(sel)
  for(const id of ['learning','attention']){
   const neural=id==='learning'
   await p.goto(pathToFileURL(path.resolve(process.argv[2]||'dist',id+'.html')).href)
   const progress=()=>txt(neural?'#epoch':'#takeaway')
   if(neural)await p.locator('#timeline').press('ArrowRight')
   else await click('#words button:nth-child(2)')
   const baseline=await progress()
   for(const [width,height] of [[812,768],[1280,720],[375,667],[320,568],[680,820],[1024,660],[844,390]]){
    await p.setViewportSize({width,height})
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,id+' header overflow at '+width)
    await click('#guideMe')
    if(!neural&&width===812){
     assert(await p.evaluate(()=>document.querySelector('#explain').getBoundingClientRect().top-document.querySelector('#words').getBoundingClientRect().bottom>=14))
    }
    if(width===1280){
     if(neural)await p.locator('#timeline').press('ArrowRight')
     else await click('#words button:nth-child(4)')
     await p.waitForFunction(expected=>document.querySelector('#walkReading').textContent.includes(expected),neural?'epoch 1 ':'shine')
    }
    await click('#walkAction')
    await click('#walkNext')
    if(neural&&width===1280){
     for(let i=1;i<=3;i++){
      await click('#more')
      assert.equal(await txt('#epoch'),'136')
      assert.equal(await txt('#depth'),String(i))
     }
     assert.equal(await txt('#accuracy'),'100.0%')
     assert.match(await txt('#walkReading'),/57\.4%/)
    }
    await click('#walkBack')
    await p.keyboard.press('Escape')
    assert.equal(await progress(),baseline)
    assert(await p.isVisible('#guideMe'))
    await click('#guideMe')
    const checks=neural?[/136/,/3 hidden/,/straight line/,/50\.0%/]:[/shine/,/62\.6%/,/0\.50/,/0\.0%/,/1\.126/]
    for(const [i,check] of checks.entries()){
     if(i===0&&process.env.WALK_SHOTS)await p.screenshot({path:path.join(process.env.WALK_SHOTS,id+width+'.jpg'),quality:85})
     await click('#walkAction')
     const value=await txt('#walkReading')
     assert.match(value,check)
     if(!neural&&i===4){
      assert.match(value,/0\.62633 × 1\.45686 ≈ 0\.912/)
      assert(await p.isVisible('#mix i:first-child.walkFocus'))
     }
     assert((await p.locator('#walk').boundingBox()).height<232)
     await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
     const fit=await p.evaluate(()=>{
      const rect=sel=>document.querySelector(sel).getBoundingClientRect()
      return {bottom:rect('footer').bottom-innerHeight,overlap:document.querySelector('#words')?rect('#words').bottom-rect('#explain').top:0}
     })
     assert(fit.bottom<=1 && (neural||fit.overlap<=-5),id+' '+width+' step '+i+' '+JSON.stringify(fit))
     const diff=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
     assert.equal(diff,0,id+' overflow at '+width+' step '+i)
     await click('#walkNext')
    }
    assert(await p.isVisible('#guideMe'))
    await click('#guideMe')
    await click('#guided')
    assert(await p.isHidden('#walk'))
    await click('#guided')
    if(neural)await p.locator('#timeline').press('ArrowRight')
    else await click('#words button:nth-child(2)')
    await click('#guideMe')
    await click('#walkExit')
    await p.reload()
    if(neural)await p.locator('#timeline').press('ArrowRight')
    else await click('#words button:nth-child(2)')
    console.log('PASS',id,width)
   }
   const base=p.url().split('#')[0]
   await p.goto(base+'#guide')
   await p.waitForSelector('#walk')
   await click('#walkNext')
   assert.equal(p.url(),base+'#guide-2')
   await p.reload()
   assert.match(await txt('#walkPosition'),/STEP 2/)
   await click('#walkExit')
   assert.equal(p.url(),base)
   await p.setViewportSize({width:812,height:768})
   await p.emulateMedia({reducedMotion:'no-preference'})
   await click('#guideMe')
   if(!neural)await p.waitForFunction(()=>document.getElementById('walkAction').textContent==='Select stars')
   if(neural){
    await p.waitForFunction(()=>+document.getElementById('epoch').textContent>3)
    assert(+await txt('#epoch')<136)
    assert(await p.evaluate(()=>{
     const label=document.getElementById('walkReading').textContent
     return label.includes('pass '+document.getElementById('epoch').textContent+' of 136')&&label.includes(document.getElementById('accuracy').textContent)
    }),'Guide numbers must match the current training frame')
    await click('#walkAction')
    const paused=await txt('#epoch')
    await p.waitForTimeout(180)
    assert.equal(await txt('#epoch'),paused)
    await click('#walkAction')
    await p.waitForFunction(()=>document.getElementById('epoch').textContent==='136',null,{timeout:8500})
    assert.equal(await txt('#accuracy'),'100.0%')
    assert.equal(await p.inputValue('#speed'),'1')
   }else{
    const pixels=()=>p.locator('#light').evaluate(c=>c.toDataURL())
    const before=await pixels()
    await p.waitForTimeout(550)
    assert.notEqual(before===await pixels(),true,'Connection trace should move')
    await p.waitForTimeout(1300)
    const settled=await pixels()
    await p.waitForTimeout(250)
    assert(settled===await pixels(),'Connection trace should stop')
    await p.emulateMedia({reducedMotion:'reduce'})
    await click('#walkAction')
    const still=await pixels()
    await p.waitForTimeout(320)
    assert(still===await pixels(),'Reduced motion should show only the settled figure')
   }
   await click('#walkExit')
   await p.emulateMedia({reducedMotion:'reduce'})
   console.log('PASS',id,'motion')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
