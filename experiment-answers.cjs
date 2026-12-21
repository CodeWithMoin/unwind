// Worked comparisons for fresh lab presets. The reader may have since edited the data.
module.exports={
 'frame-the-problem':[
  'Two clouds were sharing one center.',
  'With two centers, the lower left and lower right clouds belong to one group. At three, each gets its own center. The sum of squared distances falls from 31.74 to 5.21. No one supplied the “right” groups, so this measures compactness. It cannot tell us how many types exist in the world.'
 ],
 'center-and-spread':[
  'Far from the middle, one car can turn the line.',
  'At 173 hp the old prediction is 9.88 mpg. A new car at 10 mpg barely moves it. At 35 mpg it pulls the prediction to 16.29 mpg. Compare 114 hp, near the middle. A faraway input gives the car leverage. To move the fit much, its mileage must also surprise the model.'
 ],
 'conditional-probability':[
  'The eight hits stay put. The group you start with changes.',
  'Start with the 10 actual cracks. The rule catches 8 and misses 2, so recall is 8/10 = 80%. Start with the 16 alarms. Only 8 are real cracks, so precision is 8/16 = 50%. Simply passing everything also gets 95% right, but it misses every crack.'
 ],
 'sampling-and-selection':[
  'A balanced split can still leave a whole group invisible.',
  'Fold 1 holds out 15 A and 14 B. Fold 5 holds out 14 of each. We can keep these label shares close even if, for example, every survey response came from one region. Splitting those responses five ways gives no evidence about people elsewhere. Compare who entered the sample with the population you want to serve.'
 ],
 'prepare-features':[
  'A different ruler changes which neighbors look close.',
  'In raw units, accuracy rises from 56% at 1,000 to 94% at 1. In standard units it stays at 93.5%. Multiplying cloudiness by 1,000 also multiplies its training standard deviation by 1,000. The factors cancel. Scaling protects against a change of units, without guaranteeing the highest score.'
 ],
 'split-without-leakage':[
  'Removing the report exposes 34 mistakes.',
  'With seven neighbors, 100% becomes 83% on the same 200 validation gems. The inspection report arrived after the decision. Drop it, choose the rule using validation data, then score once on the untouched test batch. Repeatedly changing the rule after seeing that batch would turn it into another validation set.'
 ],
 'cross-validation-and-tuning':[
  'Fourth fold, different winner.',
  'The tree and boosting both display a five-fold mean of 87.5%. On fold 4 the tree gets 72.4% and boosting gets 96.6%. On fold 1 the tree wins, 96.6% to 86.2%. Compare methods on matching splits. A rounded mean can hide large differences from split to split.'
 ],
 'bias-variance-and-learning-curves':[
  'The deepest tree wins on training data alone.',
  'At depths 1, 5 and 7, test accuracy goes from 75% to 88.5% to 86.5%. Training accuracy reaches 100% at 7. To study sample size instead, hold depth and validation cases fixed. Refit on increasingly large training subsets and repeat the sampling to see variation.'
 ],
 'regression-metrics':[
  'The line wins overall. The curve wins on the 90 hp car.',
  'Across ten test cars the line has lower RMSE, 4.96 versus 6.95 mpg. On the car with 90 hp and 18 mpg, the line misses by 6.56 mpg and the curve by 3.35. An average over many cars can hide a reversal for one car.'
 ],
 'thresholds-roc-and-precision-recall':[
  'Seven votes fit the review limit.',
  'At seven votes there are 8 hits and 8 false alarms, exactly 16 reviews. Four votes catch all 10 cracks but raise 11 false alarms, so 21 gems need review. A team with 16 slots would need more capacity or a second way to prioritize those alerts.'
 ],
 'probability-calibration':[
  'One close call cannot establish calibration.',
  'Set aside new cases with scores near 0.50, including those assigned to A. Collect their true labels. Compare the share that turn out to be B with their average score. You need enough cases to distinguish random variation from a systematic gap. Changing the cutoff alone leaves these scores unchanged.'
 ],
 'randomized-experiments':[
  'Dropping every miss gives a meaningless 100%.',
  'One neighbor gets 73 of 96 right (76.0%). Reporting only those 73 gives 73/73. Seven neighbors get 82 of the original 96 right (85.4%). Use the same eligibility rule for both methods and count missing outcomes separately.'
 ],
 vectors:[
  'The distinction is what stays fixed.',
  'Changing the imaginary mileage changes a training answer. The least-squares fit updates both slope and intercept. In the budget calculation you change a feature for one prediction while keeping the fitted weights fixed. Ask whether the model learned again.'
 ],
 distributions:[
  'The chance of B depends on where the dot sits.',
  'Two independent cases can have different chances of B. For instance, with probabilities 0.1 and 0.9, both are B with probability 0.09. Replacing the two chances by their average gives 0.5 × 0.5 = 0.25. The expected count stays at one while the distribution changes.'
 ],
 likelihood:[
  'In the classifier you know the measurements. For Smarket you know the last three directions.',
  'The fitted classifier uses the measurements to compare possible labels. For Smarket, hold Down, Down, Down fixed and compare candidate chances of a Down day. Likelihood asks which parameter makes the observed sequence more plausible. To assign probabilities to the parameter itself you need a prior as well.'
 ],
 gradients:[
  'An error can change sign and still get smaller.',
  'Above the target and below it tell you direction. Squaring removes that sign. A jump from +0.6 to −0.4 cuts the squared error from 0.36 to 0.16. For the fitted line, loss averages the squared misses over all dots, so also track the slope.'
 ],
 uncertainty:[
  'Regenerating the dots changes what the model learns.',
  'Every new sample creates a different training set and a different test set. This mixes variation in the fitted tree with variation in the evaluation cases. Resampling test rows while keeping predictions paired with their outcomes estimates only the second source for that fixed model.'
 ],
 'linear-regression':[
  'Below the line gives a negative residual.',
  'At 98 hp the car actually gets 18.5 mpg. The fitted line says 23.15. Actual minus predicted is about −4.65 mpg. The model overestimates mileage. A car above the line has a positive residual because the model guesses too low.'
 ],
 'gradient-descent':[
  'A rate of 0.50 comes closest in 12 steps.',
  'Compare losses of 0.5355, 0.0067 and 0.0464 with the best line’s 0.0066. At 0.95 the height jumps past its target but still gets closer. A crossing alone does not mean divergence. Look for errors that grow over repeated steps.'
 ],
 'polynomial-regression':[
  'A better training score can hide a bad extrapolation.',
  'The curve cuts training RMSE from 3.49 to 1.74 mpg but raises test RMSE from 4.96 to 6.95. No training car had less than 65 hp. At 49 hp the curve misses by 12.37 mpg, versus 2.81 for the line. Look at errors near and beyond the limits of the training data.'
 ],
 'ridge-and-lasso':[
  'Too much shrinkage can erase the pattern.',
  'On the initial curve with degree 5, move the L1 penalty from 0.01 to 0.10. Test RMSE rises from 0.111 to 0.330. The stronger penalty makes it expensive to keep large weights. Pick a penalty with validation data and check generalization on separate data.'
 ],
 'logistic-regression':[
  'With a costly miss, even a 30% chance can justify choosing B.',
  'If the B probability is 0.30, predicting A costs 4 × 0.30 = 1.20 on average. Predicting B costs 1 × 0.70 = 0.70. The break-even probability solves 4p = 1 − p, giving 0.20. This assumes calibrated probabilities, fixed costs and no cost for a correct call.'
 ],
 'nearest-neighbors':[
  'One vote memorizes the training set.',
  'Each training point is its own nearest neighbor here. With one vote, training accuracy is 100% and test accuracy is 76.0%. With seven votes these become 87.5% and 85.4%. The selected test case is A. A lone neighbor predicts B, but the larger neighborhood votes A.'
 ],
 'gaussian-naive-bayes':[
  'A very narrow bell can give one measurement too much say.',
  'Raising the variance floor from 0 to 0.08 increases test accuracy from 82.3% to 84.4% in this example. A small departure from the class average now counts less strongly against that class. Only variances below the floor change. Overdoing it can hide a genuinely precise measurement.'
 ],
 'kernel-svm':[
  'Change one setting at a time to explain the difference.',
  'The preset goes from 84.4% to 88.5% test accuracy, but changes both gamma and C. At fixed C, raising gamma narrows the influence of each training dot. The boundary can form small islands. Compare with the broad boundary at gamma 5 before attributing the gain to either setting.'
 ],
 'decision-trees':[
  'Extra questions can isolate an exception.',
  'At depth 5 the tree gets 98.6% of training dots and 88.5% of test dots right. At 7 those scores become 100% and 86.5%. The selected leaf can now contain just one training dot. An extra split can fit a local accident that will not repeat.'
 ],
 'random-forests':[
  'A score at one spot and accuracy over 96 spots answer different questions.',
  'At the starting point the mean B score goes from 0 to about 0.49 as you grow from 1 to 31 trees. The prediction stays A at a cutoff of 0.5. Test accuracy rises from 85.4% to 92.7% because guesses elsewhere change. Look separately at local uncertainty and overall errors.'
 ],
 'gradient-boosting':[
  'More training hits, same number of test hits.',
  'On Moons with noise 30, depth 2 and learning rate 0.35, the training score rises from 88.9% to 99.3%. Both ensembles score 83.3% on test data. A new tree can change probabilities without moving a point across the classification cutoff. Check validation loss too.'
 ],
 'model-interpretation':[
  'One path explains a single tree’s vote.',
  'The leaf share counts B among the training examples that reached that leaf. The forest averages shares across trees. To measure a feature’s overall influence, keep the fitted forest fixed, shuffle that feature across held-out rows and measure the score drop. Repeat and check correlated features that could substitute for each other.'
 ],
 'k-means':[
  'The centers can stop in the wrong places for your purpose.',
  'Total movement falls from 0.665 to zero at the displayed precision. Each center now sits at its group average. The straight dividing line still cuts through crescents. If you want groups that follow a connected bend, compare the density rule in the next step.'
 ],
 'hierarchical-clustering':[
  'Follow the dots that stay together, even if the colors change.',
  'At each join, average linkage merges the pair with the smallest mean distance across their members. Going from four groups to three joins two groups intact. At two, no earlier group has been split. K-means refits around centers for each K and has no such constraint.'
 ],
 dbscan:[
  'A radius can build a bridge or break a group apart.',
  'At 0.30 the curves connect into one group. At 0.15 you get two groups and no noise. At 0.06 you get 16 groups and 14 noise dots. With fewer neighbors in reach, fewer dots can extend a chain. Check the distance scale before choosing a radius.'
 ],
 'gaussian-mixtures':[
  'A hard label can jump even when the evidence barely changes.',
  'K-means picks one closest center. A fitted two-component Gaussian mixture gives each component a share based on its density and weight. Those shares change smoothly, for example from 51/49 to 49/51. Unequal spreads or weights can move the halfway point away from the K-means boundary.'
 ],
 'pca-svd':[
  'One direction works well for the states and poorly for the ring.',
  'Along the best axis, 90.1% of the two standardized state variables’ variance remains. Turning across it keeps 9.9%. The ring spreads almost equally in all directions, so a line keeps roughly half. A low-dimensional shape can still be hard to describe with one straight axis.'
 ],
 'anomaly-detection':[
  'The stricter rule saves reviews and misses six cracks.',
  'At four votes there are 10 hits and 11 false alarms, or 21 reviews. At ten votes there are 4 hits and 7 false alarms, or 11 reviews. Ask how costly the six extra misses would be before accepting that saving. These votes illustrate an alert rule on labeled data.'
 ],
 forecasting:[
  'The prediction date decides which inputs are legal.',
  'Removing the inspection report cuts accuracy from 100% to 83%. That lower score is more realistic for a decision made before inspection. In a forecast, use the weather prediction that existed at order time. Scoring with the weather that actually arrived would give the model advance information.'
 ],
 'ranking-recommendations':[
  'Two of three becomes three of five.',
  'Badminton and golf qualify, while tournament is a general event word. Volleyball adds a third sport and Wimbledon names an event. Precision falls from 2/3 (about 67%) to 3/5 (60%) even though the longer list contains more useful results. The definition of useful matters.'
 ],
 'causal-experiments':[
  'You can replay two rules on one gem. You cannot observe both possible responses from one reader.',
  'In raw units the accuracy changes from 56% to 94%. In standard units it stays at 93.5%. The gem’s crack status is fixed before either rule runs. A reader’s behavior could itself change after a reminder. Random assignment lets us compare average responses across similar groups.'
 ],
 'deployment-drift':[
  'A worse score on one batch is a signal to investigate.',
  'At four votes the first batch has 0 misses and 11 false alarms. The fresh batch has 0 misses and 19 false alarms. The simulation used the same process. Before blaming drift, check more batches, sample sizes, the share of cracks and whether outcomes have had time to arrive.'
 ],
 'testing-a-claim':[
  'Choosing a method after seeing the results changes the question.',
  'The straight cut gets 47 of 96 correct. Seven neighbors get 82 of 96. If these scores chose the winner, they also reflect that search. Confirm the chosen method on fresh paired cases, or include selection itself in the evaluation procedure.'
 ],
 'power-and-sample-size':[
  'Each car provides a pair of errors.',
  'For each test car, subtract the curve’s absolute miss from the line’s absolute miss. At 49 hp that is 2.81 − 12.37 = −9.56 mpg. Estimate the spread of these within-car differences to plan a comparison of mean absolute errors. Treating the two columns as independent loses the pairing.'
 ],
 'multiple-tests-and-stopping':[
  'A perfect fold is possible without a perfect model.',
  'Logistic regression gets every prediction right on fold 2 but averages 98.6% over the five folds. If you look at many methods and splits, reporting just the best cell selects for good luck. Show all splits and confirm any selected method with an independent evaluation.'
 ],
 'confounding-and-standardization':[
  'The tree changes its guess when you cross the line.',
  'Below the split, 70 of 96 training examples are B. Above it, 46 of 48 are A. The tree learned a difference between groups. To claim that moving a real person across the split would change their outcome, you would need evidence about the effect of that intervention.'
 ],
 'paired-and-clustered-data':[
  'Eight mistakes disappear and eight new ones appear.',
  'At seven votes the new rule catches 8 cracks that the old one missed. It also flags 8 good gems that the old rule passed. Both rules get 190 of 200 right. Pairing by gem reveals the trade that a comparison of totals misses.'
 ],
 'censoring-and-survival':[
  'A pending outcome is still unknown.',
  'Use the roughness and cloudiness measured today. Record today’s guess and compare it with the report when it arrives. Treating pending gems as good would make early scores misleading. If reporting delay depends on damage, even the subset with completed reports may misrepresent the full batch.'
 ],
 'off-policy-evaluation':[
  'Cello would have no exposure.',
  'For piano, violin comes first and cello second. A rule that always shows just violin gives cello probability zero. Even a high similarity score supplies no observed clicks for that unseen choice. You need data where it can actually be shown, or explicit assumptions about how readers would respond.'
 ],
 'treatment-uplift':[
  'Count misses relative to the number of frauds in each group.',
  'At cutoff 55, new customers have 3 misses out of 16 frauds and returning customers have 1 out of 32. At 70 those counts become 6 and 12, both 37.5%. To estimate the benefit of review in practice, compare outcomes with and without review among comparable cases. This simulation assumes a review catches every fraud.'
 ]
}
