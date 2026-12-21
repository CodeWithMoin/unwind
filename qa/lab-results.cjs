const {chromium}=require('playwright')
const assert=require('node:assert/strict'),path=require('node:path')
const base=process.env.SITE_URL||require('node:url').pathToFileURL(path.resolve('dist')+'/').href
const labs=['regression','classification','trees','clustering','pca','descent']
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const square=x=>x*x
function checkK(rows,train){
 assert.equal(rows.length,8)
 for(const [index,{cells,centers}] of rows.entries()){
  const groups=centers.map(()=>[])
  let cost=0
  const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
  train.forEach(p=>{
   const d=centers.map(c=>distance(p,c)),min=Math.min(...d)
   groups[d.indexOf(min)].push(p)
   cost+=min*min
  })
  const occupied=groups.filter(g=>g.length)
  const silhouette=occupied.length<=1?null:sum(occupied.flatMap(group=>group.map(p=>{
   if(group.length<2)return 0
   const a=sum(group.map(q=>distance(p,q)))/(group.length-1)
   const b=Math.min(...occupied.filter(g=>g!==group).map(g=>sum(g.map(q=>distance(p,q)))/g.length))
   return (b-a)/Math.max(a,b)||0
  })))/train.length
  assert.equal(parseInt(cells[0]),index+1)
  assert.equal(cells[1],cost.toFixed(3))
  assert.equal(cells[2],silhouette===null?'—':silhouette.toFixed(3))
 }
}
function verify({lab,train,test,labels,centers,axis,params,method},body,table,cut=.5,comparison){
 const check=v=>assert(body.includes(v),v+' missing in '+body)
 if(['regression','descent'].includes(lab)){
  const errors=test.map(p=>p.y-p.pred)
  const mse=sum(errors.map(square))/test.length
  check(Math.max(...errors.map(Math.abs)).toFixed(3))
  if(lab==='descent'){
   check(mse.toFixed(4))
   check((sum(train.map(p=>square(p.y-p.pred)))/train.length).toFixed(4))
  }else{
   const mu=sum(test.map(p=>p.y))/test.length
   check(Math.sqrt(mse).toFixed(3))
   check((1-sum(errors.map(square))/sum(test.map(p=>square(p.y-mu)))).toFixed(3))
  }
 }else if(['classification','trees'].includes(lab)){
  const matrix=Array.from({length:4},(_,i)=>test.filter(p=>2*p.c+Number(p.pred>=cut)===i).length)
  assert.deepEqual(table.map(Number),matrix)
  if(comparison){
   const describe=([a,b,c,d])=>[String(b),String(c),((a+d)*100/test.length).toFixed(1)+'%',
    b+d?(100*d/(b+d)).toFixed(1)+'%':'—',(100*d/(c+d)).toFixed(1)+'%',(2*d/(2*d+b+c)).toFixed(3)]
   const base=Array.from({length:4},(_,i)=>test.filter(p=>2*p.c+Number(p.pred>=.5)===i).length)
   assert.deepEqual(comparison.filter((_,i)=>!(i%2)),describe(base))
   if(cut!==.5)assert.deepEqual(comparison.filter((_,i)=>i%2),describe(matrix))
  }
  const [tn,fp,fn,tp]=matrix
  check(((tn+tp)*100/test.length).toFixed(1)+'%')
  check((2*tp/(2*tp+fp+fn)).toFixed(3))
  check(tp+fp?(100*tp/(tp+fp)).toFixed(1)+'%':'Undefined with no B predictions')
  check((100*tp/(tp+fn)).toFixed(1)+'%')
 }else if(lab==='clustering'){
  const groups=new Set(labels.filter(i=>i>=0))
  const noise=labels.filter(i=>i<0).length
  check('Noise · '+noise)
  for(const g of groups)check('Group '+(g+1)+' · '+labels.filter(i=>i===g).length)
  if(method==='dbscan'){
   const cores=train.filter(p=>train.filter(q=>Math.hypot(p.x-q.x,p.y-q.y)<=params.eps).length>=params.minPts)
   check(cores.length+' core dots')
  }else if(method==='hierarchical')check((train.length-groups.size)+' merges')
  else{
   const cost=sum(train.map(p=>Math.min(...centers.map(c=>square(p.x-c.x)+square(p.y-c.y)))))
   check(cost.toFixed(3))
   if(groups.size===1)check('at least two nonempty groups')
   else{
    const scores=train.map((p,i)=>{
     const mean=g=>{
      const others=train.filter((_,j)=>i!==j&&labels[j]===g)
      return sum(others.map(q=>Math.hypot(p.x-q.x,p.y-q.y)))/others.length
     }
     const a=mean(labels[i]),b=Math.min(...[...groups].filter(g=>g!==labels[i]).map(mean))
     return isNaN(a)?0:(b-a)/Math.max(a,b)
    })
    check((sum(scores)/train.length).toFixed(3))
   }
  }
 }else{
  const variance=xs=>sum(xs.map(x=>square(x-sum(xs)/xs.length)))
  const kept=variance(train.map(p=>p.x*axis.x+p.y*axis.y))
  check((100*kept/(variance(train.map(p=>p.x))+variance(train.map(p=>p.y)))).toFixed(1)+'%')
 }
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390,320,768]){
   const page=await browser.newPage({viewport:{width,height:width===320?610:768},reducedMotion:'reduce',hasTouch:width<768})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(5000)
   page.setDefaultNavigationTimeout(45000)
   let cases=0
   for(const id of labs){
    await page.goto(new URL(id+(process.env.SITE_URL?'':'.html'),base).href)
    await page.evaluate(()=>document.fonts.ready)
    const inputs=page.locator('#method input')
    const sheet=page.locator('#scoreSheet'),trigger=page.locator('#explainScores')
    if(process.env.AXE)await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
    const count=await inputs.count()
    for(let i=0;i<Math.max(1,count)+(id==='clustering'?1:0);i++){
     if(i<count)await inputs.nth(i).check()
     else if(id==='clustering'){
      await inputs.first().check()
      await page.locator('#param-k').press('Home')
     }
     if(i===1)await page.locator('#param-noise').press('End')
     if(id==='pca')await page.locator('#param-angle').press('End')
     const before=await page.locator('#metricsGrid').innerText()
     await trigger.click()
     assert(await sheet.isVisible(),id)
     assert.equal(await page.locator('.scoreHead button').evaluate(el=>document.activeElement===el),true)
     if(!i&&process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'step-scores-'+width+'-'+id+'.jpg'),quality:91})
     for(const item of await sheet.locator('summary').all())await item.press('Enter')
     const data=await page.evaluate(()=>{
      const add=p=>({...p,pred:model.predict(p.x,p.y)})
      const {method,axis,labels,centers,params}=model
      return {lab,method,axis,labels,centers,params,train:points.train.map(add),test:points.test.map(add)}
     })
     verify(data,await sheet.innerText(),await sheet.locator('#testMatrix td').allTextContents())
     if(data.method==='kmeans'){
      const table=page.locator('#kTable table')
      await table.waitFor()
      await table.evaluate(t=>t.scrollIntoView({block:'center'}))
      if(!i&&process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'step-scorek-'+width+'.jpg'),quality:91})
      const rows=await table.evaluate(el=>Array.from(el.tBodies[0].rows,(r,j)=>({
       cells:Array.from(r.cells,c=>c.textContent),
       centers:ML.fit('clustering','kmeans',points.train,{...model.params,k:j+1}).centers
      })))
      checkK(rows,data.train)
      assert.equal(parseInt(await table.locator('[aria-current] th').innerText()),data.params.k)
     }
     if(['classification','trees'].includes(id)){
      const trials=await page.evaluate(()=>{
       const original=model,input=document.querySelector('#previewCut')
       const samples=Array.from({length:101},(_,i)=>{
        input.value=i/100
        input.dispatchEvent(new Event('input',{bubbles:true}))
        return [document.querySelector('#scoreSheet').textContent,
         Array.from(document.querySelectorAll('#testMatrix td'),el=>el.textContent),input.valueAsNumber,
         Array.from(document.querySelectorAll('#cutComparison td'),el=>el.textContent)]
       })
       if(model!==original)throw Error('cutoff refitted the model')
       return samples
      })
      for(const sample of trials)verify(data,...sample)
      for(const value of ['0.25','0.75']){
       const preset=page.locator('#compareChoices button[data-at="'+value+'"]')
       await preset.press('Enter')
       assert.equal(await preset.getAttribute('aria-pressed'),'true')
       assert.equal(await page.locator('#previewCut').inputValue(),value)
       verify(data,await sheet.innerText(),await sheet.locator('#testMatrix td').allTextContents(),Number(value),await sheet.locator('#cutComparison td').allTextContents())
      }
      if(!i&&id==='classification'&&process.env.SHOTS){
       await page.locator('#cutComparison').evaluate(el=>el.scrollIntoView({block:'center'}))
       await page.screenshot({path:path.join(process.env.SHOTS,'step-cuttable-'+width+'.jpg'),quality:92})
      }
      await page.locator('#previewCut').press('Home')
      assert.equal(await page.locator('#cutLabel').textContent(),'0.00')
      await page.locator('#cutReset').click()
      assert.equal(await page.locator('#cutLabel').textContent(),'0.50')
      verify(data,await sheet.innerText(),await sheet.locator('#testMatrix td').allTextContents())
     }
     assert.equal(await sheet.evaluate(el=>el.scrollWidth-el.clientWidth),0)
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
     if(process.env.AXE&&!i){
      const issues=await page.evaluate(async()=>(await axe.run('#scoreSheet')).violations.map(v=>[v.id,v.nodes[0].target]))
      assert.deepEqual(issues,[])
     }
     if(['regression','descent'].includes(id)){
      const dots=data.test.sort((a,b)=>Math.abs(a.y-a.pred)-Math.abs(b.y-b.pred))
      const total=sum(dots.map(p=>square(p.y-p.pred)))
      const values=await page.locator('#missRank').evaluate(slider=>Array.from({length:Number(slider.max)},(_,j)=>{
       slider.value=j+1
       slider.dispatchEvent(new Event('input',{bubbles:true}))
       const bars=document.querySelector('#errorBars')
       const chosen=bars.querySelector('.chosen')
       return [document.querySelector('#oneMiss').textContent,[...bars.children].indexOf(chosen),parseFloat(chosen.style.height)]
      }))
      assert.equal(values.length,dots.length)
      for(const [j,[text,index,size]] of values.entries()){
       const {x,y,pred}=dots[j],err=square(y-pred)
       assert.equal(index,j)
       assert(Math.abs(size-100*err/square(dots.at(-1).y-dots.at(-1).pred))<.001)
       for(const s of [x.toFixed(3),y.toFixed(3),pred.toFixed(3),err.toFixed(5),(100*err/total).toFixed(1)+'%'])assert(text.includes(s),s+' in '+text)
      }
      await page.locator('#missRank').press('Home')
      assert.equal(await page.locator('#missRank').inputValue(),'1')
      await page.locator('#worstMiss').click()
      assert.equal(await page.locator('#missRank').inputValue(),String(dots.length))
      await page.locator('#errorBars').evaluate(t=>t.scrollIntoView({block:'center'}))
      if(!i&&id==='regression'&&process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'step-scoregap-'+width+'.jpg'),quality:91})
      if(width<768)await page.tap('#errorBars')
      else await page.locator('#errorBars').click()
      const j=Number(await page.locator('#missRank').inputValue())-1
      assert(Math.abs(j-dots.length/2)<=1)
      await page.evaluate(()=>{
       const ctx=plots.getContext('2d'),fill=ctx.fillText.bind(ctx)
       window.testLabels=[]
       ctx.fillText=(s,...args)=>{if(s.startsWith?.('Test · '))window.testLabels.push(s);fill(s,...args)}
      })
      if(width<768)await page.tap('#locateMiss')
      else await page.locator('#locateMiss').press('Enter')
      const gap=dots[j].y-dots[j].pred
      const label='Test · '+(gap>0?'Low':'High')+' by '+Math.abs(gap).toFixed(3)
      assert.equal(await page.evaluate(()=>window.testLabels.at(-1)),label)
      if(process.env.SHOTS&&id==='regression'&&!i)await page.screenshot({path:path.join(process.env.SHOTS,'step-foundgap-'+width+'.jpg'),quality:91})
      assert.deepEqual(await page.evaluate(()=>[probe.x,probe.y,current.showTest,document.activeElement.id]),[dots[j].x,dots[j].y,true,'chart'])
      assert.equal(await page.locator('#metricsGrid').innerText(),before)
      await trigger.click()
     }
     if(i%2)await page.locator('.scoreHead button').click()
     else await page.keyboard.press('Escape')
     assert(!await sheet.isVisible())
     assert(await trigger.evaluate(el=>el===document.activeElement))
     assert.equal(await page.locator('#metricsGrid').innerText(),before)
     cases++
    }
   }
   assert.deepEqual(errors,[])
   console.log('PASS',cases,'fits, 350 gaps, 707 cutoffs, 16 K comparisons, disclosure, overflow, focus and close at',width)
   await page.close()
  }
 }finally{await browser.close()}
})()
