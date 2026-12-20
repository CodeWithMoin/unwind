// Run after the portable build or with SITE_URL set to a clean production root.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
const home=process.env.SITE_URL||pathToFileURL(path.resolve('dist/index.html')).href
// Learner phrasing, alternative spellings, comparisons, symptoms and practice.
const checks=[
 ["What is supervised learning?",'glossary.html#supervised-learning'],
 ["training data vs test data",'primer.html#splits'],
 ["ML regression explained simply",'regression.html'],
 ["classification vs regression",'course-data-foundations.html#frame-the-problem'],
 ["how does a model learn from data?",'course-data-foundations.html#frame-the-problem'],
 ["train test split",'primer.html#splits'],
 ["Why is my classification model only predicting one class?",'debug.html#imbalance'],
 ["How do I fix overfitting in a decision tree?",'debug.html#cart'],
 ["Why is my regression model’s RMSE so high?",'debug.html#high-rmse'],
 ["My predicted values are all too low—what went wrong?",'debug.html#predictions-too-low'],
 ["How do I choose the number of clusters in k-means?",'debug.html#cluster-count'],
 ["Why are my k-means clusters random every time?",'debug.html#k-means-starts'],
 ["Too many false positives",'debug.html#decision-cutoff'],
 ["how do I change the decision threshold?",'debug.html#decision-cutoff'],
 ["high leverage",'debug.html#high-leverage'],
 ["one point changes my regression line",'debug.html#high-leverage'],
 ["extrapolation",'debug.html#extrapolation'],
 ["predict outside training range",'debug.html#extrapolation'],
 ["bias variance tradeoff explained simply",'primer.html#bias'],
 ["precision vs recall when to use each",'primer.html#metrics'],
 ["random forest vs gradient boosting",'isl-tree-based-methods.html#boosting'],
 ["how does logistic regression work",'classification.html#try-logistic'],
 ["A/B testing sample size and statistical significance",'course-statistical-inference.html#power-and-sample-size'],
 ["what is cross validation and why use it",'glossary.html#cross-validation'],
 ["logistic regression interview",'interview.html#logistic-regression'],
 ["K-means practice",'interview.html#k-means'],
 ["How does attention work?",'attention.html'],
 ["What is R squared?",'glossary.html#r2'],
 ["KNN vs K-means",'glossary.html#knn'],
 ["How to detect overfitting",'overfitting.html'],
 ["time series",'course-applied-ml.html#forecasting'],
 ["nearest neighbours",'classification.html#try-knn'],
 ["What is a residual?",'glossary.html#residual'],
 ["Cross-validation interview",'interview.html#cross-validation-and-tuning'],
 ["where can I start",'course.html'],
 ["training loss decreases but validation loss increases",'overfitting.html'],
 ["overfitting vs underfitting",'primer.html#bias'],
 ["train validation test split",'primer.html#splits'],
 ["gradient descent intuition",'descent.html'],
 ["How do I interpret principal component analysis?",'pca.html'],
 ["When should I use an autoencoder for dimensionality reduction?",'glossary.html#autoencoder'],
 ["How does anomaly detection work without labeled data?",'course-unsupervised-learning.html#anomaly-detection'],
 ["How does logistic regression work for classification?",'course-classification.html#logistic-regression'],
 ["When should I use SVM vs. decision tree?",'glossary.html#svm'],
 ["Naive Bayes algorithm explained with an example",'course-classification.html#gaussian-naive-bayes']
]
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [1366,390]){
   const p=await b.newPage({viewport:{width,height:768},reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(8000)
   p.setDefaultNavigationTimeout(40000)
   const el=s=>p.locator(s)
   await p.goto(home)
   await p.keyboard.press('/')
   for(const [query,href] of checks){
    await el('#findtext').fill(query)
    const best=await el('#hits a').first().getAttribute('href')
    assert.equal(best,await p.evaluate(path=>window.unwindLink(path),href),query)
   }
   await el('#findtext').fill('xyzyzyzsl')
   assert(await el('#hits .empty').isVisible())
   await el('#findtext').fill('logistic regression interview')
   await p.keyboard.press('ArrowDown')
   assert.equal(await el('#hits a:nth-child(2)').getAttribute('class'),'sel')
   await p.keyboard.press('ArrowUp')
   await p.keyboard.press('Enter')
   await p.waitForURL(/interview(?:\.html)?#logistic-regression$/)
   assert.match(await el('#currentQ h2').innerText(),/ROC curve/)
   await p.keyboard.press('/')
   await el('#findtext').fill('why is my regression RMSE high')
   await p.keyboard.press('Enter')
   await p.waitForURL(/debug(?:\.html)?#high-rmse$/)
   await el('#high-rmse[open]').waitFor()
   for(const [query,path] of checks.slice(6,18)){
    await el('#refquery').fill(query)
    assert(await el('#'+path.split('#')[1]).isVisible(),query+' in troubleshooting')
   }
   await p.keyboard.press('Control+k')
   await el('#findtext').fill('classification vs regression')
   await el('#hits a').first().click()
   await el('#frame-the-problem [data-local=mini]').waitFor()
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
   assert.deepEqual(errors,[])
   console.log('PASS',checks.length,'top results, empty state, keyboard, interview, 12 local symptoms and lesson at',width)
   await p.close()
  }
 }finally{await b.close()}
})()
