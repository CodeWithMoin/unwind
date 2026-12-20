module.exports = {
  title: 'Choosing and shrinking linear models',
  intro: 'Choose which measurements to keep, how much to trust their fitted effects and when to combine them.',
  lessons: [
    {
      title: 'Search for a useful subset',
      summary: 'The best single sensor can be missing from the best pair because two others fill each other’s gaps.',
      prompt: 'A factory can keep two sensors. Sensor A tracks most pressure changes but drifts. B and C each see different changes. Predict which search gets stuck with A.',
      controls: [['Sensors to keep', 1, 3, 1, 2], ['Drift in A', 1, 5, 1, 2]],
      run: function run(size, drift) {
        // Centered observations. The intercept is zero for every subset.
        const y = [3, -3, 2, -2, 0, 0]
        const columns = {A: [3, -3, 2, -2, drift, -drift],
          B: [1, -1, 0, 0, 0, 0], C: [0, 0, 1, -1, 0, 0]}
        const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0)
        function removeProjection(a, b) {
          const slope = dot(a, b) / dot(b, b)
          return a.map((x, i) => x - slope * b[i])
        }
        function rss(names) {
          let residual = y
          const basis = []
          for (const name of names) {
            // Remove the directions covered by earlier columns before fitting.
            const direction = basis.reduce(removeProjection, columns[name])
            basis.push(direction)
            residual = removeProjection(residual, direction)
          }
          return dot(residual, residual)
        }
        const subsets = ['', 'A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC']
        function best(options) {
          return options.reduce((a, b) => rss(a) <= rss(b) ? a : b)
        }
        const all = best(subsets.filter(s => s.length === size))
        let forward = ''
        while (forward.length < size) {
          forward = best([...'ABC'].filter(c => !forward.includes(c)).map(c => forward + c))
        }
        let backward = 'ABC'
        while (backward.length > size) {
          backward = best([...backward].map(c => backward.replace(c, '')))
        }
        function value(names) {
          const error = rss(names)
          return error < 1e-12 ? 0 : error
        }
        return {
          bars: [['Exhaustive ' + all, value(all)], ['Forward ' + forward, value(forward)],
            ['Backward ' + backward, value(backward)], ['A alone', value('A')]],
          result: 'Checking every subset of size ' + size + ' picks ' + all + ' with residual sum of squares ' +
            value(all).toFixed(2) + ' kPa². At drift ' + drift + ', A alone leaves ' + value('A').toFixed(2) + ' kPa².'
        }
      },
      idea: 'Best subset selection fits every combination of predictors at each size and keeps the smallest residual sum of squares (RSS), the sum of squared misses. Forward stepwise selection starts empty and adds the most useful remaining column. Backward selection starts full and drops the least costly one. Each greedy step refits all retained coefficients. Here the code removes the part of each column already explained by the previous columns before fitting what remains.',
      derive: [
        'In six trials the pressure changes are y = (3, −3, 2, −2, 0, 0) kPa. B reads (1, −1, 0, 0, 0, 0) and C reads (0, 0, 1, −1, 0, 0). Thus 3B + 2C fits perfectly.',
        'At drift 2, A adds (0, 0, 0, 0, 2, −2) to y. The slope using A alone is (A·y)/(A·A) = 26/34. Expanding the squared misses gives RSS = 26 − 26²/34 ≈ 6.12, beating B alone at 8 and C alone at 18.',
        'Forward now keeps A. Adding B lets it fit the first pair exactly, but the last four rows require a compromise. The fitted A slope becomes 1/2, leaving four misses of magnitude one. RSS is 4 versus zero for BC.'
      ],
      pitfall: 'Exhaustive search needs 2ᵖ fits across p inputs and all sizes. Ordinary backward selection also requires a full model you can estimate. For many columns, try forward selection or shrinkage and compare predictions on held-out rows.',
      quiz: ['At drift 2, why can backward selection beat forward with two sensors?', 'It keeps the two best individual scores', 'It may drop A after evaluating B and C together', 'It keeps the original full-model coefficients', 1, 'Backward compares the three pairs directly on its first deletion. Forward already committed to A before seeing the strength of BC.']
    },
    {
      title: 'Decide when to stop adding predictors',
      summary: 'A small gain in training accuracy may be too little to justify another fitted coefficient.',
      prompt: 'A sorter has 50 measured parcels. Adding a second predictor cuts squared weight errors by 20 grams squared. How much noise would make that improvement unconvincing?',
      controls: [['Estimated noise variance', 1, 12, 1, 6, ' g²']],
      run: function run(variance) {
        const n = 50
        const rss = [400, 240, 220, 208, 205]
        // Use the same noise estimate across all sizes. Ignore common constants.
        const scores = cost => rss.map((error, d) => (error + cost * d * variance) / n)
        const training = scores(0)
        const cp = scores(2)
        const bic = scores(Math.log(n))
        const adjusted = rss.map((error, d) => 1 - (error / (n - d - 1)) / (rss[0] / (n - 1)))
        const winner = values => values.indexOf(Math.min(...values))
        const points = values => values.map((score, d) => [d, score])
        return {
          bars: [['Gain in RSS', rss[1] - rss[2]], ['Extra Cp cost', 2 * variance],
            ['Extra BIC cost', Math.log(n) * variance]],
          result: 'With noise variance ' + variance + ' g², Cp selects size ' + winner(cp) +
            ' and BIC selects size ' + winner(bic) + '. Adjusted R² peaks at size ' +
            adjusted.indexOf(Math.max(...adjusted)) + ' (' + Math.max(...adjusted).toFixed(3) + ').',
          plot: {x: 'Predictors', y: 'Score in g² per row', series: [
            {name: 'Training', points: points(training), type: 'both'},
            {name: 'Cp', points: points(cp), type: 'both'},
            {name: 'BIC', points: points(bic), type: 'both'}
          ]}
        }
      },
      idea: 'A larger model can always copy a smaller one by setting new slopes to zero. Training error alone therefore favors extra columns. Mallows’ Cp and the Bayesian information criterion (BIC) add a cost for each fitted slope. Choose the lowest score. Under Gaussian errors with one common variance estimate, the Akaike information criterion (AIC) ranks these fits like Cp. Adjusted R² instead rewards variance explained after accounting for the number of fitted terms.',
      derive: [
        'Write d for slope count, n for sample size and v for estimated noise variance. In a common scale, Cp = (RSS + 2dv)/n and BIC = (RSS + ln(n)dv)/n. The shared intercept cost cancels in comparisons.',
        'Going from one slope to two saves 240 − 220 = 20 g². At v = 6, Cp charges 2 × 6 = 12 g² and BIC charges ln(50) × 6 ≈ 23.47 g². The second slope lowers Cp and raises BIC.',
        'Adjusted R² compares residual variation per remaining degree of freedom with total variation per degree of freedom. For three slopes, 1 − (208/46)/(400/49) ≈ 0.446. A fourth cuts RSS by only 3 and reduces the denominator to 45.'
      ],
      pitfall: 'Searching many subsets on the same outcomes adds optimism beyond a fixed model’s cost. Repeat the whole search inside each training fold. If scores are close, consider the smallest size within one standard error of the minimum validation error.',
      quiz: ['If an extra slope saves exactly 20 g² and v = 10, what happens to Cp?', 'It falls by 20', 'It rises by 10', 'It ties the smaller model', 2, 'The extra penalty is 2 × 10 = 20 g². The saving cancels it before division by 50.'],
      related: 'cross-validation-and-tuning'
    },
    {
      title: 'Shrink a slope or remove it',
      summary: 'Ridge steadily reduces fitted effects while the lasso can remove a weak effect entirely.',
      prompt: 'Two gauges predict a change in output. Convert the first gauge to smaller units without standardizing it. Can a change in units alone spare its slope from the penalty?',
      controls: [['Penalty strength', 0, 9, 0.1, 1], ['Gauge A multiplier', 1, 3, 0.5, 1]],
      run: function run(lambda, scale) {
        // Effects are converted back to the original gauge units.
        const ridge = (b, s, t) => b / (1 + t / (s * s))
        const lasso = (b, s, t) => Math.sign(b) * Math.max(0, Math.abs(b) - t / s)
        const path = method => Array.from({length: 91}, (_, i) => [i / 10, method(3, scale, i / 10)])
        const a = ridge(3, scale, lambda)
        const b = lasso(3, scale, lambda)
        return {
          bars: [['Ridge A', a], ['Lasso A', b], ['Ridge B', ridge(-1, 1, lambda)],
            ['Lasso B', lasso(-1, 1, lambda)]],
          result: 'At strength ' + lambda + ', one original unit of A adds ' + a.toFixed(2) +
            ' output units under ridge and ' + b.toFixed(2) + ' under lasso. Lasso drops A at strength ' + 3 * scale + '.',
          plot: {x: 'Penalty strength', y: 'Effect of A', series: [
            {name: 'Ridge', points: path(ridge), type: 'line'},
            {name: 'Lasso', points: path(lasso), type: 'line'},
            {name: 'Selected', points: [[lambda, a], [lambda, b]], type: 'dots'}
          ]}
        }
      },
      idea: 'Shrinkage trades some bias for less variation between samples. Ridge penalizes squared coefficients. The lasso penalizes absolute coefficients, creating a corner at zero where the optimum can stick. This lab uses two centered, perpendicular predictor columns of length one before rescaling. That special geometry lets us solve for each slope separately. The unpenalized effects are 3 and −1. Ordinarily we leave the intercept unpenalized.',
      derive: [
        'Call the unpenalized effect b, the new effect u and the gauge multiplier s. The fitted coefficient on the rescaled column is u/s. With half the RSS as loss, the part that changes is (u − b)²/2.',
        'Ridge adds λ(u/s)²/2. Its derivative gives u − b + λu/s² = 0, so u = b/(1 + λ/s²). Lasso adds λ|u|/s. For positive u its derivative gives u = b − λ/s. For negative u the sign reverses. Stop at zero if the shrinkage would cross it.',
        'At λ = 1 and s = 1, ridge turns 3 into 1.5 and lasso turns it into 2. Double the readings and the original-unit effects become 2.4 and 2.5. The penalty now costs less for the same prediction.'
      ],
      pitfall: 'With correlated columns, these separate formulas no longer solve the joint problem. Fit a regularization path using training-fold scales and tune each method by validation. Near-duplicate gauges can trade places across lasso fits.',
      quiz: ['At unit scale and strength 2, what happens to the unpenalized slope −1?', 'Ridge gives −1/3 and lasso gives zero', 'Both slopes become zero', 'Lasso gives +1', 0, 'Ridge divides by three. Lasso shrinks the magnitude until it hits zero and stops there.'],
      related: 'ridge-and-lasso'
    },
    {
      title: 'Combine readings with PCR and PLS',
      summary: 'The biggest change in two readings can tell you less than the small difference between them.',
      prompt: 'Two probes rise together as a kiln warms. Uneven firing depends on the gap between their readings. Which single combination can recover that gap?',
      controls: [['Shared temperature swing', 2, 6, 1, 3, ' °C'], ['Effect of shared heat', 0, 2, 0.1, 0]],
      run: function run(swing, effect) {
        // Every combination of shared change and imbalance has equal weight.
        const trials = [[-swing, -1], [-swing, 1], [swing, -1], [swing, 1]]
        const left = trials.map(([heat, gap]) => heat + gap)
        const right = trials.map(([heat, gap]) => heat - gap)
        const y = trials.map(([heat, gap]) => effect * heat + 3 * gap)
        const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0)
        // Equal probe variances and positive covariance give equal PCR weights.
        const pc = left.map((x, i) => x + right[i])
        const wLeft = dot(left, y) / trials.length
        const wRight = dot(right, y) / trials.length
        const pls = left.map((x, i) => wLeft * x + wRight * right[i])
        function fit(score) {
          const slope = dot(score, y) / dot(score, score)
          return score.map(z => z * slope)
        }
        const mse = predictions => predictions.reduce((s, v, i) => s + (y[i] - v) ** 2, 0) / y.length
        const points = values => values.map((v, i) => [i + 1, v])
        const share = 100 * swing ** 2 / (swing ** 2 + 1)
        return {
          bars: [['One PCR score', mse(fit(pc))], ['One PLS score', mse(fit(pls))], ['Both directions', 0]],
          result: 'PCR retains ' + share.toFixed(1) + '% of probe variation yet misses by 9 squared firing units on average. PLS weights ' +
            wLeft.toFixed(2) + ' and ' + wRight.toFixed(2) + ' give MSE ' + mse(fit(pls)).toFixed(2) + '.',
          plot: {x: 'Trial', y: 'Firing score', series: [
            {name: 'Observed', points: points(y), type: 'dots'},
            {name: 'PCR', points: points(fit(pc)), type: 'line'},
            {name: 'PLS', points: points(fit(pls)), type: 'line'}
          ]}
        }
      },
      idea: 'A component is a weighted combination of predictors. Principal components regression (PCR) first finds directions of high input variance, then regresses the outcome on the retained scores. Partial least squares (PLS) uses the outcome earlier. With equally scaled inputs, its first direction weights each predictor by its covariance with the response. Further scores can be built after removing the part of each input explained by earlier scores. Both methods fit slopes on their scores.',
      derive: [
        'Let H be shared heat at ±3 and D be imbalance at ±1. The probes read L = H + D and R = H − D. All four combinations occur equally, so H and D have covariance zero. Their variances are 9 and 1.',
        'The equal-length directions (L + R)/√2 and (L − R)/√2 have variances 18 and 2. PCR retains 18/20 = 90% with the sum alone. For response Y = aH + 3D it recovers aH and misses 3D, giving MSE = 9.',
        'The PLS weights are cov(L,Y) = 9a + 3 and cov(R,Y) = 9a − 3. At a = 0 the score is 3L − 3R = 6D. A slope of 1/2 recovers Y exactly. At a = 1 the shared heat dominates the weights.'
      ],
      pitfall: 'These four noiseless trials make both directions together perfect. In small noisy samples PLS can follow accidental associations. Learn scaling, directions and slopes inside each training fold before comparing component counts.',
      quiz: ['At zero shared effect, which change lets PCR predict perfectly here?', 'Increase the common swing', 'Keep the second component too', 'Reverse the sign of the first component', 1, 'The second component carries the probe difference. Neither a larger shared swing nor reversing the sum adds information about that difference.'],
      related: 'pca-svd'
    },
    {
      title: 'When columns outnumber examples',
      summary: 'Testing enough useless measurements can turn up a perfect match purely by chance.',
      prompt: 'An engineer records hundreds of random on-off signals. A single signal matches every pass or fail label. How surprising is that after searching all the signals?',
      controls: [['Machines', 4, 20, 1, 10], ['Random signals', 0, 5, 1, 3, '', ['1', '10', '100', '500', '1000', '5000']]],
      run: function run(n, index) {
        const p = [1, 10, 100, 500, 1000, 5000][index]
        // A match counts in either orientation, including inverted bits.
        const one = rows => 2 / 2 ** rows
        const any = rows => 100 * (1 - (1 - one(rows)) ** p)
        const curve = Array.from({length: 17}, (_, i) => [i + 4, any(i + 4)])
        const chance = any(n)
        const display = chance < 0.01 ? 'below 0.01%' :
          chance > 99.99 ? 'above 99.99%' : chance.toFixed(2) + '%'
        return {
          bars: [['One signal %', 100 * one(n)], ['Any of ' + p + ' %', chance]],
          result: 'With ' + n + ' machines and ' + p + ' random signals the chance of a perfect training match is ' +
            display + '. Even a selected perfect rule averages 50% accuracy on fresh machines.',
          plot: {x: 'Machines', y: 'Perfect match %', series: [
            {name: 'Search', points: curve, type: 'line'},
            {name: 'Selected', points: [[n, chance]], type: 'dots'}
          ]}
        }
      },
      idea: 'High-dimensional data have many predictors relative to observations. Searching across them gives chance patterns many opportunities to look useful. A linear model with an intercept and at least as many slopes as rows cannot have a unique unrestricted coefficient vector. With enough independent directions it can even fit arbitrary training outcomes exactly. Here we see the search problem before fitting anything more complicated than a single binary rule.',
      derive: [
        'Assume each signal is an independent fair coin on each machine, unrelated to the labels. For n machines there are 2ⁿ possible sequences. Two work perfectly, the label sequence and its opposite.',
        'For ten machines a signal succeeds with probability 2/1024 = 1/512. Independent signals all fail with probability (511/512)ᵖ for p signals. Subtract this from one to find the chance of at least one success.',
        'For 500 signals the result is about 62.4%. A new machine still supplies a fresh fair coin. Flipping that coin’s interpretation based on earlier machines leaves the chance of a correct prediction at 1/2.'
      ],
      pitfall: 'Screening signals using every label before cross-validation lets held-out labels affect the search. Repeat screening within each training split. With correlated signals, the independent-column probability here will also need revision.',
      quiz: ['What happens to the chance that one fixed signal matches perfectly when you add one machine?', 'It doubles', 'It stays the same', 'It halves', 2, 'Each previously successful sequence has a one-half chance of extending correctly. The number of possible sequences doubles.'],
      related: 'multiple-tests-and-stopping'
    }
  ]
}
