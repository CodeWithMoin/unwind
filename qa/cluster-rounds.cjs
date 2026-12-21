const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-unsupervised-learning.html')).href
const {lessons}=require('../isl-10.cjs')
async function checkRounds(page,width){
 const r=page.locator('#k-means')
 const states=await r.evaluate(root=>{
  const q=s=>root.querySelector(s)
  const rows=[]
  const set=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))}
  for(let i=0;i<3;i++){
   root.querySelectorAll('.modeChoices button')[i].click()
   for(let n=1;n<=4;n++){
    set(q('.knob input'),n)
    const probe=q('.chartProbe')
    for(let t=1;t<=Number(probe.max);t++){
     set(probe,t)
     rows.push([i,n,t,q('.round b').textContent,q('.classPair b').textContent,q('.blueText').textContent,q('.kmAction').textContent,q('.chartNote').textContent])
    }
   }
  }
  return rows
 })
 assert.equal(states.length,36)
 const shown=n=>Number(n.toFixed(1))+''
 for(const [i,n,t,label,change,blue,action,low] of states){
  const {rounds,minimum}=lessons[2].run(i,n)
  const j=Math.floor((t-1)/2),move=t%2===0
  const {groups,before,after,stable}=rounds[j]
  const current=move?after:before
  const prior=move?before:j?rounds[j-1].after:null
  assert.equal(label,'Round '+(j+1)+' · '+(move?stable?'Settled':'Move centers':'Assign dots'))
  assert.equal(change,prior===null?shown(current):shown(prior)+' → '+shown(current))
  assert.equal(blue,'Blue · '+groups.flatMap((g,q)=>g===0?[q+1]:[]).join(', '))
  if(!move&&j)assert.equal(action,'Changed sides · '+groups.flatMap((g,q)=>rounds[j-1].groups[q]===g?[]:[q+1]).join(', '))
  assert(low.includes(current-minimum<1e-7?'Best of 127':shown(current-minimum)+' above best'))
 }
 await r.locator('[data-local=roomReset]').click()
 const slider=r.locator('.chartProbe')
 await slider.press('Home')
 assert.match(await r.locator('.round b').innerText(),/Assign dots/)
 await slider.press('ArrowRight')
 assert.equal(await slider.inputValue(),'2')
 const next=r.locator('[data-move="1"]')
 if(width<500)await next.tap()
 else await next.press('Space')
 assert.equal(await slider.inputValue(),'3')
 assert.equal(await r.locator('.kmAction').innerText(),'Changed sides · 2, 8')
 await slider.press('End')
 assert.match(await r.locator('.chartNote').innerText(),/Best of 127/)
 await r.locator('.modeChoices button').nth(1).click()
 assert.equal(await slider.inputValue(),'2')
 assert.match(await r.locator('.chartNote').innerText(),/1028.7 above best/)
 assert.match(await r.locator('.chartMath').textContent(),/217.82.*\{4, 5\}/)
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const page=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(6500)
   page.setDefaultNavigationTimeout(40000)
   await page.goto(url+'#k-means')
   await checkRounds(page,width)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   assert.deepEqual(errors,[])
   await page.close()
   console.log('PASS 36 K-means frames, error comparison, membership switches and scrubbing at',width)
  }
 }finally{await b.close()}
})()
