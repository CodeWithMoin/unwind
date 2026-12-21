// Check sticky header clearance after pressing Next on every theory board.
const assert=require('node:assert/strict'),launch=require('./launch.cjs'),path=require('node:path')
const chapters=require('../src/content/course/curriculum.cjs').modules
async function run(browser,width,height){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 let lessons=0
 for(const chapter of chapters){
  const url=process.env.SITE_URL?new URL('course/'+chapter,process.env.SITE_URL).href:
   require('node:url').pathToFileURL(path.resolve('dist/course-'+chapter+'.html')).href
  await page.goto(url)
  await page.evaluate(()=>document.fonts.ready)
  const result=await page.evaluate(()=>{
   const lessons=[...document.querySelectorAll('.paper')],clips=[]
   for(const lesson of lessons){
    for(const group of lesson.querySelectorAll('.proofOptions')){
     const label=document.getElementById(group.getAttribute('aria-labelledby'))
     if(!label?.textContent.trim()||label!==group.previousElementSibling)clips.push([lesson.id,'missing control label'])
    }
    const next=lesson.querySelector('[data-local=proofNext]')
    for(const step of [1,2,3,0]){
     next.scrollIntoView({block:'end',behavior:'instant'})
     next.click()
     const current=lesson.querySelector('.proofPart:not([hidden])')
     for(const summary of lesson.querySelectorAll('.proofPart:not([hidden]) .proofDeep summary')){
      const {columnGap}=getComputedStyle(summary)
      if(!(parseFloat(columnGap)>=10)||summary.scrollWidth>summary.clientWidth+1)clips.push([lesson.id,step,'disclosure',summary.textContent,columnGap])
     }
     const y=current.getBoundingClientRect().top,header=Math.max(...['#mast','.railToggle'].map(s=>document.querySelector(s).getBoundingClientRect().bottom))
     if(y<header-1||y>=innerHeight-20||document.activeElement!==current)clips.push([lesson.id,step,y,header])
    }
   }
   return {n:lessons.length,clips}
  })
  assert.deepEqual(result.clips,[],chapter+' at '+width+' '+JSON.stringify(result.clips))
  lessons+=result.n
 }
 assert.equal(lessons,47)
 assert.deepEqual(errors,[])
 await page.close()
 console.log('PASS title and focus after 188 transitions across 47 lessons at',width)
}
;(async()=>{const b=await launch()
 try{for(const [w,h] of [[1366,768],[820,720],[390,780],[320,568]])await run(b,w,h)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
