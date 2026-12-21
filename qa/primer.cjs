// End-to-end primer including all displayed scores. Numerical reference in
// qa/primer-auto.py (original ISLR Auto records, NumPy least squares).
const launch=require('./launch.cjs'),path=require('node:path'),assert=require('node:assert/strict')
const site=process.env.SITE_URL||require('node:url').pathToFileURL(path.resolve('dist')+'/').href
const url=site+(process.env.SITE_URL?'primer':'primer.html')
const ref=require('../src/client/lessons/primer.js')(require('../src/client/labs/models.js'),require('../auto-guide.json'),require('../primer-auto.json'))
async function test(b,width){
 const p=await b.newPage({viewport:{width,height:width===390?844:768},hasTouch:width<500,reducedMotion:'reduce'})
 const q=s=>p.locator(s),errors=[]
 p.setDefaultTimeout(7000);p.setDefaultNavigationTimeout(40000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(url)
 await q('#guessTrial svg').waitFor()
 if(width===1366||width===390)assert(await q('#revealCar').evaluate(b=>b.getBoundingClientRect().bottom<=innerHeight))
 async function snap(label){
  if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'step-car-'+width+'-'+label+'.jpg'),quality:93})
 }
 const clear=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)
 assert(await clear())
 assert.equal(await p.evaluate(()=>document.getAnimations().length),0)
 await snap('start')
 for(const id of ['data','splits','loss','bias','metrics']){
  await q('.refindex a[href="#'+id+'"]').click()
  await p.waitForURL('**#'+id)
  await p.waitForFunction(id=>document.querySelector('.refindex [aria-current]')?.hash==='#'+id,id)
  const top=await q('#'+id).evaluate(h=>h.getBoundingClientRect().top)
  assert(top>=57&&top<255,id+' '+top)
 }
 await q('.refindex a[href="#data"]').click()
 await q('#mpgGuess').press('Home')
 await q('#revealCar').press('Enter')
 assert.match(await q('#guessTrial .autoRead').innerText(),/28 mpg too low/)
 await snap('guess')
 const failures=await p.evaluate(()=>{
  const $=s=>document.querySelector(s),bad=[]
  const guess=$('#mpgGuess')
  for(let v=5;v<=45;v++){
   $('#guessTrial [data-reset]').click()
   guess.value=v;guess.dispatchEvent(new Event('input'))
   $('#revealCar').click()
   const msg=$('#guessTrial .autoRead').textContent
   if(!msg.includes(v===33?'Right on target':Math.abs(33-v)+' mpg too '+(v<33?'low':'high')))bad.push([v,msg])
   const ring=$('#guessTrial circle[stroke]')
   if(Math.abs(+ring.getAttribute('cy')-(202-3.94*v))>.001)bad.push('guess ring '+v)
  }
  return bad
 })
 assert.deepEqual(failures,[])
 await q('#toSplits').press('Enter')
 await p.waitForURL('**#splits')
 for(let i=0;i<3;i++){
  await q('#splitTrial .autoChoices button').nth(i).click()
  assert.equal(await q('.autoSet[data-state=active] i').count(),10)
  assert.equal(await q('.autoSet[data-state=hidden] i').count(),20-10*i)
 }
 await q('#splitTrial [data-reset]').click()
 await q('#fitTrial summary').click()
 async function ledger(id,g,d){
  const values=await q(id+' tbody tr').evaluateAll(rows=>rows.map(r=>Array.from(r.cells,c=>Number(c.textContent.replace('−','-')))))
  const {predictions,residuals,mae,mse,rmse}=ref.scenes[g][d]
  assert.equal(values.length,10)
  values.forEach((row,i)=>{
   const nums=[...ref.sets[g][i],predictions[i],residuals[i],residuals[i]**2]
   assert(row.every((x,j)=>Math.abs(x-nums[j])<=.0051))
  })
  const content=await q(id).innerText()
  for(const n of [mae,mse,rmse])assert(content.includes(n.toFixed(2)))
 }
 for(let g=0;g<2;g++){
  await q('#fitRows button').nth(g).click()
  for(let d=0;d<3;d++){
   await q('#fitRule button').nth(d).click()
   assert.equal(await q('.autoBar.chosen b').innerText(),ref.scenes[g][d].rmse.toFixed(2))
   await ledger('#fitLedger',g,d)
   assert(await clear())
  }
 }
 await q('#fitTrial [data-reset]').click()
 for(let i=0;i<3;i++){
  await q('#spreadTrial .autoChoices button').nth(i).click()
  assert.equal(await q('#spreadTrial circle').count(),38)
  const body=await q('#spreadTrial svg').textContent()
  for(const row of ref.noise[i])assert(body.includes(row.sd.toFixed(2)))
 }
 await q('#spreadTrial [data-reset]').click()
 for(const d of [1,2,0]){
  await q('#testTrial .autoChoices button').nth(d).click()
  await q('#openTest').press('Enter')
  assert.equal(await q('#testTrial button:disabled').count(),3)
  assert((await q('#testTrial .autoRead').innerText()).includes(ref.scenes[2][d].rmse.toFixed(2)))
  await q('#testTrial summary').click()
  await ledger('#testLedger',2,d)
  assert(await clear())
  await q('#testTrial [data-reset]').click()
  assert.match(await q('#testPrompt').innerText(),/fresh estimate/)
 }
 await q('#flagTrial summary').click()
 const mismatches=await p.evaluate(expected=>{
  const $=id=>document.getElementById(id),bad=[]
  const slider=$('minMpg')
  for(let t=10;t<=35;t++){
   slider.value=t;slider.dispatchEvent(new Event('input'))
   const s=expected[t-10]
   const nums=Array.from($('flagScores').querySelectorAll('tbody tr'),r=>r.cells[1].textContent)
   if(nums.join()!==[s.correct+' / 10',s.tp+' / '+(s.tp+s.fp),s.tp+' / 3'].join())bad.push([t,nums])
   for(const [i,b] of [...$('shortList').children].entries()){
    b.click()
    const name=s.flags[i]?(s.true[i]?'Hit':'False alarm'):(s.true[i]?'Miss':'Correct no')
    if(!$('flagReason').textContent.endsWith(name+'.')||b.getAttribute('aria-pressed')!=='true')bad.push([t,i,name])
   }
   if(document.documentElement.scrollWidth>innerWidth)bad.push('overflow '+t)
  }
  return bad
 },Array.from({length:26},(_,i)=>ref.alarm(i+10)))
 assert.deepEqual(mismatches,[])
 for(const n of [25,30,35]){
  await q('#flagTrial .autoChoices button').getByText(n+' mpg').click()
  assert.equal(await q('#minMpg').inputValue(),String(n))
 }
 await q('#flagTrial [data-reset]').click()
 await q('#flagTrial').evaluate(a=>a.scrollIntoView({block:'start'}))
 await snap('flags')
 await p.evaluate(()=>document.querySelectorAll('details:not(.jump)').forEach(d=>d.open=true))
 assert(await clear())
 if(process.env.AXE){
  await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  const issues=await p.evaluate(async()=> (await window.axe.run(document)).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]))
  assert.deepEqual(issues,[])
 }
 for(let j=0;j<Number(process.env.RELOADS||2);j++){
  await p.goto(url+'#splits')
  await p.evaluate(()=>document.querySelectorAll('.refguide details').forEach(d=>d.open=true))
  await p.goto(url+'#loss');await p.reload()
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  const top=await q('#loss').evaluate(h=>h.getBoundingClientRect().top)
  assert(top>=57&&top<255,'reload '+j+' at '+width+' moved heading to '+top)
 }
 await q('.autoStart .trail .primary').click()
 await q('#walkPanel').waitFor()
 assert.deepEqual(errors,[])
 await p.close()
 console.log('PASS',width,'guess ×41, 3 roles, 90 car gaps, 114 repeated predictions, 3 test choices, 260 shortlist decisions, reset and links')
}
;(async()=>{
 const b=await launch()
 try{for(const w of [1366,390,320,900])await test(b,w)}finally{await b.close()}
})()
