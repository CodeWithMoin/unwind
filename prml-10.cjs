module.exports = {
  title: 'Approximate inference',
  intro: 'Replace a difficult probability distribution with a simpler one and check what happens to its predictions.',
  lessons: [
    {
      title: 'Fit one probability factor at a time',
      summary: 'Treating linked quantities as independent can give the right center while making each estimate look too precise.',
      prompt: 'Two calibration errors often move together. Approximate their joint distribution with two independent bells. Which information disappears even when the two centers converge?',
      controls: [['Correlation', -0.95, 0.95, 0.05, 0.8], ['Update rounds', 1, 15, 1, 2]],
      run: function run(rho, rounds) {
        // The target Gaussian has zero means, unit variances and correlation rho.
        let first = 0, second = 2
        const variance = 1 - rho * rho
        for (let step = 0; step < rounds; step++) {
          first = rho * second
          second = rho * first
        }
        function bell(mean, v) {
          return Array.from({length: 81}, (_, i) => {
            const x = i / 10 - 4
            return [x, Math.exp(-((x - mean) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v)]
          })
        }
        return {
          bars: [['True variance', 1], ['Mean-field variance', variance], ['Moment matching', 1]],
          result: 'Round ' + rounds + ' gives means ' + first.toFixed(3) + ' and ' + second.toFixed(3) +
            '. Each independent factor has variance ' + variance.toFixed(3) + ' instead of 1.',
          plot: {x: 'First error', y: 'Density', series: [
            {name: 'True marginal', points: bell(0, 1), type: 'line'},
            {name: 'First factor', points: bell(first, variance), type: 'line'}
          ]}
        }
      },
      idea: 'Variational inference searches a manageable family of distributions q for a close approximation to a posterior p. Mean-field inference uses a product of independent factors. It raises the evidence lower bound by reducing KL(q‖p), a measure of how poorly p supports the values q favors. To update one factor, average the log joint over all the others, exponentiate and normalize. The direction in which we measure disagreement matters.',
      derive: [
        'For two standard Gaussian errors x and y with correlation r, the log density is −(x² − 2rxy + y²)/(2(1 − r²)) plus a constant. Average over the current y factor with mean m. Terms independent of x can be absorbed into the normalizer.',
        'Completing the square leaves −(x − rm)²/(2(1 − r²)) plus a constant. Thus the new x mean is rm and its variance is 1 − r². Swap x and y to update the other mean using the new value.',
        'At r = 0.8 start the second mean at 2. One round gives 1.6 and 1.28, then 1.024 and 0.8192. Both tend to zero but the variance stays at 0.36. Minimizing KL(p‖q) over independent Gaussians instead matches the individual variances of one.'
      ],
      pitfall: 'A good approximation to each variable can still distort a sum. Here the true variance of x + y is 2 + 2r. Matching both individual variances while ignoring correlation always gives 2. Check uncertainty in the actual quantity you predict.',
      quiz: ['What happens to the fitted variance if the correlation changes from 0.8 to −0.8?', 'It becomes negative', 'It stays at 0.36', 'It returns to one', 1, 'The update for variance depends on the square of correlation. The sign affects the mean update and the true variance of a sum.'],
      related: 'uncertainty'
    },
    {
      title: 'Learn how strongly to shrink a slope',
      summary: 'An uncertain coefficient and an uncertain penalty can each help update the other.',
      prompt: 'A new scale should read a multiple of the load. You have two calibration readings and no fixed penalty for a large slope. How does uncertainty grow at heavier loads?',
      controls: [['Prediction load', 0, 5, 0.25, 3, ' kg'], ['Update rounds', 1, 8, 1, 1]],
      run: function run(load, rounds) {
        // Training loads 1 and 2, readings 2 and 4, unit noise variance.
        const sumXX = 1 + 4
        const sumXY = 2 + 8
        let precision = 1, mean, variance
        for (let step = 0; step < rounds; step++) {
          variance = 1 / (precision + sumXX)
          mean = variance * sumXY
          // Gamma prior with shape one and rate one.
          const rate = 1 + (mean ** 2 + variance) / 2
          precision = 1.5 / rate
        }
        const uncertainty = load ** 2 * variance
        const line = sign => Array.from({length: 41}, (_, i) => {
          const x = i / 8
          return [x, x * mean + sign * 1.96 * Math.sqrt(1 + x * x * variance)]
        })
        return {
          bars: [['Noise variance', 1], ['From slope', uncertainty], ['Total variance', 1 + uncertainty]],
          result: 'Round ' + rounds + ' estimates prior precision ' + precision.toFixed(5) +
            '. At ' + load + ' kg the predicted reading is ' + (load * mean).toFixed(3) +
            ' with variance ' + (1 + uncertainty).toFixed(3) + ' squared units.',
          plot: {x: 'Load in kg', y: 'New reading', series: [
            {name: 'Mean', points: line(0), type: 'line'},
            {name: 'Lower 95%', points: line(-1), type: 'line'},
            {name: 'Upper 95%', points: line(1), type: 'line'}
          ]}
        }
      },
      idea: 'In Bayesian linear regression, give the slope w a zero-centered Gaussian prior. Its precision α measures how tightly it is pulled toward zero. A Gamma distribution keeps this unknown precision positive. Approximate the joint posterior with separate distributions for the slope and precision. Each update needs just a few averages from the other factor. Passing such summaries between probability factors is called variational message passing.',
      derive: [
        'Assume y = wx plus independent Gaussian noise of variance one. The rows (1,2) and (2,4) give Σx² = 5 and Σxy = 10. Collecting the quadratic and linear terms in w gives variance V = 1/(5 + E[α]) and mean m = 10V.',
        'Start E[α] at 1. Then V = 1/6 and m = 5/3. A Gamma prior with shape and rate one gains 1/2 in shape from the Gaussian normalizer and E[w²]/2 in rate from its exponent. Its new mean is 1.5/(1 + (m² + V)/2) ≈ 0.607.',
        'At load 3 the first prediction is 3m = 5. The uncertain slope contributes 3²V = 1.5 to variance. Adding reading noise gives 2.5. Doubling a load multiplies just the slope contribution by four.'
      ],
      pitfall: 'The bands use the fitted Gaussian factor and known sensor noise. Check coverage at several loads. A wrong noise model can make the fit blame the slope for increasing sensor variation.',
      quiz: ['Why use m² + V in the precision update?', 'It equals the squared expected slope', 'It forces a zero slope', 'It is the expected squared slope', 2, 'By definition V = E[w²] − m². Dropping V discards uncertainty that belongs in the expected quadratic penalty.'],
      related: 'ridge-and-lasso'
    },
    {
      title: 'Put a quadratic bound under a logistic curve',
      summary: 'A carefully chosen curve below the log probability makes a difficult update possible with a bell-shaped distribution.',
      prompt: 'Eight switches were tested. Some worked. Use a single unknown log odds for success. How does the fitted bell curve change when a second update accounts for the uncertainty left by the first?',
      controls: [['Successes out of eight', 0, 8, 1, 6], ['Update rounds', 1, 6, 1, 1]],
      run: function run(successes, rounds) {
        const logSigmoid = x => -Math.log1p(Math.exp(-x))
        let xi = 1, curvature, mean, variance
        for (let step = 0; step < rounds; step++) {
          if (step > 0) xi = Math.sqrt(mean * mean + variance)
          curvature = Math.tanh(xi / 2) / (4 * xi)
          // Prior is a standard Gaussian. Each of eight terms adds 2 times curvature.
          variance = 1 / (1 + 16 * curvature)
          mean = variance * (successes - 4)
        }
        const lower = x => logSigmoid(xi) + (x - xi) / 2 - curvature * (x * x - xi * xi)
        const points = f => Array.from({length: 81}, (_, i) => [i / 10 - 4, f(i / 10 - 4)])
        return {
          bars: [['Prior variance', 1], ['Fitted variance', variance]],
          result: 'Round ' + rounds + ' uses contact points at ±' + xi.toFixed(4) +
            '. The fitted log odds have mean ' + mean.toFixed(4) + ' and standard deviation ' + Math.sqrt(variance).toFixed(4) + '.',
          plot: {x: 'Log odds', y: 'Log success chance', series: [
            {name: 'Exact', points: points(logSigmoid), type: 'line'},
            {name: 'Lower bound', points: points(lower), type: 'line'},
            {name: 'Contact', points: [[-xi, lower(-xi)], [xi, lower(xi)]], type: 'dots'}
          ]}
        }
      },
      idea: 'Logistic regression maps a score w to a probability σ(w) = 1/(1 + exp(−w)). Multiplying a Gaussian prior by the likelihood no longer gives a Gaussian posterior. A local variational method replaces each log probability with a quadratic lower bound. Adding those quadratics to a Gaussian log prior gives another quadratic, so completing the square produces a Gaussian approximation. Here all eight trials share one score and one bound parameter.',
      derive: [
        'For contact distance ξ use c = tanh(ξ/2)/(4ξ). The lower bound on ln σ(w) is ln σ(ξ) + (w − ξ)/2 − c(w² − ξ²). It touches at ±ξ. A failure uses the same expression with −w.',
        'Six successes and two failures contribute linear term (6 − 2)w/2 = 2w and quadratic term −8cw². A standard Gaussian prior adds −w²/2. At ξ = 1, c ≈ 0.1155. Completing the square gives V = 1/(1 + 16c) ≈ 0.351 and m = 2V ≈ 0.702.',
        'Maximizing the expected lower bound gives ξ² = E[w²] = m² + V. The next contact distance is about √(0.702² + 0.351) ≈ 0.919. Repeat the Gaussian update at this new distance.'
      ],
      pitfall: 'A tight bound at two scores still has gaps elsewhere. A posterior mean on the log-odds scale is also different from an average success probability. Average the sigmoid over the fitted distribution when predicting a new trial.',
      quiz: ['If four trials succeed and four fail, why does the next contact distance stay positive?', 'The slope variance remains positive', 'The success probability is zero', 'The prior forces positive log odds', 0, 'The symmetry gives mean zero but leaves variance. The update uses the square root of the second moment, including that variance.'],
      related: 'logistic-regression'
    },
    {
      title: 'Replace one piece of evidence at a time',
      summary: 'Remove the old approximation before using the real observation, or the same evidence gets counted twice.',
      prompt: 'A tracker sees a bright spot. It may be the object or random clutter. Replace one approximate reading with the exact two-way model. How far should the estimate move?',
      controls: [['Spot position', -4, 4, 0.1, 2, ' m'], ['Clutter chance', 5, 95, 5, 20, '%']],
      run: function run(y, clutter) {
        // Gaussian natural parameters are precision and precision times mean.
        const old = {precision: 2, linear: 0.5}
        const site = {precision: 1, linear: 0.5}
        const cavityVar = 1 / (old.precision - site.precision)
        const cavityMean = cavityVar * (old.linear - site.linear)
        const bell = (x, m, v) => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v)
        const good = (1 - clutter / 100) * bell(y, cavityMean, cavityVar + 1)
        const bad = (clutter / 100) * bell(y, 0, 9)
        const r = good / (good + bad)
        const goodVar = 1 / (1 / cavityVar + 1)
        const goodMean = goodVar * (cavityMean / cavityVar + y)
        const mean = r * goodMean + (1 - r) * cavityMean
        const variance = r * goodVar + (1 - r) * cavityVar + r * (1 - r) * (goodMean - cavityMean) ** 2
        const tilted = x => r * bell(x, goodMean, goodVar) + (1 - r) * bell(x, cavityMean, cavityVar)
        const curve = f => Array.from({length: 81}, (_, i) => [i / 10 - 4, f(i / 10 - 4)])
        return {
          bars: [['Cavity variance', cavityVar], ['If genuine', goodVar], ['Matched variance', variance]],
          result: 'The spot has ' + (100 * r).toFixed(1) + '% chance of being genuine. Matching the two possibilities gives mean ' +
            mean.toFixed(3) + ' m and variance ' + variance.toFixed(3) + ' m².',
          plot: {x: 'Object position in m', y: 'Density', series: [
            {name: 'Exact replacement', points: curve(tilted), type: 'line'},
            {name: 'Matched bell', points: curve(x => bell(x, mean, variance)), type: 'line'}
          ]}
        }
      },
      idea: 'Expectation propagation (EP) approximates each likelihood factor by a simpler term called a site. Divide the current approximation by one site to get the cavity distribution, which summarizes all other evidence. Multiply by the real likelihood and normalize to get the tilted distribution. Fit a new Gaussian by matching its mean and variance. Dividing that fit by the cavity gives the replacement site. This experiment shows one update.',
      derive: [
        'A Gaussian can be encoded by precision and precision times mean. Dividing Gaussians subtracts these numbers. Removing site (1, 0.5) from (2, 0.5) gives (1, 0), a cavity with mean zero and variance one.',
        'A genuine spot has unit noise, so its marginal position has variance two. Clutter is independent of the object and has variance nine. At y = 2, weight the two densities by 0.8 and 0.2. Their contributions are about 0.0830 and 0.0213, giving genuine probability r ≈ 0.796.',
        'A genuine reading updates the object to mean 1 and variance 0.5. Clutter leaves mean 0 and variance 1. The matched mean is r. Add within-group variance 0.5r + (1 − r) to between-group variance r(1 − r) to get about 0.765 m².'
      ],
      pitfall: 'A single Gaussian can hide two separate peaks even when its first two moments are correct. Check the tilted curve and the cavity precision at each update. If updates oscillate, mix old and new site parameters gradually.',
      quiz: ['What if you multiply the exact likelihood directly into the old approximation?', 'All earlier observations are removed', 'The old site and the exact reading both influence the update', 'The fitted distribution becomes exact', 1, 'The old site already approximated this same reading. Dividing it out first prevents double counting.'],
      related: 'gaussian-mixtures'
    }
  ]
}
