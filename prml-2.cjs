module.exports = {
  title: 'Learning probability distributions',
  intro: 'Use a field station’s records to update counts, predict missing measurements and describe observations that wrap around a compass.',
  lessons: [
    {
      title: 'Give unseen outcomes a chance',
      summary: 'Prior counts keep a rare outcome possible even if it has yet to appear.',
      prompt: 'The station logs four clear days, two cloudy days and a handful of rainy days. How much should the first rainy day change the forecast for tomorrow?',
      controls: [['Rainy days', 0, 20, 1, 0], ['Prior count per category', 1, 10, 1, 1]],
      run: function run(rainy, prior) {
        const observed = [4, 2, rainy]
        const updated = observed.map(n => n + prior)
        const total = updated.reduce((sum, n) => sum + n, 0)
        const rain = updated[2] / total
        // Predict again after hypothetically observing rain tomorrow.
        const two = rain * (updated[2] + 1) / (total + 1)
        const names = ['Clear %', 'Cloudy %', 'Rain %']
        return {
          bars: names.map((name, i) => [name, 100 * updated[i] / total]),
          result: 'The recorded rain rate is ' + (100 * rainy / (6 + rainy)).toFixed(1) +
            '%, while tomorrow’s forecast is ' + (100 * rain).toFixed(1) +
            '%. Both next days are rainy with probability ' + (100 * two).toFixed(2) + '%.'
        }
      },
      idea: 'A category model assigns probabilities that add to one. A Dirichlet distribution describes uncertainty about those probabilities. Its parameters act like prior counts when predicting the next category. Observations add to the counts and leave us with another Dirichlet distribution. This property is called conjugacy. Combine clear and cloudy into one outcome and the distribution over the rain probability becomes a beta distribution, the two-category version.',
      derive: [
        'Write pᵢ for each category probability and nᵢ for its count. For independent days given p, the likelihood of the recorded sequence is the product of pᵢ raised to nᵢ. Order drops out. Counts are sufficient statistics because they keep all the likelihood information about p.',
        'A Dirichlet prior contributes a factor pᵢ raised to aᵢ − 1 for each category. Multiplication adds exponents, giving posterior parameters aᵢ + nᵢ. With prior (1, 1, 1) and data (4, 2, 0), the new parameters are (5, 3, 1).',
        'Dividing each parameter by the total gives its posterior mean and next-day forecast. Rain has a Beta(1, 8) distribution with mean 1/9. After a rainy day that becomes 2/10, so the chance of two rainy days is (1/9)(2/10) = 1/45.'
      ],
      pitfall: 'The days share an unknown rate, so averaging over that rate links predictions. Real weather may also persist from one day to the next. Check runs of rainy days before using this order-free model for a forecast.',
      quiz: ['If you forecast again after one clear day, what happens to the rainy parameter and its probability?', 'Both rise.', 'Neither changes.', 'The parameter stays at one but the probability falls to 1/10.', 2, 'A clear day increases only the clear parameter. Every category shares the new denominator of ten.']
    },
    {
      title: 'Recover a missing reading',
      summary: 'A related measurement can shift your prediction and narrow the range of plausible values.',
      prompt: 'One temperature probe stops reporting. Its usual mean is 20 °C. The other probe reads above its own mean. How does a positive or negative correlation change your estimate?',
      controls: [['Working probe deviation', -4, 4, 0.5, 2, ' °C'], ['Correlation', -0.9, 0.9, 0.1, 0.6]],
      run: function run(deviation, r) {
        const observedSD = 2
        const missingSD = 3
        const mean = 20 + r * missingSD / observedSD * deviation
        const variance = missingSD ** 2 * (1 - r ** 2)
        function density(center, v) {
          return Array.from({ length: 81 }, (_, i) => {
            const x = 8 + 0.3 * i
            return [x, Math.exp(-((x - center) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v)]
          })
        }
        return {
          bars: [['Original variance', 9], ['Remaining variance', variance]],
          result: 'The missing probe now has mean ' + mean.toFixed(2) + ' °C and standard deviation ' +
            Math.sqrt(variance).toFixed(2) + ' °C. Its variance falls from 9 to ' + variance.toFixed(2) + ' °C².',
          plot: { x: 'Temperature °C', y: 'Density per °C', series: [
            { name: 'Before', type: 'line', points: density(20, 9) },
            { name: 'After', type: 'line', points: density(mean, variance) }
          ] }
        }
      },
      idea: 'A joint Gaussian describes two measurements together. The marginal distribution for one probe averages over all readings of the other. A conditional distribution zooms in on the cases consistent with the observed reading. Correlation r measures how the probes move together in standardized units. Its sign sets the direction of the mean shift. Its magnitude determines how much uncertainty disappears when one probe is observed.',
      derive: [
        'Let X be the first probe’s deviation with standard deviation 2. Let Y be the second reading with mean 20 and standard deviation 3. Their covariance, the average product of centered readings, is r × 2 × 3 = 6r.',
        'Remove the linear part by writing R = Y − 20 − bX. To make R uncorrelated with X solve 6r − 4b = 0, giving b = 1.5r. For jointly Gaussian variables this also gives independence. Thus the conditional mean is 20 + 1.5rX.',
        'The independent residual variance is 9 − b² × 4 = 9(1 − r²). At r = 0.6 and X = 2 the conditional mean is 21.8 °C and variance is 5.76 °C². The standard deviation shrinks from 3 to 2.4 °C.'
      ],
      pitfall: 'Zero correlation need not imply independence outside a joint Gaussian model. Plot paired readings. A curved cloud or a fan-shaped spread can make this straight conditional mean or constant conditional variance misleading.',
      quiz: ['Reverse the correlation from 0.6 to −0.6 with X = 2. What changes?', 'The mean drops to 18.2 °C and the spread stays the same.', 'The variance becomes negative.', 'Only the spread changes.', 0, 'The sign changes the term 1.5rX. Squaring r in the variance removes that sign.']
    },
    {
      title: 'Unknown noise and heavy tails',
      summary: 'When the noise level is uncertain, a reading far from zero can be less surprising.',
      prompt: 'A wind gauge has centered errors but its precision varies. Compare a normal curve with a Student’s t curve at the same scale. How quickly do their heights fall away from the center?',
      controls: [['Error in scale units', 0, 6, 0.25, 3], ['Degrees of freedom', 1, 30, 1, 4]],
      run: function run(error, df) {
        // Each profile is divided by its own peak.
        const normal = x => Math.exp(-0.5 * x ** 2)
        const student = x => (1 + x ** 2 / df) ** (-(df + 1) / 2)
        const curve = fn => Array.from({ length: 81 }, (_, i) => {
          const x = 6 * i / 80
          return [x, Math.log10(fn(x))]
        })
        const a = 100 * normal(error)
        const b = 100 * student(error)
        return {
          bars: [['Normal peak %', a], ['Student peak %', b]],
          result: 'At ' + error + ' scale units, the normal retains ' + Number(a.toPrecision(3)) +
            '% of its peak. With ' + df + ' degrees of freedom, Student’s t retains ' +
            Number(b.toPrecision(3)) + '%.',
          plot: { x: 'Absolute error', y: 'Log₁₀ height ratio', series: [
            { name: 'Normal', type: 'line', points: curve(normal) },
            { name: 'Student', type: 'line', points: curve(student) }
          ] }
        }
      },
      idea: 'Precision is the reciprocal of variance. A Gaussian with a fixed high precision makes large errors extremely unlikely. If we average Gaussian densities over possible precisions, the low-precision cases can explain unusual readings. A gamma distribution over precision gives a Student’s t distribution after averaging. The degrees of freedom control how concentrated this gamma distribution is. The graph uses logarithms so even very small heights remain visible.',
      derive: [
        'Write λ for precision. Use a gamma distribution with shape and rate both ν/2, so its mean is one and variance 2/ν. Conditional on λ, the normal density at x is proportional to √λ exp(−λx²/2).',
        'Multiplying by the gamma density gives a factor λ^((ν + 1)/2 − 1) exp(−λ(ν + x²)/2). Integrating over positive λ uses the gamma integral. Substituting u = λ(ν + x²)/2 leaves a constant times (ν + x²)^(-(ν + 1)/2).',
        'Divide by the value at zero. For ν = 4 and x = 3 the ratio is (1 + 9/4)^(−2.5) ≈ 0.0525. A normal gives exp(−9/2) ≈ 0.0111. As ν grows, precision clusters near one and the curves approach each other.'
      ],
      pitfall: 'Peak ratios are relative density heights, not tail probabilities. Equal scales also need not mean equal variances. At unit scale the t variance is ν/(ν − 2) for ν above two and is not finite below or at two.',
      quiz: ['Why do some large errors get more weight in the mixture?', 'The center has moved.', 'Low precision allows broad Gaussian components.', 'The error has become discrete.', 1, 'A small precision means a large variance. Far from zero, broad components can dominate the density even when their mixing weight is modest.']
    },
    {
      title: 'Smooth around a compass',
      summary: 'Wind directions just east and west of north belong together even though their degree readings look far apart.',
      prompt: 'Six wind directions cluster around north and east. Move a query across zero degrees and change the smoothing. When do two peaks merge?',
      controls: [['Bearing', 0, 355, 5, 0, '°'], ['Concentration', 0, 30, 1, 8]],
      run: function run(bearing, concentration) {
        const angles = [350, 355, 5, 10, 85, 95]
        const radians = degrees => degrees * Math.PI / 180
        const bump = gap => Math.exp(concentration * (Math.cos(radians(gap)) - 1))
        // Normalize on the 360 integer bearings, treating each as a bin.
        const grid = Array.from({ length: 360 }, (_, i) => i)
        const total = grid.reduce((sum, x) => sum + bump(x), 0)
        function percent(x) {
          const mass = angles.reduce((sum, a) => sum + bump(x - a), 0)
          return 100 * mass / (angles.length * total)
        }
        return {
          bars: [['Chosen degree %', percent(bearing)], ['North %', percent(0)], ['East %', percent(90)]],
          result: 'At concentration ' + concentration + ', the ' + bearing + '° bin receives ' +
            percent(bearing).toPrecision(3) + '% of probability. A uniform compass gives each degree 0.278%.',
          plot: { x: 'Degrees', y: 'Mass per degree %', series: [
            { name: 'Smoothed', type: 'line', points: Array.from({ length: 91 }, (_, i) => [4 * i, percent(4 * i)]) },
            { name: 'Selected', type: 'dots', points: [[bearing, percent(bearing)]] }
          ] }
        }
      },
      idea: 'Kernel density estimation places a smooth bump at each observation and averages the bumps. With angles, the bump must wrap around the compass. A von Mises kernel uses the cosine of the angular gap. It treats an extra full turn as the same direction. High concentration makes narrow peaks, like a small bandwidth on a straight line. Here a discrete approximation assigns mass to each whole degree.',
      derive: [
        'For a reading a and query x, assign weight exp(κ(cos(x − a) − 1)), converting angles to radians. Subtracting one in the exponent sets the peak to one and cancels when we normalize.',
        'For a = 355° and x = 5°, the gap is −350°. Its cosine equals cos(10°). With concentration κ = 8, the weight is exp(8 × (0.9848 − 1)) ≈ 0.886. Northward readings reinforce each other across the seam.',
        'Sum a single bump over all 360 bins. Each integer-centered bump has that same sum because rotation just reorders bins. Divide the six-bump sum by six times this normalizer. At κ = 0 every bin gets 1/360.'
      ],
      pitfall: 'A narrow bump can invent peaks around isolated observations. A broad one can erase genuine wind regimes. Compare held-out log probabilities over a range of concentrations and use a finer grid if peaks approach one degree in width.',
      quiz: ['What happens if 355° is stored as −5°?', 'Its contribution disappears.', 'The peak moves to the opposite bearing.', 'Nothing changes.', 2, 'The angles differ by 360°. The cosine is periodic, so all weights and the final normalization stay the same.']
    }
  ]
}
