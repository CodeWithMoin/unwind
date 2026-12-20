const {chromium}=require('playwright'),path=require('node:path'),{pathToFileURL}=require('node:url')
const base=pathToFileURL(path.resolve(process.argv[2]||'dist')+'/').href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({reducedMotion:'reduce'})
 for(const [width,height] of [[320,568],[360,740],[390,844],[744,780],[812,768],[912,700],[1024,640],[1280,720],[1360,910],[1440,900],[1920,1080]]){
  await p.setViewportSize({width,height})
  let outcomes=[]
  for(const id of ['regression','classification','trees','descent','clustering','pca']){
   await p.goto(base+id+'.html#guide')
   const result=await p.evaluate(()=>{
    const box=id=>document.getElementById(id).getBoundingClientRect()
    const rows=[]
    for(const b of document.querySelectorAll('#walkSteps button')){
     b.click()
     const range=document.getElementById('walkSlider')
     function measure(){
      const y=box('walkTools').y
      const overflow=box('walkNext').bottom-innerHeight
      const label=box('walkTitle').y
      return {y,overflow,label}
     }
     const list=[measure()]
     if(range)for(const n of [range.min,range.max]){range.value=n;range.dispatchEvent(new Event('input'));list.push(measure())}
     else for(const item of document.querySelectorAll('#walkTools button')){item.click();list.push(measure())}
     rows.push({travel:Math.max(...list.map(r=>r.y))-Math.min(...list.map(r=>r.y)),over:Math.max(...list.map(r=>r.overflow))})
    }
    return rows
   })
   outcomes=outcomes.concat(result.map((s,i)=>({...s,key:id+(i+1)})))
  }
  for(const row of outcomes){
   if(row.travel>1||row.over>1)throw Error(width+'px '+JSON.stringify(row))
  }
  console.log(width,outcomes.filter(s=>s.travel>1).length+' steps move',Math.max(...outcomes.map(s=>s.travel)),outcomes.filter(s=>s.over>1).length+' steps overflow',Math.max(...outcomes.map(s=>s.over)))
 }
 }finally{await b.close()}
})()
