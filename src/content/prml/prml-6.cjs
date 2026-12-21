module.exports = {
  title: 'Kernel methods',
  intro: 'Use similarity to fit curves, borrow information from neighbors and measure how far one reading can reach.',
  lessons: [
    {
      title: 'Fit a curve using pairs of examples',
      summary: 'A kernel compares two examples directly, so you can fit a curve without writing out every feature.',
      prompt: 'A calibration bench measures output 2 at setting zero and 5 at setting one. Can a model with just two example weights reproduce the prediction from three feature weights?',
      controls: [['New setting', -1, 2, 0.1, 1.5], ['Ridge penalty', 0, 4, 0.1, 1]],
      run: function run(x, penalty) {
        const kernel = (a, b) => (1 + a * b) ** 2
        // Solve (K + penalty I) a = y for the two example weights.
        const first = kernel(0, 0) + penalty
        const second = kernel(1, 1) + penalty
        const cross = kernel(0, 1)
        const det = first * second - cross ** 2
        const a = (second * 2 - cross * 5) / det
        const b = (first * 5 - cross * 2) / det
        const predict = t => a * kernel(0, t) + b * kernel(1, t)
        const weights = [a + b, Math.SQRT2 * b, b]
        const explicit = weights[0] + weights[1] * Math.SQRT2 * x + weights[2] * x ** 2
        const curve = Array.from({length: 61}, (_, i) => [-1 + i / 20, predict(-1 + i / 20)])
        return {
          bars: [['Using kernels', predict(x)], ['Using features', explicit]],
          result: 'The two example weights are ' + a.toFixed(3) + ' and ' + b.toFixed(3) +
            '. At setting ' + x + ' both calculations predict ' + explicit.toFixed(3) + ' output units.',
          plot: {x: 'Setting', y: 'Output', series: [
            {name: 'Kernel fit', points: curve, type: 'line'},
            {name: 'Readings', points: [[0, 2], [1, 5]], type: 'dots'},
            {name: 'Prediction', points: [[x, explicit]], type: 'dots'}
          ]}
        }
      },
      idea: 'A feature map turns a setting into a list of numbers. A kernel computes the dot product of two such lists. The Gram matrix K collects those comparisons for every pair of training rows. In the dual form of ridge regression we solve for one weight per row. This can be cheaper when a row has far more features than there are examples. Here the penalty covers every weight, including the constant.',
      derive: [
        'Use features φ(x) = (1, √2 x, x²). Multiplying matching entries and summing gives k(x,z) = 1 + 2xz + x²z² = (1 + xz)². This guarantees a valid kernel because cᵀKc equals the squared length of Σ cᵢφ(xᵢ).',
        'Stack the feature rows in Φ. The ridge normal equation is (ΦᵀΦ + λI)w = Φᵀy. Set w = Φᵀa. Then solving (ΦΦᵀ + λI)a = y satisfies that equation. Since ΦΦᵀ = K, only comparisons enter the solve.',
        'At λ = 1 the equations are 2a + b = 2 and a + 5b = 5. Thus a = 5/9 and b = 8/9. At x = 1.5 the prediction is 5/9 + (8/9)(2.5)² = 55/9 ≈ 6.11.'
      ],
      pitfall: 'Symmetry alone cannot guarantee a valid kernel. A matrix with diagonal ones and both off-diagonals 1.2 gives (1, −1) a quadratic form of −0.4. A negative value rules it out. Prefer kernels built from known feature maps or valid sums and products.',
      quiz: ['If there are 40 rows and 10,000 features, what size is K?', '40 by 40', '40 by 10,000', '10,000 by 10,000', 0, 'Each entry compares two rows. The dual solve scales with the number of examples, even when the feature list is enormous.'],
      related: 'ridge-and-lasso'
    },
    {
      title: 'Turn nearby readings into a local average',
      summary: 'Give nearby readings more say and divide by the total weight to keep the prediction on their scale.',
      prompt: 'Three rain gauges record 2, 10 and 4 millimeters. Predict rainfall between them. Will a wider neighborhood raise or lower the estimate near the wettest gauge?',
      controls: [['Position', 0, 8, 0.2, 4, ' km'], ['Width', 0.5, 6, 0.5, 2, ' km']],
      run: function run(position, width) {
        const gauges = [[0, 2], [4, 10], [8, 4]]
        function weights(x) {
          const raw = gauges.map(([t]) => Math.exp(-0.5 * ((x - t) / width) ** 2))
          const total = raw.reduce((s, v) => s + v, 0)
          return raw.map(v => v / total)
        }
        const rain = x => weights(x).reduce((s, w, i) => s + w * gauges[i][1], 0)
        const curve = Array.from({length: 81}, (_, i) => [i / 10, rain(i / 10)])
        return {
          bars: weights(position).map((w, i) => ['Gauge ' + (i + 1) + ' %', 100 * w]),
          result: 'At ' + position + ' km the middle gauge gets ' + (100 * weights(position)[1]).toFixed(1) +
            '% of the weight. The predicted rainfall is ' + rain(position).toFixed(2) + ' mm.',
          plot: {x: 'Position in km', y: 'Rain in mm', series: [
            {name: 'Local average', points: curve, type: 'line'},
            {name: 'Gauges', points: gauges, type: 'dots'},
            {name: 'Prediction', points: [[position, rain(position)]], type: 'dots'}
          ]}
        }
      },
      idea: 'A radial basis function gives a response based on distance from a center. Here each gauge is a center and its response decays like a bell curve. Nadaraya–Watson regression normalizes those responses and uses them as weights on the observed rainfall. A narrow width favors the closest gauge. A very large width gives all gauges nearly equal say. A radial basis network can instead learn a separate coefficient for each center.',
      derive: [
        'At position x assign raw weight rᵢ = exp(−(x − xᵢ)²/(2h²)) to gauge i, with width h. The best local constant m minimizes Σ rᵢ(yᵢ − m)².',
        'The derivative 2Σ rᵢ(m − yᵢ) vanishes when m = Σ rᵢyᵢ / Σ rᵢ. At 4 km with h = 2 the weights before division are exp(−2), 1 and exp(−2).',
        'Divide 10 + 6 exp(−2) by 1 + 2 exp(−2) to get about 8.51 mm. All normalized weights are nonnegative and sum to one, so even the peak cannot exceed 10 mm.'
      ],
      pitfall: 'Far from every gauge, normalizing tiny weights can make a weak comparison look decisive. Check distance to the nearest site and validate widths on held-out locations.',
      quiz: ['What if every raw weight is multiplied by seven?', 'Rainfall increases sevenfold', 'The prediction stays fixed', 'The closest gauge takes all the weight', 1, 'Both the weighted sum of readings and the sum of weights grow by seven, so the ratio stays fixed.'],
      related: 'nearest-neighbors'
    },
    {
      title: 'Condition a Gaussian process on a reading',
      summary: 'One reading changes nearby predictions more than distant ones and leaves uncertainty about the next measurement.',
      prompt: 'At the trailhead a depth gauge reads two meters above normal. Move along the trail and adjust gauge noise. How far should you trust the reading?',
      controls: [['Distance', 0, 6, 0.1, 2, ' km'], ['Noise variance', 0, 2, 0.05, 0.25, ' m²']],
      run: function run(distance, noise) {
        const covariance = x => Math.exp(-0.5 * (x / 2) ** 2)
        const mean = x => 2 * covariance(x) / (1 + noise)
        const variance = x => 1 - covariance(x) ** 2 / (1 + noise)
        const band = sign => Array.from({length: 61}, (_, i) => {
          const x = i / 10
          return [x, mean(x) + sign * 1.96 * Math.sqrt(variance(x))]
        })
        const latent = variance(distance)
        return {
          bars: [['Prior variance', 1], ['True depth variance', latent], ['New reading variance', latent + noise]],
          result: 'At ' + distance + ' km the expected deviation is ' + mean(distance).toFixed(2) +
            ' m. The true depth has variance ' + latent.toFixed(3) + ' m² and a new reading has ' +
            (latent + noise).toFixed(3) + ' m².',
          plot: {x: 'Distance in km', y: 'Deviation in m', series: [
            {name: 'Mean', points: band(0), type: 'line'},
            {name: 'Lower 95%', points: band(-1), type: 'line'},
            {name: 'Upper 95%', points: band(1), type: 'line'}
          ]}
        }
      },
      idea: 'A Gaussian process (GP) describes a distribution over curves. At any finite list of positions the unknown heights have a joint Gaussian distribution. Its mean gives the baseline and its kernel gives the covariance between positions. For example, independent standard Gaussian feature weights give covariance φ(x)ᵀφ(z). Here we use a bell-shaped covariance and condition on a single noisy reading. The two outer curves mark pointwise uncertainty about true depth.',
      derive: [
        'Let Y be the trailhead reading and F the true deviation at distance x. Both start with mean zero. Var(F) = 1, Var(Y) = 1 + v for noise variance v, and cov(F,Y) = k = exp(−x²/8).',
        'Choose a so F − aY is uncorrelated with Y. Solving k − a(1 + v) = 0 gives a = k/(1 + v). For joint Gaussians that residual is independent of Y, so observing Y = 2 gives mean 2a and residual variance 1 − k²/(1 + v).',
        'At x = 2 and v = 0.25, k ≈ 0.607. The mean becomes 0.970 m and the variance falls to 0.706 m². Independent noise in a future reading adds 0.25 m² back, giving 0.956 m².'
      ],
      pitfall: 'The bands assume the kernel and noise level are known. Check coverage on new locations. For binary readings a logistic link breaks exact Gaussian conditioning, so classification often needs a Gaussian approximation around the posterior mode.',
      quiz: ['What happens very far from the reading as covariance approaches zero?', 'The mean stays at two', 'True depth becomes certain', 'The latent distribution returns to its prior', 2, 'The reading’s weight and the variance reduction both vanish. A distant site learns almost nothing from this observation.'],
      related: 'uncertainty'
    },
    {
      title: 'Learn how far similarity extends',
      summary: 'Two nearby readings that disagree give less support to a model that expects very smooth changes.',
      prompt: 'Two sensors a kilometer apart report deviations from normal. The first reads one. Change the second and predict which length scale gives the observed pair the highest density.',
      controls: [['Second deviation', -2, 2, 0.1, 1], ['Length scale', 0.2, 5, 0.1, 2, ' km']],
      run: function run(second, length) {
        function score(scale) {
          const d = 1.1
          const k = Math.exp(-0.5 / scale ** 2)
          const det = d * d - k * k
          const fit = (d * (1 + second ** 2) - 2 * k * second) / (2 * det)
          const volume = 0.5 * Math.log(det)
          return {fit, volume, total: fit + volume + Math.log(2 * Math.PI)}
        }
        const curve = Array.from({length: 49}, (_, i) => [(i + 2) / 10, score((i + 2) / 10).total])
        const best = curve.reduce((a, b) => a[1] <= b[1] ? a : b)
        const now = score(length)
        return {
          bars: [['Data term', now.fit], ['Log volume term', now.volume]],
          result: 'At ' + length + ' km the negative log evidence is ' + now.total.toFixed(3) +
            ' nats. The lowest value on this grid is ' + best[1].toFixed(3) + ' at ' + best[0] + ' km.',
          plot: {x: 'Length in km', y: 'Negative log evidence', series: [
            {name: 'Model score', points: curve, type: 'line'},
            {name: 'Selected', points: [[length, now.total]], type: 'dots'}
          ]}
        }
      },
      idea: 'The length scale controls how quickly covariance falls with distance. To compare scales we integrate out the possible function values and ask how much density the resulting model gives the readings. This density is the marginal likelihood, or evidence. A smaller negative log evidence is better. The score balances a penalty for unlikely readings against a term reflecting how widely the model spreads probability across possible readings.',
      derive: [
        'With signal variance 1 and noise variance 0.1, the two diagonal entries of the observation covariance C are d = 1.1. At length ℓ the off-diagonals are k = exp(−1/(2ℓ²)). Its determinant D = d² − k².',
        'The Gaussian negative log density for y = (1,b) is ½ yᵀC⁻¹y + ½ ln D + ln(2π). Swapping the diagonal entries and negating the off-diagonals before dividing by D gives data term [d(1 + b²) − 2kb]/(2D).',
        'At ℓ = 2, k ≈ 0.882. Equal readings give data term 1/(d + k) ≈ 0.50. Opposite readings give 1/(d − k) ≈ 4.60. The log volume term is identical for those pairs, so disagreement is costly at long scales.'
      ],
      pitfall: 'A winning endpoint may mean the grid is too narrow or two readings cannot pin down a scale. In several dimensions, separate length scales can reduce sensitivity to irrelevant inputs. Standardize units and check predictive performance before interpreting them.',
      quiz: ['Why can the log volume term be negative?', 'A variance became negative', 'The positive determinant is below one', 'The covariance is necessarily invalid', 1, 'The logarithm of a positive number below one is negative. The covariance can remain perfectly valid.'],
      related: 'likelihood'
    }
  ]
}
