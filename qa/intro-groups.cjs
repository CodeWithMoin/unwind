const launch=require('./launch.cjs'),path=require('node:path'),assert=require('node:assert/strict')
const url=(process.env.SITE_URL?process.env.SITE_URL+'isl/introduction':require('node:url').pathToFileURL(path.resolve('dist/isl-introduction.html')).href)+'#gene-expression-clustering'
const compute=require('../src/content/isl/isl-1.cjs').lessons[2].run
async function test(b,width){
 const p=await b.newPage({viewport:{width,height:800},hasTouch:width<500,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(7000);p.setDefaultNavigationTimeout(60000)
 await p.goto(url)
 const r=p.locator('#gene-expression-clustering'),q=s=>r.locator(s)
 await q('.mapSwitch').waitFor()
 await q('.chartMath summary').click()
 let checks=0
 for(let k=2;k<=5;k++){
  const model=compute(k,1)
  await q('.knob input').first().evaluate((el,k)=>{el.value=k;el.dispatchEvent(new Event('input',{bubbles:true}))},k)
  const counts=await q('.groupCounts b').allTextContents()
  assert.deepEqual(counts.map(Number),model.sizes)
  await q('.groupCounts button').last().click()
  assert.equal(await q('.groupCounts button').last().getAttribute('aria-pressed'),'true')
  await q('.mapSwitch').click()
  assert.match(await q('.cellFollow').textContent(),/now closer/)
  const state=async()=>r.evaluate(el=>[el.querySelector('.knob input').value,el.querySelector('.chartProbe').value,el.querySelector('.round').textContent,
   [...el.querySelectorAll('circle[data-probe]')].map(c=>c.getAttribute('fill'))])
  const before=await state()
  await q('.prediction button').last().click()
  assert.deepEqual(await state(),before)
  assert.equal(await q('.groupLabels p').count(),k)
  assert.match(await q('.cellFollow').textContent(),new RegExp(model.labels[+before[1]-1]))
  await q('.modeChoices button').first().click()
  assert.deepEqual(await state(),before)
  await q('[data-move="1"]').click()
  assert.match(await q('.cellFollow').textContent(),/Switched from/)
  await q('.prediction button').first().click()
  assert.equal((await state())[0],String(k))
  if(process.env.SHOTS&&k===4){
   await q('.mapSwitch').click()
   await q('.picture').evaluate(el=>el.scrollIntoView({block:'center'}))
   await p.screenshot({path:path.join(process.env.SHOTS,'step-nci-'+width+'-switch.jpg')})
  }
  checks+=await r.evaluate((el,{model,k,width})=>{
   const q=s=>el.querySelector(s),all=s=>Array.from(el.querySelectorAll(s))
   for(let j=0;j<2*model.rounds.length;j++)if(!q('[data-move="-1"]').disabled)q('[data-move="-1"]').click()
   let count=0
   const frames=2*model.rounds.length-1
   for(let t=0;t<frames;t++){
    const round=model.rounds[Math.floor(t/2)],centers=t%2?round.next:round.centers
    if(all('.groupLabels p').length!==k)throw Error('Labels lost')
    const indices=width===1366?Array.from({length:64},(_,i)=>i):[0,1,32,63]
    for(const i of indices){
     const slider=q('.chartProbe')
     slider.value=i+1
     slider.dispatchEvent(new Event('input'))
     const text=q('.cellFollow b').textContent
     if(!text.endsWith('Group '+(round.groups[i]+1))||!text.includes(model.labels[i]))throw Error('Selected sample mismatch '+text)
     const [x,y]=model.points[i]
     const expected=centers.map(([a,b])=>Math.sqrt((a-x)**2+(b-y)**2))
     const actual=all('.centerGaps b').map(el=>+el.textContent)
     if(actual.length!==k||actual.some((d,j)=>Math.abs(d-expected[j])>.005001))throw Error('Distance mismatch')
     if(!q('.centerGaps .closest').textContent.startsWith('G'+(expected.indexOf(Math.min(...expected))+1)))throw Error('Wrong center')
     count++
    }
    if(document.documentElement.scrollWidth>innerWidth)throw Error('Overflow')
    if(t<frames-1)q('[data-move="1"]').click()
   }
   return count
  },{model,k,width})
  await q('.modeChoices button').first().click()
 }
 await q('[data-local=roomReset]').click()
 assert.equal(await q('.chartProbe').inputValue(),'2')
 await q('.chartProbe').press('End')
 assert.equal(await q('.chartProbe').inputValue(),'64')
 const dot=q('circle[data-probe="5"]')
 await dot.evaluate(el=>el.dispatchEvent(new MouseEvent('click',{bubbles:true})))
 assert.equal(await q('.chartProbe').inputValue(),'5')
 await p.emulateMedia({reducedMotion:'no-preference'})
 await q('.playMap').click()
 assert.equal(await q('.playMap').textContent(),'Pause')
 await q('.chartProbe').press('ArrowRight')
 assert.equal(await q('.playMap').textContent(),'Play')
 assert.deepEqual(errors,[]);await p.close()
 console.log('PASS',width,checks,'sample inspections, four K values, both answers, switches, pause, keyboard, labels and reset')
}
;(async()=>{const b=await launch();try{for(const w of [1366,390,320])await test(b,w)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
