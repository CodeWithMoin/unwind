// Verify negative log probabilities, rendered tangents and separability at every tick.
const launch=require('./launch.cjs'),assert=require('node:assert/strict'),path=require('node:path')
const base=process.env.SITE_URL?new URL('course/classification',process.env.SITE_URL).href:
 require('node:url').pathToFileURL(path.resolve('dist/course-classification.html')).href
const [a,b]=require('../src/content/examples/mini-classification.cjs').data.logit
const close=(x,y,t)=>assert(Math.abs(x-y)<t,x+' and '+y+' differ')
async function run(browser,width){
 const page=await browser.newPage({viewport:{width,height:width===320?640:768},reducedMotion:'reduce'})
 page.setDefaultTimeout(8000)
 page.setDefaultNavigationTimeout(40000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(base+'#logistic-regression--derive')
 const root=page.locator('#logistic-regression')
 const next=root.locator('[data-local=proofNext]')
 const box=root.locator('.proofFigure:visible')
 let n=0
 for(const [i,expected] of [[-3,-.75],[4.5,5.5],[.1,6]].entries()){
  const input=box.locator('input')
  await box.waitFor()
  await box.evaluate(el=>el.closest('.board').scrollIntoView({block:'center'}))
  if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'step-probproof-'+width+'-'+i+'.jpg')})
  assert.equal(await input.inputValue(),String(expected[1]))
  await box.locator('button').last().press('Enter')
  assert.equal(await input.inputValue(),String(expected[0]))
  const results=await box.evaluate(el=>{
   const slider=el.querySelector('input'),out=[]
   const ceil=+slider.max,min=+slider.min,step=+slider.step
   for(let j=0;j<=Math.round((ceil-min)/step);j++){
    slider.value=(min+j*step).toFixed(2);slider.dispatchEvent(new Event('input'))
    const marks=Array.from(el.querySelectorAll('circle'),m=>+m.getAttribute('cy'))
    const m=el.querySelector('.slopeMark')
    const stats=[...el.querySelectorAll('.proofValues b')].map(node=>node.textContent)
    const line=m?['x1','x2','y1','y2'].map(attr=>+m.getAttribute(attr)):null
    out.push({v:slider.valueAsNumber,stats,marks,line,hint:el.querySelector('.proofHint').textContent})
   }
   return out
  })
  for(const {v,stats,marks,line,hint} of results){
   const z=i===0?(v===-.75?a+b*1.8:v):i===1?a+(v===5.5?b:v)*1.8:v
   const p=Math.exp(z)/(1+Math.exp(z)),cost=-Math.log(p)
   close(marks[0],91-80*p,1e-8)
   if(i===2)close(marks[1],91-80*(1-p),1e-8)
   close(marks[i===2?2:1],91-80*cost/[4.1,3.6,.73][i],1e-8)
   if(i===2)assert.equal(stats[0],v?'2 of 2':'1 of 2')
   else close(parseFloat(stats[0]),100*p,.05001)
   close(+stats[1],cost,i===2?.0000051:.000501)
   if(i===0){
    close(+stats[2],-Math.log(1-p),.000501)
    assert(hint.includes('−ln('+p.toFixed(4)+')')&&hint.includes('−ln('+(1-p).toFixed(4)+')'))
   }
   if(i===1){
    const w=v===5.5?b:v
    const f=t=>Math.log(1+Math.exp(-a-1.8*t))
    const gradient=(f(w+1e-5)-f(w-1e-5))/2e-5
    close(+stats[2],gradient,.000501)
    const [x1,x2,y1,y2]=line
    close((y1-y2)/(x2-x1)*3.6/80*296/4,gradient,1e-7)
   }
   n++
  }
  await box.locator('button').first().click()
  assert.equal(await input.inputValue(),String(expected[1]))
  await root.locator('.proofDeep:visible summary').press('Enter')
  assert(await root.locator('.proofDeep:visible p').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&document.documentElement.scrollWidth===innerWidth))
  await next.click()
 }
 assert.equal(await box.count(),3)
 assert.deepEqual(errors,[])
 await page.close()
 console.log('PASS',n,'log-loss settings with 401 numerical derivatives and drawn slopes at',width)
}
;(async()=>{const b=await launch()
 try{for(const w of [1366,390,320])await run(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
