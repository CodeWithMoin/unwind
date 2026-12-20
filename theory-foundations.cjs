module.exports = {
  'frame-the-problem': [
    'What does an average hide?',
    'Two stations each have 8 bikes. The first always gets 8 requests. The second gets either 4 or 12 requests with equal chances. Both average 8 requests, yet only the second ever runs out before the last rider arrives.',
    'Let D be the number of requests. At the second station the probability of a shortage is P(D > 8) = ½. The number turned away is U = max(D − 8, 0), so its average is E[U] = ½ × 0 + ½ × 4 = 2. Subtracting supply from average demand instead gives max(E[D] − 8, 0) = 0. Averaging first lets quiet mornings cancel unmet demand on busy ones.',
    'Even a perfect shortage classifier would give the same warning for 9 and 20 requests. If the dispatcher needs to decide how many bikes to send, predict the size of the shortfall or the full range of likely demand.'
  ],
  'center-and-spread': [
    'Why the mean and median disagree',
    'For waits of 2, 3, 3, 4 and 18 minutes, promising 3 minutes gives a total absolute miss of 17 minutes. Promising 6 gives 24. Squaring each miss reverses the ranking, with totals of 227 and 182 minutes squared.',
    'For a proposed wait c, moving it slightly right adds the same small distance to each wait on its left and subtracts it from each wait on its right. Total absolute error stops decreasing at a median. For squared error, let μ be the mean of n waits xᵢ. Expanding gives Σ(xᵢ − c)² = Σ(xᵢ − μ)² + n(c − μ)² because Σ(xᵢ − μ) = 0. The last term is smallest at c = μ.',
    'For just two waits, 2 and 18, every promise from 2 through 18 has total absolute error 16. The mean, 10, uniquely minimizes squared error. Choose the penalty that matches the cost of a miss before deciding which summary is best.'
  ],
  'sampling-and-selection': [
    'How much should one reply count?',
    'The survey has 90 phone replies and 10 desktop replies. To represent 100 users in the actual audience, the phone replies together should count for 60 people and the desktop replies for 40. Give each phone reply weight 60/90 and each desktop reply weight 40/10.',
    'Let p(g) be group g’s share of the audience and q(g) its share of the sample. Multiplying every reply in that group by p(g)/q(g) turns its sample share into q(g) × p(g)/q(g) = p(g). Applying the weights to the 54 satisfied phone users and 9 satisfied desktop users gives 54 × ⅔ + 9 × 4 = 72 satisfied users per 100.',
    'Changing one desktop answer moves the estimate by 4 percentage points. If no desktop users replied, the weight would require division by zero. Collect more replies from that group and check whether respondents resemble the people who stayed silent.'
  ],
  'prepare-features': [
    'Why units can change a match',
    'A trip is 6 km long with 2 stops. Trip A is 7 km with 2 stops. Trip B is 6 km with 4 stops. Using the raw numbers, their distances from the query are 1 and 2, so A is closer. Switch to meters and those distances become 1,000 and 2. Now B wins.',
    'For a distance x, subtract its training mean μ and divide by its training standard deviation σ. Changing units to x′ = ax + b with a positive multiplier a and offset b changes the mean to aμ + b and the spread to aσ. The standardized value is (ax + b − aμ − b)/(aσ) = (x − μ)/σ. The same transformation applied consistently leaves all pairwise standardized distances unchanged.',
    'A constant training column has σ = 0, so this cancellation cannot be used. Even with positive spread, standardization only removes the effect of units. If stops matter more than distance for delays, compare different feature weights on held-out trips.'
  ],
  'split-without-leakage': [
    'When is a missing return a negative?',
    'Imagine 100 orders placed on day 80. By the start of day 91, five have been returned. Another 15 will come back before the 30-day window ends. Calling all pending orders negative gives a 5% return rate where the eventual answer is 20%.',
    'Let R be days until return, with R infinite for an order never returned. At the start of day T, an order placed on day t has a = T − 1 − t full follow-up days. When fewer than 30 days have passed, the gap between the true and observed rates is P(R ≤ 30) − P(R ≤ a) = P(a < R ≤ 30). Here a = 10 and the gap is 15 percentage points.',
    'Keeping the five early returns and dropping all 95 pending rows gives the opposite distortion, a 100% return rate for that cohort. For a fixed 30-day classifier, admit the whole cohort once its labels have settled. For day 80 that means the start of day 111.'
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
