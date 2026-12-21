// The course, labs and glossary use different words for the same idea. Give
// each page a few alternate labels, with no dedicated rules for full queries.
const topics={
 ...require('./glossary-lessons.cjs').aliases,
 'interview.html':['interview','interview practice','interview questions','practice questions','mock interview'],
 'glossary.html#knn':['knn vs kmeans'],
 'glossary.html#residual-sum-of-squares':['rss','sse','sum of squared errors'],
 'glossary.html#specificity':['true negative rate','tnr'],
 'glossary.html#false-positive-rate':['fpr','false alarm rate'],
 'glossary.html#recall':['sensitivity','true positive rate','tpr'],
 'glossary.html#mean-squared-error':['mse','mean square error','compute mse','mse formula'],
 'glossary.html#rmse':['root mean squared error','root mean square error','compute rmse','rmse formula'],
 'glossary.html#mae':['mean absolute error','compute mae','mae formula'],
 'glossary.html#cross-validation':['cv','k fold cross validation'],
 'glossary.html#log-loss':['binary cross entropy','negative log likelihood for classification','bce'],
 'glossary.html#f1-score':['f1','f measure','f score'],
 'pca.html':['interpret principal component analysis','interpret pca','pca plot'],
 'glossary.html#pca':['principal component analysis'],
 'glossary.html#svm':['svm vs decision tree','support vector machine'],
 'glossary.html#dbscan':['density based spatial clustering of applications with noise'],
 'glossary.html#gradient':['gradient vector','partial derivatives'],
 'debug.html#knn':['knn failure','nearest neighbor failure','knn overfitting'],
 'debug.html#kmeans':['kmeans failure','kmeans curved clusters'],
 'debug.html#svm':['svm failure','high gamma'],
 'course.html':['classical machine learning','learning plan','start here','beginner'],
 'attention.html':['attention','self attention','query key value','causal masking'],
 'embeddings.html':['word vectors','semantic space','glove','cosine similarity map'],
 'learn-logistic-regression.html':['logistic regression classification'],
 'learn-gaussian-naive-bayes.html':['naive bayes example','bayes classifier'],
 'classification.html#try-knn':['knn','nearest neighbors'],
 'classification.html#try-svm':['svm','support vector machine'],
 'learn-gradient-descent.html':['learning rate gradient updates','minimize loss'],
 'learn-nearest-neighbors.html':['k nearest neighbor','knn classifier'],
 'learn-likelihood.html':['mle','maximum likelihood estimation','maximum likelihood estimate'],
 'learn-regression-metrics.html#derive-median':['median minimizes absolute error','median minimizes absolute loss','mae derivation'],
 'learn-logistic-regression.html#derive-log-loss':['p minus y derivative','binary cross entropy gradient','log loss gradient'],
 'learn-linear-regression.html#derive-tilt':['normal equations','ols derivation','least squares slope derivation'],
 'learn-linear-regression.html#derive-unique-fit':['rank deficient design matrix','least squares unique','nonidentifiability'],
 'learn-k-means.html#derive-move':['kmeans centroid update','kmeans mean derivation'],
 'learn-gradient-descent.html#derive-stability':['gradient descent convergence condition','stable step size'],
 'learn-pca-svd.html#derive-rotate':['pca derivation','pca eigenvector','maximize projected variance'],
 'learn-decision-trees.html#derive-impurity':['gini formula','gini index derivation'],
 'learn-ridge-and-lasso.html#derive-zero':['lasso shrink to zero','lasso feature selection proof'],
 'learn-ridge-and-lasso.html#derive-shrinkage':['soft thresholding','ridge regression derivation'],
 'learn-conditional-probability.html#derive-reverse':['bayes theorem derivation'],
 'learn-k-means.html':['kmeans clustering','unsupervised cluster assignment'],
 'glossary.html#r2':['r2','coefficient of determination'],
 'debug.html#leakage':['target leakage','data leakage','label leakage'],
 'debug.html#scaling':['bad feature scaling','feature scaling','standardize features'],
 'debug.html#descent':['unstable optimization','loss diverges','learning rate too high'],
 'learn-frame-the-problem.html':['classification vs regression','value vs label','what a model learns from data','supervised learning examples','predict categories or numbers'],
 'primer.html':['learning from data','learn from data','how machine learning works','machine learning basics'],
 'primer.html#splits':['train test split','training validation test data','holdout data'],
 'primer.html#metrics':['precision vs recall','precision recall tradeoff','false positive false negative'],
 'primer.html#bias':['bias variance tradeoff','high bias high variance'],
 'learn-thresholds-roc-and-precision-recall.html':['roc curve auc','pr curve precision recall','classification metrics threshold'],
 'learn-regression-metrics.html':['rmse vs mae','regression loss','signed error','residuals'],
 'learn-bias-variance-and-learning-curves.html':['bias and variance decomposition','learning curves'],
 'learn-cross-validation-and-tuning.html':['cross validation','k fold cv','nested cross validation'],
 'learn-ridge-and-lasso.html':['ridge vs lasso','l1 vs l2 regularization'],
 'learn-testing-a-claim.html':['p value','hypothesis testing','statistical significance'],
 'learn-power-and-sample-size.html':['ab testing sample size','power analysis','experiment size significance','detectable effect'],
 'learn-multiple-tests-and-stopping.html':['multiple comparisons','bonferroni correction','peeking'],
 'learn-paired-and-clustered-data.html':['paired tests','mcnemar test'],
 'learn-censoring-and-survival.html':['kaplan meier estimator','right censoring survival analysis'],
 'learn-off-policy-evaluation.html':['inverse propensity weighting','off policy evaluation','ips'],
 'learn-causal-experiments.html':['ab testing','randomized experiment','treatment effect confidence interval'],
 'learn-deployment-drift.html':['data drift','model monitoring','population shift'],
 'isl-boosting.html':['random forest vs gradient boosting','bagging vs boosting'],
 'isl-k-means.html':['kmeans centroid initialization'],
 'debug.html#imbalance':['predicting one class','no positives','miss every positive','zero recall','always predicts negative','class imbalance'],
 'debug.html#predictions-too-low':['predicted values low','predictions too high','underprediction','overprediction'],
 'debug.html#high-rmse':['high rmse','regression large errors'],
 'debug.html#decision-cutoff':['too many false positives','too many alerts','false alarms','adjust cutoff','change decision threshold'],
 'debug.html#high-leverage':['high leverage','influential points','one point changes regression line'],
 'debug.html#extrapolation':['extrapolation','predict outside training range','unseen values'],
 'debug.html#cluster-count':['number of clusters','choose k','elbow method','silhouette score'],
 'debug.html#k-means-starts':['random clusters','unstable clustering','random initialization','kmeans random seed'],
 'overfitting.html':['overfitting','bad test scores','training accuracy high test low','generalization gap','training test error higher','train loss decreases validation loss increases']
}

