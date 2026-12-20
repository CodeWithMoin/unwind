module.exports = {
  title: 'Support vector machines',
  intro: 'Start with a line between two groups, allow mistakes, and build a classifier that can recognize three kinds of sound.',
  lessons: [
    {
      title: 'Make room on both sides',
      summary: 'The widest safe gap depends on the nearest examples from each group.',
      prompt: 'A microphone measures bass and treble relative to a reference sound. Many lines separate knocks from clicks. Tilt the line and predict when it will touch a training point.',
      controls: [['Tilt', -2.5, 2.5, 0.1, 1]],
      run: function run(tilt) {
        const knocks = [[-4, 0], [-2, 1], [-2, -1]]
        const clicks = [[4, 0], [2, 1], [2, -1]]
        // The vector (1, -tilt) points toward the click side.
        const distance = ([bass, treble]) =>
          (bass - tilt * treble) / Math.hypot(1, tilt)
        const gaps = [...clicks.map(distance), ...knocks.map(p => -distance(p))]
        const margin = Math.min(...gaps)
        return {
          plot: { x: 'Bass', y: 'Treble', series: [
            { name: 'Knocks', type: 'dots', points: knocks },
            { name: 'Clicks', type: 'dots', points: clicks },
            { name: 'Boundary', type: 'line', points: [[-1.5 * tilt, -1.5], [1.5 * tilt, 1.5]] }
          ] },
          bars: [['Signed distance', margin], ['Best possible', 2]],
          result: `The smallest signed distance is ${margin.toFixed(2)} sound units. ` +
            (margin < 0 ? 'The line crosses into both groups.' :
              margin === 0 ? 'Two examples sit on the boundary.' :
              margin === 2 ? 'The empty strip is 4 units wide.' : 'A more vertical line gives each group more room.')
        }
      },
      idea: 'A hyperplane is a straight dividing line in two dimensions or a flat boundary in more dimensions. The sign of its score predicts a class. A separating hyperplane puts every example on the correct side. The maximal margin classifier chooses the separator with the largest minimum distance to a training example. The points that hold this boundary in place are called support vectors.',
      derive: [
        'Write the score f(x) = w·x + b, where w points across the line and b shifts it. Moving one unit along w changes f by the length ‖w‖. With labels y = ±1, signed distance is y f(x)/‖w‖.',
        'Here w = (1, −tilt) and b = 0 by symmetry. At tilt 1 the click (2, 1) has distance (2 − 1)/√2 ≈ 0.71. At tilt 0 all four inner points have distance 2.',
        'The two points (−2, 1) and (2, 1) are only 4 units apart. Any separator must cross their connecting segment. At least one point must be at most 2 units away, so the vertical line achieves the maximum.'
      ],
      pitfall: 'A single unusual point can narrow or destroy the gap. Inspect the closest examples, scale features using training data, and try a soft margin when the classes overlap. The chart can stretch the axes, so use the computed distances.',
      quiz: ['Multiply every coefficient, including b, by 3. What happens to the geometric margin?', 'It triples', 'It stays the same', 'It shrinks to a third', 1, 'Both the score and the length of w triple. Their ratio and the location of the zero line stay fixed.'],
      related: 'kernel-svm'
    },
    {
      title: 'Fit a soft margin',
      summary: 'A soft margin lets a few difficult sounds fall inside the gap or even on the wrong side.',
      prompt: 'Using bass alone, one pair of training sounds has the labels reversed. Raise the price of a violation. When does the fitted classifier satisfy the separate limit on total violations?',
      controls: [['Penalty per violation', 0.02, 1.22, 0.02, 0.6], ['Slack budget', 2, 6, 0.1, 3.5]],
      run: function run(penalty, budget) {
        // Each pair [x, y] has a reflected partner [-x, -y].
        const rows = [[2,1], [-2,-1], [1,1], [-1,-1], [-0.5,1], [0.5,-1]]
        const slack = w => rows.reduce((s, [x, y]) =>
          s + Math.max(0, 1 - y * w * x), 0)
        const cost = w => w * w / 2 + penalty * slack(w)
        // Try both kinks and the stationary points within the smooth pieces.
        const candidates = [0, 0.5, 1, 5 * penalty, penalty]
        const weight = candidates.reduce((a, b) => cost(a) <= cost(b) ? a : b)
        const used = slack(weight)
        const curve = Array.from({ length: 76 }, (_, i) => [i / 50, cost(i / 50)])
        return {
          plot: { x: 'Weight', y: 'Cost', series: [
            { name: 'Objective', type: 'line', points: curve },
            { name: 'Best weight', type: 'dots', points: [[weight, cost(weight)]] }
          ] },
          bars: [['Slack used', used], ['Slack allowed', budget]],
          result: `The penalty fit chooses weight ${weight.toFixed(2)}, leaving ${(1 / weight).toFixed(2)} bass units from the boundary to each margin. Its ${used.toFixed(2)} slack units ${used <= budget + 1e-9 ? 'fit within' : 'exceed'} the separate budget of ${budget.toFixed(1)}.`
        }
      },
      idea: 'Scale the scores so the margin edges are at −1 and +1. Slack measures how far an example falls short of its target score. Correct predictions can use slack too. The chapter sets a budget C on total slack and seeks the widest feasible margin. Many programs instead use C as the price of each slack unit. The first control fits this penalty version. The second checks the fitted scores against a budget.',
      derive: [
        'Here symmetry allows intercept zero, so f(x) = wx. Requiring y f(x) ≥ 1 − ξ with ξ ≥ 0 gives minimum slack ξ = max(0, 1 − ywx). Minimize J = w²/2 + CΣξ. Smaller positive w gives a wider margin of 1/w on each side.',
        'The products yx are 2, 1 and −0.5, each twice. For 0 ≤ w ≤ 0.5 all contribute, so Σξ = 6 − 5w. From 0.5 to 1 the first pair drops out, giving 4 − w. Above 1 only the reversed pair contributes, giving 2 + w.',
        'The slopes of J on these intervals are w − 5C, w − C and w + C. Check the zero slopes and the corners. At C = 0.6, w = 0.6 wins. Slack is 4 − 0.6 = 3.4, which fits a budget of 3.5.'
      ],
      pitfall: 'Increasing a budget permits more violations, while increasing a penalty makes each violation costlier. Read the objective before tuning. No positive weight in this example can spend less than 3 slack units.',
      quiz: ['A click has label +1 and score 0.4. How much slack does it need?', '0', '1.4', '0.6', 2, 'The sign is correct, but the target is +1. Its shortfall is 1 − 0.4 = 0.6. A score of −0.4 would instead need 1.4.'],
      related: 'kernel-svm'
    },
    {
      title: 'Build a curved boundary',
      summary: 'A kernel lets a classifier combine similarities to training examples and draw a curved boundary.',
      prompt: 'A filter accepts a centered tone at pitch 0 and rejects tones at −1 and +1. Can a support vector machine reject both extremes? Try a new pitch and change the kernel width.',
      controls: [['Pitch', -2, 2, 0.05, 0.5], ['Kernel γ', 0.2, 5, 0.1, 1]],
      run: function run(pitch, gamma) {
        const kernel = (x, z) => Math.exp(-gamma * (x - z) ** 2)
        // Solve the three margin equalities using left-right symmetry.
        const u = kernel(0, 1)
        const v = kernel(-1, 1)
        const a = 2 / (3 + v - 4 * u)
        const intercept = 1 - 2 * a * (1 - u)
        const score = x => intercept + a * (2 * kernel(x, 0) - kernel(x, -1) - kernel(x, 1))
        const curve = Array.from({ length: 101 }, (_, i) => {
          const x = i / 25 - 2
          return [x, score(x)]
        })
        const value = score(pitch)
        return {
          plot: { x: 'Pitch', y: 'Score', series: [
            { name: 'SVM', type: 'line', points: curve },
            { name: 'Zero', type: 'line', points: [[-2, 0], [2, 0]] },
            { name: 'New tone', type: 'dots', points: [[pitch, value]] }
          ] },
          bars: [['Left similarity', kernel(pitch, -1)], ['Center similarity', kernel(pitch, 0)], ['Right similarity', kernel(pitch, 1)]],
          result: `Pitch ${pitch.toFixed(2)} scores ${value.toFixed(3)}, so the filter ${value >= 0 ? 'accepts' : 'rejects'} it. At γ = ${gamma.toFixed(1)}, a tone one pitch unit away has similarity ${u.toFixed(3)}.`
        }
      },
      idea: 'A single cut cannot isolate the middle of a line. Adding a squared pitch feature makes this possible. A kernel computes an inner product in an expanded feature space without listing those features. A support vector machine (SVM) scores a new tone by adding signed, weighted kernel values and an intercept. A polynomial kernel uses (1 + x·z)ᵈ. The radial kernel here gives nearby tones more influence.',
      derive: [
        'Use K(x,z) = exp(−γ(x − z)²). In a hard-margin SVM, the signed kernel coefficients sum to zero when the intercept is free. Reflection symmetry then gives weights −a, 2a, −a for the left, center and right tones.',
        'Write u = exp(−γ) and v = exp(−4γ). All three tones touch their margins. At the center the score is b + 2a(1 − u) = 1. At the right it is b + a(2u − 1 − v) = −1.',
        'Subtract to cancel b. Then a = 2/(3 + v − 4u) and b = 1 − 2a(1 − u). For γ = 1, a ≈ 1.293 and b ≈ −0.635. Substitute the new pitch into the weighted sum to classify it.'
      ],
      pitfall: 'This exact solution uses three symmetric examples. Larger samples require an optimizer. A large γ can make each training point influence only a tiny neighborhood. Tune γ and the violation penalty together on held-out folds after scaling within each fold.',
      quiz: ['As γ grows, what happens to the similarity between pitches 0 and 1?', 'It approaches zero', 'It approaches one', 'It stays at one half', 0, 'The squared distance is one, so the similarity is exp(−γ). It falls as γ rises. A point always has similarity one to itself.'],
      related: 'kernel-svm'
    },
    {
      title: 'Choose among three sounds',
      summary: 'Binary classifiers can vote in pairs or give each class a score against all the others.',
      prompt: 'Three recordings represent a tap, a thump and a hiss. Move a new recording between them. Can the pairwise vote disagree with the largest score against the rest?',
      controls: [['Bass', 0, 4, 0.1, 1.6], ['Treble', 0, 4, 0.1, 1.2]],
      run: function run(bass, treble) {
        const names = ['Tap', 'Thump', 'Hiss']
        const examples = [[0, 0], [4, 0], [0, 4]]
        const votes = [0, 0, 0]
        // With one example per side the maximum-margin cut bisects the pair.
        const distance = ([x, y]) => Math.hypot(bass - x, treble - y)
        for (let i = 0; i < 3; i++) {
          for (let j = i + 1; j < 3; j++) {
            const firstWins = distance(examples[i]) <= distance(examples[j]) + 1e-10
            votes[firstWins ? i : j]++
          }
        }
        // Exact one-versus-rest scores for this triangle, scaled to ±1.
        const scores = [1 - (bass + treble) / 2, bass / 2 - 1, treble / 2 - 1]
        const winner = xs => names[xs.findIndex(x => x >= Math.max(...xs) - 1e-10)]
        const titles = names.map((name, i) => name + ' (' + votes[i] + (votes[i] === 1 ? ' vote)' : ' votes)'))
        return {
          plot: { x: 'Bass', y: 'Treble', series: [
            { name: 'Training sounds', type: 'dots', points: examples },
            { name: 'New recording', type: 'dots', points: [[bass, treble]] }
          ] },
          bars: titles.map((name, i) => [name, scores[i]]),
          result: `${winner(votes)} wins ${Math.max(...votes)} pairwise votes. The bars show scores against the rest, where ${winner(scores)} wins with ${Math.max(...scores).toFixed(2)}.`
        }
      },
      idea: 'One-versus-one trains a binary classifier for each pair of classes. Each chooses one winner and the class with the most votes wins overall. One-versus-rest trains one classifier per class against all others, then chooses the highest score, even when every score is negative. Here each class has just one training example. Both methods break ties in the order tap, thump, hiss.',
      derive: [
        'For K classes, each of K choices has K − 1 opponents. Divide by two to avoid counting both directions. There are K(K − 1)/2 pairs, or 3 here. The alternative always trains K models.',
        'Tap is (0, 0), thump (4, 0) and hiss (0, 4). Each pair splits at the perpendicular bisector. At (1.6, 1.2) both coordinates are below 2, so tap beats each of the other two. Thump beats hiss because bass exceeds treble.',
        'For tap against the rest, the opposing edge is x + y = 4. The halfway line is x + y = 2, giving score 1 − (x + y)/2. Thump and hiss use x/2 − 1 and y/2 − 1. The scores are −0.4, −0.2 and −0.4, so thump wins.'
      ],
      pitfall: 'The nearest-example shortcut works here because each pair has only two training points. With more data, fit every binary model. Pairwise votes can tie and separate scores can have different scales. Validate the decision rule on all classes.',
      quiz: ['With six classes, how many models does each method train?', '6 pairwise and 15 against the rest', '15 pairwise and 6 against the rest', '30 pairwise and 6 against the rest', 1, 'There are 6 × 5/2 = 15 unordered pairs. Each class also gets exactly one turn as the positive class against the rest.'],
      related: 'kernel-svm'
    },
    {
      title: 'Compare hinge and logistic loss',
      summary: 'Once a correct prediction clears the margin, hinge loss stops rewarding extra confidence.',
      prompt: 'A detector gives positive scores to likely clicks. Change the score of one known click, then move the alarm threshold. Which adjustment changes the training loss, and which changes the false alarm rate?',
      controls: [['Known click score', -3, 3, 0.1, 1.5], ['Alarm threshold', -2, 2, 0.1, 0]],
      run: function run(score, threshold) {
        const hinge = z => Math.max(0, 1 - z)
        const logistic = z => Math.log1p(Math.exp(-z))
        const curve = loss => Array.from({ length: 61 }, (_, i) => {
          const z = i / 10 - 3
          return [z, loss(z)]
        })
        // Separate validation set. Thresholding has no effect on training loss.
        const rate = scores => scores.filter(s => s >= threshold).length / scores.length
        const hits = rate([-0.4, 0.5, 1.2, 1.8])
        const alarms = rate([-1.7, -1.1, -0.3, 0.7])
        return {
          plot: { x: 'Signed score', y: 'Loss', series: [
            { name: 'Hinge', type: 'line', points: curve(hinge) },
            { name: 'Logistic', type: 'line', points: curve(logistic) },
            { name: 'Known click', type: 'dots', points: [[score, hinge(score)], [score, logistic(score)]] }
          ] },
          bars: [['Clicks caught (%)', hits * 100], ['False alarms (%)', alarms * 100]],
          result: `This click costs ${hinge(score).toFixed(3)} in hinge loss and ${logistic(score).toFixed(3)} in logistic loss. At threshold ${threshold.toFixed(1)}, the detector catches ${hits * 4} of 4 validation clicks and mistakes ${alarms * 4} of 4 other sounds for clicks.`
        }
      },
      idea: 'A loss measures how much a prediction hurts during training. Both logistic regression and a linear support vector classifier can minimize a sum of losses plus a penalty on large weights. Logistic loss decreases smoothly. Hinge loss has a corner and then goes flat. After fitting, a threshold turns scores into alarms. Sweep that threshold to trace a receiver operating characteristic (ROC) curve of hit rate against false alarm rate.',
      derive: [
        'For a label y of +1 or −1 and raw score f, the signed score is z = yf. The hinge loss is max(0, 1 − z). Under logistic regression the probability of the observed label is 1/(1 + exp(−z)).',
        'Take the negative natural log of that probability to get log(1 + exp(−z)). At z = 1.5 this is about 0.201, while the hinge loss is zero. The SVM gets no benefit from raising this score alone.',
        'On the separate validation set at threshold 0, three click scores and one other score are nonnegative. The ROC point is (1/4, 3/4). Raising the threshold to 0.8 gives (0, 2/4).'
      ],
      pitfall: 'An SVM score of 0.8 does not mean an 80% chance of a click. If decisions need probabilities, fit a calibration model on held-out scores. Choose the alarm threshold before the final test.',
      quiz: ['An easy example moves from signed score 2 to 3. What changes?', 'Both losses become zero', 'Hinge falls and logistic stays flat', 'Logistic falls and hinge stays at zero', 2, 'Both scores already exceed the hinge target of one. Logistic loss continues falling because the predicted probability of the observed label still grows.'],
      related: 'kernel-svm'
    }
  ]
}
