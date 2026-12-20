// Two course modules. The small worked examples are independent of the lab data.
module.exports = [
  {
    title: 'From a question to a dataset',
    summary: 'Decide what to predict, find out who the data represents and build a fair test before fitting a model.',
    lessons: [
      {
        id: 'frame-the-problem',
        title: 'What should the model learn?',
        intro: 'How much will a worker earn? Will they earn over $100k? Switch questions below and watch the answers change.',
        story: 'The Wage survey in ISL has just three workers aged 72. Their annual pay rounds to $88k, $93k and $189k. Imagine a fourth worker of the same age. To guess a number, we could average those wages. To answer yes or no, we could ask which answer was more common. Move the cutoff and see which prediction changes.',
        steps: [
          'Each worker is one row. Age is a feature, a clue available before we see their pay. The target is the answer we want.',
          'Regression predicts a number. With a single guess for everyone aged 72, the mean of these three wages gives the smallest sum of squared misses.',
          'Classification predicts a category. At $100k, only one worker is above the cutoff. If both mistakes cost the same, a simple majority vote says no.',
          'Both tasks use past answers. That makes them supervised learning. If we hide the answers and group similar workers by other traits, that is unsupervised learning.'
        ],
        math: 'Write wages in thousands of dollars. For regression, the average is (88 + 93 + 189) ÷ 3 ≈ 123.33. For classification, replace each wage above 100 with 1 and every other wage with 0. Their average, (0 + 0 + 1) ÷ 3, estimates the share above the cutoff. A separate decision rule predicts yes if that share exceeds one half.',
        watch: 'One worker can flip a vote in a sample of three. The Wage survey covers men in one US region in 2003–09. These examples teach how to choose a target. They cannot tell you what a worker should earn today.',
        companion: ['isl-how-many-bikes-will-we-need.html','Explore all 3,000 workers in ISL Chapter 1'],
        lab: 'clustering.html#guide-1',
        task: 'Now remove the target entirely. In the clustering lab, each dot has two measurements and no answer. Change the number of centers from 2 to 3. Which points move into the new group?',
        hints: ["A yes tells you the cutoff was crossed. Could it distinguish $101k from $189k?", "", "A cluster gives a group name. Your answer needs a dollar amount."],
        quiz: ['You need to predict how many dollars someone earns above $100k, with zero for anyone below it. What kind of target is that?', 'A yes or no label', 'A number, so use regression', 'A cluster identity', 1, 'Someone earning $189k is $89k over the cutoff. A yes label loses the amount. The target can be zero and still be numeric.'],
        interview: ['Can I fit a wage regression and compare its output with $100k to predict who earns more?', 'I would check the target first. An estimated mean above $100k can coexist with most wages below $100k, as it does here. For a yes or no decision I would estimate the probability of exceeding the cutoff, choose a decision threshold based on error costs and evaluate on unseen workers. For an amount I would measure errors in dollars.'],
        code: `from statistics import mean

wages = [88, 93, 189]  # thousands of dollars
above = [pay > 100 for pay in wages]
print(round(mean(wages), 2), sum(above), mean(above) > 0.5)`
      },
      {
        id: 'center-and-spread',
        title: 'What counts as typical?',
        intro: 'Two of our three workers earn less than the average. What would change if the highest wage doubled?',
        story: 'Put the three rounded Wage observations in order. The middle value, $93k, is the median. The mean shares the whole $370k equally, about $123k each. A larger top wage pulls the mean up while the middle worker stays in place. Try $378k, twice the original top wage.',
        steps: [
          'Sort the three values. The middle one is $93k. With an even number of observations, a common convention averages the middle two.',
          'For the mean, add the values and divide by three. An extra $30k at the top adds $10k to the mean.',
          'Measure spread. At the original wages the distances from the median are $5k, $0 and $96k. Sort those distances. Their median is $5k, the median absolute deviation.'
        ],
        math: 'In thousands of dollars the mean is μ = 370 / 3. The sum of squared distances to μ is about 6,480.67. Divide by 3 for the variance of this list, about 2,160.22 in squared units. The square root puts us back in the original units, about $46.48k. To estimate population variance from independent observations with the same distribution, divide by n − 1 when estimating the mean from the sample.',
        watch: 'The largest observation may be genuine. Check the source and units before removing it. The median describes a middle worker. For total payroll the high wage matters just as much as any other dollar.',
        companion: ['isl-how-many-bikes-will-we-need.html','See why the Wage curve jumps at older ages'],
        lab: 'regression.html#guide-2',
        task: 'Try the same idea with a fitted line. Move one day’s sales up and down. Watch the prediction at 33.7 °C. What makes one unusual day influential?',
        hints: ["The mean shares out the extra pay. Now sort the three wages and check who is still in the middle.", "Only the highest value changed. Which worker sets the median?", ""],
        quiz: ['Raise the highest wage from $189k to $219k. What changes?', 'The mean and median both rise by $10k','The median rises by $30k','The mean rises by $10k and the median stays at $93k',2,'The total grows by $30k. Splitting the extra amount three ways adds $10k each. The order stays the same.'],
        interview: ['Which number would you use to predict one more wage?', 'I would ask how errors are charged. The median minimizes total absolute error and the mean minimizes squared error. Both are unstable with three observations. I would compare them on held-out workers and check whether pooling nearby ages helps.'],
        code: `from statistics import mean, median, pstdev

pay = [88, 93, 189]
middle = median(pay)
print(round(mean(pay), 2), middle, round(pstdev(pay), 2))
print(median(abs(x - middle) for x in pay))`
      },
      {
        id: 'conditional-probability',
        title: 'Which probability do you need?',
        intro: 'A cardholder defaults when they fail to repay a debt. Is catching most defaults the same as being right about most alerts?',
        story: 'In ISL’s simulated Default data, a model uses a credit card balance to estimate the chance of default. We set aside 2,000 cards to check its predictions. Of these, 79 defaulted. At a 20% cutoff the model sends 104 alerts. Just 49 cards are in both groups.',
        steps: [
          'Start with all 79 defaults. The model caught 49 and missed 30. Recall is 49 ÷ 79, about 62%.',
          'Now start with all 104 alerts. The same 49 are correct and 55 are false alarms. Precision is 49 ÷ 104, about 47%.',
          'Raise the cutoff to 50%. The alerts become more reliable, but more defaults slip through. Choose a cutoff by weighing the two mistakes on validation data.'
        ],
        math: 'The bar in P(A | D) means “given”. Write A for alert and D for default. Recall is P(A | D) and precision is P(D | A). The base rate P(D) is 79/2,000. Among the 1,921 cards without a default the false positive rate is 55/1,921. Multiply by each group’s share to recover the two parts of the alert rate, 49/2,000 and 55/2,000.',
        watch: 'A quiet system that never sends alerts gets 96.05% accuracy on these cards. It catches no defaults. With zero alerts its precision is undefined. If you used these cards to select a cutoff, use fresh data for the final evaluation.',
        companion: ['isl-decision-thresholds.html','Compare the cost of these mistakes in ISL Chapter 4'],
        lab: 'validation.html#imbalance',
        task: 'Choose “Check for cracks” and open the confusion matrix. Find the 8 true alarms twice. Divide first by the 10 cracks, then by all 16 alarms. Match the results to recall and precision.',
        hints: ["", "You divided by all defaults. That answers the recall question. Which cards actually triggered alerts?", "Those 10 alerts were false. Precision counts the correct alerts in the numerator."],
        quiz: ['At 50% the model catches 24 of 79 defaults and makes 10 false alarms. Which fraction measures precision?', '24 / 34', '24 / 79', '10 / 34', 0, 'There are 24 + 10 = 34 alerts. Of those, 24 are correct. Dividing by all 79 defaults would measure recall.'],
        interview: ['Precision fell after launch. Should we retrain?', 'I would label a representative sample that includes unflagged cards. At a fixed threshold I would compare the base rate, recall and false positive rate over time and by segment. If only the base rate fell, Bayes’ rule predicts a drop in precision even with stable detection rates. I would check label delays, score calibration, ranking and error costs before changing the model.'],
        code: `caught, missed, false_alarms = 49, 30, 55
alerts = caught + false_alarms
recall = caught / (caught + missed)
precision = caught / alerts if alerts else None
print(recall, precision)`
      },
      {
        id: 'sampling-and-selection',
        title: 'Who made it into the data?',
        intro: 'Could the average wage rise without a single pay raise? Change who is in the group.',
        story: 'Return to the Wage survey. Of 3,000 workers, 1,111 had a college or advanced degree. Their average wage was about $135k. The other 1,889 averaged about $98k. The full survey averages about $112k. Suppose the population we care about has a different mix. Move the slider to see how its estimated average changes.',
        steps: [
          'Decide whose wages you want to describe. Here each row is one worker. The slider describes a hypothetical population.',
          'For a population with 60% degree holders, give that group 60% of the weight. The other group gets 40%. The two averages stay fixed. We calculate with unrounded wages.',
          'The result is about $120k. This estimate assumes that, within each group, the survey represents the new population. A change in the mix alone can move the overall result.'
        ],
        math: 'For group g, divide its target share p(g) by its survey share q(g). Give each worker in that group weight w = p(g)/q(g). At 60%, each degree holder gets weight 0.60 ÷ (1,111/3,000) ≈ 1.62. A useful warning sign for unequal weights is the effective sample size (Σw)² / Σw². It falls to about 2,447. This is a measure of weight concentration, not a confidence interval.',
        watch: 'We do not know that this survey was biased. We deliberately changed the target population. If only the highest earners in each group had replied, reweighting the groups would still overstate pay. And if a target group has no observations, no finite weight can supply its missing wages.',
        companion: ['isl-generalized-additive-models.html','Compare wages at the same age and year in ISL Chapter 7'],
        lab: 'classification.html#folds',
        task: 'Open “Compare with five-fold validation”, then “Inspect individual folds”. The folds preserve class proportions. Would the scores reveal an entire group missing from every fold?',
        hints: ["A difference in the group shares is exactly what the weights correct. Look for a problem inside a group.", "", "Different group averages make the mix matter. Which situation would make one of those averages unreliable?"],
        quiz: ['Which change would make weighting by education alone unreliable?', 'The share with degrees differs from the survey.', 'Within each group, mainly higher earners replied.', 'The two groups have different average wages.', 1, 'The weights correct the group mix. They still rely on each measured group average representing its counterpart in the population.'],
        interview: ['You only observe clicks on items the old recommender displayed. Can you evaluate a new ranking?', 'I would first check coverage. Did the old policy ever show each item the new one would choose in comparable contexts? If we logged display probabilities, weighting by the new probability divided by the old can estimate policy value under appropriate assumptions. Inspect effective sample size and uncertainty. Missing coverage needs exploration or an explicit model assumption.'],
        code: `shares = [0.40, 0.60]
counts = [1889, 1111]
means = [98.246022, 134.585139]
weights = [p * sum(counts) / n for p, n in zip(shares, counts)]
estimate = sum(p * m for p, m in zip(shares, means))
ess = sum(counts)**2 / sum(n*w*w for n, w in zip(counts, weights))
print(round(estimate, 2), round(ess))`
      },
      {
        id: 'prepare-features',
        title: 'Turn raw records into features',
        intro: 'Which car is closer to a Chevrolet? Keep the cars fixed and change the unit for weight.',
        story: 'Each car has two features, horsepower and weight. The Mustang almost matches the Chevrolet’s horsepower. The Mercedes almost matches its weight. A nearest-neighbor rule compares the two gaps together and picks the smaller distance. But a gap of 335 pounds becomes just 0.335 in thousands of pounds.',
        steps: [
          'Hold out the Chevrolet from ISL’s Auto data. Compare it with two selected cars, a Ford Mustang II and a Mercedes-Benz 300D. The chart shows absolute differences from the Chevrolet.',
          'Square the two gaps, add them, then take the square root. This is straight-line distance. In pounds the smaller weight gap wins. Switch to thousands of pounds and horsepower dominates.',
          'Standardize each feature using the training set. A gap of one now means one typical unit of spread, called a standard deviation. The closest standardized match stays the same when we change units.'
        ],
        math: 'For a value x, the standardized feature is z = (x − μ) / σ. Here μ and σ are the mean and population standard deviation of the 391 other cars. Subtract two standardized values and the mean cancels. Divide the horsepower gap by 38.4694 and the weight gap in pounds by 848.9842. For the Mustang the distance is √[(1/38.4694)² + (335/848.9842)²] ≈ 0.395.',
        watch: 'Fit every transformation inside each training fold. For a missing measurement, one option is to fill it with the training median and keep a flag for the missing value. For categories, make one indicator per training category and handle unseen ones explicitly. Check whether the missingness pattern survives deployment. Trees often need less scaling care than distance models.',
        companion: ['isl-choosing-a-distance.html','See a nearest match change in ISL Chapter 10'],
        lab: 'validation.html#scaling',
        task: 'Under “Raw units”, drag Cloudiness scale between its endpoints and record accuracy. Repeat under “Standard units”. Explain why the second set of guesses stays fixed.',
        hints: ["The gap has shrunk by a factor of 1,000. Keeping the old spread would shrink the ratio too.", "Multiplying the denominator while shrinking the numerator changes the ratio twice. How could the factors cancel?", ""],
        quiz: ['Weight changes from pounds to thousands of pounds. What must happen to its training spread to keep standardized distances unchanged?', 'Keep it unchanged.', 'Multiply it by 1,000.', 'Divide it by 1,000.', 2, 'The weight gap and spread both shrink by the same factor, so their ratio stays fixed.'],
        interview: ['My nearest-neighbor model changed after a units migration. How do I debug it?', 'I would replay a fixed query through both pipelines. Compare units, imputed values, training means and scales, then inspect each feature’s contribution to squared distance. Check both the query and the stored index. Migrating only one side can leave incompatible coordinates even when the training code is correct.'],
        code: `from math import hypot

for unit in [1, 1000]:
    for hp, lb in [(1, 335), (53, 26)]:
        raw = hypot(hp, lb / unit)
        scaled = hypot(hp / 38.4694, (lb / unit) / (848.9842 / unit))
        print(unit, round(raw, 3), round(scaled, 3))`
      },
      {
        id: 'split-without-leakage',
        title: 'Keep future answers hidden',
        intro: 'One rule gets all 252 trading days right. Could you have used it before the market opened?',
        story: 'In ISL’s Smarket data, the label Up means that day’s return was positive. Suppose we must guess before the opening bell. Yesterday’s return is available. Today’s final return arrives after the close. Giving it to a model leaks the answer, even if all the rows came from a separate test year.',
        steps: [
          'Set the prediction time first. For day 4, the last known return was −0.363%. Copying its sign gives Down.',
          'Wait for the close. The return was +0.351%, so Up is the answer. The valid guess missed. A rule that reads today’s final return is just restating the label.',
          'Train on earlier dates and tune on a later validation window. Rebuild every input as it was known at prediction time. Freeze the rule and check it on an untouched future period.'
        ],
        math: 'Let rₜ be today’s final return. The target yₜ equals 1 if rₜ > 0 and 0 otherwise. Using rₜ as the input reproduces yₜ by definition. Using yesterday’s sign instead gets 112/252 ≈ 44.4% in 2005. The simple always-Up baseline gets 141/252 ≈ 56%. These are fixed rules, without fitted parameters.',
        watch: 'A time split alone cannot repair a column that contains the answer. Check when each input was available, including publication delays and later corrections. If labels take 30 days to settle, allow that full window before training. Calling pending cases negative creates another error, incomplete labels.',
        companion: ['isl-testing-on-future-days.html','Test a fitted model on the same 252 days in ISL Chapter 1'],
        lab: 'validation.html#leakage',
        task: 'Compare “With report” and “Without report” at 7 similar gems. Count the new mistakes. Lock the rule without the report and explain why these last 200 gems must stay separate.',
        hints: ["", "You need to predict before day 5 opens. When will that closing price become available?", "A statistic inherits the timing of its latest input. When would you know every number in that average?"],
        quiz: ['At the start of trading day 5, which feature can we safely use?', 'The return published at the close of day 4', 'The return at the close of day 5', 'An average that includes day 5’s final return', 0, 'The fourth day has ended. Combining today’s unavailable answer with earlier returns would still leak future information.'],
        interview: ['A random split gives 96% accuracy and a time split gives 72%. What would you check?', 'First reproduce the deployment timeline, including delayed labels and publication times. Then compare random, grouped and chronological splits to separate repeated entities from time drift. Compare class mix, missingness and errors across periods. A grouped split tests unseen entities, which may be too pessimistic if deployment mostly involves returning users.'],
        code: `# First eight days of 2005. Returns in percentage points.
yesterday = [-.134, -.812, -1.167, -.363, .351, -.143, .342, -.610]
today = [-.812, -1.167, -.363, .351, -.143, .342, -.610, .398]
actual = [r > 0 for r in today]
guess = [r > 0 for r in yesterday]
print(sum(a == g for a, g in zip(actual, guess)), "of", len(actual))`
      }
    ]
  },
  {
    title: 'Choosing and testing a model',
    summary: 'Compare models fairly, count the mistakes that matter and decide whether a change actually helps people.',
    lessons: [
      {
        id: 'cross-validation-and-tuning',
        title: 'Compare models on the same folds',
        intro: 'Did a new model win, or did it get easier questions?',
        story: 'Set aside a final test set. Divide 250 remaining examples into five groups called folds. Fit on 200 and score the other 50, rotating until each group has had a turn. Model A scores 86%, 90%, 94%, 84% and 96%. Model B scores 88%, 90%, 92%, 86% and 94% on those same groups. Both average 90%. A win on the last fold alone would be misleading.',
        steps: [
          'Choose the score and candidate settings in advance. Reuse the same splits for every candidate.',
          'Inside each fold, fit the entire pipeline, including imputation and scaling, on the four training groups.',
          'Compare the average and paired fold differences. Choose a configuration, refit on all 250 examples and check the reserved test set once.'
        ],
        math: 'For K folds with scores s₁ through sₖ, the mean score is Σsᵢ / K. Here A predicts 43 + 45 + 47 + 42 + 48 = 225 of 250 correctly. Equal fold sizes make the mean accuracy equal to the pooled accuracy. For unequal sizes, weight each accuracy by its row count to recover the pooled result.',
        watch: 'Trying hundreds of settings can overfit the fold scores. Compare the selected pipeline on untouched data or use nested validation, where each outer split evaluates the full inner search. This costs many extra fits. Training sets overlap, so the spread across folds is a poor substitute for a confidence interval.',
        lab: 'trees.html#folds',
        task: 'Open “Compare with five-fold validation” and “Inspect individual folds”. Find a fold on which the highest-mean method loses or ties. If it wins every fold, compare its smallest and largest margins.',
        hints: ["Each setting needs its own five fits. Count the combinations before the final refit.", "You counted every validation fit. What model will you train once the winner is known?", ""],
        quiz: ['You compare 12 settings across five folds and refit the winner once. How many fits are needed, assuming one fit per setting per fold?', '17', '60', '61', 2, 'The search takes 12 × 5 = 60 fits. Training the selected configuration on all development rows adds one.'],
        interview: ['How would you tune a forecast that runs every Monday for the next seven days?', 'I would reproduce Monday prediction times with expanding or sliding training windows and score each following week. Each fit uses only labels and forecasts actually available that Monday, with a gap where reporting is delayed. I would compare settings on the same dates and include holidays and other difficult weeks. A final later period estimates performance after selection, and retraining frequency should match production.'],
        code: `from statistics import mean, pstdev

a = [86, 90, 94, 84, 96]
b = [88, 90, 92, 86, 94]
for scores in (a, b):
    print(mean(scores), round(pstdev(scores), 2))
print([x - y for x, y in zip(a, b)])`
      },
      {
        id: 'bias-variance-and-learning-curves',
        title: 'Would more examples help?',
        intro: 'A model nearly memorizes its training data. What would you expect it to do on a new day?',
        story: 'At one temperature, the true average demand is 10 liters. Imagine three equally likely training samples. A flexible model predicts 6, 10 or 14 liters depending on the sample. A simpler model always predicts 8. The flexible model is right on average, yet its squared misses from 10 average 10.67. The simpler model misses by 2 every time, for a squared miss of 4.',
        steps: [
          'Make a learning curve by fitting the same model on progressively larger training samples. Keep the validation examples fixed.',
          'If training error is low and validation error is high but falling, try more representative data or reduce model flexibility.',
          'If both errors remain high and close, compare richer features and a more flexible model. Also check label noise and whether training finished.'
        ],
        math: 'At a fixed input, expected squared prediction error = bias² + variance + noise variance. Bias is average prediction minus the true conditional mean. Variance measures how predictions change across training samples. For the flexible model, bias = 0 and variance = (16 + 0 + 16) / 3. If future demand adds independent noise with variance 1, total errors are about 11.67 and 5 liters² respectively.',
        watch: 'A curve across tree depths measures complexity, while a learning curve changes training size. Keep one variable fixed when testing the other. Repeat with several samples before paying for more labels. More examples from the wrong population may leave the gap intact.',
        lab: 'trees.html#guide-2',
        task: 'Set Maximum depth to 1, then 5, then 7. Write down training and test accuracy at each depth. Which change helps training more than testing? Identify what you would vary next to build a learning curve.',
        hints: ["", "The bias is in the original units. Square it before combining it with the variances.", "Variance and noise variance already have squared units. Only the bias needs squaring."],
        quiz: ['A model has bias 2, prediction variance 3 and noise variance 1. What is its expected squared error?', '8', '6', '14', 0, 'Square the bias only. The other terms are already variances, so the total is 2² + 3 + 1 = 8.'],
        interview: ['A learning curve plateaus far below the product target. What evidence would justify another labeling round?', 'I would check whether the training metric is also poor and compare a richer model under the same split. I would audit ambiguous labels and look for missing signals by segment. A flat overall curve can hide a group that still improves with sample size. I would run a small targeted labeling trial and measure marginal benefit on a representative, reserved set before scaling it up.']
      },
      {
        id: 'regression-metrics',
        title: 'How costly is a big miss?',
        intro: 'Would you rather make one large forecasting mistake or three smaller ones?',
        story: 'A shop sells 2, 4 and 6 boxes on three days. Forecast A gives 2, 4 and 10. Forecast B gives 4, 6 and 8. A has the smaller mean absolute error, 4/3 versus 2 boxes. But its root mean squared error is √(16/3) ≈ 2.31 boxes, compared with 2 for B. Squaring makes one large miss matter more.',
        steps: [
          'Subtract the actual value from each prediction. Keep the signs to detect consistent overprediction.',
          'For MAE, average the absolute misses. For RMSE, average the squared misses and take the square root at the end.',
          'Compare with a simple forecast on the same days. Choose the score that best reflects the real cost of mistakes.'
        ],
        math: 'For n rows, write eᵢ = prediction − actual. MAE = Σ|eᵢ| / n and RMSE = √(Σeᵢ² / n). R² = 1 − Σeᵢ² / Σ(yᵢ − ȳ)², where yᵢ is actual demand and ȳ its evaluation-set mean. Here the denominator is 8, so A has R² = −1 and B has R² = −0.5. Both lose to the constant 4 on these days.',
        watch: 'The evaluation mean is known only afterward. Compare with an operational baseline such as the previous week’s sales too. R² has a zero denominator when actual values are constant. Percentage errors also break down at zero sales. For uneven costs, score overorders and shortages separately.',
        lab: 'regression.html#guide-4',
        task: 'Compare “Straight line” and “Curve”. Select a hollow dot and look at its gap under both fits. Does a smaller test RMSE guarantee a smaller miss on every day?',
        hints: ["Both errors get the same weight in MAE. In RMSE, square each error before taking their average.", "", "Average the absolute errors for MAE. For RMSE take the square root of your mean squared error."],
        quiz: ['Two misses are 0 and 6 boxes. Which pair gives MAE and RMSE?', '3 and 3', '3 and about 4.24', '6 and 18', 1, 'MAE is (0 + 6) / 2 = 3. RMSE is √((0 + 36) / 2) = √18 ≈ 4.24.'],
        interview: ['Each unsold box costs $1 and each unmet order costs $4. What demand forecast would you optimize?', 'With linear costs and no other constraints, I would target the conditional 80th percentile because the shortage cost share is 4 / (4 + 1). I would fit a quantile model and compare realized costs against current ordering on future dates. Recorded sales understate demand when stock runs out, so I would estimate lost orders or model censoring. Shared storage constraints would require a joint allocation step.'],
        code: `from statistics import mean
from math import sqrt

actual = [2, 4, 6]
baseline = sum((y - mean(actual))**2 for y in actual)
for forecast in ([2, 4, 10], [4, 6, 8]):
    errors = [p - y for p, y in zip(forecast, actual)]
    squares = sum(e**2 for e in errors)
    print(mean(map(abs, errors)), sqrt(squares / len(errors)),
          1 - squares / baseline)`
      },
      {
        id: 'thresholds-roc-and-precision-recall',
        title: 'When should the alarm sound?',
        intro: 'Would you accept three more false alarms to catch two more cracks?',
        story: 'Among 200 gems there are 10 cracks. Requiring 7 votes catches 8 cracks and flags 8 good gems. Requiring 4 catches all 10 but flags 11 good ones. Accuracy falls from 95% to 94.5%. Yet if a missed crack costs $10 and a false alarm costs $1, the cost falls from $28 to $11.',
        steps: [
          'At each cutoff, count true positives (TP), false positives (FP), true negatives (TN) and false negatives (FN). Here a positive is a crack alarm.',
          'Plot recall against the false positive rate for an ROC curve. Plot precision against recall for a precision–recall curve. Each cutoff gives a point.',
          'Estimate cost and review workload at feasible cutoffs on validation data. Lock the choice before measuring it on new gems.'
        ],
        math: 'Recall = TP / (TP + FN). Precision = TP / (TP + FP). False positive rate = FP / (FP + TN). Accuracy = (TP + TN) / total. F1 = 2TP / (2TP + FP + FN). At 7 votes recall is 80%, precision 50%, false positive rate 8/190 ≈ 4.2% and F1 = 16/26 ≈ 0.62. At 4 votes recall is 100% and precision is 10/21 ≈ 47.6%.',
        watch: 'A low false positive rate can still flood reviewers when most examples are negative. Inspect precision at your required recall and compare with the positive base rate, 5% here for a random ranking in expectation. ROC area summarizes ranking over cutoffs. It cannot tell you whether 21 daily reviews fit a team with 16 slots.',
        lab: 'validation.html#imbalance',
        task: 'Start checking for cracks at 7 votes, then lower the cutoff to 4. In the confusion matrix, add the two numbers under Flagged at each cutoff. Which setting fits a 16-review limit?',
        hints: ["Four votes gives 11 false alarms. Check the cost per false alarm.", "Count each kind of error separately. The two rules trade different numbers of misses and false alarms.", ""],
        quiz: ['If each missed crack costs $1 and each false alarm costs $2, which rule costs less?', '4 votes, costing $11', 'Both cost $20', '7 votes, costing $18', 2, 'At 7 votes the cost is 2 × $1 + 8 × $2 = $18. At 4 it is 0 × $1 + 11 × $2 = $22.'],
        interview: ['A model has higher ROC area but lower precision among the first 100 alerts. Which would you deploy?', 'For a team that can investigate exactly 100 alerts, I would compare expected benefit at that budget on representative future batches. ROC area can improve because of rankings far below the top 100. I would compare daily precision, severity-weighted benefit and uncertainty across matched days. Labels gathered only for historical alerts can bias the comparison, so I would audit a sample outside the old policy.'],
        code: `# Each row holds the cutoff, true alarms, false alarms and misses.
for cutoff, tp, fp, fn in [(7, 8, 8, 2), (4, 10, 11, 0)]:
    precision = tp / (tp + fp)
    recall = tp / (tp + fn)
    cost = 10 * fn + fp
    print(cutoff, round(precision, 3), recall, tp + fp, cost)`
      },
      {
        id: 'probability-calibration',
        title: 'Can you trust an 80% score?',
        intro: 'If ten orders each have an 80% chance of arriving late, how many should you expect to be late?',
        story: 'The expected count is 8. Suppose 6 are late. This group has a 60% observed rate, 20 percentage points below the prediction. That is a clue to check overconfidence. Ten orders alone are weak evidence. A calibrated model should see about 80% late across many comparable orders assigned 80%.',
        steps: [
          'Collect predicted probabilities on rows the model did not train on. Group similar probabilities into bins and record the count in each bin.',
          'Compare each bin’s average probability with its observed event rate. In a reliability plot, well-calibrated bins lie near the diagonal.',
          'If the mismatch persists, fit a calibration mapping on separate predictions. Check it on untouched data and across important groups.'
        ],
        math: 'The Brier score is Σ(pᵢ − yᵢ)² / n. The forecast pᵢ is between 0 and 1, the outcome yᵢ is 1 for late and 0 otherwise, and n counts orders. Here (6 × 0.2² + 4 × 0.8²) / 10 = 0.28. Always predicting 0.6 on this group scores 0.24, but that rate came from seeing the answers.',
        watch: 'A constant forecast equal to the population event rate can be calibrated and still rank every case equally. Check ranking as well as reliability. Brier score reflects both calibration and how informative predictions are. Small bins reveal detail but make random swings look like systematic errors.',
        lab: 'classification.html#guide-1',
        task: 'Choose the left and right examples, then tap near the boundary. Record a B score near 0.5 and one above it. What additional outcomes would you need to test whether a score near 0.8 means 8 in 10?',
        hints: ["", "Squaring positive scores preserves their order. Calculate 0.8 × 0.8 rather than dividing by two.", "Rank depends on order. Calibration depends on the actual scores. Is 0.8 × 0.8 still 0.8?"],
        quiz: ['Every score is squared, with no rounding. What happens to the ranking and a score of 0.8?', 'The ranking stays the same and the score becomes 0.64', 'The ranking reverses and the score becomes 0.4', 'The ranking and probabilities both stay unchanged', 0, 'Squaring increases strictly across 0 to 1, so all orderings and ties remain. But 0.8² = 0.64. The same ranking can give quite different risk estimates.'],
        interview: ['Would you use a sigmoid or isotonic calibration for a small dataset?', 'I would begin with a simple sigmoid mapping if the observed distortion is smooth and roughly sigmoid-shaped on the chosen score scale. Isotonic regression learns a flexible nondecreasing mapping but can overfit sparse regions and introduce ties. I would train the mapping on held-out or out-of-fold scores and compare reliability, log loss and decision cost on later data. I would also monitor changes in prevalence after launch.']
      },
      {
        id: 'randomized-experiments',
        title: 'Can you trust the experiment logs?',
        intro: 'A new ranking seems to win until you count the people missing from its report. Where did they go?',
        story: 'An assignment log shows 1,100 visitors in each group. The reporting table has all 1,100 old-page visitors but only 900 new-page visitors. It records 88 and 90 visitors who clicked. The dashboard says 8% versus 10%. The missing 200 may be people whose new page failed to load, precisely the people most likely to have a bad experience.',
        steps: [
          'Before launch, define the population, assignment unit and outcome window. Save each assignment before either experience can affect logging.',
          'Count unique assigned visitors at each stage from assignment to page load to outcome. Check for duplicate IDs, lost joins and filters that depend on the treatment.',
          'Recover missing outcomes from an independent source. If that fails, show the range of possible results and repair the measurement before deciding.'
        ],
        math: 'Let m be the number of people who clicked among the 200 missing visitors. The new group’s actual click rate is (90 + m) / 1,100. With 0 ≤ m ≤ 200 it ranges from 8.18% to 26.36%. The old rate is 88 / 1,100 = 8%. These bounds describe uncertainty about missing records, separate from random sampling error.',
        watch: 'Filtering to pages that loaded can remove a real treatment failure. Compare reporting coverage by group, device, version and day. Treat an absent click as zero only if another record confirms that no click occurred. A clean assignment split can coexist with broken outcome logging.',
        lab: 'classification.html#guide-4',
        task: 'Choose 1 neighbor. Inspect a hollow dot marked as a mistake. Write down the test accuracy. If the report silently dropped every wrong guess, what accuracy would remain? Switch to 7 neighbors and compare on the original full set.',
        hints: ["That rate uses the incomplete log. Include all assigned visitors in the denominator.", "", "The nine new clicks belong to the 200 missing visitors. Add both the clicks and the people before dividing."],
        quiz: ['An independent log confirms that 9 of the 200 missing visitors clicked. What is the corrected new-page click rate?', '10%', '9%', '11%', 1, 'There were 90 + 9 = 99 visitors who clicked out of 1,100 assigned. The corrected rate is 9%, one percentage point above the old page.'],
        interview: ['The intended split is 50–50, but the analysis table is 55–45. Would reweighting the table solve it?', 'I would first compare unique IDs in the assignment service with the analysis rows and localize where the imbalance appears. A chance imbalance at assignment and selective disappearance after assignment are different problems. Weights that restore the group totals cannot recover unobserved outcomes when disappearance depends on the experience. I would reconstruct the assigned population, investigate logging and eligibility, then rerun the experiment if the lost data cannot support a reliable decision.'],
        code: `assigned = 1100
reported = 900
confirmed_clicks = 90
for extra in [0, 9, assigned - reported]:
    rate = (confirmed_clicks + extra) / assigned
    print(extra, round(100 * rate, 2), "%")`
      }
    ]
  }
]
