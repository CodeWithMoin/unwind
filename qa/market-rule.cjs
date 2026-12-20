// Counts independently grouped from ISLR::Smarket[Year < 2005,] using Lag1 > 0 and Direction.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.INTRO_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-introduction.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(9000)
   p.setDefaultNavigationTimeout(40000)
   await p.goto(url+'#market-classification')
   const r=p.locator('#market-classification')
   const el=s=>r.locator(s)
   await el('.chartMath summary').press('Enter')
   const results=await r.evaluate(root=>{
    const q=s=>root.querySelector(s)
    const range=q('.knob input'),result=[]
    for(const rose of [0,1]){
     root.querySelectorAll('.modeChoices button')[rose].click()
     for(let c=40;c<=60;c++){
      range.value=c
      range.dispatchEvent(new Event('input'))
      const read=s=>q(s).textContent
      const [up,down]=root.querySelectorAll('.prediction button')
      const prompt=read('.prediction span')
      const selected=read('.marketRow.selected b')
      const correct=read('.chartMath p:last-child')
      const share=read('.readout')
      down.click()
      if(q('.cutMark').getAnimations().length)throw Error('motion should be reduced')
      const first=read('.prediction p')
      up.click()
      result.push({rose,c,selected,correct,prompt,share,first,second:read('.prediction p'),target:+range.value})
     }
    }
    return result
   })
   for(const {rose,c,selected,correct,prompt,share,first,second,target} of results){
    const n=c<=47?507:c<=54?534:491
    const goesUp=c<=(rose?47:54)
    assert.equal(selected,rose?'Up yesterday':'Down or flat yesterday')
    assert(correct.includes(n+' correct out of 998'),correct)
    assert.equal(share,'Past Up share · '+(rose?'47.3':'54.4')+'%Guess '+(goesUp?'Up':'Down'))
    assert.equal(target,goesUp?55:45)
    assert(prompt.includes('to '+target+'%'))
    assert.equal(first.startsWith('Right.'),goesUp)
    assert.equal(second.startsWith('Right.'),!goesUp)
   }
   await el('[data-local=roomReset]').click()
   assert.equal(await el('.prediction p').textContent(),'')
   assert.equal(await el('.knob input').inputValue(),'50')
   await p.emulateMedia({reducedMotion:'no-preference'})
   await el('.prediction button').last().press('Enter')
   assert.match(await el('.prediction p').innerText(),/Right.*54.4%.*55%/)
   assert(await el('.cutMark').evaluate(e=>e.getAnimations().length===1))
   await el('.knob input').press('ArrowLeft')
   assert.equal(await el('.prediction p').textContent(),'')
   assert.equal(await el('.knob input').inputValue(),'54')
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   assert.deepEqual(errors,[])
   console.log('PASS 42 cases, 84 predictions, both groups, training accuracy, motion and interruption at',width)
   await p.close()
  }
 }finally{await browser.close()}
})()
