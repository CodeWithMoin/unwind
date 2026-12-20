const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path')
const base=pathToFileURL(path.resolve(process.argv[2]||'dist')+'/').href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({reducedMotion:'reduce'})
 p.setDefaultTimeout(4000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 for(const width of [320,375,500,640,745,768,850,900,1065,1360]){
  await p.setViewportSize({width,height:width<600?700:845})
  for(const id of ['index','trees','regression','embeddings']){
   await p.goto(base+id+'.html')
   const rect=await p.evaluate(()=>{
    const a=document.querySelector('#toolbar,#mast')
    return [a.offsetHeight,a.scrollWidth-a.offsetWidth,getComputedStyle(a).borderBottomWidth]
   })
   assert(rect[0]<=86&&rect[1]<2&&rect[2]==='0px',id+' @ '+width+' bar '+rect)
   const picker=p.locator('details.jump summary')
   await picker.press('Enter')
   const m=await p.locator('.jumpList').boundingBox()
   assert(m&&m.x>=0&&m.x+m.width<=width+1,id+' @ '+width+' '+JSON.stringify(m))
   await p.keyboard.press('ArrowDown')
   assert(await p.evaluate(()=>document.activeElement.closest('.jumpList')!==null))
   await p.keyboard.press('Escape')
   assert.equal(await picker.evaluate(el=>el===document.activeElement),true)
   if(id==='trees'){
    await picker.click()
    await p.click('.jumpGrid a[href*="classification"]')
    await p.waitForURL('**/classification.html')
    if(width<=500){
     await p.click('details.jump summary');await p.click('.mobileSearch')
    }else await p.click('.navSearch')
    assert(await p.isVisible('#findtext'))
    await p.keyboard.press('Escape')
    if(width<=500)assert(await picker.evaluate(el=>el===document.activeElement),'Return focus from mobile search')
   }
  }
  console.log('Navigation PASS',width)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