// A result can make sense on its own even when the chapter title is a question.
const summaries={
 'learn-logistic-regression.html':'Logistic regression estimates a probability. A cutoff turns that probability into a class decision.',
 'learn-frame-the-problem.html':'Regression predicts a number, such as pay. Classification predicts a category, such as whether pay exceeds $100k.',
 'learn-regression-metrics.html':'Use the same three cars to compare signed errors, mean absolute error and RMSE. See why one large miss matters.',
 'learn-thresholds-roc-and-precision-recall.html':'Move the cutoff and compare false alarms with missed defaults. Follow the change in precision and recall.',
 'learn-cross-validation-and-tuning.html':'In cross-validation each part of the data takes a turn as the test for a model fitted on the remaining parts.',
 'learn-testing-a-claim.html':'A p-value asks how often a result at least this extreme would occur if the null hypothesis held.',
 'learn-power-and-sample-size.html':'Plan an A/B test. See how many people you need to detect a change at 80% or 90% power.',
 'learn-multiple-tests-and-stopping.html':'Test more metrics and see false alarms become more likely. Try a Bonferroni correction.',
 'learn-censoring-and-survival.html':'Follow five subscriptions through a Kaplan–Meier estimate. Compare a cancellation with a subscriber last seen active.',
 'isl-boosting.html':'A random forest averages trees trained separately. Gradient boosting adds trees in sequence to correct earlier errors.',
 'isl-k-means.html':'Move the starting centers and watch K-means assign eight cell samples to groups.',
 'primer.html#splits':'Fit on training data, choose a model on validation data, then evaluate it on an untouched test set.',
 'primer.html#metrics':'Precision asks how many alerts were right. Recall asks how many real cases you caught.'
}

