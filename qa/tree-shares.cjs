const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-tree-based-methods.html')).href
const run=require('../src/content/isl/isl-8.cjs').lessons[2].run
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   p.setDefaultTimeout(8000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#impurity')
   const r=p.locator('#impurity')
   for(const n of [95,125,130,150]){
    const btn=r.locator('button[data-range="'+n+'"]')
    if(width<500)await btn.tap()
    else await btn.press('Enter')
    assert(await btn.evaluate(e=>document.activeElement===e))
    assert.equal(await btn.getAttribute('aria-pressed'),'true')
    assert.equal(await r.locator('.knob input').inputValue(),String(n))
    assert.equal(await r.locator('.classShare').evaluateAll(els=>els.flatMap(e=>e.getAnimations()).length),0)
   }
   const data=await r.evaluate(root=>{
    const q=s=>root.querySelector(s)
    const rows=[]
    root.querySelectorAll('.knob button').forEach((b,i)=>{
     b.click()
     for(let k=65;k<=160;k+=5){
      const slider=q('.knob input')
      slider.value=k
      slider.dispatchEvent(new Event('input'))
      rows.push([k,i,q('.splitCount').textContent,root.querySelectorAll('.picture .classPair b')[1].textContent,
       Array.from(root.querySelectorAll('.classShare'),e=>+e.getAttribute('width')),
       Array.from(root.querySelectorAll('.picture svg line'),e=>e.x1.baseVal.value),root.ownerDocument.documentElement.scrollWidth])
     }
    })
    return rows
   })
   assert.equal(data.length,60)
   for(const [price,i,label,errors,widths,lines,w] of data){
    const {parent,left,right}=run(price,i)
    const yes=left.positive,no=left.total-yes
    assert(label.includes(yes+' high vs '+no+' other'))
    assert(label.includes(yes>no?'correct '+yes+' misses and introduce '+no:'All 164'))
    assert.equal(errors,'164 → '+(164-Math.max(0,yes-no)))
    assert.deepEqual(lines,[238,238,238])
    assert.equal(widths.length,3)
    widths.forEach((v,k)=>assert(Math.abs(v-220*[parent,left,right][k].p)<1e-9))
    assert.equal(w,width)
   }
   await p.emulateMedia({reducedMotion:'no-preference'})
   const frames=await r.evaluate(root=>{
    root.querySelector('[data-range="125"]').click()
    return Array.from(root.querySelectorAll('.classShare'),e=>e.getAnimations().map(a=>a.effect.getKeyframes().map(k=>parseFloat(k.width))))
   })
   assert.deepEqual(frames.map(a=>a.length),[0,1,1])
   assert(frames[1][0][0]<110&&frames[1][0][1]>110)
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await r.locator('.knob input').inputValue(),'130')
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 60 price/share/error cases, fixed majority markers and both motion settings at',width)
  }
 }finally{await b.close()}
})()
