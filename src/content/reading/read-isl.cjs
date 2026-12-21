module.exports = [
  {
    chapter: 1,
    title: 'What would count as an answer?',
    sections: [
      ['1', 15, 'Follow the bend in wages around age 60. Ask how well the average curve describes a single worker.'],
      ['Fig. 1.3', 18, 'Find the date that separates training from prediction in the market example. Explain why the order of days matters.'],
      ['Fig. 1.4', 19, 'Look at the 64 cell lines before revealing the cancer types. Which patterns could you have found from the 6,830 measurements alone?'],
      ['1', 23, 'Draw a tiny data table and label its rows, columns and outcome. This makes the dimensions of later equations easier to check.']
    ],
    lesson: 'frame-the-problem',
    review: [2, [4,1], 'Switch between Groups and Reveal labels. Do the samples move, or do you simply learn more about each group?'],
    question: 'The NCI60 table has 64 cell lines and 6,830 gene measurements per line. Can we find four groups without knowing any tissue labels? What would change if we tried to predict those labels?',
    answer: 'Make one row per cell line and one column per measurement. Hide the labels. Our example standardizes each column, projects onto two directions and runs K-means on that map. The groups have 9, 24, 18 and 13 members. All four mix recorded labels. To predict a known label instead, we’d train a classifier on labeled rows and score it on unseen rows.',
    limit: 'The map keeps about 18% of the variation. Even the best groups on that map need not match groups in the full table. If you choose the number of groups by checking the labels, the labels have influenced your choice.'
  },
  {
    chapter: 2,
    title: 'Why a closer fit can predict worse',
    sections: [
      ['2.1.1', 31, 'Decide whether you need a good prediction or an explanation of which inputs matter. The goal changes how you judge a fit.'],
      ['2.1.2', 35, 'List the assumptions a straight line buys you. Then ask how much more data a flexible curve might need.'],
      ['2.2.1', 43, 'Trace the training and test errors as the fit gets more flexible. Mark where their paths diverge.'],
      ['2.2.2', 47, 'Imagine fitting the same method on many fresh samples. Separate a persistent miss from a prediction that moves around.'],
      ['2.2.3', 51, 'Use the most probable class to work out how often even an ideal classifier would be wrong.']
    ],
    lesson: 'bias-variance-and-learning-curves',
    review: [2, [4,50], 'Keep the weight at 50%. Compare one person with four. Which of the three sources of error changes?'],
    question: 'In the income simulation, each person earns 46 or 54 with equal probability. Our guess is halfway between 46 and the sample mean. What happens to expected squared error when we train on four people instead of one?',
    answer: 'The average guess stays at 48, two below the true mean. Squared bias stays at 4. Each person’s variance is 16. Four independent incomes give a sample mean with variance 16 ÷ 4 = 4. Halving its weight multiplies that variance by ½², leaving 1. Add 4 + 1 + 16 = 21, down from 24 with one person.',
    limit: 'More examples reduce disagreement between fits. The pull toward 46 remains, and the next person’s income still varies. This teaching simulation lets us know the population exactly.'
  },
  {
    chapter: 3,
    title: 'When one slope depends on another input',
    sections: [
      ['3.1.1', 75, 'Connect each vertical miss on a scatterplot to its contribution to the sum of squared errors.'],
      ['3.1.2', 77, 'Use the fitted advertising slope to distinguish the size of an association from uncertainty in its estimate.'],
      ['3.2.1', 86, 'Track what happens to the newspaper coefficient when other advertising channels enter the model.'],
      ['3.3.2', 100, 'Read a product of two inputs as a change in slope. Write the fitted line at two different values of the second input.'],
      ['3.3.3', 106, 'Inspect residuals and leverage separately. An unusual input can move the line while leaving a small residual.']
    ],
    lesson: 'linear-regression',
    review: [3, [35,1], 'Keep radio at $35k. Switch between Additive and With interaction. Compare the extra units per $1k of TV.'],
    question: 'In Advertising, would an extra $1,000 of TV ads predict the same sales increase when radio spending is $5,000 and $35,000? Compare the two fitted models.',
    answer: 'The additive fit predicts 45.8 extra units in either case. With an interaction, the TV slope becomes b + dR, where R counts thousands of dollars of radio spending. In units sold that’s about 19.10 + 1.087R. The predictions rise by 24.5 units at R = 5 and 57.1 at R = 35.',
    limit: 'These are differences between fitted predictions. We haven’t randomized advertising budgets. A positive interaction alone cannot establish that buying both ads caused the increase.'
  },
  {
    chapter: 4,
    title: 'How a change in spread flips a label',
    sections: [
      ['4.3.1', 145, 'Translate a straight line in log odds into a probability. Notice what happens at the two extremes.'],
      ['4.3.4', 149, 'Follow the student coefficient as account balance enters the model. Explain how the comparison group changes.'],
      ['4.4.3', 156, 'Trace how a shared covariance matrix gives linear discriminant analysis (LDA) a straight boundary.'],
      ['4.4.4', 163, 'Let each class have its own covariance. Identify the extra terms that allow quadratic discriminant analysis (QDA) to bend the boundary.'],
      ['4.5', 165, 'Compare the assumptions behind logistic regression and LDA even when they draw similar boundaries.']
    ],
    lesson: 'gaussian-naive-bayes',
    review: [3, [2,-2], 'Compare the two Up probabilities at +2% yesterday and −2% two days ago. Which sits above 50%?'],
    question: 'Imagine Smarket returns of +2% yesterday and −2% the day before. LDA and QDA use the same training days. How could one predict Up and the other Down?',
    answer: 'LDA uses a shared covariance matrix, so it models the two clouds with the same shape. Its estimated chance of Up is 50.25%. QDA estimates each shape separately and gives 49.33%. At a 50% cutoff the two estimates land on opposite sides.',
    limit: 'The labels differ even though the probabilities are less than one percentage point apart. Compare on later days before choosing the more flexible model.'
  },
  {
    chapter: 5,
    title: 'What happens when one row goes missing?',
    sections: [
      ['5.1.1', 190, 'Watch the estimated error change across splits of the car data. Ask how much confidence one split deserves.'],
      ['5.1.2', 192, 'Find the shortcut for leaving out one row in least squares (equation 5.2, PDF 194). Identify which observations receive the largest correction.'],
      ['5.1.3', 195, 'Draw five folds and mark the fit that predicts each row. Every prediction should come from a model trained without that row.'],
      ['5.1.4', 197, 'Count the training rows shared by two fits. Think about how that overlap affects the value of averaging their errors.'],
      ['5.2', 201, 'Follow the portfolio example through repeated samples with replacement. The spread of the estimates measures sampling uncertainty.']
    ],
    lesson: 'cross-validation-and-tuning',
    review: [1, [0,1], 'Select the 230 hp car and Line. Compare its original miss with the error from fitting without it.'],
    question: 'The selected 230 hp car in Auto gets 16 mpg. The line fitted with it predicts 3.632 mpg. Its leverage is about 0.02975. What error would we expect if we removed the car and fitted again?',
    answer: 'The original residual is 16 − 3.632 = 12.368 mpg. Divide by 1 minus leverage. That gives 12.368 ÷ 0.97025 ≈ 12.75 mpg. The direct refit predicts about 3.252 mpg, leaving the same miss up to rounding.',
    limit: 'This shortcut is for least squares with a fixed design and a well-defined refit. If leverage is one, division fails. To judge the full model, combine the held-out errors for all 392 cars.'
  },
  {
    chapter: 6,
    title: 'Which information can a model afford to lose?',
    sections: [
      ['6.1.1', 219, 'Count how many subsets compete at each size. Explain why comparing their training errors alone favors larger models.'],
      ['6.2.1', 229, 'Change a feature’s units and inspect the squared coefficient penalty. This explains why scaling matters for ridge.'],
      ['6.2.2', 233, 'Follow a lasso coefficient to zero and identify the feature that disappears from the prediction.'],
      ['6.3.1', 244, 'Notice when principal components regression (PCR) first uses the outcome. An important direction can disappear before that step.'],
      ['6.3.2', 251, 'See how partial least squares (PLS) uses the outcome to choose directions. Compare its first direction with the one from PCR.']
    ],
    lesson: 'ridge-and-lasso',
    review: [3, [0,2], 'Compare Two scores with One. Read the error across all validation players, then check player B separately.'],
    question: 'In Hitters, the first principal component keeps 98.3% of the variation in hits and at-bats. Does that mean one score keeps 98.3% of the information about salary?',
    answer: 'No. The first score mostly measures whether both standardized counts are high. A second score can distinguish players with more hits in fewer chances. With one score, principal component regression has a validation RMSE of about $407.9k. With both, it falls to $403.5k.',
    limit: 'A lower average error need not help every player. Choose the number of scores on validation data. Fit the scaling and the components inside each training split.'
  },
  {
    chapter: 7,
    title: 'Bend a curve without breaking it',
    sections: [
      ['7.3', 284, 'Write a curve as a weighted sum of fixed functions. This lets least squares fit a shape that bends.'],
      ['7.4', 285, 'Place a join between two cubic pieces. Check the value, slope and curvature at the join.'],
      ['7.5', 291, 'Find the term that penalizes curvature. See why cross-validation can select a fractional number of effective degrees of freedom.'],
      ['7.6', 294, 'Compare the wage curves using spans of 0.2 and 0.7 (figure 7.10, PDF 297). Ask how many neighbors influence each local fit.'],
      ['7.7', 296, 'Draw a separate curve for each predictor in an additive model. Identify which interactions that sum would miss.']
    ],
    lesson: 'polynomial-regression',
    review: [1, [2,2], 'Keep the knot at 50. Compare Slope and Bend. Which row starts to match when you add the last rule?'],
    question: 'Join two cubic Wage curves at age 50. If their heights and slopes match, could the fitted wage still bend differently on either side? How many coefficients remain free?',
    answer: 'Yes. At the join the slope is about −0.405 on both sides, in thousands of dollars per year. The second derivatives are about −0.062 and +0.129. Two cubics start with eight coefficients. Matching height and slope leaves six free. Matching the second derivative too leaves five.',
    limit: 'These counts assume one fixed knot with independent constraints. A smooth fit describes the data. It cannot prove a worker’s earnings will follow that path over time.'
  },
  {
    chapter: 8,
    title: 'How much is another branch worth?',
    sections: [
      ['8.1.1', 318, 'Trace a player through the salary tree and identify the scale of the leaf prediction. Then follow how pruning changes the tree’s size.'],
      ['8.1.2', 325, 'Compare class proportions before and after a split. Impurity can fall even when the majority label stays the same.'],
      ['8.2.1', 330, 'Track which training rows each bootstrap tree missed. Those trees can supply an out-of-bag prediction for a row.'],
      ['8.2.2', 333, 'Ask why hiding a strong feature at some splits can make a forest’s average prediction more stable.'],
      ['8.2.3', 335, 'Follow a residual from one regression tree to the next. Watch how shrinkage changes each correction.']
    ],
    lesson: 'decision-trees',
    review: [1, [10,0], 'Compare penalties of 9 and 10. Watch the number of leaves and the prediction for 3 years and 12 hits.'],
    question: 'A Hitters tree gives two less experienced players their own leaf. That split saves 9.34 in total squared log error. If every extra leaf costs 10, should the split survive?',
    answer: 'No. The split saves about 9.34 but costs 10, so it raises the penalized score by about 0.66. The winning subtree has three leaves. For the example with 3 years and 12 hits, the prediction now uses 90 players instead of two.',
    limit: 'Check the whole subtree when a branch has descendants. A split with a small immediate gain might allow valuable splits below it. Choose the penalty using validation data.'
  },
  {
    chapter: 9,
    title: 'How much can a margin bend?',
    sections: [
      ['9.1.3', 355, 'Find the nearest observations on each side of the dividing line. They determine the width of the empty buffer.'],
      ['9.2.2', 359, 'Track how much of the violation budget each point spends. A correctly classified point can still spend some.'],
      ['9.3.2', 364, 'Follow an inner product through the kernel substitution. Explain how a curved boundary can result in the original coordinates.'],
      ['9.4', 369, 'Count the pairwise classifiers for several classes and compare voting with scoring each class against the rest.'],
      ['9.5', 370, 'Sketch hinge and logistic losses against the signed margin. Find where a confidently correct prediction stops affecting hinge loss.']
    ],
    lesson: 'kernel-svm',
    review: [4, [0.5,0], 'Raise the training score from +0.5 to +1. Which loss disappears? Check whether the validation counts change.'],
    question: 'A red training point has score +0.5 and the decision cutoff is zero. Is the prediction right? Does either hinge loss or logistic loss vanish?',
    answer: 'The score is positive, so the point is classified correctly. The margin target is +1. Hinge loss is max(0, 1 − 0.5) = 0.5 and logistic loss is ln(1 + exp(−0.5)) ≈ 0.474. At +1, hinge reaches zero but logistic loss is still about 0.313.',
    limit: 'Moving the validation cutoff can change the chosen labels without changing any training scores. A correct classification does not guarantee a large margin.'
  },
  {
    chapter: 10,
    title: 'When two reasonable groupings disagree',
    sections: [
      ['10.2.1', 389, 'Separate the weights defining a principal component from the score each observation receives on it.'],
      ['10.2.3', 394, 'Compare the state data before and after scaling. Explain which variables dominate the variance in each version.'],
      ['10.3.1', 400, 'Compare six starts of k-means at the same cluster count. Look for different final values of the objective.'],
      ['10.3.2', 404, 'Read merge heights on the tree. Recompute a merge using the closest and farthest pairs of points.'],
      ['10.6.2', 424, 'Compare the cell-line trees under different linkage rules. Identify groups that stay together before checking the known labels.']
    ],
    lesson: 'hierarchical-clustering',
    review: [3, [2,105], 'Keep the cut at 105. Switch from Complete to Single. Count joins below the cut, then count groups.'],
    question: 'For eight NCI60 samples, cut the tree at height 105. Why do single and complete linkage give different numbers of groups even with the same starting distances?',
    answer: 'Single linkage uses the nearest pair across groups. Five joins have happened by 105, leaving 8 − 5 = 3 groups. Complete linkage uses the farthest pair. Only two joins have happened, leaving six groups. Average linkage gives five.',
    limit: 'Single linkage can connect distant ends through a chain of close neighbors. Complete linkage can split that chain. Both depend on how the gene measurements were scaled.'
  }
]
