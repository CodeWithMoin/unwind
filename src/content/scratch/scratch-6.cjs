module.exports = {
  title: 'Assemble a tree ensemble',
  intro: 'Track which rows each tree sees, change the features it can inspect and combine predictions without losing their weights.',
  lessons: [
    {
      title: 'Build an out-of-bag scorer',
      summary: 'A training row gets an honest test prediction only from trees that left it out.',
      prompt: 'Four jobs took 2, 6, 10 and 14 minutes. Add one bootstrap tree at a time. When can every job receive an out-of-bag estimate, and what should happen before then?',
      controls: [['Trees used', 1, 4, 1, 2], ['Inspect job', 0, 3, 1, 1, '', ['A', 'B', 'C', 'D']]],
      run: function run(count, row) {
        const waits = [2, 6, 10, 14]
        const bags = [[0,0,1,1], [1,2,2,3], [3,3,3,3], [0,1,2,3]].slice(0, count)
        const mean = xs => xs.reduce((s, x) => s + x, 0) / xs.length
        // Depth-zero regression trees keep this test small enough to check by hand.
        const trees = bags.map(ids => mean(ids.map(i => waits[i])))
        const sums = waits.map(() => 0)
        const eligible = waits.map(() => 0)
        bags.forEach((ids, t) => {
          const used = new Set(ids)
          waits.forEach((_, i) => {
            if (used.has(i)) return
            sums[i] += trees[t]
            eligible[i]++
          })
        })
        const oob = sums.map((sum, i) => eligible[i] ? sum / eligible[i] : null)
        const errors = oob.flatMap((p, i) => p === null ? [] : [(p - waits[i]) ** 2])
        const estimate = oob[row] === null ? 'no estimate yet' : oob[row].toFixed(2) + ' minutes'
        return {
          bars: eligible.map((n, i) => ['Trees for ' + 'ABCD'[i], n]),
          result: `Job ${'ABCD'[row]} has ${estimate} from ${eligible[row]} eligible ${eligible[row] === 1 ? "tree" : "trees"}. Coverage is ${errors.length}/4 and mean squared error on covered jobs is ${mean(errors).toFixed(2)} min².`
        }
      },
      idea: 'Bagging fits each model on a bootstrap sample, a list of row indices drawn with replacement. Repeated rows count repeatedly during training. A row is out of bag for a tree only if its index never appears in that list. For scoring, record one prediction per eligible tree and row. Keep a running sum and count so the whole prediction matrix need not stay in memory.',
      derive: [
        'Use bags AABB, BCCD, DDDD and ABCD. These trees have no splits. Their predictions are the sample means 4, 10, 14 and 8 minutes. For example, BCCD gives (6 + 10 + 10 + 14)/4 = 10.',
        'With the first two trees, A receives 10, C and D each receive 4, and B is missing. Coverage is 3/4. Mean squared error is [(10 − 2)² + (4 − 10)² + (4 − 14)²]/3 = 200/3 min².',
        'Tree three adds a prediction of 14 for A, B and C. The row estimates become 12, 14, 9 and 4. Mean squared error is (100 + 64 + 1 + 100)/4 = 66.25 min². Tree four sees everyone and contributes nothing here.'
      ],
      pitfall: 'Never replace a missing value with zero or the full forest prediction. Test a bag containing every row and another containing a single repeated row. If coverage is zero for an entire run, report missing error instead of dividing by zero.',
      quiz: ['Job C receives predictions 4 and 14 and took 10 minutes. What does it contribute to the sum of squared errors?', '26', '1', '52', 1, 'Average the eligible predictions first. Their mean is 9 and the squared error is 1. Averaging the two individual squared errors would measure a different predictor.'],
      related: 'random-forests'
    },
    {
      title: 'Control the forest comparison',
      summary: 'Keep training samples fixed when testing how a random choice of features changes the forest.',
      prompt: 'A print shop predicts whether a job needs extra drying from ink and paper scores. Keep the same bootstrap samples. Does hiding one feature at each split change the vote on a new job?',
      controls: [['Features per split', 1, 2, 1, 1], ['Trees', 1, 31, 2, 9]],
      run: function run(features, count) {
        // Rows contain ink, paper and an extra drying flag.
        const jobs = [[1,1,0],[1,3,0],[2,1,0],[2,3,1],[3,1,1],[3,3,1],[4,1,1],[4,3,1]]
        const probe = [2, 2]
        let seed = 53
        const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
        // Draw indices once. Index the whole row so predictors and label stay paired.
        const bags = Array.from({ length: count }, () =>
          jobs.map(() => jobs[Math.floor(random() * jobs.length)]))
        seed = 119
        function rate(rows) {
          return rows.reduce((s, r) => s + r[2], 0) / rows.length
        }
        function cost(rows) {
          const p = rate(rows)
          return rows.length * 2 * p * (1 - p)
        }
        function grow(rows, depth) {
          let best = cost(rows)
          let split
          if (!depth || !best) return x => rate(rows)
          const columns = features === 2 ? [0, 1] : [Math.floor(2 * random())]
          for (const j of columns) {
            const values = [...new Set(rows.map(r => r[j]))].sort((a, b) => a - b)
            for (let k = 1; k < values.length; k++) {
              const cut = (values[k - 1] + values[k]) / 2
              const left = rows.filter(r => r[j] <= cut)
              const right = rows.filter(r => r[j] > cut)
              const score = cost(left) + cost(right)
              if (score < best) {
                split = { j, cut, left, right }
                best = score
              }
            }
          }
          if (!split) return x => rate(rows)
          const low = grow(split.left, depth - 1)
          const high = grow(split.right, depth - 1)
          return x => x[split.j] <= split.cut ? low(x) : high(x)
        }
        const predictions = bags.map(rows => grow(rows, 2)(probe))
        let votes = 0
        let sum = 0
        const trace = predictions.map((p, i) => {
          if (p > 0.5) votes++
          sum += p
          return [i + 1, 100 * sum / (i + 1)]
        })
        return {
          plot: { x: 'Trees', y: 'Drying rate (%)', series: [
            { name: 'Running average', type: 'both', points: trace },
            { name: 'Threshold', type: 'line', points: [[1, 50], [Math.max(2, count), 50]] }
          ] },
          bars: [['Yes votes (%)', 100 * votes / count], ['Mean leaf rate (%)', 100 * sum / count]],
          result: `For job (2, 2), ${votes} of ${count} trees vote for extra drying using ${features === 1 ? "one feature" : "two features"} per split. Averaging leaf rates gives ${(100 * sum / count).toFixed(1)}%, so a threshold above 50% gives ${sum / count > 0.5 ? 'yes' : 'no'}.`
        }
      },
      idea: 'A random forest changes the features a tree can try at each node. With both features available this experiment becomes bagging. With one feature, draw a new column before each split search. Grow each tree to at most two questions. At prediction time compare two aggregation rules. Count the trees whose leaf rate exceeds half, or average the rates directly before applying a threshold.',
      derive: [
        'For a leaf with n rows and positive fraction p, use cost n × 2p(1 − p). On the eight original rows, splitting after ink score 2 gives one positive in four on the left and four in four on the right. Cost is 4 × 2 × 0.25 × 0.75 = 1.5.',
        'Splitting on paper instead gives fractions 2/4 and 3/4. Cost is 4 × 0.5 + 4 × 0.375 = 3.5. Restricting the root to paper forces a different question. Bootstrap duplicates can change both calculations.',
        'As a test, give three trees leaf rates 0.4, 0.4 and 1 for one job. One of three votes yes, but the mean rate is 1.8/3 = 0.6. The two rules can disagree even with an odd number of trees.'
      ],
      pitfall: 'When a sampled column is constant, this implementation returns a leaf. Some implementations try additional columns. Test both a constant feature and a pure target. For a fair comparison evaluate both settings on the same held-out jobs, since one prediction cannot establish which is better.',
      quiz: ['Your prediction matrix has 31 tree rows and 8 job columns. What should averaging across trees return?', '31 numbers', 'One number', '8 numbers', 2, 'Each job needs its own estimate from the 31 predictions in its column. An average across jobs instead gives one value per tree.'],
      related: 'random-forests'
    },
    {
      title: 'Combine boosted regression trees',
      summary: 'A boosted regression model can use a weighted median to limit the influence of an extreme prediction.',
      prompt: 'Three trees estimate drying time for a new job. The last estimate might be wildly high. How far can it move the weighted median compared with the weighted mean?',
      controls: [['Third estimate', 5, 40, 1, 16, ' min'], ['Last training fit', 0, 2, 1, 0, '', ['One miss', 'Perfect', 'Too weak']]],
      run: function run(third, mode) {
        // Fixed training predictions isolate the AdaBoost.R2 weight update.
        const actual = [2, 4, 6, 8]
        const last = [[2,4,6,7], [2,4,6,8], [3,5,7,9]][mode]
        const fits = [[2,4,5,8], [2,3,6,8], last]
        const test = [6, 9, third]
        const sum = xs => xs.reduce((s, x) => s + x, 0)
        let weights = actual.map(() => 1 / actual.length)
        const models = []
        let status = 'All three trees vote.'
        for (let t = 0; t < fits.length; t++) {
          const errors = actual.map((y, i) => Math.abs(y - fits[t][i]))
          const maximum = Math.max(...errors)
          if (maximum === 0) {
            status = 'A perfect training fit ends the run and takes the full vote.'
            models.length = 0
            models.push({ value: test[t], vote: 1 })
            break
          }
          const loss = errors.map(e => e / maximum)
          const error = sum(loss.map((v, i) => v * weights[i]))
          if (error >= 0.5) {
            status = 'The weak final tree is discarded.'
            break
          }
          const beta = error / (1 - error)
          models.push({ value: test[t], vote: -Math.log(beta) })
          const next = weights.map((w, i) => w * beta ** (1 - loss[i]))
          const total = sum(next)
          weights = next.map(w => w / total)
        }
        models.sort((a, b) => a.value - b.value)
        const total = sum(models.map(m => m.vote))
        const mean = sum(models.map(m => m.vote * m.value)) / total
        let running = 0
        const median = models.find(m => (running += m.vote) >= total / 2).value
        return {
          bars: [['Weighted median (min)', median], ['Weighted mean (min)', mean], ['Last estimate (min)', third]],
          result: `${status} With the third estimate at ${third} minutes the median is ${median} minutes and the mean is ${mean.toFixed(2)} minutes.`
        }
      },
      idea: 'AdaBoost.R2 repeatedly fits a regression model to resampled rows, favoring difficult examples in later rounds. Here fixed predictions let you test the weight calculations separately from training. Scale absolute errors by the largest error in that round. Use the weighted average loss to decide the strength of the tree. To predict, sort the new estimates with their votes attached and stop where cumulative weight reaches half.',
      derive: [
        'The first tree misses only the third training job, so its normalized losses are 0, 0, 1, 0. Weighted error e = 1/4 gives β = e/(1 − e) = 1/3. Multiply each training weight by β raised to one minus its loss. Normalizing gives (1, 1, 3, 1)/6.',
        'The second tree misses job two, giving e = 1/6 and β = 1/5. The next weights are (1, 5, 3, 1)/10. If the last tree misses only job four, its error is 1/10 and β = 1/9.',
        'Votes are −log β, giving log 3, log 5 and log 9. At predictions 6, 9 and 16 the cumulative weight passes half of log 135 at 9. Raising 16 to 40 leaves the median at 9.'
      ],
      pitfall: 'Check for a perfect fit before dividing by the largest error. Here its limiting vote dominates. Discard a learner with error at least one half, and report failure if no learner survives. Always sort estimate and vote together.',
      quiz: ['Why can the weighted median stay at 9 when the largest prediction doubles?', 'The ordered votes still cross halfway at 9', 'The largest tree has zero weight', 'The training targets also doubled', 0, 'Only the size of the upper estimate changed. Its order and vote stayed fixed. The mean still responds because it multiplies each vote by the predicted value.']
    }
  ]
}
