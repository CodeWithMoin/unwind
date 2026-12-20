/**
 * Desktop + narrow viewport smoke and numerical regression tests.
 * Usage: node browser.cjs /path/to/unzipped-site [regression trees ...]
 * Requires Node 20+, Playwright and Chrome (or a Playwright Chromium install).
 * Set UNWIND_SHOTS to save screenshots. No application source files required.
 */
'use strict'
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const dir=path.resolve(process.argv[2]||'dist')
const url=name=>pathToFileURL(path.join(dir,name+'.html')).href
const shots=process.env.UNWIND_SHOTS
if(shots)fs.mkdirSync(shots,{recursive:true})
// Frozen seed 47 fixtures, checked independently of the live JS model.
const fixtures={
 regression:{linear:['0.308','0.086'],polynomial:['0.250','0.238'],ridge:['0.344','0.101'],lasso:['0.378','0.111']},
 classification:{logistic:['51.0%','100.0%'],knn:['76.0%','85.4%'],svm:['84.4%','88.5%'],bayes:['82.3%','84.4%']},
 trees:{cart:['86.5%','92.7%'],forest:['54.2%','89.6%'],boosting:['80.2%','89.6%']},
 descent:{descent:['0.0464','0.0389']},
 pca:{pca:['10.2%','96.0%']},
 clustering:{kmeans:['2','2'],dbscan:['1','2'],hierarchical:['5','3']}
}
const supervised=new Set(['regression','classification','trees','descent'])
const names=process.argv.length>3?process.argv.slice(3):Object.keys(fixtures)
const faults=[]
async function snapshot(p,name){
 if(shots)await p.screenshot({path:path.join(shots,name+'.jpg'),quality:87})
}
async function plot(p){
 // Read actual rendered pixels, not algorithm state. A plain painted background is insufficient.
 const result=await p.locator('#chart').evaluate(chart=>{
  const w=chart.clientWidth,h=chart.clientHeight
  const c=document.createElement('canvas')
  c.width=168;c.height=120
  const ctx=c.getContext('2d');ctx.drawImage(chart,0,0,c.width,c.height)
  const d=ctx.getImageData(0,0,c.width,c.height).data
  const colors=new Set()
  let hash=5381
  for(let i=0;i<d.length;i+=4){
   const rgb=d[i]*65536+d[i+1]*256+d[i+2]
   hash=(Math.imul(hash,33)^rgb)>>>0
   colors.add(rgb)
  }
  return {hash,count:colors.size,w,h}
 })
 assert(result.w>=251&&result.h>=260,'plot collapsed '+JSON.stringify(result))
 assert(result.count>100,'empty plot '+JSON.stringify(result))
 return result.hash
}
async function values(p){
 const v=await p.locator('#metricsGrid strong').allTextContents()
 assert(v.length>=2&&v.every(x=>Number.isFinite(parseFloat(x))||x==='—'),'invalid metric text '+v)
 return v
}
async function activeMethod(p){
 return p.locator('#method').evaluate(el=>el.dataset.single||el.querySelector('input:checked').value)
}
async function pickMethod(p,id){
 if(!await p.locator('#method[data-single]').count())await p.click('#method input[value="'+id+'"]')
 assert.equal(await activeMethod(p),id)
}
async function geometry(p,context){
 const g=await p.evaluate(()=>{
  const nodes=[...document.querySelectorAll('#toolbar button,#plotBar input,#plotBar button,#inspector select,#inspector input,#controls button,#shapes button,#comparebox button,#lower a,#record button')]
  const visible=nodes.filter(el=>el.offsetWidth&&el.offsetHeight)
  const unnamed=visible.filter(el=>!(el.labels?.length||el.textContent.trim()||el.getAttribute('aria-label')||el.getAttribute('aria-labelledby')||el.title))
  const rects=visible.map(el=>el.getBoundingClientRect())
  const collision=[]
  for(let k=0;k<rects.length;k++)for(let i=0;i<k;i++){
   const a=rects[k],b=rects[i]
   if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>3&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>3)collision.push([visible[k].id,visible[i].id])
  }
  return {overflow:document.documentElement.scrollWidth-innerWidth,unnamed:unnamed.map(e=>e.id||e.outerHTML.slice(0,70)),collision}
 })
 assert(g.overflow<=1,context+' page overflow '+g.overflow)
 assert.deepEqual(g.unnamed,[],context+' controls lack names')
 assert.deepEqual(g.collision,[],context+' overlapping controls')
}
async function atWidth(p,width){
 await p.setViewportSize({width,height:width<500?844:900})
 await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
}
async function story(p,lab){
 const was={method:await activeMethod(p),count:await p.textContent('#sampleCount'),v:await values(p),tool:await p.inputValue('#edit input:checked')}
 await p.click('#recording')
 await p.waitForSelector('body.isStory #record')
 assert(await p.locator('#inspector').evaluate(e=>e.inert),'sidebar remains editable during playback')
 const chapters=p.locator('#segments button'),n=await chapters.count()
 assert(n>=3,'missing chapters')
 const first=await p.textContent('#captionText')
 assert(first.trim(),'no caption')
 await p.waitForFunction(()=>parseFloat(document.querySelector('#segments button').style.getPropertyValue('--p'))>0)
 await p.waitForFunction(()=>window.__qaVoice?.currentTime>.02)
 await p.click('#toggleAudio')
 assert(await p.evaluate(()=>window.__qaVoice.paused),'audio did not pause')
 assert.match(await p.textContent('#toggleAudio'),/Play/i)
 await p.click('#toggleAudio')
 await p.click('#skipAudio')
 assert.notEqual(await p.textContent('#captionText'),first)
 await p.click('#prevAudio')
 assert.equal(await p.textContent('#captionText'),first)
 const seen=new Set()
 for(let i=0;i<n;i++){
  await chapters.nth(i).click()
  await p.waitForFunction(()=>window.__qaVoice?.currentTime>.02&&!window.__qaVoice.paused)
  assert.equal(await p.evaluate(()=>window.__qaVoice.error),null)
  const caption=await p.textContent('#captionText')
  assert(caption&&!seen.has(caption),'missing or duplicate chapter '+(i+1));seen.add(caption)
  await plot(p)
 }
 await p.click('#skipAudio')
 await p.waitForSelector('#record',{state:'hidden'})
 assert(await p.evaluate(()=>window.__qaVoice.paused),'audio still active after exit')
 assert.equal(await activeMethod(p),was.method)
 assert.equal(await p.textContent('#sampleCount'),was.count)
 assert.deepEqual(await values(p),was.v,'metrics on story exit')
 assert.equal(await p.inputValue('#edit input:checked'),was.tool,'editing tool on story exit')
 assert(!(await p.locator('#inspector').evaluate(e=>e.inert)),'sidebar did not unlock')
}
async function tools(p,lab){
 const chart=p.locator('#chart')
 assert(await chart.getAttribute('aria-label'),'chart requires an accessible label')
 assert.equal(await chart.getAttribute('tabindex'),'0')
 const base=await plot(p)
 await chart.click({position:{x:Math.round((await chart.boundingBox()).width*.42),y:172}})
 const report=await p.textContent('#message')
 assert.match(report,/\d/)
 assert.notEqual(await plot(p),base,'pointer left no mark')
 await chart.press('ArrowRight')
 assert.match(await p.textContent('#message'),/Enter/)
 await chart.press('Enter')
 assert.notEqual(await p.textContent('#message'),report,'keyboard probe did not move')
 const modes=await p.locator('#edit input').evaluateAll(els=>els.map(e=>e.value))
 assert(modes.length>=2)
 const count=await p.textContent('#sampleCount'),prev=await values(p)
 for(const mode of modes.filter(t=>t!=='probe')){
  await p.click('#edit input[value="'+mode+'"]')
  await chart.press('ArrowUp')
  await chart.press('Enter')
  assert.equal(parseInt(await p.textContent('#sampleCount')),parseInt(count)+1)
  assert.notEqual(await plot(p),base,'added point invisible')
  await p.click('#undo')
  assert.equal(await p.textContent('#sampleCount'),count)
  assert.deepEqual(await values(p),prev,'undo did not undo fit')
  assert(await p.isDisabled('#undo'))
 }
 await chart.click({position:{x:150,y:130}})
 await story(p,lab)
 await p.click('#reset')
 assert.equal(await p.textContent('#sampleCount'),count)
 assert.equal(await p.inputValue('#edit input:checked'),'probe')
 assert.deepEqual(await values(p),prev)
 const old=await plot(p)
 await p.click('#shuffle')
 assert.notEqual(await p.textContent('#sampleCount'),count)
 assert.notEqual(await plot(p),old,'resampling did not redraw the plot')
 await p.click('#reset')
 assert.equal(await p.textContent('#sampleCount'),count)
}
async function methods(p,lab){
 const methods=await p.locator('#method').evaluate(el=>el.dataset.single?[el.dataset.single]:Array.from(el.querySelectorAll('input'),e=>e.value))
 assert.deepEqual([...methods].sort(),Object.keys(fixtures[lab]).sort())
 const shapes=p.locator('#shapes button')
 assert.equal(await shapes.count(),3)
 const renders=new Set()
 for(let i=0;i<3;i++){
  await shapes.nth(i).click()
  assert.equal(await shapes.nth(i).getAttribute('aria-pressed'),'true')
  renders.add(await plot(p))
 }
 assert.equal(renders.size,3,'shape buttons produce identical plots')
 if(supervised.has(lab)){
  const v=await values(p),a=await plot(p)
  await p.check('#showTest')
  assert.notEqual(await plot(p),a,'test overlay not rendered')
  assert.deepEqual(await values(p),v,'displaying test data changed the model')
  await p.uncheck('#showTest')
 }else assert(!(await p.isVisible('#showTest')),'unsupervised lab has a test overlay')
 for(const id of methods){
  await pickMethod(p,id)
  assert.equal(await p.getAttribute('#startFix','href'),'#fix-'+id)
  assert(await p.locator('#read-'+id).count(),'missing method guide for '+id)
  assert((await p.textContent('#intuition')).trim())
  const sliders=p.locator('#controls input[type="range"]')
  const size=await sliders.count()
  assert(size>=1)
  for(let i=0;i<size;i++){
   const input=sliders.nth(i)
   const was=await input.inputValue(),key=+(await input.getAttribute('max'))>+was?'ArrowRight':'ArrowLeft'
   await input.press(key)
   const now=await input.inputValue()
   assert.notEqual(now,was,'unchanged slider '+id+' '+i+' '+await input.getAttribute('id'))
   assert.equal(+await p.locator('#controls output').nth(i).textContent(),+now)
   await values(p)
   await input.press(key==='ArrowLeft'?'ArrowRight':'ArrowLeft')
   assert.equal(+await input.inputValue(),+was)
  }
  await plot(p)
  await p.click('#detailsLink')
  await p.waitForFunction(id=>location.hash==='#read-'+id,id)
  await p.locator('#read-'+id+' summary').nth(1).click()
  assert(await p.isVisible('#read-'+id+' .exact'))
  await p.evaluate(()=>{
   // Native hashchange runs after the URL itself changes. Wait for the lab rebuild.
   window.__qaHashDone=false
   window.addEventListener('hashchange',()=>{window.__qaHashDone=true},{once:true})
  })
  await p.click('#read-'+id+' [href="#try-'+id+'"]')
  await p.waitForFunction(id=>window.__qaHashDone&&location.hash==='#try-'+id,id)
  assert.equal(await activeMethod(p),id)
 }
 await p.click('#reset')
}
async function debug(p,lab){
 for(const [id,expected] of Object.entries(fixtures[lab])){
  await pickMethod(p,id)
  assert.equal(await p.getAttribute('#symptomLink','href'),'debug.html#'+id)
  await p.click('#symptomLink')
  await p.waitForSelector('details[open]#'+id)
  assert.equal(new URL(p.url()).hash,'#'+id)
  assert((await p.textContent('#'+id+' p')).trim())
  const link=p.locator('a[href$="'+lab+'.html#fix-'+id+'"]').first()
  await link.click()
  await p.waitForSelector('#comparebox')
  assert.equal(await activeMethod(p),id)
  assert.equal(await p.getAttribute('#before','aria-pressed'),'true')
  const before=await plot(p),original=await values(p),sample=await p.textContent('#sampleCount')
  const pos=['regression','trees','classification'].includes(lab)?1:0
  assert.equal(original[pos],expected[0],id+' baseline result')
  const delta=await p.textContent('#delta')
  assert(delta.includes(expected[0])&&delta.includes(expected[1]),id+' comparison '+delta)
  const why=await p.textContent('#change')
  await p.click('#after')
  assert.equal(await p.getAttribute('#after','aria-pressed'),'true')
  assert.equal(await p.textContent('#sampleCount'),sample)
  assert.notEqual(await p.textContent('#change'),why)
  assert.equal((await values(p))[pos],expected[1],id+' result after fix')
  assert.notEqual(await plot(p),before,id+' comparison left plot unchanged')
  await p.click('#before')
  assert.deepEqual(await values(p),original)
  await p.click('#clearCase')
  assert(!(await p.isVisible('#comparebox')))
  await p.click('#startFix')
  await p.waitForSelector('#comparebox')
  await p.locator('#param-noise').press('ArrowRight')
  assert(!(await p.isVisible('#comparebox')),'edited settings still advertised as a fixed comparison')
 }
}
async function testLab(browser,lab){
 const p=await browser.newPage({viewport:{width:1360,height:900},reducedMotion:'reduce'})
 // The tour uses a detached audio element. Observe it without modifying media state.
 await p.addInitScript(()=>{
  const play=HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play=function(...args){
   window.__qaVoice=this
   return play.apply(this,args)
  }
 })
 p.setDefaultTimeout(5500)
 const caught=[]
 p.on('pageerror',e=>caught.push(String(e)))
 p.on('requestfailed',r=>{if(!r.url().startsWith('data:')&&!(r.url().endsWith('.mp3')&&r.failure()?.errorText==='net::ERR_ABORTED'))caught.push('unavailable '+r.url().slice(0,160)+' '+r.failure()?.errorText)})
 await p.route(/^https?:/,r=>{caught.push('network '+r.request().url().slice(0,150));return r.abort()})
 try{
  await p.goto(url(lab))
  assert.equal(await p.locator('#message').getAttribute('role'),'status')
  assert(await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches))
  assert(await p.locator('#chart').evaluate(e=>e.getAnimations().length===0),'unexpected chart animation')
  await p.waitForSelector('#chart')
  await geometry(p,lab)
  await snapshot(p,lab)
  await methods(p,lab)
  await tools(p,lab)
  await debug(p,lab)
  await p.click('#reset')
  await p.click('#startFix')
  await p.waitForSelector('#comparebox')
  for(const width of [320,390,768,1024]){
   await atWidth(p,width)
   await geometry(p,lab+' '+width)
   await plot(p)
   if(width===390){
    await p.evaluate(()=>window.scrollTo(0,0))
    await snapshot(p,lab+'-mobile')
    await p.click('#after')
    await p.click('#recording')
    await p.waitForSelector('#record')
    await geometry(p,lab+' story')
    await snapshot(p,lab+'-story')
    const captionFits=await p.evaluate(()=>{
     const r=document.querySelector('#overlayStory').getBoundingClientRect()
     const c=document.querySelector('#scene').getBoundingClientRect()
     return r.y>=c.y&&r.bottom<=c.bottom&&r.width<=c.width
    })
    assert(captionFits,'captions clipped')
    await p.keyboard.press('Escape')
    await p.waitForSelector('#comparebox')
    assert.equal(await p.getAttribute('#after','aria-pressed'),'true')
   }
  }
  console.log('PASS',lab,Object.keys(fixtures[lab]).length,'methods')
 }catch(e){
  await snapshot(p,lab+'-failure').catch(()=>{})
  faults.push(lab+' '+e.stack.slice(0,1100))
 }finally{
  await p.close()
  faults.push(...caught.map(e=>lab+' '+e))
 }
}
;(async()=>{
 for(const lab of [...names,'debug']){
  if(!fs.existsSync(path.join(dir,lab+'.html')))throw new Error('Missing '+lab+'.html in '+dir)
 }
 let browser
 try{browser=await chromium.launch({channel:'chrome',headless:true})}
 catch{browser=await chromium.launch({headless:true})}
 try{
  const queue=[...names]
  async function worker(){while(queue.length)await testLab(browser,queue.shift())}
  await Promise.all([worker(),worker()])
 }finally{await browser.close()}
 if(faults.length)throw new Error(faults.join('\n'))
 console.log('PASS offline browser suite ('+names.length+' labs)')
})().catch(e=>{console.error(e);process.exitCode=1})
