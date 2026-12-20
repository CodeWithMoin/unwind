// Run offline on a built copy or set SITE_URL for a deployed site.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const local=require('node:path').resolve(process.argv[2]||'dist','trees.html')
const url=process.env.SITE_URL?new URL('trees',process.env.SITE_URL).href:require('node:url').pathToFileURL(local).href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const [width,height] of [[1366,768],[390,844],[320,640]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,reducedMotion:'reduce'})
   page.setDefaultTimeout(10000)
   page.setDefaultNavigationTimeout(40000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   const next=()=>page.click('#walkNext')
   const result=()=>page.innerText('#walkResult')
   const active=()=>page.innerText('.walkScores tr[aria-current=true]')
   const check=()=>page.evaluate(()=>document.documentElement.scrollWidth===innerWidth)
   await page.goto(url+'#guide-1')
   assert.match(await active(),/below.*26 A · 70 B.*B/)
   await page.click('#walkTools button:last-child')
   assert.match(await active(),/above.*46 A · 2 B.*A/)
   assert(await check())
   await next()
   const depths=await page.evaluate(()=>Array.from({length:10},(_,i)=>{
    const el=document.querySelector('#walkSlider')
    el.value=i+1;el.dispatchEvent(new Event('input'))
    const stats=Array.from(document.querySelectorAll('.walkStats strong'),n=>n.textContent)
    return [...stats,document.querySelector('#walkResult p').textContent]
   }))
   assert.deepEqual(depths[4].slice(0,2),['98.6%','88.5%'])
   assert.deepEqual(depths[6].slice(0,2),['100.0%','86.5%'])
   assert.match(depths[6][2],/6 of 7.*1 training dot/)
   assert(await check())
   await next()
   assert.match(await result(),/1 A and 0 B. It predicts A/)
   assert.deepEqual(await page.locator('.walkScores td').allTextContents(),['100.0%','86.5%','96.5%','92.7%'])
   await page.click('#walkTools button:last-child')
   assert.match(await result(),/1 A and 4 B. It predicts B/)
   assert(await check())
   // Compare the displayed leaf counts with an independent grouping by leaf identity.
   const checked=await page.evaluate(()=>{
    let checked=0
    for(const button of document.querySelectorAll('#walkTools button')){
     button.click()
     const leaf=p=>{
      let t=model.roots[0]
      while(t.feature)t=p[t.feature]<=t.cut?t.left:t.right
      return t
     }
     const groups=new Map()
     for(const p of points.train){
      const t=leaf(p)
      if(!groups.has(t))groups.set(t,[0,0])
      groups.get(t)[p.c]++
     }
     const stats=document.querySelector('#walkResult p')
     const result=()=>document.querySelector('#walkResult p').textContent
     const start=points.test.findIndex(t=>Math.abs(t.x+.17294940029309624)<1e-9)
     if(start===-1||!stats)throw Error('No selected example')
     for(let i=0;i<points.test.length;i++){
      const p=points.test[(start+i)%points.test.length],[a,b]=groups.get(leaf(p))
      if(!result().includes(a+' A and '+b+' B. It predicts '+(b>=a?'B':'A')))throw Error(i+' '+result())
      if(a+b<model.params.leaf)throw Error('Tiny leaf')
      checked++
      plots.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))
     }
    }
    return checked
   })
   assert.equal(checked,192)
   await next()
   assert.match(await result(),/0 \+ 1 \+ 0.*0.333/)
   const counts=await page.evaluate(()=>Array.from({length:16},(_,i)=>{
    const el=document.querySelector('#walkSlider')
    el.value=2*i+1;el.dispatchEvent(new Event('input'))
    const shares=Array.from(document.querySelectorAll('.forestBars i'),el=>parseFloat(el.style.getPropertyValue('--share'))/100)
    const average=shares.reduce((a,b)=>a+b,0)/shares.length
    if(Math.abs(average-model.predict(probe.x,probe.y))>1e-10)throw Error('Average mismatch')
    if(document.querySelector('.walkStats strong').textContent!==average.toFixed(3))throw Error('Incorrect displayed average')
    return shares.length
   }))
   assert.deepEqual(counts,Array.from({length:16},(_,i)=>i*2+1))
   const before=await result()
   await page.locator('#chart').click({position:{x:96,y:95}})
   assert.notEqual(await result(),before)
   assert(await check())
   assert.deepEqual(errors,[])
   console.log(width,'two split branches, ten depths, 192 leaf counts and 16 forest means passed')
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
