module.exports = {
  title: 'Sequential data',
  intro: 'Track a flickering beacon and a moving boat, then revisit earlier estimates after new readings arrive.',
  lessons: [
    {
      title: 'Filter now and smooth later',
      summary: 'A live estimate uses the observations so far, while a later reconstruction can use the whole record.',
      prompt: 'A camera reports bright, dark, bright, dark, bright. The beacon usually stays in its current state. Did it really go dark on the second frame? Reveal more frames to revise your answer.',
      controls: [['Frames revealed', 2, 5, 1, 3], ['Chance of staying', 50, 95, 5, 80, '%']],
      run: function run(length, persistence) {
        const seen = [1, 0, 1, 0, 1].slice(0, length)
        const stay = persistence / 100
        const emission = (t, state) => seen[t] === state ? 0.75 : 0.25
        const predict = p => p * stay + (1 - p) * (1 - stay)
        const filtered = []
        let prior = 0.5
        let logLikelihood = 0
        for (let t = 0; t < length; t++) {
          const on = prior * emission(t, 1)
          const off = (1 - prior) * emission(t, 0)
          filtered.push(on / (on + off))
          logLikelihood += Math.log(on + off)
          prior = predict(filtered[t])
        }
        const smoothed = []
        // Future likelihoods given off and on at the current frame.
        let future = [1, 1]
        for (let t = length - 1; t >= 0; t--) {
          const on = filtered[t] * future[1]
          const off = (1 - filtered[t]) * future[0]
          smoothed[t] = on / (on + off)
          const a = emission(t, 0) * future[0]
          const b = emission(t, 1) * future[1]
          future = [stay * a + (1 - stay) * b, (1 - stay) * a + stay * b]
        }
        const points = values => values.map((p, i) => [i + 1, p * 100])
        return {
          plot: { x: 'Frame', y: 'Beacon on (%)', series: [
            { name: 'Live', type: 'both', points: points(filtered) },
            { name: 'Revised', type: 'both', points: points(smoothed) }
          ] },
          bars: [['Frame 2 live (%)', filtered[1] * 100], ['Frame 2 revised (%)', smoothed[1] * 100]],
          result: `The chance the beacon was on at frame 2 changes from ${(filtered[1] * 100).toFixed(1)}% live to ${(smoothed[1] * 100).toFixed(1)}% using ${length} frames. This exact camera sequence has probability ${(100 * Math.exp(logLikelihood)).toFixed(3)}%.`
        }
      },
      idea: 'A hidden Markov model (HMM) describes an unseen state that changes over time. The next state depends on the current one, and each observation depends only on its own state. Here the beacon starts equally likely on or off. The camera reports the correct state 75% of the time. Filtering predicts forward and updates with new evidence. Smoothing sends evidence from later frames backward through the same transitions.',
      derive: [
        'A bright first frame raises the on probability to 0.75. With stay probability 0.8, the next prior is 0.75 × 0.8 + 0.25 × 0.2 = 0.65. The dark second frame gives on mass 0.65 × 0.25 = 0.1625 and off mass 0.35 × 0.75 = 0.2625.',
        'Normalize to get 0.1625/0.425 ≈ 38.2% on. The third frame is bright with probability 0.8 × 0.75 + 0.2 × 0.25 = 0.65 if frame 2 was on, or 0.35 if it was off.',
        'Multiply the two earlier masses by these future likelihoods. The revised on probability is 0.105625/(0.105625 + 0.091875) ≈ 53.5%. The two terms sum to 0.1975. Multiply by the first bright probability 0.5 to get sequence probability 0.09875.'
      ],
      pitfall: 'A backtest that uses smoothed states for live decisions leaks future readings. For long records, normalize the forward probabilities at every step and add the logs of their normalizers to get log likelihood. Rescale backward messages too, since only their ratios matter.',
      quiz: ['Why do the two estimates agree at the final revealed frame?', 'The camera becomes perfect', 'The final state must be on', 'There is no later evidence yet', 2, 'Both backward likelihoods start at one. Multiplying by them leaves the last filtered probabilities unchanged.'],
      related: 'forecasting'
    },
    {
      title: 'Decode the most likely path',
      summary: 'The single most likely path can disagree with the most likely state at individual moments.',
      prompt: 'All five camera readings alternate, starting bright. Should your reconstruction alternate too? Increase the chance that the beacon stays put, then improve the camera.',
      controls: [['Chance of staying', 50, 95, 5, 80, '%'], ['Camera accuracy', 55, 95, 5, 75, '%']],
      run: function run(persistence, accuracy) {
        const stay = persistence / 100
        const correct = accuracy / 100
        const seen = [1, 0, 1, 0, 1]
        const emission = (t, j) => seen[t] === j ? correct : 1 - correct
        const states = [0, 1]
        const transition = (i, j) => i === j ? stay : 1 - stay
        let best = states.map(j => 0.5 * emission(0, j))
        let total = best.slice()
        const back = []
        for (let t = 1; t < seen.length; t++) {
          const incoming = states.map(j => states.map(i =>
            best[i] * transition(i, j) * emission(t, j)))
          back[t] = incoming.map(([a, b]) => b > a ? 1 : 0)
          best = incoming.map(pair => Math.max(...pair))
          total = states.map(j => emission(t, j) * (total[0] * transition(0, j) +
            total[1] * transition(1, j)))
        }
        const path = [best[1] > best[0] ? 1 : 0]
        for (let t = seen.length - 1; t > 0; t--) path.unshift(back[t][path[0]])
        const chance = Math.max(...best) / (total[0] + total[1])
        const points = row => row.map((v, i) => [i + 1, v])
        return {
          plot: { x: 'Frame', y: 'On = 1', series: [
            { name: 'Camera', type: 'dots', points: points(seen) },
            { name: 'Best path', type: 'line', points: points(path) }
          ] },
          bars: [['Best path (%)', chance * 100], ['Other paths (%)', (1 - chance) * 100]],
          result: `The winning path is ${path.join(' ')} with 1 for on and 0 for off. It holds ${(100 * chance).toFixed(2)}% of the probability across 32 possible paths.`
        }
      },
      idea: 'The Viterbi algorithm finds a complete hidden sequence with the highest probability. Keep the best partial path ending in each state. Because the future depends only on that ending, a weaker path to the same state can never overtake it. Store which earlier state won each comparison. At the end, choose the best final state and follow the stored choices backward.',
      derive: [
        'For each destination j, multiply each previous best score by the transition probability into j. Keep the maximum and multiply by the observation likelihood. Summing instead of maximizing gives the total probability of every path ending in j.',
        'At 80% persistence and 75% accuracy the best score ending on after frame 2 is max(0.375 × 0.8, 0.125 × 0.2) × 0.25 = 0.075. The best ending off is max(0.375 × 0.2, 0.125 × 0.8) × 0.75 = 0.075.',
        'The all-on path ultimately wins with joint probability 0.5 × 0.8⁴ × 0.75³ × 0.25² = 0.0054. Divide by the total 0.019840625 to get about 27.2%. Smoothing instead gives only 49.8% on at frames 2 and 4, so their individual choices differ.'
      ],
      pitfall: 'For long records, add log probabilities to avoid underflow and define how ties break. To learn transitions with EM, use posterior expected counts of adjacent state pairs from forward and backward messages. Counting only the winning path discards uncertainty.',
      quiz: ['Why retain two partial paths rather than the single leader after each frame?', 'A different ending can make the next transition much more likely', 'The camera produces two observations per frame', 'Every possible path must be stored', 0, 'Future transition scores can reverse the ranking of paths with different endings. With K states we need K best endings and K² transition comparisons per step.'],
      related: 'forecasting'
    },
    {
      title: 'Track a continuous position',
      summary: 'A Kalman filter trusts a reading more when the predicted position is uncertain or the sensor is precise.',
      prompt: 'A drifting boat sends positions of 4, 4, 1, −2 and −3 meters. Is the sharp turn real? Change the uncertainty about motion and the noise in the readings.',
      controls: [['Motion variance', 0.1, 4, 0.1, 1, ' m²'], ['Sensor variance', 0.5, 8, 0.5, 2, ' m²']],
      run: function run(motion, noise) {
        const readings = [4, 4, 1, -2, -3]
        const means = [0]
        const variances = [1]
        for (const z of readings) {
          const prediction = means[means.length - 1]
          const prior = variances[variances.length - 1] + motion
          const gain = prior / (prior + noise)
          means.push(prediction + gain * (z - prediction))
          variances.push((1 - gain) * prior)
        }
        const smooth = means.slice()
        for (let t = readings.length - 1; t >= 0; t--) {
          const gain = variances[t] / (variances[t] + motion)
          smooth[t] = means[t] + gain * (smooth[t + 1] - means[t])
        }
        const points = xs => xs.map((x, i) => [i + 1, x])
        return {
          plot: { x: 'Time', y: 'Position (m)', series: [
            { name: 'Sensor', type: 'dots', points: points(readings) },
            { name: 'Live', type: 'both', points: points(means.slice(1)) },
            { name: 'Smoothed', type: 'both', points: points(smooth.slice(1)) }
          ] },
          bars: [['First reading (m)', 4], ['Live at 1 (m)', means[1]], ['Revised at 1 (m)', smooth[1]]],
          result: `At time 1 the live position is ${means[1].toFixed(2)} m with standard deviation ${Math.sqrt(variances[1]).toFixed(2)} m. Later readings revise that position to ${smooth[1].toFixed(2)} m.`
        }
      },
      idea: 'A linear dynamical system can have a continuous hidden state. Here position changes by a random increment each minute. We observe the new position plus independent sensor noise. Both noises are Gaussian with zero mean. A Kalman filter summarizes the current distribution using its mean and variance. A Kalman smoother makes a second pass, carrying later corrections backward to the earlier positions.',
      derive: [
        'Start with position mean 0 and variance 1. The random motion adds variance Q, giving prior variance P = 1 + Q. With sensor variance R, multiplying the two Gaussian densities adds precisions, giving posterior variance 1/(1/P + 1/R) = PR/(P + R).',
        'The updated mean is (Rm + Pz)/(P + R) for prior mean m and reading z. This is m + K(z − m), with gain K = P/(P + R). At Q = 1 and R = 2, the gain is 1/2. A reading of 4 gives mean 2 and variance 1.',
        'The live means are 2, 3, 2, 0 and −1.5. For this random walk the backward gain is filtered variance divided by that variance plus Q. At time 4, the revised mean is 0 + 0.5 × (−1.5 − 0) = −0.75 m.'
      ],
      pitfall: 'A long run of prediction errors with the same sign can indicate drift that the random walk misses. Add a velocity state or revisit the motion variance. A single Gaussian cannot describe two well-separated plausible locations.',
      quiz: ['What happens as the sensor variance grows with fixed prior variance?', 'The gain approaches one', 'The gain approaches zero', 'The prior variance must also grow', 1, 'In K = P/(P + R), increasing R makes the sensor correction smaller. The filter stays close to its predicted mean.'],
      related: 'forecasting'
    },
    {
      title: 'Keep two possible locations',
      summary: 'A particle filter keeps many candidate positions alive when a sensor reading has several explanations.',
      prompt: 'A range sensor sees distance from a dock but cannot tell left from right. The prediction has six equally likely positions. Does a reading of three meters put the boat at the dock?',
      controls: [['Measured range', 1, 5, 0.25, 3, ' m'], ['Sensor deviation', 0.25, 2, 0.25, 1, ' m']],
      run: function run(range, sd) {
        const particles = [-5, -3, -1, 1, 3, 5]
        const scores = particles.map(x => Math.exp(-0.5 * ((Math.abs(x) - range) / sd) ** 2))
        const total = scores.reduce((s, v) => s + v, 0)
        const weights = scores.map(v => v / total)
        const effective = 1 / weights.reduce((s, w) => s + w * w, 0)
        // Systematic resampling with a fixed offset for a repeatable display.
        const copies = particles.map(() => 0)
        let index = 0
        let cumulative = weights[0]
        for (let i = 0; i < particles.length; i++) {
          const target = (i + 0.37) / particles.length
          while (target > cumulative) cumulative += weights[++index]
          copies[index]++
        }
        const points = xs => xs.map((v, i) => [particles[i], 100 * v])
        const meanRange = weights.reduce((s, w, i) => s + w * Math.abs(particles[i]), 0)
        return {
          plot: { x: 'Position (m)', y: 'Mass (%)', series: [
            { name: 'Weighted', type: 'dots', points: points(weights) },
            { name: 'Resampled', type: 'dots', points: points(copies.map(n => n / particles.length)) }
          ] },
          bars: [['Particles', particles.length], ['Effective count', effective], ['Distinct after', copies.filter(Boolean).length]],
          result: `Mean position is 0 m by symmetry, yet expected distance is ${meanRange.toFixed(2)} m. The weights correspond to ${effective.toFixed(2)} effective particles out of 6.`
        }
      },
      idea: 'A particle filter represents uncertainty using candidate states called particles. Move each one using the motion model, weight it by how well it explains the measurement, then draw replacements in proportion to those weights. This experiment isolates the weighting and resampling steps after motion. A nonlinear range sensor gives equal support to opposite positions, so reporting the mean alone hides both likely locations.',
      derive: [
        'A reading r has Gaussian noise around the distance |x|. For equal prior weights the new weight is proportional to exp(−(r − |x|)²/(2s²)), where s is the sensor standard deviation.',
        'At r = 3 and s = 1, positions ±3 each score 1 and the other four each score exp(−2) ≈ 0.1353. Divide by 2 + 4 × 0.1353 to get about 39.35% at each of the two peaks.',
        'Effective count is 1/Σw² for normalized weights w. Equal weights would give six. Here it is about 3.12. To resample, lay six equally spaced marks on the cumulative weight scale and copy the particle covering each mark.'
      ],
      pitfall: 'Repeated resampling can erase one plausible branch. Use more particles, randomize the starting offset in actual runs and resample only when weights become concentrated. A directional observation could resolve the ambiguity.',
      quiz: ['The sensor becomes very precise at range 3. Which positions retain nearly all the weight?', 'Only zero', 'Only +3', 'Both −3 and +3', 2, 'Both positions predict the same range exactly. Greater precision rules out other distances while leaving the sign unresolved.'],
      related: 'uncertainty'
    }
  ]
}
