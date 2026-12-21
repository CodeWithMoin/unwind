module.exports = {
  title: 'Build discriminative classifiers',
  intro: 'Train three classifiers that go directly from measurements to a label and write checks for their most fragile steps.',
  lessons: [
    {
      title: 'Test a softmax gradient step',
      summary: 'A correct update makes the observed class more likely even when all the starting scores are huge.',
      prompt: 'A sorting belt gives a parcel three equally high scores. The true class is medium. Take one training step and check whether adding a thousand to every score changes the answer.',
      controls: [['Step size', 0, 2, 0.1, 0.6], ['Shared starting score', 0, 1000, 20, 900]],
      run: function run(rate, offset) {
        function softmax(row) {
          const largest = Math.max(...row)
          const values = row.map(x => Math.exp(x - largest))
          const total = values.reduce((s, x) => s + x, 0)
          return values.map(x => x / total)
        }
        const target = [0, 1, 0]
        const scores = [offset, offset, offset]
        const gradient = softmax(scores).map((p, j) => p - target[j])
        const loss = step => {
          const next = scores.map((x, j) => x - step * gradient[j])
          return -Math.log(softmax(next)[1])
        }
        // Check row isolation and shift invariance with a second parcel.
        const batch = [scores, [offset, offset + 1, offset + 2]].map(softmax)
        const reference = softmax([0, 1, 2])
        const stable = batch.every(row => Math.abs(row.reduce((s, p) => s + p, 0) - 1) < 1e-12) &&
          batch[1].every((p, i) => Math.abs(p - reference[i]) < 1e-12)
        const curve = Array.from({length: 41}, (_, i) => [(i - 20) / 10, loss((i - 20) / 10)])
        return {
          bars: [['Before', loss(0)], ['Subtract gradient', loss(rate)], ['Add gradient', loss(-rate)]],
          result: 'With scores starting at ' + offset + ' the row checks ' + (stable ? 'pass' : 'fail') +
            '. A step of ' + rate + ' gives medium probability ' +
            (100 * Math.exp(-loss(rate))).toFixed(2) + '% and loss ' + loss(rate).toFixed(3) + '.',
          plot: {x: 'Signed step', y: 'Cross-entropy', series: [
            {name: 'Loss', points: curve, type: 'line'},
            {name: 'Step', points: [[rate, loss(rate)]], type: 'dots'}
          ]}
        }
      },
      idea: 'Logistic regression predicts class probabilities directly. With three classes, softmax exponentiates each score and divides by the sum across that parcel’s classes. With two classes it reduces to a sigmoid of the score difference. This first test trains only three intercepts on one labeled parcel. It measures cross-entropy, the negative natural log of the correct probability. Keep the calculation for each row separate when processing a batch.',
      derive: [
        'For scores z and correct class m the loss is ln(Σ exp(zⱼ)) − zₘ. Differentiate with respect to each score. The log sum gives its softmax probability and the second term subtracts one only for class m.',
        'Equal scores give gradient (1/3, −2/3, 1/3). Subtract 0.6 times that vector. Relative to the old scores, the changes are (−0.2, 0.4, −0.2). With input features, multiply each change by the corresponding feature value to update its weight.',
        'The new medium probability is 1/(1 + 2 exp(−0.6)) ≈ 0.477. Loss falls from ln 3 ≈ 1.099 to about 0.741. At step zero both directions must return the original loss.'
      ],
      pitfall: 'Computing exp(900) directly overflows. Subtract the largest score in each row before exponentiating. This divides numerator and denominator by the same factor. For very unlikely targets, compute the loss using a shifted log sum directly to avoid taking log zero.',
      quiz: ['Why include a second parcel with unequal scores in the test?', 'It increases the learning rate', 'It catches accidental normalization across the batch', 'It guarantees the training labels balance', 1, 'The second row must give the same probabilities alone or beside another parcel. One row cannot expose a wrong choice of normalization axis.'],
      related: 'logistic-regression'
    },
    {
      title: 'Stop a perceptron safely',
      summary: 'Fix a wrong label by moving the boundary, but stop after a fixed budget if the labels conflict.',
      prompt: 'A gauge flags positive offsets. Add a second report for the same offset with the opposite label. Can repeated passes through the rows ever finish without an update?',
      controls: [['Pass limit', 1, 12, 1, 4], ['Reports', 0, 1, 1, 1, '', ['Consistent', 'Contradictory']]],
      run: function run(limit, conflict) {
        const rows = [[-2, -1], [-1, -1], [1, 1], [2, 1]]
        if (conflict) rows.push([1, -1])
        let slope = 0, intercept = 0, updates = 0, passes = 0
        const score = x => intercept + slope * x
        let converged = false
        for (let pass = 1; pass <= limit; pass++) {
          let changes = 0
          for (const [x, y] of rows) {
            // Treat ties as violations so a zero initialization can learn.
            if (y * score(x) <= 0) {
              slope += y * x
              intercept += y
              changes++
            }
          }
          passes = pass
          updates += changes
          if (changes === 0) {
            converged = true
            break
          }
        }
        const missed = rows.filter(([x, y]) => y * score(x) <= 0)
        return {
          bars: [['Rows with margin', rows.length - missed.length], ['Wrong or tied', missed.length]],
          result: 'With a limit of ' + limit + ' the loop made ' + updates + ' updates in ' + passes +
            (passes === 1 ? ' pass' : ' passes') + (converged ? ' and verified convergence.' : ' and reached the limit.') +
            ' The final slope is ' + slope + ' and intercept is ' + intercept + '.',
          plot: {x: 'Offset', y: 'Score or label', series: [
            {name: 'Score', points: [[-2, score(-2)], [2, score(2)]], type: 'line'},
            {name: 'Labels', points: rows, type: 'dots'},
            {name: 'Boundary score', points: [[-2, 0], [2, 0]], type: 'line'}
          ]}
        }
      },
      idea: 'A perceptron scores each row with a weighted sum plus an intercept. Labels are −1 and +1. A positive product of label and score means the signs agree. Visit rows in order and update immediately on a wrong sign or a tie. The next row uses the revised weights. A pass with no changes certifies that every row passed the same fixed rule. The score itself is not a probability.',
      derive: [
        'Use score b + wx and a unit step. When y(b + wx) ≤ 0, replace b by b + y and w by w + yx. The signed score on that same row grows by y²(1 + x²) = 1 + x².',
        'Starting at zero, the first row (−2, −1) gives b = −1 and w = 2. Its score becomes −5. The other consistent rows now score −3, 1 and 3, so the next full pass makes no changes.',
        'The added report (1, −1) demands a negative score at the very input where (1, +1) requires a positive score. Every fixed rule leaves at least one violation. Count the final violations separately from updates made along the way.'
      ],
      pitfall: 'A loop that waits forever for perfect separation can hang on conflicting labels. Return a convergence flag and limit the number of passes. For overlapping classes, compare a model that tolerates errors on held-out data.',
      quiz: ['If the comparison used only a strict negative test at zero initialization, what would happen?', 'The first pass would incorrectly report convergence', 'Every slope would become negative', 'Only the last label would change', 0, 'Every initial signed score equals zero. A strict negative comparison would skip all updates, leaving the model unchanged.'],
      related: 'gradient-descent'
    },
    {
      title: 'Fit Fisher’s projection',
      summary: 'A measurement that separates the averages can still deserve little weight if it varies widely inside each group.',
      prompt: 'Two parts differ by two units in width and one in height. Widen the spread of widths. When should height carry more weight even though its average gap is smaller?',
      controls: [['Width variance', 0, 8, 0.25, 4], ['Test width', -1, 4, 0.25, 1.5]],
      run: function run(widthVariance, width) {
        // Each class has diagonal within-class covariance (widthVariance, 1).
        const delta = [2, 1]
        const variance = [widthVariance, 1]
        const ridge = 0.25
        const raw = delta.map((distance, j) => distance / (variance[j] + ridge))
        const length = Math.hypot(...raw)
        const [w, h] = raw.map(x => x / length)
        const project = (x, y) => w * x + h * y
        const threshold = (project(0, 0) + project(2, 1)) / 2
        const height = 0.25
        const score = project(width, height)
        const choice = Math.abs(score - threshold) < 1e-10 ? 'Tie' : score > threshold ? 'Group B' : 'Group A'
        const boundary = x => (threshold - w * x) / h
        return {
          bars: [['Width weight', w], ['Height weight', h]],
          result: choice + ' at width ' + width + ' and height 0.25. The projected value is ' +
            score.toFixed(3) + ' against midpoint ' + threshold.toFixed(3) + '.',
          plot: {x: 'Width', y: 'Height', series: [
            {name: 'Boundary', points: [[0, boundary(0)], [2, boundary(2)]], type: 'line'},
            {name: 'Group means', points: [[0, 0], [2, 1]], type: 'dots'},
            {name: 'Test part', points: [[width, height]], type: 'dots'}
          ]}
        }
      },
      idea: 'Fisher’s linear discriminant compresses each row to one number. Choose a direction that makes the projected group means far apart relative to variation within groups. Here the means are (0,0) and (2,1), the within-group covariance is diagonal and a small diagonal adjustment prevents division by zero. We normalize the direction to length one and use the midpoint between projected means as a simple classification rule.',
      derive: [
        'Let d be the difference of means and S the adjusted within-group covariance. The separation ratio for direction u is (uᵀd)²/(uᵀSu). Its scale cancels. Fix uᵀSu = 1 and maximize uᵀd.',
        'Differentiating uᵀd − λ(uᵀSu − 1) gives d = 2λSu. Thus solve Su = d for a proportional direction. With variances 4 and 1, add 0.25 to each and divide to obtain (2/4.25, 1/1.25) ≈ (0.471, 0.800).',
        'Before normalization the test part at (1.5, 0.25) scores about 0.906 and the midpoint scores 0.871. Both scale by the same positive factor when normalized, so B remains the winner. At zero width variance the adjusted width weight before normalization is 2/0.25 = 8.'
      ],
      pitfall: 'A zero variance makes the unadjusted diagonal solve fail. Test that the adjusted weights remain finite and have squared sum one. For correlated measurements solve the full system. Validate the cutoff if class rates or mistake costs differ.',
      quiz: ['What if you multiply every projection weight and the midpoint by two?', 'Every label flips', 'Height stops contributing', 'All labels stay the same', 2, 'The projected value and the threshold grow by the same positive factor. Their ordering stays fixed.'],
      related: 'vectors'
    }
  ]
}
