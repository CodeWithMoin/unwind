// Exercise the timed K-means states separately from the reduced-motion matrix.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const local=file=>pathToFileURL(path.resolve('dist/isl-'+file+'.html')).href
const base=process.env.ISL_URL
const pageUrl=name=>process.env.SITE_URL?process.env.SITE_URL+'isl/'+name:base?base+name:local(name)
const target=pageUrl('unsupervised-learning')
const intro=pageUrl('introduction')
const chapter=require('../src/content/isl/isl-10.cjs').lessons
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const issues=[]
  for(const width of [1366,390]){
   const page=await b.newPage({viewport:{width,height:820}})
   page.setDefaultTimeout(7500)
   page.on('pageerror',e=>issues.push(e.message))
   await page.goto(target+'#k-means')
   const root=page.locator('#k-means')
   const play=root.locator('.playMap')
   const state=root.locator('.round')
   const waitFor=label=>page.waitForFunction(text=>document.querySelector('#k-means .playMap').textContent===text,label)
   await play.scrollIntoViewIfNeeded()
   await waitFor('Pause')
   await play.click()
   const paused=await state.textContent()
   await page.waitForTimeout(1300)
   assert.equal(await state.textContent(),paused)
   await root.locator('.modeChoices button').nth(1).click()
   await waitFor('Replay')
   assert.match(await state.innerText(),/Round 1 · Settled/)
   assert.match(await state.innerText(),/1246\.5/)
   await root.locator('[data-move="-1"]').click()
   assert.match(await state.innerText(),/Assign dots/)
   await root.locator('[data-move="1"]').click()
   assert.equal(await root.locator('.centerMove').count(),2)
   await root.locator('[data-view=derive]').click()
   assert.equal(await play.isVisible(),false)
   await root.locator('[data-local=stepNext]').click()
   assert.match(await state.innerText(),/Round 1 · Settled/)
   await page.emulateMedia({reducedMotion:'reduce'})
   await page.goto(target+'#k-means--explore')
   await page.reload()
   assert.match(await state.innerText(),/Round 4 · Settled/)
   assert.equal(await play.textContent(),'Replay')
   await root.locator('[data-view=explain]').click()
   await root.getByRole('link',{name:/full 64-sample/}).click()
   await page.waitForURL(intro+'#gene-expression-clustering')
   await page.locator('#gene-expression-clustering [data-view=explain]').click()
   await page.getByRole('link',{name:/against all 6,830/}).click()
   await page.waitForURL(target+'#choosing-a-distance')
   const r=page.locator('#choosing-a-distance')
   for(const id of [1,2,3,4,5,6,7,8]){
    await r.locator('[data-range="'+id+'"]').click()
    for(let m=0;m<3;m++){
     await r.locator('.modeChoices button').nth(m).click()
     assert.equal(await r.locator('[data-local=readingResult]').innerText(),chapter[4].run(id,m).result)
    }
   }
   await page.close()
   console.log('PASS replay, pause, step, reduced motion, companion links and 24 neighbor cases at',width)
  }
  assert.deepEqual(issues,[])
 }finally{await b.close()}
})()
