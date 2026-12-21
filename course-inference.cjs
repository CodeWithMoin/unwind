module.exports = [{
  title: 'Evidence and statistical inference',
  summary: 'Test a claim, size an experiment and recognize when hidden selection, repeated observations or incomplete follow-up change the answer.',
  lessons: [
    {
      id: 'testing-a-claim',
      companion: ['isl-prediction-and-inference.html','Contrast prediction with an explanation in ISL'],
      title: 'How surprising is this result?',
      intro: 'Fifteen of twenty people prefer a new search result. Could an even contest produce a win that large?',
      story: 'Before running the study, a team agrees to test whether the new version wins more than half the time. Twenty independently sampled people each see a randomly ordered pair and must choose one. If each choice is as likely as a fair coin toss, the chance of 15 or more wins is about 2.07%. That is the one-sided p-value.',
      steps: [
        'Write down a null hypothesis and an alternative before seeing outcomes. Here the boundary of the null is a 50% win chance, and the alternative is a higher chance.',
        'Choose the sample size, test statistic and false alarm limit in advance. Count wins and use a 5% limit for this example.',
        'Add the probabilities of 15 through 20 wins under the null. Report the observed 75% win rate and sample size alongside the test result.'
      ],
      math: 'Let X count wins in 20 independent trials with a common win probability of 0.5. The chance of exactly k wins is C(20,k) / 2²⁰, where C counts ways to place k wins among 20 trials. Adding the six upper-tail counts gives 21,700 / 1,048,576 ≈ 0.0207. Under the null, a result at least this favorable would be unusual.',
      watch: 'The p-value assumes a model for the data. It does not give the probability the null is true. Repeated choices by one person or a fixed left-side advantage can distort the calculation. Randomize placement and use independent people, or analyze repeated choices together.',
      lab: 'classification.html#guide-2',
      aim:'Compare two wins', task: 'Write down the correct count for “Straight cut”, then try “7 neighbors”. If you chose the winner after seeing both counts, explain why testing that winner as a single prespecified model on these same dots would be optimistic.',
      hints: ["One tail already contains about 2.07%. The question also counts equally extreme outcomes in the opposite tail.", "", "That is the complement of one tail. Add the two disjoint extreme tails."],
      quiz: ['Suppose either version winning by this much would matter. For this symmetric null, what is the two-sided probability of 15 or more wins or 5 or fewer?', 'About 1.03%', 'About 4.14%', 'About 97.93%', 1, 'The two equally likely tails do not overlap. Their combined probability is 2 × 0.0207 ≈ 0.0414.'],
      interview: ['The p-value is 0.12. Can you tell the team the two versions are equivalent?', 'A superiority test can miss a meaningful difference when the sample is small. I would define the largest acceptable loss and gain in the decision’s units before the study. To claim equivalence I would use two one-sided tests against those margins, or check that the corresponding 90% interval lies entirely inside them at a 5% level. If only avoiding a harmful drop matters, I would design a noninferiority test with one margin.'],
      code: `from math import comb

n, wins = 20, 15
tail = sum(comb(n, k) for k in range(wins, n + 1)) / 2**n
print("One-sided", round(tail, 5))
print("Two-sided for this symmetric example", round(2 * tail, 5))`
    },
    {
      id: 'power-and-sample-size',
      companion: ['isl-confidence-and-prediction-intervals.html','See how uncertainty changes the range of predictions'],
      title: 'How much data is enough?',
      intro: 'A two-minute improvement would justify a redesign. How many people should try it?',
      story: 'A delivery team cares about mean waiting time. Earlier observations suggest a standard deviation of 10 minutes within each group. The team wants an 80% chance of detecting a real two-minute difference using a two-sided 5% test. With equal independent groups, a normal approximation gives about 393 people per group, or 786 total.',
      steps: [
        'Define the smallest change that would alter a decision. Estimate variability using comparable historical observations at the planned randomization unit.',
        'Choose the false positive limit α and desired power, the chance the test detects the specified effect when it is real.',
        'Round up the sample per group, check traffic and follow-up time, then recalculate under plausible higher variability or data loss.'
      ],
      math: 'For two equally sized independent groups with common standard deviation σ, the standard error of the mean difference is σ√(2/n). A planning approximation gives n ≈ 2σ²(z(1 − α/2) + z(1 − β))² / δ² per group. Here δ is the target difference, β is the probability of missing it and z(p) is the cutoff with proportion p of a standard normal curve below it. With α = 0.05 and power 1 − β = 0.80, the quantiles are about 1.960 and 0.842. Using full precision gives 392.44 before rounding.',
      watch: 'Doubling sample size reduces the standard error by about 29%, whereas halving it takes four times the data. Heavy tails, correlated users or rare events can invalidate a simple plan. Simulate the actual design using historical data and check the detection rate across repeated trials.',
      lab: 'regression.html#guide-4',
      aim:'Pair the errors', task: 'Switch between the line and the curve on the same hollow dots. Decide whether these are independent samples. For a paired comparison of absolute errors, name the per-dot difference whose variability you would need for planning.',
      hints: ["The target difference appears squared in the denominator. What happens when the square is a quarter as large?", "A smaller effect is harder to distinguish from noise at the same power. Find the effect size in the sample formula.", ""],
      quiz: ['The team now wants to detect a one-minute change instead of two. What happens to required sample size if everything else stays fixed?', 'It roughly doubles', 'It stays fixed', 'It roughly quadruples', 2, 'The target difference is squared in the denominator. Halving it multiplies the estimate by 4, giving about 1,570 people per group with full-precision quantiles.'],
      interview: ['Can 200 people per group detect a two-minute change in mean wait? Assume independent groups, a 10-minute standard deviation, 80% power and a two-sided 5% test.', 'The standard error is about 10 × √(2 / 200) = 1 minute. The normal approximation gives a detectable change of (1.96 + 0.84) × 1 = 2.8 minutes at 80% power. A two-minute effect could easily go undetected. I would consider extending recruitment or using a prespecified baseline measurement that predicts waiting time to reduce residual variance. I would verify any proposed precision gain on earlier data and keep the business threshold separate from what the current sample can detect.'],
      code: `from math import ceil, sqrt
from statistics import NormalDist

z = NormalDist().inv_cdf
factor = z(0.975) + z(0.80)
sigma = 10
for delta in (2, 1):
    n = 2 * (sigma * factor / delta)**2
    print(delta, "minutes", ceil(n), "per group")
print("Detectable at 200", round(sigma * factor * sqrt(2 / 200), 2))`
    },
    {
      id: 'multiple-tests-and-stopping',
      companion: ['isl-high-dimensional-data.html','Watch a search through noise produce a convincing winner'],
      title: 'How many chances did you give luck?',
      intro: 'If a dashboard tracks twenty metrics, how surprising is one apparent win?',
      story: 'Imagine 20 independent tests of effects that are all zero. Each has a 5% chance of a false positive. The chance all 20 stay quiet is 0.95²⁰, about 36%. The chance of at least one false headline is about 64%. Looking repeatedly during an experiment creates additional opportunities to stop on an unusually good day.',
      steps: [
        'List the comparisons that could trigger the same decision, including variants, segments and planned interim checks.',
        'For a launch requiring strong protection against any false claim, allocate the error budget across that family. For exploratory screening, consider controlling the expected fraction of false discoveries instead.',
        'Use a fixed stopping point or a prespecified sequential procedure. Treat a pattern discovered outside the plan as a hypothesis for fresh data.'
      ],
      math: 'For m independent true nulls with exact false positive probability α, P(at least one false positive) = 1 − (1 − α)ᵐ. Bonferroni compares each valid p-value with α / m. With α = 0.05 and m = 20, the cutoff is 0.0025. The probability of any false rejection is then at most 0.05 even when tests are dependent.',
      watch: 'Daily cumulative results share observations, so the independence formula cannot give their exact risk. For a finite set of planned looks, conservative error splitting is simple but can reduce power. For routine early stopping, design sequential boundaries that allocate false positive risk as information accumulates.',
      lab: 'classification.html#folds',
      aim:'Find the top score', task: 'Select “Inspect individual folds” below the table. Find the single best fold score across methods, then compare it with that method’s five-fold mean. Why would advertising the maximum exaggerate performance? These scores share training data and are not independent tests.',
      hints: ["", "You allowed for five outcomes. Each also gets two chances to trigger the decision.", "You allowed for two looks. How many outcomes are checked at each look?"],
      quiz: ['Any of five outcomes at either of two planned looks can trigger launch. What is a simple Bonferroni cutoff for each valid test with a 5% family budget?', '0.005', '0.01', '0.025', 0, 'There are 5 × 2 = 10 chances to reject. Dividing 0.05 by 10 gives 0.005.'],
      interview: ['When would you prefer false discovery rate control to family-wise error control?', 'For a screen of many inexpensive ideas that will be independently confirmed, I might tolerate some false leads among discoveries. Under independence or appropriate positive dependence, Benjamini–Hochberg sorts the p-values and finds the largest rank i with pᵢ ≤ i × q / m, then rejects through that rank. Here q is the target expected false discovery proportion, with the proportion defined as zero for no discoveries. If any false claim could trigger a costly rollout, I would prefer family-wise protection such as Holm’s procedure.'],
      code: `alpha, tests = 0.05, 20
print("Independent false-alarm risk", round(1 - (1 - alpha)**tests, 4))
print("Bonferroni cutoff", alpha / tests)

p_values = [0.001, 0.012, 0.03, 0.09, 0.41]
q = 0.05
ranks = enumerate(sorted(p_values), start=1)
last = max((i for i, p in ranks if p <= i * q / len(p_values)), default=0)
print("BH rejections", last)`
    },
    {
      id: 'confounding-and-standardization',
      companion: ['isl-confounding.html','Compare similar cardholders in the Default data'],
      title: 'When the comparison reverses',
      intro: 'How can a support service look worse overall when it looks better for both easy and hard cases?',
      story: 'Agents give extra help mainly on difficult requests. With help, 45 of 90 hard cases and 9 of 10 easy cases succeed. Without help, 4 of 10 hard cases and 72 of 90 easy cases succeed. Overall success is 54% with help versus 76% without. Within hard cases it is 50% versus 40%. Within easy cases it is 90% versus 80%. The mix of cases reverses the comparison.',
      steps: [
        'Draw the time order. Difficulty measured before assignment affects both the chance of receiving help and the chance of success. That makes it a potential confounder.',
        'Compare both services within each difficulty group. Check that each group includes enough examples of both options.',
        'Average both sets of rates using the same target mix. Then ask which unrecorded factors could still explain the difference.'
      ],
      math: 'For each difficulty group g, let w(g) be the target share and r₁(g) and r₀(g) the observed success rates with and without help. The standardized difference is Σ w(g) × (r₁(g) − r₀(g)). For a 50–50 mix, the adjusted success rates are 70% and 60%, a difference of 10 percentage points. The unadjusted gap was −22 points.',
      watch: 'A causal interpretation needs comparable groups after adjustment, both service options represented, and a consistent definition of help without spillovers. Agent skill could still influence both assignment and success. Randomize offers within difficulty levels where feasible. Adjusting for later conversation length could remove part of the effect you care about.',
      lab: 'trees.html#guide-1',
      aim:'Cross the split', task: 'Choose “Move below” and “Move above” and compare the predicted classes. A tree can find a useful split. Explain why moving a case across a predictive boundary on a screen is insufficient evidence that changing that feature would cause a better outcome.',
      hints: ["That estimate gives too little weight to the easy cases. Eight in ten cases are hard and the other two are easy.", "", "That would give each difficulty level equal weight. The new mix is 80% hard."],
      quiz: ['A new support center expects 80% hard cases. Using the same within-group rates, what success rate do you estimate with help?', '54%', '58%', '70%', 1, 'Use the new mix for both options. With help the rate is 0.8 × 50% + 0.2 × 90% = 58%. Without help the same calculation gives 48%.'],
      interview: ['What if every extremely difficult case gets extra help?', 'There is no observed comparison group at that difficulty level, a failure of overlap. A flexible prediction model can extrapolate an answer, but that answer depends on assumptions unsupported by those observations. I would report an effect for the population with overlap and state how it differs from all customers. If the broader effect matters, I would seek credible comparison data or randomize an ethically acceptable change to the assistance offered.'],
      code: `helped = [45 / 90, 9 / 10]
usual = [4 / 10, 72 / 90]
for hard_share in (0.5, 0.8):
    weights = [hard_share, 1 - hard_share]
    rates = [sum(w * r for w, r in zip(weights, arm))
             for arm in (helped, usual)]
    print([round(rate, 2) for rate in rates])`
    },
    {
      id: 'paired-and-clustered-data',
      companion: ['isl-bootstrap-sampling.html','Explore what a resampling unit represents'],
      title: 'Which observations belong together?',
      intro: 'Two models face the same hundred questions. How many questions actually separate them?',
      story: 'Both models answer 78 questions correctly and both miss 10. The new one alone gets 10 right. The old one alone gets 2 right. Accuracy rises from 80% to 88%. The direction of the improvement comes entirely from the 12 disagreements. If the two directions are equally likely, 10 or more wins out of 12, or the equally extreme opposite, has probability about 3.86%.',
      steps: [
        'Match predictions by example ID. Count both correct, both wrong, only new correct and only old correct.',
        'For independent pairs with binary correctness, use the exact McNemar test on the disagreements. For continuous outcomes, analyze per-pair differences.',
        'Check whether pairs themselves share a user, site or day. If they do, preserve those clusters when estimating uncertainty.'
      ],
      math: 'With b new-only wins and c old-only wins among n pairs, the accuracy difference is (b − c) / n = 8/100. Under equal marginal accuracy, independent identically distributed pairs give b a binomial distribution with b + c trials and probability 0.5, conditional on the disagreement count. The two-sided tail here is 2 × (1 + 12 + 66) / 2¹² = 0.0386.',
      watch: 'One hundred questions from ten authors may carry less information than a hundred independent questions. For a mean with equal cluster size m and common within-cluster correlation ρ, a simple variance inflation factor is 1 + (m − 1)ρ. At m = 10 and ρ = 0.2 it is 2.8. With very few clusters, standard large-sample corrections can still be unreliable.',
      lab: 'validation.html#imbalance',
      aim:'Count changed calls', task: 'Switch from “Pass every gem” to “Check for cracks” at 7 votes. Count the mistakes fixed and the new mistakes below the grid. Explain how 16 changed guesses can leave accuracy at 95%.',
      hints: ["That counts every disagreement. A new mistake must reduce the gain.", "That counts only the 12 fixes. Subtract the cases the new model gets wrong before dividing.", ""],
      quiz: ['On 200 paired examples, one model fixes 12 old mistakes but introduces 5 new ones. What is its accuracy gain?', '8.5 percentage points', '6 percentage points', '3.5 percentage points', 2, 'Net correct answers increase by 12 − 5 = 7. Divide by 200 to get 0.035, or 3.5 percentage points.'],
      interview: ['A model improves average accuracy per request but hurts average accuracy per user. How can both be true?', 'The request average weights heavy users more, so gains for a few frequent users can outweigh losses for many occasional users. I would calculate paired differences under both weighting schemes and break them down by activity. For uncertainty I would resample users with all their requests and both predictions together. The primary weighting should follow the decision, such as total workload versus the experience of a typical person.'],
      code: `from math import comb

new_only, old_only = 10, 2
m = new_only + old_only
tail = sum(comb(m, k) for k in range(min(new_only, old_only) + 1))
p = min(1, 2 * tail / 2**m)
print("Exact paired p-value", round(p, 5))`
    },
    {
      id: 'censoring-and-survival',
      companion: ['isl-testing-on-future-days.html','Check which outcomes are available at prediction time'],
      title: 'When the ending is still unknown',
      intro: 'If a subscriber has stayed for three days so far, can you count them as a seven-day success?',
      story: 'Five subscriptions start together. One cancels on day 2. One is last seen active on day 3. Another cancels on day 4, a third cancels on day 6 and the last is still active when tracking ends on day 7. Losing sight of an active subscriber is right censoring. We know they lasted up to that point, but their later outcome is unknown.',
      steps: [
        'Choose a common time origin and define the event. Here time starts at signup and the event is cancellation.',
        'At each cancellation time count the subscribers still observed and active just before it. A censored subscriber leaves later risk sets without counting as a cancellation.',
        'Multiply the fractions surviving each event time. Report how many people are still under observation, especially near the end.'
      ],
      math: 'The Kaplan–Meier estimate S(t) multiplies (1 − dⱼ / nⱼ) over event times j through day t. Here nⱼ is the number at risk just before the event and dⱼ counts cancellations then. Day 2 gives 4/5. Day 3 removes one person from observation. Day 4 gives (4/5)(2/3) = 8/15 ≈ 53.3%. Day 6 gives (8/15)(1/2) ≈ 26.7%.',
      watch: 'This estimate relies on censoring being independent of future event risk among those still at risk, possibly after accounting for measured groups. People may stop sharing data just before leaving. Compare dropout patterns, improve follow-up and test sensitivity to missing outcomes. Very late estimates based on a handful of people are fragile.',
      lab: 'validation.html#leakage',
      aim:'Delay the answer', task: 'Remove the inspection report and choose one gem. Imagine its inspection result will arrive next week. Which measurements can you use to predict today, and when can you count the prediction as right or wrong?',
      hints: ["", "The subscriber last seen on day 3 is no longer observable just before day 4.", "Start with five, then remove both earlier cancellations and earlier losses to follow-up."],
      quiz: ['How many subscribers are at risk just before day 4?', '3', '4', '5', 0, 'Five started. One canceled on day 2 and another stopped being observed on day 3. That leaves three under observation when the second cancellation occurs.'],
      interview: ['How would you compare two subscription plans if their retention curves cross?', 'I would inspect who remains at risk and whether tracking differs by plan. A single proportional-hazards summary could conceal an early disadvantage and later benefit. I would prespecify a time horizon with adequate follow-up and compare restricted mean survival times, the areas under the two retention curves up to that horizon. For plans customers choose themselves, selection bias remains a separate obstacle to a causal interpretation.'],
      code: `# Each pair is the last day observed and whether cancellation occurred.
rows = [(2, True), (3, False), (4, True), (6, True), (7, False)]
survival = 1.0
for day in sorted({t for t, event in rows if event}):
    at_risk = sum(t >= day for t, _ in rows)
    events = sum(t == day and event for t, event in rows)
    survival *= 1 - events / at_risk
    print(day, at_risk, round(survival, 4))`
    }
  ]
}]
