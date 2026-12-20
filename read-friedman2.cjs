module.exports = [
  {
    chapter: 3,
    title: 'Which way should the weights move?',
    sections: [
      ['Concept', 'https://dafriedman97.github.io/mlbook/content/c3/concept.html', 'Open Logistic Regression. Follow the change from a single log odds score to one score per class. Apply softmax across each row and explain why the probabilities in that row sum to one.'],
      ['Construction', 'https://dafriedman97.github.io/mlbook/content/c3/construction.html', 'Compare the two training loops in Logistic Regression. Decide whether each update maximizes the log likelihood or minimizes its negative. Check the sign by measuring the loss before and after a small step.'],
      ['Implementation', 'https://dafriedman97.github.io/mlbook/content/c3/code.html', 'Find two wines with the same predicted label but different probabilities for that class. Compare what those probabilities tell you with what a perceptron label or a score from Fisher’s projection tells you.']
    ],
    lesson: 'logistic-regression',
    question: 'Write a test for one gradient descent step on a three-class logistic model with only an intercept per class. Start all three scores at zero. The only training row belongs to the middle class. With a step size of 0.3 and no penalty, what scores and loss should the test expect? How would a sign error show up?',
    answer: 'Softmax starts each class at ⅓. Subtract the target [0, 1, 0] from those probabilities to get the cross-entropy gradient [⅓, −⅔, ⅓]. Subtract 0.3 times that gradient from the scores to get [−0.1, 0.2, −0.1]. The middle probability rises to exp(0.3) / (2 + exp(0.3)) ≈ 0.403. Its negative natural log falls from 1.099 to 0.909. Reversing the step pushes the loss up to 1.308.',
    limit: 'A single row can hide a bug that mixes scores from different rows. Test the softmax routine separately by appending the scores [900, 901, 902]. Subtract each row’s maximum before exponentiating, normalize each row separately and verify that the first row’s probabilities stay fixed.'
  },
  {
    chapter: 4,
    title: 'Can a missing half flip the prediction?',
    sections: [
      ['Concept', 'https://dafriedman97.github.io/mlbook/content/c4/concept.html', 'Compare the covariance assumptions. LDA shares one matrix across classes, QDA fits one per class and Gaussian Naive Bayes uses a diagonal matrix per class. Identify where the class frequencies enter all three scores.'],
      ['Construction', 'https://dafriedman97.github.io/mlbook/content/c4/construction.html', 'Reduce the QDA density calculation to one feature. Compare it with the normal branch of Naive Bayes. Check for a factor of ½ in the exponent. Omitting it doubles the penalty for squared distance from the mean.'],
      ['Implementation', 'https://dafriedman97.github.io/mlbook/content/c4/code.html', 'Compare the three decision maps for the same two wine features. Pick a grid point near a boundary and compare class scores with your own calculation. Match priors and variance estimates before diagnosing a disagreement.']
    ],
    lesson: 'gaussian-naive-bayes',
    question: 'A sensor reads x = 1. Class A occurs twice as often as B. Their Gaussian means are 0 and 1 respectively, both with variance 1. A classifier subtracts the squared distance divided by the variance from each log prior and predicts B. What should a unit test expect under equal mistake costs?',
    answer: 'The correct log density subtracts (x − mean)² / (2 × variance). The other density terms cancel because the variances match. A leads B by ln 2 − ½ ≈ 0.193, so predict A. The posterior probability for A is 1 / (1 + exp(−0.193)) ≈ 0.548. The faulty calculation gives ln 2 − 1 ≈ −0.307 and picks B. Test both the label and the probability.',
    limit: 'If the variances differ, keep the term −½ ln(variance) for each feature and class. Sum the log densities and add the log prior once per class. A constant feature within a class can give zero variance, so set a small positive variance floor before scoring.'
  }
]
