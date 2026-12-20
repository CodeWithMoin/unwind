module.exports = [
  {
    chapter: 1,
    title: 'From a prediction to a decision',
    sections: [
      ['1.1', 24, 'Follow the fitted curves as degree rises. Look for a model that hits every observation yet misses the trend between them.'],
      ['1.3', 52, 'Separate the data used to choose complexity from the data used to report performance. Tuning can fit noise in a validation score.'],
      ['1.4', 53, 'Count the cells needed for ten bins per feature. Each new dimension multiplies the count by ten, leaving local estimates short of examples.'],
      ['1.5.2', 61, 'Price each possible action under every true outcome. Weighting those costs by class probabilities explains why a rare outcome can drive a decision.'],
      ['1.5.3', 62, 'Treat referral to a reviewer as another action. Find where its cost falls below both automatic decisions.'],
      ['1.6.1', 75, 'Express the extra average log loss from using the wrong distribution as a divergence. Check which distribution supplies the averaging weights.']
    ],
    lesson: 'thresholds-roc-and-precision-recall',
    question: 'A factory can ship a part, scrap it or inspect it perfectly. Shipping a defect costs 20, scrapping a good part costs 4 and correct decisions cost zero. Inspection costs 1. Three parts have defect probabilities 0.10, 0.40 and 0.80. How would you spend a single inspection?',
    answer: 'For defect probability p the expected costs are 20p to ship, 4(1 − p) to scrap and 1 to inspect. With unlimited capacity, inspection wins for 0.05 < p < 0.75. With one slot, compare each part’s best automatic cost with 1. The automatic costs are 2, 2.4 and 0.8, so inspection saves 1, 1.4 and −0.2 respectively. Ship the first part, inspect the second and scrap the third. Expected total cost falls from 5.2 to 3.8.',
    limit: 'This ranking assumes calibrated probabilities and equally costly, error-free inspections. With imperfect reviewers, add their expected mistakes to the inspection fee before ranking the savings.'
  },
  {
    chapter: 2,
    title: 'What a small sample tells you',
    sections: [
      ['2.1.1', 91, 'Track the two beta parameters as successes and failures arrive. The posterior mean gives a useful prediction even before both outcomes have appeared.'],
      ['2.2.1', 96, 'Generalize the update to several categories. Notice how adding one count changes every predicted probability through the shared denominator.'],
      ['2.3.1', 105, 'Condition one Gaussian coordinate on another. Check how correlation moves the mean and shrinks uncertainty about the unobserved coordinate.'],
      ['2.3.7', 122, 'Average a Gaussian with fixed mean over a Gamma distribution on its precision. Find out why the resulting Student’s t distribution gives more weight to extreme readings.'],
      ['2.4.1', 136, 'Identify which totals preserve the likelihood’s dependence on the parameters. For binary trials, keep both the success count and the sample size.'],
      ['2.5.1', 142, 'Try a narrow and a broad smoothing kernel. Compare the spurious peaks introduced by one with the real peaks erased by the other.']
    ],
    lesson: 'distributions',
    question: 'A new device batch has an unknown failure rate p with a Beta(2, 6) prior. Three of four tested devices fail. Assuming independent outcomes given p, how likely are the next two devices both to fail? Why does squaring the next-device risk give a different number?',
    answer: 'The likelihood contributes p³(1 − p), so the updated distribution is Beta(5, 7). The next device fails with probability 5/12. If it fails, the distribution becomes Beta(6, 7), giving the following device risk 6/13. The joint probability is (5/12)(6/13) = 5/26 ≈ 19.23%. Squaring 5/12 gives just 17.36%. Both devices share the same uncertain p. The gap E[p²] − E[p]² equals its posterior variance.',
    limit: 'The calculation treats the devices as exchangeable within a batch. If failures concentrate on one production line, record line identifiers and model the variation between lines before pooling observations.'
  },
  {
    chapter: 3,
    title: 'Which directions did the data measure?',
    sections: [
      ['3.1', 158, 'Write a curved response as a weighted sum of fixed features. The weights can enter linearly even when the input appears squared.'],
      ['3.1.4', 164, 'Compare two fits with similar residuals and very different coefficient sizes. A quadratic penalty favors the smaller weights, making feature units matter.'],
      ['3.2', 167, 'Imagine refitting on many independent samples at the same input. Separate a systematic miss from the spread of the fitted curves.'],
      ['3.3.1', 172, 'Follow how an observation adds precision along its feature vector. Directions that the design never probes can retain their prior uncertainty.'],
      ['3.3.2', 176, 'Project coefficient uncertainty onto a new feature vector. Add measurement noise once when predicting an observed response.'],
      ['3.5.3', 190, 'Inspect the contribution of each eigenvalue to effective complexity. A heavily shrunk direction can count as far less than one fitted parameter.']
    ],
    lesson: 'ridge-and-lasso',
    question: 'A sensor follows y = a + bx + ε. The intercept a, slope b and each fresh error ε are independent standard Gaussians before observing data. One reading gives y = 3 at x = 1. What means and variances should you report for new readings at x = 1 and x = −1?',
    answer: 'Set u = a + b and v = a − b. Both have variance 2, and their covariance is 1 − 1 = 0. Being jointly Gaussian, they are independent. The reading measures only u. Its posterior precision is 1/2 + 1 = 3/2, so its variance is 2/3 and its mean is (2/3) × 3 = 2. The distribution of v stays unchanged. Adding fresh noise gives mean 2 and variance 5/3 at x = 1, versus mean 0 and variance 3 at x = −1.',
    limit: 'The independence argument depends on the prior. Unequal prior variances for a and b make u and v correlated, so the reading can then inform both. For the underlying response curve, leave out fresh measurement noise.'
  },
  {
    chapter: 4,
    title: 'Why a classification boundary moves',
    sections: [
      ['4.1.4', 206, 'Project two clouds onto a line. A useful direction separates their centers relative to their spread within each class.'],
      ['4.2.1', 218, 'Expand the log ratio of two Gaussian densities. Shared covariance cancels the quadratic terms and leaves a linear score.'],
      ['4.3.2', 225, 'Fit class probability directly through the sigmoid. Compare the assumptions needed here with those for modeling both feature distributions.'],
      ['4.3.3', 227, 'Track the curvature weight p(1 − p) in a Newton update. Near-certain predictions contribute little curvature, which can make the solve unstable.'],
      ['4.3.4', 229, 'Add the same constant to every class score. Softmax leaves probabilities unchanged, a useful check on implementations.'],
      ['4.5.2', 238, 'Compare averaging probabilities over plausible weights with applying a sigmoid to the average score. These results can differ. Why do both give ½ for a score distribution symmetric about zero?']
    ],
    lesson: 'logistic-regression',
    question: 'A sorter sees a reading x with a Gaussian distribution of mean 2 for damaged items and mean 0 for intact ones. Both variances are 1. The training sample was balanced, but only 20% of production items are damaged. With equal error costs, where should the cutoff move?',
    answer: 'The log density ratio favoring damage is [x² − (x − 2)²] / 2 = 2x − 2. Balanced classes give zero log prior odds and a cutoff of 1. In production add ln(0.2/0.8) = −ln 4 to that score. Damage becomes more likely than intact when x exceeds 1 + (ln 4)/2 ≈ 1.693. A reading of 1.4 now yields a negative log odds score and switches to intact.',
    limit: 'This intercept correction assumes the distribution of readings within each class stays fixed. Check that assumption on recent labeled items. A changed sensor can alter the slope or even require a curved boundary.'
  },
  {
    chapter: 5,
    title: 'How a shared weight learns',
    sections: [
      ['5.1', 247, 'Trace one input to the output and identify the features the network learns. Stacking only affine maps would still produce one affine map.'],
      ['5.1.1', 251, 'Swap two hidden units together with their outgoing connections. Identical predictions can come from very different parameter vectors.'],
      ['5.3.1', 262, 'Trace all paths from a hidden unit to the loss. Sum the downstream derivatives before passing through the local activation.'],
      ['5.3.3', 266, 'Count the forward passes needed to check every weight numerically. Use central differences on a few weights to audit a backward pass.'],
      ['5.5.2', 279, 'Plot training and validation error by checkpoint. Restoring the best validation checkpoint can limit how much noise the network learns.'],
      ['5.6', 292, 'Consider a target with two likely answers far apart. A network that predicts mixture weights and component parameters can represent both possibilities.']
    ],
    lesson: 'learning',
    question: 'A hidden unit h = tanh(2w) feeds two outputs, 2h and −h, with targets 1 and 3. The loss is half the sum of their squared errors. At w = 0, a training script reports a gradient of −4. Is the sign right? How would you locate the error?',
    answer: 'At zero, h = 0 and dh/dw = 2. The first output contributes (0 − 1) × 2 = −2 to the derivative with respect to h. The second contributes (0 − 3) × (−1) = 3. Their sum is 1, so the weight gradient is 1 × 2 = 2. The reported −4 matches the first path alone. Check for an overwritten gradient at the shared unit, then verify that [L(δ) − L(−δ)] / (2δ) is near 2 for δ = 0.0001 and loss L.',
    limit: 'Use identical inputs and randomness in both numerical evaluations. A loss averaged across the two outputs also halves the expected gradient, so first match the reduction used by the training script.'
  },
  {
    chapter: 6,
    title: 'How similarity transfers information',
    sections: [
      ['6.1', 313, 'Rewrite a regularized fit using one coefficient per observation. Compare the size of the resulting system with the number of explicit features.'],
      ['6.2', 314, 'Test a proposed similarity with a quadratic form. A single negative value disproves its validity as a covariance kernel.'],
      ['6.3.1', 321, 'Normalize local similarity weights to sum to one. This explains why a local average with nonnegative weights stays inside the range of observed responses.'],
      ['6.4.1', 324, 'Start with random linear weights and compute the covariance between two outputs. This connects a feature map to a distribution over functions.'],
      ['6.4.2', 326, 'Condition a new function value on a noisy reading. Follow the noise term through the covariance matrix and distinguish the function from its measurement.'],
      ['6.4.3', 331, 'Compare the fit term and the log determinant in the marginal likelihood. Both influence which correlation length the data support.']
    ],
    lesson: 'kernel-svm',
    question: 'A zero-mean Gaussian process models temperature deviations at stations A and B. Each latent value has variance 1, and their covariance is 0.8. Independent Gaussian sensor errors have mean zero and variance 0.25. A reports 2.5. What should you predict for B and how uncertain is it?',
    answer: 'The reading at A has variance 1.25. Its covariance with the true deviation at B remains 0.8 because the sensor noise is independent. Gaussian conditioning gives a weight of 0.8/1.25 = 0.64 on the reading, so the predicted deviation is 1.6. Its latent variance falls to 1 − 0.8²/1.25 = 0.488. A future sensor reading at B has the same mean and variance 0.488 + 0.25 = 0.738.',
    limit: 'The covariance must be valid before adding sensor noise. With unit latent variances, a proposed covariance of 1.1 implies variance 2 − 2 × 1.1 = −0.2 for the difference between stations. Reject that kernel and check the input scaling.'
  },
  {
    chapter: 7,
    title: 'Which examples hold up the margin?',
    sections: [
      ['7.1', 346, 'Rescale a separating score without moving its boundary. Fixing the nearest signed score at one lets the weight norm encode geometric margin.'],
      ['7.1.1', 351, 'Connect each margin violation to its slack and dual coefficient. A point can pay a penalty even when its predicted class is correct.'],
      ['7.1.2', 356, 'Compare hinge and logistic losses for a confident correct example. The flat region of hinge loss helps explain sparse predictions.'],
      ['7.1.4', 359, 'Place a tolerance band around a regression curve. Only the part of a residual beyond that band contributes to the loss.'],
      ['7.2.1', 365, 'Give each basis weight its own prior precision. The regression model can then suppress individual functions while retaining predictive uncertainty.'],
      ['7.2.2', 369, 'Consider adding one basis function at a time. Ask when its agreement with the residuals left by other basis functions justifies its cost in model evidence.']
    ],
    lesson: 'kernel-svm',
    question: 'Fit a linear support vector machine to x = −1 with label −1 and x = 1 with label 1. Fit an unpenalized intercept and choose the symmetric solution with intercept zero. Minimize half the squared weight plus C times the sum of hinge losses. Compare C = 0.2 and C = 1. Can both examples be support vectors despite perfect accuracy?',
    answer: 'Both signed scores equal w, so the objective is w²/2 + 2C max(0, 1 − w). Below 1 its derivative is w − 2C. Above 1 it increases with w. The optimum is min(2C, 1). At C = 0.2 the weight is 0.4 and each point incurs 0.6 slack. At C = 1 the weight is 1 and both lie on the margin. Both fits classify correctly. The fitted intercept forces the two dual coefficients to balance. They sum to w because each label times its input equals 1. Each coefficient is therefore w/2, positive in both fits.',
    limit: 'Both points are support vectors here. In larger samples, a point exactly on the margin may have zero coefficient. Inspect the coefficients before counting support vectors.'
  }
]
