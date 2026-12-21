module.exports = {
  title: 'Linear classifiers for bird calls',
  intro: 'Turn noisy field recordings into scores, then compare ways to turn those scores into species probabilities.',
  lessons: [
    {
      title: 'Choose a useful projection',
      summary: 'A feature that separates the averages may still be misleading if it varies widely within each group.',
      prompt: 'Two birds differ more in pitch than duration, but their pitch varies wildly. How much pitch should you mix into a score based on duration?',
      controls: [['Pitch weight', 0, 2, 0.05, 1], ['Pitch variance', 1, 20, 1, 10]],
      run: function run(weight, variance) {
        const gap = w => 2 * w + 1
        const spread = w => variance * w * w + 1
        const fisher = w => gap(w) ** 2 / spread(w)
        const best = 2 / variance
        const curve = Array.from({ length: 81 }, (_, i) => [i / 40, fisher(i / 40)])
        return {
          bars: [['Current ratio', fisher(weight)], ['Best ratio', fisher(best)]],
          result: 'Pitch weight ' + weight + ' separates the means by ' + gap(weight).toFixed(2) +
            ' score units with within-species variance ' + spread(weight).toFixed(2) +
            '. The best separation relative to spread occurs at weight ' + best.toFixed(3) + '.',
          plot: { x: 'Pitch weight', y: 'Fisher ratio', series: [
            { name: 'Separation', type: 'line', points: curve },
            { name: 'Selected', type: 'dots', points: [[weight, fisher(weight)]] },
            { name: 'Best', type: 'dots', points: [[best, fisher(best)]] }
          ] }
        }
      },
      idea: 'Projection turns several features into one score by taking a weighted sum. Fisher’s discriminant chooses a direction that separates the class means relative to the variation within each class. Measuring the gap alone is misleading because multiplying all weights by ten would make the gap ten times larger without changing the ranking. We fix the duration weight at one and adjust the pitch weight.',
      derive: [
        'Let the two species’ mean feature vectors differ by (2, 1) in pitch and duration units. Inside each species assume zero covariance and variances v and 1. The score w × pitch + duration has mean gap 2w + 1 and variance vw² + 1.',
        'Divide squared gap by average within-class variance. The ratio J = (2w + 1)²/(vw² + 1) has derivative 2(2w + 1)(2 − vw)/(vw² + 1)². For nonnegative weights it rises until w = 2/v and then falls.',
        'At v = 10, equal weights give 9/11 ≈ 0.82. Weight 0.2 gives 1.4²/1.4 = 1.4. In several dimensions, solve S w = m₂ − m₁ with S the within-class covariance matrix to get the corresponding direction.'
      ],
      pitfall: 'The direction alone gives no decision threshold or calibrated probability. Choose a threshold using held-out examples and costs. With many features and few calls, S can be singular. Adding a small positive diagonal can stabilize the solve.',
      quiz: ['If pitch variance falls from ten to two, where is the best weight?', '0.2', '1', '2', 1, 'The optimum is two divided by the pitch variance. Less scatter makes the larger pitch gap more useful.']
    },
    {
      title: 'Model the sound or the label?',
      summary: 'Learning how each bird sounds can lead to the same probability rule as learning labels directly.',
      prompt: 'A trill occurs in 75% of warbler calls and 25% of finch calls. Does hearing one guarantee the warbler is more likely? Change how common warblers are.',
      controls: [['Warbler share', 5, 95, 5, 20, '%'], ['Recording', 0, 1, 1, 1, '', ['No trill', 'Trill']]],
      run: function run(share, trill) {
        const prior = share / 100
        const warbler = prior * (trill ? 0.75 : 0.25)
        const finch = (1 - prior) * (trill ? 0.25 : 0.75)
        const bayes = warbler / (warbler + finch)
        const intercept = Math.log(prior / (1 - prior)) - Math.log(3)
        const slope = Math.log(9)
        const score = intercept + slope * trill
        const logistic = 1 / (1 + Math.exp(-score))
        return {
          bars: [['Prior %', share], ['Bayes %', 100 * bayes], ['Logistic %', 100 * logistic]],
          result: (trill ? 'A trill' : 'No trill') + ' changes the warbler chance from ' + share +
            '% to ' + (100 * bayes).toFixed(1) + '%. The matching logistic score is ' + score.toFixed(3) + '.'
        }
      },
      idea: 'A generative model describes how often each species appears and what recordings each species produces. A discriminative model estimates the chance of a species given a recording directly. Both can give the same prediction. Here we derive the coefficients of a logistic rule from known sound frequencies. Fitting that rule directly to labeled calls would instead maximize the probability of the observed labels given the recorded features.',
      derive: [
        'Let x be one for a trill and zero for silence between notes. With prior warbler share π, the posterior odds are π/(1 − π) times the ratio of the recording probabilities. A trill contributes 0.75/0.25 = 3 and no trill contributes 1/3.',
        'Taking natural logs gives score a = ln(π/(1 − π)) − ln 3 + x ln 9. Converting odds to probability gives 1/(1 + exp(−a)). At π = 0.20 and x = 1, the odds become (1/4) × 3 = 3/4 and the probability is 3/7.',
        'The generative calculation gives the same result directly. Warblers with trills account for 0.20 × 0.75 = 0.15 of all calls. Finches with trills account for 0.80 × 0.25 = 0.20. Divide 0.15 by 0.35 to recover 3/7.'
      ],
      pitfall: 'Multiplying likelihood ratios for several sounds assumes conditional independence given species. Repeated recordings of one trill can inflate confidence. Separate individual birds across training and evaluation to check generalization.',
      quiz: ['At what warbler share does a trill produce even odds?', '75%', '50%', '25%', 2, 'A trill triples prior odds, so start at odds of one to three. That means one warbler in every four calls.'],
      related: 'logistic-regression'
    },
    {
      title: 'Teach three scores to compete',
      summary: 'A softmax update rewards the correct species and takes the most from confident wrong guesses.',
      prompt: 'A recording belongs to species C, but the classifier favors A. Apply one training step. Can adding a thousand to every starting score affect the result?',
      controls: [['Learning rate', 0, 4, 0.25, 1], ['Shared shift', 0, 1000, 20, 0]],
      run: function run(rate, shift) {
        function softmax(scores) {
          const peak = Math.max(...scores)
          const weights = scores.map(a => Math.exp(a - peak))
          const total = weights.reduce((s, v) => s + v, 0)
          return weights.map(v => v / total)
        }
        const scores = [Math.log(4) + shift, Math.log(2) + shift, shift]
        const before = softmax(scores)
        const target = [0, 0, 1]
        const updated = scores.map((s, i) => s - rate * (before[i] - target[i]))
        const after = softmax(updated)
        return {
          bars: ['A', 'B', 'C'].map((label, i) => [label + ' after %', 100 * after[i]]),
          result: 'With a shift of ' + shift + ' and step size ' + rate + ', C moves from ' +
            (100 * before[2]).toFixed(1) + '% to ' + (100 * after[2]).toFixed(1) +
            '%. Its log loss goes from ' + (-Math.log(before[2])).toFixed(3) +
            ' to ' + (-Math.log(after[2])).toFixed(3) + ' nats.'
        }
      },
      idea: 'Softmax converts one score per class into positive probabilities that sum to one. Use cross entropy to train the scores. For a known class this is the negative natural logarithm of its predicted probability, measured in nats. Here we update the scores as free biases for a single observation. With a linear classifier each score also has feature weights, and their derivatives multiply the score derivative by the corresponding feature.',
      derive: [
        'For score aᵢ set pᵢ = exp(aᵢ)/Σ exp(aⱼ). Adding c to all scores multiplies numerator and denominator by exp(c), which cancels. Subtract the largest score before exponentiating to keep every exponential at most one.',
        'For true class C the loss is −a꜀ + ln Σ exp(aⱼ). Differentiating with respect to each score gives pᵢ − tᵢ, where tᵢ is one for C and zero otherwise. The derivatives sum to zero because both probability and target sum to one.',
        'Scores ln 4, ln 2 and 0 give probabilities 4/7, 2/7 and 1/7. With step size one, subtract 4/7 from A, subtract 2/7 from B and add 6/7 to C. Normalize again to see the probability gained by C.'
      ],
      pitfall: 'The common shift makes the raw scores non-unique. Fix a reference class or regularize the weights if estimating individual coefficients. A good step for this one call can hurt other calls that share those weights.',
      quiz: ['Why subtract the largest score before exponentiating?', 'To avoid overflow while preserving all probability ratios', 'To make the winning probability one', 'To remove the least likely class', 0, 'Only score differences matter. A shift of 1,000 could overflow a direct exponential, but the normalized result stays the same.']
    },
    {
      title: 'Average over uncertain classifiers',
      summary: 'Averaging probabilities from plausible classifiers can give a different forecast from using a single best classifier.',
      prompt: 'Eight of ten calls at one sound level came from warblers. Fit one logistic weight. As you move to louder recordings, how does uncertainty in that weight affect the forecast?',
      controls: [['Warblers out of ten', 0, 10, 1, 8], ['Sound level', -4, 4, 0.25, 2]],
      run: function run(count, x) {
        const sigmoid = z => 1 / (1 + Math.exp(-z))
        let mode = 0
        // All training inputs equal one. The weight has a standard normal prior.
        for (let i = 0; i < 8; i++) {
          const p = sigmoid(mode)
          mode += (count - 10 * p - mode) / (1 + 10 * p * (1 - p))
        }
        const p = sigmoid(mode)
        const variance = 1 / (1 + 10 * p * (1 - p))
        // Integrate over the approximate posterior using a fine normal grid.
        let weighted = 0
        let total = 0
        for (let i = -60; i <= 60; i++) {
          const z = i / 10
          const mass = Math.exp(-z * z / 2)
          weighted += mass * sigmoid(x * (mode + Math.sqrt(variance) * z))
          total += mass
        }
        const average = weighted / total
        const plugin = sigmoid(x * mode)
        return {
          bars: [['At best weight %', 100 * plugin], ['Averaged %', 100 * average]],
          result: 'The weight peaks at ' + mode.toFixed(3) + ' with approximate standard deviation ' +
            Math.sqrt(variance).toFixed(3) + '. At level ' + x + ', averaging changes ' +
            (100 * plugin).toFixed(1) + '% to ' + (100 * average).toFixed(1) + '%.'
        }
      },
      idea: 'Bayesian logistic regression treats weights as uncertain. The posterior generally lacks a simple closed form. The Laplace approximation finds its peak, then uses local curvature to fit a Gaussian around it. A steep peak gives a narrow distribution. To predict, average the logistic probability over plausible weights. The code approximates that average with a grid. The model has one weight and no intercept.',
      derive: [
        'All ten training calls have input one. For r warblers and a standard normal prior on w, the log posterior is rw − 10 ln(1 + exp(w)) − w²/2 plus a constant. Write p = 1/(1 + exp(−w)). The first derivative is r − 10p − w.',
        'Negative second derivative gives precision H = 1 + 10p(1 − p). Newton’s update adds (r − 10p − w)/H. For r = 8 it starts at zero, adds 3/3.5 ≈ 0.857 and converges near 0.897. Approximate variance is 1/H ≈ 0.327 at that peak.',
        'At a new input x the score xw has mean 0.897x and variance 0.327x² under the approximation. For x = 2, the peak alone predicts about 85.7%. To average, multiply each possible score’s sigmoid by its probability weight and sum, then divide by total weight.'
      ],
      pitfall: 'A Gaussian approximation ignores skewness and other peaks. Its tails can be poor when examples are scarce. In this one-dimensional case, compare with a grid over the original posterior before relying on extreme predictions.',
      quiz: ['With five warblers out of ten, what does the average predict at any input in this model?', '100% at large positive inputs', '50%', 'It depends on the prior variance even if centered at zero and Gaussian.', 1, 'The posterior is symmetric around zero. Weights w and −w have equal mass and their sigmoid probabilities sum to one.'],
      related: 'logistic-regression'
    }
  ]
}
