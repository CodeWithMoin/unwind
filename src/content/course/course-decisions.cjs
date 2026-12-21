module.exports = [
 {
  id:'off-policy-evaluation',
  companion:['isl-confounding.html','Compare groups that have different starting conditions'],
  title:'Off-policy evaluation',
  intro:'A piano tutorial gets a click 42% of the time it appears. What if we showed it to everyone?',
  story:'A music site has 100 learners and 100 concert fans. Each gets one recommendation. The old rule randomly shows the tutorial to 80 learners and 20 fans, with everyone else seeing a concert. Of those shown the tutorial, 40 learners and 2 fans click. The raw rate is 42 out of 100. But learners made up 80% of the tutorial audience and only half of all visitors. Giving each audience equal weight gives (50% + 10%) / 2 = 30%.',
  steps:[
   'Specify the new rule and the outcome to count. Here everyone would see the tutorial, and we want clicks per visitor.',
   'For each old recommendation, look up its selection probability, called its propensity. Check that every action the new rule needs had a chance of appearing for that audience.',
   'Keep clicks where the old recommendation matches the new rule. Divide each by its selection probability and add. Divide by all 200 visitors, including the ones who saw the concert.'
  ],
  math:'For a fixed action in each situation, estimated click rate = (1 / N) × Σᵢ (mᵢ yᵢ / pᵢ). The match indicator mᵢ is 1 for a matching recommendation and 0 otherwise. The click yᵢ is 1 or 0, pᵢ is the old probability of showing the recorded recommendation and N counts all visitors. Here (40 / 0.8 + 2 / 0.2) / 200 = 0.30. This is inverse propensity weighting.',
  watch:'One fan click counts as five weighted clicks. The estimate can swing sharply when very few fans see the tutorial. Resample visitors within each audience to check uncertainty. If fans had zero chance of seeing it, their response is unknown. No amount of weighting recovers it. Gather randomised exposure or restrict the question to audiences with coverage.',
  lab:'embeddings.html#words/piano',
  aim:'Hide the runner-up', task:'Read the first two suggestions for piano. Imagine a page that always shows only the first. Which suggestion would have zero exposure? Click the second to see its neighbours. Similarity can suggest candidates, but this map contains no click outcomes.',
  hints: ["You counted one click out of 200 before weighting. How much does a click with display probability 0.2 represent?", "That is the raw rate change among viewers. The weighted estimate uses inverse exposure probability and all 200 visitors.", ""],
  quiz:[
   'One more fan clicks the tutorial. The 200 visitors and all recommendations stay fixed. By how much does the weighted click rate rise?',
   '0.5 percentage points',
   '1 percentage point',
   '2.5 percentage points',
   2,
   'The extra click contributes 1 / 0.2 = 5 weighted clicks. Dividing by 200 gives 0.025, or 2.5 percentage points. The raw rate rises by just one point.'
  ],
  interview:[
   'An offline estimate predicts a large gain for a new recommendation policy. Most of the gain comes from ten users. Would you launch?',
   'I would verify the recorded exposure probabilities against how the system actually sampled recommendations, including filters and position. I would check coverage for each audience, inspect the largest weights and estimate uncertainty by resampling users. Capping weights can reduce variance at the cost of bias, so I would report how sensitive the result is to that choice. If evidence rests on very few exposures, I would collect more randomised traffic before a wider launch.'
  ],
  code:`def estimate(fan_shows, fan_clicks):
    raw = (40 + fan_clicks) / (80 + fan_shows)
    if fan_shows == 0:
        return round(raw, 3), None
    weighted = (40 / 0.8 + fan_clicks / (fan_shows / 100)) / 200
    return round(raw, 3), round(weighted, 3)

print(estimate(20, 2))
print(estimate(20, 3))
print(estimate(0, 0))`
 },
 {
  id:'treatment-uplift',
  companion:['isl-prediction-and-inference.html','Separate predicting an outcome from explaining a change'],
  title:'Who benefits from a van?',
  intro:'Two bike stations may run empty. If you can send one van, should it always go to the station at greatest risk?',
  story:'For each type of station, a trial randomly assigns 100 mornings to receive a van and 100 to go without. Near stadiums, shortages occur on 70 mornings without a van and 65 with one. Near schools, the counts are 40 and 24. Stadiums face higher risk, but the estimated reduction is 5 percentage points there and 16 near schools. With equal costs and equally harmful shortages, the school station has the larger estimated benefit.',
  steps:[
   'Define the groups before dispatch. Randomly assign a van or usual service within each group and record shortages over the same time window.',
   'Subtract each group’s shortage rate with a van from its rate without one. A positive difference means the van helped on average.',
   'Compare the expected value of preventing shortages with the cost of a trip. Allocate the available van to the largest positive net benefit, then test that policy on new days.'
  ],
  math:'Uplift u = p₀ − p₁, where p₀ is shortage risk without dispatch and p₁ is risk with dispatch. We choose this order because a shortage is harmful. The school advantage is 16 − 5 = 11 percentage points. With independent observations, add p(1 − p) / n for each of the four rates p with sample size n, then take the square root. That gives a standard error of 9.27 percentage points. An approximate 95% interval for the advantage is 11 ± 1.96 × 9.27, or −7.2 to 29.2 points.',
  watch:'The interval includes zero, so the trial leaves room for the stadium to benefit more. A group average also cannot tell you which particular morning a van saved. Repeated mornings at one station may be correlated. When riders switch between nearby stations, randomise whole areas and measure total shortages across each area.',
  lab:'case-study.html',
  aim:'Compare misses', task:'In the payment case, compare missed frauds for new and returning customers at two cutoffs. If the test is already open, choose Try fresh batches first. The counts show who faces more misses. What extra evidence would tell you how much each group benefits from a review? The simulation assumes every review catches fraud.',
  hints: ["", "That is the school’s gross benefit. Subtract the price of the trip.", "Check each trip separately. At the stadium multiply the five-point reduction in risk by $100 before subtracting $4."],
  quiz:[
   'Each prevented shortage is worth $100. A stadium trip costs $4 and a school trip costs $16. Based on the point estimates, where should the one van go?',
   'The stadium, with $1 expected net benefit',
   'The school, with $16 expected net benefit',
   'Neither, because both trips cost more than they save',
   0,
   'At the stadium, 0.05 × $100 − $4 = $1. At the school, 0.16 × $100 − $16 = $0. Different travel costs reverse the earlier choice. The small lead still merits testing.'
  ],
  interview:[
   'The dispatcher has logs from a year when vans always went to the busiest stations. How would you estimate who benefits?',
   'I would reconstruct the information available before each dispatch and check where comparable mornings received different decisions. If every busy station received a van, the logs alone cannot identify its untreated risk without strong assumptions. I would randomise among eligible alternatives on days with scarce capacity and evaluate the resulting policy on separate days. If one trip can divert riders or take bikes away from another station, I would compare total network outcomes under each allocation.'
  ],
  code:`from math import sqrt
rates = [70 / 100, 65 / 100, 40 / 100, 24 / 100]
stadium = rates[0] - rates[1]
school = rates[2] - rates[3]
gap = school - stadium
se = sqrt(sum(p * (1 - p) / 100 for p in rates))
print("Benefit in points", round(100 * stadium), round(100 * school))
print("School advantage interval", [round(100 * (gap + z * se), 1) for z in (-1.96, 1.96)])
print("Net value", round(100 * stadium - 4), round(100 * school - 16))`
 }
]
