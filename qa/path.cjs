// Browser regression for static chapter documents, navigation and isolated code runners.
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const {books,modules}=require('../src/content/course/curriculum.cjs')
const base=process.env.LIVE_URL||pathToFileURL(path.resolve(process.argv[2]||'dist')+'/').href
const name=(t,c)=>base+(process.env.LIVE_URL?t+'/'+c:t+'-'+c+'.html')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const p=await browser.newPage({viewport:{width:1320,height:800},reducedMotion:'reduce'})
 const issues=[]
 p.on('pageerror',e=>issues.push(e.message))
 p.on('response',r=>{if(r.status()>=400)issues.push([r.status(),r.url()])})
 p.setDefaultTimeout(6000)
 let tested=0,chapters=0
 try{
  for(const [t,b] of Object.entries({course:{chapters:modules},isl:books.isl,bishop:books.prml,'from-scratch':books.scratch})){
   for(const chapter of b.chapters){
    await p.goto(name(t,chapter))
    const links=p.locator('.branch[data-selected] [data-row]')
    assert.equal(await links.count(),await p.locator('.paper').count())
    assert(await links.count()>1)
    await p.evaluate(()=>{window.bookTest=1})
    const saved=p.locator('.paper').first().locator('input[type=range], textarea').first()
    const value=await saved.evaluate(el=>{
     el.value=el.type==='range'?el.max:'test'
     el.dispatchEvent(new Event('input'))
     return el.value
    })
    await links.last().click()
    const last=await p.locator('.paper').last().getAttribute('id')
    assert(p.url().endsWith('#'+last),p.url())
    assert(await p.evaluate(id=>document.getElementById(id).getBoundingClientRect().top>=65,last))
    await links.first().click()
    assert.equal(await p.evaluate(()=>window.bookTest),1)
    assert.equal(await saved.inputValue(),value)
    if(t!=='course'){
     const count=await p.evaluate(async()=>{
      const rooms=[...document.querySelectorAll('.paper')]
      for(const el of rooms){
       const find=selector=>el.querySelector(selector)
       const click=s=>find(s).click()
       click('[data-view="explain"]')
       click('[data-view="derive"]')
       click('[data-local="stepNext"]')
       click('[data-local="stepNext"]')
       if(el.querySelectorAll('.mathPart:not([hidden])').length!==1||find('.mathPart:nth-of-type(3)').hidden)throw Error('Proof step '+el.id)
       click('[data-local="fullMath"]')
       if(el.querySelectorAll('.mathPart:not([hidden])').length!==3)throw Error('All steps')
       click('[data-view="code"]')
       click('[data-local="restoreCode"]')
       const before=find('.experiment').textContent
       click('[data-local="runCode"]')
       const status=find('[data-local="codeStatus"]')
       for(let i=0;i<120&&status.textContent.includes('Calculating');i++)await new Promise(r=>setTimeout(r,40))
       if(!status.textContent.startsWith('Chart updated')||before!==find('.experiment').textContent)throw Error(el.id+' '+status.textContent)
       click('[data-view="check"]')
       const {correct}=JSON.parse(find('[data-local="stepData"]').textContent)
       const choices=el.querySelectorAll('.answerChoice')
       for(const k of [(correct+1)%3,correct]){
        choices[k].click()
        if(find('[data-local="answerFeedback"]').dataset.right!==String(k===correct))throw Error('Answer '+el.id)
       }
       click('[data-view="explore"]')
       click('[data-local="roomReset"]')
      }
      return rooms.length
     })
     tested+=count
    }
    chapters++
   }
   console.log(t,chapters,'chapters checked,',tested,'code runs')
  }
  const first=name('isl','introduction')
  await p.goto(first+'#rows-and-features--code')
  const paper=p.locator('#rows-and-features')
  await paper.locator('textarea').waitFor()
  const input=paper.locator('textarea'),status=paper.locator('[data-local="codeStatus"]')
  assert((await paper.locator('.stepTabs').boundingBox()).y>=65)
  await input.fill('function run(){return {bars:[["X",3]],result:"Edited result"}}')
  await input.press('Control+Enter')
  await paper.getByText('Edited result',{exact:true}).waitFor()
  await input.fill('function run(){throw Error("Try again")}')
  await input.press('Control+Enter')
  await paper.locator('.problem').waitFor()
  assert.match(await status.textContent(),/Try again/)
  await paper.locator('[data-local=restoreCode]').click()
  await p.setViewportSize({width:375,height:750})
  await p.locator('.railToggle').click()
  const field=p.locator('#bookMenu input')
  await field.fill('zzznothing')
  assert(await p.locator('#noLesson').isVisible())
  await field.fill('classification')
  await field.press('Enter')
  await p.waitForURL(first+'#market-classification')
  assert(await field.isHidden())
  await p.goBack()
  await p.waitForURL(first+'#rows-and-features--code')
  await p.goForward()
  await p.waitForURL(first+'#market-classification')
  assert.deepEqual(issues,[])
  assert.equal(chapters,40)
  assert.equal(tested,125)
  console.log('PASS chapter navigation, code execution, quiz feedback, history and mobile search')
 }finally{await browser.close()}
})()
