const launch=require('./launch.cjs'),assert=require('node:assert/strict'),path=require('node:path')
const url=process.env.SITE_URL?new URL('course/data-foundations',process.env.SITE_URL).href:
 require('node:url').pathToFileURL(path.resolve('dist/course-data-foundations.html')).href
async function run(browser,width){
 const p=await browser.newPage({viewport:{width,height:width===320?640:768},reducedMotion:'reduce'})
 p.setDefaultTimeout(7000)
 p.setDefaultNavigationTimeout(40000)
 const errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 await p.goto(url+'#frame-the-problem--derive')
 let total=0
 for(const id of ['frame-the-problem','center-and-spread']){
  const section=p.locator('#'+id)
  const next=section.locator('[data-local=proofNext]')
  const box=section.locator('.proofFigure:visible')
  for(const stage of [0,1,2]){
   await box.waitFor()
   await box.evaluate(el=>el.closest('.board').scrollIntoView({block:'center'}))
   if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'step-wageproof-'+width+'-'+id+'-'+stage+'.jpg')})
   const inputs=await box.evaluate((el,{id,stage})=>{
    const slider=el.querySelector('input')
    const get=()=>Array.from(el.querySelectorAll('.proofValues b'),n=>n.textContent)
    const data=JSON.parse(el.dataset.config)
    if(+slider.value!==data[5])throw Error('Expected settled example')
    const rows=[]
    for(let v=+slider.min;v<=+slider.max;v++){
     slider.value=v;slider.dispatchEvent(new Event('input'))
     const table=Array.from(el.querySelectorAll('tbody tr'),r=>Array.from(r.cells,c=>c.textContent))
     rows.push([v,get(),table,el.querySelector('.proofHint').textContent])
     if([...el.querySelectorAll('th,td')].some(c=>c.scrollWidth>c.clientWidth+1)||el.scrollWidth>el.clientWidth+1)throw Error('Layout at '+v+' in '+id+' step '+stage)
    }
    return rows
   },{id,stage})
   const num=s=>parseFloat(s.replaceAll(',','').replace('$',''))
   const close=(s,t)=>assert(Math.abs(num(s)-t)<.00501,s+' vs '+t)
   for(const [x,text,table,hint] of inputs){
    total++
    if(id==='frame-the-problem'){
     if(stage===0){
      close(text[0],(181+x)/3)
      assert.equal(text[1],Number(x>100)+' of 3')
     }else if(stage===1){
      assert.equal(text[0],x<370/3?'Yes':'No')
      assert.equal(text[1],x<93?'Yes':'No')
      assert.deepEqual(table[1].slice(1),[88,93,189].map(y=>y>x?'Yes':'No'))
     }else{
      assert.deepEqual(table.slice(-2).map(row=>row.slice(1)),[['1','1','0'],['0','0',String(x)]])
      assert(hint.startsWith(x===1?'Say no':x===2?'Tie':'Say yes'))
     }
    }else{
     const abs=g=>Math.abs(88-g)+Math.abs(93-g)+Math.abs(189-g)
     const sq=(88-x)**2+(93-x)**2+(189-x)**2
     if(stage===0){close(text[0],abs(x));close(text[1],sq)}
     if(stage===1){close(text[0],abs(x));close(text[1],abs(x+1));close(text[2],abs(x+1)-abs(x))}
     if(stage===2){close(text[0],(88**2+93**2+189**2)-370**2/3);close(text[1],3*(x-370/3)**2)}
    }
   }
   const buttons=box.locator('button')
   await buttons.last().click()
   await buttons.first().press('Enter')
   if(id==='center-and-spread'&&stage===2)assert.equal(await box.locator('.proofValues b').last().textContent(),'0')
   await next.click()
  }
  assert.equal(await box.count(),3)
  assert(await section.evaluate(el=>document.documentElement.scrollWidth===innerWidth))
 }
 assert.deepEqual(errors,[])
 await p.close()
 console.log('PASS',total,'pay choices and error totals, reset, keyboard and read-all at',width)
}
;(async()=>{const b=await launch()
 try{for(const w of [1366,390,320])await run(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
