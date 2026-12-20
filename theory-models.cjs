module.exports = {
  'nearest-neighbors': [
    'When do three votes beat one?',
    'Fix a red query. Imagine drawing independent neighbors in a region where each has probability p = 0.8 of being red. One vote gets the query right 80% of the time. How often does a majority of three get it right?',
    'All three vote red with probability p³. Exactly two vote red with probability 3p²(1 − p), since any one of the three can dissent. Add these to get 0.512 + 0.384 = 0.896. Subtract the single-vote success rate p and factor the gain as p(1 − p)(2p − 1).',
    'The gain turns negative below p = 0.5. Near a boundary, a wider neighborhood may draw mostly of the other color. Independence also matters. Three copies of the same record give precisely one vote’s worth of information.'
  ],
  'model-interpretation': [
    'Could the model do without an important feature?',
    'Imagine 100 parcels, half late. Two scanners record the same departure warning, which happens to predict every outcome correctly. A fitted tree uses only the first scanner. How much accuracy would it lose if we shuffled that column?',
    'Let p be the late fraction. After a uniform shuffle, a late parcel has probability p of receiving a warning. An on-time parcel has probability 1 − p of receiving no warning. Expected accuracy is p² + (1 − p)². At p = 0.5 that is 50%, a drop of 50 percentage points. Shuffling the unused copy costs zero.',
    'A fresh tree trained without the first scanner could still get every parcel right using the second. To decide whether to retire a scanner, retrain without it and compare on future parcels. The shuffle measured reliance by the current tree.'
  ],
  'cross-validation-and-tuning': [
    'How much can tuning win by luck?',
    'Suppose two settings both have true accuracy 90%. In a simple thought experiment each validation score independently lands at 88% or 92% with equal probability. You keep the higher score. Only one of the four equally likely pairs gives 88% twice, so your reported average is (88 + 3 × 92) / 4 = 91%.',
    'Write A and B for the two scores. The larger equals their midpoint plus half the gap, max(A,B) = (A + B + |A − B|) / 2. If both scores have the same expected value μ, the expected winner scores μ + E[|A − B|] / 2. Here E means an average over repeated samples. This identity holds even for correlated scores.',
    'If the two scores always move together with zero gap, this bonus vanishes. Using the same folds can reduce the gap, but selection can still reward luck. Evaluate the entire selection process on outer folds or reserve a final untouched test set.'
  ],
  'regression-metrics': [
    'Which single forecast minimizes the error?',
    'Suppose the shop sells 2, 4 and 12 boxes and you must fit one constant forecast c. The mean is 6 and the median is 4. Moving from 4 to 6 raises total absolute error from 10 to 12 but lowers total squared error from 68 to 56.',
    'Let ȳ be the mean of n sales counts yᵢ. Write yᵢ − c as (yᵢ − ȳ) + (ȳ − c). Squaring and summing gives Σ(yᵢ − c)² = Σ(yᵢ − ȳ)² + n(ȳ − c)² because the deviations from the mean sum to zero. Only the last term varies, so ȳ minimizes squared error and RMSE.',
    'For absolute error, moving c one unit right between observations adds one per count below c and saves one per count above. The minimum occurs where at least half the counts lie on each side, including ties. For just 2 and 12, every forecast from 2 to 12 minimizes absolute error.'
  ],
  'probability-calibration': [
    'Why report the true probability?',
    'Imagine a delivery route where the long-run probability of lateness really is 0.6. You could report 0.6 or round up to a more confident 0.8. Across many deliveries the extra confidence costs 0.04 in average Brier score.',
    'Call the true probability p and the reported probability q. Late orders incur (1 − q)² and on-time orders incur q². Weighting by their chances gives p(1 − q)² + (1 − p)q² = p(1 − p) + (q − p)². The first term is fixed for this information. The second is smallest at q = p. Here the terms are 0.24 and (0.8 − 0.6)² = 0.04.',
    'Six late orders out of ten do not establish that p is 0.6. Choosing q on those same ten orders rewards fitting chance fluctuations. Estimate the adjustment on one sample and measure its effect on later orders.'
  ],
  'randomized-experiments': [
    'What uncertainty remains after repairing the logs?',
    'Suppose the missing records reveal nine more clicks. The new page now has 99 clicks in 1,100 visitors and the old page has 88 in 1,100. The measured gain is one percentage point. How precise is it?',
    'A click indicator equals its square, so at click probability p its variance is p − p². Averaging n independent visitors divides that variance by n. For two independent groups, the variances add when we subtract the rates. Substituting the observed rates gives a standard error of √[(0.09 × 0.91 + 0.08 × 0.92) / 1,100] ≈ 0.0119. A normal approximation gives a 95% interval of 1 ± 1.96 × 1.19 percentage points, roughly −1.33 to +3.33.',
    'The interval includes a small loss. If randomization was by household and members behave alike, treating visitors as independent can make the interval too narrow. Account for household clustering in the uncertainty estimate.'
  ],
  'hierarchical-clustering': [
    'Why weight a merge by group size?',
    'On the full data the average distance from samples 1 and 2 to sample 4 is (103.18 + 106.64)/2 ≈ 104.91. The distance from 3 to 4 is 95.80. Once 3 joins the pair, each of the three cross-group distances should count equally.',
    'For groups A and B of sizes a and b, the numbers of pairs they form with C are a times the size of C and b times the size of C. Their average distances therefore get weights a/(a + b) and b/(a + b).',
    'Here the average is (2 × 104.91 + 95.80)/3 ≈ 101.87 with rounded inputs, 101.88 using full precision. Giving each branch half would give about 100.36, which gives the single sample 3 as much say as the other two together.'
  ],
  'dbscan': [
    'Why can a border point join but never extend a group?',
    'At radius 18 the neighbors of 4 are 4, 5 and 7. Those of 5 are 4 and 5. With a minimum of three, 4 is core and 5 is a border. Increasing the minimum to four changes only the test for becoming core.',
    'Sample 7 still has seven neighbors including itself. The link from 7 reaches 4. But the three neighbors of 4 no longer suffice to make it core. The path 7 → 4 → 5 cannot expand through 4, leaving 5 as noise.',
    'A border beside two otherwise separate core groups can be assigned to either group depending on traversal order. The border cannot connect those two core components. This example visits samples in increasing ID order.'
  ],
  'anomaly-detection': [
    'Estimate misses with a smaller audit',
    'Suppose the inspectors found eight mistakes in their top 20 boxes but can only audit 98 of the other 980. They sample uniformly without replacement and find one more mistake. Counting that as the only miss would give the detector too much credit.',
    'Each missed mistake has probability 98 / 980 = 0.1 of entering the audit. If M mistakes were missed, the expected audit count is 0.1M by adding those inclusion probabilities. Divide the observed count by 0.1 to estimate 10 misses. Estimated recall is 8 / (8 + 10) ≈ 44%. The count estimate is unbiased under this sampling plan. The ratio need not be.',
    'Even with two real misses, the chance both escape the audit is (882 / 980) × (881 / 979) ≈ 81%. An audit with zero hits is weak evidence for perfect recall. Increase coverage or report the uncertainty before changing the inspection budget.'
  ],
  'forecasting': [
    'Why can a four-week forecast be twice as uncertain?',
    'Start at 37 rolls last Monday. Suppose each Monday’s demand equals the previous Monday’s demand plus an independent change with mean zero and standard deviation four rolls. The best squared-error forecast stays at 37 for every horizon. Its uncertainty grows.',
    'Let h count weeks ahead and εᵢ be the change in week i. Actual demand minus the forecast is ε₁ + ⋯ + εₕ. Each change has variance 4² = 16. Independence makes the cross terms average to zero, so the expected squared error is 16h. Taking the square root gives 4√h rolls, or four rolls at one week and eight at four weeks.',
    'Now suppose each Monday fluctuates independently around a known constant mean with standard deviation four. Forecasting that mean yields an RMSE of four at every horizon. The earlier rule relied on changes accumulating. Check errors separately at each lead time on historical forecasts.'
  ]
}
