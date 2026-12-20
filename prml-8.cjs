module.exports = {
  title: 'Graphical models',
  intro: 'Draw how variables depend on one another, then use the links to answer probability questions with small calculations.',
  lessons: [
    {
      title: 'When an effect connects its causes',
      summary: 'Two independent causes can become linked once you learn that their shared effect happened.',
      prompt: 'A parcel is late if either packing or transit stalls. The two stalls occur independently. Once you know a parcel was late, what does a packing stall tell you about transit?',
      controls: [['Packing stall chance', 5, 95, 5, 20, '%'], ['Transit stall chance', 5, 95, 5, 10, '%']],
      run: function run(pack, transit) {
        const p = pack / 100
        const t = transit / 100
        // Enumerate the parent states. The child is observed to be late.
        let late = 0, road = 0, packing = 0, both = 0
        for (const a of [0, 1]) {
          for (const b of [0, 1]) {
            const joint = (a ? p : 1 - p) * (b ? t : 1 - t)
            if (!a && !b) continue
            late += joint
            road += b * joint
            packing += a * joint
            both += a * b * joint
          }
        }
        return {
          bars: [['Transit before %', transit], ['Given late %', 100 * road / late],
            ['Late and pack stall %', 100 * both / packing], ['Late and pack fine %', 100 * (road - both) / (late - packing)]],
          result: (100 * late).toFixed(1) + '% of parcels are late. Among those, the transit stall chance falls from ' +
            (100 * road / late).toFixed(1) + '% to ' + transit + '% when a packing stall is confirmed.'
        }
      },
      idea: 'In a Bayesian network an arrow connects a parent variable to a child. Each node has a probability rule given its parents. Multiplying those rules gives the joint probability. Here packing and transit both point to lateness. This meeting point is a collider. Observing the effect can make the causes dependent because one cause helps explain the evidence that first made the other seem likely.',
      derive: [
        'Write P and T for packing and transit stalls, L for lateness. The graph P → L ← T gives p(P,T,L) = p(P)p(T)p(L|P,T). The last factor is one if the stated lateness matches the rule and zero otherwise.',
        'At stall rates 0.2 and 0.1, both go smoothly with probability 0.8 × 0.9 = 0.72. That leaves 0.28 late. Every transit stall makes a parcel late, so p(T|L) = 0.1/0.28 ≈ 35.7%.',
        'Among late parcels with a packing stall, 0.2 × 0.1 out of 0.2 also have a transit stall, giving 10%. Among late parcels with smooth packing the only remaining explanation is transit, giving 100%.'
      ],
      pitfall: 'The path rule called d-separation treats a collider differently from a chain or fork. Observing the middle of a chain or fork blocks that path. A collider opens when it or a descendant is observed. Check every path before claiming independence.',
      quiz: ['If you learn only that packing stalled, without selecting for lateness, what is the initial chance of a transit stall?', '35.7%', '10%', '100%', 1, 'The causes are independent before conditioning on their shared effect. Observing packing alone leaves the original transit rate unchanged.'],
      related: 'conditional-probability'
    },
    {
      title: 'Pass messages along a noisy strip',
      summary: 'Neighboring pixels can help correct a noisy observation by sharing two small numbers along each link.',
      prompt: 'A scanner reads white, black, white. Neighboring pixels often agree. How strongly must you favor agreement before you doubt the black pixel in the middle?',
      controls: [['Agreement multiplier', 1, 12, 0.5, 4], ['Sensor accuracy', 55, 95, 5, 80, '%']],
      run: function run(match, accuracy) {
        const a = accuracy / 100
        const observed = [1, 0, 1]
        const sensor = (i, state) => observed[i] === state ? a : 1 - a
        const edge = (x, y) => x === y ? match : 1
        const states = [0, 1]
        // Each end sends two sums, one per possible middle state.
        const message = (i, middle) =>
          states.reduce((s, x) => s + sensor(i, x) * edge(x, middle), 0)
        const score = states.map(m => sensor(1, m) * message(0, m) * message(2, m))
        const total = score[0] + score[1]
        const white = score[1] / total
        return {
          bars: [['White from sensor %', 100 * (1 - a)], ['White with links %', 100 * white],
            ['Black with links %', 100 * (1 - white)]],
          result: 'With agreement weighted by ' + match + ', the eight possible strips have combined score ' +
            total.toFixed(3) + '. The middle pixel has ' + (100 * white).toFixed(1) + '% probability of being white.'
        }
      },
      idea: 'An undirected graph called a Markov random field can describe compatible neighbors. Each link gets a nonnegative score called a potential. Multiply all link and sensor scores, then divide by the sum over configurations to get probabilities. A factor graph draws a node for each such scoring function. On a tree the sum-product algorithm computes exact individual probabilities by sending local sums along edges, avoiding a list of all configurations.',
      derive: [
        'Code black as zero and white as one. Each end reads white with accuracy 0.8. If the middle is white, one end contributes 0.8 × 4 + 0.2 × 1 = 3.4 after summing over its two possible true colors.',
        'For a black middle the end contributes 0.8 × 1 + 0.2 × 4 = 1.6. The middle sensor reads black, so the white score is 0.2 × 3.4² = 2.312 and the black score is 0.8 × 1.6² = 2.048.',
        'The two scores sum to 4.36, the normalizing constant for this observed strip. The white probability is 2.312/4.36 ≈ 53.0%. At multiplier one, both end messages equal one and the isolated sensor gives 20%.'
      ],
      pitfall: 'The two ends separate once the middle is fixed. With loops, incoming messages can reuse evidence and repeated updates may fail to converge. Check small graphs by enumeration or group variables into a tree of larger clusters.',
      quiz: ['Why are the left and right messages multiplied for a fixed middle color?', 'They describe separate branches once the middle is fixed', 'They are competing middle colors', 'Each message already sums to one', 0, 'Fixing the middle disconnects the branches. The sum over all left and right choices therefore factors into the product of two separate sums.'],
      related: 'conditional-probability'
    },
    {
      title: 'Find the best complete route',
      summary: 'Picking the most likely stop at each stage can give a very unlikely route overall.',
      prompt: 'A courier visits one depot and one dock. You earn a reward only if you predict both. Will the two busiest stops make the best complete guess?',
      controls: [['Trips from A to X', 0, 20, 1, 1], ['Trips from B to X', 5, 25, 1, 12]],
      run: function run(ax, bx) {
        const counts = [[ax, 11, 9], [bx, 1, 2], [10, 2, 1]]
        const sum = values => values.reduce((s, x) => s + x, 0)
        const winner = values => values.indexOf(Math.max(...values))
        const rows = counts.map(sum)
        const columns = [0, 1, 2].map(j => sum(counts.map(row => row[j])))
        const total = sum(rows)
        const i = winner(rows), j = winner(columns)
        // Store the maximizing depot for each dock before choosing a dock.
        const logScores = counts.map(row => row.map(n => Math.log(n)))
        const back = [0, 1, 2].map(k => winner(logScores.map(row => row[k])))
        const dock = winner(back.map((depot, k) => logScores[depot][k]))
        const depot = back[dock]
        const route = (a, b) => 'ABC'[a] + ' to ' + 'XYZ'[b]
        const pct = (a, b) => 100 * counts[a][b] / total
        return {
          bars: [['Separate choices %', pct(i, j)], ['Best route %', pct(depot, dock)]],
          result: 'Of ' + total + ' trips, separate winners ' + route(i, j) + ' cover ' + counts[i][j] +
            '. The best complete guess ' + route(depot, dock) + ' covers ' + counts[depot][dock] + '.'
        }
      },
      idea: 'A marginal probability sums over the choices you did not ask about. A joint maximum instead finds the single most likely combination. The max-sum algorithm uses log scores so that multiplying factors becomes addition. It replaces each sum over hidden alternatives with a maximum and saves which alternative won. Follow those saved choices backward to recover one consistent solution. Ties here use the first choice in alphabetical order.',
      derive: [
        'Rows A, B and C hold counts for docks X, Y and Z. At the initial settings they are (1,11,9), (12,1,2) and (10,2,1). Row totals 21, 15, 13 favor A. Column totals 23, 14, 12 favor X.',
        'For each dock store the largest count and its depot. X keeps 12 from B, Y keeps 11 from A and Z keeps 9 from A. Taking logs preserves the order. A zero count gets log score −∞ and cannot beat a positive count.',
        'The biggest retained score belongs to X. Trace it back to B for a success rate of 12/49 ≈ 24.5%. Guessing the two marginal leaders A and X together succeeds on just 1/49 ≈ 2.0%.'
      ],
      pitfall: 'Choose the objective before choosing an algorithm. Separate marginal leaders maximize expected points when each stop earns its own reward and all combinations are allowed. The joint winner is suited to an all-or-nothing reward.',
      quiz: ['What is lost if each dock keeps only its highest score and discards the winning depot?', 'The total number of docks', 'The order of the scores', 'The information needed to trace the route back', 2, 'A maximum tells you how good the best path is. A saved choice tells you which earlier path achieved that value.'],
      related: 'conditional-probability'
    }
  ]
}
