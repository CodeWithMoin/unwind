const {chromium}=require('playwright'),path=require('path'),fs=require('fs')
const dir=path.resolve(process.argv[2]||'dist')
const pages=fs.readdirSync(dir).filter(f=>f.endsWith('.html')&&!f.startsWith('learn-'))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const report={}
 try{
 const check=async (p,f)=>{
 const list=await p.evaluate(async()=>{
   const result=await window.axe.run(document,{resultTypes:['violations','incomplete']})
   const collect=v=>({id:v.id,impact:v.impact,n:v.nodes.length,examples:v.nodes.slice(0,5).map(n=>[n.target.join(' '),n.failureSummary])})
   return {issues:result.violations.map(collect),unknown:result.incomplete.map(collect),
   keyboard:[...document.querySelectorAll('canvas')].map(t=>[t.id,t.tabIndex,t.getAttribute('aria-label')]),
   fo:[...document.querySelectorAll('label')].filter(t=>t.getClientRects().length&&!t.control).map(t=>t.textContent.trim())}
 })
 report[f]=list
 console.log(f,list.issues.map(i=>i.id+':'+i.n).join(','),list.fo)
 fs.writeFileSync('axe.json',JSON.stringify(report,null,2))
 }
 for(const f of pages){
  const p=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'})
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>console.error(f,e.message))
  await p.goto('file://'+path.join(dir,f))
  await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  await check(p,f)
  if(['notebook.html','course-data-foundations.html','attention.html','regression.html'].includes(f)){
   await p.locator('[data-notes]').first().evaluate(b=>b.click())
   await check(p,f+'-notes')
   await p.click('#closeNote')
  }
  const launcher=p.locator('#walkStart,#guideMe,#vGuide')
  if(await launcher.count()){
   await launcher.click();await check(p,f+'-guide')
   await p.keyboard.press('Escape')
  }
  if(['attention.html','learning.html'].includes(f)){
    await p.click('#help');await check(p,f+'-help');await p.keyboard.press('Escape');await p.click('#guided');await check(p,f+'-story')
  }
  if(f==='interview.html'){
   await p.click('#currentQ .primary')
   await p.click('.answerReview label')
   await p.click('.followup summary')
   await p.locator('.followup button').first().click()
   await check(p,f+'-followup')
  }
  if(f==='embeddings.html'){
    await p.click('#math');await check(p,f+'-math');await p.click('[data-find]');await check(p,f+'-search')
  }
  if(f==='regression.html'){
   await p.click('#startFix');await check(p,f+'-compare');await p.click('#recording');await check(p,f+'-story')
  }
  await p.close()
 }
 console.log(Object.keys(report).length+' states checked')
 if(Object.values(report).some(v=>v.issues.length))process.exitCode=1
 }finally{await browser.close()}
})()
