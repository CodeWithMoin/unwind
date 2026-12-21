const assert=require('node:assert/strict')
const launch=require('./launch.cjs')
const url=process.env.SITE_URL?process.env.SITE_URL+'isl/support-vector-machines':process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-support-vector-machines.html')).href
async function checkMargins(page,width){
 const r=page.locator('#maximum-margin')
 const values=()=>r.locator('.knob input').evaluateAll(a=>a.map(el=>el.valueAsNumber))
 const preset=i=>r.locator('[data-line-case="'+i+'"]')
 for(const i of [1,2,0]){
  if(width<500)await preset(i).tap()
  else await preset(i).press('Enter')
  assert.deepEqual(await values(),[[.75,0],[1,0],[1,.2]][i])
  assert.equal(await preset(i).getAttribute('aria-pressed'),'true')
  assert.match(await r.locator('.gapTarget').innerText(),i===1?/Widest strip/:/Best gap/)
  assert.match(await r.locator('.probeText').innerText(),i===1?/Support vectors · 2, 3, 5, 6/:/Closest to the line/)
 }
 const count=await r.evaluate(root=>{
  const q=s=>root.querySelector(s)
  const inputs=root.querySelectorAll('.knob input')
  const set=(i,v)=>{inputs[i].value=v;inputs[i].dispatchEvent(new Event('input'))}
  const pts=[[3,4],[2,2],[4,4],[1,4],[2,1],[4,3],[4,1]]
  let count=0
  for(let i=0;i<=40;i++){
   const slope=i/20
   set(0,slope)
   for(let j=-10;j<=10;j++){
    const h=j/10
    set(1,h)
    const d=pts.map(([x,y],k)=>(k<4?1:-1)*(y-2.5-h-slope*(x-3))/Math.hypot(1,slope))
    const min=Math.min(...d)
    const near=d.flatMap((v,k)=>v-min<1e-8?[k+1]:[]).join(', ')
    if(!q('.probeText').innerText.includes('· '+near+'\n')||
       !q('.gapTarget').innerText.startsWith(d.filter(v=>v>1e-8).length+' of 7')||
       Math.abs(+q('.readout strong').textContent-min)>.000501||
       Math.abs(+q('#hard-strip + g circle[fill=white]').getAttribute('cy')-(120-h*40))>1e-8)
      throw Error([slope,h,near,min,q('.picture').innerText].join(' / '))
    count++
   }
  }
  return count
 })
 assert.equal(count,861)
 await r.locator('[data-local=roomReset]').click()
 assert.deepEqual(await values(),[.75,0])
}
async function checkSlack(page,width){
 const r=page.locator('#soft-margin')
 const point=r.locator('[data-range="2"]')
 if(width<500)await point.tap()
 else await point.click()
 assert.match(await r.locator('.readout').innerText(),/Correct but too close/)
 const rows=await r.evaluate(root=>{
  const text=s=>root.querySelector(s).textContent
  const result=[]
  root.querySelectorAll('.modeChoices button').forEach((b,c)=>{
   b.click()
   for(let id=1;id<=8;id++){
    root.querySelector('[data-range="'+id+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))
    result.push([id,c,text('.slackScore'),text('.slackPoint b'),text('.slackTotal b'),text('.scorePair'),
     Array.from(root.querySelectorAll('.slackStrip i'),i=>parseFloat(i.style.width)*.06),
     Array.from(root.querySelector('.chartMath table').tBodies[0].rows,tr=>Array.from(tr.cells,td=>td.textContent))])
   }
  })
  return result
 })
 assert.equal(rows.length,40)
 const f=x=>Number(x.toFixed(3))+''
 for(const [id,c,target,one,all,bill,strips,costs] of rows){
  const {point:p,C,total,price}=require('../src/content/isl/isl-9.cjs').lessons[1].run(id,c)
  const compare=(a,b)=>c===1?f(b):f(a)+' → '+f(b)
  assert.equal(one,compare(p.initial,p.slack))
  assert.equal(all,compare(4.1875,total))
  assert(target.includes(p.label===1?'at least +1':'−1 or less'))
  assert(bill.includes(C+' ≈ '+f(price)+' penalty'))
  const fits=[c===1?4:1,c].map(i=>require('../src/content/isl/isl-9.cjs').lessons[1].run(id,i))
  assert.equal(strips.length,4)
  fits.flatMap(o=>[o.point.slack,o.total-o.point.slack]).forEach((v,i)=>assert(Math.abs(strips[i]-v)<1e-5))
  assert.deepEqual(costs,fits.map(o=>[String(o.C),f(o.size),f(C*o.total),f(o.size+C*o.total)]))
  assert(+costs[1][3]<=+costs[0][3])
 }
 assert.equal(rows.at(-1)[3],'1.375 → 3')
 assert.equal(rows.at(-1)[4],'4.188 → 3')
 await r.locator('[data-local=roomReset]').click()
 assert.equal(await r.locator('.slackPoint b').textContent(),'1.375')
}
async function checkGrid(page,width){
 const r=page.locator('#kernel-trick')
 const reach=r.getByRole('button',{name:'Reach',exact:true})
 await reach.click()
 for(const reduced of [true,false]){
  await page.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'})
  await page.waitForFunction(flag=>matchMedia('(prefers-reduced-motion: reduce)').matches===flag,reduced)
  // WebKit updates persistent MediaQueryList objects in the next rendering cycle.
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  for(const i of [0,2,3,1]){
   const g=[.03,.2,1,5][i]
   const [radius,shown,anim]=await r.evaluate((el,i)=>{
    el.querySelectorAll('.modeChoices button')[i].click()
    const ring=el.querySelector('.reachRing')
    return [ring.lastChild.r.baseVal.value,el.querySelector('.readout strong').textContent,ring.getAnimations().length]
   },i)
   assert(Math.abs(radius-200/6/Math.sqrt(g))<.001)
   assert(Math.abs(+shown-Math.exp(-g*1.7**2))<.00051)
   assert.equal(anim,reduced?0:1,'gamma '+g+' reduced motion '+reduced+' width '+width)
  }
 }
 await page.emulateMedia({reducedMotion:'reduce'})
 await r.locator('.knob input').fill('-1')
 assert.equal(await r.locator('.readout strong').textContent(),'1')
 const grid=r.locator('button[data-probe="1"]')
 if(width<500)await grid.tap()
 else await grid.press('Enter')
 for(const i of [1,2,3,0]){
  await r.locator('.modeChoices button').nth(i).click()
  const n=[140,28,52,60][i]
  assert.equal(await grid.getAttribute('aria-pressed'),'true')
  assert.equal(await r.locator('[data-miss]').count(),n)
  assert.equal(await r.locator('[data-match]').count(),400-n)
  assert.equal(await grid.textContent(),'Grid · '+n+'/400 wrong')
  assert.match(await r.locator('.readout').textContent(),i===0?/12\/21/:/21\/21/)
 }
 await r.locator('.knob input').press('Home')
 assert.equal(await r.locator('[data-miss]').count(),140)
 await r.locator('[data-local=roomReset]').click()
 assert.equal(await r.locator('[data-miss]').count(),0)
 assert.equal(await grid.getAttribute('aria-pressed'),'false')
 assert.match(await grid.textContent(),/28\/400/)
}
async function checkVotes(page,width){
 const r=page.locator('#multiclass-svm')
 for(const i of [1,2,0]){
  const button=r.locator('[data-vote-case="'+i+'"]')
  if(width<500)await button.tap()
  else await button.press('Enter')
  assert.equal(await button.getAttribute('aria-pressed'),'true')
  const coords=await r.locator('.knob input').evaluateAll(a=>a.map(el=>el.valueAsNumber))
  assert.deepEqual(coords,[1.5+i/2,2])
  assert.deepEqual(await r.locator('.scorePair b').allTextContents(),[['Red','Green'],['Red','Tie (Red, Blue, Green)'],['Blue','Blue']][i])
 }
 const values=await r.evaluate(root=>{
  const set=(i,x)=>{
   const slider=root.querySelectorAll('.knob input')[i]
   slider.value=x
   slider.dispatchEvent(new Event('input'))
  }
  const rows=[]
  for(let x=0;x<=5;x+=.25){
   set(0,x)
   for(let y=0;y<=5;y+=.25){
    set(1,y)
    rows.push([x,y,root.querySelector('.voteTrace').innerText,...Array.from(root.querySelectorAll('.scorePair b'),b=>b.innerText)])
   }
  }
  return rows
 })
 assert.equal(values.length,441)
 for(const [x,y,trace,winning,rank] of values){
  const {colors,matches,scores,byVote,byScore}=require('../src/content/isl/isl-9.cjs').lessons[3].run(x,y)
  assert.equal(winning,byVote)
  assert.equal(rank,byScore)
  assert(trace.includes(matches.map(m=>colors[m.winner]||'No vote').join(', ')))
  assert(trace.includes(scores.map(v=>+v.toFixed(3)).join(', ')))
 }
 await r.locator('[data-local=roomReset]').click()
}
async function checkCosts(page,width){
 const r=page.locator('#hinge-and-logistic-loss')
 const slider=r.locator('.knob input').last()
 const rows=await r.evaluate(root=>{
  const scores=root.querySelectorAll('.knob input')
  const rows=[]
  for(let c=0;c<3;c++){
   root.querySelector('[data-probe="'+c+'"]').click()
   for(let i=-20;i<=20;i++){
    scores[1].value=i/10
    scores[1].dispatchEvent(new Event('input'))
    rows.push([c,i,root.querySelector('.costCount').innerText,root.querySelector('.costBill').innerText,root.querySelector('.scorePair').innerText])
   }
  }
  return rows
 })
 assert.equal(rows.length,123)
 for(const [c,i,count,bill,loss] of rows){
  const m=[-4,5,12,18].filter(v=>v<i).length
  const a=[-17,-11,-3,7].filter(v=>v>=i).length
  assert(count.includes((m+a)+'/8 wrong'))
  assert(bill.includes((m*(c===1?3:1)+a*(c===2?3:1))+' cost units'))
  assert(bill.includes([20,7,5][c]+' of 41'))
  assert.match(loss,/Hinge 0.5.*Logistic 0.474/s)
 }
 await r.locator('[data-local=roomReset]').click()
 await slider.press('ArrowRight')
 const b=r.locator('[data-probe="2"]')
 if(width<500)await b.tap()
 else await b.press('Space')
 assert.match(await r.locator('.costBill').innerText(),/4 cost units/)
 await r.locator('.knob input').first().press('End')
 assert.match(await r.locator('.costBill').innerText(),/4 cost units/)
 await r.locator('[data-local=roomReset]').click()
 assert.match(await r.locator('.costBill').innerText(),/2 cost units/)
}
;(async()=>{
 const b=await launch()
 try{
  for(const width of [1366,390,320]){
   const page=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   page.setDefaultTimeout(7000)
   page.setDefaultNavigationTimeout(40000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(url+'#maximum-margin')
   await checkMargins(page,width)
   await checkSlack(page,width)
   await checkGrid(page,width)
   await checkVotes(page,width)
   await checkCosts(page,width)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   assert.deepEqual(errors,[])
   await page.close()
   console.log('PASS 861 margins, pivot, limiting points, three presets, 40 paired slack strips and cost comparisons, 8 kernel transitions, 1,600 grid predictions, 441 vote traces, 123 cutoff costs and reset at',width)
  }
 }finally{await b.close()}
})()
