module.exports = {
  title: 'Build generative classifiers',
  intro: 'Fit a model for each class, then test how class frequencies, spread and feature dependence change a prediction.',
  lessons: [
    {
      title: 'Audit a Gaussian class score',
      summary: 'A common class can still win when a measurement lies closer to the other class average.',
      prompt: 'Most screws come from press A. A gauge reading falls closer to press B. Compare two implementations that differ by a single factor of one half. Do they choose the same press?',
      controls: [['Gauge reading', -1, 4, 0.05, 1.25], ['Number of A pairs', 1, 10, 1, 3]],
      run: function run(x, pairs) {
        const a = Array.from({length: pairs}, () => [-1, 1]).flat()
        const b = [0, 2]
        const mean = values => values.reduce((s, n) => s + n, 0) / values.length
        function fit(values) {
          const center = mean(values)
          const variance = mean(values.map(v => (v - center) ** 2))
          return {center, variance, prior: values.length / (a.length + b.length)}
        }
        const models = [fit(a), fit(b)]
        function chanceB(t, factor) {
          const scores = models.map(m => Math.log(m.prior) - Math.log(m.variance) / 2 -
            factor * (t - m.center) ** 2 / m.variance)
          return 100 / (1 + Math.exp(scores[0] - scores[1]))
        }
        const correct = chanceB(x, 0.5)
        const doubled = chanceB(x, 1)
        const label = p => Math.abs(p - 50) < 1e-9 ? 'a tie' : p > 50 ? 'B' : 'A'
        const curve = factor => Array.from({length: 61}, (_, i) => [i / 10 - 2, chanceB(i / 10 - 2, factor)])
        return {
          bars: [['Correct B %', correct], ['Missing half B %', doubled]],
          result: 'At reading ' + x + ' with ' + a.length + ' A examples, the correct score gives ' +
            label(correct) + ' (' + correct.toFixed(2) + '% for B). Doubling the distance penalty gives ' +
            label(doubled) + ' (' + doubled.toFixed(2) + '% for B).',
          plot: {x: 'Gauge reading', y: 'Chance of B %', series: [
            {name: 'Correct', points: curve(0.5), type: 'line'},
            {name: 'Missing half', points: curve(1), type: 'line'},
            {name: 'Decision level', points: [[-2, 50], [4, 50]], type: 'line'}
          ]}
        }
      },
      idea: 'A generative classifier estimates how often each class occurs and how its measurements vary. The class frequency is its prior. Multiply each prior by the corresponding measurement density, then divide by the sum to get posterior probabilities. The code works with log scores to turn products into sums. Linear discriminant analysis (LDA) assumes one shared Gaussian covariance. Here both presses have the same fitted variance, so their log score difference is linear.',
      derive: [
        'A has three copies of the pair (−1, 1) and B has (0, 2). Their means are 0 and 1. Squared deviations are all one, so the maximum likelihood variance is one for each. The class counts give priors 6/8 and 2/8.',
        'A Gaussian class with prior p, mean m and variance v scores ln p − ½ ln v − (x − m)²/(2v), ignoring a common constant. Subtract A from B to get −ln 3 + [x² − (x − 1)²]/2 = x − 0.5 − ln 3.',
        'At x = 1.25 the log odds are about −0.349. Convert with 1/(1 + exp(0.349)) ≈ 41.4% for B. Removing the half gives 1.5 − ln 3 ≈ 0.401 and about 59.9% for B, flipping the decision.'
      ],
      pitfall: 'A test with equal priors and equal variances can miss the factor error if it checks labels alone. Check probabilities and use unequal counts. Match variance denominators when comparing your code to a library.',
      quiz: ['At reading 0.5 and three A pairs, what probability should B get?', '25%', '50%', '75%', 0, 'The reading is equally distant from both means, and the variances match. The densities cancel, leaving the prior of two B examples out of eight.'],
      related: 'gaussian-naive-bayes'
    },
    {
      title: 'Check what a diagonal covariance loses',
      summary: 'Two classes can look identical one measurement at a time and differ in how their measurements move together.',
      prompt: 'One mill makes sheets whose width and thickness errors move together. Another makes them move in opposite directions. Both average zero. Which classifier can use those patterns?',
      controls: [['Thickness error', -2, 2, 0.1, 1], ['Mill A correlation', -0.95, 0.95, 0.05, 0.6]],
      run: function run(thickness, correlation) {
        const width = 1
        function logDensity(x, y, r) {
          // Unit variances. Invert the two-by-two covariance analytically.
          const det = 1 - r * r
          const distance = (x * x - 2 * r * x * y + y * y) / det
          return -0.5 * (Math.log(det) + distance)
        }
        function chanceA(y, rA, rB) {
          const gap = logDensity(width, y, rB) - logDensity(width, y, rA)
          return 100 / (1 + Math.exp(gap))
        }
        const qda = y => chanceA(y, correlation, -correlation)
        const pooled = (correlation - correlation) / 2
        const lda = chanceA(thickness, pooled, pooled)
        const naive = chanceA(thickness, 0, 0)
        const curve = Array.from({length: 81}, (_, i) => [i / 20 - 2, qda(i / 20 - 2)])
        return {
          bars: [['QDA A %', qda(thickness)], ['LDA A %', lda], ['Naive Bayes A %', naive]],
          result: 'For errors (1, ' + thickness + ') and A correlation ' + correlation + ', QDA gives A ' +
            qda(thickness).toFixed(2) + '%. Both models that lose the opposite correlations give 50%.',
          plot: {x: 'Thickness error', y: 'Chance of A %', series: [
            {name: 'QDA', points: curve, type: 'line'},
            {name: 'Shared or diagonal', points: [[-2, 50], [2, 50]], type: 'line'},
            {name: 'Sheet', points: [[thickness, qda(thickness)]], type: 'dots'}
          ]}
        }
      },
      idea: 'Quadratic discriminant analysis (QDA) uses a separate covariance matrix for each class. LDA pools the within-class covariances. Gaussian naive Bayes allows separate variances but sets all within-class correlations to zero. We hold the class priors equal, give both features unit variance and set the two correlations to opposites. This isolates the information that only the full class-specific matrices can preserve.',
      derive: [
        'For correlation r the covariance has diagonal entries one and off-diagonals r. Its determinant is 1 − r². Negate the off-diagonals and divide by that determinant to get the inverse. The squared distance is (x² − 2rxy + y²)/(1 − r²).',
        'The determinant is the same at r and −r. Subtract the log scores and the squared terms cancel, leaving log odds for A of 2rxy/(1 − r²). At x = y = 1 and r = 0.6 the log odds are 1.2/0.64 = 1.875, giving 86.7% for A.',
        'Set y to zero and the product vanishes, leaving 50%. Negating y reverses the log odds, so the two probabilities at opposite y values must sum to one. Make both checks part of a test.'
      ],
      pitfall: 'At correlation ±1 the determinant vanishes. In real fits, check for repeated features and too few rows per class. Add a small diagonal adjustment if justified and solve linear systems without forming large inverses.',
      quiz: ['Why does pooling the two covariances erase the signal in this example?', 'Every pooled covariance is diagonal', 'The equal and opposite correlations cancel at equal group sizes', 'QDA requires different means', 1, 'With equal weights the off-diagonals average to zero. The two zero means and common unit variances then leave identical class models.'],
      related: 'gaussian-naive-bayes'
    },
    {
      title: 'Combine a number and a yes-or-no feature',
      summary: 'A small extra count keeps a category missing from training from ruling out a class forever.',
      prompt: 'A recycler identifies cartons by weight deviation and a printed star. None of the four type A cartons in training has a star. Should a star always rule out A?',
      controls: [['Weight deviation', -2, 4, 0.1, 0.5, ' g'], ['Added count per outcome', 0, 3, 0.25, 1]],
      run: function run(x, alpha) {
        // Each row holds weight deviation and a star indicator.
        const groups = [
          [[-1, 0], [-1, 0], [1, 0], [1, 0]],
          [[1, 1], [1, 0], [3, 1], [3, 1]]
        ]
        const sum = values => values.reduce((s, v) => s + v, 0)
        const models = groups.map(rows => {
          const n = rows.length
          const center = sum(rows.map(([v]) => v)) / n
          const variance = sum(rows.map(([v]) => (v - center) ** 2)) / n
          const stars = sum(rows.map(([, star]) => star))
          return {center, variance, p: (stars + alpha) / (n + 2 * alpha)}
        })
        function chanceB(star) {
          const scores = models.map(m => {
            const gaussian = -0.5 * (Math.log(m.variance) + (x - m.center) ** 2 / m.variance)
            return gaussian + Math.log(star ? m.p : 1 - m.p)
          })
          // If A has zero likelihood, its log score is negative infinity.
          const largest = Math.max(...scores)
          const mass = scores.map(s => Math.exp(s - largest))
          return 100 * mass[1] / sum(mass)
        }
        return {
          bars: [['B with star %', chanceB(true)], ['B without star %', chanceB(false)]],
          result: 'With added count ' + alpha + ', the fitted star rate for A is ' +
            (100 * models[0].p).toFixed(1) + '%. At ' + x + ' g a starred carton gets ' +
            chanceB(true).toFixed(2) + '% probability of B.'
        }
      },
      idea: 'Naive Bayes assumes features are independent once the class is known. This lets us combine a Gaussian density for a continuous measurement with a Bernoulli probability for a yes-or-no mark. Add the two log terms within each class. Here the two classes have equal priors, so those terms cancel. We add a small count to both possible mark outcomes to prevent an unseen category from getting probability zero.',
      derive: [
        'A has four cartons and no stars. B has four cartons and three stars. Add α to both the star and no-star counts. The estimated rate is (stars + α)/(4 + 2α). At α = 1 the rates are 1/6 and 4/6.',
        'The fitted means are 0 and 2 with variance one in both classes. At x = 0.5 the Gaussian density ratio B to A is exp(−(1.5² − 0.5²)/2) = exp(−1). For a star multiply by (4/6)/(1/6) = 4.',
        'The resulting odds are 4/exp(1) ≈ 1.47, giving B about 59.5%. With α = 0 the A score for a star is −∞ and the B probability must be exactly 100%. The no-star case still uses both classes.'
      ],
      pitfall: 'If every class gives an observed category probability zero, subtracting the maximum log score fails because all scores are −∞. Use positive smoothing or flag the input explicitly. Check constant numeric features for zero variance separately.',
      quiz: ['Why add twice the extra count to the denominator?', 'There are two classes', 'The weight is measured twice', 'Both star and no-star receive the extra count', 2, 'The denominator counts outcomes within one class. The two adjusted counts must sum to that adjusted total.'],
      related: 'gaussian-naive-bayes'
    }
  ]
}
