const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
const base=pathToFileURL(path.resolve(process.argv[2]||'dist')+'/').href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:390,height:850}})
  const errors=[]
  p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
  p.setDefaultTimeout(5000)
  await p.route('**/bert.js',r=>r.abort())
  await p.goto(base+'attention.html')
  assert.match(await p.innerText('#modelLoading'),/Could not load/)
  await p.click('#modelLoading a')
  assert(await p.isVisible('#notes'))
  await p.unroute('**/bert.js')
  for(const topic of ['attention','learning']){
   await p.goto(base+topic+'.html')
   await p.click('.navlab summary')
   await p.click('[data-find]')
   await p.fill('#findtext','why is my model overfitting')
   await p.keyboard.press('Enter')
   await p.waitForURL('**/overfitting.html')
  }
  await p.route('**/glove.js',r=>r.abort())
  await p.goto(base+'embeddings.html')
  assert.match(await p.innerText('#report'),/Could not load/)
  assert(await p.isDisabled('#recording'))
  await p.unroute('**/glove.js')
  await p.reload()
  await p.click('.checkin button:nth-child(2)')
  await p.click('.checkin a')
  await p.waitForFunction(()=>document.querySelector('#report').textContent.includes('0.774')&&scrollY<5)
  await p.goto(base+'index.html')
  await p.click('#stars',{position:{x:190,y:120}})
  console.log('Errors',errors)
  assert.equal(errors.length,0)
  console.log('PASS model load fallback, phone search and embedding prediction link')
 }finally{await b.close()}
})()
