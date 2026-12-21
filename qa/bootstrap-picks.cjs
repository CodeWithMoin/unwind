const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-resampling.html')).href
const run=require('../src/content/isl/isl-5.cjs').lessons[3].run
// Inclusion-exclusion counts ordered samples using exactly k distinct IDs.
function choose(n,k){
 let value=1n
 for(let i=1;i<=k;i++)value=value*BigInt(n+1-i)/BigInt(i)
 return value
}
for(let n=2;n<=30;n++){
 const {prob}=run(n,0)
 let mass=0n
 for(let k=1;k<=n;k++){
  let onto=0n
  for(let j=0;j<=k;j++)onto+=(-1n)**BigInt(k-j)*choose(k,j)*BigInt(j)**BigInt(n)
  const count=choose(n,k)*onto
  assert(Math.abs(Number(count)/n**n-prob[k])<1e-13)
  mass+=count
 }
 assert.equal(mass,BigInt(n)**BigInt(n))
}
console.log('PASS exact distinct-count probabilities for all 29 table sizes')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await b.newPage({viewport:{width,height:820},reducedMotion:'no-preference'})
   p.setDefaultTimeout(15000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#bootstrap-sampling')
   const r=p.locator('#bootstrap-sampling')
   await r.locator('.picture').evaluate(e=>e.scrollIntoView({block:'center'}))
   await r.locator('.drawnRow').nth(2).waitFor()
   await r.locator('.playMap').press('Enter')
   assert.equal(await r.locator('.drawnRow').count(),3)
   await r.locator('[data-move="1"]').press('Enter')
   assert.equal(await r.locator('.drawnRow').count(),4)
   assert.equal(await r.locator('.readout strong').innerText(),'3 of 6')
   assert.match(await r.locator('[data-local=readingResult]').innerText(),/came up again/)
   await p.waitForTimeout(1150)
   assert.equal(await r.locator('.drawnRow').count(),4)
   await p.emulateMedia({reducedMotion:'reduce'})
   const data=await r.evaluate(el=>{
    const q=s=>el.querySelector(s)
    const sets=[]
    for(const button of el.querySelectorAll('.modeChoices button')){
     button.click()
     for(let n=2;n<=30;n++){
      const range=q('.knob input')
      range.value=n
      range.dispatchEvent(new Event('input'))
      const frames=[]
      for(let m=n;m>=0;m--){
       if(el.querySelectorAll('.originalRow').length!==n)throw Error('Original row removed')
       if(el.querySelectorAll('.drawnRow').length!==m)throw Error('Wrong number of copies')
       const rows=Array.from(el.querySelectorAll('.drawnRow text'),t=>+t.textContent)
       if(q('.newCopy')?.getAnimations().length)throw Error('Unexpected motion')
       frames.push([rows,q('.readout strong').textContent,...Array.from(el.querySelectorAll('.picture .classPair b'),e=>+e.textContent)])
       q('[data-move="-1"]').click()
      }
      sets.push(frames)
     }
    }
    return sets
   })
   let count=0
   for(const [i,frames] of data.entries()){
    const n=i%29+2
    const ids=run(n,Math.floor(i/29)).ids
    for(const [j,[rows,label,avg,missing]] of frames.entries()){
     const picks=n-j
     assert.deepEqual(rows,ids.slice(0,picks))
     const size=new Set(rows).size
     assert.equal(label,size+' of '+n)
     assert.equal(missing,n-size)
     assert(Math.abs(avg-n*(1-(1-1/n)**picks))<=.005001)
     count++
    }
   }
   assert.equal(count,1479)
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await r.locator('.readout strong').innerText(),'4 of 6')
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 1479 frames, copies, distinct and missing counts, pause, reduced motion, reset at',width)
  }
 }finally{await b.close()}
})()
