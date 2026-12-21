const path=require('node:path'),assert=require('node:assert/strict'),launch=require('./launch.cjs')
const url=process.env.SITE_URL?new URL('theory',process.env.SITE_URL).href:
 require('node:url').pathToFileURL(path.resolve('dist/theory.html')).href
async function test(b,width){
 const p=await b.newPage({viewport:{width,height:width===320?640:768},reducedMotion:'reduce'})
 p.setDefaultTimeout(6000)
 p.setDefaultNavigationTimeout(30000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(url+'#risk')
 await p.evaluate(()=>document.fonts.ready)
 const grid=p.locator('.riskGrid'),rules=grid.locator('button')
 const trace=p.locator('#riskTrace'),reveal=p.locator('#scoreRisk'),result=p.locator('#riskTest')
 const shot=async (name,el)=>{
  await el.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'step-erm-'+name+'-'+width+'.jpg'),quality:92})
 }
 const train=[491,507,534,464],held=[111,141,140,112]
 const bar=async (row,t)=>assert(Math.abs(await row.locator('i b').evaluate(el=>parseFloat(el.style.width))-t*100)<.001)
 const noClip=async()=>assert(await p.evaluate(()=>innerWidth>=document.documentElement.scrollWidth&&
   [...document.querySelectorAll('#marketRisk *')].every(el=>el.scrollWidth<=el.clientWidth+1||!el.clientWidth)))
 for(const i of [0,1,2,3]){
  const btn=rules.nth(i)
  await btn.press('Enter')
  assert.equal(await btn.getAttribute('aria-pressed'),'true')
  await bar(btn,train[i]/998)
  const [a,c]=[[224,267],[267,240],[267,267],[224,240]][i]
  assert((await trace.innerText()).includes(a+' + '+c+' = '+train[i]+' misses · '+train[i]+' ÷ 998 ≈ '+(100*train[i]/998).toFixed(1)+'%'))
  assert.equal(await result.textContent(),'')
  await noClip()
 }
 await shot('pick',p.locator('#marketRisk'))
 await reveal.press('Space')
 assert.equal(await reveal.getAttribute('aria-expanded'),'true')
 assert(await result.evaluate(el=>el.getBoundingClientRect().top<innerHeight-70))
 await shot('reveal',result)
 await p.locator('#pairedDays summary').press('Enter')
 assert.deepEqual(await p.locator('.pairedDays b').allTextContents(),['71 wins · Always Up','70 wins · Reverse'])
 await noClip()
 for(const i of [3,0,1,2]){
  await rules.nth(i).click()
  const row=result.locator('.scoreLine').nth(i)
  assert.equal(await row.getAttribute('data-picked'),'')
  assert((await result.innerText()).includes(held[i]+' of 252 days ('+(100*held[i]/252).toFixed(1)+'%)'))
  await bar(row,held[i]/252)
  await noClip()
 }
 await reveal.click()
 assert.equal(await result.innerText(),'')
 assert.equal(await p.locator('#pairedDays').isVisible(),false)
 assert.equal(await rules.first().getAttribute('aria-pressed'),'true')
 const presets=p.locator('[data-risk]')
 const math=p.locator('#riskDemo summary')
 await shot('gap',p.locator('#riskDemo'))
 await math.press('Enter')
 for(const [i,x,y,g] of [[1,100,4,'25.40'],[2,400,4,'12.70'],[0,100,2,'20.36']]){
  await presets.nth(i).press('Space')
  assert.equal(await presets.nth(i).getAttribute('aria-pressed'),'true')
  assert.equal(await p.locator('#nRisk').inputValue(),String(x))
  assert.equal(await p.locator('#mRisk').inputValue(),String(y))
  assert((await p.locator('#riskArithmetic').innerText()).includes(g))
  assert((await p.locator('#riskResult').innerText()).includes(g))
  assert(await p.evaluate(()=>innerWidth>=document.documentElement.scrollWidth))
 }
 await shot('work',p.locator('#riskArithmetic'))
 const total=await p.evaluate(()=>{
  const n=document.querySelector('#nRisk'),m=document.querySelector('#mRisk')
  let count=0
  for(let i=10;i<=2000;i+=10)for(let j=0;j<=6;j++){
   n.value=i;m.value=j
   m.dispatchEvent(new Event('input'))
   const a=parseFloat(document.querySelector('.riskBar i').style.width)/100
   const rhs=2*(10**j)*Math.exp(-2*i*a*a)
   if(a===1?rhs<.04999:Math.abs(rhs-.05)>.00001)throw Error([i,j,a,rhs])
   const b=document.querySelector('.riskBand i'),lo=parseFloat(b.style.left),w=parseFloat(b.style.width)
   if(Math.abs(lo-Math.max(0,30-100*a))>.0002||Math.abs(lo+w-Math.min(100,30+100*a))>.0002)throw Error([i,j,lo,w,a])
   const endpoints=document.querySelector('#riskLimits').textContent
   const f=x=>Number(x.toFixed(2))+'%'
   const gap=100*Math.sqrt((Math.log(40)+j*Math.LN10)/(2*i))
   if(!endpoints.includes(f(Math.max(0,30-gap))+' to '+f(Math.min(100,30+gap))))throw Error(endpoints)
   const mark=document.querySelector('#riskReading').textContent.replaceAll(',','')
   if(!mark.includes((3*i/10)+' of '+i+' guesses'))throw Error(mark)
   count++
  }
  return count
 })
 assert.equal(total,1400)
 assert((await p.locator('#riskDemo #riskArithmetic').innerText()).includes('1,000,000 rules'))
 await p.locator('#resetRisk').click()
 assert.equal(await presets.first().getAttribute('aria-pressed'),'true')
 await p.locator('#riskDemo a').click()
 assert.equal(new URL(p.url()).hash,'#bound')
 await p.locator('#risk .theoryRef a').click()
 await p.waitForURL(/introduction(\.html)?#market-classification$/)
 assert.deepEqual(errors,[])
 await p.close()
 console.log('PASS 4 training errors, hidden year, 4 test comparisons, 1,400 bound inversions and Smarket link at',width)
}
;(async()=>{const b=await launch()
 try{for(const w of [1366,390,320])await test(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
