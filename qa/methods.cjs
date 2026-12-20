const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const base=process.env.SITE_URL||require('node:url').pathToFileURL(path.resolve(process.argv[2]||'dist')+'/').href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({reducedMotion:'reduce'})
 p.setDefaultTimeout(6500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 for(const id of ['regression','classification','trees','clustering']){
  await p.goto(base+id+'.html')
  for(const width of [320,390,812,861,1024,1366]){
   await p.setViewportSize({width,height:768})
   await p.evaluate(()=>window.scrollTo(0,0))
   const first=p.locator('#method input').first()
   await first.click()
   const start=await first.boundingBox()
   await p.keyboard.press('ArrowRight')
   assert.equal(await p.locator('#method input').nth(1).isChecked(),true)
   const after=await first.boundingBox()
   const bounds=await p.locator('#method').evaluate(el=>[el.scrollWidth-el.clientWidth,document.documentElement.scrollWidth-innerWidth])
   assert(Math.max(...bounds)<2,id+' '+width+' '+bounds)
   assert(Math.abs(after.y-start.y)<2,id+' '+width+' shifted '+(after.y-start.y))
   await p.keyboard.press('ArrowLeft')
   assert(await first.isChecked())
   if(process.env.UNWIND_SHOTS&&id==='regression'&&[320,812,1366].includes(width)){
    if(width===812)await p.evaluate(()=>window.scrollBy(0,180))
    await p.screenshot({path:path.join(process.env.UNWIND_SHOTS,'method-'+width+'.jpg'),quality:88})
   }
  }
  console.log(id,'PASS')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
