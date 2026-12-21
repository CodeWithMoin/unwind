// These worked examples rely on specific lab presets. Fail if their predictions change.
const launch=require('./launch.cjs'),assert=require('node:assert/strict')
const root=process.env.SITE_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist')+'/').href
const answers=require('../src/content/theory/experiment-answers.cjs')
const check=(id,...values)=>values.forEach(v=>assert(answers[id].join(' ').includes(v),id+' should explain '+v))
async function run(b,width){
 const p=await b.newPage({viewport:{width,height:768},reducedMotion:'reduce'})
 p.setDefaultTimeout(8500)
 p.setDefaultNavigationTimeout(45000)
 const errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 const visit=async url=>{
  const [lab,frag]=url.split('#')
  await p.goto(root+lab+(root.startsWith('file:')?'.html':'')+(frag?'#'+frag:''))
 }
 const move=(selector,x)=>p.locator(selector).evaluate((el,x)=>{el.value=x;el.dispatchEvent(new Event('input'))},x)
 const scores=()=>p.locator('#metricsGrid strong').allTextContents()
 const recount=()=>p.evaluate(()=>[points.train,points.test].map(rows=>{
  const num=rows.filter(r=>+(model.predict(r.x,r.y)>=.5)===r.c).length
  return (100*num/rows.length).toFixed(1)+'%'
 }))
 await visit('regression#try-lasso')
 for(const penalty of [.01,.10]){
  await move('#param-lambda',penalty)
  const value=await p.evaluate(()=>Math.sqrt(points.test.reduce((sum,t)=>sum+(t.y-model.predict(t.x))**2,0)/points.test.length).toFixed(3))
  check('ridge-and-lasso',value)
  assert.equal((await scores())[1],value)
 }
 await visit('regression#guide-4')
 await p.locator('#walkTools button').first().waitFor()
 for(const [i,gap] of ['6.56','3.35'].entries()){
  await p.locator('#walkTools button').nth(i).click()
  for(let j=0;j<10&&!(await p.innerText('#walkResult')).includes('90 hp. Actual');j++)await p.press('#chart','ArrowRight')
  assert((await p.innerText('#walkResult')).includes('Miss '+gap+' mpg'),await p.innerText('#walkResult'))
  check('regression-metrics',gap)
 }
 await visit('trees#try-boosting')
 await p.locator('#shapes button').nth(1).click()
 await move('#param-noise',30)
 for(const count of [1,16]){
  await move('#param-trees',count)
  const numbers=await recount()
  check('gradient-boosting',...numbers)
  assert.deepEqual((await scores()).slice(0,2),numbers)
 }
 for(const [key,id] of [['svm','kernel-svm'],['bayes','gaussian-naive-bayes']]){
  await visit('classification#fix-'+key)
  for(const side of ['before','after']){
   await p.click('#'+side)
   const test=(await recount())[1]
   assert.equal((await scores())[1],test)
   check(id,test)
  }
 }
 await visit('validation#imbalance')
 await p.click('#vAfter')
 await move('#vSetting',4)
 for(const count of [11,19]){
  assert.equal(await p.locator('#vDots .miss:not(.flaw)').count(),count)
  check('deployment-drift',count+' false alarms')
  if(count===11)await p.click('#vAction')
 }
 await visit('validation#scaling')
 for(const [mode,levels] of [['Before',['56%','94%']],['After',['93.5%','93.5%']]]){
  await p.click('#v'+mode)
  for(const [i,value] of levels.entries()){
   await move('#vSetting',i?0:3)
   assert.equal(await p.innerText('#vAcc'),value)
   check('prepare-features',value)
   check('causal-experiments',value)
  }
 }
 for(const [word,top] of [['piano',['violin','cello']],['tennis',['badminton','tournament','golf','volleyball','wimbledon']]]){
  await visit('embeddings#words/'+word)
  await p.locator('#resultTitle').filter({hasText:word}).waitFor()
  assert.deepEqual((await p.locator('#ranking button span').allTextContents()).slice(0,top.length),top)
 }
 await visit('case-study')
 for(const [cut,missed] of [[55,[3,1]],[70,[6,12]]]){
  await move('#capSlider',cut)
  assert.deepEqual(await p.locator('#capGroups tr').evaluateAll(rs=>rs.map(r=>Number(r.cells[3].textContent))),missed)
 }
 assert.deepEqual(errors,[])
 await p.close()
 console.log('PASS Auto, lasso, boosting, Bayes, SVM, drift, scaling, rankings and fraud examples at',width)
}
;(async()=>{const b=await launch()
 try{for(const w of [1366,390,320])await run(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
