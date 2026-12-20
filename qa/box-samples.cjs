// Independent high-precision recreation of the fixed ten-coordinate samples.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-statistical-learning.html')).href
const samples=Array.from({length:20},(_,i)=>{
 let state=BigInt(i+1)
 return Array.from({length:1000},()=>Array.from({length:10},()=>{
  state=(1664525n*state+1013904223n)%(2n**32n)
  return (Number(state)+.5)/(2**32)
 }))
})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:768},reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(10000)
   p.setDefaultNavigationTimeout(40000)
   await p.goto(url+'#nearest-neighbors')
   const r=p.locator('#nearest-neighbors')
   const el=s=>r.locator(s)
   await el('.chartMath summary').press('Enter')
   const rows=await r.evaluate(root=>{
    const sliders=[...root.querySelectorAll('.knob input'),root.querySelector('.chartProbe')]
    const change=(i,v)=>{
     if(+sliders[i].value===v)return
     sliders[i].value=v
     sliders[i].dispatchEvent(new Event('input'))
    }
    const results=[]
    for(let seed=1;seed<=20;seed++){
     change(2,seed)
     for(let d=1;d<=10;d++){
      change(0,d)
      for(const width of seed===1?Array.from({length:19},(_,i)=>10+i*5):[20,65]){
       change(1,width)
       const groups=[0,1,2].map(i=>(root.querySelector('[data-pool="'+i+'"]')?.getAttribute('d').match(/M/g)||[]).length)
       const counts=Array.from(root.querySelectorAll('.chartMath tbody tr'),tr=>+tr.cells[2].textContent)
       results.push([seed,d,width,groups,counts])
      }
     }
    }
    return results
   })
   for(const [seed,d,pct,groups,counts] of rows){
    const low=(100-pct)/200,high=1-low
    let rows=samples[seed-1]
    const survivors=[1000]
    for(let j=0;j<d;j++){
     rows=rows.filter(r=>r[j]>=low&&r[j]<=high)
     survivors.push(rows.length)
    }
    assert.deepEqual(counts,survivors)
    const inside=counts[Math.min(d,2)]
    assert.deepEqual(groups,[1000-inside,inside-counts[d],counts[d]])
   }
   await el('[data-local=roomReset]').click()
   assert.equal(await el('.chartProbe').inputValue(),'1')
   assert.match(await el('.probeText').textContent(),/187 matches/)
   await el('.chartProbe').press('ArrowRight')
   assert.match(await el('.probeText').textContent(),/Sample 2 /)
   await el('.prediction button').last().click()
   assert.match(await el('.prediction p').innerText(),/^Right.*0.32/)
   await el('[data-view=derive]').click()
   const graphs=new Set()
   for(let i=0;i<3;i++){
    if(i)await el('[data-local=stepNext]').click()
    graphs.add(await el('svg.introPlot').innerHTML())
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
   assert.equal(graphs.size,3)
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS',rows.length,'simulated samples and rendered subsets, 20 seeds, math and reset at',width)
  }
 }finally{await browser.close()}
})()
