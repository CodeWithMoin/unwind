const {chromium}=require('playwright'),assert=require('node:assert/strict')
const base=process.env.SITE_URL||require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2]||'dist')+'/').href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.setDefaultTimeout(30000)
 const click=s=>p.locator(s).click()
 for(const id of ['regression','classification','descent','trees','pca','clustering']){
  await p.emulateMedia({reducedMotion:'no-preference'})
  await p.goto(base+id+'.html')
  await click('#shuffle')
  const prior=await p.textContent('#metricsGrid')
  assert(await p.evaluate(()=>$('edit').getBoundingClientRect().bottom<=innerHeight))
  await click('#recording')
  await click('#toggleAudio')
  for(let j=0;j<4;j++){
   const check=await p.evaluate(j=>{
    $('segments').children[j].click();$('toggleAudio').click()
    const hash=()=>plots.toDataURL('image/jpeg',.6)
    const original=JSON.stringify(current)
    storyFrame(j,0);const first=hash()
    storyFrame(j,.43);const mid=hash()
    storyFrame(j,1);const last=hash()
    storyFrame(j,0)
    return {same:JSON.stringify(current)===original,animated:new Set([first,mid,last]).size>=2,
     repeats:hash()===first,visible:$('record').getBoundingClientRect().bottom<=innerHeight+1}
   },j)
   assert.deepEqual(check,{same:true,animated:true,repeats:true,visible:true},id+' chapter '+(j+1)+' '+JSON.stringify(check))
  }
  const paused=await p.evaluate(()=>plots.toDataURL().length)
  await p.waitForTimeout(150)
  assert.equal(await p.evaluate(()=>plots.toDataURL().length),paused)
  await p.keyboard.press('Escape')
  assert.equal(await p.textContent('#metricsGrid'),prior)
  await click('#walkStart')
  assert.equal(await p.innerText('#walkDemo'),'Stop')
  await click('#walkNext')
  const first=await p.innerText('#walkResult')
  await p.waitForFunction(v=>$('walkResult').innerText!==v,first)
  const playing=await p.innerText('#walkDemo')==='Stop'
  if(playing)await click('#walkDemo')
  assert.equal(await p.innerText('#walkDemo'),'Replay')
  await click('#walkDemo')
  assert.equal(await p.innerText('#walkDemo'),'Stop')
  await click('#walkDemo')
  assert.equal(await p.innerText('#walkDemo'),'Replay')
  await p.emulateMedia({reducedMotion:'reduce'})
  await click('#walkAgain')
  for(let j=0;j<4;j++){
   await p.locator('#walkSteps button').nth(j).click()
   const before=await p.textContent('#walkResult')
   await click('#walkDemo')
   assert.notEqual(await p.textContent('#walkResult'),before,id+' demo '+(j+1))
   assert.equal(await p.textContent('#walkDemo'),'Show me')
  }
  await click('#recording')
  assert(await p.evaluate(()=>{
   $('toggleAudio').click()
   storyFrame(0,0);const start=plots.toDataURL()
   storyFrame(0,.54);return plots.toDataURL()===start
  }))
  assert.deepEqual(errors,[])
  console.log('PASS synchronized chapters, replay, pause, restore, guided demos and reduced motion',id)
 }
 }finally{await browser.close()}
})()
