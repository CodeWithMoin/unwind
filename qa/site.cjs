const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const dir=path.resolve(process.argv[2]||'dist'),base=process.env.SITE_URL||pathToFileURL(dir+'/').href
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true})
try{
 const p=await b.newPage({viewport:{width:1360,height:888},reducedMotion:'reduce'})
 const errors=[],failures=[]
 p.setDefaultTimeout(7500)
 p.on('pageerror',e=>{errors.push(e);console.log('EXCEPTION',e)})
 p.on('response',r=>{if(r.status()>=400)failures.push([r.status(),r.url().slice(0,120)])})
 p.on('request',r=>{if(/^http/.test(r.url())&&!r.url().startsWith(base))errors.push('External request '+r.url().slice(0,100))})
 const visit=(page,hash='')=>p.goto(base+page+'.html'+hash)
 const snap=async(name,fullPage=false)=>{if(process.env.SHOTS){await p.waitForTimeout(180);await p.screenshot({path:path.join(process.env.SHOTS,name+'.jpg'),quality:93,fullPage})}}
 const pages=fs.readdirSync(dir).filter(f=>f.endsWith('.html')&&!f.startsWith('learn-'))
 let links=[],ids={},checked=0
 for(const page of pages){
  await p.goto(base+page)
  const info=await p.evaluate(()=>({title:document.title,desc:document.querySelector('meta[name="description"]')?.content,ids:[...document.querySelectorAll('[id]')].map(x=>x.id),hrefs:[...document.links].map(o=>o.getAttribute('href')),h1:document.querySelectorAll('h1').length}))
  ids[page]=info.ids
  if(page==='interview.html'){
   // The deck handles these fragments without scrolling into the collapsed index.
   const questions=JSON.parse(await p.locator('#deck').textContent()).map(row=>row[0])
   assert.equal(new Set(questions).size,47)
   assert.deepEqual(await p.locator('.questionIndex a').evaluateAll(as=>as.map(a=>a.hash.slice(1))),questions)
   ids[page]=info.ids.concat(questions)
  }
  assert(info.title&&info.desc,page+' metadata')
  if(info.h1!==1)console.log('heading count',page,info.h1)
  if(new Set(info.ids).size!==info.ids.length)console.log('Duplicate ids',page,info.ids.filter((id,i)=>info.ids.indexOf(id)!==i))
  for(const a of info.hrefs)if(a&&!a.startsWith('http'))links.push([page,a])
  if(await p.locator('.checkin').count()){
    checked++
    const check=p.locator('.checkin')
    const answer=Number(await check.getAttribute('data-answer'))
    await check.locator('button').nth(1-answer).click()
    assert.match(await check.locator('strong').innerText(),/answer here/)
    await check.locator('button').nth(answer).click()
    assert.match(await check.locator('strong').innerText(),/right/)
    assert(await check.locator('a').isVisible())
  }
  await p.keyboard.press('/')
  assert(await p.isVisible('#findtext'),page+' opens search')
  await p.keyboard.press('Escape')
  for(const width of [320,390,768,1024,1440]){
   await p.setViewportSize({width,height:877})
   const overlap=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
   if(overlap>1)failures.push(['width',page,width,overlap])
  }
 }
 assert.equal(checked,9)
 // This fragment opens a live comparison sheet after the lab initializes.
 await visit('clustering','#compare-k')
 await p.waitForSelector('#scoreSheet[open] #kCompare[open] #kTable table')
 assert.equal(await p.locator('.kPick').count(),8)
 ids['clustering.html'].push('compare-k')
 for(const [page,link] of links){
  const [file,hash]=link.split('#'),name=file||page
  if(!fs.existsSync(path.join(dir,name)))failures.push(['missing',page,name])
  if(hash&&!ids[name]?.includes(hash)&&!/^(guide(?:-[1-4])?$|(try|fix)-|words\/|sum\/)/.test(hash))failures.push(['fragment',page,link])
 }
 console.log('Pages, links',pages.length,links.length,'issues',failures)
 await visit('index');await snap('home-full',true)
 const cards=await p.locator('.lablink').evaluateAll(links=>links.map(el=>el.href))
 assert.equal(cards.length,10)
 for(const link of cards){
  await p.goto(link)
  await p.waitForSelector('#walkPanel:visible,#walk:visible,#vWalk:visible,#mapWalk:visible')
 }
 console.log('10 library walkthroughs opened')
 await visit('index')
 await p.click('.tile[data-key=trees] .bookmark');await p.reload();await p.click('[data-show=saved]')
 assert.equal(await p.locator('.tile:visible').count(),1)
 await p.click('[data-show=classic]');assert.equal(await p.locator('.tile:visible').count(),7)
 await p.click('[data-show=neural]');assert.equal(await p.locator('.tile:visible').count(),3)
 await p.keyboard.press('/')
 for(const term of ['decision tree overfitting','bad test scores','why is my model overfitting','class imbalance','data leakage','feature scaling','knn','how does attention work','word embeddings','PCA','regularization']){
  await p.fill('#findtext',term)
  const result=await p.locator('#hits a').evaluateAll(els=>els.slice(0,3).map(a=>a.getAttribute('href')))
  console.log(term,result.join(' '))
  if(term==='why is my model overfitting')assert.equal(result[0],'overfitting.html')
  if(term==='how does attention work')assert.equal(result[0],'attention.html')
  if(!result.length)failures.push(['missing search',term])
 }
 await p.fill('#findtext','impossiblewordthatnevermatches');assert(await p.locator('#hits .empty').count())
 await p.fill('#findtext','data leakage');await p.keyboard.press('Enter');await p.waitForTimeout(250)
 assert(!p.url().endsWith('index.html'))
 for(const [mode,scores] of [['leakage',['100%','83%']],['imbalance',['95%','95%']],['scaling',['56%','93.5%']]]){
  await visit('validation','#'+mode)
  await p.click('#vBefore');assert.equal(await p.textContent('#vAcc'),scores[0])
  await p.click('#vAfter');assert.equal(await p.textContent('#vAcc'),scores[1])
  if(mode==='imbalance')assert.equal(await p.textContent('#vRecall'),'80%')
  await p.click('#vAction');assert(await p.isDisabled('#vBefore'))
  await p.click('#vAction');assert(!await p.isDisabled('#vBefore'))
 }
 for(const lab of ['regression','classification','trees']){
  await visit(lab)
  await p.click('#folds>summary');await p.waitForSelector('#foldTable td')
  console.log('cross validation',lab,await p.locator('#foldTable tbody tr').count())
  await p.click('#shuffle')
  await p.locator('#edit input').nth(1).click()
  const priorCount=parseInt(await p.textContent('#sampleCount'))
  await p.click('#chart')
  assert.equal(parseInt(await p.textContent('#sampleCount')),priorCount+1)
  if(lab==='trees'){await p.locator('#edit input').first().click();await p.click('#chart',{position:{x:120,y:160}});assert(await p.locator('#treeTrace li').count()>0)}
  const last=await p.textContent('#metricsGrid')
  await p.click('#share');assert(p.url().includes('#lab-'));await p.reload()
  assert.equal(await p.textContent('#metricsGrid'),last)
  assert.match(await p.textContent('#sampleCount'),/seed 48/)
 }
 await visit('embeddings')
 await snap('word-map')
 assert.match(await p.textContent('#report'),/mars · 0.747/)
 await p.click('#math');assert.match(await p.textContent('#report'),/rome/)
 assert.equal(await p.textContent('#ranking button:first-child output'),'0.808')
 await p.click('#presets button:nth-child(2)');assert.match(await p.textContent('#report'),/queen/)
 await p.click('#pair')
 for(const [a,b,score] of [['ocean','sea','0.839'],['guitar','ocean','0.198'],['tennis','badminton','0.774']]){
  await p.fill('#word',a);await p.fill('#against',b);await p.click('#finder button')
  assert((await p.textContent('#report')).includes(score))
 }
 await p.fill('#against','zzzzzzz');await p.click('#finder button');assert(await p.textContent('#fail'))
 await p.click('#all');await p.click('#near')
 await p.click('#moreZoom');await p.click('#lessZoom')
 await p.click('#solo');await p.focus('#ranking button');await p.keyboard.press('Enter')
 assert.equal(await p.evaluate(()=>document.activeElement.parentElement.id),'ranking')
 await p.focus('#atlas');await p.keyboard.press('ArrowRight')
 await p.click('#reset');await p.click('#recording')
 for(let i=0;i<7;i++){
  await p.locator('#segments button').nth(i).click()
  await p.waitForFunction(()=>parseFloat(document.querySelector('#segments button[style*="--p:"]:not([style*="100%"])')?.style.getPropertyValue('--p'))>0)
  assert((await p.textContent('#captionText')).length>22)
 }
 await p.keyboard.press('Escape')
 assert.match(await p.textContent('#report'),/mars/)
 await visit('learning');await p.focus('#plot');await p.keyboard.press('Enter');assert(await p.isVisible('#probe'))
 await p.click('#latent');await p.click('#input');await p.click('#resetAll');await p.click('#step');assert.equal(await p.textContent('#epoch'),'1')
 await p.click('#guided');await p.click('#filmList button:nth-child(5)');await p.click('#guided')
 assert.equal(await p.textContent('#epoch'),'1')
 await visit('attention')
 assert.equal(await p.textContent('#weight'),'62.6%')
 await p.click('#heads button:nth-child(2)');assert.equal(await p.textContent('#weight'),'42.5%')
 await p.click('#mask');await p.click('#grid');await p.click('[data-row="3"][data-key="5"]')
 assert.equal(await p.textContent('#weight'),'Masked')
 await p.click('#details');await p.selectOption('#dimension','18');await p.keyboard.press('Escape')
 await p.click('#reset');await p.click('#stages button:nth-of-type(3)')
 await p.fill('#sentence','The cat sat on the mat');await p.click('#guided');await p.click('#guided')
 assert.equal(await p.inputValue('#sentence'),'The cat sat on the mat')
 console.log('Errors',errors,failures)
 assert(!errors.length&&!failures.length)
 console.log('PASS all journeys')
}finally{await b.close()}
})()
