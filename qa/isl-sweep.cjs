// Run after node build.cjs dist. Pass chapter numbers to narrow the run.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
const {chapters}=require('../src/content/course/curriculum.cjs').books.isl
const targets=process.argv.length>2?process.argv.slice(2).map(Number):chapters.map((_,i)=>i+1)
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const issues=[]
 try{
  for(const n of targets){
   const url=process.env.ISL_URL?process.env.ISL_URL+chapters[n-1]:
    pathToFileURL(path.resolve('dist/isl-'+chapters[n-1]+'.html')).href
   const {lessons}=require('../src/content/isl/isl-'+n+'.cjs')
   for(const width of [1366,390]){
    const page=await b.newPage({viewport:{width,height:820},reducedMotion:'reduce'})
    page.on('pageerror',e=>issues.push([url,width,e.message]))
    try{
     await page.goto(url)
     const count=await require('./sweep.cjs')(page,lessons)
     console.log('PASS',chapters[n-1],width,count)
    }catch(e){
     console.error('FAIL',n,width,e.message.slice(0,300))
     process.exitCode=1
    }finally{await page.close()}
   }
  }
  assert.deepEqual(issues,[])
 }finally{await b.close()}
})()
