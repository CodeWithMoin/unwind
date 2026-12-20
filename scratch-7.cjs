module.exports = {
  title: 'Build a neural network',
  intro: 'Wire a small network by hand, check its derivatives against actual loss changes and train it on a complete batch.',
  lessons: [
    {
      title: 'Wire two hidden units',
      summary: 'A nonlinear hidden layer can detect patterns that a single straight boundary cannot separate.',
      prompt: 'Two switches control a warning light. It should glow only when exactly one switch is on. Can two hidden units handle every input, and what breaks if their activations are linear?',
      controls: [['Switches', 0, 3, 1, 1, '', ['Both off', 'Left only', 'Right only', 'Both on']], ['Hidden activation', 0, 1, 1, 0, '', ['ReLU', 'Linear']]],
      run: function run(index, linear) {
        const inputs = [[0,0], [1,0], [0,1], [1,1]]
        const targets = [0, 1, 1, 0]
        const weights = [[1,-1], [-1,1]]
        const biases = [0, 0]
        function forward(x) {
          const hidden = weights.map((w, j) => {
            const h = w[0] * x[0] + w[1] * x[1] + biases[j]
            return linear ? h : Math.max(0, h)
          })
          const score = 4 * hidden[0] + 4 * hidden[1] - 2
          const probability = 1 / (1 + Math.exp(-score))
          return { hidden, score, probability }
        }
        const rows = inputs.map(forward)
        const hits = rows.filter((r, i) => Number(r.probability >= 0.5) === targets[i]).length
        const row = rows[index]
        return {
          bars: rows.map((r, i) => ['Input ' + inputs[i].join(' ') + ' (%)', 100 * r.probability]),
          result: `Input (${inputs[index].join(', ')}) gives hidden outputs (${row.hidden.join(', ')}), score ${row.score} and light probability ${(100 * row.probability).toFixed(1)}%. A 50% threshold gets ${hits} of 4 cases right.`
        }
      },
      idea: 'A dense layer gives each unit its own weighted sum of inputs plus a bias. An activation function transforms that sum. A rectified linear unit (ReLU) keeps positive values and clips the rest to zero. Here one unit detects a larger left input and the other detects a larger right input. The output layer combines them, then a sigmoid turns its score into a probability.',
      derive: [
        'Let the inputs be a and b. Before activation the hidden values are a − b and b − a. Their ReLU outputs add to |a − b|. Their linear outputs would always cancel.',
        'The output score is 4|a − b| − 2 with ReLU. At (1, 0) it equals 2, giving sigmoid(2) = 1/(1 + exp(−2)) ≈ 0.881. At (1, 1) it equals −2, giving about 0.119.',
        'Count the trainable values even though we set them by hand. The hidden layer has 2 × 2 weights and 2 biases. The output has 2 weights and 1 bias. A model summary should report 6 + 3 = 9 parameters.'
      ],
      pitfall: 'Test all four switch combinations. A single equal-input test passes with either activation, hiding the bug. Check the two hidden outputs separately too, since swapping their order does not change this symmetric output layer.',
      quiz: ['Add a third hidden unit and connect it to both inputs and the output. How many trainable values does the network now have?', '10', '12', '13', 2, 'The extra unit needs two incoming weights, a bias and one outgoing weight. That adds four to the original nine.']
    },
    {
      title: 'Check one backward pass',
      summary: 'A small weight change lets you check whether a calculated gradient predicts how the loss will move.',
      prompt: 'A regression network returns the right prediction but learns too quickly. Compare its backward pass with two nearby loss evaluations. Which hidden inputs expose a wrong ReLU derivative?',
      controls: [['Hidden weight', -1, 2, 0.1, 1], ['Backward rule', 0, 1, 1, 1, '', ['Use slope', 'Use activation']]],
      run: function run(weight, bug) {
        const x = 3
        const target = 2
        const outputWeight = 2
        const relu = h => Math.max(0, h)
        const predict = w => outputWeight * relu(w * x)
        const loss = w => (predict(w) - target) ** 2 / 2
        const h = weight * x
        const slope = bug ? relu(h) : Number(h > 0)
        const gradient = (predict(weight) - target) * outputWeight * slope * x
        const step = 0.001
        const numerical = (loss(weight + step) - loss(weight - step)) / (2 * step)
        const kink = Math.abs(weight) <= step
        const status = kink ? 'The check crosses a corner, so no unique derivative exists.' :
          Math.abs(gradient - numerical) < 1e-6 ? 'This input passes the check.' : 'The backward rule fails at this input.'
        const curve = Array.from({ length: 41 }, (_, i) => {
          const w = weight + (i - 20) / 50
          return [w, loss(w)]
        })
        return {
          plot: { x: 'Weight', y: 'Loss', series: [
            { name: 'Loss', type: 'line', points: curve },
            { name: 'Claimed tangent', type: 'line', points: [-0.2, 0.2].map(d =>
              [weight + d, loss(weight) + gradient * d]) },
            { name: 'Current', type: 'dots', points: [[weight, loss(weight)]] }
          ] },
          bars: [['Backward slope', gradient], ['Numerical slope', numerical]],
          result: `At hidden input ${h.toFixed(1)} the backward slope is ${gradient.toFixed(3)} and the measured slope is ${numerical.toFixed(3)}. ${status}`
        }
      },
      idea: 'Backpropagation applies the chain rule from loss to prediction, then through each layer toward the weight of interest. At every activation multiply by its local slope. A finite difference checks the resulting number independently. Freeze the other parameters, move the selected weight a little in each direction, and divide the change in loss by the distance between those weights.',
      derive: [
        'Here the hidden input is h = 3w, the prediction is f = 2 max(0, h), and the loss is L = (f − 2)²/2. At w = 1 the hidden output is 3 and the prediction is 6.',
        'Multiply the derivatives along the path. The loss slope is (6 − 2) × 2 × 1 × 3 = 24. Substituting the ReLU value 3 for its slope 1 gives the incorrect 72.',
        'At w = 1.001 the loss is 8.024018. At 0.999 it is 7.976018. The centered difference is (8.024018 − 7.976018)/0.002 = 24. This quadratic segment makes the check exact apart from rounding.'
      ],
      pitfall: 'At zero the activation has a corner. The code chooses slope zero there, but a two-sided difference straddles two regions. Avoid the corner in a gradient test. Also avoid tiny perturbations that cause floating-point cancellation.',
      quiz: ['Why can a negative hidden input let the faulty routine pass?', 'Both the ReLU output and its slope are zero there', 'The loss always vanishes there', 'The output weight becomes zero', 0, 'A negative input shuts off this path. Even the faulty rule multiplies by zero. Include positive inputs with nonzero prediction errors to reveal the defect.'],
      related: 'gradients'
    },
    {
      title: 'Train all nine parameters',
      summary: 'A batch update combines every example’s gradient before changing any of the weights.',
      prompt: 'Return to the warning light with smaller starting weights. Train on all four switch settings together. Does getting every label right mean the loss has stopped improving?',
      controls: [['Updates', 0, 50, 1, 10], ['Learning rate', 0.1, 2, 0.1, 0.5]],
      run: function run(steps, rate) {
        const inputs = [[0,0], [1,0], [0,1], [1,1]]
        const targets = [0, 1, 1, 0]
        // Each hidden row stores two weights and a bias. Output has the same layout.
        const hidden = [[1,-1,0], [-1,1,0]]
        const output = [1,1,-0.5]
        const dot = (w, x) => w.reduce((s, v, i) => s + v * x[i], 0)
        const sigmoid = s => 1 / (1 + Math.exp(-s))
        const history = []
        let correct
        for (let t = 0; t <= steps; t++) {
          const gradHidden = hidden.map(row => row.map(() => 0))
          const gradOutput = output.map(() => 0)
          let loss = 0
          correct = 0
          inputs.forEach(([a, b], i) => {
            const x = [a, b, 1]
            const h = hidden.map(row => dot(row, x))
            const z = [Math.max(0, h[0]), Math.max(0, h[1]), 1]
            const score = dot(output, z)
            const p = sigmoid(score)
            const y = targets[i]
            if (Number(p >= 0.5) === y) correct++
            // Stable binary cross-entropy from a raw score.
            loss += Math.max(0, score) - y * score + Math.log1p(Math.exp(-Math.abs(score)))
            const delta = (p - y) / inputs.length
            z.forEach((value, j) => { gradOutput[j] += delta * value })
            h.forEach((value, j) => {
              const back = value > 0 ? delta * output[j] : 0
              x.forEach((input, k) => { gradHidden[j][k] += back * input })
            })
          })
          history.push([t, loss / inputs.length])
          if (t === steps) break
          // Update only after every row has used the same weights.
          hidden.forEach((row, j) => row.forEach((w, k) => {
            row[k] = w - rate * gradHidden[j][k]
          }))
          output.forEach((w, j) => { output[j] = w - rate * gradOutput[j] })
        }
        return {
          plot: { x: 'Updates', y: 'Mean loss', series: [
            { name: 'Training', type: 'both', points: history },
            { name: 'Initial', type: 'line', points: [[0, history[0][1]], [Math.max(1, steps), history[0][1]]] }
          ] },
          bars: [['Initial mean loss', history[0][1]], ['Current mean loss', history[steps][1]]],
          result: `With learning rate ${rate.toFixed(1)}, update ${steps} has mean cross-entropy ${history[steps][1].toFixed(4)} and ${correct} of 4 correct labels. The first output weight is ${output[0].toFixed(4)}.`
        }
      },
      idea: 'The output is the probability of the light being on. Binary cross-entropy charges the negative log probability of the correct answer. A model can choose the correct label and still assign it little confidence. Each training round runs a forward pass, adds up gradients across the four examples and subtracts a scaled gradient from every parameter. Appending a constant input of one lets each bias use the same update as a weight.',
      derive: [
        'For score s, probability p = sigmoid(s) and label y, the loss is log(1 + exp(s)) − ys. Its derivative is p − y. The code rewrites the log term using |s| to avoid exponentiating large positive numbers.',
        'At the start, the two unequal switch settings have score 0.5 and the equal ones have −0.5. All labels are correct. Each correct label has probability about 0.6225, giving mean loss −log(0.6225) ≈ 0.4741.',
        'Only (1, 0) activates the first hidden unit at the start. Its output weight gradient is (0.6225 − 1) × 1/4 ≈ −0.0944. With rate 0.5 the weight becomes 1.0472. Test this number after exactly one update.'
      ],
      pitfall: 'Compare a loop with a matrix implementation using the same loss scaling. With one example per row, the output gradient is the transpose of the hidden output matrix times the vector of score derivatives. Divide by batch size exactly once. Use the same ReLU slope convention at zero in both versions.',
      quiz: ['Duplicate each training row and keep the mean loss and learning rate. How should the first update change?', 'It should double', 'It should stay the same', 'It should halve', 1, 'The gradient sum doubles and the row count doubles. The mean stays unchanged. This test catches accidental use of a summed loss.'],
      related: 'gradient-descent'
    }
  ]
}
