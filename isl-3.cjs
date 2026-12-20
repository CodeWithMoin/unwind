module.exports = {
  title: 'Linear regression in a print shop',
  intro: 'Estimate how long a print job will take, how much time to promise a customer and which records deserve a second look.',
  lessons: [
    {
      title: 'Fit a line by least squares',
      summary: 'The best straight line passes through the averages and minimizes the sum of squared misses.',
      prompt: 'Seven banner orders each use a different length of paper. Guess a setup time and a time per meter. How close can you bring your line to the measured times?',
      controls: [['Setup time', 4, 16, 1, 7, ' min'], ['Time per meter', 0, 4, 0.25, 3, ' min/m']],
      run: function run(setup, perMeter) {
        const jobs = [[1, 13], [2, 12], [3, 17], [4, 18], [5, 21], [6, 20], [7, 25]]
        const sum = fn => jobs.reduce((total, [x, y]) => total + fn(x, y), 0)
        const meanX = sum(x => x) / jobs.length
        const meanY = sum((x, y) => y) / jobs.length
        const spread = sum(x => (x - meanX) ** 2)
        const slope = sum((x, y) => (x - meanX) * (y - meanY)) / spread
        const intercept = meanY - slope * meanX
        const rss = (a, b) => sum((x, y) => (y - a - b * x) ** 2)
        const best = rss(intercept, slope)
        const trial = rss(setup, perMeter)
        const total = rss(meanY, 0)
        const line = (a, b) => [[0, a], [7, a + 7 * b]]
        return {
          bars: [['Guess RSS', trial], ['Best RSS', best], ['Mean alone', total]],
          result: 'Your squared misses total ' + trial.toFixed(2) + ' min². The best line starts at ' +
            intercept + ' min, adds ' + slope + ' min/m and explains ' +
            (100 * (1 - best / total)).toFixed(1) + '% of the variation in time.',
          plot: { x: 'Meters', y: 'Minutes', series: [
            { name: 'Orders', type: 'dots', points: jobs },
            { name: 'Your guess', type: 'line', points: line(setup, perMeter) },
            { name: 'Best line', type: 'line', points: line(intercept, slope) }
          ] }
        }
      },
      idea: 'A straight line predicts setup time plus a constant amount per meter. A residual is the observed time minus the prediction, the vertical gap from a dot to the line. Least squares chooses coefficients to minimize the residual sum of squares (RSS). Squaring stops opposite errors from canceling and makes large misses expensive. Compare the fitted line with a horizontal line at the average time to see how much knowing the length helps.',
      derive: [
        'Let x be meters, y be minutes and e = y − a − bx be a residual. A sum of squares cannot improve by a tiny move at its minimum. Set the derivative of Σe² with respect to a to zero. This gives −2Σe = 0, so a = ȳ − b x̄.',
        'The derivative with respect to b gives −2Σxe = 0. Substitute a and use Σ(x − x̄) = 0. Then b = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)² = 56/28 = 2. The means are 4 and 18, so a = 18 − 2 × 4 = 10.',
        'The fitted residuals are 1, −2, 1, 0, 1, −2 and 1. Their squares sum to 12. The mean alone scores 124, so the fraction of variation explained is R² = 1 − 12/124 ≈ 90.3%. For one predictor with an intercept, this equals the squared sample correlation.'
      ],
      pitfall: 'The shortest measured job used one meter. The ten-minute intercept is an extrapolation to zero, so verify setup separately before quoting it as a fixed fee. A high training R² says little about very long jobs.',
      quiz: ['What happens if you keep the fitted slope and raise the intercept by one minute?', 'RSS stays at 12.', 'RSS rises to 19.', 'RSS rises to 26.', 1, 'Each residual becomes e − 1. Expanding the squares adds −2Σe + 7. Fitted residuals sum to zero, leaving seven extra minutes squared.'],
      related: 'linear-regression'
    },
    {
      title: 'A mean time or a deadline?',
      summary: 'One new order is harder to predict than the average time for many similar orders.',
      prompt: 'A customer wants a completion estimate for one banner. How much wider should the range be than an interval for the average? Move away from the usual order length.',
      controls: [['Banner length', 1, 10, 0.5, 4, ' m'], ['Residual scale', 0.5, 2.25, 0.25, 1, '×']],
      run: function run(meters, scale) {
        // Rescale all seven residuals together, preserving the fitted line.
        const residuals = [1, -2, 1, 0, 1, -2, 1].map(e => scale * e)
        const rss = residuals.reduce((sum, e) => sum + e ** 2, 0)
        const n = residuals.length
        const noise = Math.sqrt(rss / (n - 2))
        const critical = 2.57058 // Central 95% of Student's t with 5 degrees of freedom.
        const leverage = x => 1 / n + (x - 4) ** 2 / 28
        const margin = (x, single) => critical * noise * Math.sqrt(leverage(x) + single)
        const mean = 10 + 2 * meters
        const average = margin(meters, 0)
        const individual = margin(meters, 1)
        const interval = d => (mean - d).toFixed(1) + ' to ' + (mean + d).toFixed(1)
        const curve = single => Array.from({ length: 19 }, (_, i) => {
          const x = 1 + i / 2
          return [x, margin(x, single)]
        })
        return {
          bars: [['Mean margin', average], ['One job margin', individual]],
          result: 'At ' + meters + ' m, the 95% confidence interval for mean time is ' +
            interval(average) + ' min. The 95% prediction interval for one order is ' +
            interval(individual) + ' min.',
          plot: { x: 'Meters', y: 'Margin in minutes', series: [
            { name: 'Mean', type: 'line', points: curve(0) },
            { name: 'One job', type: 'line', points: curve(1) },
            { name: 'Selected', type: 'dots', points: [[meters, average], [meters, individual]] }
          ] }
        }
      },
      idea: 'A confidence interval describes uncertainty in the fitted average for jobs of a given length. A prediction interval also allows a single new job to run early or late. Both widen away from the center of the data because the slope is uncertain. A 95% procedure aims to cover its target in 95% of repeated studies under the model. The graph shows the margin added to and subtracted from the fitted time.',
      derive: [
        'The line is 10 + 2x. Estimating two coefficients leaves 7 − 2 = 5 degrees of freedom. At the original scale, residual standard error s = √(12/5) ≈ 1.55 minutes. The slope’s standard error is s/√28 ≈ 0.293 min/m because the squared deviations in length sum to 28.',
        'To test a zero slope, divide the estimated slope by its standard error. The t statistic is 2/0.293 ≈ 6.83. It exceeds 2.571, the two-sided 5% cutoff with five degrees of freedom, so the p-value is below 0.05. The 95% slope interval is 2 ± 2.571 × 0.293, about 1.25 to 2.75 min/m.',
        'At length x the fitted mean has estimated variance s²h, with h = 1/7 + (x − 4)²/28 from uncertainty in the center and slope. An independent job adds variance s². At four meters the margins are 2.571s√(1/7) ≈ 1.51 and 2.571s√(1 + 1/7) ≈ 4.26 minutes.'
      ],
      pitfall: 'These exact t intervals assume independent normal errors with constant variance and a correct line. Check for a widening fan of residuals or runs of late jobs by date. A larger margin alone cannot fix curvature beyond the observed one to seven meters.',
      quiz: ['Double the residual scale while holding the fitted line fixed. What changes?', 'Only the one-job margin doubles.', 'Both margins quadruple.', 'Both margins double.', 2, 'RSS quadruples, so s doubles after the square root. Both margins contain the same factor s, while the slope t statistic halves.'],
      related: 'testing-a-claim'
    },
    {
      title: 'Hold ink use fixed',
      summary: 'When long jobs also use more ink, one slope can pick up both sources of delay.',
      prompt: 'The printer spends one extra minute per meter and three per milliliter of ink. How much time will a model using length alone attribute to each meter?',
      controls: [['Ink trend per meter', -1, 1, 0.1, 1, ' mL/m']],
      run: function run(trend) {
        // These columns are deviations from 10 meters and 5 mL.
        const length = [-3, -3, -1, -1, 1, 1, 3, 3]
        const ink = length.map((x, i) => trend * x + (i % 2 ? 1 : -1))
        const error = [1, -1, -1, 1, -1, 1, 1, -1]
        const time = length.map((x, i) => x + 3 * ink[i] + error[i])
        const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0)
        const slope = (x, y) => dot(x, y) / dot(x, x)
        // Remove the part of length predictable from ink.
        const overlap = slope(ink, length)
        const unique = length.map((x, i) => x - overlap * ink[i])
        const adjusted = slope(unique, time)
        const alone = slope(length, time)
        const vif = dot(length, length) / dot(unique, unique)
        const remaining = time.map((y, i) => y - adjusted * length[i])
        const inkSlope = slope(ink, remaining)
        const residuals = remaining.map((y, i) => y - inkSlope * ink[i])
        const rss = dot(residuals, residuals)
        const f = ((dot(time, time) - rss) / 2) / (rss / 5)
        return {
          bars: [['Length alone', alone], ['At fixed ink', adjusted]],
          result: 'The slope is ' + alone.toFixed(1) + ' min/m alone and ' + adjusted.toFixed(1) +
            ' min/m at fixed ink. The variance inflation factor is ' +
            vif.toFixed(2) + ' and the joint F statistic is ' + f.toFixed(2) + '.',
          plot: { x: 'Meters', y: 'Ink in mL', series: [
            { name: 'Orders', type: 'dots', points: length.map((x, i) => [10 + x, 5 + ink[i]]) },
            { name: 'Ink trend', type: 'line', points: [[7, 5 - 3 * trend], [13, 5 + 3 * trend]] }
          ] }
        }
      },
      idea: 'Multiple regression uses several inputs together. A coefficient describes the change in fitted time per unit of one input while holding the others fixed. To isolate length, first predict length from ink and keep the unexplained part. This leftover variation determines the adjusted slope. When the predictors move almost in lockstep, little variation remains. This is collinearity. The overall fit can be strong even as individual slopes become uncertain.',
      derive: [
        'Subtract each column mean. Write x for centered length, z for centered ink, and y = x + 3z + e for centered time. The eight chosen errors e sum to zero and have zero product sum with each input. At trend 1, Σx² = 40, Σxz = 40 and Σz² = 48. The simple slope is Σxy/40 = 1 + 3 × 40/40 = 4.',
        'Subtract the fitted overlap to get u = x − (40/48)z. Since Σuz = 0, the ink term drops out and the adjusted length slope is Σuy/Σu² = 1. Only 40 − 40²/48 = 6.67 units of squared length remain. The variance inflation factor is 40/6.67 ≈ 6, multiplying the slope standard error by √6 at a fixed noise level.',
        'Does either predictor help? Compare the mean-only RSS of 720 to the full RSS of 8. Divide the drop by two added slopes and the remaining RSS by 8 − 3 = 5 degrees of freedom. Their ratio F = (712/2)/(8/5) = 222.5 tests both slopes jointly against zero.'
      ],
      pitfall: 'A large F statistic cannot identify which slope matters. Its usual reference distribution assumes independent normal errors of equal variance. Check collinearity before interpreting separate t tests. Adding inputs cannot raise the best training RSS, so compare models on held-out orders too.',
      quiz: ['Set the ink trend to −1. Why is the simple length slope negative?', 'Longer jobs use less ink here, saving more time than the extra length costs.', 'The adjusted slope is also negative.', 'Negative correlation always makes both slopes zero.', 0, 'Each meter adds a minute but is associated with one less milliliter, saving three minutes. The simple slope is 1 − 3 = −2 min/m. At fixed ink it remains +1.'],
      related: 'confounding-and-standardization'
    },
    {
      title: 'Paper type changes the slope',
      summary: 'A category can change both the starting time and the time needed for each extra meter.',
      prompt: 'Glossy paper needs more setup but can feed faster than matte. Find where they tie, then change the speed advantage. Does a common slowdown on long rolls move the crossing?',
      controls: [['Length', 1, 10, 0.5, 6, ' m'], ['Glossy advantage', 0, 2, 0.25, 1, ' min/m']],
      run: function run(length, advantage) {
        function minutes(x, glossy) {
          const matte = 10 + 2 * x + 0.1 * x ** 2
          return matte + 6 * glossy - advantage * x * glossy
        }
        const curve = glossy => Array.from({ length: 41 }, (_, i) => [i / 4, minutes(i / 4, glossy)])
        const matte = minutes(length, 0)
        const glossy = minutes(length, 1)
        const gap = glossy - matte
        const comparison = gap === 0 ? 'the times tie' :
          (gap > 0 ? 'matte' : 'glossy') + ' saves ' + Math.abs(gap).toFixed(2) + ' min'
        return {
          bars: [['Matte minutes', matte], ['Glossy minutes', glossy]],
          result: 'At ' + length + ' m and a glossy advantage of ' + advantage + ' min/m, ' +
            comparison + '. ' + (advantage > 0 ? 'The fitted curves meet at ' +
            (6 / advantage).toFixed(2) + ' m.' : 'The six-minute setup gap stays constant.'),
          plot: { x: 'Meters', y: 'Minutes', series: [
            { name: 'Matte', type: 'line', points: curve(0) },
            { name: 'Glossy', type: 'line', points: curve(1) },
            { name: 'Selected', type: 'dots', points: [[length, matte], [length, glossy]] }
          ] }
        }
      },
      idea: 'Represent glossy paper by an indicator g that is one for glossy and zero for matte. Matte is the reference category. An indicator shifts the starting time. An interaction, the product of length and the indicator, lets the slopes differ. A squared length term lets both curves bend. This is still linear regression because each unknown coefficient multiplies a known column. The plotted coefficients are supplied here so you can isolate their effects.',
      derive: [
        'For length x and advantage a, form the columns 1, x, x², g and xg. The predicted time is 10 + 2x + 0.1x² + 6g − axg. In R, lm(minutes ~ length * paper + I(length^2), data = jobs) fits this structure when paper is a factor with matte as its reference.',
        'Substituting g = 0 gives 10 + 2x + 0.1x². For g = 1 the line and curve terms combine to give 16 + (2 − a)x + 0.1x². Subtract the matte prediction. Both square terms cancel, leaving 6 − ax.',
        'With a = 1, a six-meter roll takes 25.6 minutes on either paper. At eight meters glossy saves two minutes. Changing the common quadratic coefficient changes the times but leaves the difference intact.'
      ],
      pitfall: 'With an intercept, use one fewer indicator than categories to avoid redundant columns. Keep both main effects when adding an interaction. If the crossing lies outside the lengths observed for both papers, check more orders before switching stock.',
      quiz: ['Which extra column would let glossy paper have its own curvature?', 'A second copy of g', 'The product x²g', 'The sum x + g', 1, 'The product vanishes for matte and becomes x² for glossy, so it can change one quadratic coefficient without changing the other.'],
      related: 'polynomial-regression'
    },
    {
      title: 'An order that pulls the line',
      summary: 'An unusual input can move the fitted line so far that its own error looks small.',
      prompt: 'Add one order that takes eight minutes longer than expected. Slide it farther from the usual lengths. Does its residual grow as its influence increases?',
      controls: [['Extra order length', 1, 18, 1, 11, ' m'], ['Unexpected delay', -8, 12, 1, 8, ' min']],
      run: function run(x, delay) {
        const original = [[1, 13], [2, 12], [3, 17], [4, 18], [5, 21], [6, 20], [7, 25]]
        const old = t => 10 + 2 * t
        const observed = old(x) + delay
        const meanX = (28 + x) / 8
        const meanY = (126 + observed) / 8
        const all = [...original, [x, observed]]
        const spread = all.reduce((sum, [t]) => sum + (t - meanX) ** 2, 0)
        const cross = all.reduce((sum, [t, y]) => sum + (t - meanX) * (y - meanY), 0)
        const slope = cross / spread
        const fit = t => meanY + slope * (t - meanX)
        const leverage = 1 / 8 + (x - meanX) ** 2 / spread
        const residual = observed - fit(x)
        const end = Math.max(x, 7)
        return {
          bars: [['Miss before fit', delay], ['Miss after fit', residual]],
          result: 'The ' + x + ' m order has leverage ' + leverage.toFixed(3) +
            ' and changes the slope from 2 to ' + slope.toFixed(2) + ' min/m. Its residual after fitting is ' +
            residual.toFixed(2) + ' min.',
          plot: { x: 'Meters', y: 'Minutes', series: [
            { name: 'All orders', type: 'dots', points: all },
            { name: 'Original', type: 'line', points: [[0, old(0)], [end, old(end)]] },
            { name: 'Refit', type: 'line', points: [[0, fit(0)], [end, fit(end)]] }
          ] }
        }
      },
      idea: 'An outlier has an unusual response for its inputs. Leverage measures how strongly a row’s own response can affect its fitted value. It depends on the inputs alone. Influence measures how much the fitted model actually changes when you remove the row. A point at an extreme length has high leverage, but it has little influence if it already sits on the line. Compare fits with and without a suspicious observation.',
      derive: [
        'For a line fitted to n rows, the coefficient of yᵢ in its own fitted value is hᵢ = 1/n + (xᵢ − x̄)²/Σ(x − x̄)². This follows by substituting the least squares slope into ŷᵢ = ȳ + b(xᵢ − x̄).',
        'Add an 11-meter job. The new mean length is (28 + 11)/8 = 4.875. The new sum of squared deviations is 28 + (7/8)(11 − 4)² = 70.875, giving h ≈ 0.654. An order at the old mean would have h = 1/8.',
        'If the extra order landed on the old line, the fit would stay put. Increasing its time by eight minutes raises its fitted value by 8h. Only 8(1 − h) ≈ 2.77 minutes remain as a residual. The slope rises by 8(11 − 4.875)/70.875 ≈ 0.69 min/m.'
      ],
      pitfall: 'Check the original record before removing it. A curve in residuals suggests missing structure, a fan suggests changing variance, and runs by date suggest dependent errors. Try a curved term, a response transformation or a time-aware model according to the pattern.',
      quiz: ['Set the delay to zero and the length to 18 meters. Which description fits?', 'Low leverage and high influence', 'High leverage and high influence', 'High leverage and no change in the line', 2, 'The unusual length gives the point leverage. It already lies exactly on the fitted line, so it adds zero squared error there and cannot improve another line’s standing.'],
      related: 'linear-regression'
    }
  ]
}
