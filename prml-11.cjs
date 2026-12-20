module.exports = {
  title: 'Sampling methods',
  intro: 'Estimate averages from random draws and learn why a sampler can move often yet explore very little.',
  lessons: [
    {
      title: 'Keep a draw or give it a weight',
      summary: 'You can correct an uneven sample by accepting selected draws or changing how much each draw counts.',
      prompt: 'Radio messages arrive more often near the end of an hour. Their density rises in a straight line from zero. Can uniform draws recover the average arrival minute?',
      controls: [['Proposals', 50, 1000, 25, 200], ['Envelope height', 2, 6, 0.2, 2]],
      run: function run(count, height) {
        // Use the same pseudo-random stream each time for a fair comparison.
        let seed = 73
        function uniform() {
          seed = seed * 16807 % 2147483647
          return seed / 2147483647
        }
        let kept = 0
        let sum = 0
        let weighted = 0
        let weights = 0
        const rejection = []
        const importance = []
        for (let i = 1; i <= count; i++) {
          const x = uniform()
          const weight = 2 * x
          if (uniform() * height <= weight) {
            kept++
            sum += 60 * x
          }
          weighted += weight * 60 * x
          weights += weight
          if (i % 10 === 0) {
            if (kept) rejection.push([i, sum / kept])
            importance.push([i, weighted / weights])
          }
        }
        return {
          plot: { x: 'Proposals', y: 'Mean minute', series: [
            { name: 'Rejection', type: 'line', points: rejection },
            { name: 'Weighted', type: 'line', points: importance },
            { name: 'Exact', type: 'line', points: [[0, 40], [count, 40]] }
          ] },
          bars: [['Kept mean (min)', sum / kept], ['Weighted mean (min)', weighted / weights], ['Exact (min)', 40]],
          result: `Rejection sampling kept ${kept} of ${count} draws and estimates minute ${(sum / kept).toFixed(2)}. Weighting all draws gives minute ${(weighted / weights).toFixed(2)} and ignores the envelope height.`
        }
      },
      idea: 'Monte Carlo estimation replaces an average over a distribution with an average over simulated draws. When the target is hard to sample, start with an easier proposal. Rejection sampling keeps draws in proportion to the ratio of target to proposal density. Importance sampling uses that ratio as a weight instead. Dividing by the sum of weights lets an unknown common multiplier cancel, though the resulting estimate can be biased in small samples.',
      derive: [
        'Let x be the fraction of the hour. The target density p(x) = 2x integrates to 1 on [0, 1]. The mean minute is the integral of 60x × 2x, which gives 120/3 = 40.',
        'The uniform proposal has density q = 1. A rectangle of height M ≥ 2 covers p. At x = 0.75, accept with probability 1.5/M. Overall the area under p divided by the rectangle area is 1/M, so M = 2 keeps half the draws on average.',
        'The importance weight is p/q = 2x. For draws 0.25 and 0.75, weight the arrival minutes 15 and 45 by 0.5 and 1.5. Their weighted mean is (7.5 + 67.5)/2 = 37.5 minutes.'
      ],
      pitfall: 'A missed peak makes rejection sampling biased. A proposal that rarely visits important regions can give a few draws enormous weight. Check coverage and repeat with fresh random seeds. For independent draws with finite variance, quadrupling the sample size halves the standard error of a simple mean.',
      quiz: ['If we raise the envelope from 2 to 4, what changes in expectation?', 'The retained fraction falls from one half to one quarter', 'The true mean doubles', 'Every importance weight halves', 0, 'The target still occupies one unit of area. The envelope now covers four, so a quarter of proposals survive. Neither density in the weight ratio changes.'],
      related: 'off-policy-evaluation'
    },
    {
      title: 'Correct a biased proposal',
      summary: 'A sampler can propose moves unevenly and still spend the right share of time in each state.',
      prompt: 'A simulator should spend two thirds of its time on channel B. It proposes switching to B much more often than switching back. Can you restore the right balance?',
      controls: [['Propose B from A', 10, 90, 5, 80, '%'], ['Propose A from B', 5, 90, 5, 20, '%']],
      run: function run(toB, toA) {
        const forward = toB / 100
        const reverse = toA / 100
        const acceptB = Math.min(1, 2 * reverse / forward)
        const acceptA = Math.min(1, forward / (2 * reverse))
        let seed = 81
        const uniform = () => (seed = seed * 16807 % 2147483647) / 2147483647
        let inB = false
        let visits = 0
        const trace = []
        for (let t = 1; t <= 2000; t++) {
          const propose = uniform() < (inB ? reverse : forward)
          const accept = uniform() < (inB ? acceptA : acceptB)
          if (propose && accept) inB = !inB
          if (inB) visits++  // Count repeated states after rejections.
          if (t % 20 === 0) trace.push([t, 100 * visits / t])
        }
        return {
          plot: { x: 'Steps', y: 'Time in B (%)', series: [
            { name: 'Running share', type: 'line', points: trace },
            { name: 'Target', type: 'line', points: [[0, 200 / 3], [2000, 200 / 3]] }
          ] },
          bars: [['Uncorrected limit (%)', 100 * forward / (forward + reverse)],
            ['Corrected run (%)', visits / 20], ['Target (%)', 200 / 3]],
          result: `Accept ${(100 * acceptB).toFixed(1)}% of proposed switches to B and ${(100 * acceptA).toFixed(1)}% to A. The chain spent ${(visits / 20).toFixed(1)}% of 2,000 steps in B.`
        }
      },
      idea: 'A Markov chain chooses its next state from its current one. Markov chain Monte Carlo (MCMC) designs these moves so the desired distribution stays unchanged once reached. The Metropolis–Hastings rule compares how much probability would flow along each direction of a move and trims the larger flow. This property is detailed balance. Only ratios matter, so an unknown normalizing constant cancels.',
      derive: [
        'Give A and B unnormalized masses 1 and 2. Let q be the probability of proposing B from A and r the reverse probability. Without correction, equilibrium requires (1 − p)q = pr, giving B share p = q/(q + r). At 0.8 and 0.2 that is 80%.',
        'Accept A to B with probability min(1, 2r/q), and B to A with min(1, q/(2r)). At the same settings these are 0.5 and 1. The actual switch probabilities become 0.4 and 0.2.',
        'At the target, A sends (1/3) × 0.4 to B while B sends (2/3) × 0.2 back. The two flows match. A finite run starting at A still fluctuates around the target.'
      ],
      pitfall: 'Recording only changes produces a perfectly alternating list, losing the time spent in each state. Even a balanced chain can get trapped if a region is unreachable. Check connectivity, compare several starts and inspect the running averages.',
      quiz: ['Both proposal rates are divided by two. What happens to the corrected chain?', 'The target share in B halves', 'It switches less often but keeps the same stationary shares', 'It accepts every switch', 1, 'The acceptance ratios are unchanged. Each actual switch probability halves, so both flows slow equally and nearby draws tend to resemble one another more.']
    },
    {
      title: 'Watch Gibbs sampling slow down',
      summary: 'Updating one variable at a time can leave neighboring draws very similar when variables are tightly linked.',
      prompt: 'Two receivers pick up nearly the same noise. Start one three standard deviations above average. How many updates will the sampler remember that starting point?',
      controls: [['Correlation', 0, 0.99, 0.01, 0.95], ['Sweeps', 10, 100, 5, 30]],
      run: function run(rho, sweeps) {
        let seed = 29
        const uniform = () => (seed = seed * 16807 % 2147483647) / 2147483647
        const normal = () => Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform())
        const sd = Math.sqrt(1 - rho * rho)
        let x = 3
        const path = [[0, x]]
        const expected = [[0, x]]
        for (let t = 1; t <= sweeps; t++) {
          const y = rho * x + sd * normal()
          x = rho * y + sd * normal()
          path.push([t, x])
          expected.push([t, 3 * rho ** (2 * t)])
        }
        const memory = rho ** (2 * sweeps)
        return {
          plot: { x: 'Sweep', y: 'First receiver', series: [
            { name: 'One run', type: 'line', points: path },
            { name: 'Expected', type: 'line', points: expected }
          ] },
          bars: [['Start retained (%)', 100 * memory], ['Start lost (%)', 100 * (1 - memory)]],
          result: `After ${sweeps} sweeps the first receiver reads ${x.toFixed(2)} standard deviations. Across repeated runs its expected reading is ${(3 * memory).toFixed(3)}, retaining ${(100 * memory).toFixed(1)}% of the initial offset.`
        }
      },
      idea: 'Gibbs sampling updates one variable from its exact distribution given the others, then uses that new value in the next update. One pass over all variables is a sweep. Each update preserves the target because it leaves the other variables alone and restores the correct conditional distribution. Here each receiver has standard normal noise. The two noises are jointly Gaussian with correlation ρ.',
      derive: [
        'The joint exponent contains x² − 2ρxy + y². Complete the square to get (y − ρx)² + (1 − ρ²)x². Holding x fixed gives a normal draw for y with mean ρx and variance 1 − ρ².',
        'Then draw a new x with mean ρy and the same variance. Averaging over both draws gives expected new x = ρ² times old x. The code generates each fresh standard normal as √(−2 log U) cos(2πV) from independent uniform draws.',
        'After t sweeps the expected reading is 3 × (ρ²)ᵗ. At ρ = 0.95 and t = 30 this is about 0.138. At 0.99 it is about 1.64.'
      ],
      pitfall: 'A sampler that accepts every update can still mix slowly. Compare traces from distant starts. For this Gaussian example a joint draw or a rotation to independent coordinates avoids the long dependence between sweeps.',
      quiz: ['With ρ = 0, how many sweeps remove the starting value from both receivers?', 'No finite number', 'Two', 'One', 2, 'Both conditional means are zero and both variances are one. The two new readings depend only on fresh random numbers.']
    },
    {
      title: 'Follow a momentum proposal',
      summary: 'Momentum can move a sampler farther, but large numerical steps can make the proposed move unreliable.',
      prompt: 'A sampler starts at position 1 with momentum 1. Take several steps along its proposed path. How large can the steps get before the move becomes unlikely to pass the acceptance check?',
      controls: [['Step size', 0.1, 2, 0.05, 0.5], ['Steps', 1, 20, 1, 5]],
      run: function run(step, count) {
        let x = 1
        let p = 1
        const energy = () => (x * x + p * p) / 2
        const start = energy()
        const path = [[0, start]]
        for (let i = 1; i <= count; i++) {
          p -= step * x / 2
          x += step * p
          p -= step * x / 2
          path.push([i, energy()])
        }
        const chance = Math.min(1, Math.exp(start - energy()))
        return {
          plot: { x: 'Steps', y: 'Energy', series: [
            { name: 'Leapfrog', type: 'both', points: path },
            { name: 'Exact', type: 'line', points: [[0, start], [count, start]] }
          ] },
          bars: [['Accept (%)', chance * 100], ['Reject (%)', (1 - chance) * 100]],
          result: `The proposal ends at position ${x.toFixed(3)} with energy ${energy().toFixed(3)}. Its acceptance chance is ${(100 * chance).toFixed(2)}%.`
        }
      },
      idea: 'Hybrid or Hamiltonian Monte Carlo draws a random momentum, then uses the slope of the negative log density to guide a long move. This experiment freezes one momentum draw to isolate numerical error. The leapfrog method alternates momentum and position updates. Exact motion would conserve energy. A final Metropolis check corrects errors from finite steps. A full sampler repeats this process with fresh momentum.',
      derive: [
        'For standard normal position x and independent standard normal momentum p, negative log density up to a constant is energy H = (x² + p²)/2. The velocity is p and the force is −x. Starting at (1, 1) gives H = 1.',
        'With step 0.5, apply a half kick to get p = 1 − 0.25 = 0.75. Move to x = 1 + 0.5 × 0.75 = 1.375. Finish the kick with the new position to get p = 0.75 − 0.25 × 1.375 = 0.40625.',
        'The new energy is about 1.028. Leapfrog preserves volume and reversing momentum reverses the path, so the acceptance chance is min(1, exp(initial energy − final energy)), about 97.3% for this one step.'
      ],
      pitfall: 'Small steps cost more evaluations to travel the same distance. A long trajectory may even return near its start. Check displacement as well as acceptance. Slice sampling offers another option when gradients are unavailable, drawing a random height under the density and then a position in that horizontal slice.',
      quiz: ['A trajectory returns to its starting position with unchanged energy. What happens?', 'It passes the check but makes no progress in position', 'It must be rejected', 'The next draw is independent', 0, 'The energy ratio is one. High acceptance alone cannot tell you how much of the distribution the chain explores.']
    }
  ]
}
