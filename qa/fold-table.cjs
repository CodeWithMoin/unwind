// Rebuild the five splits from the training points alone and refit each model.
const launch=require('./launch.cjs')
const assert=require('node:assert/strict'),path=require('node:path')
const base=process.env.SITE_URL||require('node:url').pathToFileURL(path.resolve('dist')+'/').href
async function run(browser,width){
 const page=await browser.newPage({viewport:{width,height:width<390?640:768},reducedMotion:'reduce'})
 page.setDefaultTimeout(8000)
 page.setDefaultNavigationTimeout(35000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 let n=0
 for(const lab of ['classification','trees','regression']){
  const url=base+lab+(base.startsWith('file:')?'.html':'')
  await page.goto(url+'#folds')
  const area=page.locator('#foldTable')
  await area.locator('[data-score]').first().waitFor()
  const top=await page.locator('#folds>summary').boundingBox()
  assert(top.y>=0&&top.y<200,JSON.stringify(top))
  if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'step-folds-'+width+'-'+lab+'.jpg')})
  for(let pass=0;pass<2;pass++){
   if(pass){
    const old=await area.locator('p').first().textContent()
    await page.locator('#shuffle').click()
    assert.notEqual(await area.locator('p').first().textContent(),old)
    assert.equal(await area.locator('[aria-pressed=true]').getAttribute('data-round'),'4')
   }
   // Reconstruct the shuffle using integer arithmetic and keep holdout indices.
   const expected=await page.evaluate(()=>{
    const reg=lab==='regression',train=points.train
    let seed=BigInt((current.seed^0x51a7e)>>>0)
    const order=(reg?[null]:[0,1]).flatMap(c=>{
     const ids=Array.from(train.keys()).filter(i=>reg||train[i].c===c)
     for(let n=ids.length;n>1;n--){
      seed=(1664525n*seed+1013904223n)%4294967296n
      const j=Number(seed*BigInt(n)/4294967296n)
      ;[ids[n-1],ids[j]]=[ids[j],ids[n-1]]
     }
     return ids
    })
    return [0,1,2,3,4].map(fold=>{
     const held=new Set(order.filter((_,i)=>i%5===fold))
     const learn=train.filter((_,i)=>!held.has(i)),test=train.filter((_,i)=>held.has(i))
     const a=test.filter(p=>p.c===0).length
     const scores=Object.keys(ML.labs[lab].methods).map(id=>{
      const model=ML.fit(lab,id,learn,id===current.method?{...current.params}:{})
      const y=test.map(p=>reg?p.y-model.predict(p.x):+(p.c===+(model.predict(p.x,p.y)>=0.5)))
      return reg?Math.hypot(...y)/Math.sqrt(y.length):100*y.reduce((x,y)=>x+y,0)/y.length
     })
     return {a,len:test.length,train:learn.length,scores}
    })
   })
   if(!pass)await area.locator('summary').click()
   const reg=lab==='regression'
   const fmt=x=>reg?x.toFixed(3):x.toFixed(1)+'%'
   for(const [k,fold] of expected.entries()){
    const button=area.locator('[data-round]').nth(k)
    await button.press('Enter')
    assert.equal(await button.getAttribute('aria-pressed'),'true')
    assert.equal(await area.locator('.cv-note').textContent(),`Fold ${k+1} · Train on ${fold.train} dots. Predict ${fold.len} unseen dots${reg?'':` (${fold.a} A, ${fold.len-fold.a} B)`}.`)
    const table=await area.locator('tbody tr').evaluateAll(rows=>rows.map(r=>[r.cells[1].firstElementChild.textContent,r.cells[1].lastElementChild.textContent,r.cells[2].textContent]))
    for(const [j,score] of fold.scores.entries()){
     assert.equal(table[j][0],fmt(score))
     if(!reg)assert.equal(table[j][1],Math.round(score*fold.len/100)+' of '+fold.len)
     assert.equal(table[j][2],fmt(expected.reduce((sum,f)=>sum+f.scores[j],0)/5))
     n++
    }
    assert(await area.evaluate(el=>el.querySelector('.cv-box').scrollWidth<=el.querySelector('.cv-box').clientWidth+1&&document.documentElement.scrollWidth<=innerWidth))
   }
  }
  await page.goto(url)
  assert(!await page.locator('#folds').evaluate(el=>el.open))
  await page.evaluate(()=>location.hash='folds')
  await area.locator('[data-score]').first().waitFor()
 }
 assert.deepEqual(errors,[])
 await page.close()
 console.log('PASS',n,'held-out scores and means, counts, reseeding, direct and same-page jumps at',width)
}
;(async()=>{const b=await launch()
 try{for(const w of [1366,390,320])await run(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
