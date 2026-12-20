const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-statistical-learning.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:768},reducedMotion:'reduce'})
   p.setDefaultTimeout(10000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#bayes-error')
   const r=p.locator('#bayes-error')
   const el=s=>r.locator(s)
   await el('.chartMath summary').press('Enter')
   const rows=await r.evaluate(root=>{
    const q=s=>root.querySelector(s)
    const inputs=root.querySelectorAll('.knob input')
    const change=(j,v)=>{inputs[j].value=v;inputs[j].dispatchEvent(new Event('input'))}
    const rows=[]
    for(let x=0;x<=10;x++){
     change(0,x)
     for(let k=1;k<=11;k+=2){
      change(1,k)
      const widths=Array.from(root.querySelectorAll('.voteShare'),r=>r.firstChild.getBoundingClientRect().width/r.getBoundingClientRect().width)
      rows.push([x,k,widths,Array.from(root.querySelectorAll('.scorePair b'),e=>parseInt(e.textContent)),
       q('.readout strong').textContent,q('.chartMath p:last-child').textContent])
     }
    }
    return rows
   })
   for(const [x,k,[vote,chance],risk,guess,example] of rows){
    const nearest=[x]
    for(let i=1;nearest.length<k;i++){
     if(x-i>=0)nearest.push(x-i)
     if(x+i<=10)nearest.push(x+i)
    }
    const count=nearest.slice(0,k).filter(i=>[2,5,7,8,10].includes(i)).length
    const prob=10+8*x,minimum=Math.min(prob,100-prob)
    const misses=count*2>k?100-prob:prob
    assert(Math.abs(vote-count/k)<.001&&Math.abs(chance-prob/100)<.001)
    assert.deepEqual(risk,[misses,minimum])
    assert.equal(guess,count*2>k?'Blue':'Orange')
    assert(example.includes(misses===minimum?'already reaches':(misses-minimum)+' extra'))
   }
   await el('[data-local=roomReset]').click()
   await el('.prediction button').last().click()
   assert.match(await el('.prediction p').innerText(),/^Right.*58%/)
   await el('[data-view=derive]').click()
   const graphs=new Set()
   for(let part=0;part<3;part++){
    if(part)await el('[data-local=stepNext]').click()
    graphs.add(await el('svg.introPlot').innerHTML())
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   }
   assert.equal(graphs.size,3)
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS 66 pairs of rendered vote shares and probabilities, both risks, math and feedback at',width)
  }
 }finally{await browser.close()}
})()
