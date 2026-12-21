const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-tree-based-methods.html')).href
const run=require('../src/content/isl/isl-8.cjs').lessons[1].run
const cash=v=>'$'+v.toFixed(1)+'k'
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const page=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   page.setDefaultTimeout(8000)
   page.setDefaultNavigationTimeout(40000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(url+'#pruning')
   const r=page.locator('#pruning')
   for(const n of [0,9,10,24,93]){
    const btn=r.locator('button[data-range="'+n+'"]')
    if(width<500)await btn.tap()
    else await btn.press('Enter')
    assert(await btn.evaluate(e=>document.activeElement===e))
    assert.equal(await btn.getAttribute('aria-pressed'),'true')
    assert.equal(await r.locator('.knob input').inputValue(),String(n))
    if(process.env.SHOTS&&n===10)await r.locator('.picture').screenshot({path:process.env.SHOTS+'/step-cut'+width+'.jpg'})
   }
   const cases=await r.evaluate(root=>{
    const q=s=>root.querySelector(s)
    const rows=[]
    root.querySelectorAll('.knob button').forEach((b,player)=>{
     b.click()
     for(let k=0;k<=100;k++){
      const slider=q('.knob input')
      slider.value=k
      slider.dispatchEvent(new Event('input'))
      rows.push([k,player,q('.readout strong').textContent,q('.pruneRoute').innerText,
       q('.pruneRoute + .chartNote').textContent,
       Array.from(root.querySelectorAll('.picture .classPair b'),b=>b.textContent),
       root.ownerDocument.documentElement.scrollWidth])
     }
    })
    return rows
   })
   assert.equal(cases.length,404)
   for(const [k,p,size,route,reason,charge,w] of cases){
    const {best,leaf}=run(k,p)
    const n=k<10?4:k<24?3:k<93?2:1
    assert.equal(w,width)
    assert.equal(size,n+(n===1?' leaf':' leaves'))
    const expected=[[263,263,263,263],[90,90,173,173],[90,90,90,83],[2,88,90,83]][n-1][p]
    assert(route.includes(expected+' players · '+cash(leaf.pay)))
    assert.equal(leaf.n,expected)
    if(expected!==[2,88,90,83][p])assert(route.includes('Before · '+[2,88,90,83][p]+' players'))
    assert(reason.includes(n>=3?'9.34':n===2?'23.73':'92.1'))
    assert(reason.includes(k>=10?'remove it':'keep it'))
    assert(charge[0].endsWith('+ '+k+' × '+n))
    assert.equal(Number(charge[1]),Number((best.rss+n*k).toFixed(2)))
   }
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await r.locator('.readout strong').textContent(),'4 leaves')
   assert.deepEqual(errors,[])
   await page.close()
   console.log('PASS 404 cost and route comparisons, transition points, preset focus and reset at',width)
  }
 }finally{await b.close()}
})()
