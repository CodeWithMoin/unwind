const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-nonlinear-models.html')).href
const run=require('../isl-7.cjs').lessons[1].run
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   p.setDefaultTimeout(10000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#regression-splines')
   const r=p.locator('#regression-splines')
   const go=async b=>width<500?b.tap():b.press('Enter')
   for(let order=0;order<3;order++){
    const btn=r.locator('button[data-probe="'+order+'"]')
    await go(btn)
    assert(await btn.evaluate(e=>document.activeElement===e))
    const data=await r.evaluate(root=>{
     const out=[]
     const q=s=>root.querySelector(s)
     const [knots,rules]=Array.from(root.querySelectorAll('.knob'),k=>Array.from(k.querySelectorAll('button')))
     for(const [i,knot] of knots.entries()){
      knot.click()
      for(const [j,rule] of rules.entries()){
       rule.click()
       const vals=Array.from(root.querySelectorAll('.picture .classPair b'),e=>e.textContent)
       const paths=Array.from(root.querySelectorAll('.picture polyline'),e=>Array.from(e.points,m=>[m.x,m.y]))
       out.push([i,j,q('.readout strong').textContent,vals,paths,root.ownerDocument.documentElement.scrollWidth])
      }
     }
     return out
    })
    assert.equal(data.length,16)
    for(const [i,j,label,vals,paths,w] of data){
     const {left,right}=run(i,j)
     assert.equal(label,j>order?'Same':'Different')
     assert.equal(w,width)
     assert.deepEqual(vals.map(t=>t.startsWith('Same')),[j>=1,j>=2,j>=3])
     const [low,high]=[[90,124],[-2,4],[-.9,.3]][order]
     assert.equal(paths.length,2)
     for(const [side,points] of paths.entries()){
      const coeff=side?right:left
      assert.equal(points.length,49)
      for(const [pos,[x,y]] of points.entries()){
       assert(y>=24&&y<=150&&x>=40&&x<=328)
       assert.equal(x,184+(side?3:-3)*pos)
       const t=(x-184)/180
       const v=coeff.reduce((sum,b,k)=>k<order?sum:sum+b*t**(k-order)*(order===0?1:order===1?k/10:k*(k-1)/100),0)
       assert(Math.abs(v-(low+(150-y)*(high-low)/126))<1e-5)
      }
     }
    }
    if(process.env.SHOTS){
     await go(r.locator('.knob').nth(0).locator('button').nth(2))
     await go(r.locator('.knob').nth(1).locator('button').nth(order))
     await r.locator('.picture').screenshot({path:process.env.SHOTS+'/step-join'+order+'w'+width+'.jpg'})
    }
   }
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await r.locator('.joinPicks [aria-pressed=true]').textContent(),'Pay')
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 48 Wage spline views and 4,704 plot coordinates plus focus and reset at',width)
  }
 }finally{await browser.close()}
})()
