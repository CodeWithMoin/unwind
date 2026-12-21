module.exports = {
  title: 'From uncertain readings to decisions',
  intro: 'Help an observatory fit its instruments, interpret a cloud warning and decide whether to use a night of telescope time.',
  lessons: [
    {
      title: 'Why square a miss?',
      summary: 'A bell-shaped model of measurement errors gives a reason to minimize squared misses.',
      prompt: 'A calibration lamp should give twice the signal at twice the power. Try a few gains. If the instrument gets noisier, does the best gain move or just become harder to pin down?',
      controls: [['Trial gain', 0, 4, 0.1, 1.5], ['Noise standard deviation', 0.5, 3, 0.25, 1]],
      run: function run(gain, noise) {
        const readings = [[1, 3], [2, 3], [3, 7]]
        const sum = fn => readings.reduce((s, [x, y]) => s + fn(x, y), 0)
        const best = sum((x, y) => x * y) / sum(x => x * x)
        const error = w => sum((x, y) => (y - w * x) ** 2)
        const relative = w => Math.exp((error(best) - error(w)) / (2 * noise ** 2))
        const curve = Array.from({ length: 81 }, (_, i) => [i / 20, relative(i / 20)])
        return {
          bars: [['Trial squared error', error(gain)], ['Minimum error', error(best)]],
          result: 'Gain ' + gain + ' gives ' + error(gain).toFixed(2) +
            ' squared signal units of error. Its likelihood is ' + (100 * relative(gain)).toFixed(2) +
            '% of the peak at gain ' + best.toFixed(3) + '.',
          plot: { x: 'Gain', y: 'Relative likelihood', series: [
            { name: 'All gains', type: 'line', points: curve },
            { name: 'Trial', type: 'dots', points: [[gain, relative(gain)]] }
          ] }
        }
      },
      idea: 'Assume a power setting x produces a reading y = wx + noise. The gain w is unknown. A Gaussian, or normal, density gives high values to small errors and lower values to large ones. Its area over a range gives the probability of a reading in that range. Multiply the densities of independent readings to get a likelihood. Maximum likelihood picks the gain that makes the observed readings most plausible.',
      derive: [
        'An error e = y − wx from a zero-mean Gaussian with standard deviation s has density exp(−e²/(2s²))/(s√(2π)). Take natural logs of the product. The result is a constant in w minus Σ(y − wx)²/(2s²).',
        'Maximizing this expression minimizes the squared misses. Differentiating their sum and setting it to zero gives wΣx² = Σxy. The three pairs (1, 3), (2, 3), (3, 7) give w = (3 + 6 + 21)/(1 + 4 + 9) = 15/7.',
        'At gain 1.5 the squared errors sum to 8.5. At 15/7 they sum to 19/7. With s = 1, the likelihood ratio is exp(−(8.5 − 19/7)/2) ≈ 0.055. Larger noise makes that gap less surprising without changing the best gain.'
      ],
      pitfall: 'The curve compares gains at a fixed noise level. It is not a probability distribution over gains. Bayesian inference multiplies the likelihood by a prior density and normalizes. To compare different noise levels, keep the density’s normalizing factor too.',
      quiz: ['What if one reading has twice the usual noise standard deviation?', 'Weight its squared miss four times as much.', 'Weight its squared miss one quarter as much.', 'Discard the reading.', 1, 'Each squared miss is divided by twice its variance. Doubling the standard deviation quadruples variance, reducing that reading’s influence.'],
      related: 'linear-regression'
    },
    {
      title: 'Turn a warning into a probability',
      summary: 'A warning means more when the event it signals is already likely.',
      prompt: 'A sky camera flags 90% of cloudy nights and sometimes cries wolf. When clouds are rare, can most warnings come from clear nights?',
      controls: [['Cloudy nights', 5, 95, 5, 10, '%'], ['False alarms on clear nights', 5, 90, 5, 20, '%']],
      run: function run(cloudy, falseAlarm) {
        const p = cloudy / 100
        const hit = p * 0.9
        const falseHit = (1 - p) * falseAlarm / 100
        const warning = hit + falseHit
        const after = hit / warning
        const quiet = (p - hit) / (1 - warning)
        const entropy = q => -q * Math.log2(q) - (1 - q) * Math.log2(1 - q)
        const remaining = warning * entropy(after) + (1 - warning) * entropy(quiet)
        const information = Math.max(0, entropy(p) - remaining)
        return {
          bars: [['Before %', cloudy], ['After warning %', 100 * after], ['After silence %', 100 * quiet]],
          result: 'After a warning the cloud chance is ' + (100 * after).toFixed(1) +
            '%, while silence gives ' + (100 * quiet).toFixed(1) +
            '%. Across both outcomes the camera supplies ' + information.toFixed(3) + ' bits per night.'
        }
      },
      idea: 'A prior is a probability before new evidence. A posterior is the revised probability. Bayes’ rule connects them by counting the ways a warning can happen. The warning can coincide with clouds or with clear skies. Adding these joint probabilities gives the overall chance of a warning. Dividing the cloudy share by this total answers the question we actually care about after the warning.',
      derive: [
        'Write C for cloudy and W for a warning. The product rule gives P(C and W) = P(W given C)P(C) = 0.90 × 0.10 = 0.09. The clear-night path contributes 0.20 × 0.90 = 0.18.',
        'The sum rule gives P(W) = 0.27. Of 27 expected warnings per 100 nights, nine occur under clouds. Thus P(C given W) = 0.09/0.27 = 1/3. On silent nights the chance is (0.10 − 0.09)/(1 − 0.27) = 1/73.',
        'To measure information, use uncertainty H(p) = −p log₂ p − (1 − p) log₂(1 − p). Subtract the average uncertainty after observing the camera. The mutual information is H(0.10) − 0.27H(1/3) − 0.73H(1/73), about 0.145 bits per night.'
      ],
      pitfall: 'A particular warning may increase uncertainty by moving the chance toward half. Mutual information averages over warnings and silence. A change in seasonal cloud frequency calls for a new prior, even if camera behavior stays fixed.',
      quiz: ['What if the camera flags 90% of both cloudy and clear nights?', 'A warning guarantees clouds.', 'The cloud chance becomes 90%.', 'The camera gives zero information.', 2, 'Both states generate warnings at the same rate. Dividing by that common rate leaves the prior unchanged, whether the camera warns or stays quiet.'],
      related: 'conditional-probability'
    },
    {
      title: 'When to ask for another look',
      summary: 'The cheapest choice can be to pay for more information before committing to a decision.',
      prompt: 'Opening under clouds wastes 12 credits. Giving up a clear night loses six. A specialist can check the sky perfectly for a fee. For which cloud chances is the check worth buying?',
      controls: [['Cloud chance', 0, 100, 2, 30, '%'], ['Check fee', 1, 6, 0.5, 2, ' credits']],
      run: function run(chance, fee) {
        const costs = x => [12 * x / 100, 6 * (100 - x) / 100, fee]
        const names = ['Open', 'Cancel', 'Check']
        const risks = costs(chance)
        const low = Math.min(...risks)
        const choices = names.filter((name, i) => Math.abs(risks[i] - low) < 1e-9)
        const saving = Math.min(risks[0], risks[1]) - low
        return {
          bars: names.map((name, i) => [name, risks[i]]),
          result: choices.join(' or ') + ' at ' + chance + '% cloud risk for an expected cost of ' +
            low.toFixed(2) + ' credits. Having the check available saves ' + saving.toFixed(2) + ' credits on average.',
          plot: { x: 'Cloud chance %', y: 'Expected credits', series: names.map((name, i) => ({
            name, type: 'line', points: [[0, costs(0)[i]], [100, costs(100)[i]]]
          })) }
        }
      },
      idea: 'Inference estimates the probability of clouds. Decision theory asks what to do with it. For each action, multiply the loss under each possible state by the probability of that state and add. This average cost is the action’s conditional risk. Take the action with lowest risk. A reject option means deferring the automatic choice. Its value depends on how much a better decision could save.',
      derive: [
        'Let p be the cloud probability. Opening costs 12p in expectation. Canceling costs 6(1 − p). Each correct decision costs zero. Without a check the switch comes at 12p = 6(1 − p), giving p = 1/3.',
        'A perfect check at fee f wins if f < 12p and f < 6(1 − p). Solving both gives f/12 < p < 1 − f/6. At a fee of two credits this interval runs from 1/6 to 2/3.',
        'At p = 0.30, opening costs 3.60 credits on average and canceling costs 4.20. Paying two saves 1.60 relative to the better immediate action. The largest possible saving before the fee is four credits, where both immediate decisions tie.'
      ],
      pitfall: 'With an imperfect check, include expected mistakes after the report and any delay cost. A fixed check fee alone understates risk. If only one night can be checked, rank nights by expected savings.',
      quiz: ['At a fee of five credits, when does a perfect check strictly win?', 'Never', 'Whenever clouds are more likely than clear skies', 'At a cloud chance of one third', 0, 'At least one immediate action always costs four credits or less in expectation. Even perfect information cannot justify paying five.'],
      related: 'thresholds-roc-and-precision-recall'
    },
    {
      title: 'How much does a wrong forecast cost?',
      summary: 'A confident forecast pays a steep penalty whenever the event it dismissed actually happens.',
      prompt: 'Clouds arrive on one night in four. Compare always forecasting a half with always forecasting one percent. Which wastes more bits when you record the outcomes?',
      controls: [['True cloud rate', 1, 99, 1, 25, '%'], ['Forecast cloud rate', 1, 99, 1, 50, '%']],
      run: function run(actual, forecast) {
        const p = actual / 100
        const q = forecast / 100
        const loss = r => -p * Math.log2(r) - (1 - p) * Math.log2(1 - r)
        const entropy = loss(p)
        const cross = loss(q)
        const extra = cross - entropy
        const curve = Array.from({ length: 99 }, (_, i) => [i + 1, loss((i + 1) / 100)])
        return {
          bars: [['Entropy', entropy], ['Cross entropy', cross], ['Extra bits', extra]],
          result: 'Forecasting ' + forecast + '% when the rate is ' + actual + '% costs ' +
            cross.toFixed(3) + ' bits per night. The avoidable loss is ' + extra.toFixed(3) + ' bits per night.',
          plot: { x: 'Forecast %', y: 'Bits per night', series: [
            { name: 'Average loss', type: 'line', points: curve },
            { name: 'Forecast', type: 'dots', points: [[forecast, cross]] },
            { name: 'Best', type: 'dots', points: [[actual, entropy]] }
          ] }
        }
      },
      idea: 'An outcome assigned probability q carries surprise −log₂ q bits. Independent probabilities multiply, so their surprises add. The true distribution’s average surprise is its entropy. Using a forecast instead gives cross entropy, still averaging over what actually happens. Subtract entropy to find the extra loss due to the forecast. This difference is the Kullback–Leibler divergence, or KL, from the true distribution to the forecast.',
      derive: [
        'For true cloud chance p and forecast q, the average loss is L(q) = −p log₂ q − (1 − p) log₂(1 − q). At p = 1/4 and q = 1/2 both outcomes cost one bit. At q = 1/4 the average falls to about 0.811 bits.',
        'Subtract L(p) from L(q). The terms combine to p log₂(p/q) + (1 − p) log₂((1 − p)/(1 − q)). Here KL is 1 − 0.811 = 0.189 bits per night.',
        'The derivative of L with respect to q is (q − p)/(q(1 − q) ln 2). The denominator is positive inside the interval, so loss falls until q reaches p and rises afterwards. This proves KL is nonnegative for this binary case.'
      ],
      pitfall: 'The order of the distributions matters because the first supplies the averaging weights. Assigning zero probability to a possible event makes the expected loss infinite. The controls stay away from zero and one so the plotted values remain finite.',
      quiz: ['What is the surprise of a cloudy night forecast at one percent?', '0.01 bits', 'About 6.64 bits', 'One bit', 1, 'The loss on that night is −log₂(0.01) = log₂(100). The average also includes the many clear nights.'],
      related: 'probability-calibration'
    }
  ]
}
