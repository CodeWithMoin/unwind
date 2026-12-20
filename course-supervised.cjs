module.exports = [
  {
    title: 'Predict a number',
    summary: 'Fit a line to sales, follow the steps that move it and decide how much freedom a curve should have.',
    lessons: [
      {
        id: 'linear-regression',
        title: 'Linear regression',
        intro: 'Can a line get one market exactly right and make worse predictions overall?',
        story: 'Start with TV spending alone. Each dot represents one market. Higher means more sales. Farther right means more TV spending. The dark line turns each budget into a prediction. The red market spent $230,100 and sold 22,100 units. A slope of 47.5 predicts 17,968 units there.',
        companion: ['isl-least-squares.html','Move the intercept and slope separately in ISL Chapter 3'],
        steps: [
          'Start at slope zero. Every market gets the average of 14,022.5 units. The root mean squared error (RMSE) is about 5,204 units. A smaller score is better.',
          'Raise the slope. Each extra $1,000 adds the same number of predicted sales. For each tilt, the best vertical position passes through the mean budget and mean sales. This is why the line pivots.',
          'Subtract each prediction from actual sales to get a residual. Square the residuals, average all 200 and take the square root. Near slope 47.54, RMSE bottoms out at about 3,242 units. The code uses the exact slope, so its red prediction differs by three units from the slider at 47.5. At 97 the red dot nearly fits, but RMSE rises to 5,334.'
        ],
        math: 'Write x in thousands of dollars and y in units sold. Minimizing Σ(yᵢ − a − bxᵢ)² first gives a = ȳ − bx̄. Then b = Σ(xᵢ − x̄)(yᵢ − ȳ) / Σ(xᵢ − x̄)². Here a ≈ 7,033 and b ≈ 47.54. Unlike the two-input advertising model, this slope also reflects how radio varies with TV.',
        watch: 'This score is measured on the training markets. Check new markets separately. Plot residuals against predictions. A curve suggests a missing pattern, a widening fan suggests changing noise, and one extreme budget can pull the slope.',
        lab: 'regression.html#guide-1',
        task: 'Practice on the smaller simulated lemonade example. Choose Fit the line, tap a day above it and subtract Predicted from Sold. What sign is the residual for a point below the line?',
        hints: ['That is the size of the gap. Check whether actual sales are below or above the prediction.','','RMSE summarizes all 200 markets. This question asks for the signed error in one market.'],
        quiz: ['A market sells 8,400 units. You predicted 9,000. What is its residual, actual minus predicted?', '+600','−600','3,242',1,'Subtract 9,000 from 8,400. A negative residual means the prediction was too high.'],
        interview: ['Would spending another $10,000 on TV cause 475 extra sales per market?', 'The line associates that budget difference with about 475 units. Larger markets might both spend and sell more. I would randomize incremental spending across sufficiently separated markets, stratify by past sales and account for spillovers. I would compare the incremental margin with the campaign cost and report uncertainty.'],
        code: `# Summary statistics for 200 markets, with sales in units
mean_x, mean_y = 147.0425, 14022.5
sxx, sxy = 1466819.02875, 69727648.75
slope = sxy/sxx
base = mean_y - slope*mean_x
print(round(base), round(slope, 2))
print(round(base + slope*230.1))`
      },
      {
        id: 'gradient-descent',
        title: 'Gradient descent',
        intro: 'Instead of solving for the best slope, can we find it one step at a time?',
        story: 'Use the same 200 markets. Begin at slope zero and follow the dots from left to right. Each update tries to reduce the mean squared error, called loss here. The blue dashed line is the least squares answer, about 47.54 units per $1,000. It gives us a way to check our work.',
        companion: ['isl-least-squares.html','Check the target slope against the direct solution'],
        steps: [
          'Measure TV spending in standard deviations from its mean. This puts the 200 budgets on a convenient scale. We keep the line through average sales and display its slope back in units per $1,000.',
          'At the flat line, the derivative with respect to the scaled weight is about −8.142. Subtracting 0.25 times this derivative gives a weight of 2.036 thousand units per standard deviation, about 23.77 units per $1,000.',
          'At rate 0.25 each update closes half the remaining gap. Try 0.75. The slope now crosses the target at every step, yet loss still falls. At 1 the gaps stop shrinking. At 1.05 they grow.'
        ],
        math: 'Let z = (x − x̄)/85.6393 and measure sales in thousands. With ŷ = ȳ + wz, mean(z²) = 1 up to rounding. Differentiating mean((ŷ − y)²) gives 2(w − mean(zy)). Here mean(zy) ≈ 4.071. Subtract η times the derivative and the distance to the optimum scales by |1 − 2η|. In the original units, add 2η times the gap between the target slope and your current slope. The display rounds the numbers after each calculation.',
        watch: 'The rates work this way because of the scaling and loss convention. Changing the units or using half the loss changes the stable range. A decrease in training loss says nothing by itself about performance on new markets.',
        lab: 'descent.html#guide-3',
        task: 'Try another dataset. Compare 0.03, 0.50 and 0.95 after the same 12 steps. Which comes closest to Best line loss? Does crossing the best line always hurt?',
        hints: ['This would happen at rate 0.5 on these standardized data. A rate of 1 doubles that move.','The slope changes, but check the size of the gap on either side of the target.',''],
        quiz: ['Here a rate of 1 takes the slope from 0 to about 95.07. How does the loss change?', 'Falls to the minimum','Grows every step','Stays the same',2,'Both positions are equally far from 47.54. The loss is a symmetric bowl around that slope.'],
        interview: ['Training loss is flat. How would you tell convergence from a poor learning rate or an implementation error?', 'On a small batch compare the gradient with a centered finite difference. For a linear model compare the loss with direct least squares. Large gradients with tiny updates suggest a small rate or scaling problem. Large alternating updates suggest overshooting. For noisy minibatches inspect a smoothed loss on a fixed evaluation set.'],
        code: `weight, rate = 0, 0.25
scale = (1466819.02875/200)**0.5
mean_zy = 69727.64875/(200*scale)
for step in range(7):
    mse = 5417.14875/200 - 2*weight*mean_zy + weight**2
    print(step, round(1000*weight/scale, 2), round(mse, 3))
    weight -= rate * 2*(weight-mean_zy)`
      },
      {
        id: 'polynomial-regression',
        title: 'Polynomial regression',
        intro: 'Can a better fit to familiar cars make a worse guess for a new one?',
        story: 'Predict miles per gallon (mpg) from horsepower. Fit a curve on 196 cars and check it on the other 196. The training cars range from 48 to 220 horsepower. The red car is in the validation half. It has 230 horsepower and got 16 mpg. The open circle is the prediction.',
        companion: ['isl-validation-split.html','Try the line and quadratic on three different splits in ISL Chapter 5'],
        steps: [
          'Start at degree 1. This is a straight line. Its validation RMSE is 5.094 mpg. It predicts just 3.1 mpg for the red car.',
          'Degree 2 adds a squared input, allowing a bend. The error falls to 4.451 mpg on the same validation cars. For the 230 hp car the prediction is now 15.2 mpg.',
          'Compare degrees 7 and 8. Training RMSE falls from 4.249 to 4.201. But beyond 220 hp there are no training cars to keep the curve in check. The prediction jumps from 18.7 to 71.2 mpg. This is extrapolation.'
        ],
        math: 'Use x = (horsepower − 100)/50. Each added column x², x³ and so on gets its own weight. For degree 2 the fit is 22.888 − 11.154x + 3.147x². The curve bends with horsepower, but the coefficients still enter linearly. Ordinary least squares can fit them.',
        watch: 'These are precomputed least squares fits to split C. This split illustrates an edge failure. Compare degrees across repeated folds before choosing. If the intended cars have higher horsepower than any training car, random folds alone cannot verify those forecasts.',
        lab: 'regression.html#guide-4',
        task: 'Compare Straight line and Curve on the lab’s simulated data. Check both RMSE values, then tap a hollow dot near the edge. Which model wins at that dot?',
        hints: ['','Training error can fall automatically when another term becomes available. Check the unused cars.','The most flexible model can swing sharply outside the observed range. Check the 230 hp car.'],
        quiz: ['What is the best evidence here that degree 2 improves on degree 1 for unseen cars?', 'Lower validation RMSE on the same cars','Lower training error','It is more flexible',0,'The validation cars were kept out of fitting. Their RMSE falls from 5.094 to 4.451 mpg. A final independent test is still useful after model selection.'],
        interview: ['A high-degree model wins random validation. Would you use it for more powerful cars?', 'I would inspect coverage and error by horsepower, then hold out a high-power range to simulate the intended use. I would compare simpler curves and inspect predictions at the edges. For genuinely unseen ranges, I would restrict use or collect representative data.'],
        code: `# Split C quadratic, with rounded coefficients
def estimate(horsepower):
    x = (horsepower-100)/50
    return 22.88811748 - 11.15427719*x + 3.14654820*x*x
print(round(estimate(230), 2))`
      },
      {
        id: 'ridge-and-lasso',
        title: 'Ridge and lasso',
        intro: 'If two baseball statistics tell nearly the same story, do we need both?',
        story: 'Predict a player’s salary using hits and chances to bat, called at-bats. Players who bat more tend to get more hits. On these training players the two counts have correlation 0.97. Ordinary least squares gives a large positive weight to hits and a negative one to at-bats.',
        companion: ['isl-ridge-and-lasso.html','Follow each coefficient as the penalty changes'],
        steps: [
          'Learn the mean and scale of each count from the 197 training players. Standardize both counts and salary. A large unit of measurement should not let a feature escape a penalty just by needing a tiny weight.',
          'Ridge charges for squared weights. Lasso charges for absolute weights and can take one all the way to zero. At λ = 0.05 lasso drops at-bats, while ridge still uses both.',
          'Compare root mean squared salary errors on the same 66 validation players. A small ridge penalty of 0.01 changes error from $403.5k to $403.2k. Larger penalties can make it worse. That tiny gain on one split is weak evidence.'
        ],
        math: 'For weights a and b, start with half the mean squared error. Ridge adds λ(a² + b²)/2. Lasso adds λ(|a| + |b|). The intercept is unpenalized. If both weights reach zero the predicted salary is the training mean. The derivation below starts with an easier case where the inputs are uncorrelated.',
        watch: 'Shrinkage can reduce variation across samples at the cost of bias. Tune λ separately for each method with scaling inside each training fold. A dropped feature may have a substitute. Check stability by resampling. Elastic net combines both penalties.',
        lab: 'regression.html#try-lasso',
        task: 'Compare two penalties on degree 5 in the simulated regression lab. Watch the peaks and test RMSE. Use this as a demonstration. For selection, reserve the final test set until after tuning.',
        hints: ['An omitted input can share information with another one. Look at the correlation of 0.97.','','Only lasso uses the sharp corner of an absolute-value penalty here. Inspect the ridge row.'],
        quiz: ['Lasso dropped at-bats. What can we conclude?', 'At-bats never help predict salary','The chosen fit uses hits alone','Ridge must also drop at-bats',1,'At this penalty, hits supply enough of the overlapping signal for lasso. Another sample or another penalty could give a different result.'],
        interview: ['A lasso model drops a sensor that engineers consider essential. Would you stop collecting that signal?', 'Check whether a correlated sensor serves as a substitute. Remove the candidate from the pipeline, retune and compare paired validation errors across operating conditions. Simulate outages of the remaining sensor. Redundancy may be useful during failures, so weigh the risk against cost and latency.'],
        code: `# Standardized Hitters training correlations
r, p, q = 0.96647415573, 0.40176007601, 0.35598041865
penalty = 0.05
def shrink(z):
    return max(z-penalty, 0) - max(-z-penalty, 0)
a = b = 0
for _ in range(600):
    a = shrink(p-r*b)
    b = shrink(q-r*a)
print(round(a, 3), round(b, 3))`
      }
    ]
  },
  {
    title: 'Choose a class',
    summary: 'Turn evidence into decisions. Compare a probability model, a local vote, a model of each class and a boundary built from similarities.',
    lessons: [
      {
        id:'logistic-regression',title:'Logistic regression',
        intro:'Can a 32% chance be high enough to flag a card?',
        story:'The Default dataset simulates 10,000 cardholders. A default means a debt went unpaid. The curve estimates that chance from the card balance. A second decision follows. If a missed default is four times as costly as a false alarm, we may want to flag even below 50%.',
        companion:['isl-logistic-regression.html','Replay the nine steps that fitted this curve'],
        steps:[
          'Read across from the balance to the curve. At $1,800 the fitted score is −10.6513 + 5.4989 × 1.8 ≈ −0.753. Balances enter the formula in thousands of dollars.',
          'A score can be negative. Turn it into a probability with the S-shaped sigmoid function. Here 1/(1 + exp(0.753)) ≈ 0.320. In a well calibrated model, about 32 out of 100 similar cases would default.',
          'A correct action costs zero in this exercise. Flagging costs 1 if the card would have repaid, for an expected cost of 0.68. Skipping costs 4 if it defaults, or 4 × 0.32 = 1.28 on average. Change the cost of a miss to 1 and the decision flips.'
        ],
        math:'Logistic regression fits log odds, log[p/(1 − p)] = a + bx. Here another $100 multiplies the odds by exp(0.1b) ≈ 1.73. For missed cost c and false alarm cost 1, flag when 1 − p ≤ cp. Rearranging gives a cutoff of 1/(1 + c).',
        watch:'The curve uses all 10,000 simulated records to illustrate fitting. Check calibration and expected cost on unseen data. A hard capacity limit changes the problem to ranking by expected savings. These example costs are illustrative.',
        lab:'classification.html#guide-1',task:'Tap near the dividing line in the simulated lab. Find a B probability between 20% and 50%. Compare the lab’s equal-cost label with the label you would choose if missing B cost four times as much.',
        hints:['That is the cutoff for a miss costing 4. Use the new cost in 1/(1 + c).','','That is the probability of the other class at the cutoff. The costlier a miss, the sooner you should flag.'],
        quiz:['A false alarm costs 1 and a miss costs 9. At which probability do the two actions cost the same on average?','20%','10%','90%',1,'At 10% the expected cost of skipping is 9 × 0.10 = 0.90. Flagging costs 1 × 0.90, also 0.90.'],
        interview:['Why did changing the cutoff improve recall without changing the ROC curve?','The scores keep their order. Lowering the cutoff calls more cases positive and moves the operating point along the same ROC curve. Report precision, recall, workload and expected cost at the chosen point. Check calibration before translating probabilities into costs.'],
        code:`from math import exp
def probability(balance):
    score = -10.651330621 + 5.4989169349*balance/1000
    return 1/(1+exp(-score))
p = probability(1800)
for miss in (1,4,9):
    print(round(p,4), miss, "flag" if 1-p <= miss*p else "skip")`
      },
      {
        id:'nearest-neighbors',title:'K-nearest neighbors',
        intro:'The closest dot is blue. Why might we predict red?',
        story:'We borrowed seven labeled points from ISL exercise 9.3 to try a different classifier. The numbers are IDs. The unknown point is ×. Move it from left to right. The dots stay put, but the closest ones change and so can the vote.',
        companion:['isl-bayes-error.html','Compare a local vote with the best possible decision'],
        steps:[
          'The query starts at (3.2, 2.6). Point 6 is blue at (4, 3). The horizontal gap is 0.8 and the vertical gap is 0.4. The straight-line distance is √(0.8² + 0.4²) ≈ 0.89.',
          'Sort all seven distances. The five closest appear on the right. Check marks show who votes. With one vote, point 6 wins. With three votes, red points 2 and 1 join and outvote it.',
          'Choosing K trades local detail for stability. One close but mislabeled point can swing a one-vote decision. A large neighborhood can cross into a different group. Choose K using held-out examples.'
        ],
        math:'Euclidean distance squares the feature gaps, sums them and takes the square root. With uniform voting, the estimated red probability is the red count divided by K. Here 2/3 is a local estimate from just three neighbors. Distance ties go to the smaller ID for repeatability.',
        watch:'A column measured in large units can dominate distance. Learn scales on training data only. In many dimensions, even the nearest point can be far away. Compare its distance with typical training distances before trusting the vote.',
        lab:'classification.html#guide-4',task:'Keep the hollow dot selected. Switch from one to seven neighbors. Compare training and test scores. Why can training accuracy fall while a new dot gets a better answer?',
        hints:['The blue point is closest but has only one vote. Count all five.','Odd K prevents a two-class vote tie. Count the colors of points 6, 2, 1, 3 and 7.',''],
        quiz:['At x = 3.2, points 3 (red) and 7 (blue) join the original three. What does K = 5 predict?','Blue, because 6 is nearest','A tie','Red, three to two',2,'The original vote was two red and one blue. One new vote on each side keeps red ahead.'],
        interview:['Your KNN system grows from ten thousand examples to ten million. How do you assess an approximate index?','Compare returned neighbors with exact retrieval for a representative sample of queries. Measure neighbor recall, downstream label or ranking quality, latency at high percentiles and memory. Separate retrieval errors from an unsuitable distance metric.'],
        code:`from math import dist
dots = [(3,4),(2,2),(4,4),(1,4),(2,1),(4,3),(4,1)]
ranked = sorted((round(dist((3.2,2.6),p),10),i)
                for i,p in enumerate(dots,1))
for k in (1,3,5):
    print(k, sum(i<=4 for gap,i in ranked[:k]), "red")`
      },
      {
        id:'gaussian-naive-bayes',title:'Gaussian naive Bayes',
        intro:'How much should two clues change a starting chance of 3.33%?',
        story:'Return to the same 10,000 simulated cards. Only 333 defaulted. Now add two clues, balance and income. Within each group, fit a bell curve for each clue. At a balance of $1,800, the height of the default curve is about 14 times the height of the repayment curve.',
        companion:['isl-quadratic-discriminant-analysis.html','See a model that also learns how the clues vary together'],
        steps:[
          'Start with odds of 333 defaults to 9,667 repayments, or 0.0344. Odds compare one group with the other. A probability compares one group with the total.',
          'Multiply by the balance density ratio, 14.318. The new odds are about 0.493. Converting back gives 0.493/(1 + 0.493) ≈ 33%. Curve height is a density. It measures relative evidence at a value.',
          'At $30k income, the second ratio is about 0.990. This clue changes very little. The combined odds are 0.4883, giving 32.81%. Try $60k income at the same balance to isolate its effect.'
        ],
        math:'Inside each class we model each feature with a Gaussian using the class mean and variance. We assume the features are independent given the class, so we multiply their densities. Bayes’ rule then gives posterior odds = prior odds × balance ratio × income ratio. Divide odds by one plus odds for probability.',
        watch:'Balance and income are mildly correlated even within these simulated groups. Multiplying evidence as if independent can make estimates too confident, especially with duplicate features. Check log loss and calibration on unseen rows. Very small class variances may need a variance floor.',
        lab:'classification.html#fix-bayes',task:'Compare Before and Try fix. Increasing the minimum variance spreads out a narrow bell curve. Find where the predicted label changes, then compare test accuracy.',
        hints:['The class proportions are uneven. Equal evidence leaves those odds intact.','One is the evidence multiplier, not the new probability.',''],
        quiz:['Suppose both density ratios are exactly 1. What is the updated default probability?','50%','100%','3.33%',2,'Neither clue favors either group. Multiplying the starting odds by one twice leaves them unchanged.'],
        interview:['Why can naive Bayes classify well but give poor probabilities?', 'Classification may need only the correct side of a threshold. Correlated measurements can magnify log odds without changing their sign. Check held-out calibration and log loss. Try removing redundant features or calibrating with independent data.'],
        code:`from math import exp
def ratio(x, no, yes):
    def height(pair):
        m,s = pair
        return exp(-0.5*((x-m)/s)**2)/s
    return height(yes)/height(no)
# Thousands of dollars. The common normalizing factor cancels.
odds = 333/9667
odds *= ratio(1.8, (.803944,.456453), (1.747822,.340754))
odds *= ratio(30, (33.566167,13.317562), (32.089147,13.783478))
print(round(odds/(1+odds),4))`
      },
      {
        id:'kernel-svm',title:'Support vector machines',
        intro:'Two models get every training point right. Why do they disagree at ×?',
        story:'Red points sit inside a ring of blue points. A straight line cannot put the two groups on opposite sides. These 21 illustrative points surround the circle from ISL exercise 9.2. The background shows the prediction at each location, including places with no training dots.',
        companion:['isl-kernel-trick.html','Move the probe and inspect each contribution in ISL Chapter 9'],
        steps:[
          'A support vector machine seeks a wide buffer, called a margin, between the groups. With a kernel it can do so in a space where a straight separator corresponds to a curved boundary here.',
          'Each outlined training point has a nonzero weight. It is a support vector. A nearby red one adds to the score and a nearby blue one subtracts. Positive scores predict red. The offset can also shift the decision.',
          'Compare γ = 0.2 with γ = 1. Both fits get 21 out of 21 right. At ×, the score changes from +0.056 to −0.106. Larger γ makes a dot’s influence fade over a shorter distance. The region between examples can change dramatically.'
        ],
        math:'The radial basis kernel is K(x,z) = exp(−γ‖x − z‖²). A model adds its intercept and each support vector’s signed weight times K. We fitted separate models at four γ settings with C = 2. The browser computes the map on a grid and evaluates the probe at its exact coordinates. Its score is not a probability.',
        watch:'Training accuracy cannot choose between these models. Standardize features inside each training fold, then tune γ and the penalty C together. Larger C charges more for margin violations. Check performance on untouched examples and compare with a simple distance-from-center rule.',
        lab:'classification.html#fix-svm',task:'Compare Before with Try fix on the same noisy rings. Raise only RBF gamma back to 20 while keeping Cost C at 2. Watch for small regions around isolated training points.',
        hints:['','Doubling a distance quadruples its square. Use the squared distance in the exponent.','Distances grew. Reduce the multiplier to offset that increase.'],
        quiz:['You double every coordinate. What γ keeps the same radial similarities if it was originally 4?','1','2','8',0,'Squared distances grow fourfold. Dividing γ by four preserves the product.'],
        interview:['An RBF SVM wins offline but misses the latency budget. What controls its cost?', 'Exact scoring computes a similarity against each support vector. Check the support count, feature dimension and preprocessing time. Compare a linear model or an approximate kernel map at a fixed latency budget and remeasure held-out quality.'],
        code:`from math import exp
# Similarity to one point one unit away, before applying its weight.
for gamma in (.03, .2, 1, 5):
    print(gamma, round(exp(-gamma * 1**2), 4))`
      }
    ]
  },
  {
    title: 'Build and explain tree models',
    summary: 'Split a group with one question, combine trees in two different ways and test whether a model depends on a particular input.',
    lessons: [
      {
        id: 'decision-trees',
        title: 'Decision trees',
        intro: 'Which yes-or-no question would help a warehouse predict whether a parcel arrives late?',
        story: 'Six of ten parcels are late. Splitting by departure time sends four late parcels to one side. The other side contains two late and four on-time parcels. One group is now pure and the other mostly on time. Predicting each group’s majority gets eight right, compared with six before the split.',
        steps: [
          'Try thresholds between distinct values of each feature. Each threshold divides the training rows into two groups.',
          'Measure how much each split reduces class mixing, weighting child groups by their sizes. Keep the split with the largest reduction.',
          'Repeat inside each child until a stopping rule applies. Each final group, called a leaf, predicts its observed class proportions.'
        ],
        math: 'For late fraction p, binary Gini impurity G(p) = 1 − p² − (1 − p)². A split gains G(parent) − (nₗ/n)G(left) − (nᵣ/n)G(right), where nₗ and nᵣ are child counts and n is their sum. Here the gain is 0.48 − 0.4 × 0 − 0.6 × 4/9 ≈ 0.213.',
        watch: 'A very deep tree can give a score of 1 to a leaf holding only one late parcel. Inspect leaf counts and errors on later shipments. Increase minimum leaf size or prune the tree, then check whether rare but useful routes have been merged away.',
        lab: 'trees.html#guide-2',
        task: 'Move Maximum depth from 5 to 7. Compare the training and test scores. Find one small region where extra questions change the prediction. Which score would you expect to improve just by isolating more training dots?',
        hints: ["Equal group sizes do not guarantee pure groups. Compute 2p(1 − p) inside each child first.", "The parent is shared. What changes between the splits is the weighted impurity of their children.", ""],
        quiz: [
          'A competing split creates two equal groups with late fractions 0.8 and 0.4. Which split wins by Gini gain?',
          'The equal split because both groups are equally large',
          'They tie because the parent late rate is unchanged',
          'The original split with one pure group',
          2,
          'The equal split has weighted impurity 0.5 × 0.32 + 0.5 × 0.48 = 0.40. Its gain is 0.08, smaller than the original gain of about 0.213.'
        ],
        interview: [
          'Two binary features perfectly predict the label when they differ, yet neither feature helps alone. Why might a tree fail?',
          'In balanced exclusive-or data, either first split leaves the same class proportions in both children. A greedy training rule that requires positive immediate gain will stop at the root. A depth-two tree can solve the problem if it takes a zero-gain first split and then uses the other feature. I would test an explicit interaction feature or carefully relax the stopping rule and validate the result on fresh examples.'
        ],
        code: `def gini(p):
    return 2 * p * (1 - p)

parent = gini(6 / 10)
for left, right in [((4, 4), (2, 6)), ((4, 5), (2, 5))]:
    remaining = sum(n * gini(late / n) for late, n in [left, right]) / 10
    print(round(parent - remaining, 3))`
      },
      {
        id: 'random-forests',
        title: 'Bagging and random forests',
        intro: 'When would averaging many noisy trees help more than growing one careful tree?',
        story: 'Three trees estimate the late fraction for one parcel as 0.99, 0.30 and 0.30. Averaging gives 0.53, above the lab’s 0.5 threshold. A vote on the three hard decisions would pick on time, two to one. Keeping the scores changes the answer.',
        steps: [
          'Draw a bootstrap sample for each tree by sampling as many rows as the training set contains, with replacement. Some rows repeat and some are left out.',
          'Train one tree per sample. Bagging averages those trees. A random forest also offers each split a random subset of the features to reduce similarity between trees.',
          'Average the class scores across trees. Check how the held-out result and prediction time change as you add trees.'
        ],
        math: 'Suppose T predictions have equal variance σ² and equal pairwise correlation ρ across repeated training samples at one fixed input. Their average has variance σ²[ρ + (1 − ρ)/T]. For trees predicting delay in minutes, let σ² = 4 square minutes, ρ = 0.25 and T = 25. The variance falls to 1.12 square minutes. The shared component remains as T grows.',
        watch: 'A forest can make the same mistake hundreds of times if a leaked field dominates every tree. Check which inputs existed at prediction time and evaluate by customer or time when rows depend on one another. Randomizing more features can reduce correlation but can also weaken individual trees.',
        lab: 'trees.html#guide-4',
        task: 'Tap near a boundary and keep that spot fixed. Increase Trees from 1 to 31. Compare the B score at your spot with accuracy over all test points. Do those two numbers always move together?',
        hints: ["More trees average away independent variation. What happens to the component shared by every tree?", "", "Four is the variance of one tree. Look for the part of that variance multiplied by 1/T."],
        quiz: [
          'Under the variance model above, what happens as the number of trees grows without bound?',
          'Variance approaches 0.',
          'Variance approaches 1.',
          'Variance approaches 4.',
          1,
          'The term 0.75/T tends to zero. The remaining variance is 4 × 0.25 = 1 because the trees make some of the same errors.'
        ],
        interview: [
          'Can out-of-bag performance replace a held-out evaluation for a model that predicts repeat purchases?',
          'A bootstrap sample of n rows omits a particular row with probability (1 − 1/n)ⁿ, about 37% for large n. Out-of-bag scores predict each row using only trees that omitted it. Purchases by the same customer or later events can still be in those trees. I would use a future time window for repeat purchases and a customer-disjoint split if the target is new customers.'
        ]
      },
      {
        id: 'gradient-boosting',
        title: 'Gradient boosting',
        intro: 'How can a new tree improve a prediction that earlier trees already made?',
        story: 'Four tickets share a leaf. Three were urgent, yet the current model assigns each a probability of 0.5. Their signed corrections sum to 3 − 4 × 0.5 = 1. The local curvature also sums to 1. A tree suggests adding 1 to the log odds. With a learning rate of 0.5, the model adds only 0.5 and the probability rises to about 0.622.',
        steps: [
          'Start with a constant score equal to the log odds of the training class frequency.',
          'For each row, subtract the predicted probability from its binary label. Fit a small regression tree to these corrections, grouping rows that need similar changes.',
          'Estimate a score adjustment inside each leaf, multiply by the learning rate and add it to the current log odds. Recompute probabilities before fitting the next tree.'
        ],
        math: 'For log odds Fᵢ, probability pᵢ = 1/(1 + exp(−Fᵢ)) and label yᵢ, the negative log-loss gradient is yᵢ − pᵢ. A Newton leaf update is Δ = Σ(yᵢ − pᵢ)/Σpᵢ(1 − pᵢ) over its rows. Add ηΔ to each Fᵢ in the leaf. The lab stabilizes the denominator and caps extreme updates.',
        watch: 'Training loss can keep falling as validation loss starts rising. Track validation loss by round and stop near its minimum. A smaller learning rate often needs more rounds. Shallower trees limit interactions, which can either reduce noise or miss a genuine combined effect.',
        lab: 'trees.html#try-boosting',
        task: 'Choose Moons and set Data noise to 30. Leave Max depth at 2 and Learning rate at 0.35. Compare 1 and 16 trees. Check whether more correct training predictions produce more correct test predictions.',
        hints: ["", "That is the observed leaf fraction. A single update starts in log odds. Convert its new score with the sigmoid.", "A score of 1 is a log odds value. A finite log odds value corresponds to a probability below 1."],
        quiz: [
          'With the same four tickets and the same first tree, what probability results if the learning rate is 1?',
          'About 0.731',
          'Exactly 0.75',
          'Exactly 1',
          0,
          'The initial log odds are zero. The full correction gives log odds of 1 and probability 1/(1 + e⁻¹) ≈ 0.731. One local Newton step need not reach the exact leaf frequency.'
        ],
        interview: [
          'A boosted classifier improves log loss but leaves accuracy unchanged. How do you establish whether it is useful?',
          'Accuracy sees only which side of a threshold each score falls on. Log loss can improve when scores move toward the observed outcomes without crossing that threshold. I would check calibration by segment and compare the two models under the actual decision rule, such as precision at a fixed review capacity. I would estimate uncertainty with paired resampling at the unit of deployment, then weigh any gain against serving cost.'
        ],
        code: `from math import exp

labels = [1, 1, 1, 0]
score = 0.0
for step in range(4):
    p = 1 / (1 + exp(-score))
    correction = sum(y - p for y in labels)
    curvature = len(labels) * p * (1 - p)
    score += 0.5 * correction / curvature
    print(step + 1, round(1 / (1 + exp(-score)), 4))`
      },
      {
        id: 'model-interpretation',
        title: 'Explain a prediction',
        intro: 'A team asks why a parcel was flagged and whether departure time matters across the whole network. Are those the same question?',
        story: 'One parcel reaches a leaf with eight late deliveries out of ten, giving a score of 0.8. That path explains one prediction. To study broader reliance, keep the model fixed and shuffle departure time across 100 unseen parcels. Correct predictions fall from 88 to 72. This shuffle costs 16 percentage points of accuracy.',
        steps: [
          'Trace the actual comparisons for one example. For an ensemble, check how its final score combines trees before attributing the decision to one path.',
          'Choose a representative evaluation set and a metric. Measure the untouched model, then shuffle one input across rows and score the same model again.',
          'Repeat the shuffle and report the mean change and its spread. Inspect separate groups if the overall number hides important differences.'
        ],
        math: 'For a higher-is-better score S, permutation importance of feature j is Iⱼ = S(X,y) − averageᵣ S(Xⱼ⁽ʳ⁾,y). The fitted model stays fixed. Xⱼ⁽ʳ⁾ is the full input table with only column j shuffled in repeat r, and y keeps its original order. For a loss, subtract the original loss from the shuffled loss.',
        watch: 'Shuffling departure time can pair a route with a time it never runs. Inspect the resulting combinations. Shuffling within route estimates reliance on timing beyond route, while shuffling route and time together estimates reliance on the pair. Those experiments answer different questions.',
        lab: 'trees.html#try-forest',
        task: 'Select a point near a boundary and scroll to the explanation below the plot. Compare the first tree’s leaf share with Final class B score. Repeat for a second point. Why can the first tree disagree with the forest?',
        hints: ["You used the first shuffle alone. Average all three changes.", "That is the mean shuffled accuracy. How far did it fall from 88%?", ""],
        quiz: [
          'Three shuffles produce accuracies of 72%, 76% and 74%. With 88% original accuracy, what is the mean importance?',
          '16 percentage points',
          '74 percentage points',
          '14 percentage points',
          2,
          'The mean shuffled accuracy is 74%. Subtracting it from 88% gives 14 percentage points. The first shuffle alone suggested a larger drop.'
        ],
        interview: [
          'Departure time has the highest permutation importance. Should operations move all departures an hour earlier?',
          'The shuffle measures how a fitted model relies on a feature under one perturbation. Time may stand in for route difficulty, staffing or congestion, so moving it could have a different effect from the observed association. I would define the intervention, check schedule constraints and test an earlier departure on comparable routes with random assignment where possible. If routes share vehicles, I would randomize groups of linked routes and measure downstream delays as well.'
        ]
      }
    ]
  }
]
