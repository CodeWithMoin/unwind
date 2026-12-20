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
    question: 'A bike network logs 24 hourly rental counts per station per day. It has 90 complete days at 40 stations. How would you reuse those records to find similar days and to predict tomorrow’s total at each station?',
    answer: 'For daily patterns, make one row per station and day. That gives 40 × 90 = 3,600 rows with 24 features each. To compare the timing of demand, divide each nonempty row by its total and cluster the resulting profiles. For forecasting, pair each raw row with the next day’s total at that station. There are 40 × 89 = 3,560 labeled pairs. Train on earlier dates and measure errors on later dates.',
    limit: 'Two stations with 10 and 1,000 rentals can have identical normalized profiles. Keep the totals for forecasting and handle days with zero rentals separately.'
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
    question: 'For a particular route the true average travel time is 20 minutes and the trip variance is 9 minutes². Across fresh training sets, model A predicts a mean of 22 with variance 1. Model B predicts a mean of 20 with variance 6. Which wins under squared error?',
    answer: 'For an independent new trip, expected squared error equals squared bias plus prediction variance plus trip variance. A scores (22 − 20)² + 1 + 9 = 14 minutes². B scores (20 − 20)² + 6 + 9 = 15 minutes². A wins narrowly. B gets the average right, but its predictions move enough between training sets to lose that advantage.',
    limit: 'This comparison applies to one route. Weight errors across routes by expected traffic before choosing a model for the whole network.'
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
    question: 'A warehouse predicts packing minutes as 5 + 2x + 3r − 0.5xr. Here x counts items and r is 1 for a new rack and 0 for the old one. Does the fitted model favor the new rack for every order?',
    answer: 'With the old rack the prediction is 5 + 2x. With the new rack it is 8 + 1.5x. The predicted extra time is 3 − 0.5x minutes. A four-item order takes one minute longer on the new rack, a six-item order ties, and a ten-item order saves two minutes. The interaction gives the new rack a smaller time cost per extra item.',
    limit: 'Check that both racks handled similar order sizes around six items. If staff assigned easier orders to the new rack, the fitted difference may reflect that choice. Randomize comparable orders to estimate an effect.'
  },
  {
    chapter: 4,
    title: 'When the spread gives away the class',
    sections: [
      ['4.3.1', 145, 'Translate a straight line in log odds into a probability. Notice what happens at the two extremes.'],
      ['4.3.4', 149, 'Follow the student coefficient as account balance enters the model. Explain how the comparison group changes.'],
      ['4.4.3', 156, 'Trace how a shared covariance matrix gives linear discriminant analysis (LDA) a straight boundary.'],
      ['4.4.4', 163, 'Let each class have its own covariance. Identify the extra terms that allow quadratic discriminant analysis (QDA) to bend the boundary.'],
      ['4.5', 165, 'Compare the assumptions behind logistic regression and LDA even when they draw similar boundaries.']
    ],
    lesson: 'gaussian-naive-bayes',
    question: 'Two equally common machines stamp parts. The signed width error x is Gaussian with mean zero for both machines. The standard deviation is 1 mm for A and 2 mm for B. Under equal mistake costs, which widths point to B?',
    answer: 'Near zero, A packs more observations into each millimeter. Far out in either tail, B is more likely. Measuring x in millimeters, the density ratio B to A is ½ exp(3x²/8). It exceeds 1 when |x| > √(8 ln 2 / 3) ≈ 1.36. QDA can use both cutoffs. With equal means, equal priors and a shared variance, population LDA gives a tie everywhere.',
    limit: 'The cutoff depends on class frequencies and costs. If B makes only one part in ten, equal costs require a density ratio above 9. Check the frequency in production before using a training sample to set the prior.'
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
    question: 'A least-squares fit leaves a two-minute residual on route A and a four-minute residual on route B. Their leverages are 0.8 and 0.2. Which route contributes more squared error when each is predicted by a fit that excludes it?',
    answer: 'Leverage h measures how strongly a row influences its own fitted value. For ordinary least squares with a fixed design and full rank after deletion, divide the original residual by 1 − h. A gives 2 / 0.2 = 10 minutes and B gives 4 / 0.8 = 5 minutes. A contributes 100 minutes² against 25 for B. The smaller original miss hid greater dependence on having that row in the fit.',
    limit: 'If you select features using the outcomes, repeat selection inside each training fold. The shortcut only evaluates a fixed set of columns. For repeated trips and a new-route target, hold out whole routes.'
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
    question: 'Two centered, uncorrelated sensor directions have variances 99 and 1. Use them without rescaling. The outcome equals three times the second direction plus independent, mean-zero noise of variance 4. What does retaining 99% of the input variance cost a linear predictor?',
    answer: 'On this scale, one-component PCR keeps only the first direction. Its population slope is zero because that direction has zero covariance with the outcome. The resulting mean squared error is 3² × 1 + 4 = 13. Keeping both directions allows a population fit with error 4. A one-component PLS fit can also recover the signal here because the predictor covariances with the outcome are 0 and 3.',
    limit: 'These are population results. A small sample can give the noisy direction an apparent association. Fit scaling and component selection within each fold and compare held-out error against tuned ridge and lasso.'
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
    question: 'A model for electricity demand uses separate cubic curves below and above 18°C. The curves must meet with matching slope and second derivative. How many free coefficients remain, and how would you implement the join?',
    answer: 'Two cubics have eight coefficients. Matching value, slope and second derivative imposes three independent conditions, leaving five free coefficients including the intercept. Let t be temperature minus 18. Regress demand on 1, t, t², t³ and max(0, t)³. The last term vanishes below the join. Its value and first two derivatives are zero at the join, so the upper curve can bend differently without a jump or a corner.',
    limit: 'The count assumes a fixed join and enough distinct temperatures on both sides. If you search for the join, include that search in validation. Check predictions at the extremes where a cubic can turn sharply.'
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
    question: 'A dispatch team compares two subtrees from one regression tree. The five-leaf tree has residual sum of squares 64 and the two-leaf tree has 82. What penalty per leaf makes them tie? How would you choose the penalty for launch?',
    answer: 'Add α for each leaf. The scores tie when 64 + 5α = 82 + 2α, so α = 6 and both scores equal 94. Above 6 the smaller tree wins this comparison. To select α, grow a fresh tree within each training fold, prune it at candidate penalties and compare unpenalized prediction errors on the held-out rows. Refit with the chosen penalty before the final test.',
    limit: 'A third subtree may beat both at α = 6. Compare the full pruning path. If software uses mean squared error instead of the sum, divide the equivalent penalty by the training sample size.'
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
    question: 'Four observations have normalized signed margins y f(x)/M of 1.4, 1, 0.6 and −0.2, where M > 0 is the margin width. How many are misclassified, how much slack do they need, and would increasing C make the fit more tolerant?',
    answer: 'Only the negative margin is misclassified. The minimum slack at each point is max(0, 1 − y f(x)/M), giving 0, 0, 0.4 and 1.2. The total is 1.6. In the chapter’s constrained formulation a budget C of 1 excludes this fit and 2 admits it. For the same normalized scores in the lab’s penalty convention, C multiplies the sum of hinge losses. Raising it from 1 to 2 doubles this fit’s loss penalty from 1.6 to 3.2.',
    limit: 'Read the objective before transferring a setting. A larger budget permits more violations, while a larger penalty makes them more expensive. Tune the penalty and kernel width together on features scaled within each fold.'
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
    question: 'Four stations lie at 0, 2, 5 and 9 km along a track. Using absolute distance, stop hierarchical clustering at two groups. Do single and complete linkage give the same stations to each group?',
    answer: 'Both methods merge 0 and 2 first at distance 2. Single linkage measures the nearest pair. The new group is 3 km from 5, closer than the 4 km gap between 5 and 9. It yields {0, 2, 5} and {9}. Complete linkage measures the farthest pair. The group is 5 km from 5, so 5 and 9 merge first among the remaining choices. It yields {0, 2} and {5, 9}.',
    limit: 'Single linkage can connect a long chain of nearby stops. Complete linkage favors smaller diameters. If each group must fit a four-kilometer service span, check the maximum within-group distance. Only the second grouping passes here.'
  }
]
