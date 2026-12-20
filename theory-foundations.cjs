module.exports = {
  'frame-the-problem': [
    'Can a majority earn less than average?',
    'Suppose we predict the same wage for all three workers. Their average is about $123k. Compare that with $100k and you might guess that most of them earn more than $100k.',
    'Now compare each wage with $100k before averaging. Two workers earn less and one earns more. The share above the cutoff is 1/3. One large wage pulled the mean past the cutoff, but it still casts just one vote.',
    'Choose the target first. If a missed yes costs three times as much as a false alarm, always answering no costs 3 here, while answering yes costs 2. The preferred action can change even when the share stays fixed.'
  ],
  'center-and-spread': [
    'Why the mean and median disagree',
    'Use wages in thousands. Guess 93 for every worker. Absolute errors add to 5 + 0 + 96 = 101. Guess the mean, 123⅓, and the total rises to 131⅓. Squared errors reverse the ranking, from 9,241 down to about 6,481.',
    'Move your guess up by one unit. Every wage below the guess adds one unit of absolute error. Every wage above removes one, as long as you do not cross a wage. The error stops falling at the median, where the balance changes.',
    'For squared errors, write each miss as (wage − mean) + (mean − guess). Square and add. The cross terms cancel because deviations from the mean sum to zero. The result is the error at the mean plus 3 × (mean − guess)². Only the mean makes the extra cost zero.'
  ],
  'sampling-and-selection': [
    'How much should each worker count?',
    'To represent 3,000 workers with 60% degree holders, we need 1,800 workers in this group and 1,200 in the other. The survey has 1,111 and 1,889. Give each degree holder weight 1,800/1,111 and each other worker 1,200/1,889.',
    'Multiplying a group’s survey share q by weight p/q gives its target share p. When we add the weighted wages and divide by 3,000, each group average gets precisely its target share. At 60% this gives 0.6 × 134.585 + 0.4 × 98.246 ≈ 120.05 in thousands.',
    'For independent observations with equal variance σ² and fixed weights, the variance of the weighted mean is σ² Σw² / (Σw)². Equate this to σ² / n to get the effective sample size. Real groups can have different spreads. For uncertainty, use a variance estimate appropriate for the survey design.'
  ],
  'prepare-features': [
    'Why a change of units can change a match',
    'The horsepower and weight gaps are (1, 335) for the Mustang and (53, 26) for the Mercedes. In pounds the raw squared distances are 112,226 and 3,485. In thousands of pounds they become about 1.112 and 2,809.001. The smaller distance switches cars.',
    'A change of units x′ = ax + b with a positive multiplier changes the training mean to aμ + b and the spread to aσ. The standardized value is (ax + b − aμ − b)/(aσ) = (x − μ)/σ. Apply the same transformation to stored points and queries.',
    'A constant feature has σ = 0, so this division fails. Drop it or explicitly handle zero spread. Standardization removes the effect of units, but whether a one-standard-deviation difference in horsepower should count as much as one in weight depends on the task. Test that choice on validation data.'
  ],
  'split-without-leakage': [
    'How late can a training label arrive?',
    'For Smarket, before day 5 opens we have the final return for day 4. Day 5’s answer arrives after the close. A feature must be available when we make the prediction. A training answer must be available when we fit the model.',
    'Generalize to an outcome that takes h trading days to settle after day t. At the start of day T the last complete day is T − 1. Include a row only when t + h ≤ T − 1. For a same-day label h = 0. With T = 5 we may use completed answers through day 4.',
    'For a 30-day outcome and training at the start of day 121, the last eligible day is 90. Marking all unfinished cases as negative understates events. Including early positive cases while discarding unfinished ones can bias the sample the other way. Wait for the same observation period for every row.'
  ],
  vectors: [
    'Which changes leave a prediction alone?',
    'The courier’s estimate for 5 km and 2 stops is 4 + 3 × 5 + 2 × 2 = 23 minutes. A route of 3 km with 5 stops also takes 23 predicted minutes. The shorter distance saves six minutes and the extra stops add six.',
    'Let x be the vector of measurements, w the matching weights and b the fixed preparation time. When the route changes by a vector h, the predicted change is [b + wᵀ(x + h)] − [b + wᵀx] = wᵀh. Here wᵀh means multiply matching entries and add. With w = (3, 2) and h = (−2, 3), the result is zero. Every change perpendicular to w leaves this prediction fixed.',
    'Suppose all training routes had exactly one stop per kilometer. Weights (3, 2) and (2, 3) would fit those routes equally well. For 5 km and 2 stops they predict 23 and 20 minutes. To learn the two effects separately, compare trips of equal length with different stop counts and trips with equal stop counts but different lengths.'
  ],
  distributions: [
    'Count the ways two deliveries can fail',
    'Each of 20 independent deliveries has a 10% chance of failure. The expected count is two. How often will exactly two fail? They could be the first two trips, the last two or any other pair.',
    'A particular pair failing while all 18 others succeed has probability 0.1² × 0.9¹⁸. There are 20 choices for the first member and 19 for the second. Divide by 2 because reversing the pair gives the same outcome. The events for these 190 different pairs are mutually exclusive, so P(exactly two failures) = 190 × 0.1² × 0.9¹⁸ ≈ 28.5%.',
    'Suppose instead a depot closes on 10% of days and every delivery fails together on those days. The mean is still 0.1 × 20 = 2 failures, yet exactly two is impossible. Check for shared causes before using independent-trial probabilities.'
  ],
  gradients: [
    'How much can a local slope promise?',
    'With input 2, target 5 and weight w, the squared miss is L(w) = (2w − 5)². At w = 1 the error is −3. Adding a small amount h to the weight changes the error to −3 + 2h.',
    'Square the new error and subtract the old loss. L(1 + h) − L(1) = (−3 + 2h)² − 9 = −12h + 4h². For nonzero h, dividing by h gives the average slope −12 + 4h. Let h approach zero to get the derivative −12. At h = 0.01 the linear estimate predicts a drop of 0.12 and the quadratic term adds back 0.0004.',
    'At h = 3 the two terms cancel and the loss returns to 9. A still larger positive step increases it. A negative derivative tells you that sufficiently small increases help, but you must check the size of the update too.'
  ],
  'polynomial-regression': [
    'Why three perfect predictions prove so little',
    'Use x = (temperature − 20)/5. The shop’s three observations become (−1, 60), (0, 100) and (1, 60). Try a quadratic q(x) = a + bx + cx², where a sets the height at the center, b the slope there and c the bend.',
    'At x = 0 we get a = 100. The two outer observations give −b + c = −40 and b + c = −40. Subtracting eliminates c, giving 2b = 0. Then c = −40. These three distinct inputs fix a unique quadratic, q(x) = 100 − 40x².',
    'Add 20x(x − 1)(x + 1). One factor vanishes at each training input, so this cubic also fits perfectly. At 30 °C, x = 2, and the extra term adds 120 rentals. The forecasts are now −60 and 60. Check forecasts on hotter days before trusting either curve.'
  ]
}
