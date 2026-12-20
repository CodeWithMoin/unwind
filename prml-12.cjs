module.exports = {
  title: 'Continuous latent variables',
  intro: 'Separate shared signals from sensor noise and discover what a straight projection can miss.',
  lessons: [
    {
      title: 'How much is signal?',
      summary: 'Probabilistic principal component analysis allows measurement noise even along the directions you keep.',
      prompt: 'Four sensors vary together. Their principal directions have variances 10, 5, 3 and 1. Keep two directions. Does all the variation along them belong to the hidden signal?',
      controls: [['Factors kept', 1, 3, 1, 2], ['Fourth variance', 0.5, 3, 0.25, 1]],
      run: function run(kept, last) {
        // Eigenvalues of the centered covariance computed with divisor n.
        const spectrum = [10, 5, 3, last]
        const sum = xs => xs.reduce((s, v) => s + v, 0)
        const noise = sum(spectrum.slice(kept)) / (spectrum.length - kept)
        const loads = spectrum.map((v, j) => j < kept ? Math.sqrt(v - noise) : 0)
        const signal = loads.map(w => w * w)
        const total = sum(spectrum)
        const points = values => values.map((v, i) => [i + 1, v])
        return {
          plot: { x: 'Direction', y: 'Variance', series: [
            { name: 'Observed', type: 'both', points: points(spectrum) },
            { name: 'Fitted', type: 'both', points: points(signal.map(v => v + noise)) },
            { name: 'Signal', type: 'both', points: points(signal) }
          ] },
          bars: [['PCA retained (%)', 100 * sum(spectrum.slice(0, kept)) / total],
            ['Factor signal (%)', 100 * sum(signal) / total], ['Total noise (%)', 400 * noise / total]],
          result: `Each direction gets ${noise.toFixed(2)} variance units of noise. The hidden factors supply ${sum(signal).toFixed(2)} of ${total.toFixed(2)} total units, while ordinary PCA retains ${sum(spectrum.slice(0, kept)).toFixed(2)}.`
        }
      },
      idea: 'A latent variable is a quantity we infer from what we can measure. Probabilistic principal component analysis (PPCA) generates a centered observation as x = Wz + ε. The hidden coordinates z are independent standard normal draws. The loading matrix W maps them to the sensors. Independent Gaussian noise ε has the same variance in every direction. Ordinary PCA instead describes how much observed variance a projection preserves.',
      derive: [
        'Independence makes the covariance of x equal to WWᵀ + vI, where v is noise variance and I is the identity. In a retained principal direction with observed variance λ, a loading of length √(λ − v) supplies the signal.',
        'If m discarded directions have variances summing to S, twice their negative log likelihood per row is m log v + S/v plus a constant. Its derivative (mv − S)/v² changes from negative to positive at v = S/m.',
        'Keep two directions. Noise variance is (3 + 1)/2 = 2. The loadings have lengths √8 and √3. Signal totals 8 + 3 = 11 of 19 variance units. Noise totals 4 × 2 = 8. Ordinary PCA retains 10 + 5 = 15.'
      ],
      pitfall: 'The discarded variances 3 and 1 both become 2 in this fit. If sensor errors differ systematically, factor analysis allows separate noise variances per sensor. The fitted covariance also cannot identify a unique rotation of the hidden factors.',
      quiz: ['What happens if a retained variance equals the fitted noise variance?', 'Its loading length equals the variance', 'Its loading length is zero', 'Its noise vanishes', 1, 'Subtracting the common noise leaves zero signal variance. One retained coordinate can therefore contribute no new signal.'],
      related: 'pca-svd'
    },
    {
      title: 'Learn a hidden signal with EM',
      summary: 'Learning from a hidden quantity requires accounting for uncertainty about its value as well as its average.',
      prompt: 'A sensor reports −3, −1, 1 and 3. Noise variance is known to be one. Starting with gain one, can repeated estimates of the hidden input recover the gain?',
      controls: [['EM rounds', 0, 25, 1, 1], ['Starting gain', 0, 4, 0.1, 1]],
      run: function run(rounds, initial) {
        const readings = [-3, -1, 1, 3]
        let gain = initial
        const path = [[0, gain]]
        for (let t = 1; t <= rounds; t++) {
          const variance = 1 / (1 + gain ** 2)
          let cross = 0
          let second = 0
          for (const x of readings) {
            const mean = variance * gain * x
            cross += x * mean
            second += variance + mean ** 2
          }
          gain = cross / second
          path.push([t, gain])
        }
        const variance = 1 / (1 + gain ** 2)
        const mean = variance * gain * 3
        return {
          plot: { x: 'Round', y: 'Gain', series: [
            { name: 'EM', type: 'both', points: path },
            { name: 'Positive optimum', type: 'line', points: [[0, 2], [Math.max(1, rounds), 2]] }
          ] },
          bars: [['Starting gain', initial], ['Current gain', gain], ['Optimal magnitude', 2]],
          result: `After ${rounds} updates the gain is ${gain.toFixed(3)}. For reading 3 the estimated hidden input is ${mean.toFixed(3)} with posterior standard deviation ${Math.sqrt(variance).toFixed(3)}.`
        }
      },
      idea: 'Work along one sensor direction with fixed noise variance. The hidden input z is standard normal, the sensor gain w is unknown, and the reading is x = wz + ε. Expectation maximization (EM) alternates two jobs. Infer a distribution for each hidden input using the current gain. Then fit a new gain using the expected products and squares from those distributions. This is the one-factor update with known noise.',
      derive: [
        'The posterior exponent contains z² + (x − wz)². Completing the square gives posterior variance v = 1/(1 + w²) and mean m = vwx. With w = 1 and x = 3, the mean is 1.5 and variance is 0.5.',
        'Minimize the expected sum of (x − wz)² while keeping those distributions fixed. Differentiation gives w next = Σ(xm)/Σ(m² + v), since the expected square of z is m² + v. The first update gives 10/7 ≈ 1.429.',
        'The mean observed square is (9 + 1 + 1 + 9)/4 = 5. The fitted marginal variance is w² + 1. Matching them gives w² = 4, so either sign of 2 maximizes likelihood.'
      ],
      pitfall: 'Start at zero and the posterior means all vanish. The next gain is again zero, despite a better solution. Try several nonzero starts. A Bayesian treatment can also penalize unnecessary loading columns through separate prior precisions.',
      quiz: ['Drop v from the denominator of the first gain update. What happens?', 'The update stays at 10/7', 'The gain becomes zero', 'The gain jumps to 2', 2, 'At the first step Σm² = 5, while Σv = 2. Dividing 10 by 5 happens to land at the optimum here, but treats uncertain hidden values as known and changes the algorithm.'],
      related: 'gaussian-mixtures'
    },
    {
      title: 'Center a kernel before PCA',
      summary: 'A curved feature can reveal structure that a straight projection of the original measurements misses.',
      prompt: 'Five voltage offsets run from −2 to 2. A fault might depend on size regardless of sign. Will the strongest component capture size or direction when you change the linear weight?',
      controls: [['Linear weight', 0, 3, 0.1, 1], ['Probe voltage', -2, 2, 0.1, 1.5, ' V']],
      run: function run(weight, probe) {
        const x = [-2, -1, 0, 1, 2]
        const mean = row => row.reduce((s, v) => s + v, 0) / row.length
        const dot = (a, b) => a.reduce((s, v, j) => s + v * b[j], 0)
        const kernel = (a, b) => (a * b) ** 2 + weight * a * b
        const matrix = x.map(a => x.map(b => kernel(a, b)))
        const means = matrix.map(mean)
        const grand = mean(means)
        function centered(a) {
          const row = x.map(b => kernel(a, b))
          const avg = mean(row)
          return row.map((v, j) => v - avg - means[j] + grand)
        }
        // Symmetry gives two orthogonal candidate eigenvectors for these five rows.
        const axes = [x.map(v => v * v - 2), x].map(row => {
          const unit = row.map(v => v / Math.hypot(...row))
          const product = x.map(a => dot(centered(a), unit))
          return { unit, value: Math.max(0, dot(product, unit)) }
        })
        const sizeWins = axes[0].value >= axes[1].value - 1e-10
        const best = axes[sizeWins ? 0 : 1]
        const score = a => dot(centered(a), best.unit) / Math.sqrt(best.value)
        const curve = Array.from({ length: 41 }, (_, i) => [i / 10 - 2, score(i / 10 - 2)])
        return {
          plot: { x: 'Offset (V)', y: 'First score', series: [
            { name: 'Projection', type: 'line', points: curve },
            { name: 'Training', type: 'dots', points: x.map(a => [a, score(a)]) },
            { name: 'Probe', type: 'dots', points: [[probe, score(probe)]] }
          ] },
          bars: [['Size variance', axes[0].value / 5], ['Linear variance', axes[1].value / 5]],
          result: `The first component tracks ${sizeWins ? 'squared size' : 'signed voltage'}. At ${probe.toFixed(1)} V its score is ${score(probe).toFixed(3)} in transformed units.`
        }
      },
      idea: 'Kernel PCA runs PCA in a transformed feature space using a table of inner products called the Gram matrix. Here a tiny explicit feature map lets us check the answer. In high dimensions a table indexed by training examples can be much smaller than a covariance matrix indexed by features. Center the transformed features by subtracting each row and column mean of the table and adding the grand mean back once.',
      derive: [
        'Use features (x², √w x), giving kernel K(a,b) = (ab)² + wab. At offsets −2, −1, 0, 1, 2 the means of x² and x are 2 and 0. The centered size column is therefore (2, −1, −2, −1, 2).',
        'Its dot product with the signed column is zero by symmetry. The two squared lengths are 14 and 10w. These are Gram eigenvalues. Divide by five to obtain variances 2.8 and 2w. At w = 1.4 they tie, and the code chooses size.',
        'For a unit Gram eigenvector u with positive eigenvalue λ, the corresponding feature direction has coefficients u/√λ. Dot those coefficients with the centered kernel row of a new voltage. At w = 1 the result is x² − 2, giving 0.25 at 1.5 V.'
      ],
      pitfall: 'A centered input can have a nonzero mean after transformation. Reuse training means for every probe. A nonlinear score also need not uniquely identify the original voltage. Here opposite offsets have identical size scores.',
      quiz: ['At linear weight 2, which direction has greater variance?', 'The signed direction', 'The size direction', 'They tie', 0, 'The signed variance is 2 × 2 = 4, which exceeds 2.8. Its direction preserves the difference between opposite voltages.'],
      related: 'pca-svd'
    },
    {
      title: 'Uncorrelated or independent?',
      summary: 'Two signals can have zero correlation even when knowing one tells you something about the other.',
      prompt: 'Two independent switches each produce −1 or +1. A mixer rotates the signals before recording. Can you undo the mixing by checking correlations alone?',
      controls: [['Mixer angle', 0, 90, 5, 45, '°'], ['Undo rotation', 0, 90, 5, 0, '°']],
      run: function run(mix, undo) {
        const theta = (mix - undo) * Math.PI / 180
        const c = Math.cos(theta)
        const s = Math.sin(theta)
        const sources = [[-1,-1], [-1,1], [1,-1], [1,1]]
        const rows = sources.map(([a, b]) => [c * a - s * b, s * a + c * b])
        const average = f => rows.reduce((sum, [x, y]) => sum + f(x, y), 0) / rows.length
        const cross = average((x, y) => x * y)
        const joint = average((x, y) => x * x * y * y)
        const product = average(x => x * x) * average((x, y) => y * y)
        return {
          plot: { x: 'Output one', y: 'Output two', series: [
            { name: 'Sources', type: 'dots', points: sources },
            { name: 'Recovered', type: 'dots', points: rows }
          ] },
          bars: [['Mean of x²y²', joint], ['Mean x² × mean y²', product]],
          result: `At a net rotation of ${mix - undo}°, covariance is ${Math.abs(cross).toFixed(3)}. The gap between the two fourth-moment calculations is ${Math.abs(joint - product).toFixed(3)}.`
        }
      },
      idea: 'Independent component analysis (ICA) tries to recover independent sources from mixtures. After centering and scaling the principal directions to unit variance, a step called whitening, rotations still preserve zero correlation. Non-Gaussian sources can reveal the rotation through higher moments such as averages of fourth powers. Here we compare the average product of squared outputs with the product of their individual mean squares.',
      derive: [
        'For independent fair switches a and b, the means are zero, the variances are one and E[ab] = 0. Rotate to x = ca − sb and y = sa + cb, with c and s the cosine and sine. Then E[xy] = cs(1 − 1) = 0.',
        'At 45°, x = (a − b)/√2 and y = (a + b)/√2. One output must be zero, so E[x²y²] = 0. Both outputs still have variance one, giving E[x²]E[y²] = 1. Independence would require equality.',
        'Undo the 45° rotation and x² = y² = 1 on every draw. The difference falls to zero. A 90° net rotation also recovers independent signals with swapped names and a sign flip.'
      ],
      pitfall: 'A single moment test can disprove independence but cannot establish it in general. Independent standard Gaussian sources remain independent after any orthogonal rotation. For nonlinear compression, an autoencoder instead learns a narrow representation by training a decoder to reconstruct its inputs.',
      quiz: ['Why can covariance alone never choose an angle here?', 'There are too few possible angles', 'Every rotation preserves the identity covariance matrix', 'Every rotation preserves independence', 1, 'For a rotation R, the transformed covariance is RIRᵀ = I. The squared signals expose dependence that this matrix misses.']
    }
  ]
}
