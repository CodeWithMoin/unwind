module.exports = {
  title: 'Build a decision tree',
  intro: 'Write the split search, grow the branches and test what the tree does with ties, tiny groups and category names.',
  lessons: [
    {
      title: 'Grow a regression tree',
      summary: 'A regression tree asks a series of questions and predicts the average answer at the final branch.',
      prompt: 'A print shop estimates minutes from the number of posters ordered. Training orders contain one, two, four or five posters. What will the tree quote for three posters, a size it has never seen?',
      controls: [['Maximum depth', 0, 3, 1, 1], ['New order', 1, 6, 1, 3, ' posters']],
      run: function run(depth, size) {
        const orders = [[1,2], [1,4], [2,4], [2,6], [4,10], [4,12], [5,14], [5,16]]
        function summarize(rows) {
          const mean = rows.reduce((s, r) => s + r[1], 0) / rows.length
          const rss = rows.reduce((s, r) => s + (r[1] - mean) ** 2, 0)
          return { mean, rss }
        }
        function grow(rows, remaining) {
          const leaf = summarize(rows)
          if (remaining === 0 || leaf.rss === 0) return leaf
          const values = [...new Set(rows.map(r => r[0]))].sort((a, b) => a - b)
          let best = leaf.rss
          let split
          for (let i = 1; i < values.length; i++) {
            const cut = (values[i - 1] + values[i]) / 2
            const left = rows.filter(([x]) => x <= cut)
            const right = rows.filter(([x]) => x > cut)
            const cost = summarize(left).rss + summarize(right).rss
            if (cost < best) {
              best = cost
              split = { cut, left, right }
            }
          }
          if (!split) return leaf
          return { cut: split.cut, left: grow(split.left, remaining - 1),
            right: grow(split.right, remaining - 1) }
        }
        const tree = grow(orders, depth)
        function predict(x) {
          let node = tree
          while (node.left) node = x <= node.cut ? node.left : node.right
          return node.mean
        }
        const rss = orders.reduce((s, [x, y]) => s + (y - predict(x)) ** 2, 0)
        const grid = Array.from({ length: 6 }, (_, i) => [i + 1, predict(i + 1)])
        return {
          plot: { x: 'Posters', y: 'Minutes', series: [
            { name: 'Training', type: 'dots', points: orders },
            { name: 'Quotes', type: 'dots', points: grid },
            { name: 'New order', type: 'dots', points: [[size, predict(size)]] }
          ] },
          bars: [['Root RSS (min²)', summarize(orders).rss], ['Tree RSS (min²)', rss]],
          result: `At depth limit ${depth}, an order of ${size} gets a quote of ${predict(size)} minutes. Training errors sum to ${rss} min² after squaring.`
        }
      },
      idea: 'Build two routines. Training tries each midpoint between distinct input values, takes the split that reduces the residual sum of squares (RSS) most, and repeats on the children. Prediction follows the stored questions until it finds a leaf containing a mean. Depth counts questions from the root. The same rule for equality must apply in both routines, including on a new input exactly at a midpoint.',
      derive: [
        'For leaf prediction c, RSS = Σ(y − c)². Its derivative is 2Σ(c − y), so predict the mean. At depth zero all waits average 8.5 minutes and the RSS is 190 min².',
        'Cut at (2 + 4)/2 = 3. The first four times average 4 and contribute 8 min². The last four average 13 and contribute 20 min². The total drops to 28 min². An order of three goes left because the comparison is inclusive.',
        'With one more level the four leaf means are 3, 5, 11 and 15. Each pair differs from its mean by one minute on either side. The final RSS is 4 × 2 = 8 min², and the three-poster quote becomes 5 minutes.'
      ],
      pitfall: 'Test depth zero, an exact threshold and a group with identical inputs but different targets. At depth three the last case still returns a leaf. Searching for another split there could create an empty group and an undefined mean.',
      quiz: ['Replace the first midpoint 3 with the observed value 2 and still send equality left. What changes at depth one?', 'Training RSS rises', 'The three-poster quote rises from 4 to 13', 'The five-poster quote falls to 4', 1, 'No training order lies between two and four. Both rules group the training set identically, but the unseen value three now takes the right branch.'],
      related: 'decision-trees'
    },
    {
      title: 'Scan equal inputs together',
      summary: 'Score a split only after all matching inputs move together, and count every row equally.',
      prompt: 'Nine print jobs have two, four or seven colors. Three seven-color jobs need rework. Does giving each child equal weight select the same split as giving each job equal weight?',
      controls: [['Minimum leaf size', 1, 5, 1, 1], ['Child weighting', 0, 1, 1, 0, '', ['By row count', 'Equal children']]],
      run: function run(minimum, equalChildren) {
        const jobs = [[7,1],[4,0],[7,0],[2,0],[7,1],[7,0],[4,0],[7,1],[7,0]]
        const sorted = jobs.slice().sort((a, b) => a[0] - b[0])
        const n = sorted.length
        const positives = sorted.reduce((s, row) => s + row[1], 0)
        const gini = p => 2 * p * (1 - p)
        const root = gini(positives / n)
        let leftCount = 0
        let leftYes = 0
        let best
        while (leftCount < n) {
          const cut = sorted[leftCount][0]
          while (leftCount < n && sorted[leftCount][0] === cut) {
            leftYes += sorted[leftCount][1]
            leftCount++
          }
          const rightCount = n - leftCount
          if (Math.min(leftCount, rightCount) < minimum) continue
          const left = gini(leftYes / leftCount)
          const right = gini((positives - leftYes) / rightCount)
          const weighted = (leftCount * left + rightCount * right) / n
          const score = equalChildren ? (left + right) / 2 : weighted
          if (!best || score < best.score) best = { cut, score, weighted }
        }
        return {
          bars: [['Parent Gini', root], ['Search score', best ? best.score : root],
            ['Gini by row', best ? best.weighted : root]],
          result: best ? `Split after ${best.cut} colors with search score ${best.score.toFixed(3)}. Counting every job equally gives remaining Gini impurity ${best.weighted.toFixed(3)}.` :
            `No split puts at least ${minimum} jobs on both sides. Keep one leaf with rework probability ${(100 * positives / n).toFixed(1)}%.`
        }
      },
      idea: 'A classification leaf stores class proportions. For two classes, Gini impurity measures the chance that two independent labels drawn from those proportions differ. A small impurity means one class dominates. Sort the jobs once. Move equal inputs as a block and keep running totals for jobs and rework cases. Subtraction gives both totals on the right. This scores every legal threshold in one pass after sorting.',
      derive: [
        'With rework fraction p, the two possible disagreements sum to 2p(1 − p). The parent has p = 3/9 and Gini 4/9. After two colors the left job is pure. The other eight have p = 3/8, giving Gini 30/64.',
        'After four colors the first three are pure. The other six have p = 3/6, giving Gini 1/2. Equal child weights compare 15/64 with 1/4 and mistakenly favor the earlier cut.',
        'Use the row counts. The two scores are (8/9)(30/64) = 5/12 and (6/9)(1/2) = 1/3. Four colors wins. With a minimum of four jobs per leaf neither split is legal.'
      ],
      pitfall: 'Skip the last distinct value before dividing by child size. Shuffle the rows and confirm the chosen split stays the same. Tune depth on validation predictions because lower training impurity can leave the actual number of wrong labels unchanged.',
      quiz: ['A candidate leaves two jobs on the left and seven on the right. Why reject it even when the minimum is one?', 'Two jobs are too few for any Gini calculation', 'The right group must have even size', 'It separates two jobs that both use four colors', 2, 'The only legal left sizes here are one and three. No threshold on color count can route identical values to different children.'],
      related: 'decision-trees'
    },
    {
      title: 'Split categories without inventing an order',
      summary: 'A single question about a set of categories can replace several separate yes or no tests.',
      prompt: 'The shop prints on card, film, paper and vinyl. Film and vinyl need sealing. Can a single tree question recover this rule when each material has its own indicator column?',
      controls: [['Split type', 0, 1, 1, 0, '', ['Single indicator', 'Category subset']], ['Vinyl jobs', 1, 6, 1, 3]],
      run: function run(subsets, vinyl) {
        const names = ['Card', 'Film', 'Paper', 'Vinyl']
        const counts = [4, 3, 2, vinyl]
        const sealed = [0, 1, 0, 1]
        const sum = xs => xs.reduce((s, x) => s + x, 0)
        const all = [0, 1, 2, 3]
        function leaf(ids) {
          const n = sum(ids.map(i => counts[i]))
          const yes = sum(ids.map(i => counts[i] * sealed[i]))
          return { cost: 2 * yes * (n - yes) / n, errors: Math.min(yes, n - yes) }
        }
        // A subset and its complement give the same split. Keep Card on the left.
        const options = subsets ? Array.from({ length: 7 }, (_, i) =>
          all.filter(j => j === 0 || (i & (1 << (j - 1))))) : all.map(i => [i])
        const candidates = options.map(ids => {
          const a = leaf(ids)
          const b = leaf(all.filter(i => !ids.includes(i)))
          return { ids, cost: a.cost + b.cost, errors: a.errors + b.errors }
        })
        const best = candidates.reduce((a, b) => a.cost <= b.cost ? a : b)
        return {
          bars: [['Root mistakes', leaf(all).errors], ['Split mistakes', best.errors]],
          result: `The best of ${options.length} questions sends ${best.ids.map(i => names[i]).join(' and ')} left. The two majority labels miss ${best.errors} of ${sum(counts)} jobs.`
        }
      },
      idea: 'An indicator column equals one for a particular material and zero otherwise. A split on one indicator isolates a single category. A subset split asks whether the material belongs to any member of a set. Here the search tries every distinct partition, scores the row-weighted Gini impurity and reports the errors from predicting the majority label on each side. The two scores answer different questions.',
      derive: [
        'Four categories have 2⁴ subsets. Remove the empty and full sets and divide by two because exchanging left and right changes nothing. This leaves seven partitions. Holding card on the left enumerates each exactly once.',
        'With three vinyl jobs there are six sealed and six unsealed. Isolating the four card jobs leaves six sealed and two unsealed on the right. Weighted Gini becomes (8/12) × 2 × (6/8) × (2/8) = 0.25. Two jobs are misclassified.',
        'With subset tests, place card and paper together. Film and vinyl land on the opposite side. Both leaves are pure, so Gini and the mistake count are zero. A tree using indicators could instead ask about film first and then vinyl.'
      ],
      pitfall: 'Subset enumeration grows exponentially. For squared-error regression, sort categories by their observed target means and test adjacent cuts. Compute any such ordering on training rows only. Specify where an unseen material goes before prediction.',
      quiz: ['How many nontrivial partitions exist for five categories after merging complements?', '15', '16', '30', 0, 'There are 32 subsets. Drop the two that would create an empty child, then pair each remaining set with its complement to obtain 15 questions.'],
      related: 'decision-trees'
    }
  ]
}
