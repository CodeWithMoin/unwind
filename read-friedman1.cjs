module.exports = [
  {
    chapter: 1,
    title: 'Where did the intercept go?',
    sections: [
      ['Concept', 'https://dafriedman97.github.io/mlbook/content/c1/concept.html', 'Follow both derivations of the fitted line. With independent, zero-mean Gaussian errors of equal variance, the only part of the log likelihood that depends on the coefficients is a negative multiple of the squared error sum.'],
      ['Construction', 'https://dafriedman97.github.io/mlbook/content/c1/construction.html', 'Trace the column of ones through training and prediction. If fitting adds the intercept column internally, what shape should new rows have when multiplied by the learned weights?'],
      ['Implementation', 'https://dafriedman97.github.io/mlbook/content/c1/code.html', 'Compare how the scikit-learn example and the statsmodels array example include an intercept. Test both on a row of zeros, where the prediction should equal the intercept.']
    ],
    lesson: 'linear-regression',
    question: 'Your least-squares routine trains on x = [1, 2, 3] and y = [4, 5, 9]. It prepends a column of ones and saves two weights. Prediction fails when given two new rows with one feature each, 0 and 4. How would you fix it and what output should a unit test expect?',
    answer: 'The feature and target means are 2 and 6. The centered products sum to 5 and the squared input deviations sum to 2, so the slope is 2.5. The intercept is 6 − 2.5 × 2 = 1. Save whether training added the constant and repeat that step for new rows. Multiplying [[1, 0], [1, 4]] by the weight vector [1, 2.5] gives [1, 11]. The zero input catches a missing intercept immediately.',
    limit: 'Adding a second constant column makes the normal equations singular. Give one routine responsibility for adding the intercept, validate the feature count and use a least-squares solver that can detect rank deficiency.'
  },
  {
    chapter: 2,
    title: 'When should a slope become zero?',
    sections: [
      ['Concept', 'https://dafriedman97.github.io/mlbook/content/c2/concept.html', 'Open Regularized Regression and compare the two penalties near zero. Then look for a quadratic penalty in the Gaussian prior and see how a Poisson model uses a log link to keep its predicted mean positive.'],
      ['Construction', 'https://dafriedman97.github.io/mlbook/content/c2/construction.html', 'In Regularized Regression, trace how standardization and the unpenalized intercept enter each fit. Audit the final plotting loop. Confirm the first row actually calls ridge and the second calls lasso before comparing their bars.'],
      ['Implementation', 'https://dafriedman97.github.io/mlbook/content/c2/code.html', 'Compare a fixed penalty with the cross-validation examples. Tune ridge and lasso separately, estimating feature scales within each training fold. Check which fitted object supplies the chosen penalty.']
    ],
    lesson: 'ridge-and-lasso',
    question: 'Write a unit test for two solvers on the points (−1, 4) and (1, 6). Both fit y = a + bx and minimize half the sum of squared errors. Ridge adds 3b²/2 and lasso adds 3|b|. What coefficients should each return? How would you detect an accidental penalty on the intercept?',
    answer: 'The inputs average zero, so both intercepts equal the target mean of 5. The remaining data loss is (b − 1)². For ridge, solve 2(b − 1) + 3b = 0 to get b = 0.4. For lasso the derivative just left of zero is −2 − 3 = −5 and just right is −2 + 3 = 1. The minimum is at b = 0. Add 10 to both targets and refit. Both intercepts should rise to 15 and both slopes should stay fixed.',
    limit: 'A fixed gradient step can jump back and forth across zero. For this one-feature lasso test, shrink the unpenalized slope toward zero by 3/2 and stop at zero. In a larger model, apply that thresholding rule with each feature’s own scale and partial residuals.'
  }
]
