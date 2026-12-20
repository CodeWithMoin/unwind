module.exports = {
  title: 'Finding structure without labels',
  intro: 'Explore recordings with no class labels, first by compressing each sound and then by grouping sounds that resemble each other.',
  lessons: [
    {
      title: 'Find the most informative direction',
      summary: 'Principal component analysis finds the direction along which your observations spread out the most.',
      prompt: 'A sound archive can store just one number per recording. Rotate a line through six recordings. Which angle preserves the most variation, and what happens if you double the treble scale?',
      controls: [['Your angle', 0, 180, 3, 30, '°'], ['Treble multiplier', 0.5, 3, 0.1, 1, '×']],
      run: function run(angle, multiplier) {
        const sounds = [[7,9], [8,7], [9,8], [11,12], [12,13], [13,11]]
        const n = sounds.length
        const mean = j => sounds.reduce((s, row) => s + row[j], 0) / n
        const bass = mean(0)
        const treble = mean(1)
        const rows = sounds.map(([x, y]) => [x - bass, (y - treble) * multiplier])
        // Compute the sample covariance matrix, then diagonalize it in 2D.
        const cov = (j, k) => rows.reduce((s, r) => s + r[j] * r[k], 0) / (n - 1)
        const a = cov(0, 0)
        const b = cov(0, 1)
        const d = cov(1, 1)
        const best = Math.atan2(2 * b, a - d) / 2
        const trial = angle * Math.PI / 180
        function variance(theta) {
          const scores = rows.map(([x, y]) => x * Math.cos(theta) + y * Math.sin(theta))
          return scores.reduce((s, z) => s + z * z, 0) / (n - 1)
        }
        const length = Math.max(...rows.map(([x, y]) => Math.hypot(x, y)))
        const axis = t => [-length, length].map(r => [r * Math.cos(t), r * Math.sin(t)])
        return {
          plot: { x: 'Centered bass', y: 'Scaled treble', series: [
            { name: 'Recordings', type: 'dots', points: rows },
            { name: 'Your axis', type: 'line', points: axis(trial) },
            { name: 'First PC', type: 'line', points: axis(best) }
          ] },
          bars: [['Your variance', variance(trial)], ['Maximum variance', variance(best)]],
          result: `Your scores have variance ${variance(trial).toFixed(2)} in squared sound units. The first principal component at ${(best * 180 / Math.PI).toFixed(1)}° captures ${(100 * variance(best) / (a + d)).toFixed(1)}% of the total variation.`
        }
      },
      idea: 'Unsupervised learning looks for structure without an outcome to predict. Principal component analysis (PCA) starts by subtracting each feature mean. The first principal component is a weighted combination of features with maximum variance. The weights, called loadings, form a direction of length one. Each row gets a score by projecting it onto that direction. Plotting scores reveals relationships among recordings. Loadings show which measurements move together.',
      derive: [
        'The feature means are both 10. At multiplier 1 the centered bass values are −3, −2, −1, 1, 2, 3. Divide sums of squares and products by 6 − 1. Bass variance a and treble variance d both equal 28/5. Covariance b is 22/5.',
        'For a direction (cos θ, sin θ), expand the variance of x cos θ + y sin θ. It equals (a + d)/2 + (a − d) cos(2θ)/2 + b sin(2θ). The last two terms peak when (cos 2θ, sin 2θ) points along (a − d, 2b).',
        'Here a = d and b > 0, so 2θ = 90°. At 45° both loadings are 1/√2. Variance is 5.6 + 4.4 = 10. The first recording scores (−3 − 1)/√2 ≈ −2.83.'
      ],
      pitfall: 'Large measurement units can dominate PCA. Try a treble multiplier of 3. To give features equal starting variance, divide each centered column by its sample standard deviation, skipping constant columns. The displayed angle is in data coordinates.',
      quiz: ['Flip the signs of both loadings. What changes?', 'The variance doubles', 'Every score reverses sign but the axis is unchanged', 'The two features become uncorrelated', 1, 'Projection onto the opposite direction negates every score. Squaring removes that sign, so both directions explain the same variance.'],
      related: 'pca-svd'
    },
    {
      title: 'Rebuild a recording from scores',
      summary: 'Keeping fewer components saves space but loses details that lie away from the retained directions.',
      prompt: 'Return to the original sound units. Keep zero, one or two scores for each recording. Which details disappear if you keep only the first score?',
      controls: [['Recording', 1, 6, 1, 1], ['Scores kept', 0, 2, 1, 1]],
      run: function run(recording, kept) {
        const sounds = [[7,9], [8,7], [9,8], [11,12], [12,13], [13,11]]
        const center = [10, 10]
        // These are the fitted directions at multiplier 1 in the previous experiment.
        const u = Math.SQRT1_2
        const axes = [[u, u], [-u, u]]
        const scores = sounds.map(([x, y]) => axes.map(([a, b]) =>
          a * (x - center[0]) + b * (y - center[1])))
        const sums = axes.map((_, j) => scores.reduce((s, z) => s + z[j] ** 2, 0))
        const total = sums[0] + sums[1]
        const saved = sums.slice(0, kept).reduce((s, v) => s + v, 0)
        const rebuilt = scores.map(row => center.map((value, j) =>
          axes.slice(0, kept).reduce((sum, axis, k) => sum + row[k] * axis[j], value)))
        const point = rebuilt[recording - 1]
        const original = sounds[recording - 1]
        const error = original.reduce((s, x, j) => s + (x - point[j]) ** 2, 0)
        return {
          plot: { x: 'Bass', y: 'Treble', series: [
            { name: 'Originals', type: 'dots', points: sounds },
            { name: 'Rebuilt', type: 'dots', points: rebuilt },
            { name: 'Selected', type: 'both', points: [original, point] }
          ] },
          bars: [['Explained (%)', 100 * saved / total], ['Lost (%)', 100 * (total - saved) / total]],
          result: `Recording ${recording} moves from (${original.join(', ')}) to (${point.map(v => v.toFixed(1)).join(', ')}), with squared error ${error.toFixed(2)}. Across all recordings the total squared error is ${(total - saved).toFixed(1)} sound units squared.`
        }
      },
      idea: 'The second principal component captures the largest remaining variance along a direction perpendicular to the first. Their scores have zero sample correlation. To reconstruct a row, multiply each retained score by its direction, add those vectors and restore the feature means. Keeping the first few components minimizes total squared reconstruction error for that many linear dimensions. The proportion of variance explained (PVE) measures how much variation survives.',
      derive: [
        'With centered coordinates x and y, use z₁ = (x + y)/√2 and z₂ = (y − x)/√2. Expand their squares to see z₁² + z₂² = x² + y². Thus each omitted score adds its square to the error.',
        'Recording 1 has centered values (−3, −1). The first score is −4/√2. Multiply by (1, 1)/√2 and restore (10, 10) to obtain (8, 8). Its squared error is (7 − 8)² + (9 − 8)² = 2.',
        'Across all six recordings, the squared scores sum to 50 for the first axis and 6 for the second. PVE for the first is 50/56 ≈ 89.3%. Keeping both recovers the whole cloud.'
      ],
      pitfall: 'High variance need not preserve a subtle signal of interest. Inspect the PVE plot for a bend and check what changes when adding another component. With n rows and p features, centering leaves at most min(n − 1, p) components with positive variance.',
      quiz: ['With zero scores stored, what constant reconstruction minimizes total squared error?', 'The mean recording (10, 10)', 'The first recording (7, 9)', 'The origin (0, 0)', 0, 'Each coordinate minimizes its squared errors at its own mean. All variation around the mean is lost, giving total squared error 56.'],
      related: 'pca-svd'
    },
    {
      title: 'Run k-means from different starts',
      summary: 'Moving each center to the average of its group improves the fit but can miss a better grouping.',
      prompt: 'An editor needs two sound presets for eight recordings. Start the two centers in different places and run one round at a time. Which starting pair leads to the smallest error?',
      controls: [['Starting pair', 0, 3, 1, 0, '', ['Neighbors', 'Vertical', 'Horizontal', 'Diagonal']], ['Rounds', 1, 4, 1, 2]],
      run: function run(start, rounds) {
        const sounds = [[1,1], [2,2], [1,5], [2,6], [7,1], [8,2], [7,5], [8,6]]
        const starts = [[0,1], [0,2], [0,4], [1,7]]
        const dist2 = ([x, y], [a, b]) => (x - a) ** 2 + (y - b) ** 2
        function fit(pair) {
          let centers = pair.map(i => sounds[i])
          let groups
          for (let step = 0; step < rounds; step++) {
            groups = [[], []]
            for (const p of sounds) {
              const nearest = dist2(p, centers[0]) <= dist2(p, centers[1]) ? 0 : 1
              groups[nearest].push(p)
            }
            centers = groups.map((group, i) => {
              if (!group.length) return centers[i]
              return [0, 1].map(j => group.reduce((s, p) => s + p[j], 0) / group.length)
            })
          }
          const error = groups.reduce((sum, group, i) =>
            sum + group.reduce((s, p) => s + dist2(p, centers[i]), 0), 0)
          return { centers, groups, error }
        }
        const fits = starts.map(fit)
        const { centers, groups, error } = fits[start]
        const best = Math.min(...fits.map(f => f.error))
        return {
          plot: { x: 'Bass', y: 'Treble', series: [
            { name: 'Group A', type: 'dots', points: groups[0] },
            { name: 'Group B', type: 'dots', points: groups[1] },
            { name: 'Centers', type: 'dots', points: centers }
          ] },
          bars: [['Selected start', error], ['Best of four', best]],
          result: `After round ${rounds}, the groups contain ${groups[0].length} and ${groups[1].length} recordings with total squared error ${error.toFixed(2)}. ` +
            (error > best ? `Another start saves ${(error - best).toFixed(2)} squared sound units.` : 'This matches the best of the four starts at this round.')
        }
      },
      idea: 'K-means partitions observations into K groups, choosing a center for each. First assign every recording to the closest center by straight-line distance. Then replace each center with the average of its assigned recordings. Repeat until assignments stop changing. Each step can only lower or preserve the total within-group sum of squared distances. Different starts can reach different stable answers, called local optima.',
      derive: [
        'For a group with mean m and candidate center c, expand Σ‖x − c‖² as Σ‖x − m‖² + n‖m − c‖². The cross term vanishes because Σ(x − m) = 0. Choosing c = m removes the entire extra term.',
        'Start horizontally at (1, 1) and (7, 1). Their boundary is bass 4. The left four recordings average (1.5, 3.5). Their squared distances to that center are 6.5, 2.5, 2.5 and 6.5.',
        'That gives 18 on each side, or 36 in all. With vertical starts the two groups instead split by treble, contributing 38 each. Both fits stay put on another round, yet their errors differ by 40.'
      ],
      pitfall: 'Restart several times and compare final errors at the same K. More centers usually lower error, even for noise. Inspect whether groups persist on new samples and whether each preset makes sense. An extreme recording can pull a mean far from typical sounds.',
      quiz: ['Why can a completed k-means run miss the best partition?', 'The mean fails to minimize squared distance', 'The algorithm checks every possible partition', 'Individual steps can be optimal while a different grouping is better', 2, 'Moving a center or reassigning one group at a time may yield no gain from the current fit. Starting elsewhere can uncover a better solution.'],
      related: 'k-means'
    },
    {
      title: 'Read a clustering tree',
      summary: 'The way you measure distance between groups determines which branches join first.',
      prompt: 'Five clips have loudness readings of 0, 4, 10, 19 and 33. Which clips belong together? Change how distances are measured between groups, then move the cut through the tree.',
      controls: [['Linkage', 0, 2, 1, 0, '', ['Single', 'Average', 'Complete']], ['Cut height', 0, 34, 0.5, 9.5]],
      run: function run(linkage, cut) {
        const levels = [0, 4, 10, 19, 33]
        const groups = levels.map((v, i) => ({ values: [v], x: i + 1, height: 0 }))
        function distance(a, b) {
          const gaps = a.values.flatMap(x => b.values.map(y => Math.abs(x - y)))
          if (linkage === 0) return Math.min(...gaps)
          if (linkage === 2) return Math.max(...gaps)
          return gaps.reduce((s, x) => s + x, 0) / gaps.length
        }
        const heights = []
        while (groups.length > 1) {
          let best = Infinity
          let pair
          for (let i = 0; i < groups.length; i++) {
            for (let j = i + 1; j < groups.length; j++) {
              const gap = distance(groups[i], groups[j])
              if (gap < best) {
                best = gap
                pair = [i, j]
              }
            }
          }
          const [i, j] = pair
          const left = groups[i]
          const right = groups[j]
          heights.push(best)
          groups.splice(j, 1)
          groups[i] = { left, right, height: best, x: (left.x + right.x) / 2,
            values: left.values.concat(right.values) }
        }
        // Trace each branch out and back to draw a continuous dendrogram.
        const path = []
        function trace(node) {
          path.push([node.x, node.height])
          if (!node.left) return
          for (const child of [node.left, node.right]) {
            path.push([child.x, node.height])
            trace(child)
            path.push([child.x, node.height], [node.x, node.height])
          }
        }
        trace(groups[0])
        function partition(node) {
          return node.height <= cut ? [node.values] :
            partition(node.left).concat(partition(node.right))
        }
        const clusters = partition(groups[0])
        return {
          plot: { x: 'Clip number', y: 'Merge height', series: [
            { name: 'Tree', type: 'line', points: path },
            { name: 'Cut', type: 'line', points: [[1, cut], [5, cut]] }
          ] },
          bars: heights.map((h, i) => ['Merge ' + (i + 1), h]),
          result: `At height ${cut}, ${clusters.length} ${clusters.length === 1 ? 'group remains' : 'groups remain'}. Grouped loudness readings are ${clusters.map(g => '[' + g.join(', ') + ']').join(' ')}.`
        }
      },
      idea: 'Agglomerative hierarchical clustering begins with one group per observation. Merge the closest pair of groups, update distances, and repeat until one group remains. The resulting tree is a dendrogram. The height of a join records the distance at that merge. Cutting across the tree gives a partition. Here a join exactly on the cut counts as merged. Follow the branches to compare two leaves, since horizontal spacing alone says little.',
      derive: [
        'Single linkage takes the smallest cross-group distance. Complete linkage takes the largest. Average linkage uses the mean of all cross-group distances. All three begin by joining 0 and 4 at height 4.',
        'The distances from those two clips to 10 are 10 and 6. The three rules give 6, 10 and 8 respectively. The competing pair 10 and 19 is 9 units apart, so only complete linkage joins that pair next.',
        'Cut at 9.5. Single linkage has already connected 0, 4, 10 and 19 in a chain. Average linkage keeps 19 apart from the first three. Complete linkage gives [0, 4], [10, 19] and [33].'
      ],
      pitfall: 'Single linkage can form long chains. Complete linkage favors small diameters. Another rule, centroid linkage, measures distances between means but can place a later merge below an earlier one. Compare several rules and check which branches persist.',
      quiz: ['Two clips sit side by side on the chart. Which quantity records when they become part of the same group?', 'Their horizontal spacing', 'The height of their first shared branch', 'The height of the last merge in every case', 1, 'Trace both paths upward to their first meeting. Rotating a branch can change horizontal order while preserving every merge height.'],
      related: 'hierarchical-clustering'
    },
    {
      title: 'Match patterns or levels',
      summary: 'Recordings can follow the same pattern over time while having very different volumes.',
      prompt: 'A librarian needs a clip like A. Clip B follows the same rhythm more loudly. Clip C has similar volume but different timing. Which neighbor survives a change of distance or a missing beat?',
      controls: [['Distance', 0, 1, 1, 0, '', ['Euclidean', 'Correlation']], ['Omit beat', 0, 4, 1, 0, '', ['None', 'First', 'Second', 'Third', 'Fourth']]],
      run: function run(metric, omit) {
        const clips = [[1, 4, 2, 5], [6, 9, 7, 10], [1, 2, 4, 5]]
        const points = clips.map(row => row.map((v, i) => [i + 1, v]).filter(([i]) => i !== omit))
        const rows = points.map(series => series.map(([, value]) => value))
        const dot = (a, b) => a.reduce((sum, x, j) => sum + x * b[j], 0)
        function center(row) {
          const mean = row.reduce((s, v) => s + v, 0) / row.length
          return row.map(v => v - mean)
        }
        function distance(x, y) {
          if (!metric) return Math.hypot(...x.map((v, i) => v - y[i]))
          const a = center(x)
          const b = center(y)
          const correlation = dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b))
          return Math.max(0, 1 - correlation)
        }
        const b = distance(rows[0], rows[1])
        const c = distance(rows[0], rows[2])
        return {
          plot: { x: 'Beat', y: 'Volume', series: points.map((p, i) =>
            ({ name: ['Clip A', 'Clip B', 'Clip C'][i], type: 'both', points: p })) },
          bars: [['A to B', b], ['A to C', c]],
          result: `Across ${rows[0].length} beats, clip ${b < c ? 'B' : 'C'} is closer to A. The ${metric ? 'correlation dissimilarities' : 'distances in volume units'} are ${b.toFixed(3)} for B and ${c.toFixed(3)} for C.`
        }
      },
      idea: 'Decide what resemblance means before clustering. Euclidean distance measures absolute differences across a profile. Correlation compares how the entries rise and fall relative to each profile’s own mean. Subtracting correlation from one turns stronger positive association into smaller dissimilarity. Each row here is a clip. Transpose the table and the same method would group beats according to how their volumes vary across clips.',
      derive: [
        'For A = (1, 4, 2, 5), B adds 5 to every beat. Their Euclidean distance is √(4 × 5²) = 10. C swaps the middle beats, giving distance √(2² + 2²) ≈ 2.83.',
        'Subtract each row mean. A and B both become (−2, 1, −1, 2). Their correlation is the dot product divided by the product of their lengths, or 10/10 = 1. Dissimilarity is zero.',
        'Centered C is (−2, −1, 1, 2). Its dot product with centered A is 4 − 1 − 1 + 4 = 6. Correlation is 6/10, so dissimilarity is 0.4. Removing one beat changes the calculation but preserves the winner here.'
      ],
      pitfall: 'Correlation is undefined for a constant profile. Flag flat rows first. Repeat clustering after leaving out observations or features, and compare which pairs stay together. Use known categories afterward as a check if the goal is to explore without labels.',
      quiz: ['A producer wants the same rhythmic pattern even if volume doubles. Which comparison fits?', 'Raw Euclidean distance', 'Difference between the largest values', 'One minus correlation', 2, 'Multiplying all measurements by a positive constant scales the centered dot product and the corresponding length equally. The ratio is unchanged.'],
      related: 'hierarchical-clustering'
    }
  ]
}
