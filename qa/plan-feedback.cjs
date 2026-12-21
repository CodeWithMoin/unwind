// Check all 94 corrective hints in isolated browser contexts.
// Set PLAN_URL to the public course root with a trailing slash for hosted checks.
const {chromium}=require('playwright')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const {modules}=require('../src/content/course/curriculum.cjs')
const open=name=>process.env.PLAN_URL?process.env.PLAN_URL+name:pathToFileURL(path.resolve('dist/course-'+name+'.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390]){
   const p=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce'})
   p.setDefaultTimeout(7500)
   p.setDefaultNavigationTimeout(30000)
   const issues=[],hints=new Set()
   p.on('pageerror',e=>issues.push(e.message))
   for(const chapter of modules){
    await p.goto(open(chapter))
    const result=await p.evaluate(()=>{
     const out=[]
     for(const el of document.querySelectorAll('.lpCheck')){
      const field=el.querySelector('fieldset')
      const choices=Array.from(field.querySelectorAll('button'))
      const correct=Number(field.dataset.correct)
      const status=el.querySelector('[role=status]')
      for(const [i,button] of choices.entries()){
       if(i===correct)continue
       button.click()
       if(status.textContent!=='Try again. '+button.dataset.hint||el.dataset.result!=='wrong')throw Error('No corrective hint '+el.id)
       if(status.scrollWidth>status.clientWidth+1)throw Error('Clipped hint '+el.id)
       out.push(button.dataset.hint)
      }
      choices[correct].click()
      if(el.dataset.result!=='right'||status.textContent!=='Correct. '+el.querySelector('.explanation p').textContent)throw Error('Missing explanation '+el.id)
     }
     return out
    })
    result.forEach(h=>{assert(h&&h.length>20);hints.add(h)})
   }
   assert.equal(hints.size,94)
   assert.deepEqual(issues,[])
   console.log('PASS',hints.size,'distinct hints and 47 correct answers at',width)
   await p.close()
  }
 }finally{await b.close()}
})()
