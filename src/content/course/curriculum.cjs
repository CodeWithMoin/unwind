// URL keys are explicit, so changes to lesson headings won't break old links.
const modules=['data-foundations','math','regression','classification','trees-and-ensembles','model-evaluation','unsupervised-learning','statistical-inference','applied-ml']
const books={
 isl:{
  name:'Statistical learning',headline:'Learn by doing',
  intro:'This companion to the learning plan follows An Introduction to Statistical Learning (ISL). Start with the Wage data or jump to any chapter. Progress here is tracked separately.',
  reference:'An Introduction to Statistical Learning with Applications in R',author:'James, Witten, Hastie and Tibshirani (2013)',
  chapters:['introduction','statistical-learning','linear-regression','classification','resampling','model-selection','nonlinear-models','tree-based-methods','support-vector-machines','unsupervised-learning'],
  paths:[
   'how-many-bikes-will-we-need predicting-a-shortage finding-similar-stations rows-and-features testing-on-future-days',
   'prediction-and-inference overfitting bias-variance-and-noise bayes-error nearest-neighbors',
   'least-squares confidence-and-prediction-intervals multiple-regression interactions leverage-and-influence',
   'logistic-regression confounding linear-discriminant-analysis quadratic-discriminant-analysis decision-thresholds',
   'validation-split leave-one-out cross-validation bootstrap-sampling bootstrap-uncertainty',
   'subset-selection choosing-model-size ridge-and-lasso pcr-and-pls high-dimensional-data',
   'basis-functions regression-splines smoothing-splines local-regression generalized-additive-models',
   'splitting-a-tree pruning impurity random-forests-and-out-of-bag-error boosting',
   'maximum-margin soft-margin kernel-trick multiclass-svm hinge-and-logistic-loss',
   'principal-components pca-reconstruction k-means hierarchical-clustering choosing-a-distance'
  ]
 }
}
const readingKeys={
 isl:books.isl.chapters,
 bishop:['introduction','probability-distributions','linear-regression','linear-classification','neural-networks','kernels','sparse-kernels','graphical-models','mixtures-and-em','approximate-inference','sampling','continuous-latent-variables','sequences','combining-models'],
 scratch:['linear-regression','regression-extensions','discriminative-classifiers','generative-classifiers','decision-trees','tree-ensembles','neural-networks']
}
const chapterRows=(prefix,i)=>books[prefix].paths[i].split(' ').map(p=>prefix+'-'+p)

books.prml={
 name:'Pattern recognition',headline:'Reason with uncertainty',
 intro:'What can you learn from a handful of noisy observations? Work through probabilities, build models and measure how certain their answers are.',
 reference:'Pattern Recognition and Machine Learning',author:'Christopher M. Bishop (2006)',referenceId:'bishop',
 chapters:readingKeys.bishop,paths:[
 'squared-error bayes-rule reject-option decision-costs',
 'predictive-smoothing conditional-gaussian student-t circular-data',
 'basis-regression bayesian-uncertainty equivalent-kernel model-evidence',
 'fisher-discriminant generative-or-discriminative softmax-classification bayesian-classification',
 'hidden-units backpropagation early-stopping mixture-density',
 'kernel-regression local-averages gaussian-process length-scale',
 'support-vectors support-vector-regression relevance-vectors',
 'explaining-away sum-product max-sum',
 'soft-assignments expectation-maximization bernoulli-mixtures likelihood-bound',
 'mean-field variational-regression logistic-bound expectation-propagation',
 'importance-sampling metropolis-hastings gibbs-sampling hamiltonian-monte-carlo',
 'probabilistic-pca latent-variable-em kernel-pca independent-components',
 'forward-backward viterbi kalman-filter particle-filter',
 'bayesian-model-averaging ensemble-correlation adaboost mixture-of-experts'
 ]
}


books.scratch={
 name:'Machine learning from scratch',headline:'Build the model yourself',
 intro:'Start with a small dataset and a prediction. Trace the calculation, change the code and check the result against a case you can solve by hand.',
 reference:'Machine Learning from Scratch',author:'Danny Friedman (online edition)',
 chapters:readingKeys.scratch,paths:[
 'fit-a-line loss-and-likelihood test-predictions',
 'regularization bayesian-ridge poisson-regression',
 'softmax-gradient perceptron fisher-projection',
 'gaussian-classifier covariance naive-bayes',
 'regression-tree tied-features categorical-splits',
 'out-of-bag-error feature-sampling gradient-boosting',
 'hidden-layer gradient-check training-loop'
 ]
}
module.exports={modules,books,chapterRows,readingKeys}
