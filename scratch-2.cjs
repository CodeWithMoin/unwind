module.exports = {
  title: 'Extend a regression solver',
  intro: 'Add penalties, uncertain coefficients and a count model to a workshop’s prediction tools, with a numerical check for each change.',
  lessons: [
    {
      title: 'Shrink a slope or remove it',
      summary: 'Ridge gradually shrinks a slope while lasso can remove it completely at a finite penalty.',
      prompt: 'Four banner orders take 4, 6, 8 and 10 minutes. Fit time against length. Should switching from meters to centimeters change a penalized prediction for the same order?',
      controls: [['Penalty', 0, 12, 0.5, 6], ['Length units', 0, 1, 1, 0, '', ['Meters', 'Centimeters']]],
      run: function run(penalty, units) {
        const factor = units ? 100 : 1
        const x = [1, 1, 3, 3].map(v => v * factor)
        const y = [4, 6, 8, 10]
        const mean = arr => arr.reduce((s, v) => s + v, 0) / arr.length
        const center = mean(x)
        const scale = Math.sqrt(mean(x.map(v => (v - center) ** 2)))
        const standardize = v => scale === 0 ? 0 : (v - center) / scale
        const z = x.map(standardize)
        const size = z.reduce((s, v) => s + v * v, 0)
        const cross = z.reduce((s, v, i) => s + v * (y[i] - mean(y)), 0)
        const ridge = size ? cross / (size + penalty) : 0
        const lasso = size ? Math.sign(cross) * Math.max(Math.abs(cross) - penalty, 0) / size : 0
        const predict = slope => mean(y) + slope * standardize(3 * factor)
        return {
          bars: [['Ridge minutes', predict(ridge)], ['Lasso minutes', predict(lasso)], ['Mean minutes', mean(y)]],
          result: 'At ' + (units ? '300 cm' : '3 m') + ', ridge predicts ' + predict(ridge).toFixed(2) +
            ' minutes and lasso predicts ' + predict(lasso).toFixed(2) +
            '. The lasso slope is ' + lasso.toFixed(2) + ' minutes per standard deviation.'
        }
      },
      idea: 'Both methods start with half the sum of squared errors and leave the intercept unpenalized. Ridge adds a multiple of the squared slope. Lasso adds a multiple of its absolute value. Measure length in training standard deviations so changing units leaves the penalty comparable. One standardized feature makes both solutions short enough to implement directly. Keep the training center and scale for future orders.',
      derive: [
        'Lengths 1, 1, 3, 3 have mean 2 and population standard deviation 1. The standardized column z is (−1, −1, 1, 1). The intercept is the average time, 7. Compute S = Σz² = 4 and C = Σz(y − 7) = 8. For slope b the derivative of the data loss is Sb − C.',
        'Ridge adds λb²/2. Set Sb − C + λb = 0 to get b = C/(S + λ). Lasso adds λ|b|. On either side of zero its penalty derivative is ±λ. If |C| ≤ λ, the left derivative is nonpositive and the right is nonnegative, so zero minimizes the loss.',
        'The lasso formula is sign(C) × max(|C| − λ, 0)/S. At λ = 6, ridge gives 8/10 = 0.8 and lasso gives 2/4 = 0.5. A three-meter order has z = 1, so predictions are 7.8 and 7.5 minutes. At λ = 8 lasso reaches zero slope.'
      ],
      pitfall: 'A constant feature has no scale. The code sets it to zero and predicts the mean. For cross-validation, learn the center and scale inside each training fold and choose each method’s penalty separately. Check whether the solver sums or averages errors before comparing penalty values.',
      quiz: ['Add five minutes to every target. Which test should pass?', 'Both slopes rise by five.', 'Both predictions rise by five with slopes unchanged.', 'Only ridge changes.', 1, 'The target mean rises by five, but every centered target remains unchanged. A failed test can reveal an accidentally penalized intercept.'],
      related: 'ridge-and-lasso'
    },
    {
      title: 'Check ridge with a Bayesian update',
      summary: 'A normal prior gives the same central slope as ridge and also describes its uncertainty.',
      prompt: 'The workshop knows its baseline is seven minutes. Update the slope after each job and compare it with a batch ridge fit. Does reversing the order change the final answer?',
      controls: [['Prior variance', 0.25, 4, 0.25, 1], ['Reading order', 0, 1, 1, 0, '', ['Short first', 'Long first']]],
      run: function run(priorVariance, reverse) {
        const rows = [[-1, 4], [-1, 6], [1, 10], [1, 8]]
        if (reverse) rows.reverse()
        const noiseVariance = 4
        let precision = 1 / priorVariance
        let weightedMean = 0
        const path = [[0, 0]]
        for (const [z, time] of rows) {
          precision += z * z / noiseVariance
          weightedMean += z * (time - 7) / noiseVariance
          path.push([path.length, weightedMean / precision])
        }
        const bayes = weightedMean / precision
        const penalty = noiseVariance / priorVariance
        const overlap = rows.reduce((s, [z, t]) => s + z * (t - 7), 0)
        const size = rows.reduce((s, [z]) => s + z * z, 0)
        const ridge = overlap / (size + penalty)
        const match = Math.abs(bayes - ridge) < 1e-9
        return {
          bars: [['Online slope', bayes], ['Ridge slope', ridge]],
          result: 'After one job the slope is ' + path[1][1].toFixed(2) + ', ending at ' +
            bayes.toFixed(2) + ' minutes per length unit with posterior spread ' +
            Math.sqrt(1 / precision).toFixed(2) + '. ' +
            (match ? 'The batch ridge check passes.' : 'The batch ridge check fails.'),
          plot: { x: 'Jobs processed', y: 'Slope in minutes', series: [
            { name: 'Posterior mean', type: 'both', points: path },
            { name: 'Batch ridge', type: 'line', points: [[0, ridge], [4, ridge]] }
          ] }
        }
      },
      idea: 'Take centered length z and predict 7 + bz minutes. We know the baseline here. Put a zero-mean Gaussian prior on the unknown slope b and assume independent Gaussian errors. The posterior is Gaussian too. Its peak, the maximum a posteriori estimate, equals its mean. Store two running numbers between observations, the precision and the precision times the mean. Each new job adds information to both.',
      derive: [
        'With prior variance v and error variance 4, twice the negative log posterior is b²/v + Σ(t − 7 − bz)²/4 plus a constant. Multiply by two to obtain the ridge objective ½Σ(t − 7 − bz)² + (4/v)b²/2. The matching ridge penalty is 4/v.',
        'Expand the original quadratic in b. The coefficient on b² is precision P = 1/v + Σz²/4. The linear term is −2bH with H = Σz(t − 7)/4. Completing the square gives posterior mean H/P and variance 1/P.',
        'At v = 1 the first short job contributes 1/4 to P and 3/4 to H, giving slope 0.6. All four jobs give P = 2 and H = 2, so the final slope is 1 and its standard deviation is √0.5. Ridge gives the same 8/(4 + 4) = 1.'
      ],
      pitfall: 'The intermediate estimates change with order. Test the final mean and variance after a shuffle within a numerical tolerance. Adding the prior once per row would shrink the slope too much.',
      quiz: ['What should an empty stream return with a zero-mean prior of variance two?', 'Mean zero and variance two', 'Mean zero and variance zero', 'An infinite slope', 0, 'Before any observations, precision is 1/2 and the weighted mean is zero. The posterior is still the prior.'],
      related: 'ridge-and-lasso'
    },
    {
      title: 'Fit counts with a log link',
      summary: 'A log link keeps expected counts positive even when the model score becomes negative.',
      prompt: 'The studio counts walk-ins during equal morning and afternoon shifts. Learn each shift’s expected count. What happens to the fitted afternoon score if no customers arrive in either afternoon?',
      controls: [['Afternoon total', 0, 16, 1, 12], ['Gradient steps', 0, 80, 1, 20]],
      run: function run(total, steps) {
        const morning = [1, 3]
        const afternoon = [Math.floor(total / 2), Math.ceil(total / 2)]
        function train(counts) {
          let score = 0
          const path = [[0, Math.exp(score)]]
          for (let i = 1; i <= steps; i++) {
            const mean = Math.exp(score)
            const gradient = counts.reduce((s, y) => s + mean - y, 0)
            score -= 0.05 * gradient
            path.push([i, Math.exp(score)])
          }
          return { score, mean: Math.exp(score), path }
        }
        const am = train(morning)
        const pm = train(afternoon)
        const check = total ? 'The afternoon target mean is ' + total / 2 + ' walk-ins.' :
          'Zero arrivals drive the log score downward without a finite optimum.'
        return {
          bars: [['Morning fit', am.mean], ['Afternoon fit', pm.mean], ['Afternoon observed', total / 2]],
          result: 'After ' + steps + ' steps the afternoon score is ' + pm.score.toFixed(3) +
            ', predicting ' + pm.mean.toFixed(3) + ' walk-ins per shift. ' + check,
          plot: { x: 'Gradient step', y: 'Expected count', series: [
            { name: 'Morning', type: 'both', points: am.path },
            { name: 'Afternoon', type: 'both', points: pm.path },
            { name: 'Afternoon target', type: 'line', points: [[0, total / 2], [Math.max(1, steps), total / 2]] }
          ] }
        }
      },
      idea: 'A generalized linear model combines a response distribution, a linear score and a link between the expected response and that score. For nonnegative counts, a Poisson distribution with a log link gives mean exp(score). Each shift has its own indicator and score, equivalent to a baseline and a shift adjustment. This special case lets us check gradient descent against the observed average in each group.',
      derive: [
        'For count y with mean μ, the Poisson probability is exp(−μ)μʸ/y!. Set μ = exp(a) where a is the shift score. Taking the negative logarithm gives exp(a) − ya + ln(y!). The final term has zero derivative with respect to a.',
        'Sum the derivatives over a shift’s two observations. The gradient is 2 exp(a) − total. Starting at a = 0 with 12 afternoon arrivals gives 2 − 12 = −10. Subtract 0.05 times that gradient to get a = 0.5 and mean exp(0.5) ≈ 1.65.',
        'At any positive total, setting the gradient to zero gives exp(a) = total/2. For 12 arrivals the optimum score is ln 6 ≈ 1.792. If the total is zero, only a score tending to negative infinity drives the mean to zero.'
      ],
      pitfall: 'The step size is chosen for these small totals. Check loss and finite outputs before reusing it. A penalty can bound the score in an all-zero group. For unequal shift lengths, add log exposure to the score to model counts per unit time.',
      quiz: ['Replace afternoon counts 6 and 6 by 1 and 11. What happens to the gradient steps?', 'They reverse direction.', 'They become smaller.', 'They stay identical.', 2, 'Both observations use the same score and exposure. Their gradient depends only on the number of shifts and the total count, which are unchanged.'],
      related: 'gradient-descent'
    }
  ]
}
