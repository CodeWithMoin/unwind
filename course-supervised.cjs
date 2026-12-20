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
        id: 'logistic-regression',
        title: 'Logistic regression',
        intro: 'A support team can review only some tickets. How should a probability become a decision?',
        story: 'Suppose a model gives a ticket a 30% chance of needing urgent help. An unnecessary review costs one unit and missing an urgent case costs four. Reviewing costs 0.70 units in expectation. Skipping costs 0.30 × 4 = 1.20. Review is cheaper even though urgent is the less likely class.',
        steps: [
          'Combine the inputs into a score. A positive coefficient raises the score when its input increases and other inputs stay fixed.',
          'Use a sigmoid to map the score into a probability. Fit coefficients by minimizing log loss, which penalizes confident errors heavily.',
          'Check that predicted probabilities match observed frequencies on fresh data. Choose a decision threshold using error costs and available capacity.'
        ],
        math: 'For score z = b + wᵀx, p = 1/(1 + exp(−z)) estimates the chance of class 1. The log odds ln(p/(1 − p)) equal z. For label y equal to 0 or 1, log loss is −y ln p − (1 − y) ln(1 − p). The vector w holds feature weights and b is the intercept.',
        watch: 'A strong ranking can still give badly biased probabilities after the urgent-ticket rate changes. Group recent predictions by score and compare each group with its actual urgent fraction. Recalibration can repair a probability scale, but a broken ranking calls for revisiting features or training data.',
        lab: 'classification.html#guide-1',
        task: 'Try Left example and Right example, then tap close to the dividing line. Find a B score between 0.2 and 0.5. The lab chooses A there. What would the ticket rule choose if B meant urgent?',
        hints: ["", "A 50% cutoff assumes symmetric costs. Compare the cost of reviewing a routine ticket with the cost of missing a positive.", "Check which mistake costs four times as much. A costly miss makes review worthwhile at lower risk."],
        quiz: [
          'If correct decisions cost zero, at which probability are review and skip equally costly?',
          '0.20',
          '0.50',
          '0.80',
          0,
          'Review costs 1 − p in expectation and skipping costs 4p. Solving 1 − p = 4p gives p = 0.20. Above that threshold, review is cheaper under these costs.'
        ],
        interview: [
          'The model produces a thousand scores per hour but only fifty tickets can be reviewed. How does the decision rule change?',
          'With equal review times and constant costs, the expected benefit of review is 4p − (1 − p). I would sort by benefit and take at most fifty positive-benefit cases. If costs differ by customer or review times vary, I would optimize total expected benefit under a time budget. I would track missed urgency and workload on later shifts, including an audit sample of skipped tickets to detect selective labeling.'
        ],
        code: `scores = [0.12, 0.30, 0.85, 0.18]
benefit = [4 * p - (1 - p) for p in scores]
ranked = sorted(range(len(scores)), key=benefit.__getitem__, reverse=True)
review = [i for i in ranked if benefit[i] > 0][:2]
print(review, sum(benefit[i] for i in review))`
      },
      {
        id: 'nearest-neighbors',
        title: 'K-nearest neighbors',
        intro: 'Can a handful of similar examples make a better decision than one rule for everyone?',
        story: 'A recycler uses weight and width to sort parts into A and B. The closest five labeled parts, in order, are B, A, A, B, A. One neighbor predicts B. Five predict A by three votes to two. One mislabeled part matters less when nearby parts can outvote it.',
        steps: [
          'Choose features and a distance that match what similar means. Scale weight and width using training statistics.',
          'For a new part, find the k nearest training examples using that distance.',
          'Count one vote per neighbor and return the majority class. Compare candidate values of k on held-out parts.'
        ],
        math: 'Euclidean distance is d(x,z) = √Σⱼ(xⱼ − zⱼ)² for two feature vectors x and z. For neighbor set Nₖ(x), the B score is (1/k)Σᵢ∈Nₖ(x) 1[yᵢ = B]. The indicator is 1 for a B label and 0 otherwise.',
        watch: 'With k = 1, training accuracy can reach 100% because each point finds itself. Check held-out accuracy and inspect the distance to the last voter. A larger k smooths isolated label errors but can erase small groups or pull in distant examples.',
        lab: 'classification.html#guide-4',
        task: 'Keep the highlighted hollow dot selected. Switch from 1 neighbor to 7 neighbors. Compare the training and test scores. Explain how training accuracy can fall while the new dots get easier to classify.',
        hints: ["The larger neighborhood counts every one of its seven votes equally. Add both new votes to B.", "There are seven votes split between two groups. Check whether an exact tie is possible.", ""],
        quiz: [
          'A sixth and seventh neighbor both vote B. What happens to the original five-part vote?',
          'A still wins because it won among the first five.',
          'The vote is tied.',
          'B wins with 4 of 7 votes.',
          2,
          'Five neighbors gave A three votes and B two. Two more B votes give B four and A three. The uniform vote treats all seven selected neighbors equally.'
        ],
        interview: [
          'Nearest-neighbor search works on ten thousand parts. At ten million, which problems would you diagnose separately?',
          'I would separate the quality of the distance from the cost of retrieving neighbors. I would check validation accuracy and distance distributions with exact search on representative queries, especially for rare classes. Then I would benchmark an approximate index against those exact neighbors using recall at k, memory and tail latency. Finally I would measure downstream classification errors because a missed neighbor need not change a vote.'
        ]
      },
      {
        id: 'gaussian-naive-bayes',
        title: 'Gaussian naive Bayes',
        intro: 'A noisy sensor suggests a machine fault. How strong must that reading be to outweigh a low fault rate?',
        story: 'One machine in ten has a fault, so prior odds are 1 to 9. A reading follows a bell curve with mean 0 for normal machines and mean 2 for faulty ones, both with standard deviation 1. At a reading of 2 the faulty density is e² ≈ 7.39 times the normal density. The fault probability is therefore 7.39/(9 + 7.39), about 45%.',
        steps: [
          'Estimate the prior for each class from its frequency in a representative sample.',
          'For each class separately, estimate the mean and variance of every numeric feature. Give tiny variances a small positive floor.',
          'Add the log prior and the log densities of the observed features. Normalize across classes to obtain probabilities.'
        ],
        math: 'For class c, score s(c) = ln P(c) − ½Σⱼ[ln(2πvⱼ) + (xⱼ − μⱼ)²/vⱼ]. Here P(c) is the class prior, μⱼ is the mean and vⱼ is the variance of feature j within that class. The model assumes features are independent within a class. The posterior is exp(s(c))/Σₖ exp(s(k)).',
        watch: 'Two sensors derived from the same signal can count the same evidence twice. Check within-class correlations and calibration on unseen machines. Remove redundant readings or estimate a joint covariance if there are enough examples to estimate it reliably.',
        lab: 'classification.html#fix-bayes',
        task: 'Compare Before and Try fix. The variance floor moves from 0 to 0.08. Find a region where the decision changes and compare test accuracy. Why might a broader bell curve still miss the shape of a crescent?',
        hints: ["That is close to the result with one reading. The model treats the duplicate as another independent contribution.", "", "The prior odds are still 1 to 9. Apply the likelihood ratio twice and convert odds back to probability."],
        quiz: [
          'If you accidentally copy the reading into a second column, what probability does this model now report?',
          'About 45%',
          'About 86%',
          'Exactly 90%',
          1,
          'The model multiplies the likelihood ratio by itself. The odds become e⁴ to 9 and the reported probability is about 54.60/63.60 ≈ 86%. A duplicate measurement supplied no new information.'
        ],
        interview: [
          'Training used equal counts of faulty and normal machines, but deployment has 10% faults. Can you correct the model without refitting every density?',
          'If selection depended only on the label, the feature distributions within each class should be unchanged. I would replace the training priors with the deployment priors, equivalent here to subtracting ln 9 from the fault log odds. I would check calibration and class-conditional error rates on a representative sample. If the sensors or operating conditions also changed, the old likelihoods may no longer apply.'
        ]
      },
      {
        id: 'kernel-svm',
        title: 'Support vector machines',
        intro: 'How can a classifier wrap a boundary around a cluster when no straight cut can isolate it?',
        story: 'On a two-sensor plot, good parts sit near the center and defective parts form a ring. A radial basis function, or RBF, turns distance into similarity. With γ = 4, a point 0.5 units away has similarity e⁻¹ ≈ 0.368. At distance 1 it has similarity e⁻⁴ ≈ 0.018. The classifier combines many such local influences.',
        steps: [
          'Scale features before measuring distances. Choose a linear model for a simple cut or an RBF kernel for local similarity.',
          'Fit a separator with a wide margin, the buffer between the classes. The cost C controls how strongly the fit penalizes examples that violate the margin.',
          'Predict using a weighted sum of similarities to support vectors, the training points with nonzero weights. The sign gives the class.'
        ],
        math: 'K(x,z) = exp(−γ‖x − z‖²) compares a query x and a training point z. The decision score is f(x) = b + Σᵢ αᵢyᵢK(x,xᵢ), with labels yᵢ in {−1, +1}, offset b and fitted weights 0 ≤ αᵢ ≤ C. A point incurs hinge loss max(0, 1 − yᵢf(xᵢ)).',
        watch: 'A large γ and high C can carve tiny islands around unusual training points. Inspect the train–validation gap and tune both parameters together. A smoother boundary might miss real small clusters. The lab maps margins through a sigmoid for display, so check calibration separately before treating scores as probabilities.',
        lab: 'classification.html#fix-svm',
        task: 'Compare Before with Try fix on the same noisy rings. Record the change in test accuracy. Then raise only RBF gamma back to 20 while leaving Cost C at 2. Do any small islands return?',
        hints: ["", "Doubling a distance changes its square by a different factor. The exponent uses squared distance.", "The distances grew. To offset that, γ must shrink."],
        quiz: [
          'You multiply all input coordinates by 2. What γ keeps the same RBF similarities if it was originally 4?',
          '1',
          '2',
          '8',
          0,
          'Distances double, so squared distances grow fourfold. Dividing γ by four keeps every exponent unchanged. The new γ is 1.'
        ],
        interview: [
          'An RBF SVM wins offline but misses the latency budget at serving time. What controls that cost?',
          'An exact prediction evaluates a kernel against each support vector, so both the support count and the feature dimension matter. I would profile real requests, then benchmark a linear SVM and approximate kernel features at several dimensions. I would choose a model using validation quality, tail latency and memory together. If downstream decisions require probabilities, I would separately calibrate the chosen scores on held-out examples.'
        ]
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
