module.exports = {
  title: 'Bayesian regression one feature at a time',
  intro: 'Follow three greenhouse readings from a fitted curve to a forecast that accounts for uncertain coefficients.',
  lessons: [
    {
      title: 'Fit a curve with fixed features',
      summary: 'A curve can bend even when every unknown weight enters the prediction in a straight sum.',
      prompt: 'Temperature offsets at three heater settings are 1, 2 and 5 °C. Add a curved feature to a line. Will the perfect fit survive a penalty on large weights?',
      controls: [['Features', 0, 1, 1, 1, '', ['Line', 'Line and bend']], ['Penalty', 0, 10, 0.25, 0]],
      run: function run(bend, penalty) {
        const rows = [[-1, 1], [0, 2], [1, 5]]
        const features = [x => 1, x => x, x => 3 * x * x - 2].slice(0, 2 + bend)
        // These special columns have zero pairwise dot products.
        const weights = features.map(f => {
          const overlap = rows.reduce((s, [x, y]) => s + f(x) * y, 0)
          const size = rows.reduce((s, [x]) => s + f(x) ** 2, 0)
          return overlap / (size + penalty)
        })
        const predict = x => weights.reduce((s, w, j) => s + w * features[j](x), 0)
        const error = rows.reduce((s, [x, y]) => s + (y - predict(x)) ** 2, 0)
        const cost = penalty * weights.reduce((s, w) => s + w ** 2, 0)
        const curve = Array.from({ length: 41 }, (_, i) => [i / 20 - 1, predict(i / 20 - 1)])
        return {
          bars: [['Squared misses', error], ['Penalty cost', cost], ['Total objective', error + cost]],
          result: 'With penalty ' + penalty + ', the fitted weights are ' +
            weights.map(w => w.toFixed(3)).join(', ') + '. Squared misses total ' + error.toFixed(3) + ' °C².',
          plot: { x: 'Heater setting', y: 'Offset °C', series: [
            { name: 'Fit', type: 'line', points: curve },
            { name: 'Observed', type: 'dots', points: rows }
          ] }
        }
      },
      idea: 'A basis function turns the input into a fixed feature. We use 1, x and optionally 3x² − 2. The prediction adds a weight times each feature. Least squares chooses weights to reduce squared errors. Ridge regression also charges for their squared size. We penalize every weight here, including the constant, so the next lesson can use the same prior for each one.',
      derive: [
        'At x = −1, 0, 1 the columns are (1, 1, 1), (−1, 0, 1) and (1, −2, 1). Each pair has dot product zero. This orthogonality lets us fit each direction separately even though all use the same targets y.',
        'For column f and weight w, the objective terms involving w are (f·f + λ)w² − 2(f·y)w. Other columns drop out by orthogonality. Differentiate and set to zero to get w = (f·y)/(f·f + λ).',
        'At λ = 0, the three weights are 8/3, 4/2 and 2/6. At the middle setting the prediction is 8/3 − 2/3 = 2 °C. At λ = 1 they shrink to 2, 4/3 and 2/7. Stronger shrinkage reduces sensitivity to noise but can introduce bias.'
      ],
      pitfall: 'With ordinary features, columns often overlap. Solve the joint system (ΦᵀΦ + λI)w = Φᵀy, where Φ holds the columns and I is the identity matrix. Use fresh readings to test the bend. Three weights can memorize these three observations.',
      quiz: ['If you drop the curved feature here, what happens to the other weights at the same penalty?', 'Both rise.', 'Both stay fixed.', 'The slope becomes zero.', 1, 'The bend column is perpendicular to both remaining columns. Removing it cannot change either numerator or denominator.'],
      related: 'ridge-and-lasso'
    },
    {
      title: 'Give the line an uncertainty band',
      summary: 'Uncertain slopes make distant forecasts less precise, and a new reading adds fresh measurement noise.',
      prompt: 'Use readings of 1, 2 and 5 °C at settings −1, 0 and 1. What changes as you predict farther outside the greenhouse experiment or tighten the prior?',
      controls: [['New setting', -3, 3, 0.25, 1], ['Prior precision', 0.25, 5, 0.25, 1]],
      run: function run(x, alpha) {
        // Independent Gaussian priors on intercept and slope, unit noise variance.
        const varA = 1 / (alpha + 3)
        const varB = 1 / (alpha + 2)
        const mean = t => 8 * varA + 4 * varB * t
        const lineVariance = t => varA + t * t * varB
        const readingVariance = t => 1 + lineVariance(t)
        function band(sign) {
          return Array.from({ length: 49 }, (_, i) => {
            const t = (i - 24) / 8
            return [t, mean(t) + sign * 1.96 * Math.sqrt(readingVariance(t))]
          })
        }
        return {
          bars: [['Line variance', lineVariance(x)], ['Noise variance', 1], ['Reading variance', readingVariance(x)]],
          result: 'At setting ' + x + ', the expected reading is ' + (Math.round(mean(x) * 100) / 100).toFixed(2) +
            ' °C. Its variance is ' + readingVariance(x).toFixed(3) + ' °C² including 1 °C² of noise.',
          plot: { x: 'Heater setting', y: 'Offset °C', series: [
            { name: 'Lower 95% limit', type: 'line', points: band(-1) },
            { name: 'Upper 95% limit', type: 'line', points: band(1) },
            { name: 'Prediction', type: 'dots', points: [[x, mean(x)]] }
          ] }
        }
      },
      idea: 'A Bayesian line has uncertain intercept a and slope b. Start both at independent normal distributions centered at zero. Their common precision α is the reciprocal of their variance. Multiply the prior by a Gaussian likelihood to obtain the posterior distribution of the coefficients. Predicting a new reading averages across those possible lines. The graph shows the middle 95% of possible readings at each setting, assuming independent Gaussian noise of variance one.',
      derive: [
        'For predictions a + bx, twice the negative log posterior is Σ(y − a − bx)² + α(a² + b²), up to constants. Since Σx = 0, the product ab drops out. With Σy = 8 and Σxy = 4, we get (α + 3)a² − 16a + (α + 2)b² − 8b.',
        'Complete the squares. The intercept has mean 8/(α + 3) and variance 1/(α + 3). The slope has mean 4/(α + 2) and variance 1/(α + 2). The means match the ridge fit because the normal posterior peaks at its mean.',
        'For α = 1 and x = 1 the mean is 2 + 4/3 = 10/3 °C. The variance of a + bx is 1/4 + x²/3 = 7/12 °C². Add independent noise once for the new reading to get 19/12 °C².'
      ],
      pitfall: 'If Σx differs from zero, the coefficients may be correlated. Include 2x Cov(a,b) in line variance. The band assumes the line is correct, so it can miss systematic bends even when it accounts for coefficient uncertainty.',
      quiz: ['At setting zero, which variance disappears from the forecast?', 'Measurement noise', 'Intercept variance', 'The slope contribution', 2, 'The slope is multiplied by zero. The intercept remains uncertain and the thermometer still adds fresh noise.']
    },
    {
      title: 'Find each reading’s influence',
      summary: 'A straight line can predict beyond the data by giving an earlier observation a negative weight.',
      prompt: 'Set the heater to 2, beyond the observed range. If you raise the reading at −1, does the predicted temperature at 2 rise or fall?',
      controls: [['New setting', -3, 3, 0.25, 2], ['Reading at −1', -2, 5, 0.5, 1, ' °C']],
      run: function run(x, first) {
        const settings = [-1, 0, 1]
        const targets = [first, 2, 5]
        const weights = settings.map(t => 1 / 4 + x * t / 3)
        const contributions = weights.map((w, i) => w * targets[i])
        const prediction = contributions.reduce((sum, v) => sum + v, 0)
        const series = settings.map((t, i) => ({
          name: 'At ' + t, type: 'line', points: [[-3, 1 / 4 - t], [3, 1 / 4 + t]]
        }))
        return {
          bars: contributions.map((v, i) => ['From ' + settings[i] + ' in °C', v]),
          result: 'At setting ' + x + ' the first reading contributes ' + contributions[0].toFixed(2) +
            ' °C with weight ' + weights[0].toFixed(3) + '. The three contributions give ' +
            (Math.round(prediction * 100) / 100).toFixed(2) + ' °C.',
          plot: { x: 'New setting', y: 'Weight', series }
        }
      },
      idea: 'An equivalent kernel rewrites a fitted prediction as a sum of training responses times input-dependent weights. This exposes how much each measurement matters at a new setting. For a fixed design, prior and noise level, the weights can be calculated before we see any measured temperatures. A weight can be negative. The bars show contributions in degrees, while the graph shows weights alone.',
      derive: [
        'Use a line with independent standard normal priors on both coefficients and noise variance one. At settings t = −1, 0, 1 we have Σt = 0 and Σt² = 2. The posterior intercept mean is Σy/4 and the slope mean is Σty/3.',
        'Group the terms by observation in the prediction Σy/4 + xΣty/3. Each reading at t has weight k(x,t) = 1/4 + xt/3. At x = 2 the weights are −5/12, 3/12 and 11/12.',
        'For readings 1, 2, 5 the forecast is (−5 + 6 + 55)/12 = 14/3 °C. Raising the first reading one degree flattens the line and lowers this forecast by 5/12 °C.'
      ],
      pitfall: 'These weights need not form a probability distribution. They sum to 3/4 because the intercept shrinks toward zero. Normalizing them to sum to one would change the fitted model. Far outside the data, large opposing contributions can amplify noise.',
      quiz: ['At what new setting does the first reading have zero weight?', '0.75', '0', '−0.75', 0, 'Set 1/4 − x/3 equal to zero. Beyond 0.75, increasing that reading reduces the prediction.']
    },
    {
      title: 'Does the slope earn its place?',
      summary: 'Evidence rewards a model that predicts the data well across a plausible range of weights.',
      prompt: 'A constant model ignores the difference between the end settings. A line can explain it. Change that measured difference and the range of slopes allowed before seeing the data. Which model wins?',
      controls: [['End difference', 0, 6, 0.25, 4, ' °C'], ['Slope prior precision', 0.25, 10, 0.25, 1]],
      run: function run(difference, alpha) {
        const z = difference / Math.sqrt(2)
        const variance = 1 + 2 / alpha
        const logRatio = 0.5 * (z ** 2 * (1 - 1 / variance) - Math.log(variance))
        const line = 100 / (1 + Math.exp(-logRatio))
        const effective = 2 / (2 + alpha)
        const density = v => Array.from({ length: 65 }, (_, i) => {
          const x = (i - 32) / 6
          return [x, Math.exp(-x * x / (2 * v)) / Math.sqrt(2 * Math.PI * v)]
        })
        return {
          bars: [['Constant model %', 100 - line], ['Line model %', line]],
          result: 'The data multiply the line’s prior odds by ' + Math.exp(logRatio).toFixed(2) +
            ', giving it ' + line.toFixed(1) + '% probability from equal odds. Its slope counts as ' +
            effective.toFixed(2) + ' effective parameters.',
          plot: { x: 'Scaled difference °C', y: 'Density per °C', series: [
            { name: 'Constant', type: 'line', points: density(1) },
            { name: 'Line', type: 'line', points: density(variance) },
            { name: 'Observed', type: 'line', points: [[z, 0], [z, 0.4]] }
          ] }
        }
      },
      idea: 'Model evidence is the probability density of the data after averaging the likelihood over the prior on all weights. A flexible model can fit many datasets. Spreading its predictions across those possibilities can reduce its density at the one we actually saw. The ratio of evidences is the Bayes factor. Multiply prior model odds by this factor to obtain posterior model odds.',
      derive: [
        'Both models share the same intercept prior and independent unit noise at −1, 0 and 1. Only the contrast z = (y₊ − y₋)/√2 depends on slope b. Its noise variance is (1 + 1)/2 = 1. Other perpendicular directions have identical distributions and cancel in the ratio.',
        'Under a constant model z is standard normal. Under a line z = √2 b + noise, so a zero-mean normal prior of precision α on b gives variance V = 1 + 2/α. Taking the log density ratio gives [z²(1 − 1/V) − ln V]/2. The second term charges for spread.',
        'For readings 1 and 5, z² = 8. At α = 1, V = 3 and the Bayes factor is about 8.31. The slope receives data precision 2 against prior precision 1. Its share 2/(2 + α) = 2/3 measures how much freedom survives shrinkage.'
      ],
      pitfall: 'The comparison depends on the slope prior. Maximizing evidence over α gives a single estimated hyperparameter. Fully Bayesian averaging would also integrate over uncertainty in α. Use proper priors so the model comparison has a defined normalizing constant.',
      quiz: ['When the end readings coincide, what does the evidence favor at α = 1?', 'The line because it includes the constant case', 'The constant because it puts more density at zero difference', 'An exact tie', 1, 'At z = 0 only the spread charge remains. The line’s evidence divided by the constant’s is 1/√3.']
    }
  ]
}
