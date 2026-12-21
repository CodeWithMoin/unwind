const assert=require('node:assert/strict')
const launch=require('./launch.cjs')
const url=process.env.SITE_URL?process.env.SITE_URL+'isl/tree-based-methods':process.env.CHAPTER_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/isl-tree-based-methods.html')).href
const run=require('../src/content/isl/isl-8.cjs').lessons[3].run
const cash=v=>'$'+Math.exp(v).toFixed(1)+'k'
;(async()=>{
 const b=await launch()
 try{
  for(const width of [1366,390,320]){
   const p=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<500})
   p.setDefaultTimeout(10000)
   p.setDefaultNavigationTimeout(40000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url+'#random-forests-and-out-of-bag-error')
   const r=p.locator('#random-forests-and-out-of-bag-error')
   const probe=r.locator('.chartProbe')
   await probe.press('ArrowRight')
   assert.equal(await probe.inputValue(),'2')
   assert(await probe.evaluate(e=>document.activeElement===e))
   const tree1=r.locator('[data-probe="1"]')
   if(width<500)await tree1.tap()
   else await tree1.click()
   assert.equal(await probe.inputValue(),'1')
   let total=0
   for(const mode of [1,2]){
    await r.locator('.knob button').nth(mode-1).click()
    for(let count=5;count<=100;count+=5){
     const result=await r.evaluate((root,count)=>{
      const q=s=>root.querySelector(s)
      const set=(el,i)=>{el.value=i;el.dispatchEvent(new Event('input'))}
      set(q('.knob input'),count)
      const list=[]
      for(let j=1;j<=count;j++){
       set(q('.chartProbe'),j)
       list.push([q('.treeVote b').textContent,q('.treeVote .classPair span').textContent,q('.treeVote .classPair b').textContent,
        Array.from(root.querySelectorAll('.treeBag span'),v=>+v.textContent),
        root.querySelectorAll('.treeBag .inBag').length,q('.picture > .classPair b').textContent])
      }
      return [list,q('.picture').textContent,root.ownerDocument.documentElement.scrollWidth]
     },count)
     const o=run(count,mode)
     const [list,txt,w]=result
     assert.equal(w,width)
     assert(txt.includes(count===5?'No votes for players 6 and 13':'All 24 players have a vote.'))
     assert.equal(list.length,count)
     list.forEach(([title,why,guess,bag,copies,mean],j)=>{
      const v=o.first.votes[j]
      assert(title.startsWith('Tree '+(j+1)+' · '+copies+' cop'))
      assert(why.includes(copies?'excluded':'eligible'))
      assert.equal(guess,cash(v.value))
      assert.equal(mean,cash(o.first.oob))
      assert.equal(copies,v.copies)
      assert.deepEqual(bag,o.bags[j].map(t=>t+1))
      total++
     })
     if(process.env.SHOTS&&count===100&&mode===1)await r.locator('.picture').screenshot({path:process.env.SHOTS+'/step-votes'+width+'.jpg'})
    }
   }
   await r.locator('[data-local=roomReset]').click()
   assert.equal(await probe.inputValue(),'1')
   assert.equal(await probe.getAttribute('max'),'10')
   assert.deepEqual(errors,[])
   await p.close()
   console.log('PASS',total,'tree inspections including all draws, omissions, estimates and reset at',width)
  }
 }finally{await b.close()}
})()
