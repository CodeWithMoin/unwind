const launch=require('./launch.cjs'),path=require('node:path'),assert=require('node:assert/strict')
const base=process.env.SITE_URL||require('node:url').pathToFileURL(path.resolve('dist')+'/').href
const url=base+(process.env.SITE_URL?'coding':'coding.html')
async function test(b,width){
 const p=await b.newPage({viewport:{width,height:768},hasTouch:width<500,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(40000)
 await p.goto(url+'#time-folds')
 const f=p.locator('#time-folds'),a=p.locator('#paired-bootstrap')
 const btn=(r,k,i)=>r.locator('[data-key="'+k+'"] button').nth(i)
 const click=(r,k,i)=>btn(r,k,i).click()
 const layout=async r=>assert(await r.evaluate(root=>document.documentElement.scrollWidth<=innerWidth&&[...root.querySelectorAll('.codeRun *')].every(el=>el.scrollWidth<=el.clientWidth+2||!el.clientWidth)))
 for(let mode=0;mode<2;mode++){
  await click(f,'mode',mode)
  assert.equal(await btn(f,'fold',0).isVisible(),!mode)
  for(let gap=0;gap<=3;gap++){
   const input=f.locator('input')
   await input.press('Home')
   for(let j=0;j<gap;j++)await input.press('ArrowRight')
   for(let fold=0;fold<2-mode;fold++){
    if(!mode)await click(f,'fold',fold)
    const tiles=f.locator('.foldTokens').last().locator('div')
    const ids=await tiles.evaluateAll(els=>els.map(el=>[el.querySelector('b').textContent,el.lastElementChild.textContent]))
    assert.deepEqual(ids.filter(([role])=>role==='Test').map(row=>row[1]),[mode?'#1':fold?'#4':'#0 #3'])
    const train=ids.filter(([role])=>role==='Train').map(row=>row[1])
    const allowed=gap<3-mode
    assert.equal(await f.locator('.runCalculation').isVisible(),allowed)
    if(allowed)assert.deepEqual(train,(mode?['#0','#2']:['#1','#2','#5','#0 #3']).slice(0,3-mode+fold-gap))
    await layout(f)
   }
  }
  await f.locator('.runNext').click()
  assert.equal(await f.locator('input').inputValue(),'0')
 }
 await f.locator('.runReset').click()
 await f.locator('.runNext').click()
 assert.equal(await btn(f,'fold',1).getAttribute('aria-pressed'),'true')
 for(let mode=0;mode<3;mode++){
  await click(a,'mode',mode)
  for(let i=0;i<4;i++){
   await click(a,'draw',i)
   const actual=(await a.locator('.runStats strong').allTextContents()).map(parseFloat)
   assert.deepEqual(actual,[[ -33.333,0,[-100,0,0,100][i] ],[0,0,0],[33.333,50,[0,50,50,100][i]]][mode])
   await layout(a)
  }
 }
 await a.locator('.runNext').press('Enter')
 assert.equal(await btn(a,'draw',0).getAttribute('aria-pressed'),'true')
 await a.locator('.runReset').click()
 assert.equal(await btn(a,'draw',1).getAttribute('aria-pressed'),'true')
 assert.deepEqual(errors,[]);await p.close()
 console.log('PASS',width,'12 fold views and 12 paired draws, interrupted, reset, keyboard')
}
;(async()=>{const b=await launch();try{for(const w of [1366,812,390,320])await test(b,w)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
