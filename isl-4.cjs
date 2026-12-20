module.exports = {
  title: 'Classification on a delivery route',
  intro: 'Predict late deliveries, sort parcels by destination and decide when a warning is worth sending.',
  lessons: [
    {
      title: 'Fit a probability curve',
      summary: 'A logistic curve keeps probabilities in range and lets each hour multiply the odds of delay.',
      prompt: 'Two of ten parcels were late with no backlog. Eight of ten were late with two hours of backlog. What would a straight line predict after three hours? Fit a logistic curve one step at a time.',
      controls: [['Backlog', 0, 4, 0.25, 3, ' h'], ['Fitting steps', 0, 3, 1, 1]],
      run: function run(hours, steps) {
        const logistic = z => 1 / (1 + Math.exp(-z))
        // With two groups we can fit the two log odds independently.
        function fitLogOdds(late, total) {
          let z = 0
          for (let i = 0; i < steps; i++) {
            const p = logistic(z)
            const score = late - total * p
            const information = total * p * (1 - p)
            z += score / information
          }
          return z
        }
        const intercept = fitLogOdds(2, 10)
        const slope = (fitLogOdds(8, 10) - intercept) / 2
        const risk = x => 100 * logistic(intercept + slope * x)
        const line = x => 20 + 30 * x
        const curve = Array.from({ length: 41 }, (_, i) => [i / 10, risk(i / 10)])
        return {
          bars: [['Linear %', line(hours)], ['Logistic %', risk(hours)]],
          result: 'At ' + hours + ' h, the line gives ' + line(hours).toFixed(1) +
            '% and the logistic fit gives ' + risk(hours).toFixed(1) +
            '%. After ' + steps + ' fitting ' + (steps === 1 ? 'step' : 'steps') +
            ', each extra hour multiplies the fitted odds by ' + Math.exp(slope).toFixed(3) + '.',
          plot: { x: 'Backlog hours', y: 'Late %', series: [
            { name: 'Logistic', type: 'line', points: curve },
            { name: 'Linear', type: 'line', points: [[0, line(0)], [4, line(4)]] },
            { name: 'Observed', type: 'dots', points: [[0, 20], [2, 80]] }
          ] }
        }
      },
      idea: 'Code late as one and on time as zero. Their average estimates the probability p of being late. A straight line through the two averages can leave the range from zero to one. Logistic regression fits a line to the natural logarithm of the odds, p/(1 − p). Converting back gives a bounded probability. We choose the coefficients that make the observed sequence of labels most probable, a method called maximum likelihood.',
      derive: [
        'For a group with r late out of n independent parcels, the likelihood of those labels is pʳ × (1 − p)^(n − r). Write z = ln[p/(1 − p)]. Solving gives p = 1/(1 + exp(−z)). Taking logs turns the product into r z − n ln(1 + exp(z)).',
        'Differentiating with respect to z gives the slope r − np and second derivative −np(1 − p). Newton’s method follows a local quadratic approximation to its peak by adding (r − np)/(np(1 − p)) to z. For r = 8 and n = 10, starting at zero gives (8 − 5)/2.5 = 1.2.',
        'At the maximum, p = r/n. Log odds are −ln 4 at zero hours and ln 4 at two, so the slope is ln 4 per hour. At three hours the odds are 16 to 1, giving 16/17 ≈ 94.1%. The straight line gives 20% + 3 × 30% = 110%.'
      ],
      pitfall: 'Two freely fitted log odds work here because there are exactly two distinct inputs and two coefficients. With more groups, fit the shared coefficients jointly. If a group here has only late parcels, its fitted log odds diverge. Check for separation and consider a penalty.',
      quiz: ['At the fitted maximum, what does one hour do to a starting probability of 20%?', 'It becomes 80%.', 'It becomes 50%.', 'It increases by four percentage points.', 1, 'The initial odds are 1 to 4. Multiplying them by four gives even odds and probability 1/2. The probability increase depends on its starting value.'],
      related: 'logistic-regression'
    },
    {
      title: 'When express looks slower',
      summary: 'A delivery option can perform better in every kind of weather and still look worse overall.',
      prompt: 'Dispatchers choose express more often in storms. Change the mix of stormy trips. Can express have fewer delays in each weather group yet more delays across all trips?',
      controls: [['Express trips in storms', 10, 90, 10, 90, '%'], ['Standard trips in storms', 10, 90, 10, 10, '%']],
      run: function run(expressStorm, standardStorm) {
        // Each service has 450 trips. Within-weather rates stay fixed.
        function lateCount(stormShare, clearRate, stormRate) {
          const stormy = 450 * stormShare / 100
          return (450 - stormy) * clearRate + stormy * stormRate
        }
        const express = lateCount(expressStorm, 1 / 9, 2 / 3)
        const standard = lateCount(standardStorm, 1 / 5, 4 / 5)
        const odds = count => count / (450 - count)
        const pooled = odds(express) / odds(standard)
        const adjusted = (1 / 8) / (1 / 4)
        return {
          bars: [['Express late %', 100 * express / 450], ['Standard late %', 100 * standard / 450],
            ['Express 50/50 %', 100 * (1 / 9 + 2 / 3) / 2], ['Standard 50/50 %', 50]],
          result: 'In 450 trips per service, express has ' + Math.round(express) + ' delays and standard has ' +
            Math.round(standard) + '. Express multiplies the pooled odds by ' +
            pooled.toFixed(2) + ' and the odds within either weather group by ' + adjusted + '.'
        }
      },
      idea: 'Multiple logistic regression can compare services under the same weather. A coefficient gives the change in log odds for one predictor with the others fixed. Exponentiating gives an odds ratio. Pooling trips mixes two differences, the service and the weather it usually faces. When those differences point in opposite directions, the pooled comparison can reverse. The last two bars give both services an identical mix of clear and stormy trips.',
      derive: [
        'In clear weather standard is late 1/5 of the time, giving odds 1/4. Express is late 1/9 of the time, giving odds 1/8. In storms the probabilities are 4/5 and 2/3, giving odds 4 and 2. In each group express halves the odds.',
        'Let s be 1 for a storm and e be 1 for express, otherwise zero. Standard odds rise from 1/4 to 4 in a storm, a factor of 16. Thus log odds = ln(1/4) + s ln(16) + e ln(1/2). The adjusted express coefficient is about −0.693.',
        'At 90% storms for express and 10% for standard, express has 45/9 + 405 × 2/3 = 275 delays. Standard has 405/5 + 45 × 4/5 = 117. The pooled odds ratio is (275/175)/(117/333) ≈ 4.47, giving a positive coefficient of ln(4.47) ≈ 1.50.'
      ],
      pitfall: 'Adjustment for weather still leaves differences in routes or parcel urgency. Even an equal weather mix need not give the within-weather odds ratio, because converting an average probability to odds is nonlinear. Compare standardized risks for a common customer population.',
      quiz: ['Give each service 50% stormy trips. What is the express delay rate?', '25%', '50%', 'About 38.9%', 2, 'Average the two probabilities, (1/9 + 2/3)/2 = 7/18. Halving the odds in each weather group does not halve the overall probability.'],
      related: 'confounding-and-standardization'
    },
    {
      title: 'Three depots and one distance',
      summary: 'A common destination can win even when another depot is a little closer to the measured distance.',
      prompt: 'The depot code is missing, but the scanner recorded distance traveled. How do the odds of depots A, B and C change when depot B handles more of the traffic?',
      controls: [['Distance', 1, 9, 0.25, 3.5, ' km'], ['Depot B share', 10, 80, 5, 50, '%']],
      run: function run(distance, share) {
        const groups = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
        const names = ['A', 'B', 'C']
        const sum = values => values.reduce((a, b) => a + b, 0)
        const means = groups.map(rows => sum(rows) / rows.length)
        const deviations = groups.flatMap((rows, i) => rows.map(x => (x - means[i]) ** 2))
        const variance = sum(deviations) / (deviations.length - groups.length)
        const b = share / 100
        const priors = [(1 - b) / 2, b, (1 - b) / 2]
        function probabilities(x) {
          const weights = means.map((m, i) => priors[i] * Math.exp(-((x - m) ** 2) / (2 * variance)))
          const total = sum(weights)
          return weights.map(w => 100 * w / total)
        }
        const chances = probabilities(distance)
        const winner = chances.indexOf(Math.max(...chances))
        const grid = Array.from({ length: 65 }, (_, i) => 1 + i / 8)
        return {
          bars: names.map((name, i) => ['Depot ' + name + ' %', chances[i]]),
          result: 'At ' + distance + ' km, depot ' + names[winner] + ' leads with ' +
            chances[winner].toFixed(1) + '% probability. The estimated shared variance is ' +
            variance.toFixed(1) + ' km² and B starts with ' + share + '% of traffic.',
          plot: { x: 'Distance in km', y: 'Probability %', series: names.map((name, i) => ({
            name: 'Depot ' + name, type: 'line', points: grid.map(x => [x, probabilities(x)[i]])
          })) }
        }
      },
      idea: 'A depot name is a category with no numerical order. Fitting a line to arbitrary codes would impose one. Linear discriminant analysis (LDA) instead models how distance varies within each depot using bell curves of equal spread. A prior is the chance of a depot before seeing distance. Bayes’ rule multiplies that prior by the depot’s density at the observed distance and divides by the total across depots. These updated chances are posterior probabilities.',
      derive: [
        'The three samples have means 2, 5 and 8 km. Within each sample the squared deviations sum to 1 + 0 + 1 = 2. Pool all three sums and divide by nine observations minus three fitted means to estimate the shared variance v = 6/6 = 1 km².',
        'For depot k with mean m and prior π, the log weight is ln π − (x − m)²/(2v) up to a shared constant. Expand and drop the shared −x²/(2v). The ranking score becomes xm/v − m²/(2v) + ln π, linear in x. Choose the largest score for equal mistake costs.',
        'At 3.5 km, A and B are equally distant from their means. With priors 25% and 50%, B has twice A’s weight. Setting their scores equal gives a boundary at 3.5 − ln(2)/3 ≈ 3.27 km. B starts winning before the midpoint.'
      ],
      pitfall: 'The training groups have equal sizes by design. For representative sampling, estimate priors with class fractions. If you deliberately sampled each depot equally, use traffic shares instead. Inspect the within-depot spreads before pooling them.',
      quiz: ['At 3.5 km, reduce B’s share to 20%. Which depot wins now?', 'A', 'B', 'C', 0, 'A and B still have equal densities there. A now starts at 40% and B at 20%. C also starts at 40% but its mean is much farther away.'],
      related: 'conditional-probability'
    },
    {
      title: 'When two measurements move together',
      summary: 'A pair of delays can look ordinary separately but become surprising when considered together.',
      prompt: 'One depot often has long loading and driving times together. The other shows no such pattern. Hold loading time one standard unit above average and vary driving time. Can the classifiers disagree?',
      controls: [['Driving time deviation', -3, 3, 0.1, -1], ['Depot B correlation', -0.9, 0.9, 0.1, 0.8]],
      run: function run(driving, correlation) {
        // Each coordinate has variance one. Both depots are equally common.
        const loading = 1
        function score(y, meanLoading, r) {
          const dx = loading - meanLoading
          const determinant = 1 - r * r
          const distanceSquared = (dx * dx - 2 * r * dx * y + y * y) / determinant
          return -0.5 * (Math.log(determinant) + distanceSquared)
        }
        function probability(y, separate) {
          const pooled = correlation / 2
          const a = score(y, -0.5, separate ? 0 : pooled)
          const b = score(y, 0.5, separate ? correlation : pooled)
          return 100 / (1 + Math.exp(a - b))
        }
        const lda = probability(driving, false)
        const qda = probability(driving, true)
        const curve = separate => Array.from({ length: 61 }, (_, i) => {
          const y = (i - 30) / 10
          return [y, probability(y, separate)]
        })
        return {
          bars: [['LDA for B %', lda], ['QDA for B %', qda]],
          result: 'With driving deviation ' + driving + ' and correlation ' + correlation +
            ', LDA gives B ' + lda.toFixed(1) + '% and QDA gives it ' + qda.toFixed(1) +
            '%. ' + ((lda >= 50) === (qda >= 50) ? 'They pick the same depot.' : 'They pick different depots.'),
          plot: { x: 'Driving deviation', y: 'Chance of B %', series: [
            { name: 'LDA', type: 'line', points: curve(false) },
            { name: 'QDA', type: 'line', points: curve(true) },
            { name: 'Selected', type: 'dots', points: [[driving, lda], [driving, qda]] }
          ] }
        }
      },
      idea: 'With two measurements a bell-shaped cloud can tilt. A covariance matrix records each feature’s variance and how the features move together. LDA shares this matrix across classes. Quadratic discriminant analysis (QDA) lets each class have its own. Here the two depots have equal prior chances, average loading deviations of −0.5 and +0.5, average driving deviations of zero and unit variances. Only depot B has adjustable correlation. The graph slices through both clouds at the same loading value.',
      derive: [
        'With unit variances and correlation r, the covariance matrix has rows (1, r) and (r, 1). Its determinant D = 1 − r² measures squared area scaling. Its inverse has rows (1, −r) and (−r, 1), divided by D. This gives squared distance q = (u² − 2ruy + y²)/D for offsets u and y from the class mean.',
        'The Gaussian log score drops shared constants to give −(ln D + q)/2. For LDA the equal-sized groups give pooled r = (0 + 0.8)/2 = 0.4. Common quadratic terms cancel when subtracting the two scores. At loading 1 and driving −1, B’s lead is (1 + 0.4)/(1 − 0.4²) ≈ 1.67. Its probability is 1/(1 + exp(−1.67)) ≈ 84.1%.',
        'QDA keeps both correlations. At the same point q for A is 1.5² + 1 = 3.25. For B it is (0.5² + 0.8 + 1)/0.36 ≈ 5.69. Including ln(0.36) gives B a score difference near −0.71 and probability 32.9%. The quadratic terms survive, so the boundary can bend.'
      ],
      pitfall: 'These are supplied population parameters. In practice each covariance matrix needs p(p + 1)/2 estimates for p inputs. QDA can be unstable with few examples per class. Compare it with pooled LDA and logistic regression, which fits log odds directly without Gaussian input assumptions.',
      quiz: ['What happens when B’s correlation is zero here?', 'QDA must favor A.', 'Both methods give the same probabilities.', 'LDA ignores loading time.', 1, 'Both depots now have the same covariance matrix. Pooling leaves it unchanged, so the two calculations match at every point.'],
      related: 'gaussian-mixtures'
    },
    {
      title: 'Decide when to send a warning',
      summary: 'Lowering the warning threshold catches more late deliveries but can also send more false alarms.',
      prompt: 'A missed delay costs more than an unnecessary alert. Try different warning thresholds on twelve new trips. Which would you choose if a missed delay cost five times as much?',
      controls: [['Warn at or above', 0, 100, 5, 50, '%'], ['Cost per missed delay', 1, 10, 1, 5, ' credits']],
      run: function run(threshold, missCost) {
        // Estimated risk in percent and observed late flag, on later trips.
        const trips = [[95, 1], [85, 0], [72, 1], [64, 0], [52, 0], [44, 1],
          [36, 0], [32, 0], [28, 0], [22, 1], [15, 0], [8, 0]]
        const positives = trips.filter(([risk, late]) => late).length
        const negatives = trips.length - positives
        function counts(cutoff) {
          const alerts = trips.filter(([risk]) => risk >= cutoff)
          const hits = alerts.filter(([risk, late]) => late).length
          return { hits, falseAlarms: alerts.length - hits }
        }
        function point(cutoff) {
          const { hits, falseAlarms } = counts(cutoff)
          return [100 * falseAlarms / negatives, 100 * hits / positives]
        }
        const { hits, falseAlarms } = counts(threshold)
        const missed = positives - hits
        const cost = missed * missCost + falseAlarms
        const cutoffs = [101, ...trips.map(([risk]) => risk).sort((a, b) => b - a)]
        return {
          bars: [['Caught late', hits], ['Missed late', missed],
            ['False alarms', falseAlarms], ['Correctly quiet', negatives - falseAlarms]],
          result: 'At ' + threshold + '%, ' + missed + ' missed delays and ' + falseAlarms +
            ' false alarms cost ' + cost + ' credits. With calibrated probabilities and a miss cost of ' +
            missCost + ', the expected-cost cutoff is ' + (100 / (1 + missCost)).toFixed(1) + '%.',
          plot: { x: 'False alarm %', y: 'Caught late %', series: [
            { name: 'ROC', type: 'line', points: cutoffs.map(point) },
            { name: 'Selected', type: 'dots', points: [point(threshold)] }
          ] }
        }
      },
      idea: 'The four counts form a confusion matrix. Sensitivity measures the share of late trips caught. Specificity measures the share of on-time trips left alone. Sweep the threshold down and plot sensitivity against one minus specificity, the false alarm rate. This traces the receiver operating characteristic (ROC) curve. Its area measures how often a randomly chosen late trip outranks an on-time trip, counting a tie as half. Costs help choose a point on the curve.',
      derive: [
        'At 50%, five trips get alerts. Two are late and three are on time. The other seven contain two missed delays and five correct silences. Sensitivity is 2/4 = 50%, specificity is 5/8 = 62.5% and the plotted point is (37.5%, 50%).',
        'Charge one credit per false alarm, five per missed delay and zero for correct decisions. The 50% rule costs 3 + 5 × 2 = 13 credits. At 20% we catch all four delays and send six false alarms, costing six credits.',
        'For a trip with true late probability p, warning costs 1 − p in expectation while silence costs 5p. Warn if 1 − p ≤ 5p, or p ≥ 1/6 ≈ 16.7%. This targets future average cost. Several nearby cutoffs can produce the same alerts on twelve trips.'
      ],
      pitfall: 'A high ROC area does not guarantee accurate probabilities. Check calibration before applying a cost cutoff. Compare logistic regression, LDA, QDA and a scaled nearest-neighbor vote on the same later trips, choosing settings on earlier data to avoid learning from future labels.',
      quiz: ['At 50%, what fraction of alerts really correspond to late trips?', '2/5', '2/4', '5/8', 0, 'Precision divides the two true alerts by all five alerts. Sensitivity uses all four late trips instead. A useful warning system needs both views.'],
      related: 'thresholds-roc-and-precision-recall'
    }
  ]
}
