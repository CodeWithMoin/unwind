const launch=require('./launch.cjs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const lab=require('../src/content/isl/isl-5.cjs').lessons
const url=process.env.SITE_URL?process.env.SITE_URL+'isl/resampling':process.env.CHAPTER_URL||pathToFileURL(path.resolve('dist/isl-resampling.html')).href
;(async()=>{
 const b=await launch()
 try{
  for(const width of [1366,390]){
   const page=await b.newPage({viewport:{width,height:820}})
   const issues=[]
   page.on('pageerror',e=>issues.push(e.message))
   page.setDefaultTimeout(7500)
   page.setDefaultNavigationTimeout(25000)
   await page.goto(url+'#cross-validation')
   const root=page.locator('#cross-validation')
   const play=root.locator('.playMap'),display=root.locator('.round')
   const ready=text=>page.waitForFunction(s=>document.querySelector('#cross-validation .playMap').innerText===s,text)
   await play.scrollIntoViewIfNeeded()
   await ready('Pause')
   await play.click()
   const here=await display.innerText()
   await page.waitForTimeout(1850)
   assert.equal(await display.innerText(),here)
   const prev=root.getByRole('button',{name:'Previous validation round'})
   const next=root.getByRole('button',{name:'Next validation round'})
   while(await prev.isEnabled())await prev.click()
   assert.match(await display.innerText(),/Round 1 of 3/)
   await next.click()
   assert.match(await display.innerText(),/Round 2 of 3/)
   assert.match(await root.locator('.picture').innerText(),/1 \+ 3 = 4 wrong out of 8/)
   await play.click()
   await ready('Replay')
   assert.match(await root.locator('.picture').innerText(),/1 \+ 3 \+ 2 = 6 wrong out of 12/)
   await page.emulateMedia({reducedMotion:'reduce'})
   for(let i=0;i<5;i++){
    await root.locator('.modeChoices button').nth(i).click()
    for(let k=1;k<=5;k+=2){
     const slider=root.getByRole('slider',{name:'Voters per car (k)'})
     await slider.press(k===1?'Home':'ArrowRight')
     assert.equal(await play.innerText(),'Replay')
     const actual=await root.locator('[data-local=readingResult]').innerText()
     assert.equal(actual,lab[2].run(i,k).result)
    }
   }
   await page.goto(url+'#bootstrap-uncertainty')
   const boot=page.locator('#bootstrap-uncertainty')
   for(const size of [0,1,2,3]){
    await boot.locator('.modeChoices').first().locator('button').nth(size).click()
    for(const seed of [0,1,2]){
     await boot.locator('.modeChoices').last().locator('button').nth(seed).click()
     assert.equal(await boot.locator('[data-local=readingResult]').innerText(),lab[4].run(size,seed).result)
     const hist=boot.locator('.picture svg .estimatesBar')
     assert.equal(await hist.count(),18)
     assert(await hist.evaluateAll(bars=>bars.every(b=>Number.isFinite(+b.getAttribute('height')))))
    }
   }
   await boot.locator('[data-view=code]').click()
   await boot.locator('[data-local=runCode]').click()
   await boot.locator('[data-local=codeStatus]').filter({hasText:'Chart updated'}).waitFor()
   await page.goto(url+'#leave-one-out--explain')
   await page.getByRole('link',{name:/Revisit leverage/}).click()
   await page.waitForURL(/linear-regression(\.html)?#leverage-and-influence$/)
   assert.deepEqual(issues,[])
   await page.close()
   console.log('PASS playback, 15 fold/voter combinations, 12 bootstrap runs, 5,000-repeat sandbox and leverage link at',width)
  }
 }finally{await b.close()}
})()
