module.exports = [
  {
    title: 'Predict a number',
    summary: 'Fit a line to sales, follow the steps that move it and decide how much freedom a curve should have.',
    lessons: [
      {
        id: 'linear-regression',
        title: 'Linear regression',
        intro: 'How many extra liters of lemonade should a stand expect to sell on a warmer day?',
        story: 'At 20, 21 and 22 °C, the stand sells 2, 5 and 5 liters. Count degrees above 20 as x, so the inputs are 0, 1 and 2. The best straight line predicts 2.5, 4 and 5.5 liters. It misses every day, yet no other line has a smaller sum of squared misses.',
        steps: [
          'Pick an input available when you make the forecast. If you stock up at dawn, use the morning forecast rather than the afternoon reading.',
          'Fit a slope and an intercept. The least squares line passes through the average input and average sale, here (1, 4).',
          'Subtract each prediction from the actual sale. Plot those differences, called residuals, against temperature and check errors on later days.'
        ],
        math: 'The prediction is ŷ = b + wx. With bars denoting sample means, w = Σ(xᵢ − x̄)(yᵢ − ȳ) / Σ(xᵢ − x̄)² and b = ȳ − wx̄. Here w = 3/2 liters per degree and b = 2.5 liters. The slope is identifiable only when x varies.',
        watch: 'A straight line can have small average error while missing every hot weekend. Compare weekday and weekend residuals at similar temperatures. A weekend indicator can shift the level, and a temperature × weekend term can change the slope. Both need enough examples in each group.',
        lab: 'regression.html#guide-1',
        task: 'Select Fit the line. Tap a day above the line and one below it. For each, subtract Predicted from Sold. Which day has a positive residual?',
        hints: ["You found the mean squared error. Its units are liters squared. How do you return to liters?", "", "That is the sum of squared misses across three days. Average them before taking the root."],
        quiz: [
          'What is the root mean squared error on the three days, in liters?',
          '0.50',
          'About 0.71',
          '1.50',
          1,
          'The residuals are −0.5, 1 and −0.5. Their squares sum to 1.5. Divide by three days and take the square root to get √0.5 ≈ 0.71 liters.'
        ],
        interview: [
          'The slope is 1.5 liters per degree. Would moving the stand to a spot that is two degrees warmer sell three extra liters?',
          'That estimate describes how sales varied with temperature among the observed days. A warmer location could also change foot traffic, shade and opening hours. I would compare locations by randomly alternating the stand between them on comparable days and recording exposure time. That estimates the effect of moving the stand, while isolating temperature itself would require a different design.'
        ],
        code: `x = [0, 1, 2]
y = [2, 5, 5]
xm, ym = sum(x) / len(x), sum(y) / len(y)
cross = sum((a - xm) * (b - ym) for a, b in zip(x, y))
slope = cross / sum((a - xm) ** 2 for a in x)
intercept = ym - slope * xm
errors = [b - intercept - slope * a for a, b in zip(x, y)]
print(slope, intercept, (sum(e ** 2 for e in errors) / len(y)) ** 0.5)`
      },
      {
        id: 'gradient-descent',
        title: 'Gradient descent',
        intro: 'If a first guess is wrong, how do we decide which way to move the line?',
        story: 'Two delivery routes have distance scores −1 and 1 and take 1 and 5 minutes. Start with slope and intercept both zero. The mean squared error is 13. Its slopes with respect to the two parameters are −4 and −6. Subtract a quarter of each slope to get a new slope of 1 and intercept of 1.5. The error falls to 3.25.',
        steps: [
          'Use the current line to predict every training target. Square each miss and average them to get the loss.',
          'Compute the gradient, the list of slopes of that loss as you change each parameter separately.',
          'Update both parameters from the same old line. Repeat until further improvement is small or the training budget runs out.'
        ],
        math: 'For n examples, let eᵢ = wxᵢ + b − yᵢ, prediction minus target. For loss Σeᵢ²/n the gradients are gʷ = 2Σeᵢxᵢ/n and gᵇ = 2Σeᵢ/n. With learning rate η, the next parameters are w − ηgʷ and b − ηgᵇ.',
        watch: 'If the loss jumps up and down, run from the same starting point with a smaller rate. Standardize inputs using training data if one direction is much steeper than another. Smaller updates can be stable but may need many more passes.',
        lab: 'descent.html#guide-3',
        task: 'Compare 0.03, 0.50 and 0.95 after the same 12 steps. Record the loss at each rate. Which gets closest to Best line loss, and which jumps past the target?',
        hints: ["A large step can cross the minimum. Substitute the new slope and intercept into both predictions.", "That loss belongs to a smaller learning rate. Apply the full gradients −4 and −6 this time.", ""],
        quiz: [
          'On the two routes, what happens after one update from zero with a learning rate of 1?',
          'The loss becomes zero.',
          'The loss falls to 3.25.',
          'The loss stays at 13.',
          2,
          'The new slope is 4 and the intercept is 6. Predictions of 2 and 10 overshoot both targets. The errors now have opposite signs from the initial errors, but the same squares.'
        ],
        interview: [
          'Training loss is flat. How would you tell convergence from a poor learning rate or an implementation error?',
          'On a small batch I would compare each computed gradient with the centered finite difference of the loss. For this linear model I can also compare the final loss with a direct least squares solution. Large gradients with tiny updates suggest a small rate or a scaling problem, while alternating large updates suggest overshooting. For a noisy minibatch optimizer I would inspect a smoothed loss on a fixed evaluation set before changing the schedule.'
        ],
        code: `routes = [(-1, 1), (1, 5)]
w = b = 0.0
rate = 0.25
for step in range(5):
    errors = [w * x + b - y for x, y in routes]
    print(step, sum(e * e for e in errors) / len(routes))
    dw = 2 * sum(e * x for e, (x, _) in zip(errors, routes)) / len(routes)
    db = 2 * sum(errors) / len(routes)
    w, b = w - rate * dw, b - rate * db`
      },
      {
        id: 'polynomial-regression',
        title: 'Polynomial regression',
        intro: 'What if bike rentals rise as the weather warms, then fall when the day gets too hot?',
        story: 'A shop rents 60, 100 and 60 bikes at 15, 20 and 25 °C. Write x as the number of five-degree steps from 20. The inputs are −1, 0 and 1. A straight line predicts about 73 bikes everywhere. Adding x² gives ŷ = 100 − 40x² and fits all three days exactly.',
        steps: [
          'Center and scale temperature so that the powers of x stay manageable.',
          'Turn each input into a row containing x, x² and any higher powers up to the chosen degree. Fit their coefficients together.',
          'Compare candidate degrees on the same validation folds. Check errors near the edges separately from errors in the middle.'
        ],
        math: 'A degree d model predicts ŷ = b + w₁x + w₂x² + … + w_d xᵈ. Each wⱼ is the weight on one power and b is the intercept. The curve bends in x but stays linear in the unknown weights, so least squares still applies.',
        watch: 'A curve that passes through every training point can swing wildly just beyond the last one. Test on the temperature range you expect to serve. A lower degree or a spline with controlled tails can reduce the swing at the cost of extra assumptions about shape.',
        lab: 'regression.html#guide-4',
        task: 'Switch between Straight line and Curve. Compare both RMSE values, then tap a hollow dot near an edge. Does the fit with lower overall test error also win at that one dot?',
        hints: ["", "The fitted curve keeps going past the observed temperatures. Substitute x = 2 instead of copying a previous day.", "A real count cannot be negative, but this polynomial has no such constraint. Evaluate the formula as written."],
        quiz: [
          'What does the fitted quadratic predict at 30 °C?',
          '−60 rentals, a warning about extrapolation',
          '60 rentals, matching the closest day',
          'Zero rentals, because counts cannot be negative',
          0,
          'At 30 °C, x = (30 − 20)/5 = 2. The prediction is 100 − 40 × 4 = −60. Ordinary least squares imposes no lower bound on a count.'
        ],
        interview: [
          'A degree 12 model improves random validation scores. The shop wants forecasts for the hottest month. Would you ship it?',
          'I would first check how many validation days are actually near the expected temperatures. Random folds may mostly measure interpolation and may put adjacent days from the same heat wave on both sides. I would hold out whole warm periods, compare simpler curves on those periods and check for implausible predictions. If the intended range is entirely unseen, I would report that uncertainty and constrain predictions using domain knowledge.'
        ]
      },
      {
        id: 'ridge-and-lasso',
        title: 'Ridge and lasso',
        intro: 'When several inputs tell almost the same story, how much should you trust their individual weights?',
        story: 'Suppose two centered, uncorrelated inputs have unit variance and ordinary least squares weights of 0.8 and 0.1. With penalty strength 0.2, ridge shrinks them to about 0.667 and 0.083. Lasso changes them to 0.6 and exactly zero. The weak input disappears from the lasso prediction.',
        steps: [
          'Standardize each feature inside each training fold. Leave the intercept free to fit the overall level.',
          'Add a cost for large coefficients. Ridge charges for their squares and lasso charges for their absolute sizes.',
          'Tune each penalty separately on validation data. Refit at the selected strength and check how stable the coefficients are under resampling.'
        ],
        math: 'Start with Σ(yᵢ − ŷᵢ)²/(2n) for n rows. Ridge adds (λ/2)Σwⱼ² and lasso adds λΣ|wⱼ|, where λ ≥ 0. In the standardized, uncorrelated example only, a least squares weight z becomes z/(1 + λ) for ridge or sign(z) × max(|z| − λ, 0) for lasso.',
        watch: 'A lasso coefficient can swap between near-duplicate features after a small data change. Check how often each feature survives across folds. Ridge or a mixture of the two penalties can stabilize predictions, though the model may retain more inputs.',
        lab: 'regression.html#try-lasso',
        task: 'Keep Curve and Degree 5. Compare L1 penalty 0.2 with 0.01. Then choose Ridge and repeat with the L2 penalty. Watch the peaks and record test RMSE. Compare the two strengths within each method.',
        hints: ["Dividing by 1 + λ is the ridge update here. Lasso subtracts from the magnitude.", "", "Soft thresholding stops at zero. It cannot turn a negative weight positive."],
        quiz: [
          'In the same standardized, uncorrelated example, what does lasso do to a least squares weight of −0.15 at λ = 0.2?',
          'It becomes −0.125.',
          'It becomes 0.',
          'It becomes 0.05.',
          1,
          'The remaining magnitude is max(0.15 − 0.2, 0) = 0. Lasso shrinks toward zero without crossing it. Dividing by 1.2 would give the ridge answer.'
        ],
        interview: [
          'A lasso model drops a sensor that engineers consider essential. How would you decide whether to stop collecting that signal?',
          'I would check whether a correlated sensor is serving as a substitute. Then I would remove the candidate from the entire training pipeline, retune the model and compare paired validation errors across operating conditions. I would also simulate outages of the remaining sensor because redundancy may be useful during failures. I would weigh any resulting degradation against collection cost and latency.'
        ]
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
