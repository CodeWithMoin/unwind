module.exports = {
  title: 'Trees, forests and boosting',
  intro: 'Predict how long a café order will take, then see which mistakes disappear when several trees work together.',
  lessons: [
    {
      title: 'Find the first split',
      summary: 'A regression tree asks questions that group orders with similar wait times together.',
      prompt: 'Eight orders have between one and eight drinks. If the café can post just two wait times, where should the menu board switch from the shorter estimate to the longer one?',
      controls: [['Split after order size', 1, 7, 1, 3, ' drinks']],
      run: function run(cut) {
        const waits = [2, 2, 4, 4, 8, 8, 12, 12]
        const mean = rows => rows.reduce((sum, y) => sum + y, 0) / rows.length
        function fit(k) {
          const left = mean(waits.slice(0, k))
          const right = mean(waits.slice(k))
          const rss = waits.reduce((sum, y, i) =>
            sum + (y - (i < k ? left : right)) ** 2, 0)
          return { k, left, right, rss }
        }
        const candidates = waits.slice(1).map((_, i) => fit(i + 1))
        const best = candidates.reduce((a, b) => a.rss <= b.rss ? a : b)
        const { left, right, rss } = fit(cut)
        const edge = cut + 0.5
        return {
          plot: { x: 'Drinks', y: 'Minutes', series: [
            { name: 'Actual wait', type: 'dots', points: waits.map((y, i) => [i + 1, y]) },
            { name: 'Two estimates', type: 'line', points: [[1, left], [edge, left], [edge, right], [8, right]] }
          ] },
          bars: [['Chosen RSS (min²)', rss], ['Best RSS (min²)', best.rss]],
          result: `Post ${left.toFixed(2)} minutes through ${cut} drinks and ${right.toFixed(2)} above. ` +
            (cut === best.k ? 'This split wins with ' + rss + ' min² of squared error.' :
              `Splitting after ${best.k} drinks saves ${(rss - best.rss).toFixed(2)} min² of squared error.`)
        }
      },
      idea: 'A regression tree predicts a number by following yes or no questions. A final group is a leaf. Each leaf gives everyone in it the same estimate. To grow a tree, try each feature and each cut between consecutive distinct values. Pick the split that reduces total squared error most, then repeat inside each child. This greedy search only looks one split ahead. A tree with one split is a stump.',
      derive: [
        'Let y be a wait and c the prediction in a leaf with n orders. Its residual sum of squares is RSS = Σ(y − c)². Differentiating with respect to c gives 2nc − 2Σy.',
        'Setting that derivative to zero gives c = Σy/n. The second derivative 2n is positive, so the mean minimizes RSS. For orders of one to four drinks, the mean is (2 + 2 + 4 + 4)/4 = 3.',
        'Their squared errors sum to 4. The remaining waits average 10 with squared errors totaling 16. The combined RSS is 20, down from 118 for a single prediction of 6.5 minutes.'
      ],
      pitfall: 'A tree can let staffing matter only for large orders, capturing an interaction. But follow its last branch beyond eight drinks and the wait stays flat. Compare with a linear model on larger orders if extrapolation matters.',
      quiz: ['A new split reduces left-child RSS from 4 to 0 and leaves the right child unchanged. What happens to training RSS?', 'It falls to 0', 'It falls to 16', 'It stays at 20', 1, 'Each order belongs to just one leaf. The unchanged right branch still contributes 16 min², even with a perfect fit on the left.'],
      related: 'decision-trees'
    },
    {
      title: 'Price each extra leaf',
      summary: 'Pruning removes branches when their improvement is too small to justify another prediction.',
      prompt: 'Two more branches let the café fit all eight waits exactly. How high can the penalty per posted estimate go before the café drops its first branch?',
      controls: [['Penalty α per leaf', 0, 100, 1, 6, ' min²']],
      run: function run(alpha) {
        // Each array represents the orders under one node of the grown tree.
        const waits = [2, 2, 4, 4, 8, 8, 12, 12]
        function prune(rows) {
          const mean = rows.reduce((sum, y) => sum + y, 0) / rows.length
          const rss = rows.reduce((sum, y) => sum + (y - mean) ** 2, 0)
          const leaf = { rss, cost: rss + alpha, predictions: rows.map(() => mean), count: 1 }
          if (rows.length === 2) return leaf
          // The fitted tree splits at 4.5 drinks, then at 2.5 and 6.5.
          const left = prune(rows.slice(0, rows.length / 2))
          const right = prune(rows.slice(rows.length / 2))
          const cost = left.cost + right.cost
          if (leaf.cost <= cost) return leaf
          return { cost, rss: left.rss + right.rss, count: left.count + right.count,
            predictions: left.predictions.concat(right.predictions) }
        }
        const tree = prune(waits)
        const steps = tree.predictions.flatMap((y, i) => [[i + 0.5, y], [i + 1.5, y]])
        return {
          plot: { x: 'Drinks', y: 'Minutes', series: [
            { name: 'Actual wait', type: 'dots', points: waits.map((y, i) => [i + 1, y]) },
            { name: 'Pruned fit', type: 'line', points: steps }
          ] },
          bars: [['Fit error (min²)', tree.rss], ['Leaf charge (min²)', alpha * tree.count], ['Total (min²)', tree.cost]],
          result: `Keep ${tree.count} ${tree.count === 1 ? 'leaf' : 'leaves'} with a total cost of ${tree.cost} min². ` +
            (tree.count === 4 ? 'Both lower splits still earn their keep.' :
              tree.count === 3 ? 'Only the larger orders need a second question.' :
              tree.count === 2 ? 'Only the original split survives.' : 'Everyone gets the same 6.5 minute estimate.')
        }
      },
      idea: 'Cost-complexity pruning starts with a grown tree and replaces whole branches with leaves. Its score adds a penalty α for every leaf to the training RSS. A branch survives only if it saves enough error to pay for the extra estimates. Work upward from the bottom. At each node, compare one leaf with the sum of the two best child costs. This finds the cheapest subtree of the fixed tree for that α.',
      derive: [
        'The left branch predicts 2 and 4 minutes. Its two leaves cost 2α in total. Combining them gives one leaf with RSS 4, costing 4 + α. The smaller tree wins ties here, so prune when α ≥ 4.',
        'The right branch saves 16 min², so it disappears at α = 16. At α = 6 the surviving three leaves cost 4 + 3 × 6 = 22. The unpruned tree costs 24.',
        'The last split saves 118 − 20 = 98 min². Compare 20 + 2α with 118 + α. At α = 98 the root alone ties the two-leaf tree, so it becomes the prediction for every order.'
      ],
      pitfall: 'Never pick α by comparing training RSS alone. Grow a new tree inside each training fold, prune at several penalties, and average unpenalized prediction error on the held-out folds. Refit on all training rows with the chosen penalty.',
      quiz: ['A branch with four leaves saves 15 min² over one leaf. At what α do those two options tie?', '3.75', '15', '5', 2, 'Collapsing the branch removes three leaves. The savings vanish when 3α = 15. A partially pruned branch could still beat both options.'],
      related: 'decision-trees'
    },
    {
      title: 'Measure a purer split',
      summary: 'Two groups can share a majority label and still give you different odds.',
      prompt: 'Sixteen of twenty orders finish on time. Move those successes between two ten-order shifts. Can the split tell you something useful even when both shifts predict on time?',
      controls: [['On time in early shift', 6, 10, 1, 9], ['Criterion', 0, 2, 1, 0, '', ['Gini', 'Entropy', 'Error']]],
      run: function run(early, criterion) {
        function impurity(p) {
          if (criterion === 0) return 2 * p * (1 - p)
          if (criterion === 1) {
            const term = q => q === 0 ? 0 : -q * Math.log2(q)
            return term(p) + term(1 - p)
          }
          return Math.min(p, 1 - p)
        }
        const late = 16 - early
        const parent = impurity(16 / 20)
        const children = (10 * impurity(early / 10) + 10 * impurity(late / 10)) / 20
        const gain = Math.max(0, parent - children)
        const units = ['Gini', 'entropy in bits', 'error rate'][criterion]
        return {
          bars: [['Before split', parent], ['After split', children], ['Gain', gain]],
          result: `On-time rates are ${10 * early}% and ${10 * late}%. The drop in ${units} is ${gain.toFixed(3)} because ` +
            (criterion === 2 ? 'both shifts still predict on time.' : early === late ? 'the shifts have identical rates.' : 'the shifts have different rates.')
        }
      },
      idea: 'A classification tree stores a fraction for each class in a leaf and usually predicts the largest one. Classification error ignores how strong a majority is. Gini impurity counts how often two independent labels drawn from the leaf proportions disagree. Entropy measures uncertainty, with zero for a pure group. Either can reward a useful difference between shifts before the predicted labels change.',
      derive: [
        'For class proportions pₖ, Gini = Σpₖ(1 − pₖ), entropy = −Σpₖ log₂ pₖ and error = 1 − max pₖ. A missing class contributes zero to entropy by continuity.',
        'With two classes, Gini simplifies to 2p(1 − p). At p = 0.8 the parent scores 0.32. With 9 early and 7 late successes, the children score 0.18 and 0.42.',
        'Weight by row count. The remaining impurity is (10 × 0.18 + 10 × 0.42)/20 = 0.30, a gain of 0.02. Both children still predict on time, missing 1 + 3 = 4 orders.'
      ],
      pitfall: 'Pure leaves can come from very few orders. Check held-out classification errors or probability quality according to how the estimates will be used. Raise the minimum leaf size if small samples make rates jump.',
      quiz: ['Why can the second shift become more mixed while the split still helps?', 'The first shift improves enough to lower the weighted average', 'Only the purer child counts', 'The parent has fewer orders now', 0, 'In the 9 and 7 example, the first shift improves by 0.14 and the second worsens by 0.10. Equal weights leave a net gain of 0.02.'],
      related: 'decision-trees'
    },
    {
      title: 'Test with out-of-bag orders',
      summary: 'Test each order using only the trees that never saw it during training.',
      prompt: 'A café tracks drinks, queue length and wait. Grow trees on different samples. How much does error change when each order is scored only by trees that never saw it?',
      controls: [['Trees', 10, 100, 5, 30], ['Features per split', 1, 2, 1, 1]],
      run: function run(trees, features) {
        // Each row is [drinks, queue, minutes]. Row numbers identify orders.
        const data = [[1,2,3],[1,4,6],[2,0,3],[2,3,5],[3,2,6],[3,5,9],
          [4,3,8],[4,1,7],[5,4,12],[5,0,8],[6,1,10],[6,5,14]]
        const ids = data.map((_, i) => i)
        const mean = xs => xs.reduce((sum, x) => sum + x, 0) / xs.length
        let seed = 42
        function random() {
          seed = seed * 16807 % 2147483647
          return seed / 2147483647
        }
        // Draw all bags first so both feature settings use the same rows.
        const bags = Array.from({ length: trees }, () =>
          ids.map(() => Math.floor(random() * data.length)))
        seed = 71
        function grow(rows) {
          const waits = rows.map(i => data[i][2])
          const prediction = mean(waits)
          let best = waits.reduce((sum, y) => sum + (y - prediction) ** 2, 0)
          let split
          const choices = features === 2 ? [0, 1] : [Math.floor(random() * 2)]
          for (const j of choices) {
            for (const cut of new Set(rows.map(i => data[i][j]))) {
              const left = rows.filter(i => data[i][j] <= cut)
              const right = rows.filter(i => data[i][j] > cut)
              if (!right.length) continue
              const error = group => {
                const center = mean(group.map(i => data[i][2]))
                return group.reduce((s, i) => s + (data[i][2] - center) ** 2, 0)
              }
              const rss = error(left) + error(right)
              if (rss < best - 1e-10) {
                best = rss
                split = { j, cut, left, right }
              }
            }
          }
          if (!split) return row => prediction
          const low = grow(split.left)
          const high = grow(split.right)
          return row => row[split.j] <= split.cut ? low(row) : high(row)
        }
        const models = bags.map(grow)
        const all = []
        const oob = []
        for (const i of ids) {
          const unseen = models.filter((_, t) => !bags[t].includes(i))
          if (!unseen.length) continue
          const squaredError = group =>
            (mean(group.map(predict => predict(data[i]))) - data[i][2]) ** 2
          all.push(squaredError(models))
          oob.push(squaredError(unseen))
        }
        return {
          bars: [['All trees (min²)', mean(all)], ['Out of bag (min²)', mean(oob)]],
          result: `${trees} trees cover ${oob.length} of 12 orders with unseen predictions. Using ${features === 2 ? 'both features' : 'one random feature'} per split, mean squared error goes from ${mean(all).toFixed(2)} to ${mean(oob).toFixed(2)} min² when we exclude trees trained on each order.`
        }
      },
      idea: 'Bagging draws a fresh bootstrap sample for each tree, sampling as many rows as the original data with replacement. Average the predictions for regression, or vote for classification. A random forest also limits each split to a fresh random subset of features. Hiding a strong predictor sometimes makes trees less alike, so their mistakes can cancel. Any tree that omitted a given row can give it an out-of-bag (OOB) prediction.',
      derive: [
        'Each draw misses a given order with probability 11/12. All 12 draws miss it with probability (11/12)¹² ≈ 0.352. Expect about 10.6 OOB trees per order in a forest of 30.',
        'Suppose three eligible trees predict 4, 7 and 7 minutes for a five-minute wait. Average first, then square the error. The contribution is (6 − 5)² = 1 min². Average those contributions across covered rows.',
        'If B tree predictions have variance v and pairwise correlation ρ, their average has variance [Bv + B(B − 1)ρv]/B². At B = 30 and ρ = 0.5 this is about 0.517v. More trees alone cannot erase the shared part.'
      ],
      pitfall: 'OOB error can be optimistic if orders from the same rush appear in several samples. Test on entire future shifts. To explore feature importance, total the RSS reductions credited to each feature across trees and check whether the ranking survives a new sample.',
      quiz: ['An order appears four times in one bootstrap sample and zero times in another. Which tree may score it out of bag?', 'Both trees', 'Only the second tree', 'Only the first tree', 1, 'A single appearance is enough for the order to influence training. With no eligible trees, leave the row out of both error estimates and report coverage.'],
      related: 'random-forests'
    },
    {
      title: 'Boost the residuals',
      summary: 'Boosting improves the estimate by training each new tree to correct the mistakes so far.',
      prompt: 'Start by quoting everyone 6.5 minutes. Each new stump can correct only part of the remaining mistake. Predict how many rounds it takes to get squared error below 10 min².',
      controls: [['Rounds', 1, 30, 1, 4], ['Learning rate', 0.05, 1, 0.05, 0.5]],
      run: function run(rounds, rate) {
        const waits = [2, 2, 4, 4, 8, 8, 12, 12]
        const mean = xs => xs.reduce((sum, x) => sum + x, 0) / xs.length
        const fit = waits.map(() => mean(waits))
        const rss = () => waits.reduce((sum, y, i) => sum + (y - fit[i]) ** 2, 0)
        const history = [rss()]
        let split
        for (let t = 0; t < rounds; t++) {
          const errors = waits.map((y, i) => y - fit[i])
          let best = Infinity
          let correction
          for (let k = 1; k < waits.length; k++) {
            const low = mean(errors.slice(0, k))
            const high = mean(errors.slice(k))
            const stump = errors.map((_, i) => i < k ? low : high)
            const loss = errors.reduce((sum, r, i) => sum + (r - stump[i]) ** 2, 0)
            if (loss < best) {
              best = loss
              correction = stump
              split = k
            }
          }
          fit.forEach((y, i) => { fit[i] = y + rate * correction[i] })
          history.push(rss())
        }
        const first = history.findIndex(value => value < 10)
        return {
          plot: { x: 'Drinks', y: 'Minutes', series: [
            { name: 'Observed', type: 'dots', points: waits.map((y, i) => [i + 1, y]) },
            { name: 'Boosted fit', type: 'line', points: fit.flatMap((y, i) => [[i + 0.5, y], [i + 1.5, y]]) }
          ] },
          bars: [['Previous RSS (min²)', history[rounds - 1]], ['New RSS (min²)', history[rounds]]],
          result: `Round ${rounds} splits after ${split} drinks and leaves ${Number(history[rounds].toPrecision(4))} min² of training error. ` +
            (first < 0 ? 'The model has yet to break 10 min².' : `It first fell below 10 min² in round ${first}.`)
        }
      },
      idea: 'Boosting builds trees in sequence. A residual is the actual wait minus the current prediction. Fit a small tree to those residuals, add a fraction of its prediction to the running total, then recompute the residuals. That fraction is the learning rate, also called shrinkage. Every round here sees all eight orders. Stumps can build up a staircase, while deeper trees can learn interactions between features.',
      derive: [
        'For a wait y and prediction f, half the squared error is (y − f)²/2. Its derivative with respect to f is f − y. The direction of steepest decrease is therefore the residual y − f.',
        'At the initial mean of 6.5, the first four residuals average −3.5 and the last four average +3.5. With a rate of 0.5, the new predictions are 6.5 ± 1.75, or 4.75 and 8.25 minutes.',
        'Within each group the leaf mean is still 1.75 minutes away from the new prediction. RSS is the within-group 20 plus 8 × 1.75² = 24.5, giving 44.5 min². The next stump fits the updated residuals.'
      ],
      pitfall: 'Training error can keep falling while predictions on new shifts worsen. Tune tree depth and learning rate together with the number of rounds. Stop at the best validation round, then evaluate once on untouched orders.',
      quiz: ['With rate 1, can the first stump remove every residual?', 'Yes, the learning rate is 100%', 'Yes, residuals sum to zero', 'No, different waits share each leaf', 2, 'A full correction removes the average residual in each leaf. Orders within a leaf still differ, leaving 20 min² for later rounds.'],
      related: 'gradient-boosting'
    }
  ]
}
