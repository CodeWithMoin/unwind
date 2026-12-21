const launch=require('./launch.cjs'),assert=require('node:assert/strict'),path=require('node:path')
const base=process.env.SITE_URL?new URL('validation',process.env.SITE_URL).href:require('node:url').pathToFileURL(path.resolve('dist/validation.html')).href
async function run(browser,width){
 const p=await browser.newPage({viewport:{width,height:width===320?640:792},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(7500)
 p.setDefaultNavigationTimeout(35000)
 const shot=async tag=>{
  if(!process.env.SHOTS)return
  await p.locator('.sandbox').evaluate(el=>el.scrollIntoView({block:'start'}))
  await p.screenshot({path:path.join(process.env.SHOTS,'step-count-'+width+'-'+tag+'.jpg')})
 }
 let n=0
 for(const scenario of ['imbalance','leakage','scaling']){
  await p.goto(base+'#'+scenario)
  if(scenario==='imbalance'){
   await p.locator('#vAlarms').press('Enter')
   assert.match(await p.innerText('#vEquation'),/undefined/)
   await p.click('#vAfter')
   await shot('alarms')
   await p.click('#vCracks')
   assert.equal(await p.locator('.counted').count(),10)
   assert.equal(await p.locator('.counted:not(.miss)').count(),8)
   await shot('cracks')
   await p.click('#vBefore')
  }
  const results=await p.evaluate(()=>{
   const get=id=>document.getElementById('v'+id),text=id=>get(id).textContent
   const input=get('Setting'),results=[]
   const snapshot=()=>{
    const labels=()=>Array.from(get('Dots').children,b=>b.getAttribute('aria-label'))
    const before=labels()
    for(const [i,target] of ['Total','Cracks','Alarms'].entries()){
     get(target).click()
     const cells=[...get('Dots').children]
     const chosen=cells.map(b=>b.classList.contains('outside')?0:b.classList.contains('counted')?1:2)
     const actual=before.map(label=>i===0?2:Number(label.includes(i===1?', cracked,':', flagged,')))
     if(actual.join()!==chosen.join()||labels().join()!==before.join())throw Error('Incorrect population highlighted')
     const correct=before.filter((label,j)=>actual[j]&&label.endsWith(', correct')).length
     const total=actual.filter(Boolean).length
     const metric=text(['Acc','Recall','Precision'][i])
     const eq=text('Equation')
     const expected=total?Number((correct/total*100).toFixed(1))+'%':'—'
     if(metric!==expected||!(total?eq.replace(/ (right|gems|caught|cracks|correct|alarms?)\b/g,'').endsWith(correct+' ÷ '+total+' = '+metric):eq.includes('undefined')))throw Error(JSON.stringify({eq,correct,total,expected,metric}))
     if(get(target).getAttribute('aria-pressed')!=='true'||document.documentElement.scrollWidth>innerWidth)throw Error(target)
    }
    results.push([input.value,text('Acc'),text('Recall'),text('Precision'),text('TP'),text('FP'),text('FN')])
   }
   for(const side of ['Before','After']){
    get(side).click()
    if(input.disabled)snapshot()
    else for(let v=+input.min;v<=+input.max;v+=+input.step){
     input.value=v;input.dispatchEvent(new Event('input'))
     snapshot()
    }
   }
   get('Reset').click()
   if(get('Total').getAttribute('aria-pressed')!=='true')throw Error('Scope persisted across reset')
   get('After').click();get('Action').click()
   if(!input.disabled||!text('Title').includes('Final'))throw Error('Expected locked rule')
   snapshot()
   get('Action').click()
   snapshot()
   return results
  })
  if(scenario==='imbalance'){
   assert.deepEqual(results[7],['7','95%','80%','50%','8','8','2'])
   assert.deepEqual(results[4].slice(4),['10','11','0'])
  }
  if(process.env.SHOTS)console.log(scenario,results.filter((a,i)=>i<=4||i===7||i===10||i>=results.length-3))
  n+=results.length*3
 }
 assert.deepEqual(errors,[])
 await p.close()
 console.log('PASS',n,'population views checked against 200 individual guesses, including locked test and reset at',width)
}
;(async()=>{const b=await launch()
 try{for(const w of [1366,390,320])await run(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
