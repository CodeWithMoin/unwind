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
        aim:'Find a negative gap', task: 'Try the Auto sample. Choose Fitted line, tap a car above it and subtract Predicted from Actual. What sign is the residual for a point below the line?',
        hints: ['That is the size of the gap. Check whether actual sales are below or above the prediction.','','RMSE summarizes all 200 markets. This question asks for the signed error in one market.'],
        quiz: ['A market sells 8,400 units. You predicted 9,000. What is its residual, actual minus predicted?', '+600','−600','3,242',1,'Subtract 9,000 from 8,400. A negative residual means the prediction was too high.'],
        interview: ['A line fitted to 200 markets predicts 47.5 more sales per $1,000 in TV ads. Would another $10,000 cause 475 extra sales per market?', 'The line associates that budget difference with about 475 units. Larger markets might both spend and sell more. I would randomize incremental spending across sufficiently separated markets, stratify by past sales and account for spillovers. I would compare the incremental margin with the campaign cost and report uncertainty.'],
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
        aim:'Compare 12 steps', task: 'Try another dataset. Compare 0.03, 0.50 and 0.95 after the same 12 steps. Which comes closest to Best line loss? Does crossing the best line always hurt?',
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
        aim:'Check an edge car', task: 'Compare Straight line and Curve on the smaller Auto sample. Check both RMSE values, then tap a hollow dot near the edge. Which model wins at that dot?',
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
        aim:'Try two penalties', task: 'Compare two penalties on degree 5 in the simulated regression lab. Watch the peaks and test RMSE. Use this as a demonstration. For selection, reserve the final test set until after tuning.',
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
        lab:'classification.html#guide-1',aim:'Find a costly miss', task:'Tap near the dividing line in the simulated lab. Find a B probability between 20% and 50%. Compare the lab’s equal-cost label with the label you would choose if missing B cost four times as much.',
        hints:['That is the cutoff for a miss costing 4. Use the new cost in 1/(1 + c).','','That is the probability of the other class at the cutoff. The costlier a miss, the sooner you should flag.'],
        quiz:['A false alarm costs 1 and a miss costs 9. At which probability do the two actions cost the same on average?','20%','10%','90%',1,'At 10% the expected cost of skipping is 9 × 0.10 = 0.90. Flagging costs 1 × 0.90, also 0.90.'],
        interview:['Why did changing the cutoff improve recall without changing the ROC curve?','Lowering the cutoff caught more of the actual positives, so recall rose. It may also have triggered more false alarms. The ROC curve already shows these two rates across all cutoffs. The scores kept their order, so we moved along the same curve. Report precision, recall, workload and expected cost at the chosen point. Check calibration before translating probabilities into costs.'],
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
        lab:'classification.html#guide-4',aim:'Try 1 vs 7 votes', task:'Keep the hollow dot selected. Switch from one to seven neighbors. Compare training and test scores. Why can training accuracy fall while a new dot gets a better answer?',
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
        lab:'classification.html#fix-bayes',aim:'Widen the bell', task:'Compare Before and Try fix. Increasing the minimum variance spreads out a narrow bell curve. Find where the predicted label changes, then compare test accuracy.',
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
        lab:'classification.html#fix-svm',aim:'Raise gamma', task:'Compare Before with Try fix on the same noisy rings. Raise only RBF gamma back to 20 while keeping Cost C at 2. Watch for small regions around isolated training points.',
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
        id:'decision-trees',title:'Decision trees',
        intro:'Which price question best separates stores with high sales from the rest?',
        story:'In the simulated Carseats data, 164 of 400 stores sold more than 8,000 units. A tree with no questions predicts No for everyone. It gets 236 right and misses all 164 high sellers. Give it one question about price.',
        companion:['isl-impurity.html','Compare Gini, entropy and error in ISL Chapter 8'],
        steps:[
          'At $95, follow the left branch. Of the 71 stores below that price, 52 had high sales. The majority says Yes. The other 329 stores form a second leaf that predicts No.',
          'Slide to $130. Both groups now vote No, but their chances of high sales differ. Switch between Gini and Error. Only Gini notices that difference.',
          'Try other cuts. A tree compares candidate questions, keeps the largest improvement and repeats within each branch. Stop or prune when more questions hurt validation performance.'
        ],
        math:'Gini impurity measures how mixed a group is. If its high-sales share is p, two independent draws disagree with probability p(1 − p) + (1 − p)p. Before a split, p = 164 / 400 and Gini is 0.4838. At $95, the weighted score is (71 × 0.39199 + 329 × 0.44907) / 400 ≈ 0.4389. Subtract for a gain of 0.0449, the largest Gini gain among these 20 price cuts.',
        watch:'A tiny leaf can look perfect by chance. Set a minimum leaf size, then compare depths on validation data. A rule based on price can predict sales without telling you what would happen if you changed a price.',
        lab:'trees.html#guide-2',
        aim:'Grow the tree', task:'Move Maximum depth from 5 to 7. Compare training and test scores. Find a small region where extra questions change the prediction. Which score can improve by isolating individual training dots?',
        hints:['You found the mistakes below $95. Count high sellers in the other leaf too.','','This counts the high sellers before asking the question. The cheaper stores now predict Yes.'],
        quiz:['At $95 the cheaper group predicts Yes for 71 stores, 52 correctly. The other group predicts No and misses 112. How many mistakes remain?','19','131','164',1,'The first leaf misses 71 − 52 = 19. Add 112 from the second leaf to get 131.'],
        interview:['Can the first split have zero gain even if a tree can classify perfectly?','Yes. Imagine two binary inputs with all four combinations equally common. Mark a row positive exactly when the inputs differ. Splitting on either input alone leaves both groups half positive. A second question on the other input separates them perfectly. A greedy rule requiring positive gain at every split misses this interaction.'],
        code:`def gini(yes,n):
    p = yes/n
    return 2*p*(1-p)

for price,n,yes in [(95,71,52),(130,289,139)]:
    after = (n*gini(yes,n)+(400-n)*gini(164-yes,400-n))/400
    print(price,round(gini(164,400)-after,4))`
      },
      {
        id:'random-forests',title:'Bagging and random forests',
        intro:'Grow a forest from 24 players. Which ones can fairly grade a prediction for player 1?',
        story:'In the Hitters data, we want to predict a baseball player’s salary from years of experience and hits. Give each tree 24 draws from 24 players. Put each name back after drawing it. Player 1 appears three times in the first tree and never in the next two.',
        companion:['isl-random-forests-and-out-of-bag-error.html','Grow up to 100 trees in ISL Chapter 8'],
        steps:[
          'Set Trees to 3. Each circle counts copies of player 1. A zero means the tree trained without this player. Average just those two predictions for an out-of-bag grade.',
          'Move to 10. Now all 24 players have at least one eligible tree. Measure each player’s error with their own eligible trees. Compare with the score that lets trees grade players they already saw.',
          'Choose Both to try both inputs at each split. That is bagging. One random offers just one input per split, the random forest variant here. The player draws stay the same.'
        ],
        math:'A tree skips player 1 on one draw with probability 23 / 24. On 24 draws the chance is (23 / 24)²⁴ ≈ 36%. These trees predict the natural logarithm of salary in thousands of dollars. With One random and 3 trees, the two eligible predictions average (5.058 + 5.106) / 2 = 5.082. Compare with log(75) ≈ 4.317, then square the gap. Average these squared gaps across players with an eligible tree.',
        watch:'The players with a grade change at small tree counts. Compare settings on the same rows. If several records belong to one person, a tree that skipped one row may still know that person. Set aside whole people when testing on new people.',
        lab:'trees.html#guide-4',
        aim:'Add more trees', task:'Here the trees predict classes. Tap near a boundary and increase Trees from 1 to 31. Compare the average B score at your spot with accuracy over all test points. Do they always move together?',
        hints:['','A player can appear multiple times because each draw starts with all 24 names.','This counts the chance of missing one draw. The player must miss all 24 draws.'],
        quiz:['Player 1 appears exactly once in a tree’s training sample. May that tree grade this player out of bag?','No, even one copy counts','Yes, it needs two copies to learn','Yes, because most draws missed this player',0,'Out of bag means absent from the complete sample for this tree.'],
        interview:['Why might a random forest lose to bagging?','Random inputs can make errors less correlated, which helps averaging. But if one input is much stronger than the others, hiding it can weaken individual trees. On 24 Hitters players, compare two forests of 10 trees. One offers a random input per split and the other offers both. Using only trees that skipped each player, the mean squared error on log salary is about 0.478 with one input versus 0.358 with both. I would repeat the comparison across seeds and validation splits.'],
        code:`from math import log
copies = [3,0,0]
pred = [4.31749,5.05829,5.10595]
eligible = [v for v,n in zip(pred,copies) if n == 0]
if eligible:
    avg = sum(eligible)/len(eligible)
    print(round(avg,3), round((avg-log(75))**2,3))
print(round((23/24)**24,3))`
      },
      {
        id:'gradient-boosting',title:'Gradient boosting',
        intro:'The first guess pays player 1 too much. What should the next tree learn?',
        story:'Start the same 24 players at one prediction, the average log salary. A player earning $75,000 has log pay 4.317 and we guessed 5.860. The correction we want is negative. Can a small tree learn which players need a downward adjustment?',
        companion:['isl-boosting.html','Inspect the residuals and split in ISL Chapter 8'],
        steps:[
          'Choose rate 0.5 and round 1. The first tree asks whether experience is below 5.5 years. Player 1 has two years. That group needs an average correction of −0.825.',
          'Take half the correction. The prediction moves to about 5.448. Subtract the updated prediction from the real answer to get a fresh error for each player.',
          'Advance from round 3 to 4. Training error falls while error on eight separate players rises. Compare rates and watch where the validation curve reaches its lowest point.'
        ],
        math:'The residual is actual minus predicted. For half squared loss, L = (y − f)² / 2, the slope with respect to the prediction f is f − y. Following the negative slope gives y − f, exactly the residual. Fit a one-question tree h to these residuals and update f to f + ηh. The learning rate η controls how much of the suggested change we accept.',
        watch:'An individual player can get a worse prediction even while average error falls. The leaf fits the group. Use a validation set to choose rounds and learning rate, then estimate final performance on fresh data. Eight validation players make this curve noisy.',
        lab:'trees.html#try-boosting',
        aim:'Try 1 vs 16 trees', task:'In this classification lab choose Moons and set Data noise to 30. Use Max depth 2 and Learning rate 0.35. Compare 1 and 16 trees. Does better training accuracy guarantee better test accuracy?',
        hints:['That takes the entire correction. First multiply it by 0.5.','That adds the magnitude. A negative correction should lower the current prediction.',''],
        quiz:['A tree suggests −0.8 at a prediction of 5.0. At rate 0.5, what is the next prediction?','4.2','5.4','4.6',2,'The update is 5.0 + 0.5 × (−0.8) = 4.6.'],
        interview:['Can every boosting tree train in parallel like a forest?','Each new target depends on earlier predictions. Ordinary boosting builds trees in sequence, although one tree can search many split candidates in parallel. For binary log loss the negative gradient with respect to the raw log odds is y − p. Fit corrections on that scale and convert the final score to a probability.'],
        code:`from math import log
guess = 5.860388
for correction in [-0.825438,-0.412719]:
    print("residual",round(log(75)-guess,3))
    guess += 0.5*correction
    print("prediction",round(guess,3))`
      },
      {
        id:'model-interpretation',title:'Explain a prediction',
        intro:'Which does our model lean on more, years of experience or hits? Mix up one column to find out.',
        story:'Freeze the five trees from the previous exercise at learning rate 0.5. Keep the eight validation players and their real salaries in order. Pass only their years of experience from one player to another. The model has lost a clue. How much worse does it predict?',
        companion:['isl-boosting.html','Rebuild the five-tree fit in ISL Chapter 8'],
        steps:[
          'Set the shift to zero. Everyone keeps their own values. The average squared log error is 0.157. The first validation player has three years and 130 hits.',
          'Shift Years by 3 places. The fourth player lends 12 years to the first. Follow the blue line. For the first player the log prediction moves from 5.473 to 6.616. The true log pay stays 6.174. This prediction gets closer even though average error rises.',
          'Switch to Hits. The model now gets the real years back while the hits move. Compare average increases in error across all eight shifts. A larger increase means stronger reliance on that column for these players.'
        ],
        math:'Permutation importance for a loss equals the average error after shuffling minus the original error. Moving years three places gives 0.961 − 0.157 = 0.804 for this one arrangement. Averaging over all shifts gives an increase of 0.606 for years and 0.077 for hits. We use squared error on log salaries throughout.',
        watch:'Mixing a column can create unlikely players. Two related columns can also substitute for each other. Try moving them together, or compare retrained models that omit a feature. The average effect across players can hide large individual changes.',
        lab:'trees.html#try-forest',
        aim:'Trace one vote', task:'Select a point near a boundary. Compare the first tree’s leaf share with Final class B score. Repeat at another point. What does the first tree tell you about one prediction? What would you need to measure importance across the test set?',
        hints:['The experiment only changes inputs to the frozen model. Actual pay never changes.','','A larger average increase does not imply a larger change for each individual player.'],
        quiz:['Shuffling years raises error more than shuffling hits. What follows?','Extra years cause higher pay','This fitted model relies more on years on average here','Years matter more for every player',1,'The estimate concerns the fitted model, the validation rows and the loss used. It cannot establish a causal effect.'],
        interview:['Can you drop an input with low permutation importance?','Check whether another feature duplicates it and whether the effect differs across subgroups. Then retrain without it and compare held-out performance, uncertainty and cost. Shuffling asks how the existing predictor behaves with disrupted information. Retraining lets it adapt.'],
        code:`from math import log
# Five fitted splits. Each stores column, cut, left and right correction.
trees = [(0,5.5,-.825438,.698448),(0,5.5,-.412719,.349224),
         (1,105,-.254885,.301228),(1,66.5,-.406565,.081313),
         (0,2.5,-.408548,.081710)]
for row in [(3,130),(12,130)]:
    pred = 5.860388 + .5*sum(a if row[j]<cut else b for j,cut,a,b in trees)
    print(round(pred,3),round((pred-log(480))**2,3))`
      }
    ]
  }
]
