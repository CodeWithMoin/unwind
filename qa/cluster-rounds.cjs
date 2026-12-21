const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=process.env.SITE_URL?process.env.SITE_URL+'isl/unsupervised-learning':process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-unsupervised-learning.html')).href
const {lessons}=require('../src/content/isl/isl-10.cjs')
async function checkRounds(page,width){
 const r=page.locator('#k-means')
 const states=await r.evaluate(root=>{
  const q=s=>root.querySelector(s)
  const rows=[]
  const set=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))}
  for(let i=0;i<3;i++){
   root.querySelectorAll('.modeChoices button')[i].click()
   for(let n=1;n<=4;n++){
    set(q('.knob input'),n)
    const probe=q('.chartProbe')
    for(let t=1;t<=Number(probe.max);t++){
     set(probe,t)
     rows.push([i,n,t,q('.round b').textContent,q('.classPair b').textContent,q('.blueText').textContent,q('.kmAction').textContent,q('.chartNote').textContent,
       Array.from(q('.chartMath table').tBodies[0].rows,tr=>Array.from(tr.cells,c=>c.textContent))])
    }
   }
  }
  return rows
 })
 assert.equal(states.length,36)
 const shown=n=>Number(n.toFixed(1))+''
 for(const [i,n,t,label,change,blue,action,low,contributions] of states){
  const {rounds,minimum}=lessons[2].run(i,n)
  const j=Math.floor((t-1)/2),move=t%2===0
  const {groups,before,after,stable}=rounds[j]
  const current=move?after:before
  const prior=move?before:j?rounds[j-1].after:null
  assert.equal(label,'Round '+(j+1)+' · '+(move?stable?'Settled':'Move centers':'Assign dots'))
  assert.equal(change,prior===null?shown(current):shown(prior)+' → '+shown(current))
  assert.equal(blue,'Blue · '+groups.flatMap((g,q)=>g===0?[q+1]:[]).join(', '))
  if(!move&&j)assert.equal(action,'Changed sides · '+groups.flatMap((g,q)=>rounds[j-1].groups[q]===g?[]:[q+1]).join(', '))
  assert(low.includes(current-minimum<1e-7?'Best of 127':shown(current-minimum)+' above best'))
  const centers=move?rounds[j].next:rounds[j].centers
  const expected=lessons[2].run(i,n).points.map((p,k)=>[String(k+1),groups[k]?'Red':'Blue',
   String(+( (p[0]-centers[groups[k]][0])**2+(p[1]-centers[groups[k]][1])**2 ).toFixed(3))])
  assert.deepEqual(contributions,expected)
 }
 await r.locator('[data-local=roomReset]').click()
 const slider=r.locator('.chartProbe')
 await slider.press('Home')
 assert.match(await r.locator('.round b').innerText(),/Assign dots/)
 await slider.press('ArrowRight')
 assert.equal(await slider.inputValue(),'2')
 const next=r.locator('[data-move="1"]')
 if(width<500)await next.tap()
 else await next.press('Space')
 assert.equal(await slider.inputValue(),'3')
 assert.equal(await r.locator('.kmAction').innerText(),'Changed sides · 2, 8')
 await slider.press('End')
 assert.match(await r.locator('.chartNote').innerText(),/Best of 127/)
 await r.locator('.modeChoices button').nth(1).click()
 assert.equal(await slider.inputValue(),'2')
 assert.match(await r.locator('.chartNote').allTextContents().then(a=>a.join(' ')),/1028.7 above best/)
 assert.match(await r.locator('.settledNote').innerText(),/settled.*lower total/)
 assert.match(await r.locator('.chartMath').textContent(),/217.82.*\{4, 5\}/)
}
async function checkJoins(page,width){
 const r=page.locator('#hierarchical-clustering')
 const select=r.locator('button[data-range="88"]')
 if(width<500)await select.tap()
 else await select.press('Enter')
 assert.match(await r.locator('.joinRead').innerText(),/Larger of 87.31 and 88.9.*Still separate/s)
 await r.locator('.modeChoices button').first().click()
 assert.match(await r.locator('.joinRead').innerText(),/Smaller of.*Joined at this cut/s)
 const states=await r.evaluate(root=>{
  const q=s=>root.querySelector(s)
  const rows=[]
  const set=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))}
  root.querySelectorAll('.modeChoices button').forEach((b,i)=>{
   b.click()
   for(let t=70;t<=130;t++){
    set(q('.knob input'),t)
    for(let j=1;j<=7;j++){
     set(q('.chartProbe'),j)
     rows.push([i,t,j,q('.joinRead').textContent,root.querySelectorAll('.chartMath table:last-child tbody tr').length,
      q('.nextJoin circle')?.cy.baseVal.value??null])
    }
   }
  })
  return rows
 })
 assert.equal(states.length,1281)
 for(const [i,t,j,read,n,mark] of states){
  const {height,cross}=lessons[3].run(i,t).joins[j-1]
  assert.equal(n,cross.length)
  const next=lessons[3].run(i,t).joins.find(v=>v.height>t)
  if(next)assert(Math.abs(mark-(197-2.8*(next.height-70)))<.001)
  else assert.equal(mark,null)
  assert(read.includes('→ '+Number(height.toFixed(2))))
  assert(read.includes(height<=t?'Joined at this cut':'Still separate'))
 }
 await r.locator('[data-local=roomReset]').click()
 assert.equal(await r.locator('.chartProbe').inputValue(),'2')
 assert.equal(await r.locator('.knob input').inputValue(),'105')
}
async function checkRanks(page,width){
 const r=page.locator('#choosing-a-distance')
 assert.match(await r.locator('.neighborMap').innerText(),/Red line = 2D projection/)
 const states=await r.evaluate(root=>{
  const q=s=>root.querySelector(s)
  const results=[]
  for(let i=1;i<=8;i++){
   q('[data-range="'+i+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))
   for(let j=1;j<=8;j++)if(j!==i){
    q('[data-probe="'+j+'"]').click()
    root.querySelectorAll('.modeChoices button').forEach((b,m)=>{
     b.click()
     results.push([i,j,m,[...root.querySelectorAll('.rankChoices button')].map(button=>+button.dataset.probe),
       q('.rankRead').innerText,q('.rankChoices [aria-pressed=true]').textContent,document.documentElement.scrollWidth,
       q('.distanceParts span').textContent,parseFloat(q('.distanceBar i').style.width),
       q('[data-follow-link]')?.getAttribute('x2')??null,q('[data-follow-link]')?.getAttribute('y2')??null,
       q('circle[r="13"]')?.getAttribute('stroke')])
    })
   }
  }
  return results
 })
 assert.equal(states.length,168)
 for(const [i,j,m,ids,read,pressed,w,parts,share,linkX,linkY,ringColor] of states){
  const o=lessons[4].run(i,m)
  assert.equal(w,width)
  assert.deepEqual(ids,o.order.map(p=>p.id))
  assert.equal(pressed,String(j))
  assert.equal(ringColor,'#126857')
  if(j===o.winners[m])assert.equal(linkX,null)
  else{
   const [x,y]=o.points[j-1]
   assert(Math.abs(+linkX-(27+(x-18)*8.18))<1e-8)
   assert(Math.abs(+linkY-(23+(11-y)*8.18))<1e-8)
  }
  assert(read.includes('rank '+(ids.indexOf(j)+1)+' of 7'))
  assert(read.includes(Number(o.order[ids.indexOf(j)].dist[m].toFixed(3))))
  const [map,full]=o.ranked[0].find(p=>p.id===j).dist
  assert(Math.abs(share-100*map**2/full**2)<.001)
  assert(parts.includes('On map ≈ '+Number((map**2).toFixed(1))))
  assert(parts.includes('outside map ≈ '+Number(Math.max(0,full**2-map**2).toFixed(1))))
 }
 await r.locator('[data-local=roomReset]').click()
 const tracked=r.locator('[data-probe="7"]')
 if(width<500)await tracked.tap()
 else await tracked.press('Space')
 assert.match(await r.locator('.rankRead').innerText(),/Sample 7 · rank 1 of 7/)
 await r.locator('.modeChoices button').nth(1).click()
 assert.match(await r.locator('.rankRead').innerText(),/Sample 7 · rank 7 of 7/)
 await page.emulateMedia({reducedMotion:'no-preference'})
 const n=await r.evaluate(root=>{
  root.querySelector('.modeChoices button').click()
  return root.querySelector('[data-probe="7"]').getAnimations().length
 })
 assert.equal(n,1)
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320]){
   const page=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(6500)
   page.setDefaultNavigationTimeout(40000)
   await page.goto(url+'#k-means')
   await checkRounds(page,width)
   await checkJoins(page,width)
   await checkRanks(page,width)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   assert.deepEqual(errors,[])
   await page.close()
   console.log('PASS 36 K-means frames, error comparison, membership switches, 1,281 linkage cases, 168 ranked neighbors and scrubbing at',width)
  }
 }finally{await b.close()}
})()
