const launch=require('./launch.cjs'),path=require('node:path'),assert=require('node:assert/strict')
const url=(process.env.SITE_URL?process.env.SITE_URL+'isl/statistical-learning':require('node:url').pathToFileURL(path.resolve('dist/isl-statistical-learning.html')).href)+'#overfitting'
const fit=require('../src/content/isl/isl-2.cjs').lessons[1].run
async function test(b,width){
 const p=await b.newPage({viewport:{width,height:800},hasTouch:width<500,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(60000)
 await p.goto(url)
 const r=p.locator('#overfitting'),q=s=>r.locator(s)
 await q('.chartMath summary').click()
 const scores=await q('.incomeGrid tbody tr').evaluateAll(rows=>rows.map(row=>Array.from(row.cells).map(c=>Number(c.textContent.replace('✓ ','')))))
 for(let i=0;i<10;i++){
  const k=2*i+1,folds=fit(k,0).folds
  assert.deepEqual(scores[i],[k,...folds,folds.reduce((a,b)=>a+b)/3].map(v=>+v.toFixed(2)))
 }
 for(const [i,k] of [3,5,7,5].entries()){
  const el=q('[data-income-fold="'+i+'"]')
  await el.press('Enter')
  assert.equal(await q('.knob input').inputValue(),String(k))
  assert.equal(await q('.incomeGrid .activeK th').textContent(),String(k))
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.incomeFold),String(i))
  const expected=Math.min(i,2)
  assert.equal(await q('.modeChoices [aria-pressed=true]').textContent(),[1,4,7].map(t=>t+expected).join(', ')+'…')
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 const cases=await r.evaluate(root=>{
  const q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s))
  const data=[]
  for(let i=0;i<3;i++)for(let k=1;k<=19;k+=2){
   all('.modeChoices button')[i].click()
   const slider=q('.knob input')
   slider.value=k;slider.dispatchEvent(new Event('input'))
   for(const btn of all('.prediction button')){
    btn.click()
    if(all('.modeChoices button')[i].getAttribute('aria-pressed')!=='true')throw Error('Changed hidden people')
    data.push([i,k,+slider.value,q('.prediction p').textContent])
    q('.compareKeys button').click()
    if(+slider.value!==k)throw Error('Failed to restore K')
   }
  }
  return data
 })
 for(const [j,[split,k,to,text]] of cases.entries()){
  const a=fit(k,split).folds[split],z=fit(to,split).folds[split]
  assert.equal(to,k===5?1:5)
  assert(text.includes('from '+(+a.toFixed(2))+' to '+(+z.toFixed(2))))
  assert.equal(text.startsWith('Right.'),(z>a)===(j%2===0))
 }
 assert.deepEqual(errors,[]);await p.close()
 console.log('PASS',width,'40 loss cells, four winners, 60 predictions preserving folds and restoring K')
}
;(async()=>{const b=await launch();try{for(const w of [1366,390,320])await test(b,w)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
