// Only an explicit notebook save should retain text after a page reload.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const url=process.env.SITE_URL?new URL('interview',process.env.SITE_URL).href:pathToFileURL(path.resolve('dist/interview.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const [width,height] of [[1366,768],[390,844],[320,568]]){
   const p=await b.newPage({viewport:{width,height},reducedMotion:width===390?'no-preference':'reduce'})
   p.setDefaultTimeout(10000)
   p.setDefaultNavigationTimeout(35000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const q=s=>p.locator(s),input=q('#currentQ textarea'),first='Does the mean answer this?\n<example> & >',second='What is our loss?'
   const pick=async id=>{
    await q('.questionIndex summary').click()
    await q('.questionIndex a[href="#'+id+'"]').press('Enter')
   }
   await p.goto(url+'#frame-the-problem')
   await input.fill(first)
   await q('#skipQ').press('Enter')
   assert.equal(await input.inputValue(),'')
   await input.fill(second)
   await q('#previousQ').click()
   assert.equal(await input.inputValue(),first)
   await q('#focusSet').selectOption('1')
   assert.equal(await input.inputValue(),'')
   await q('#randomize').click()
   await pick('center-and-spread')
   assert.equal(await input.inputValue(),second)
   await input.fill('')
   await pick('frame-the-problem')
   assert.equal(await input.inputValue(),first)
   await q('#currentQ .primary').press('Enter')
   const view=await p.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect()
    return {active:document.activeElement.tagName,answer:rect('#currentQ h3 + p').top,
     top:rect('#currentQ h3').top,mast:rect('#mast').bottom,overflow:document.documentElement.scrollWidth>innerWidth}
   })
   assert.equal(view.active,'H3')
   assert(view.top>=view.mast-1&&view.answer<height-85&&!view.overflow,JSON.stringify(view))
   await q('.selfRow button').first().click()
   assert.equal(await input.inputValue(),'')
   await q('#focusSet').selectOption('review')
   assert.equal(await input.inputValue(),first)
   assert.equal(await p.evaluate(text=>[localStorage,sessionStorage].some(s=>JSON.stringify(s).includes(text)),first.split('\n')[0]),false)
   await p.reload()
   assert.equal(await input.inputValue(),'')
   assert.deepEqual(errors,[])
   console.log('PASS private drafts, Back, clear, shuffle, filters, index, review and visible answer',width)
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
