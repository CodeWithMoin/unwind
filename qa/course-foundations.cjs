// Run after node build.cjs dist, or set COURSE_URL to the hosted chapter. Pass math for chapter 2.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const math=process.argv[2]==='math'
const {examples,calculate,data}=require(math?'../mini-math.cjs':'../mini-foundations.cjs')
const fmt=(n,d=2)=>+n.toFixed(d)
const pc=v=>fmt(v*100,1)+'%'
const tasks=examples({fmt,pc},calculate(data))
const url=process.env.COURSE_URL||pathToFileURL(path.resolve(math?'dist/course-math.html':'dist/course-data-foundations.html')).href
const links=math?['multiple-regression','testing-on-future-days','testing-on-future-days','least-squares','bootstrap-sampling']:['decision-thresholds','generalized-additive-models','choosing-a-distance','testing-on-future-days']
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const p=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce'})
   p.setDefaultTimeout(7000)
   p.setDefaultNavigationTimeout(30000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   let count=0,index=0
   for(const [id,task] of Object.entries(tasks)){
    const [label,min,max,step,start,end,unit,compute,challenge]=task
    await p.goto(url+'#'+id)
    const root=p.locator('#'+id)
    const mini=root.locator('[data-local=mini]')
    const slider=mini.locator('input')
    const states=await mini.evaluate(el=>{
     const q=s=>el.querySelector(s)
     const input=q('input'),samples=[]
     const span=Math.round((input.max-input.min)/input.step)
     for(let i=0;i<=span;i++){
      const n=+(Number(input.min)+i*input.step).toFixed(6)
      input.value=n
      input.dispatchEvent(new Event('input'))
      if(el.scrollWidth>el.clientWidth||document.documentElement.scrollWidth>innerWidth)throw Error(el.id+' overflow at '+n)
      const body=q('[data-local=picture]')
      if(/NaN|Infinity|undefined/.test(body.innerHTML))throw Error('Invalid label at '+n)
      samples.push([n,q('[data-local=verdict]').innerText,q('[data-local=miniNote]').innerText,
       input.getAttribute('aria-valuetext'),Array.from(body.querySelectorAll('i[style*=width]')).map(i=>Number.parseFloat(i.style.width))])
     }
     return samples
    })
    assert.equal(states.length,Math.round((max-min)/step)+1)
    for(const [v,text,note,aria,bars] of states){
     const [,result,help]=compute(v)
     assert.equal(text,result)
     assert.equal(note,help)
     assert.equal(aria,(typeof unit==='function'?unit(v):v+unit)+'. '+result)
     assert(bars.every(w=>Number.isFinite(w)&&w>=0&&w<=100))
     if(id==='conditional-probability'){
      if(v>=95)assert.match(text,/dividing by zero/)
      if(v===20)assert(Math.abs(bars[1]-100*49/104)<.001)
     }
     if(id==='prepare-features'){
      assert.equal(bars[0]<bars[1],v>0)
      assert(bars[2]<bars[3])
     }
    }
    count+=states.length
    if(id==='likelihood'){
     const choices=mini.locator('.miniChoices button')
     await mini.locator('.miniRow button').click()
     const answer=mini.locator('.mathSum')
     assert.match(await answer.innerText(),/5 \/ 7/)
     await choices.nth(1).press('Enter')
     assert.match(await answer.innerText(),/13 \/ 23/)
     await slider.press('Home')
     for(let day=0;day<=8;day++){
      const expected=calculate(data).likelihood(day,10)
      assert.match(await answer.innerText(),new RegExp((expected.down+10)+' / '+(day+20)))
      await slider.press('ArrowRight')
     }
     await mini.locator('.miniRow button').click()
     assert.match(await answer.innerText(),/5 \/ 7/)
     assert.equal(await choices.first().getAttribute('aria-pressed'),'true')
    }
    const buttons=mini.locator('.miniPredict button')
    const status=mini.locator('.miniPredict [role=status]')
    for(let i=0;i<2;i++){
     await buttons.nth(i).press('Enter')
     assert.equal(await slider.inputValue(),String(challenge[3]))
     assert.equal(await status.innerText(),(i===challenge[2]?'Right. ':'Look again. ')+challenge[4])
     assert.equal(await buttons.nth(i).getAttribute('aria-pressed'),'true')
     await slider.press('Home')
     assert.equal(await status.innerText(),'')
    }
    await mini.locator('.miniRow button').click()
    assert.equal(await slider.inputValue(),String(end))
    await root.locator('.pairedLesson').click()
    await p.waitForURL(new RegExp('#'+links[index]+'$'))
    assert(await p.locator('#'+links[index]+' .picture').isVisible())
    index++
   }
   assert.equal(count,math?1112:134)
   assert.deepEqual(errors,[])
   console.log('PASS',count,math?'settings, 2 priors, highlighted repeat, 10 prediction answers, keyboard, reset and 5 ISL links at':'settings, unit invariance, no-alert precision, 8 prediction answers, keyboard, reset and 4 ISL links at',width)
   await p.close()
  }
 }finally{await b.close()}
})()
