const launch=require('./launch.cjs'),path=require('node:path'),assert=require('node:assert/strict')
const url=(process.env.SITE_URL?process.env.SITE_URL+'isl/introduction':require('node:url').pathToFileURL(path.resolve('dist/isl-introduction.html')).href)+'#testing-on-future-days'
const compute=require('../src/content/isl/isl-1.cjs').lessons[4].run
async function test(b,width){
 const p=await b.newPage({viewport:{width,height:800},hasTouch:width<500,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(60000)
 await p.goto(url)
 const r=p.locator('#testing-on-future-days'),q=s=>r.locator(s)
 await q('.inspectDay input').waitFor()
 const scores=await r.evaluate(root=>{
  const q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s))
  const rows=[]
  for(let i=0;i<3;i++)for(let n=21;n<=252;n+=21){
   const setup=()=>{
    all('.modeChoices button')[i].click()
    const s=q('.knob input')
    s.value=n;s.dispatchEvent(new Event('input'))
   }
   const answers=all('.prediction button').map(b=>{
    setup()
    b.click()
    if(+q('.knob input').value!==n)throw Error('Cutoff changed')
    return q('.prediction p').textContent.startsWith('Right.')
   })
   const curve=q('[data-lead-map] path').getAttribute('d').split('L').slice(1).map(point=>(72-Number(point.split(' ')[1]))/4.5)
   const end=+q('.leadChart strong').textContent
   const markers=[]
   if(n===252){
    const s=q('.inspectDay input')
    for(let d=1;d<=n;d++){
     s.value=d;s.dispatchEvent(new Event('input'))
     const pt=q('.trackDay')
     markers.push([(pt.getAttribute('cx')-31)*252/303,(72-pt.getAttribute('cy'))/4.5])
    }
   }
   rows.push({i,n,curve,answers,end,markers})
  }
  return rows
 })
 for(const {i,n,curve,answers,end,markers} of scores){
  const out=compute(i===1?2:1,n)
  assert.deepEqual(answers,[out.correct>out.baseline,out.correct<=out.baseline])
  assert.equal(out.correct-out.baseline,end)
  let net=0
  assert.deepEqual(curve,out.hits.map((hit,j)=>net+=Number(hit)-Number(out.actualUp[j])))
  markers.forEach(([x,y],j)=>{assert(Math.abs(x-j-1)<1e-7);assert.equal(y,curve[j])})
 }
 await q('.modeChoices button').nth(1).click()
 for(const [n,lead] of [[210,6],[231,0],[252,-1]]){
  await q('[data-range="'+n+'"]').press('Enter')
  assert.equal(+(await q('.leadChart strong').textContent()),lead)
  assert.equal(await p.evaluate(()=>Number(document.activeElement.dataset.range)),n)
  assert.equal(+(await q('.inspectDay input').inputValue()),n)
  assert.deepEqual(await q('.leadCuts span').allTextContents(),['6 ahead',n<231?'Extend':'Tied',n<252?'Extend':'1 behind'])
  assert.match(await q('.leadTextDay').textContent(),new RegExp('^Day '+n+' · '+(lead===0?'tied':Math.abs(lead)+' correct')))
 }
 const chart=q('[data-lead-map]')
 await chart.scrollIntoViewIfNeeded()
 await chart.click()
 const day=Number(await q('.inspectDay input').inputValue())
 // A tap lands on a whole pixel. At phone widths adjacent days can be <1px apart.
 assert(Math.abs(day-(180-31)*252/303)<2)
 assert((await q('.leadTextDay').textContent()).startsWith('Day '+day+' ·'))
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await q('[data-local=roomReset]').click()
 assert.equal(await chart.count(),0)
 assert.deepEqual(errors,[]);await p.close()
 console.log('PASS',width,'72 answers, 36 period traces, 756 day markers, cutoff keys and chart click')
}
;(async()=>{const b=await launch();try{for(const w of [1366,390,320])await test(b,w)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
