// Independent integer implementation. Compare every selected column to a full sorted search.
const launch=require('./launch.cjs')
const assert=require('node:assert/strict')
const url=process.env.SITE_URL?process.env.SITE_URL+'isl/model-selection':process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-model-selection.html')).href
const run=require('../src/content/isl/isl-6.cjs').lessons[4].run
const sizes=[1,100,1000,6830]
function rows(seed){
 const mask=2n**32n-1n
 function word(j){
  const x=(BigInt(seed)+0x6D2B79F5n*BigInt(j+1))&mask
  const a=((x^(x>>15n))*(x|1n))&mask
  const b=(a^(a+(a^(a>>7n))*(a|61n)))&mask
  return Number(b^(b>>14n)).toString(2).padStart(32,'0').split('').reverse().map(Number)
 }
 return Array.from({length:6830},(_,i)=>({id:i+1,train:word(2*i),test:word(2*i+1).slice(0,20)}))
}
const sum=v=>v.reduce((a,b)=>a+b)
for(let seed=1;seed<=3;seed++){
 const raw=rows(seed)
 for(let n=5;n<=25;n++){
  const data=raw.map(({id,train,test})=>({id,training:train.slice(0,n),test}))
  for(const [k,size] of sizes.entries()){
   const candidates=data.slice(0,size).sort((a,b)=>sum(b.training)-sum(a.training))
   const copies=candidates.filter(r=>sum(r.training)===n).length
   assert.deepEqual(run(n,k).trials[seed-1],{...candidates[0],copies})
  }
 }
}
console.log('PASS 252 full searches with independent integer flips and sorted ties')
;(async()=>{
 const browser=await launch()
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   p.setDefaultTimeout(10000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#high-dimensional-data')
   const r=p.locator('#high-dimensional-data')
   await r.locator('.knob button').last().click()
   for(const [i,columns] of sizes.entries()){
    await r.locator('.knob button').nth(i).click()
    const btn=r.locator('.rareCopy button')
    if(width<500)await btn.tap()
    else await btn.press('Enter')
    assert(await btn.evaluate(el=>el===document.activeElement))
    const n=Number(await r.locator('.knob input').inputValue())
    assert(1-(1-2**-n)**columns<.01)
    assert(1-(1-2**(1-n))**columns>=.01)
    assert.equal(await btn.getAttribute('aria-pressed'),'true')
    assert((await r.locator('.coinRole').first().innerText()).includes(n+' rows'))
    assert((await r.locator('.coinRole').last().innerText()).includes('20 unseen'))
   }
   for(const seed of [3,1,2]){
    const btn=r.locator('[data-probe="'+seed+'"]')
    if(width<500)await btn.tap()
    else await btn.press('Enter')
    assert(await btn.evaluate(e=>document.activeElement===e))
    assert.equal(await btn.getAttribute('aria-pressed'),'true')
    if(process.env.SHOTS&&seed===1)await r.locator('.picture').screenshot({path:process.env.SHOTS+'/step-coins'+width+'.jpg'})
    const cases=await r.evaluate(root=>{
     const out=[]
     const input=root.querySelector('.knob input')
     for(const [k,b] of Array.from(root.querySelectorAll('.knob button')).entries()){
      b.click()
      for(let n=5;n<=25;n++){
       input.value=n
       input.dispatchEvent(new Event('input'))
       out.push([n,k,root.querySelector('.coinName').textContent,
        ...Array.from(root.querySelectorAll('.coinStrip'),s=>[s.querySelector('b').textContent,Array.from(s.querySelectorAll('i'),i=>Number(!i.classList.contains('wrong')))])])
      }
     }
     input.value=10
     input.dispatchEvent(new Event('input'))
     return out
    })
    assert.equal(cases.length,84)
    for(const [n,k,txt,a,b] of cases){
     const {id,copies,training,test}=run(n,k).trials[seed-1]
     assert(txt.includes('#'+id+' · '+copies+' perfect'))
     assert.deepEqual(a,[sum(training)+'/'+n,training])
     assert.deepEqual(b,[sum(test)+'/20',test])
    }
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await r.locator('[aria-pressed=true][data-probe]').getAttribute('data-probe'),'1')
   await r.locator('[data-view=derive]').click()
   const next=r.locator('[data-local=stepNext]')
   await next.click()
   await next.click()
   const mass=await r.locator('.picture svg rect').evaluateAll(rects=>rects.map(r=>r.height.baseVal.value/590))
   const ways=[1]
   for(let i=0;i<20;i++){
    ways.push(0)
    for(let j=i+1;j>0;j--)ways[j]+=ways[j-1]
   }
   assert.equal(mass.length,21)
   mass.forEach((v,i)=>assert(Math.abs(v-ways[i]/2**20)<1e-7))
   if(process.env.SHOTS)await r.locator('.picture').screenshot({path:process.env.SHOTS+'/step-chance'+width+'.jpg'})
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 252 simulations with fresh and training matches, focus, reset at',width)
  }
 }finally{await browser.close()}
})()
