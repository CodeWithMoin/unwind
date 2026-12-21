// Run against the local build or set SITE_URL to a clean web root.
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
const launch=require('./launch.cjs'),labels=require('../src/content/theory/proof-steps.cjs'),questions=require('../src/content/theory/proof-questions.cjs')
const home=process.env.SITE_URL||pathToFileURL(path.resolve('dist/index.html')).href
const glossary=[
 ['MSE','mean-squared-error'],['What is CV?','cross-validation'],['BCE','log-loss'],
 ['F1','f1-score'],['root mean squared error','rmse'],['mean absolute error','mae'],
 ['how to compute RMSE','rmse'],['binary cross entropy','log-loss']
]
const exact=Object.entries(labels).flatMap(([key,steps])=>steps.map((label,i)=>{
 const slug=Array.isArray(label)?label[1]:label.toLowerCase().replaceAll(' ','-')
 return [questions[key][i],'learn-'+key+'.html#derive-'+slug]
}))
const phrases=[
 ['why does knn fail','debug.html#knn'],['Why did my SVM fail?','debug.html#svm'],['why does k-means fail','debug.html#kmeans'],
 ['why does PCA use eigenvectors','learn-pca-svd.html#derive-rotate'],['EM lower bound','learn-gaussian-mixtures.html#derive-weights'],
 ['derivative log loss','learn-logistic-regression.html#derive-log-loss'],['how to derive gini impurity','learn-decision-trees.html#derive-impurity'],
 ['normal equations','learn-linear-regression.html#derive-tilt'],['lasso coefficient zero','learn-ridge-and-lasso.html#derive-zero']
]
async function visit(browser,width){
 const page=await browser.newPage({viewport:{width,height:740},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(7000);page.setDefaultNavigationTimeout(40000)
 await page.goto(home)
 await page.keyboard.press('/')
 const search=page.locator('#findtext')
 await search.waitFor()
 const bad=await page.evaluate(cases=>{
  const box=document.querySelector('#findtext'),issues=[]
  for(const [query,url] of cases){
   box.value=query;box.dispatchEvent(new Event('input'))
   const first=document.querySelector('#hits a'),expected=window.unwindLink(url)
   if(!first||first.getAttribute('href')!==expected||first.scrollWidth>first.clientWidth+1)
    issues.push([query,expected,first?.getAttribute('href'),first?.scrollWidth,first?.clientWidth])
  }
  return issues
 },[...exact,...phrases,...glossary.map(([q,id])=>[q,'glossary.html#'+id])])
 assert.deepEqual(bad,[])
 await search.fill('what is mse')
 await search.press('Enter')
 // The glossary filters run inline. Global shortcuts load in a deferred script.
 await page.waitForURL('**#mean-squared-error',{waitUntil:'load'})
 await page.locator('#mean-squared-error').waitFor()
 for(const [q,id] of glossary){
  await page.locator('#refquery').fill(q)
  assert(await page.locator('#'+id).isVisible(),q)
 }
 for(const [q,url] of phrases.slice(-2)){
  await page.keyboard.press('Control+k')
  await search.fill(q)
  await search.press('Enter')
  const [lesson,step]=url.slice(6).split('.html#')
  const target=page.locator('#'+lesson+' [data-local="'+step+'"]')
  await target.locator('.proofFigure:visible').waitFor()
  await page.waitForURL('**#'+lesson+'--'+step,{waitUntil:'load'})
  await page.waitForFunction(()=>document.activeElement.id===location.hash.slice(1))
  assert(await target.evaluate(t=>t.getBoundingClientRect().top<innerHeight&&document.documentElement.scrollWidth<=innerWidth))
 }
 assert.deepEqual(errors,[])
 await page.close()
 console.log('PASS',exact.length,'steps,',phrases.length,'alternate phrases,',glossary.length,'glossary filters and keyboard jumps at',width)
}
;(async()=>{
 assert.equal(exact.length,141)
 const b=await launch()
 try{for(const w of [1366,390,320])await visit(b,w)}finally{await b.close()}
})()
