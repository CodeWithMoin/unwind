module.exports = [
  {
    chapter: 5,
    title: 'Which split wins when children differ in size?',
    sections: [
      ['Concept', 'https://dafriedman97.github.io/mlbook/content/c5/concept.html', 'Trace a penguin to its leaf. In Classification Trees, compare the Gini impurity used to grow the tree with the misclassification rate used to choose its depth.'],
      ['Construction', 'https://dafriedman97.github.io/mlbook/content/c5/construction.html', 'Open Classification Trees and follow the search over numeric thresholds. Explain why equal values move together and why the largest value is skipped.'],
      ['Implementation', 'https://dafriedman97.github.io/mlbook/content/c5/code.html', 'Inspect the indicator columns in the tips example. Sketch how many tests a tree needs to separate two categories from two others when each column identifies just one category.']
    ],
    lesson: 'decision-trees',
    question: 'A split routine receives x = [1, 2, 2, 2, 3, 3, 3, 3] and labels [0, 0, 0, 0, 1, 0, 1, 0]. It sends x ≤ t left and averages the two child Gini scores equally. Which threshold does it pick among observed values with two nonempty children? How would you fix the routine?',
    answer: 'For a positive fraction p, Gini is 2p(1 − p). Both candidate splits have a pure left child. At t = 1 the right child has two positives in seven, so its Gini is 20/49. At t = 2 it has two in four, giving 1/2. Equal averaging picks 1 because 10/49 < 1/4. Weight each child by its fraction of rows instead. The scores become (7/8)(20/49) = 5/14 and (4/8)(1/2) = 1/4. The corrected routine picks 2.',
    limit: 'A scan that scores a split after every row can separate identical inputs. Sort once, update class counts for an entire block of equal values, then score only if another block remains.'
  },
  {
    chapter: 6,
    title: 'Which trees can grade a training row?',
    sections: [
      ['Concept', 'https://dafriedman97.github.io/mlbook/content/c6/concept.html', 'Read the tips error curve as trees enter the average. Compare the rows sampled once per tree with the features sampled at each split in a random forest.'],
      ['Construction', 'https://dafriedman97.github.io/mlbook/content/c6/construction.html', 'Open Random Forests. Follow one bootstrap index array into both the predictors and targets. Then find which axis of the prediction matrix the forest averages.'],
      ['Implementation', 'https://dafriedman97.github.io/mlbook/content/c6/code.html', 'Compare the penguin forest and the bagged trees. To isolate the effect of restricting features, hold the tree count and data split fixed while varying max_features.']
    ],
    lesson: 'random-forests',
    question: 'Build an out-of-bag scorer for a regression forest. Rows A, B and C have targets 8, 6 and 4. Three trees train on [A,A,B], [A,A,C] and [A,A,A]. Their predictions for B are [6,4,8] and for C are [6,4,8], in tree order. What predictions, coverage and mean squared error should the scorer return?',
    answer: 'Keep a sum and count for each row. Each tree contributes once to rows absent from its bootstrap sample. A appears in every sample, so its prediction is missing. B gets (4 + 8)/2 = 6 from trees 2 and 3. C gets (6 + 8)/2 = 7 from trees 1 and 3. Coverage is 2/3. Average the squared errors of those two row predictions to get (0² + 3²)/2 = 4.5.',
    limit: 'Filling a missing prediction with the full forest lets a tree grade a row it saw. Keep missing values explicit, report coverage and grow more trees if too few rows receive predictions.'
  },
  {
    chapter: 7,
    title: 'Why do two backward passes disagree?',
    sections: [
      ['Concept', 'https://dafriedman97.github.io/mlbook/content/c7/concept.html', 'Trace the gradient from the output to a hidden weight. For a positive input, compare the value returned by ReLU with the slope used on the backward pass.'],
      ['Construction', 'https://dafriedman97.github.io/mlbook/content/c7/construction.html', 'Compare the loop and matrix versions. First match the scaling of their squared losses. Then check the matrix version’s ReLU derivative against the positive-input test in the loop.'],
      ['Implementation', 'https://dafriedman97.github.io/mlbook/content/c7/code.html', 'Reconcile the two Keras summaries. With 13 inputs, eight hidden units and one output, count the biases as well as the connections to recover 112 + 9 = 121 parameters.']
    ],
    lesson: 'learning',
    question: 'Test a backward pass for h = wx and prediction ŷ = v max(0, h). Use x = 2, w = 1, v = 3, target 4 and loss (ŷ − 4)²/2. The routine reports gradients of 4 for v and 24 for w. Which one fails, and how could you catch the bug without backpropagation?',
    answer: 'The hidden input is 2, the prediction is 6 and the loss derivative with respect to the prediction is 2. The gradient for v is 2 × 2 = 4. The gradient for w is 2 × 3 × 1 × 2 = 12. Using the activation value 2 in place of its slope 1 doubles that gradient. Hold v fixed and evaluate the loss at w = 1.01 and 0.99. The centered difference is (2.1218 − 1.8818)/0.02 = 12.',
    limit: 'At h = 1 the activation and slope coincide, so the bug can pass a test. Use several positive inputs and a negative one. Keep both perturbations on the same side of zero because ReLU has no unique slope at zero.'
  }
]
