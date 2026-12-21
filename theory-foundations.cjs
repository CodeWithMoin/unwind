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
    'Distance is the square root of the sum of squared gaps. Taking the square root preserves the order, so comparing the sums alone gives the same winner. The horsepower and weight gaps are (1, 335) for the Mustang and (53, 26) for the Mercedes. In pounds the raw squared distances are 112,226 and 3,485. In thousands of pounds they become about 1.112 and 2,809.001. The smaller distance switches cars.',
    'A change of units x′ = ax + b with a positive multiplier changes the training mean to aμ + b and the spread to aσ. The standardized value is (ax + b − aμ − b)/(aσ) = (x − μ)/σ. Apply the same transformation to stored points and queries.',
    'Write the multiplier as m. The two squared distances tie when (53² − 1²)/38.4694² = m × (335² − 26²)/848.9842². This gives m ≈ 12.26. A constant feature has σ = 0, so this division fails. Drop it or explicitly handle zero spread. Standardization removes the effect of units, but whether a one-standard-deviation difference in horsepower should count as much as one in weight depends on the task. Test that choice on validation data.'
  ],
  'split-without-leakage': [
    'How late can a training label arrive?',
    'For Smarket, before day 5 opens we have the final return for day 4. Day 5’s answer arrives after the close. A feature must be available when we make the prediction. A training answer must be available when we fit the model.',
    'Generalize to an outcome that takes h trading days to settle after day t. At the start of day T the last complete day is T − 1. Include a row only when t + h ≤ T − 1. For a same-day label h = 0. With T = 5 we may use completed answers through day 4.',
    'For a 30-day outcome and training at the start of day 121, the last eligible day is 90. Marking all unfinished cases as negative understates events. Including early positive cases while discarding unfinished ones can bias the sample the other way. Wait for the same observation period for every row.'
  ],
  vectors: [
    'Which budget changes leave the prediction alone?',
    'Raising TV by $10k adds 0.46 thousand predicted sales. To cancel that change, reduce radio by 0.46/1.88 ≈ 0.245 blocks, about $2,447. We use the rounded model throughout.',
    'Write x for the budgets, w for weights and h for a change in the budgets. The difference [b + wᵀ(x + h)] − [b + wᵀx] equals wᵀh. Multiply the matching entries and add. Here 0.46 × 1 + 1.88 × (−0.46/1.88) = 0. The change is perpendicular to the weight vector.',
    'Imagine every training market spent the same amount on TV as on radio. The prediction would depend only on the sum of the two weights. We would need markets that vary the relative budgets to learn the separate weights.'
  ],
  distributions: [
    'How many ways can the market fall twice?',
    'In three days, Down–Down–Up, Down–Up–Down and Up–Down–Down each have two Downs. Under independent 50/50 draws each sequence has probability ⅛. Adding those three gives ⅜, or 37.5%.',
    'There are three choices for the first Down position and two for the second. Divide by two because choosing the same positions in reverse counts them twice. More generally P(X = k) = C(n, k) pᵏ (1 − p)ⁿ⁻ᵏ, where C counts the sets of k positions among n.',
    'Now imagine all three days always move together, with equal chances of three Ups or three Downs. The average stays at 1.5 Down days. Exactly two is now impossible. The mean alone cannot tell you the shape of the distribution.'
  ],
  gradients: [
    'How much can a local slope promise?',
    'At 0.46 the prediction misses by −1. A change h in the weight changes the error to −1 + 5h. Squaring gives the exact change in loss, L(0.46 + h) − L(0.46) = −10h + 25h².',
    'Divide by nonzero h. The average slope is −10 + 25h. Let h shrink to zero to get the derivative −10. At h = 0.01 the local slope predicts a drop of 0.10. The quadratic term adds back 0.0025, so the loss drops by 0.0975.',
    'At h = 0.4 the terms cancel and the loss returns to 1. Any bigger positive jump increases it. A negative derivative only promises that sufficiently small increases help.'
  ],
  'polynomial-regression': [
    'Why does training error keep falling?',
    'A line uses 1 and x as columns. A quadratic appends x². Giving this new column weight zero reproduces the old line exactly. Least squares can always choose that fallback, so the minimum training error can only stay level or fall.',
    'Apply the argument again at degree eight. The new column is x⁸, with x = (horsepower − 100)/50. The most powerful training car has x = 2.4. For the 230 hp car, x = 2.6. An increase of just 10 hp multiplies this term by (2.6/2.4)⁸ ≈ 1.90. The lower powers may offset it or amplify it.',
    'The eighth-degree prediction is 71.16 mpg. That single miss contributes roughly (71.16 − 16)²/196 = 15.52 to validation MSE. This explains much of the jump. Check prediction errors at the edges separately, where examples are sparse.'
  ]
}
