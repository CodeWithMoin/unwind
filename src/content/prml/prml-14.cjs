module.exports = {
  title: 'Combining models',
  intro: 'Decide how much influence to give each forecast when several models are available.',
  lessons: [
    {
      title: 'Average over competing explanations',
      summary: 'Bayesian model averaging gives more influence to explanations that fit the evidence and were plausible beforehand.',
      prompt: 'Two models say a ferry is late on either 25% or 75% of trips. You observe four trips. How should three late arrivals change your forecast for the fifth?',
      controls: [['Late trips out of four', 0, 4, 1, 3], ['Prior for 75% model', 5, 95, 5, 50, '%']],
      run: function run(late, priorPercent) {
        const prior = priorPercent / 100
        // Both models assign each sequence with the same late count equal probability.
        function forecast(k) {
          const evidence = p => p ** k * (1 - p) ** (4 - k)
          const low = (1 - prior) * evidence(0.25)
          const high = prior * evidence(0.75)
          const posterior = high / (low + high)
          return { posterior, risk: (1 - posterior) * 0.25 + posterior * 0.75 }
        }
        const { posterior, risk } = forecast(late)
        const curve = Array.from({ length: 5 }, (_, k) => [k, 100 * forecast(k).risk])
        return {
          plot: { x: 'Late trips', y: 'Next trip late (%)', series: [
            { name: 'Forecast', type: 'both', points: curve },
            { name: 'Observed count', type: 'dots', points: [[late, risk * 100]] }
          ] },
          bars: [['Prior high (%)', priorPercent], ['Posterior high (%)', posterior * 100], ['Next late (%)', risk * 100]],
          result: `After ${late} late arrivals, the 75% model has ${(posterior * 100).toFixed(1)}% posterior probability. The next ferry has a ${(risk * 100).toFixed(1)}% chance of arriving late.`
        }
      },
      idea: 'Bayesian model averaging treats the identity of the model as uncertain. A prior gives each model a probability before observing the trips. Evidence is the probability of the observed data under that model. Multiply each prior by its evidence and normalize to obtain posterior model probabilities. Average the models’ predictions with these weights. Here a single unknown model is assumed to govern all the trips.',
      derive: [
        'With independent trips given a fixed late rate p, an ordered record containing k late arrivals has probability pᵏ(1 − p)⁴⁻ᵏ. If we observe only the count, a common combinatorial factor appears in both likelihoods and cancels.',
        'For three late trips the evidence ratio favoring the high model is (0.75/0.25)³ × (0.25/0.75) = 9. Equal prior odds become 9 to 1. Normalize to get 9/10 = 0.9.',
        'The next late probability is 0.9 × 0.75 + 0.1 × 0.25 = 0.70. The 90% figure describes uncertainty about the model. The 70% figure describes the next trip.'
      ],
      pitfall: 'When a model has unknown parameters, integrate its likelihood over their prior distribution to obtain evidence. Plugging in only the best parameters can favor flexible models. Check whether either candidate describes the route before trusting a confident posterior.',
      quiz: ['With two late and two punctual trips, what happens to prior odds?', 'They become equal for every prior', 'They stay unchanged', 'They double', 1, 'Both models give the same probability to this record. Their evidence ratio is one, so the posterior odds equal the prior odds.'],
      related: 'likelihood'
    },
    {
      title: 'When forecast errors cancel',
      summary: 'Averaging helps most when different forecasts tend to make mistakes in opposite directions.',
      prompt: 'Two ferry arrival forecasts have equal average squared errors on four trips. Change how closely their mistakes line up. What happens to the error of their average?',
      controls: [['Error correlation', -1, 1, 0.05, 0], ['Share for A', 0, 100, 5, 50, '%']],
      run: function run(rho, percent) {
        const a = [-2, -1, 1, 2]
        const perpendicular = [1, -2, 2, -1]
        // Equal lengths and zero dot product give exact control of correlation.
        const b = a.map((v, i) => rho * v + Math.sqrt(1 - rho * rho) * perpendicular[i])
        const weight = percent / 100
        const combined = a.map((x, i) => weight * x + (1 - weight) * b[i])
        const mse = row => row.reduce((s, v) => s + v * v, 0) / row.length
        const points = row => row.map((v, i) => [i + 1, v])
        return {
          plot: { x: 'Trip', y: 'Error (min)', series: [
            { name: 'A', type: 'both', points: points(a) },
            { name: 'B', type: 'both', points: points(b) },
            { name: 'Committee', type: 'both', points: points(combined) }
          ] },
          bars: [['A (min²)', mse(a)], ['B (min²)', mse(b)], ['Committee (min²)', mse(combined)]],
          result: `With ${percent}% weight on A, the combined mean squared error is ${mse(combined).toFixed(3)} min². This saves ${Math.max(0, mse(a) - mse(combined)).toFixed(3)} min² per trip compared with A alone.`
        }
      },
      idea: 'A committee combines predictions from models trained for the same task. Its errors are weighted averages of their errors. When one forecast is early and another late, averaging can bring both closer to the true arrival. Bagging encourages diverse forecasts by fitting models to different bootstrap samples. What matters for this benefit is the relationship between the errors, measured on the same held-out trips.',
      derive: [
        'Let a and b be signed errors, and let w be the share given to A. Squaring wa + (1 − w)b gives w²a² + (1 − w)²b² + 2w(1 − w)ab. Average each term over trips.',
        'Here both error lists have mean zero and mean square 10/4 = 2.5. Their average product is 2.5ρ, where ρ is the error correlation. Equal shares give MSE = 2.5(1 + ρ)/2.',
        'At ρ = 0 the combined mean squared error is 1.25 min². At ρ = 1 it is 2.5. At ρ = −1 the two lists cancel exactly if each forecast gets half the weight.'
      ],
      pitfall: 'All members can share a bias, such as missing a new timetable. Averaging preserves that common offset. Estimate correlations from held-out residuals and check the combined forecast on a fresh time period after tuning its weights.',
      quiz: ['Both forecasts make precisely the same errors. Which weight gives the smallest error?', 'Only equal weights', 'Only putting everything on A', 'Every weight ties', 2, 'When a = b, the weighted error simplifies to wa + (1 − w)a = a. Adding identical copies cannot remove the shared error.'],
      related: 'random-forests'
    },
    {
      title: 'Train an AdaBoost committee',
      summary: 'Boosting changes which examples matter most, then gives stronger classifiers more say in the final vote.',
      prompt: 'Eight ferries face increasing wind. Only trip 5 breaks a simple rule that high wind means late. After the first mistake, which trip gets the most attention in the next round?',
      controls: [['Rounds', 1, 12, 1, 1], ['Inspect trip', 1, 8, 1, 5]],
      run: function run(rounds, trip) {
        const labels = [-1, -1, 1, 1, -1, 1, 1, 1]
        let weights = labels.map(() => 1 / labels.length)
        const votes = labels.map(() => 0)
        const sum = row => row.reduce((total, x) => total + x, 0)
        const history = [[0, 100 * weights[trip - 1]]]
        let best
        let alpha
        let before
        for (let t = 1; t <= rounds; t++) {
          best = { error: Infinity }
          for (let cut = 1; cut < labels.length; cut++) {
            for (const sign of [1, -1]) {
              const predictions = labels.map((_, i) => i < cut ? -sign : sign)
              const error = sum(labels.map((y, i) => predictions[i] === y ? 0 : weights[i]))
              if (error < best.error) best = { error, predictions, cut, sign }
            }
          }
          // This fixed dataset always gives a stump with error strictly between 0 and 1/2.
          alpha = Math.log((1 - best.error) / best.error)
          before = weights[trip - 1]
          const updated = labels.map((y, i) => {
            votes[i] += alpha * best.predictions[i]
            return weights[i] * (best.predictions[i] === y ? 1 : Math.exp(alpha))
          })
          const total = sum(updated)
          weights = updated.map(v => v / total)
          history.push([t, weights[trip - 1] * 100])
        }
        const misses = labels.filter((y, i) => (votes[i] >= 0 ? 1 : -1) !== y).length
        return {
          plot: { x: 'Round', y: 'Trip weight (%)', series: [
            { name: 'Selected trip', type: 'both', points: history },
            { name: 'Initial', type: 'line', points: [[0, 12.5], [rounds, 12.5]] }
          ] },
          bars: [['Before (%)', 100 * before], ['After (%)', 100 * weights[trip - 1]], ['Stump error (%)', 100 * best.error]],
          result: `Round ${rounds} predicts late ${best.sign === 1 ? 'above' : 'at or below'} wind rank ${best.cut} and gets vote weight ${alpha.toFixed(3)}. Trip ${trip} now carries ${(100 * weights[trip - 1]).toFixed(1)}% of training weight and the committee misses ${misses} of 8 trips.`
        }
      },
      idea: 'AdaBoost trains a sequence of weak classifiers. Here each is a decision stump that splits wind ranks once and predicts late or punctual on each side. Start with equal training weights. Try every cut in both directions and keep the one with the smallest weighted error. Increase the weights of its mistakes and normalize. Each stump votes with strength determined by its own performance when it was trained.',
      derive: [
        'Encode late as +1 and punctual as −1. For weighted error e, adding a signed prediction with coefficient a multiplies exponential loss by (1 − e)exp(−a) + e exp(a). Setting its derivative to zero gives exp(2a) = (1 − e)/e.',
        'The code uses vote α = 2a = log((1 − e)/e). Doubling all votes preserves the sign of their sum. Dividing all weight updates by the common correct-case factor exp(−a) leaves only the mistakes multiplied by exp(2a).',
        'The first stump splits after rank 2. Only trip 5 is wrong, so e = 1/8 and α = log 7 ≈ 1.946. Its relative weight becomes 7 while the others keep 1 each. After normalization trip 5 has 7/14 = 50%.'
      ],
      pitfall: 'A mislabeled trip may attract extreme weight because exponential loss grows rapidly on confident mistakes. Check the heaviest examples and validation error. In general code stop on zero error before taking logs, or when no learner improves on chance.',
      quiz: ['A second stump misses two previously correct trips and gets trip 5 right. What is its weighted error?', '2/14', '2/8', '7/14', 0, 'Each of the seven previously correct trips now weighs 1/14. Two such mistakes cost 2/14. Counting errors without weights misses the point of the update.'],
      related: 'gradient-boosting'
    },
    {
      title: 'Let the input choose an expert',
      summary: 'A mixture of experts adjusts each specialist’s influence to the conditions of the current trip.',
      prompt: 'One expert predicts delays in calm water and another in rough water. Change the wind, then reveal the actual delay. How does the evidence change which expert probably generated that trip?',
      controls: [['Wind relative to usual', -2, 2, 0.1, 0], ['Observed delay', 0, 14, 0.5, 8, ' min']],
      run: function run(wind, observed) {
        function model(x) {
          const rough = 1 / (1 + Math.exp(-2 * x))
          const calmMean = 4 + x
          const roughMean = 8 + 2 * x
          const mean = (1 - rough) * calmMean + rough * roughMean
          return { rough, calmMean, roughMean, mean }
        }
        const { rough, calmMean, roughMean, mean } = model(wind)
        // Both experts have the same standard deviation of two minutes.
        const likelihood = mu => Math.exp(-0.5 * ((observed - mu) / 2) ** 2)
        const a = (1 - rough) * likelihood(calmMean)
        const b = rough * likelihood(roughMean)
        const responsibility = b / (a + b)
        const curve = key => Array.from({ length: 41 }, (_, i) => {
          const x = i / 10 - 2
          return [x, model(x)[key]]
        })
        return {
          plot: { x: 'Relative wind', y: 'Delay (min)', series: [
            { name: 'Calm', type: 'line', points: curve('calmMean') },
            { name: 'Rough', type: 'line', points: curve('roughMean') },
            { name: 'Mixture', type: 'line', points: curve('mean') }
          ] },
          bars: [['Rough before (%)', 100 * rough], ['Rough after (%)', 100 * responsibility]],
          result: `The forecast is ${mean.toFixed(2)} minutes with ${(100 * rough).toFixed(1)}% weight on the rough expert. Observing ${observed} minutes gives that expert ${(100 * responsibility).toFixed(1)}% responsibility for this trip.`
        }
      },
      idea: 'A mixture of experts allows different models to explain different trips. A gate uses the input to assign probabilities to the experts. Each expert supplies a distribution over delays. The weighted mean can curve even when each expert uses a straight line. After observing the actual delay, Bayes’ rule gives each expert a responsibility, the probability it generated that trip under the model.',
      derive: [
        'Let relative wind be x. The rough gate is g = 1/(1 + exp(−2x)). The expert means are 4 + x and 8 + 2x minutes. At x = 0 the gate gives each half the weight, so predicted delay is 6 minutes.',
        'Both experts have normal errors with standard deviation 2. For an observed delay of 8, the calm likelihood is proportional to exp(−(8 − 4)²/8) = exp(−2). The rough likelihood is proportional to 1.',
        'Multiply the likelihoods by the gate probabilities and normalize. The rough responsibility is 0.5/(0.5 + 0.5 exp(−2)) ≈ 88.1%. In EM training these responsibilities weight each expert’s regression and serve as soft targets for the gate.'
      ],
      pitfall: 'Only the gate is available before arrival. Using responsibilities in a forecast leaks the answer. A tree makes hard routing decisions, while nested gates can share a trip across several branches. Check whether all experts actually receive enough weight to learn.',
      quiz: ['At usual wind, change only the observed delay. What must stay fixed?', 'The expert responsibilities', 'The forecast issued before arrival', 'The likelihood of the observation', 1, 'The gate and expert means use only wind. The observed delay enters later when we infer which expert best explains that trip.'],
      related: 'gaussian-mixtures'
    }
  ]
}