function tokenize(text){
 const words=text.toLowerCase().normalize('NFKD')
  .replace(/[’']s\b/g,'').replace(/\ba\s*\/?\s*b\b/g,'ab')
  .replace(/\bk[\s-]*means\b/g,'kmeans').replace(/\bk[\s-]*nn\b/g,'knn')
  .replace(/\b(over|under)[ -]+fit/g,'$1fit').replace(/neighbour/g,'neighbor')
  .replace(/\br[ -]?squared\b/g,'r2').replace(/\ba[ -]b test/g,'ab test')
  .replace(/\btrade[- ]off/g,'tradeoff').replace(/\b(p)[- ]value/g,'pvalue')
  .replace(/[^a-z0-9]+/g,' ').trim()
 const ignore='a the is do i how and can of why when are my what to in it for an does work help me explain explained simply working am would should model models please with go wrong use using used each from all so went only too vs versus or on fix will did that this every which ml where algorithm algorithms detect spot identify solve'.split(' ')
 const base={calculate:'compute',calculating:'compute',computation:'compute',coefficients:'coefficient',failure:'fail',failures:'fail',fails:'fail',failing:'fail',failed:'fail',derivatives:'derivative',eigenvectors:'eigenvector',equations:'equation',derive:'derivation',deriving:'derivation',proof:'derivation',proving:'derivation',questions:'question',decreasing:'decreases',increasing:'increases',optimisation:'optimization',predicted:'predict',predictions:'predict',prediction:'predict',predicts:'predict',predicting:'predict',learns:'learn',trains:'train',training:'train',testing:'test',tests:'test',values:'value',forests:'forest',trees:'tree',classes:'class',clusters:'cluster',clustering:'cluster',neighbors:'neighbor',errors:'error',scores:'score',splits:'split',categories:'category',overfit:'overfitting',underfit:'underfitting',regularisation:'regularization',randomised:'randomized'}
 return [...new Set(words.split(' ').filter(w=>w&&!ignore.includes(w)).map(w=>Object.hasOwn(base,w)?base[w]:w))]
}

function finder(rows,terms){
 const docs=rows.map(([title,sub,path,extra,tag,topics=[]])=>{
  const name=terms(title),labels=topics.map(terms),details=terms(sub+' '+tag+' '+extra)
  if(tag.startsWith('Troubleshoot'))details.push('fail')
  return {title,sub,path,tag,name,labels,details}
 })
 return input=>{
  const words=terms(input)
  if(!input.trim())return docs.slice(0,10)
  if(!words.length)return docs.filter(d=>['Course','Start here','Interview'].includes(d.tag)).concat(docs.filter(d=>d.tag==='Interactive lab')).slice(0,10)
  const question=words.includes('interview')||words.includes('practice')
  const define=/\b(define|definition|meaning|what is|what are)\b/i.test(input)
  const problem=/\b(fail\w*|fix|detect|spot|bad|low|why|poor|high|problem|wrong|unstable|too|every|only|overfit\w*|underfit\w*)\b/i.test(input)
  const same=xs=>xs.length===words.length&&words.every(w=>xs.includes(w))
  const scores=[]
  for(const doc of docs){
   const {name,labels,details,tag}=doc
   let score=0,hits=0
   for(const w of words){
    if(name.includes(w))score+=12
    else if(labels.some(label=>label.includes(w)))score+=9
    else if(details.includes(w))score+=3
    else if(w.length>=3&&name.some(x=>x.startsWith(w)))score+=4
    else continue
    hits++
   }
   if(hits<Math.ceil(words.length*.6))continue
   if(same(name))score+=70
   if(labels.some(same))score+=58
   else if(labels.some(l=>l.length>=2&&l.every(x=>words.includes(x))))score+=24
   if(hits===words.length){
    score+=18
    if(tag==='Interactive lab')score+=define?2:6
    if(tag==='Course'||tag==='Interview')score+=8
    if(tag==='Glossary'&&define)score+=20
    if(tag.startsWith('Lesson ')&&!define)score+=4
    if(tag==='Experiment')score+=4
    if(tag==='Foundations')score+=3
    if(tag==='Worked example'&&problem)score+=28
    if(tag.startsWith('Troubleshoot')&&problem)score+=20
    if(tag==='Interview question'&&question){
     score+=22
     const subject=terms(doc.sub.split(' · ')[0])
     if(subject.length&&subject.every(w=>words.includes(w)))score+=32
     else if(subject.some(w=>words.includes(w)))score+=12
    }
   }
   if(tag==='Theory step'&&!same(name)&&!labels.some(same)){
    // Don't let three steps crowd out the lesson on broad subject searches.
    if(!words.some(w=>(name.includes(w)||labels.some(l=>l.includes(w)))&&w!=='derivation'))continue
    if(words.includes('derivation'))score+=12
    else if(hits<words.length||words.length<2)score*=.53
   }
   if(tag==='Interview question'&&!question)score*=.64
   if(tag==='Interactive lab'&&/^how\b/i.test(input))score+=5
   if(tag==='Glossary'&&!define&&/^how\b/i.test(input))score*=.7
   scores.push({doc,score:score*hits/words.length})
  }
  return scores.sort((a,b)=>b.score-a.score).slice(0,30).map(s=>s.doc)
 }
}
module.exports={topics,summaries,tokenize,finder}
