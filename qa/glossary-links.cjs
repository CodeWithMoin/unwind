// Check both the glossary keyword filters and the interactive destinations.
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
const launch=require('./launch.cjs'),{aliases,terms,keyFor}=require('../src/content/reference/glossary-lessons.cjs')
const url=process.env.SITE_URL?new URL('glossary',process.env.SITE_URL).href:pathToFileURL(path.resolve('dist/glossary.html')).href
async function check(b,width){
 const p=await b.newPage({viewport:{width,height:740},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(6500);p.setDefaultNavigationTimeout(40000)
 await p.goto(url)
 await p.keyboard.press('/')
 const problems=await p.evaluate(queries=>{
  const field=document.querySelector('#findtext'),issues=[]
  for(const [target,alts] of Object.entries(queries))for(const query of alts){
   field.value='What is '+query+'?';field.dispatchEvent(new Event('input'))
   const link=document.querySelector('#hits a')
   if(link?.getAttribute('href')!==window.unwindLink(target))issues.push([query,link?.getAttribute('href')])
  }
  return issues
 },aliases)
 assert.deepEqual(problems,[])
 await p.keyboard.press('Escape')
 const {issues,links}=await p.evaluate(({queries,entries})=>{
  const field=document.getElementById('refquery'),issues=[],links=[]
  const filter=value=>{field.value=value;field.dispatchEvent(new Event('input'))}
  for(const [target,alts] of Object.entries(queries))for(const q of alts){
   filter(q)
   if(document.querySelector(target.slice(target.indexOf('#')))?.hidden!==false)issues.push(q)
  }
  filter('')
  for(const [id,href] of entries){
   const row=document.getElementById(id),link=row?.querySelector('a')
   if(!link||link.getAttribute('href')!==window.unwindLink(href)||row.scrollWidth>row.clientWidth+1)
    issues.push([id,href,link?.getAttribute('href')])
   else links.push(link.href)
  }
  for(const row of document.querySelectorAll('.refterm')){
   if(row.scrollWidth>row.clientWidth+1||row.hidden)issues.push(row.id)
  }
  return {issues,links:[...new Set(links)]}
 },{queries:aliases,entries:terms.map(([term,,,,url])=>[keyFor(term),url])})
 assert.deepEqual(issues,[])
 for(const href of links.sort()){
  await p.goto(href)
  const hash=new URL(href).hash
  if(hash==='#compare-k'){
   await p.locator('#kTable table').waitFor()
   await p.waitForFunction(()=>document.querySelector('#method input:checked')?.value==='kmeans')
   continue
  }
  await p.locator(hash).waitFor()
  if(hash.includes('--derive-'))await p.locator(hash+' .proofFigure').waitFor()
  await p.waitForFunction(hash=>{
   const y=document.querySelector(hash).getBoundingClientRect().top
   return y>=0&&y<innerHeight
  },hash).catch(()=>assert.fail('Target outside viewport '+href+' '+width))
 }
 assert.deepEqual(errors,[])
 console.log('PASS',terms.length,'glossary entries,',Object.values(aliases).flat().length,'site and local queries,',links.length,'distinct destinations at',width)
 await p.close()
}
;(async()=>{
 const b=await launch()
 try{for(const w of [1366,390,320])await check(b,w)}finally{await b.close()}
})()
