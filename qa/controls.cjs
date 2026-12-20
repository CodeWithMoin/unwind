const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
const base=pathToFileURL(path.resolve(process.argv[2]||'dist')+'/').href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({viewport:{width:1360,height:900}})
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.setDefaultTimeout(5000)
 const visit=topic=>p.goto(base+topic+'.html'),click=s=>p.click(s)
 await visit('index')
 await click('#motion')
 assert.equal(await p.getAttribute('#motion','aria-label'),'Resume rotation')
 await click('#motion')
 await p.focus('#stars');await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter')
 await p.waitForURL('**/embeddings.html#words/**')
 await click('#spin');await click('#spin');await click('#reset')
 await visit('validation')
 for(const key of ['leakage','imbalance','scaling']){
  await click('.choices a[href="#'+key+'"]')
  await click('#vAfter')
  const first=await p.textContent('#vItem')
  await click('#vNext');assert.notEqual(first,await p.textContent('#vItem'))
  await click('#vPrev');assert.equal(first,await p.textContent('#vItem'))
  for(const end of ['End','Home']){
   await p.press('#vSetting',end)
   const [tp,tn,fp,fn,acc,rec,prec]=await p.evaluate(()=>['TP','TN','FP','FN','Acc','Recall','Precision'].map(id=>parseFloat(document.getElementById('v'+id).textContent)))
   assert.equal(tp+tn+fp+fn,200)
   assert.equal(acc,(tp+tn)/2)
   if(tp+fn)assert(Math.abs(rec-100*tp/(tp+fn))<.051)
   if(tp+fp)assert(Math.abs(prec-100*tp/(tp+fp))<.051)
  }
  await click('#vReset')
 }
 await click('details.confusion summary')
 console.log('PASS landing, map controls and validation metrics')
 await visit('learning')
 for(const btn of await p.locator('#data button').all())await btn.click()
 await click('#less');await click('#more')
 await p.selectOption('#speed',{index:0});await click('#slowerRate')
 assert.equal(await p.textContent('#rate'),'0.005')
 await click('#slowerRate')
 assert.equal(await p.textContent('#rate'),'0.002')
 assert(await p.isDisabled('#slowerRate'))
 for(const v of ['0.005','0.012','0.02','0.05']){
  await click('#fasterRate')
  assert.equal(await p.textContent('#rate'),v)
 }
 assert(await p.isDisabled('#fasterRate'))
 await p.press('#noise','End');assert.equal(await p.textContent('#noiseVal'),'45%')
 await click('#reset');assert.equal(await p.textContent('#rate'),'0.012');await p.press('#timeline','End')
 assert.equal(await p.textContent('#epoch'),'200')
 await click('#go');await p.waitForFunction(()=>+document.querySelector('#epoch').textContent>0&&+document.querySelector('#epoch').textContent<200)
 await click('#go');await click('#chart');await click('#plot');await click('#clearProbe')
 await visit('attention')
 await p.press('#temp','End')
 assert(parseFloat(await p.textContent('#weight'))<62.6)
 await p.press('#temp','Home')
 assert(parseFloat(await p.textContent('#weight'))>62.6)
 await click('#layers button');await click('#nextExample')
 await p.selectOption('#target',{index:1})
 await click('#stages button');await click('#grid');await click('#flow')
 await p.fill('#sentence','');await p.fill('#sentence','hi '.repeat(30))
 await click('#reset')
 assert.equal(await p.textContent('#weight'),'62.6%')
 console.log('PASS neural and attention controls')
 let total=0
 for(const [topic,n] of [['learning',6],['attention',7],['embeddings',7],...['trees','pca','regression','classification','descent','clustering'].map(k=>[k,4])]){
  await visit(topic)
  const legacy=topic==='learning'||topic==='attention'
  const count=await p.evaluate(async legacy=>{
    for(const clip of clips){
     const data=legacy?'data:audio/mpeg;base64,'+clip:clip
     const seconds=await new Promise((ok,fail)=>{
      const a=new Audio()
      a.onloadedmetadata=()=>ok(a.duration)
      a.onerror=()=>fail(Error('audio unavailable'))
      a.preload='metadata';a.src=data
     })
     if(!(seconds>0))throw Error('invalid audio')
    }
    return clips.length
  },legacy)
  total+=count;assert.equal(count,n)
  if(legacy){
    await click('#guided');await click('#filmPlay')
    for(const btn of await p.locator('#filmList button').all())await btn.click()
    await click('#skip')
  }
 }
 assert.equal(total,44);assert.deepEqual(errors,[])
 console.log('PASS 44 audio lengths and both original chapter menus')
 }finally{await b.close()}
})()
