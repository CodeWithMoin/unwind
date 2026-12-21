const launch=require('./launch.cjs'),path=require('node:path'),assert=require('node:assert/strict')
const base=process.env.SITE_URL||require('node:url').pathToFileURL(path.resolve('dist')+'/').href
const route=name=>base+name+(process.env.SITE_URL?'':'.html')
const checkpoint=process.env.SITE_URL?'checkpoint-data-foundations':'milestone-1'
async function run(b,width){
 const p=await b.newPage({viewport:{width,height:800},hasTouch:width<500,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(40000)
 const hist='#sql-history ',cohort='#sql-cohort '
 const q=s=>p.locator(s)
 const see=async prefix=>assert(await q(prefix+'.codeRun').evaluate(root=>document.documentElement.scrollWidth<=innerWidth&&
  [...root.querySelectorAll('button,table,td,th,span')].every(el=>el.scrollWidth<=el.clientWidth+2||!el.clientWidth)))
 await p.goto(route('course')+'#'+checkpoint)
 await q('#'+checkpoint+' a[href$="#sql-history"]').click()
 await q(hist+'.runNext').waitFor()
 const stats=s=>q(s+'.runStats strong').allTextContents()
 const click=async (selector,i)=>q(selector).nth(i).click()
 const expected=[[1,500,3],[1,600,4],[1,600,48],[0,0,'NULL'],[1,450,32],[2,650,33],[2,450,2],[0,0,'NULL'],[1,700,2],[0,0,'NULL'],[1,1200,27],[2,770,11],[0,0,'NULL']]
 for(let i=0;i<13;i++){
  for(let k=0;k<3;k++){
   assert.equal(await q(hist+'.runSteps button[aria-pressed=true]').textContent(),['1. Arrived','2. Latest','3. Count'][k])
   assert((await q(hist+'.runNav span').textContent()).includes(String(101+i)))
   await see(hist)
   if(k===2)assert.deepEqual(await stats(hist),expected[i].map(String))
   await q(hist+'.runNext').press('Enter')
  }
 }
 for(const [k,num] of [101,102,103,109,113].entries()){
  await click(hist+'.runMenu button',k)
  assert((await q(hist+'.runNav span').textContent()).includes(String(num)))
 }
 await click(hist+'.runNav button',0)
 await click(hist+'.runNav button',1)
 await click(hist+'.runSteps button',2)
 await q(hist+'.runReset').click()
 assert((await q(hist+'.runNav span').textContent()).includes('101'))
 const rates=[['1 / 3','2','800'],['2 / 2','2','1900'],['2 / 3','2','550'],['3 / 3','3','2550']]
 for(let i=0;i<4;i++){
  await click(cohort+'.runSteps button',i>>1)
  await click(cohort+'.runMenu button',i%2)
  assert.deepEqual(await stats(cohort),rates[i])
  for(const id of i%2?[4,5,6,7]:[1,2,3]){
   await q(cohort+'[data-user="'+id+'"]').click()
   assert.equal(await q(cohort+'.runUser b').textContent(),'User '+id)
   assert.equal(await p.evaluate(()=>+document.activeElement.dataset.user),id)
   await see(cohort)
  }
 }
 await q(cohort+'.runNext').click()
 assert.deepEqual(await stats(cohort),rates[1])
 await q(cohort+'.runReset').click()
 assert.deepEqual(await stats(cohort),rates[0])
 await q(hist+'.runBack').click()
 await q('#'+checkpoint).waitFor()
 assert.equal(new URL(p.url()).hash,'#'+checkpoint)
 assert.deepEqual(errors,[]);await p.close()
 console.log('PASS',width,'39 history stages, 4 reports, 14 users, presets, reset and checkpoint return')
}
;(async()=>{const b=await launch();try{for(const width of [1366,812,390,320])await run(b,width)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
