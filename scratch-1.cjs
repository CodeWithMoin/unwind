module.exports = {
  title: 'Build and test a linear regression',
  intro: 'Write a small quoting tool for a photo studio, then try to break its fitting, scoring and prediction routines.',
  lessons: [
    {
      title: 'Solve for two coefficients',
      summary: 'A line needs variation in the input to separate a fixed charge from a price per print.',
      prompt: 'Four orders cost 9, 11, 15 and 21 credits. Fit a setup fee and a per-print charge. What should the solver return if the recorded print counts all become five?',
      controls: [['Recorded counts', 0, 2, 1, 0, '', ['2, 4, 6, 8', '4, 4, 6, 6', '5, 5, 5, 5']]],
      run: function run(pattern) {
        const x = [[2, 4, 6, 8], [4, 4, 6, 6], [5, 5, 5, 5]][pattern]
        const y = [9, 11, 15, 21]
        const mean = values => values.reduce((s, v) => s + v, 0) / values.length
        function fit(counts, costs) {
          const center = mean(counts)
          const baseline = mean(costs)
          const spread = counts.reduce((s, n) => s + (n - center) ** 2, 0)
          if (spread === 0) return { fee: baseline, rate: 0, unique: false }
          const overlap = counts.reduce((s, n, i) => s + (n - center) * (costs[i] - baseline), 0)
          const rate = overlap / spread
          return { fee: baseline - rate * center, rate, unique: true }
        }
        const model = fit(x, y)
        const quote = n => model.fee + n * model.rate
        const loss = fn => y.reduce((s, v, i) => s + (v - fn(x[i])) ** 2 / 2, 0)
        const line = [[0, quote(0)], [8, quote(8)]]
        return {
          bars: [['Half squared loss', loss(quote)], ['Mean-only loss', loss(() => mean(y))]],
          result: model.unique ? 'The fitted fee is ' + model.fee + ' credits plus ' + model.rate +
            ' credits per print. Half the squared loss totals ' + loss(quote) + ' credits².' :
            'All counts are five, so the rate is unidentified. The fallback quotes the mean of 14 credits at every count.',
          plot: { x: 'Prints', y: 'Credits', series: [
            { name: 'Orders', type: 'dots', points: x.map((v, i) => [v, y[i]]) },
            { name: model.unique ? 'Fit' : 'Fallback', type: 'line', points: line }
          ] }
        }
      },
      idea: 'Represent each order by a row [1, count]. The first entry multiplies the fixed fee and the second multiplies the rate per print. Stack rows into a design matrix X. Given the price vector y and coefficient vector b, minimize half the sum of squared residuals. The code solves the two equations by centering the counts, which also gives a direct test for a missing direction in the data.',
      derive: [
        'The residual vector is y − Xb. Differentiating half its squared length gives Xᵀ(Xb − y). Setting this to zero yields the normal equations XᵀXb = Xᵀy. With the first set of counts the two equations are 4a + 20r = 56 and 20a + 120r = 320, with fee a and rate r.',
        'Subtract five times the first equation from the second. The result is 20r = 40, so r = 2 and a = 14 − 5r = 4. The code performs the same elimination using centered counts, avoiding an explicit matrix inverse.',
        'The quotes are 8, 12, 16 and 20. Residuals 1, −1, −1 and 1 sum to zero, and their product sum with the counts is 2 − 4 − 6 + 8 = 0. Both checks should pass at a least squares solution. Half the sum of squares is 2 credits².'
      ],
      pitfall: 'A constant input makes the two columns dependent. This solver flags that case and chooses a constant fallback. Nearly dependent columns can still produce unstable slopes. For wider designs use a rank-aware least squares solver based on QR or singular value decomposition.',
      quiz: ['With all counts equal to five, would a fee of four and rate of two fit as well as the fallback?', 'Yes, both quote 14 on every training row.', 'No, the fallback is uniquely optimal.', 'Only if the four observed costs are identical.', 0, 'The data constrain only fee + 5 × rate. Different pairs give identical predictions here and can disagree on new counts.'],
      related: 'linear-regression'
    },
    {
      title: 'Check the loss against likelihood',
      summary: 'Two independently written scoring functions should rank the same lines equally under a shared Gaussian noise model.',
      prompt: 'A second developer scores quotes using a normal error model. Compare that implementation with squared loss. If you double the assumed noise, should the two routines still pick the same rate?',
      controls: [['Trial rate', 0, 4, 0.1, 1.5, ' credits'], ['Noise scale', 0.25, 3, 0.25, 1, ' credits']],
      run: function run(rate, noise) {
        const rows = [[2, 9], [4, 11], [6, 15], [8, 21]]
        // For every trial rate, choose a fee that matches the mean cost.
        const residuals = r => rows.map(([x, y]) => y - (14 + r * (x - 5)))
        const halfLoss = r => residuals(r).reduce((s, e) => s + e * e / 2, 0)
        function negativeLogLikelihood(r) {
          const constant = Math.log(noise) + Math.log(2 * Math.PI) / 2
          return residuals(r).reduce((s, e) => s + constant + 0.5 * (e / noise) ** 2, 0)
        }
        const byLoss = (halfLoss(rate) - halfLoss(2)) / noise ** 2
        const byDensity = negativeLogLikelihood(rate) - negativeLogLikelihood(2)
        const match = Math.abs(byLoss - byDensity) < 1e-9
        const curve = Array.from({ length: 41 }, (_, i) => [i / 10, negativeLogLikelihood(i / 10)])
        return {
          bars: [['From squared loss', byLoss], ['From log density', byDensity]],
          result: 'Rate ' + rate + ' adds ' + byDensity.toFixed(3) + ' nats of negative log likelihood versus rate 2. ' +
            (match ? 'The two scoring paths agree within tolerance.' : 'The scoring paths disagree. Check both formulas.'),
          plot: { x: 'Rate per print', y: 'Negative log likelihood', series: [
            { name: 'Score', type: 'line', points: curve },
            { name: 'Trial', type: 'dots', points: [[rate, negativeLogLikelihood(rate)]] }
          ] }
        }
      },
      idea: 'Likelihood scores how well a model accounts for observed data. Independent Gaussian errors let us add their negative log densities, avoiding a product of tiny probabilities. The resulting score uses natural logarithms, so differences are measured in nats. We also compute half the sum of squared errors independently. A test compares the change in each score relative to the known best rate after accounting for noise scale.',
      derive: [
        'With counts 2, 4, 6, 8 and costs 9, 11, 15, 21, the mean point is (5, 14). Write the quote as 14 + r(x − 5). At rate 1.5 the residuals are −0.5, −1.5, −0.5 and 2.5. Half their squared sum is 4.5.',
        'For independent errors with common standard deviation s, each negative log density is ln(s√(2π)) + e²/(2s²). Subtract the score at rate 2. Since s is held fixed, the normalizing term cancels for every order.',
        'The best rate has half loss 2. The expected score gap is (4.5 − 2)/s² = 2.5 nats at s = 1. At s = 2 it falls to 0.625 nats. At the best rate the gap should be zero for every positive scale.'
      ],
      pitfall: 'Keep the normalizing term if comparing different noise scales. A scale of zero gives no ordinary Gaussian density, so the control stays positive. Check numeric equality with a tolerance because rounding differs between equivalent calculations.',
      quiz: ['A refactor replaces the sum of log densities with their mean. How should you update the comparison?', 'Multiply the squared loss gap by four.', 'Leave everything unchanged.', 'Divide the squared loss gap by four.', 2, 'There are four independent contributions. Averaging divides the entire difference by four, even though it leaves the minimizing rate unchanged.'],
      related: 'regression-metrics'
    },
    {
      title: 'Protect the prediction interface',
      summary: 'A prediction routine must build the same columns in the same order that training used.',
      prompt: 'Your saved model expects a constant and one print count. Try raw rows, rows with a constant already attached and a row with an unexpected column. Which requests should the predictor accept?',
      controls: [['New print count', 1, 12, 1, 7], ['Batch format', 0, 2, 1, 0, '', ['Raw counts', 'Constant included', 'Extra column']]],
      run: function run(count, format) {
        const weights = [4, 2]
        function predict(batch, hasConstant) {
          const design = batch.map(row => hasConstant ? row : [1, ...row])
          const valid = design.every(row => row.length === weights.length &&
            row[0] === 1 && row.every(Number.isFinite))
          if (!valid) return null
          return design.map(row => row.reduce((s, x, j) => s + x * weights[j], 0))
        }
        const batches = [[[0], [count]], [[1, 0], [1, count]], [[0], [count, 99]]]
        const quotes = predict(batches[format], format === 1)
        const expected = [4, 4 + 2 * count]
        const pass = quotes && quotes.every((v, i) => v === expected[i])
        return {
          bars: [['Expected zero order', expected[0]], ['Expected new order', expected[1]]],
          result: quotes === null ?
            'Batch rejected before multiplication. The ' + count + '-print row has an extra feature, so the bars show the expected clean quotes in credits.' :
            (format === 1 ? 'Using the supplied constant' : 'Adding a constant') +
              ' gives ' + quotes.join(' and ') + ' credits. ' +
              (pass ? 'Both test quotes match.' : 'At least one quote differs from the expected value.')
        }
      },
      idea: 'A fitted model needs an input convention as well as saved coefficients. Some fitting routines add their own intercept. Others expect the caller to supply a constant column. This predictor accepts either convention through an explicit flag. It builds the design once and validates the whole batch before scoring it. A zero-count test checks the fee. A second count checks the slope and the order of the columns.',
      derive: [
        'Weights [4, 2] mean a four-credit setup charge and two credits per print. Raw test rows [[0], [7]] have shape 2 × 1. Prepend one to each row to get [[1, 0], [1, 7]], shape 2 × 2.',
        'Taking row products with the two weights gives 1 × 4 + 0 × 2 = 4 and 1 × 4 + 7 × 2 = 18. Prebuilt rows should give identical results when the flag is set. The expected quotes come from a separate formula.',
        'A raw row [7, 99] becomes [1, 7, 99]. Three entries cannot be paired with two weights. Validate every row before multiplying so a valid first row cannot hide a malformed second one.'
      ],
      pitfall: 'Shape alone cannot catch two swapped numeric features. Store the ordered column names and all preprocessing choices alongside weights. Do not guess whether a constant is present by inspecting a single row, since a genuine input may also equal one.',
      quiz: ['A raw one-print order arrives as [1]. How should this routine handle it?', 'Treat it as only the constant.', 'Add the constant and predict six credits.', 'Reject it as a duplicate constant.', 1, 'The caller declared raw input. The design row is [1, 1] and the product is 4 + 2 = 6.'],
      related: 'prepare-features'
    }
  ]
}
