module.exports = {
  title: 'Mixture models and EM',
  intro: 'Learn from groups whose labels are hidden by alternating between estimating membership and fitting each group.',
  lessons: [
    {
      title: 'From nearest centers to partial credit',
      summary: 'When groups have little spread, a soft assignment behaves much like choosing the nearest center.',
      prompt: 'Two filling lines produce jars averaging 2 and 4 kilograms. A jar weighs 2.5 kg. How sure should you be about its line if both machines vary widely?',
      controls: [['Jar mass', 0, 6, 0.1, 2.5, ' kg'], ['Shared standard deviation', 0.25, 2, 0.25, 1, ' kg']],
      run: function run(mass, sd) {
        function share(x) {
          const difference = (x - 2) ** 2 - (x - 4) ** 2
          return 1 / (1 + Math.exp(difference / (2 * sd ** 2)))
        }
        const curve = Array.from({length: 61}, (_, i) => [i / 10, 100 * share(i / 10)])
        return {
          bars: [['Line A %', 100 * share(mass)], ['Line B %', 100 * (1 - share(mass))]],
          result: 'At ' + mass + ' kg the share for A is ' + (100 * share(mass)).toFixed(2) +
            '%. Nearest-center assignment ' + (mass === 3 ? 'has a tie.' : 'chooses ' + (mass < 3 ? 'A.' : 'B.')),
          plot: {x: 'Mass in kg', y: 'Line A chance %', series: [
            {name: 'Soft', points: curve, type: 'line'},
            {name: 'Nearest', points: [[0, 100], [3, 100], [3, 0], [6, 0]], type: 'line'},
            {name: 'Jar', points: [[mass, 100 * share(mass)]], type: 'dots'}
          ]}
        }
      },
      idea: 'K-means assigns each item to its closest center, then replaces each center with its assigned mean. Both operations minimize the squared-distance total with the other choice fixed. A Gaussian mixture imagines first drawing a hidden group label, then drawing a measurement from that group’s bell curve. Each group’s probability after observing the mass is its responsibility. Assume equal production rates and identical spreads here.',
      derive: [
        'For a fixed group, differentiating Σ(xᵢ − m)² with respect to center m gives 2Σ(m − xᵢ). Setting this to zero gives the mean. For fixed centers, assigning each observation to its nearest one minimizes its own term.',
        'In the mixture, each group contributes exp(−distance²/(2s²)) times the same constant. Divide A’s contribution by the sum. At mass 2.5 with s = 1 the squared distances are 0.25 and 2.25, giving 1/(1 + exp(−1)) ≈ 73.1% for A.',
        'Shrink s toward zero. Whichever distance is smaller wins the exponential comparison. At mass 3 the distances tie, so A keeps exactly half the responsibility for any positive s.'
      ],
      pitfall: 'Unequal group sizes or spreads move the probability boundary. Use the production rates and full densities when the lines differ. A hard assignment loses information about ambiguous jars.',
      quiz: ['If the jar is exactly halfway between equal-spread centers and A makes 80% of all jars, what is its responsibility?', '50%', '80%', '100%', 1, 'The densities are equal there, so the posterior shares are the original production rates.'],
      related: 'k-means'
    },
    {
      title: 'Run expectation and maximization',
      summary: 'Use each item’s membership probabilities as weights to update group sizes, centers and spreads.',
      prompt: 'Seven batches finish in 1, 2, 3, 4, 7, 8 and 9 minutes. Two hidden processes might explain them. Run a few rounds and watch the two fitted curves separate.',
      controls: [['Completed rounds', 0, 12, 1, 1], ['Initial center offset', 1, 4, 1, 3, ' min']],
      run: function run(rounds, offset) {
        const data = [1, 2, 3, 4, 7, 8, 9]
        const sum = numbers => numbers.reduce((s, n) => s + n, 0)
        let groups = [5 - offset, 5 + offset].map(mean => ({mean, variance: 9, share: 0.5}))
        const density = (x, g) => g.share * Math.exp(-((x - g.mean) ** 2) / (2 * g.variance)) /
          Math.sqrt(2 * Math.PI * g.variance)
        const mixture = x => sum(groups.map(g => density(x, g)))
        for (let step = 0; step < rounds; step++) {
          // E step uses the same old parameters for all responsibilities.
          const weights = groups.map(g => data.map(x => density(x, g) / mixture(x)))
          // M step fits weighted Gaussian parameters, with a variance floor.
          groups = weights.map(w => {
            const count = sum(w)
            const mean = sum(data.map((x, i) => w[i] * x)) / count
            const variance = sum(data.map((x, i) => w[i] * (x - mean) ** 2)) / count
            return {mean, variance: Math.max(0.04, variance), share: count / data.length}
          })
        }
        const logLike = sum(data.map(x => Math.log(mixture(x))))
        const curve = f => Array.from({length: 71}, (_, i) => [i / 5 - 2, f(i / 5 - 2)])
        return {
          bars: [['A mean in min', groups[0].mean], ['B mean in min', groups[1].mean]],
          result: 'At round ' + rounds + ' the log likelihood is ' + logLike.toFixed(3) +
            '. Process A accounts for ' + (100 * groups[0].share).toFixed(1) +
            '% with standard deviation ' + Math.sqrt(groups[0].variance).toFixed(2) + ' min.',
          plot: {x: 'Minutes', y: 'Density per minute', series: [
            {name: 'Mixture', points: curve(mixture), type: 'line'},
            {name: 'A contribution', points: curve(x => density(x, groups[0])), type: 'line'},
            {name: 'B contribution', points: curve(x => density(x, groups[1])), type: 'line'}
          ]}
        }
      },
      idea: 'Expectation-maximization (EM) alternates two manageable problems. The E step uses current parameters to compute the responsibilities for each batch. The M step holds all those probabilities fixed and estimates new parameters. Each group gets a fractional count, a weighted mean and a weighted variance. Updating both groups together prevents one group from using information from a later round. The two weighted densities add to the overall mixture.',
      derive: [
        'At offset three the centers are 2 and 8 and both variances are 9. For the four-minute batch the A share is 1/(1 + exp((4 − 16)/18)) ≈ 0.661. Its contribution to A’s weighted time is 4 × 0.661 ≈ 2.64 minutes.',
        'Sum A’s responsibilities rᵢ to obtain Nₐ. Maximizing the weighted Gaussian log density in the mean gives Σrᵢ(xᵢ − m) = 0. Thus m = Σrᵢxᵢ/Nₐ. The new variance is Σrᵢ(xᵢ − m)²/Nₐ, subject to the minimum here.',
        'The group-share part is Nₐ ln p + (7 − Nₐ) ln(1 − p). Its derivative vanishes at p = Nₐ/7. These seven responsibilities sum to about 3.66, so A starts the next round with about 52% of the weight.'
      ],
      pitfall: 'A Gaussian centered exactly on one batch can drive its density without bound as its variance collapses. This example enforces variance at least 0.04 min². Check effective counts, use several initializations and compare held-out likelihood.',
      quiz: ['Which mean belongs in the new variance calculation?', 'The original starting center', 'The mean of all seven batches', 'The new weighted mean for that group', 2, 'The M step optimizes the variance around the center that just minimized weighted squared deviations.'],
      related: 'gaussian-mixtures'
    },
    {
      title: 'Mix groups of binary answers',
      summary: 'Two habits can appear together even when neither predicts the other within each group.',
      prompt: 'Some visitors use a map and save a route. Within each visitor group these actions are independent. Could learning that someone opened a map still predict a saved route?',
      controls: [['Explorer share', 5, 95, 5, 50, '%'], ['Explorers saving', 10, 90, 5, 80, '%']],
      run: function run(fraction, saveRate) {
        const p = fraction / 100
        const saveA = saveRate / 100
        const map = p * 0.8 + (1 - p) * 0.2
        const save = p * saveA + (1 - p) * 0.2
        const both = p * 0.8 * saveA + (1 - p) * 0.2 * 0.2
        return {
          bars: [['Save overall %', 100 * save], ['Save given map %', 100 * both / map],
            ['Save without map %', 100 * (save - both) / (1 - map)]],
          result: 'With ' + fraction + '% explorers, ' + (100 * p * 0.8 / map).toFixed(1) +
            '% of map users are explorers. The chance of saving after seeing a map use is ' +
            (100 * both / map).toFixed(1) + '%.'
        }
      },
      idea: 'A Bernoulli variable records a yes or no outcome. A mixture of independent Bernoulli variables gives each hidden group its own yes rates. Multiply probabilities within a group and average those products across groups. Map use is 80% among explorers and 20% among regulars. Regulars save 20% of routes. Map use tells us about group membership, which may in turn tell us about saving.',
      derive: [
        'At equal group shares, the chance of a map use is 0.5 × 0.8 + 0.5 × 0.2 = 0.5. At the initial save rates the chance of a save is also 0.5.',
        'The chance of both is 0.5 × 0.8² + 0.5 × 0.2² = 0.34. Dividing by 0.5 gives a 68% save rate among map users. Treating the full population as independent would have predicted 50%.',
        'For a visitor doing both, the explorer responsibility is 0.32/0.34 ≈ 94.1%. In a Bernoulli EM update, add the responsibilities of visitors who saved and divide by the sum over all visitors to estimate the explorer save rate.'
      ],
      pitfall: 'The association can come entirely from group composition. A predictive result alone cannot tell you whether encouraging map use increases saves. Also check for remaining dependence within groups before relying on the product model.',
      quiz: ['If explorers and regulars both save at 20%, what does map use tell you about saving?', 'Nothing, both conditional rates are 20%', 'Saving must reach 80%', 'Saving becomes impossible', 0, 'The group mix among map users still changes, but both groups now have the same save rate.'],
      related: 'confounding-and-standardization'
    },
    {
      title: 'Why the likelihood can climb',
      summary: 'Each exact update raises a lower estimate that already touched the model’s previous score.',
      prompt: 'A mystery seed sprouted. Variety A sprouts 80% of the time and B sprouts 20%. Choose a trial probability that it came from A. When does the lower estimate touch the true score?',
      controls: [['A share in the bag', 10, 90, 5, 50, '%'], ['Trial membership in A', 1, 99, 1, 80, '%']],
      run: function run(fraction, trial) {
        const a = 0.8 * fraction / 100
        const b = 0.2 * (1 - fraction / 100)
        const exact = Math.log(a + b)
        const bound = q => q * Math.log(a / q) + (1 - q) * Math.log(b / (1 - q))
        const q = trial / 100
        const curve = Array.from({length: 99}, (_, i) => [i + 1, bound((i + 1) / 100)])
        return {
          bars: [['Lower bound', bound(q)], ['Log likelihood', exact]],
          result: 'The gap at ' + trial + '% is ' + Math.max(0, exact - bound(q)).toFixed(4) +
            ' nats. It vanishes at the posterior share of ' + (100 * a / (a + b)).toFixed(2) + '%.',
          plot: {x: 'Trial A share %', y: 'Log score', series: [
            {name: 'Bound', points: curve, type: 'line'},
            {name: 'Exact', points: [[1, exact], [99, exact]], type: 'line'},
            {name: 'Trial', points: [[trial, bound(q)]], type: 'dots'}
          ]}
        }
      },
      idea: 'The observed likelihood sums over the missing labels before taking a logarithm. EM works with a lower bound that averages log scores using trial label probabilities. The gap is a nonnegative measure of disagreement called Kullback–Leibler divergence (KL) between the trial distribution and the true posterior. An exact E step makes that gap zero. The M step changes model parameters while keeping the trial probabilities fixed.',
      derive: [
        'Let a and b be the joint probabilities of sprouting with A and B. At equal bag shares these are 0.4 and 0.1. The observed log likelihood is ln(0.5) ≈ −0.693. For a trial share q, write a + b = q(a/q) + (1 − q)(b/(1 − q)).',
        'The log of a weighted average is at least the weighted average of logs. The bound is q ln(a/q) + (1 − q) ln(b/(1 − q)). At q = 0.8 both ratios equal 0.5, so the inequality becomes equality.',
        'An M step that changes the bag share to 0.8 maximizes the bound at fixed q = 0.8. The observed score rises to ln(0.68) ≈ −0.386 because the new likelihood is at least the raised bound, which started at the old score.'
      ],
      pitfall: 'The guarantee concerns training likelihood and exact updates. A restricted approximation can leave a gap, and a rising bound alone then need not imply rising likelihood. Even exact EM can reach a poor local solution.',
      quiz: ['Which step makes the bound touch the current log likelihood?', 'Any random initialization', 'An E step using exact posterior membership', 'Changing the model before computing membership', 1, 'The gap is KL between the trial probabilities and the posterior. Choosing the posterior makes that divergence zero.'],
      related: 'likelihood'
    }
  ]
}
