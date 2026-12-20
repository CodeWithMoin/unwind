const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),{pathToFileURL}=require('url')
const base=pathToFileURL(path.resolve(process.argv[2]||'dist')+'/').href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({viewport:{width:1300,height:850},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>{console.log(e);errors.push(e.message)})
 const click=s=>p.locator(s).click(),text=s=>p.locator(s).innerText(),visible=s=>p.locator(s).isVisible()
 p.setDefaultTimeout(4500)
 const chart=p.locator('#chart')
 const check=async(id,n)=>{
  assert(await visible('#walkPanel'),id)
  assert.match(await text('#walkCount'),new RegExp(n+' OF 4','i'))
  assert(p.url().endsWith('#guide-'+n))
  const [w,h,over,actual]=await p.evaluate(()=>[plots.clientWidth,plots.clientHeight,document.documentElement.scrollWidth-innerWidth,document.querySelector('#walkResult').innerText])
  assert(w>248&&h>=200&&!over,JSON.stringify({id,n,w,h,over}))
  assert(actual.length>42&&!/undefined|NaN|Infinity/.test(actual),actual)
 }
 for(const id of ['regression','classification','descent','trees','clustering','pca']){
  await p.goto(base+id+'.html')
  await click('#shuffle')
  await p.locator('#edit input').nth(1).click()
  await chart.click()
  const prior=await text('#metricsGrid'),priorMessage=await text('#message')
  await click('#walkStart');await check(id,1)
  for(let n=1;n<=4;n++){
   await check(id,n)
   const before=await text('#walkResult')
   if(id==='regression'&&n===1){
    assert.match(before,/98 hp/)
    assert.match(before,/18.5 mpg/)
   }
   if(id==='pca'){
    const projection=await p.evaluate(()=>{
     const strip=document.querySelector('.shadowStrip path:last-of-type')
     const values=Array.from(strip.getAttribute('d').matchAll(/M([-0-9.]+),/g),m=>Number(m[1]))
     const diffs=values.map((v,i)=>{
      const t=points.train[i]
      return Math.abs((v-150)/98-model.predict(t.x,t.y))
     })
     return [diffs.length,Math.max(...diffs)]
    })
    assert.equal(projection[0],n===4?165:50)
    assert(projection[1]<.00006)
   }
   if(await visible('#walkSlider')){
    await p.press('#walkSlider','Home')
    await p.press('#walkSlider','End')
    if(id==='classification'&&n===3){
     await p.press('#walkSlider','Home')
     for(let i=0;i<3;i++)await p.press('#walkSlider','ArrowRight')
     const results=await p.locator('.walkStats strong').allTextContents()
     assert.equal(Number(results[0])+Number(results[1]),7)
     for(const k of [1,7,15]){
      await p.locator('#walkSlider').evaluate((el,k)=>{el.value=k;el.dispatchEvent(new Event('input'))},k)
      const tally=await p.evaluate(()=>{
       const rows=[...points.train].sort((a,b)=>Math.hypot(a.x-probe.x,a.y-probe.y)-Math.hypot(b.x-probe.x,b.y-probe.y)).slice(0,model.params.k)
       return [0,1].map(c=>rows.filter(t=>t.c===c).length)
      })
      for(const c of [0,1])assert.equal(await p.locator('.walkStats>div').nth(c).locator('.vote'+c).count(),tally[c])
     }
    }
   }else{
    await click('#walkTools button:first-child')
    await click('#walkTools button:last-child')
    if(id==='regression'&&n===1)assert.match(await text('#walkResult'),/The red gap/)
    if(id==='trees'&&n===3)assert.match(await text('#walkResult'),/92.7%/)
   }
   if((id==='regression'||id==='pca')&&n===2){
    const box=await chart.boundingBox()
    await p.mouse.move(box.x+box.width*.7,box.y+box.height*.75)
    await p.mouse.down()
    await p.mouse.move(box.x+box.width*.7,box.y+box.height*.35,{steps:4})
    await p.mouse.up()
    assert.notEqual(before,await text('#walkResult'))
   }
   await chart.click({position:{x:183,y:191}})
   await chart.press('ArrowLeft')
   if(n<4)await click('#walkNext')
  }
  await click('#walkPrev');await check(id,3)
  await click('#walkAgain');await check(id,1)
  await p.keyboard.press('Escape')
  assert.equal(prior,await text('#metricsGrid'))
  assert.equal(priorMessage,await text('#message'))
  assert.equal(await p.inputValue('#edit input:checked'),'a')
  assert.match(await text('#sampleCount'),/seed 48/)
  await p.goto(base+id+'.html#guide-4')
  await p.reload();await check(id,4);await click('#walkNext')
  const final=await text('#metricsGrid')
  assert(p.url().includes('#lab-'))
  await p.reload();assert.equal(await text('#metricsGrid'),final)
  const feedback=await text('#message')
  await click('#walkStart');await click('#recording');assert(await visible('#record'))
  await chart.press('ArrowRight')
  assert.equal(await p.locator('#segments button').nth(1).getAttribute('aria-current'),'step')
  await p.keyboard.press('Escape')
  assert.equal(await text('#message'),feedback)
  assert.equal(await text('#metricsGrid'),final)
  console.log('PASS four steps, saved view, story and handoff',id)
 }
 // Tapping a point should never change the comparison itself.
 for(const [id,n] of [['regression',3],['regression',4],['trees',3],['classification',4],['descent',1]]){
  await p.goto(base+id+'.html#guide-'+n)
  const active=()=>text('#walkTools [aria-pressed=true]')
  const before=await active()
  await chart.click({position:{x:165,y:238}})
  assert.equal(await active(),before)
  const location=()=>p.evaluate(()=>window.testSelection)
  await p.evaluate(()=>{
   const original=Plots.callout
   Plots.callout=(p,x,y,...args)=>{
    window.testSelection=x
    return original(p,x,y,...args)
   }
  })
  await chart.press('ArrowRight')
  const x=await location()
  assert(Number.isFinite(x))
  await click('#walkTools button:first-child')
  await click('#walkTools button:last-child')
  assert.equal(await location(),x,'Same selected x after switching fit')
  await click(n===1?'#walkNext':'#walkPrev')
  await click(n===1?'#walkPrev':'#walkNext')
  assert.equal(await location(),x,'Same point after going back')
 }
 console.log('PASS chart selection and comparison continuity')
 for(const [width,height] of [[320,640],[390,844],[768,940],[912,745]]){
  await p.setViewportSize({width,height})
  for(const id of ['regression','classification','descent','trees','clustering','pca']){
   await p.goto(base+id+'.html#guide')
   for(let n=1;n<=4;n++){
    await check(id,n)
    if(n<4)await click('#walkNext')
   }
  }
  console.log('PASS guided layouts',width)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
