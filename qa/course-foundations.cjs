// Run after node build.cjs dist, or set COURSE_URL to the hosted chapter. Pass a chapter slug for the following chapters.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const chapter=process.argv[2]||'data-foundations'
const cases={
 'applied-ml':[115,['testing-on-future-days','choosing-a-distance','confounding','testing-on-future-days','confounding','prediction-and-inference']],
 'statistical-inference':[119,['prediction-and-inference', 'confidence-and-prediction-intervals', 'high-dimensional-data', 'confounding', 'bootstrap-sampling', 'testing-on-future-days']],
 'model-evaluation':[347,['cross-validation','bias-variance-and-noise','validation-split','decision-thresholds','logistic-regression','prediction-and-inference']],
 'trees-and-ensembles':[79,['impurity','random-forests-and-out-of-bag-error','boosting','boosting']],
 'unsupervised-learning':[313,['k-means','hierarchical-clustering','choosing-a-distance','k-means','principal-components','decision-thresholds']],
 'data-foundations':[134,['decision-thresholds','generalized-additive-models','choosing-a-distance','testing-on-future-days']],
 math:[1112,['multiple-regression','testing-on-future-days','testing-on-future-days','least-squares','bootstrap-sampling']],
 regression:[267,['least-squares','least-squares','validation-split','ridge-and-lasso']],
 classification:[197,['logistic-regression','bayes-error','quadratic-discriminant-analysis','kernel-trick']]
}
const [expectedCount,links]=cases[chapter]
const source={'applied-ml':'applied','statistical-inference':'stat','data-foundations':'foundations','unsupervised-learning':'groups','trees-and-ensembles':'models','model-evaluation':'evaluation'}[chapter]||chapter
const {examples,calculate,data}=require('../src/content/examples/mini-'+source+'.cjs')
const fmt=(n,d=2)=>+n.toFixed(d)
const pc=v=>fmt(v*100,1)+'%'
const tasks=examples({fmt,pc},calculate(data))
const related={applied:'decisions',groups:'structure',evaluation:'audit'}
if(related[source]){
 const m=require('../src/content/examples/mini-'+related[source]+'.cjs')
 Object.assign(tasks,m.examples({fmt,pc},m.calculate(m.data)))
}
const url=process.env.COURSE_URL||pathToFileURL(path.resolve('dist/course-'+chapter+'.html')).href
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
     await mini.locator('.miniRow button:first-of-type').click()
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
     await mini.locator('.miniRow button:first-of-type').click()
     assert.match(await answer.innerText(),/5 \/ 7/)
     assert.equal(await choices.first().getAttribute('aria-pressed'),'true')
    }
    if(id==='gradient-descent'){
     const rates=mini.locator('.miniChoices button')
     for(let r=0;r<task[9][1].length;r++){
      await rates.nth(r).press('Enter')
      await slider.press('Home')
      for(let step=0;step<=6;step++){
       const [,result,note]=compute(step,task[9][1][r])
       assert.equal(await mini.locator('[data-local=verdict]').innerText(),result)
       assert.equal(await mini.locator('[data-local=miniNote]').innerText(),note)
       await slider.press('ArrowRight')
      }
     }
    }
    if((source==='applied'||source==='stat'||chapter==='classification'||source==='groups'||source==='models'||source==='evaluation')&&task[9]){
     const choices=mini.locator('.miniChoices button')
     for(const [i,value] of task[9][1].entries()){
      await choices.nth(i).press('Enter')
      const outputs=await mini.evaluate(el=>{
       const input=el.querySelector('input')
       return Array.from({length:Math.round((input.max-input.min)/input.step)+1},(_,i)=>{
        input.value=Number(input.min)+i*input.step
        input.dispatchEvent(new Event('input'))
        return [input.valueAsNumber,el.querySelector('[data-local=verdict]').innerText]
       })
      })
      if(id==='k-means')assert.equal(outputs.length,value==='1 & 2'?9:3)
      for(const [v,result] of outputs)assert.equal(compute(v,value)[1],result)
     }
    }
    const buttons=mini.locator('.miniPredict button')
    const status=mini.locator('.miniPredict [role=status]')
    for(let i=0;i<2;i++){
     await buttons.nth(i).press('Enter')
     assert.equal(await slider.inputValue(),String(challenge[3]))
     assert.equal(await status.innerText(),(i===challenge[2]?'Right. ':'Look again. ')+challenge[4])
     assert.equal(await buttons.nth(i).getAttribute('aria-pressed'),'true')
     if(id==='k-means')assert.match(await mini.locator('[data-local=verdict]').innerText(),/1246.5/)
     if(id==='hierarchical-clustering')assert.match(await mini.locator('[data-local=verdict]').innerText(),/^3 groups/)
     if(id==='gaussian-mixtures')assert.match(await mini.locator('.mathStep').innerText(),/64.1%/)
     if(id==='pca-svd')assert.match(await mini.locator('[data-local=verdict]').innerText(),/9.9%/)
     if(id==='anomaly-detection')assert.match(await mini.locator('[data-local=verdict]').innerText(),/85%/)
     if(id==='cross-validation-and-tuning')assert.match(await mini.locator('[data-local=verdict]').innerText(),/line.*98 cars.*curve/)
     if(id==='bias-variance-and-learning-curves')assert.match(await mini.locator('.mathStep').first().innerText(),/0.11/)
     if(id==='regression-metrics')assert.match(await mini.locator('[data-local=verdict]').innerText(),/1.57.*1.70/)
     if(id==='thresholds-roc-and-precision-recall')assert.match(await mini.locator('[data-local=verdict]').innerText(),/104 alerts.*205/)
     if(id==='probability-calibration')assert.match(await mini.locator('[data-local=picture]').textContent(),/84.1%.*100%/)
     if(id==='forecasting')assert.match(await mini.locator('[data-local=verdict]').innerText(),/^A tie/)
     if(id==='ranking-recommendations')assert.match(await mini.locator('.mathStep').first().innerText(),/3 \/ 4 = 75%/)
     if(id==='causal-experiments')assert.match(await mini.locator('[data-local=miniNote]').innerText(),/Readers chose/)
     if(id==='deployment-drift')assert.match(await mini.locator('[data-local=verdict]').innerText(),/8%/)
     if(id==='off-policy-evaluation')assert.match(await mini.locator('.mathStep').last().innerText(),/Unknown/)
     if(id==='treatment-uplift')assert.match(await mini.locator('[data-local=verdict]').innerText(),/Stadium leads by \$1/)
     if(id==='randomized-experiments')assert.match(await mini.locator('.mathSum').innerText(),/90 . 9.*1,100 = 9%/)
     if(id==='decision-trees')assert.match(await mini.locator('.mathStep').innerText(),/164 → 164/)
     if(id==='random-forests')assert.match(await mini.locator('.mathStep').first().innerText(),/2 \/ 3/)
     if(id==='gradient-boosting')assert.match(await mini.locator('[data-local=picture]').textContent(),/Validation 0.165/)
     if(id==='model-interpretation')assert.match(await mini.locator('[data-local=verdict]').innerText(),/0.606/)
     if(id==='dbscan')assert.match(await mini.locator('.mathStep').innerText(),/4 · Core/)
     if(id==='logistic-regression')assert.match(await mini.locator('[data-local=verdict]').innerText(),/Skip/)
     if(id==='nearest-neighbors')assert.match(await mini.locator('[data-local=verdict]').innerText(),/Predict blue/)
     if(id==='gaussian-naive-bayes')assert.match(await mini.locator('[data-local=verdict]').innerText(),/49.21/)
     if(id==='kernel-svm')assert.match(await mini.locator('[data-local=picture]').textContent(),/Predict blue/)
     if(id==='uncertainty')assert.equal(await mini.locator('.again').innerText(),'141')
     if(id==='gradients')assert.match(await mini.locator('.mathSum').innerText(),/1 now → 0.25 next/)
     if(id==='gradient-descent')assert.equal(await mini.locator('.miniChoices [aria-pressed=true]').innerText(),'0.75')
     if(id==='polynomial-regression')assert.match(await mini.locator('.mathStep').innerText(),/6.51/)
     if(id==='linear-regression')assert.match(await mini.locator('[data-local=verdict]').innerText(),/5,334/)
     if(id==='ridge-and-lasso')assert.equal(await mini.locator('.weightCell span').filter({hasText:'Dropped'}).count(),2)
     await slider.press(challenge[3]===min?'End':'Home')
     assert.equal(await status.innerText(),'')
    }
    await mini.locator('.miniRow button:first-of-type').click()
    assert.equal(await slider.inputValue(),String(end))
    if(task[9])assert.equal(await mini.locator('.miniChoices [aria-pressed=true]').innerText(),String(task[9][2]??task[9][1][0]))
    if(id==='ranking-recommendations'||id==='off-policy-evaluation'){
     const course=await mini.locator('.rankSix li').evaluateAll(items=>items.map(li=>[li.children[0].innerText.slice(3).toLowerCase(),li.children[1].innerText]))
     await root.locator('[data-local=taskLink]').click()
     const map=root.frameLocator('iframe').locator('#ranking button')
     await map.nth(5).waitFor({state:'attached',timeout:30000})
     const live=await map.evaluateAll(items=>items.map(b=>[b.querySelector('span').textContent,b.querySelector('output').textContent]))
     if(id==='ranking-recommendations')assert.deepEqual(course,live)
     else assert.deepEqual(live.slice(0,2),[['violin','0.916'],['cello','0.862']])
     await root.locator('[data-local=leaveLab]').click()
    }
    await root.locator('.pairedLesson').click()
    await p.waitForURL(new RegExp('#'+links[index]+'$'))
    assert(await p.locator('#'+links[index]+' .picture').isVisible())
    index++
   }
   assert.equal(count,expectedCount)
   assert.deepEqual(errors,[])
   console.log('PASS',chapter,count,'slider settings, choices, keyboard, reset,',2*links.length,'prediction answers and',links.length,'ISL links at',width)
   await p.close()
  }
 }finally{await b.close()}
})()
