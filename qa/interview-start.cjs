// Use SITE_URL=https://unwind.moinuddin.app/ to verify clean links on the published site.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const home=process.env.SITE_URL
const url=home?new URL('interview',home).href:pathToFileURL(path.resolve('dist/interview.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const failures=[]
  for(const width of [1366,390,320]){
   const p=await b.newPage({viewport:{width,height:width===320?568:768},reducedMotion:width===390?'no-preference':'reduce'})
   p.setDefaultTimeout(5000)
   p.on('pageerror',e=>failures.push(e.message))
   const $=s=>p.locator(s)
   async function check(id,first=false){
    await p.evaluate(()=>document.fonts.ready)
    await p.waitForTimeout(350)
    const result=await p.evaluate(()=>({
     current:location.hash.slice(1),y:scrollY,open:document.querySelector('.questionIndex').open,
     question:document.querySelector('#currentQ h2').innerText,
     top:document.querySelector('#currentQ h2').getBoundingClientRect().top,
     bottom:document.querySelector('#currentQ h2').getBoundingClientRect().bottom,
     height:innerHeight,over:document.documentElement.scrollWidth>innerWidth,
     deck:JSON.parse(document.querySelector('#deck').textContent)
    }))
    const key=id||result.deck[0][0]
    if(result.current!==key||result.question!==result.deck.find(r=>r[0]===key)[3]||
       result.open||result.over||first&&result.y>2||!first&&(result.top<42||result.bottom>result.height))
     failures.push({width,key,...result,deck:undefined})
   }
   await p.goto(url)
   await check('',true)
   if(width===1366){
    const cards=await $('#deck').evaluate(el=>JSON.parse(el.textContent))
    for(const [id,,,prompt] of cards){
     await $('.questionIndex summary').click()
     await $('.questionIndex a[href="#'+id+'"]').press('Enter')
     assert.equal(await $('#currentQ h2').innerText(),prompt)
     assert.equal(new URL(p.url()).hash,'#'+id)
     assert.equal(await $('.questionIndex').evaluate(el=>el.open),false)
    }
   }
   await p.goto(url+'#logistic-regression')
   await check('logistic-regression')
   await p.reload()
   await check('logistic-regression')
   await $('.questionIndex summary').click()
   await $('.questionIndex a[href="#treatment-uplift"]').press('Enter')
   await check('treatment-uplift')
   await $('#currentQ textarea').fill('Estimate the benefit')
   await $('#currentQ button').filter({hasText:'Reveal answer'}).click()
   await $('#currentQ .selfRow button').first().click()
   await p.goto(url+'#review')
   await check('treatment-uplift')
   assert.equal(await $('#focusSet').inputValue(),'review')
   await p.close()
  }
  assert.deepEqual(failures,[])
  console.log('PASS interview entry, deep link, reload, question index and review on laptop and two phone sizes')
 }finally{await b.close()}
})()
