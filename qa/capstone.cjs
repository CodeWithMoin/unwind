const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright')
const source=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8')
const page='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Case</title><style>'+source('site.css')+'</style></head><body><main>'+source('capstone.html')+'</main></body></html>'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  for (const [width,t] of [[1240,62],[812,55],[375,75],[320,0]]){
   const p=await browser.newPage({viewport:{width,height:840}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(3000)
   await p.route('https://case.test/',route=>route.fulfill({contentType:'text/html',body:page}))
   await p.goto('https://case.test/')
   const $=id=>p.locator('#cap'+id)
   const checkWidth=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   const snap=async suffix=>{if(process.env.CAP_SHOTS)await p.screenshot({path:path.join(process.env.CAP_SHOTS,'case-'+width+'-'+suffix+'.jpg'),fullPage:true})}
   await checkWidth()
   await snap('start')
   assert.equal(await $('Slider').inputValue(),'55')
   assert.match(await $('Cost').innerText(),/79 × \$3 \+ 4 × \$60 = \$477/)
   assert.match(await $('Mix').innerText(),/98.1/)
   await $('Slider').focus()
   await p.keyboard.press('ArrowRight')
   assert.equal(await $('Slider').inputValue(),'56')
   await p.evaluate(()=>{
    const slider=document.querySelector('#capSlider')
    let last=1000
    for(let i=0;i<=100;i++){
     slider.value=i
     slider.dispatchEvent(new Event('input'))
     const groups=[...document.querySelectorAll('#capGroups tr')].map(r=>[...r.cells].map(c=>c.innerText))
     const n=s=>parseInt(s)
     const reviews=groups.reduce((s,g)=>s+n(g[2])+n(g[5]),0)
     const missed=groups.reduce((s,g)=>s+n(g[3]),0)
     const actual=[...document.querySelectorAll('#capLedger td:last-child')].map(c=>Number(c.innerText.replace(/[^0-9]/g,'')))
     if(reviews>last||actual[0]!==reviews||actual[1]!==missed||actual[2]!==reviews*3+missed*60)throw Error('Threshold '+i)
     last=reviews
    }
   })
   await $('Slider').fill(String(t))
   await $('Lock').focus()
   await p.keyboard.press('Enter')
   await $('Debate').waitFor()
   assert(await $('Slider').isDisabled())
   await checkWidth()
   const expected={62:'80 × $3 + 9 × $60 = $780',55:'124 × $3 + 4 × $60 = $612',0:'1000 × $3 + 0 × $60 = $3,000'}
   if(expected[t])assert.equal(await $('Cost').innerText(),expected[t])
   const pilot=t===62
   await p.check('input[value="'+(pilot?'pilot':'hold')+'"]')
   await $('Reason').selectOption(pilot?'all':t===75?'recall':'capacity')
   await p.click('#capDecision button')
   assert.match(await $('Feedback').innerText(),/recommendation follows/)
   await p.click('#capCoach summary')
   await checkWidth()
   await snap('locked')
   await p.reload()
   assert(await $('Slider').isDisabled())
   assert.equal(await $('Slider').inputValue(),String(t))
   await $('Replay').click()
   assert(await $('Slider').isEnabled())
   assert.match(await $('Stage').textContent(),/Batch pair 2/)
   assert.doesNotMatch(await $('Cost').innerText(),/79 × \$3 \+ 4 × \$60 = \$477/)
   assert.deepEqual(errors,[])
   console.log(width+'px passed at '+t)
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
