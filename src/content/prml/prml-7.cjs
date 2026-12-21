module.exports = {
  title: 'Sparse kernel machines',
  intro: 'Find out which training examples still matter after fitting a classifier or a regression curve.',
  lessons: [
    {
      title: 'Which points support the boundary?',
      summary: 'A correctly classified point can still shape the boundary if its score leaves too little room.',
      prompt: 'Four parts sit at offsets −2, −1, 1 and 2. Their signs give the labels. As mistakes become more costly, which pair stops influencing the fit first?',
      controls: [['Violation cost', 0.01, 1, 0.01, 0.2]],
      run: function run(cost) {
        // Symmetry permits a zero intercept. Check the two corners at 0.5 and 1.
        const loss = (w, d) => Math.max(0, 1 - w * d)
        const objective = w => w * w / 2 + 2 * cost * (loss(w, 1) + loss(w, 2))
        const candidates = [0.5, 1, Math.min(0.5, 6 * cost), Math.min(1, Math.max(0.5, 2 * cost))]
        const w = candidates.reduce((a, b) => objective(a) <= objective(b) ? a : b)
        // Each pair has equal dual weights. Together they give w = 2a + 4b.
        const inner = Math.min(cost, w / 2)
        const outer = Math.max(0, (w - 2 * inner) / 4)
        const curve = Array.from({length: 61}, (_, i) => [i / 50, objective(i / 50)])
        return {
          bars: [['Each inner weight', inner], ['Each outer weight', outer], ['Weight cap', cost]],
          result: 'At cost ' + cost + ' the slope is ' + w.toFixed(3) + ' and each inner point has slack ' +
            loss(w, 1).toFixed(3) + '. All four labels are correct with ' + (outer > 1e-10 ? 4 : 2) + ' support vectors.',
          plot: {x: 'Slope', y: 'Objective', series: [
            {name: 'Training objective', points: curve, type: 'line'},
            {name: 'Minimum', points: [[w, objective(w)]], type: 'dots'}
          ]}
        }
      },
      idea: 'A support vector machine (SVM) uses the sign of a score for classification. Multiply the score by the correct label to get the signed score. A point below one incurs hinge loss, the shortfall called slack. The margin is the distance from the boundary to the unit-score line. A small weight norm makes this margin wide. The cost C sets how much the fit pays to reduce slack.',
      derive: [
        'For a symmetric solution with score wx, the inner pair has signed score w and the outer pair 2w. Minimize w²/2 + 2C[max(0,1 − w) + max(0,1 − 2w)]. Below w = 0.5 the derivative is w − 6C. Between 0.5 and 1 it is w − 2C.',
        'At C = 0.2 the derivative jumps from −0.7 to 0.1 at w = 0.5, placing the minimum there. Inner points have slack 0.5. Outer points land exactly on the margin. The distance from zero to score one is 1/w = 2.',
        'The dual prediction uses Σ αᵢ yᵢ k(xᵢ,x) plus the intercept. Here k(u,x) = ux. Inner points inside the margin get weight a = C. Solving w = 2a + 4b gives outer weight b = 0.025. At C = 0.25 that weight reaches zero.'
      ],
      pitfall: 'A point exactly on the margin can have zero weight. Count positive dual weights with numerical tolerance. Unlike hinge loss, logistic loss keeps changing beyond signed score one, so well-classified points can still influence logistic regression.',
      quiz: ['At C = 0.4 the optimum slope is 0.8. What happens to the outer pair?', 'It has negative slack', 'Its weights vanish', 'Its labels are wrong', 1, 'Both signed scores are 1.6, beyond the margin. Their hinge losses are flat at zero and the inner pair supplies the whole slope.'],
      related: 'kernel-svm'
    },
    {
      title: 'Ignore small errors in regression',
      summary: 'A tolerance band lets a regression model ignore small misses and spend its effort on larger ones.',
      prompt: 'A motor should respond by three units for each unit of input. With tests at −1 and 1, how flat a response can you accept before paying for a miss?',
      controls: [['Tolerance', 0, 3, 0.1, 0.5, ' units'], ['Cost per excess unit', 0.1, 2, 0.1, 1]],
      run: function run(epsilon, cost) {
        const slope = Math.min(2 * cost, 3 - epsilon)
        const residual = 3 - slope
        const excess = Math.max(0, residual - epsilon)
        const segment = offset => [[-1, -slope + offset], [1, slope + offset]]
        return {
          bars: [['Absolute miss', residual], ['Free allowance', epsilon], ['Charged excess', excess]],
          result: 'At cost ' + cost + ' the fitted slope is ' + slope.toFixed(2) +
            '. Each test misses by ' + residual.toFixed(2) + ' units and pays for ' + excess.toFixed(2) + ' units.',
          plot: {x: 'Input', y: 'Response', series: [
            {name: 'Upper limit', points: segment(epsilon), type: 'line'},
            {name: 'Tests', points: [[-1, -3], [1, 3]], type: 'dots'},
            {name: 'Lower limit', points: segment(-epsilon), type: 'line'}
          ]}
        }
      },
      idea: 'Support vector regression places a tube around the fitted curve. Its center sits halfway between the two limits. A target inside the tube contributes no loss. Outside, the loss is the distance past the nearest edge. Two slack variables can represent excess above and below, with only one needed at a time. This makes it possible to express predictions using only examples on or outside the tube.',
      derive: [
        'The symmetric fit wx has intercept zero. Both tests have absolute residual |3 − w|. With tolerance ε, the objective is w²/2 + 2C max(0, |3 − w| − ε).',
        'The flattest slope reaching the tube is 3 − ε for 0 ≤ ε ≤ 3. Below this the derivative is w − 2C, so the optimal slope is the smaller of 2C and 3 − ε.',
        'At C = 1 and ε = 0.5 the optimum is 2. Both misses are one unit, but each pays for only 0.5. Raising C to 1.5 moves the slope to 2.5, where both targets just touch the tube.'
      ],
      pitfall: 'Tolerance has the same units as the response. Convert it when you rescale targets. A wide tube can erase meaningful variation, so compare validation error and the number of retained examples together.',
      quiz: ['With tolerance 0.5, how much loss does an absolute miss of 0.3 incur before multiplying by C?', '0', '0.2', '0.3', 0, 'The loss is max(0, 0.3 − 0.5). The model pays nothing for this miss.'],
      related: 'kernel-svm'
    },
    {
      title: 'Let the evidence remove a feature',
      summary: 'A Bayesian model can discard a feature when its apparent signal is small compared with the noise.',
      prompt: 'A vibration detector tests one candidate waveform. Its measured projection is noisy. How large must that projection be before the data support keeping the waveform?',
      controls: [['Measured projection', -3, 3, 0.1, 2], ['Noise variance', 0.25, 2, 0.25, 1]],
      run: function run(signal, noise) {
        // Unit-length waveform. All perpendicular measurements cancel from the comparison.
        const variance = Math.max(0, signal ** 2 - noise)
        const gain = variance / (noise + variance)
        const mean = gain * signal
        const posterior = gain * noise
        const score = v => 0.5 * (Math.log(noise + v) + signal ** 2 / (noise + v))
        const curve = Array.from({length: 91}, (_, i) => [i / 10, score(i / 10)])
        return {
          bars: [['Prior variance', variance], ['Weight variance', posterior], ['New reading variance', posterior + noise]],
          result: 'Projection ' + signal + (variance === 0 ? ' drops the waveform' : ' keeps the waveform') +
            ' with fitted weight ' + mean.toFixed(3) + '. A repeat measurement has variance ' + (posterior + noise).toFixed(3) + '.',
          plot: {x: 'Prior variance', y: 'Negative log evidence', series: [
            {name: 'Up to a constant', points: curve, type: 'line'},
            {name: 'Chosen variance', points: [[variance, score(variance)]], type: 'dots'}
          ]}
        }
      },
      idea: 'A relevance vector machine gives each basis weight a Gaussian prior with its own precision, the inverse of variance. Fit the precisions by maximizing the evidence after averaging over the unknown weights. When a variance reaches zero, that basis disappears. If each basis is centered on a training point, the surviving centers are relevance vectors. This lab isolates a single unit-length basis and assumes known independent Gaussian noise.',
      derive: [
        'Let s = w + e be the projection, with independent weight w of variance v and noise e of variance r, both centered Gaussian. Integrating out w gives s variance v + r. Ignoring a constant, its negative log density is [ln(v + r) + s²/(v + r)]/2.',
        'The derivative is (v + r − s²)/(2(v + r)²). Because v cannot be negative, the best value is max(0, s² − r). At s = 2 and r = 1, v = 3. At s = 1 the best variance is zero.',
        'Gaussian conditioning gives weight mean sv/(v + r) = 1.5 and variance vr/(v + r) = 0.75 at the initial settings. Predicting another noisy projection adds r back to give variance 1.75.'
      ],
      pitfall: 'Correlated basis functions compete to explain the same observations. The one-feature threshold then needs to account for the covariance from other bases. A dropped feature alone does not prove the underlying signal is absent.',
      quiz: ['At signal −2 and noise variance 1, what prior variance does the evidence choose?', 'Zero because the signal is negative', 'One because the noise variance is one', 'Three because the squared projection is four', 2, 'The evidence depends on the squared projection. The posterior mean changes sign, while the fitted variance stays the same.'],
      related: 'likelihood'
    }
  ]
}
