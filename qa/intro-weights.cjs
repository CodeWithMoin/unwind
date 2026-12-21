const launch=require('./launch.cjs'),path=require('node:path'),assert=require('node:assert/strict')
const url=(process.env.SITE_URL?process.env.SITE_URL+'isl/introduction':require('node:url').pathToFileURL(path.resolve('dist/isl-introduction.html')).href)+'#rows-and-features'
const compute=require('../src/content/isl/isl-1.cjs').lessons[3].run
async function test(b,width){
 const p=await b.newPage({viewport:{width,height:800},hasTouch:width<500,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(60000)
 await p.goto(url)
 const r=p.locator('#rows-and-features'),q=s=>r.locator(s)
 await q('.chartMath summary').click()
 const actual=await r.evaluate(root=>{
  const q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s))
  const out=[]
  for(let row=1;row<=3;row++){
   all('.modeChoices button')[row-1].click()
   for(let w=0;w<=20;w++){
    const slider=q('.knob input')
    slider.value=w/10;slider.dispatchEvent(new Event('input'))
    if(!q('.prediction span').textContent.includes('row '+row+'.'))throw Error('Row mismatch')
    const scores=all('.weightScore b').map(b=>+b.textContent.slice(1,-1))
    const guesses=all('.chartMath tbody tr').map(tr=>+tr.cells[2].textContent)
    const results=all('.prediction button').map(b=>{
     b.click()
     if(!q('.prediction p').textContent)throw Error('No feedback')
     if(q('.modeChoices button[aria-pressed=true]').textContent!=='Row '+row)throw Error('Worker changed')
     if(+slider.value!==(w===0 ? .7 : 0))throw Error('Wrong comparison')
     return q('.prediction p').textContent.startsWith('Right.')
    })
    out.push({row,w,scores,guesses,results})
   }
  }
  return out
 })
 for(const {row,w,scores,guesses,results} of actual){
  const x=compute(row,w/10),after=compute(row,w?0:.7)
  const rise=after.guesses[row-1]>x.guesses[row-1]
  assert.deepEqual(results,[rise,!rise])
  assert.deepEqual(scores,[x.three,x.full].map(n=>+n.toFixed(2)))
  assert.deepEqual(guesses,x.guesses.map(v=>+v.toFixed(2)))
 }
 await q('tr[data-pick="1"]').click()
 await q('[data-weight="2"]').press('Enter')
 assert.equal(await q('.knob input').inputValue(),'2')
 assert.deepEqual(await q('.weightScore b').allTextContents(),['$10.18k','$43.63k'])
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.weight),'2')
 await q('[data-weight="0.7"]').click()
 assert.deepEqual(await q('.weightScore b').allTextContents(),['$22.45k','$40.84k'])
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await q('[data-local=roomReset]').click()
 assert.equal(await q('.prediction p').textContent(),'')
 assert.equal(await q('.modeChoices button[aria-pressed=true]').textContent(),'Row 2')
 assert.deepEqual(errors,[]);await p.close()
 console.log('PASS',width,'63 predictions, paired RMSE, 126 answer branches, row tap and preset keys')
}
;(async()=>{const b=await launch();try{for(const w of [1366,390,320])await test(b,w)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
