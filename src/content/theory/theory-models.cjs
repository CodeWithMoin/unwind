module.exports = {
  'nearest-neighbors': [
    'When do three votes beat one?',
    'Fix a red query. Imagine drawing independent neighbors in a region where each has probability p = 0.8 of being red. One vote gets the query right 80% of the time. How often does a majority of three get it right?',
    'All three vote red with probability p³. Exactly two vote red with probability 3p²(1 − p), since any one of the three can dissent. Add these to get 0.512 + 0.384 = 0.896. Subtract the single-vote success rate p and factor the gain as p(1 − p)(2p − 1).',
    'The gain turns negative below p = 0.5. Near a boundary, a wider neighborhood may draw mostly of the other color. Independence also matters. Three copies of the same record give precisely one vote’s worth of information. If a fraction c of trials use copies, the majority is correct with probability (1 − c)(3p² − 2p³) + cp. At p = 0.8 the gain over one vote is 0.096(1 − c). A real collection of neighbors can have more complex dependencies.'
  ],
  'model-interpretation': [
    'Why can just eight shifts recover the average over 40,320 shuffles?',
    'Focus on the first validation player. In a uniform random permutation each of the eight possible donors is equally likely, including the player themself. Running shifts 0 through 7 puts each donor in that first position exactly once.',
    'The same argument works for every player. For each one, the average squared error over the eight shifts equals the expected squared error over all 8! permutations. Add those averages and divide by eight. Linearity of expectation works even though players receive their values without replacement.',
    'This shortcut works for a fixed model and a mean of row losses. It does not give the distribution of errors across shuffles. Metrics that compare rows, such as AUC, need a different calculation.'
  ],
  'cross-validation-and-tuning': [
    'How much can tuning win by luck?',
    'Suppose two settings both have true accuracy 90%. In a simple thought experiment each validation score independently lands at 88% or 92% with equal probability. You keep the higher score. Only one of the four equally likely pairs gives 88% twice, so your reported average is (88 + 3 × 92) / 4 = 91%.',
    'Write A and B for the two scores. The larger equals their midpoint plus half the gap, max(A,B) = (A + B + |A − B|) / 2. If both scores have the same expected value μ, the expected winner scores μ + E[|A − B|] / 2. Here E means an average over repeated samples. This identity holds even for correlated scores.',
    'If the two scores always move together with zero gap, this bonus vanishes. Using the same folds can reduce the gap, but selection can still reward luck. Evaluate the entire selection process on outer folds or reserve a final untouched test set.'
  ],
  'regression-metrics': [
    'Which single forecast minimizes the error?',
    'The three mileages are 18, 19 and 22. The mean is 59 / 3 while the median is 19. Why can two perfectly reasonable rules disagree about where to put the guess?',
    'Let ȳ be the mean of n readings yᵢ. Write yᵢ − c as (yᵢ − ȳ) + (ȳ − c). Square and sum. The cross terms vanish because deviations from the mean add to zero. So Σ(yᵢ − c)² = Σ(yᵢ − ȳ)² + n(ȳ − c)². Only the last term varies, and setting c to ȳ makes it zero. Taking a square root preserves the ranking.',
    'For absolute error, move c a little to the right. Each reading below it adds that distance to the total and each reading above saves the same distance. Move from 18 toward 19 and two gaps shrink while only one grows. Past 19, two grow while just one shrinks. This puts the minimum at the median.'
  ],
  'probability-calibration': [
    'Why report the true probability?',
    'Suppose a group of cards has a true long-run default probability of 0.6. You could report 0.6 or round up to a more confident 0.8. Across many such cards the extra confidence costs 0.04 in average Brier score.',
    'Call the true probability p and the reported probability q. A default incurs (1 − q)² and a non-default incurs q². Weighting by their chances gives p(1 − q)² + (1 − p)q² = p(1 − p) + (q − p)². The first term is fixed for this information. The second is smallest at q = p. Here the terms are 0.24 and (0.8 − 0.6)² = 0.04.',
    'Six defaults out of ten cards do not establish that p is 0.6. Choosing q on those same ten cards rewards fitting chance fluctuations. Estimate the adjustment on one sample and measure its effect on later cards.'
  ],
  'randomized-experiments': [
    'What uncertainty remains after repairing the logs?',
    'Suppose the missing records reveal nine more clicks. The new page now has 99 clicks in 1,100 visitors and the old page has 88 in 1,100. The measured gain is one percentage point. How precise is it?',
    'A click indicator equals its square, so at click probability p its variance is p − p². Averaging n independent visitors divides that variance by n. For two independent groups, the variances add when we subtract the rates. Substituting the observed rates gives a standard error of √[(0.09 × 0.91 + 0.08 × 0.92) / 1,100] ≈ 0.0119. A normal approximation gives a 95% interval of 1 ± 1.96 × 1.19 percentage points, roughly −1.33 to +3.33.',
    'The interval includes a small loss. If randomization was by household and members behave alike, treating visitors as independent can make the interval too narrow. For a five-person household, the click total has five variance terms and 5 × 4 ordered covariance terms. With common variance σ² and within-household correlation ρ this is 5σ²(1 + 4ρ). The standard error therefore grows by √(1 + 4ρ). For real tests, estimate uncertainty at the randomization unit and allow for unequal household sizes.'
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
    'Hide the answers outside the first 20 reviews. You know you found 12 defaults. How many did you miss? Sample 198 of the 1,980 remaining records uniformly without replacement. Suppose this audit turns up six more defaults.',
    'Each missed default has a 198 / 1,980 = 10% chance of being sampled. If M defaults were missed, the expected audit count is 0.1M. Divide six by 0.1 to estimate 60 misses and get an estimated recall of 12 / (12 + 60) ≈ 16.7%. The count estimate is unbiased under this plan. The ratio need not be. For a 95% interval, try each possible total M. Under random sampling without replacement, the audit count follows a hypergeometric distribution. Keep M if the probabilities of getting at most your count and at least your count are both at least 2.5%. This covers the true total in at least 95% of repeated audits.',
    'In the exercise we can uncover all the labels. There are actually 67 misses, so true recall is 15.2%. A different random audit could find more or fewer. Recall as a function of the estimated misses m, 12/(12 + m), bends upward. By Jensen’s inequality, averaging that ratio gives at least the ratio at the mean count. Check that every unreviewed record has a known positive chance of selection.'
  ],
  'forecasting': [
    'Why can a four-week forecast be twice as uncertain?',
    'Start at 37 rolls last Monday. Suppose each Monday’s demand equals the previous Monday’s demand plus an independent change with mean zero and standard deviation four rolls. The best squared-error forecast stays at 37 for every horizon. Its uncertainty grows.',
    'Let h count weeks ahead and εᵢ be the change in week i. Actual demand minus the forecast is ε₁ + ⋯ + εₕ. Each change has variance 4² = 16. Independence makes the cross terms average to zero, so the expected squared error is 16h. Taking the square root gives 4√h rolls, or four rolls at one week and eight at four weeks.',
    'Now suppose each Monday fluctuates independently around a known constant mean with standard deviation four. Forecasting that mean yields an RMSE of four at every horizon. The earlier rule relied on changes accumulating. Check errors separately at each lead time on historical forecasts. For the Up count across h independent fair trading days, the mean is h/2 and variance is h/4. The theoretical RMSE of predicting that mean is √h/2. Use the same 243 start dates for all ten horizons so even the longest window fits within 252 days. The plotted empirical RMSE takes the square root after averaging the 243 squared count errors.'
  ]
}
