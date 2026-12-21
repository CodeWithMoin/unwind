// Two course modules. The small worked examples are independent of the lab data.
module.exports = [
  {
    title: 'From a question to a dataset',
    summary: 'Decide what to predict, find out who the data represents and build a fair test before fitting a model.',
    lessons: [
      {
        id: 'frame-the-problem',
        title: 'What should the model learn?',
        intro: 'We know what three 72-year-olds earned. For a fourth, can we guess their pay? Can we tell if it exceeds $100k?',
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
        aim:'Add a third center', task: 'Now remove the target entirely. In the clustering lab, each dot has two measurements and no answer. Change the number of centers from 2 to 3. Which points move into the new group?',
        hints: ["A yes tells you the cutoff was crossed. Could it distinguish $101k from $189k?", "", "A cluster gives a group name. Your answer needs a dollar amount."],
        quiz: ['You need to predict how many dollars someone earns above $100k, with zero for anyone below it. What kind of target is that?', 'A yes or no label', 'A number, so use regression', 'A cluster identity', 1, 'Someone earning $189k is $89k over the cutoff. A yes label loses the amount. The target can be zero and still be numeric.'],
        interview: ['In ISL’s Wage data, three 72-year-olds earned about $88k, $93k and $189k. Should I use their average to predict whether another earns over $100k?', 'The mean is about $123k, but only one of the three wages clears $100k. With equally costly mistakes, the majority vote says no. Regression can estimate a mean wage. For this classification task I want the probability of crossing $100k. I would use more than three workers, set a probability threshold based on the costs of both mistakes and test on unseen workers.'],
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
        aim:'Move the far car', task: 'Try the same idea with a fitted line. Change the extra car’s mileage. Watch the prediction at 173 hp. What makes one unusual car influential?',
        hints: ["The mean shares out the extra pay. Now sort the three wages and check who is still in the middle.", "Only the highest value changed. Which worker sets the median?", ""],
        quiz: ['Raise the highest wage from $189k to $219k. What changes?', 'The mean and median both rise by $10k','The median rises by $30k','The mean rises by $10k and the median stays at $93k',2,'The total grows by $30k. Splitting the extra amount three ways adds $10k each. The order stays the same.'],
        interview: ['The rounded Wage observations at age 72 are $88k, $93k and $189k. Which single number would you predict for the next worker?', 'I would ask how errors are charged. The median of $93k minimizes total absolute error. The mean of about $123k minimizes squared error. Both are unstable with three observations. I would compare them on held-out workers and check whether pooling nearby ages helps.'],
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
        aim:'Find 8 true alarms', task: 'Choose “Check for cracks”. Above the grid select “10 cracks”, then “16 alarms”. The same 8 gems count as hits twice. Why are the percentages different? Check the confusion matrix below.',
        hints: ["", "You divided by all defaults. That answers the recall question. Which cards actually triggered alerts?", "Those 10 alerts were false. Precision counts the correct alerts in the numerator."],
        quiz: ['At 50% the model catches 24 of 79 defaults and makes 10 false alarms. Which fraction measures precision?', '24 / 34', '24 / 79', '10 / 34', 0, 'There are 24 + 10 = 34 alerts. Of those, 24 are correct. Dividing by all 79 defaults would measure recall.'],
        interview: ['A smaller share of our credit card alerts now corresponds to confirmed defaults. Precision fell. Should we retrain?', 'I would label a representative sample that includes unflagged cards. At a fixed threshold I would compare the base rate, recall and false positive rate over time and by segment. If only the base rate fell, Bayes’ rule predicts a drop in precision even with stable detection rates. I would check label delays, score calibration, ranking and error costs before changing the model.'],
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
        aim:'Compare two folds', task: 'Choose Fold 1, then Fold 5. Compare the counts of A and B held out each time. Even if these shares are similar, could the scores reveal a group missing from every fold?',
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
        aim:'Change the units', task: 'Under “Raw units”, drag Cloudiness scale between its endpoints and record accuracy. Repeat under “Standard units”. Explain why the second set of guesses stays fixed.',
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
        story: 'In the 2005 rows of ISL’s Smarket data, every day labeled Up has a positive return. Suppose we must guess before the opening bell. Yesterday’s return is available. Today’s final return arrives after the close. Giving it to a model leaks the answer, even if all the rows came from a separate test year.',
        steps: [
          'Set the prediction time first. For day 4, the last known return was −0.363%. Copying its sign gives Down.',
          'Wait for the close. The return was +0.351%, so Up is the answer. The valid guess missed. A rule that reads today’s final return is just restating the label.',
          'Train on earlier dates and tune on a later validation window. Rebuild every input as it was known at prediction time. Freeze the rule and check it on an untouched future period.'
        ],
        math: 'Let rₜ be today’s final return. For these 252 days, the target yₜ equals 1 if rₜ > 0 and 0 otherwise. Using rₜ as the input reproduces yₜ by definition. Using yesterday’s sign instead gets 112/252 ≈ 44.4% in 2005. The simple always-Up baseline gets 141/252 ≈ 56%. These are fixed rules, without fitted parameters.',
        watch: 'A time split alone cannot repair a column that contains the answer. Check when each input was available, including publication delays and later corrections. If labels take 30 days to settle, allow that full window before training. Calling pending cases negative creates another error, incomplete labels.',
        companion: ['isl-testing-on-future-days.html','Test a fitted model on the same 252 days in ISL Chapter 1'],
        lab: 'validation.html#leakage',
        aim:'Hide the report', task: 'Compare “With report” and “Without report” at 7 similar gems. Count the new mistakes. Lock the rule without the report and explain why these last 200 gems must stay separate.',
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
        id:'cross-validation-and-tuning',title:'Compare models on the same folds',
        intro:'If a line beats a curve on one group of cars, would you pick it for the next car?',
        story:'In Auto, predict miles per gallon from horsepower. Hide 196 cars for later. Split the other 196 into four equal groups, called folds. Give the line and the curve exactly the same practice cars and exactly the same exam cars.',
        companion:['isl-cross-validation.html','Trace individual car votes during cross-validation in ISL Chapter 5'],
        steps:[
          'Choose split B. At fold 1 both models fit on groups 2, 3 and 4. Score on group 1 only. Each cell is the average squared miss across 49 unseen cars. Lower is better.',
          'Move to fold 2. Train both models again from scratch, now leaving group 2 out. The line wins that round. The curve still leads when both rounds count.',
          'Finish all four. Each car has been scored once by a model that left it out. Choose the rule using these scores, refit it on all 196 practice cars and use the untouched half once for the final check.'
        ],
        math:'Each fit uses 147 cars. If y is actual mpg and ŷ is the prediction, a fold score is the sum of (y − ŷ)² divided by 49. In split B the line scores 29.70, 19.87, 32.01 and 28.54. The mean is 27.53 mpg² versus 23.31 for the quadratic curve. Equal fold sizes let us average directly. For unequal sizes, weight by the number of held-out rows to give every car equal influence.',
        watch:'Tuning on the final test would make its score optimistic. Choose one split in advance. The three options here illustrate sensitivity to the split. They overlap and cannot serve as three independent tests. Fit preprocessing separately inside each training fold.',
        lab:'trees.html#folds',
        aim:'Find a losing fold', task:'Choose each fold in turn. Find a fold on which the highest-mean method loses or ties. If it wins every fold, compare its smallest and largest margins.',
        hints:['This counts just one round. Ask how often each of the four groups is held back.','','All four groups take a turn being held back. A single fit never sees the group it grades.'],
        quiz:['Across all four rounds, how often does one practice car train the line and how often is it scored?','Train once and score once','Train three times and score once','Train four times and score once',1,'It trains the line while each of the other three groups is out. It is scored only when its own group is out.'],
        interview:['What if you must tune a model and estimate its performance without a separate test set?','Use nested validation. Inside each outer training fold, select settings by inner cross-validation. Refit that choice on all outer training rows, then score on its untouched outer fold. Pool the outer predictions to evaluate the selection procedure. Use group or forward splits at both levels when people repeat or the task predicts the future.'],
        code:`# The four pairs of mean squared errors from split B.
pairs = [(29.7006,20.0853),(19.8662,22.0702),
         (32.0120,26.7064),(28.5364,24.3706)]
for n in range(1,5):
    line,curve = zip(*pairs[:n])
    print(n,round(sum(line)/n,2),round(sum(curve)/n,2))`
      },
      {
        id:'bias-variance-and-learning-curves',title:'Would more examples help?',
        intro:'A prediction can miss because it aims too low, changes with each sample or faces real variation. Which part shrinks with more data?',
        story:'The three Auto cars with 112 horsepower get 18, 19 and 22 mpg. For this experiment imagine drawing one of those three values with equal chance, putting it back and drawing again. We can work out the exact average error on a fresh draw because we know all three possibilities.',
        companion:['isl-bias-variance-and-noise.html','See the distribution of predictions in ISL Chapter 2'],
        steps:[
          'Choose None. The model ignores all draws and always predicts 19. Its guesses never wobble, but they aim below the true mean of 19.67. That systematic gap is bias.',
          'Choose All. Now predict the mean of the training draws. With one draw, the guess can be 18 or 22. With 30 draws it usually lands closer to 19.67. That shrinking wobble is fit variance.',
          'Choose Half to average the fixed guess and the sample mean. It wobbles less but keeps some bias. The red line stays put. Even knowing the mean cannot tell you which car comes next.'
        ],
        math:'The three values have mean 59 / 3 and variance 26 / 9 ≈ 2.89. This variance is our noise floor. With n independent draws, the sample mean has variance (26 / 9) / n. Multiplying it by a weight w multiplies its variance by w². At Half and 10 draws, expected squared error is 0.111 squared bias + 0.072 fit variance + 2.889 noise ≈ 3.072 mpg².',
        watch:'This is a controlled simulation based on three cars. The graph averages over every possible sample. A real learning curve uses repeated fits at several training sizes with a common evaluation set. One training and test score cannot tell you the exact bias and variance.',
        lab:'trees.html#guide-2',
        aim:'Change tree depth', task:'Set Maximum depth to 1, then 5, then 7. Compare training and test accuracy. You changed model complexity. What would you keep fixed and what would you change to study training size?',
        hints:['More examples help estimate the mean, but the next car still has three possible readings.','The value 19 is a fixed guess. Check the units of the vertical axis.',''],
        quiz:['With All and a huge training sample, what squared error should you expect on a fresh draw?','Zero','19 mpg²','About 2.89 mpg²',2,'The sample mean approaches the true mean. The next draw can still differ from that mean, leaving its variance as the limit.'],
        interview:['Training and validation errors are both high and flat. Would you collect more labels?','Compare with a stronger model using the same split and inspect labels and missing features. Check the curve by subgroup because the average can hide a data shortage. Estimate the value of another labeling round using a small targeted trial and a separate evaluation set.'],
        code:`values = [18,19,22]
mu = sum(values)/len(values)
noise = sum((x-mu)**2 for x in values)/len(values)
for n in [1,10,30]:
    for w in [0,.5,1]:
        bias = (1-w)*(19-mu)
        risk = bias**2 + w**2*noise/n + noise
        print(n,w,round(risk,3))`
      },
      {
        id:'regression-metrics',title:'How costly is a big miss?',
        intro:'You have one fuel economy guess for three cars. Does the best guess depend on how you keep score?',
        story:'Keep the same three 112 horsepower cars. This time score a single guess against their actual mileages, 18, 19 and 22 mpg. The black gaps show how far the guess is from each reading. A long gap matters especially much when you square it.',
        companion:['isl-validation-split.html','Score a fitted mileage model on hidden cars in ISL Chapter 5'],
        steps:[
          'Guess 19. The misses are 1, 0 and 3. Ignore their signs and average them. That gives mean absolute error (MAE) of 1.33 mpg.',
          'Square those same misses. The largest contributes 9 out of 10 squared units. Average the three squares and take the square root to return to mpg. Root mean squared error (RMSE) is 1.83 mpg.',
          'Move to 19.7. The first two misses grow but the largest shrinks. MAE rises to 1.57 while RMSE falls to 1.70. Which score matches the harm you are trying to avoid?'
        ],
        math:'For errors eᵢ = yᵢ − ŷᵢ, MAE = Σ|eᵢ| / n and RMSE = √(Σeᵢ² / n). With one constant prediction, a median minimizes MAE and the mean minimizes RMSE. Here the median is 19. The mean is 59 / 3, so 19.7 is the closest slider setting.',
        watch:'Optimizing a guess on three known answers illustrates the loss. For model comparison, score on the same unseen rows. Check the worst misses and switch to Direction. Guess 17 mpg. All three errors are positive because every actual value exceeds 17. MAE and RMSE alone cannot tell you which way you missed.',
        lab:'regression.html#guide-4',
        aim:'Compare one miss', task:'Compare “Straight line” and “Curve”. Select a hollow dot and look at its gap under both fits. Does a smaller test RMSE guarantee a smaller miss at every point?',
        hints:['','This is the sum of the squares. Divide by three and take the square root.','This averages the absolute misses. RMSE squares each one before averaging.'],
        quiz:['Predict 20 mpg for every car. What is the RMSE for misses of 2, 1 and 2?','About 1.73 mpg','9 mpg','About 1.67 mpg',0,'The average square is (4 + 1 + 4) / 3 = 3. Its square root is about 1.73 mpg.'],
        interview:['How would you choose an error metric before launching a fuel estimator?','Ask how a one-mpg miss affects the decision and whether a three-mpg miss costs three times or much more. Compare MAE and RMSE against a baseline by vehicle class. If overstating fuel economy hurts more, score the two directions separately and consider an asymmetric loss. For a range estimate also check how often the true value lands inside and how wide the range is.'],
        code:`from math import sqrt
for guess in [19,59/3,19.7,20]:
    gaps = [abs(y-guess) for y in (18,19,22)]
    mae = sum(gaps)/3
    rmse = sqrt(sum(g*g for g in gaps)/3)
    print(round(guess,3),round(mae,3),round(rmse,3))`
      },
      {
        id:'thresholds-roc-and-precision-recall',title:'When should the alarm sound?',
        intro:'You could get 96% accuracy by sending zero alerts. What would that miss?',
        story:'A logistic model used 8,000 simulated cards from Default to learn how balances relate to default. It scores 2,000 other cards. Just 79 default. An alert means the score meets your cutoff. Changing the cutoff changes who gets reviewed, while the model stays fixed.',
        companion:['isl-decision-thresholds.html','Check the same 2,000 cards in ISL Chapter 4'],
        steps:[
          'At 100% there are no alerts. All 79 defaults slip through. Recall is zero. Precision asks what fraction of alerts were right, so it has no value when there are no alerts.',
          'Try 50%. The model finds 24 defaults among 34 alerts. Lower the cutoff to 20%. Now it finds 49 among 104 alerts. Recall rises and precision falls. Each red dot follows the same decision on a different chart.',
          'Switch the cost per miss from 5 to 1. The predictions stay the same. A miss now costs as little as a false alarm. Compare 20% and 50% again. Which rule would a team with room for 40 reviews be able to use?'
        ],
        math:'At 20%, 49 true positives and 55 false positives trigger alerts. There are 30 misses and 1,866 correct negatives. Recall = 49 / 79, precision = 49 / 104 and false positive rate = 55 / 1,921. A receiver operating characteristic (ROC) plot puts recall against false positive rate. A precision–recall plot puts precision against recall. The grey guides show random ranking. Here we connect only the cutoffs sampled every five percentage points.',
        watch:'A 2.9% false alarm rate still means 55 false alarms. The negative class is large. Check precision, missed cases, staffing and cost on validation records. Lock your choice before measuring on a fresh sample. The simplified costs here are teaching units.',
        lab:'validation.html#imbalance',
        aim:'Count the reviews', task:'In the lab, the rare events are cracks. Compare 7 and 4 votes. Add true and false alarms to count reviews. Which setting fits a 16-review limit?',
        hints:['The new rule finds more defaults, but the number of alerts also changes. Check the review limit.','Count the true alerts and false alarms together at each cutoff.',''],
        quiz:['The team can review only 40 alerts. The 20% rule sends 104, the 50% rule sends 34. What is feasible without queuing?','Only the 20% rule','Both rules','Only the 50% rule',2,'The 50% rule fits the budget. You might also rank the scores and evaluate the top 40 to use the remaining capacity.'],
        interview:['A model has higher ROC area but lower precision in the first 100 alerts. Which would you deploy?','For a fixed queue, compare precision and recall at 100 on the same future-like cases. If harms vary, estimate avoided loss and review time per case. Check uncertainty, prevalence shifts and important subgroups. ROC area averages ranking across cutoffs the team may never use.'],
        code:`for cutoff,tp,fp,fn in [(50,24,10,55),(20,49,55,30),(100,0,0,79)]:
    alerts = tp+fp
    precision = tp/alerts if alerts else None
    print(cutoff,precision,tp/79,fp/1921)
    for cost in [1,5]:
        print("penalty",cost*fn+fp,"fits queue",alerts<=40)`
      },
      {
        id:'probability-calibration',title:'Can you trust an 80% score?',
        intro:'Four cards got high scores. All four defaulted. Does that prove the model was too cautious?',
        story:'Keep the same 2,000 simulated cards. This time we care about what a probability means. Among many cases scored near 80%, a well-calibrated model should see about 80 defaults per 100 cases. Small groups can easily land above or below that rate.',
        companion:['isl-logistic-regression.html','See how balance becomes a probability in ISL Chapter 4'],
        steps:[
          'Slide to 80% to group scores from 80% up to 90%. Only four cards qualify. Their probabilities add to 3.36 expected defaults. The average prediction is 84.1%.',
          'All four actually defaulted. The red dot is above the diagonal. If just one outcome changed, the observed rate would be 75% and the dot would fall below it.',
          'Try the 10% group. Now 61 cards contribute. Compare the 14.6% average score with 9 / 61, about 14.8%. Look for a consistent pattern across groups before changing the model.'
        ],
        math:'Write pᵢ for a card’s prediction and yᵢ for its outcome, 1 for default and 0 otherwise. In each group the horizontal coordinate is the mean pᵢ and the vertical coordinate is the mean yᵢ. The Brier score averages (pᵢ − yᵢ)² over cards. A prediction of 0.8 costs 0.04 for a default and 0.64 otherwise. Smaller is better. The plot shows the score for the selected group. Across all 2,000 cards it is about 0.0251.',
        watch:'A low Brier score can reflect easy cases. Compare models on the same rows. A constant forecast of the event rate could match the overall fraction perfectly while ranking every case equally. Inspect both calibration and ranking. Group boundaries can hide differences inside a group.',
        lab:'classification.html#guide-1',
        aim:'Find a 50% score', task:'Tap near the boundary. Find a class B score close to 0.5. Which outcomes would you collect to test whether scores near 0.5 really mean roughly half the cases belong to B?',
        hints:['','The expected count is a sum of probabilities. The actual count is the number of defaults observed.','With just four records, changing one outcome changes the rate by 25 percentage points.'],
        quiz:['What can we say after all four cards in the 80% group defaulted?','The observed rate is higher, with very little data','The model predicted exactly four defaults','All scores near 80% should become 100%',0,'The average prediction was 84.1%. Four observations give a noisy estimate of the underlying event rate. Check more held-out records before adjusting scores.'],
        interview:['Would you use a sigmoid or isotonic calibration for a small dataset?','I would begin with a sigmoid mapping if the distortion is smooth and roughly sigmoid-shaped on the score scale. Isotonic regression learns a flexible nondecreasing mapping but can overfit sparse regions and introduce ties. Fit the adjustment on held-out or out-of-fold scores and check reliability, log loss and decision cost on later data.'],
        code:`# Sum of predicted probabilities, observed defaults and group size.
for expected,hits,n in [(3.3635861,4,4),(8.8888402,9,61)]:
    print("predicted",round(expected/n,4))
    print("observed",round(hits/n,4))
    print("gap in points",round(100*(hits-expected)/n,1))`
      },
      {
        id: 'randomized-experiments',
        title: 'Can you trust the experiment logs?',
        intro: 'A report says clicks rose from 8% to 10%. Where did 200 visitors go?',
        companion:['isl-prediction-and-inference.html','Separate prediction from causation in ISL Chapter 2'],
        story: 'In this illustrative A/B test, an assignment log shows 1,100 visitors in each group. The reporting table has all 1,100 old-page visitors but only 900 new-page visitors. It records 88 and 90 visitors who clicked. The dashboard says 8% versus 10%. The missing 200 may be people whose new page failed to load, precisely the people most likely to have a bad experience.',
        steps: [
          'Before launch, define the population, assignment unit and outcome window. Save each assignment before either experience can affect logging.',
          'Count unique assigned visitors at each stage from assignment to page load to outcome. Check for duplicate IDs, lost joins and filters that depend on the treatment.',
          'Recover missing outcomes from an independent source. If that fails, show the range of possible results and repair the measurement before deciding.'
        ],
        math: 'Let m be the number of people who clicked among the 200 missing visitors. The new group’s actual click rate is (90 + m) / 1,100. With 0 ≤ m ≤ 200 it ranges from 8.18% to 26.36%. The old rate is 88 / 1,100 = 8%. These bounds describe uncertainty about missing records, separate from random sampling error.',
        watch: 'Filtering to pages that loaded can remove a real treatment failure. Compare reporting coverage by group, device, version and day. Treat an absent click as zero only if another record confirms that no click occurred. A clean assignment split can coexist with broken outcome logging.',
        lab: 'classification.html#guide-4',
        aim:'Check missing errors', task: 'Choose 1 neighbor. Inspect a hollow dot marked as a mistake. Write down the test accuracy. If the report silently dropped every wrong guess, what accuracy would remain? Switch to 7 neighbors and compare on the original full set.',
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
