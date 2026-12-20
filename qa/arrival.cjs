// Exercise each automatic step using only the Next button.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const local=require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2]||'dist')+'/').href
const url=(id,hash='#guide')=>process.env.SITE_URL?process.env.SITE_URL+id+hash:local+id+'.html'+hash
const outcomes={regression:[1,.75,1,1],classification:[1,1,7,1],trees:[1,7,1,15],pca:[1,0,1,90],clustering:[3,3,1,.15],descent:[1,16,2,7]}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const errors=[]
 async function check(ids){
  const p=await b.newPage({viewport:{width:1280,height:720}})
  p.on('pageerror',e=>errors.push(String(e)))
  p.setDefaultTimeout(12000)
  const click=s=>p.locator(s).click()
  for(const id of ids){
   await p.goto(url(id),{timeout:60000})
   if(outcomes[id]){
    for(const [i,v] of outcomes[id].entries()){
     if(i)await click('#walkNext')
     await p.waitForFunction(()=>document.querySelector('#walkDemo').textContent==='Replay')
     const got=await p.evaluate(()=>document.getElementById('walkSlider')?.valueAsNumber??[...document.querySelectorAll('#walkTools button')].findIndex(b=>b.getAttribute('aria-pressed')==='true'))
     assert.equal(got,v,id+' step '+(i+1))
     if(id==='regression'&&i===1)assert.equal(await p.innerText('#walkAmount'),'40.0 mpg')
     assert(p.url().endsWith('#guide-'+(i+1)))
    }
    if(id==='regression'){
     await click('#walkPrev');await click('#walkPrev')
     await p.press('#walkSlider','Home')
     await click('#walkNext');await click('#walkPrev')
     await p.waitForTimeout(1200)
     assert.equal(await p.inputValue('#walkSlider'),'-0.75')
     assert.equal(await p.getAttribute('#walkSlider','aria-valuetext'),'10.0 mpg')
     assert.equal(await p.innerText('#walkDemo'),'Replay')
     await click('#walkAgain');await click('#walkNext');await click('#walkNext')
     await click('#walkTools button:first-child')
     await p.waitForTimeout(1700)
     assert.equal(await p.getAttribute('#walkTools button:first-child','aria-pressed'),'true')
     await click('#walkAgain')
     await p.keyboard.press('Escape')
     await p.waitForTimeout(1400)
     assert(await p.isHidden('#walkPanel'))
     assert.equal(await p.evaluate(()=>current.method),'linear')
    }
   }else if(id==='validation'){
    for(let n=0;n<3;n++){
     if(n){
      await p.locator('#checks .choices a').nth(n).click()
      await p.waitForFunction(label=>document.getElementById('vWalkStep').textContent.startsWith(label+' · Step 1'),['','Class imbalance','Feature scaling'][n])
     }
     for(let i=0;i<4;i++){
      if(i)await click('#vWalkForward')
      await p.waitForFunction(()=>!document.getElementById('vWalkForward').disabled)
      assert.match(await p.innerText('#vWalkStep'),new RegExp('step '+(i+1),'i'))
     }
     assert.match(await p.innerText('#vWalkPrompt'),/Final test/)
    }
   }else if(id==='embeddings'){
    assert.equal(await p.locator('#mapBars i').count(),100)
    for(const word of ['guitar','Still','Rome']){
     await click('#mapNext')
     await p.waitForFunction(s=>document.getElementById('mapResponse').textContent.includes(s),word)
    }
    assert.match(await p.innerText('#mapResponse'),/Rome/)
   }else{
    const results=id==='learning'?['At epoch 136','3 hidden','straight line','50.0%']:['“shine”','62.6%','0.50','0.0%','1.126']
    for(const [i,result] of results.entries()){
     if(i)await click('#walkNext')
     await p.waitForFunction(s=>document.getElementById('walkReading').textContent.includes(s),result)
     if(id==='attention'&&!i)assert.equal(await p.innerText('#walkAction'),'Select stars')
    }
   }
   assert.deepEqual(errors,[])
   console.log('PASS',id)
  }
  await p.close()
 }
 const jobs=process.argv.slice(3)
 const lists=jobs.length?[jobs]:[['regression','classification','descent'],['trees','clustering','pca'],['learning','attention','embeddings'],['validation']]
 const tests=await Promise.allSettled(lists.map(check))
 for(const t of tests)if(t.status==='rejected')throw t.reason
 }finally{await b.close()}
})()
