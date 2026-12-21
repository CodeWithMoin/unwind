module.exports = {
  title: 'Inside a neural network',
  intro: 'Build a curved response from two hidden units, check its learning signals and see when a single prediction hides two likely answers.',
  lessons: [
    {
      title: 'Build a window from two switches',
      summary: 'Two smoothly switching units can respond strongly in the middle and weakly on both sides.',
      prompt: 'A camera should respond to a marker near the center of its view. Change how sharply two hidden units switch. What happens to the response if you swap them along with their output weights?',
      controls: [['Switch steepness', 0.25, 5, 0.25, 1], ['Unit order', 0, 1, 1, 0, '', ['Left first', 'Right first']]],
      run: function run(k, swap) {
        const units = [{ center: -1, weight: 0.5 }, { center: 1, weight: -0.5 }]
        if (swap) units.reverse()
        const activation = (unit, x) => Math.tanh(k * (x - unit.center))
        const output = x => units.reduce((s, u) => s + u.weight * activation(u, x), 0)
        const curve = fn => Array.from({ length: 81 }, (_, i) => {
          const x = (i - 40) / 10
          return [x, fn(x)]
        })
        return {
          bars: [['Center response', output(0)], ['At position 2', output(2)]],
          result: 'The first unit now switches at ' + units[0].center + ' with output weight ' +
            units[0].weight + '. At steepness ' + k + ', the network responds ' +
            output(0).toFixed(3) + ' at the center and ' + output(2).toFixed(3) + ' at position 2.',
          plot: { x: 'Position', y: 'Response', series: [
            { name: 'First unit', type: 'line', points: curve(x => activation(units[0], x)) },
            { name: 'Second unit', type: 'line', points: curve(x => activation(units[1], x)) },
            { name: 'Output', type: 'line', points: curve(output) }
          ] }
        }
      },
      idea: 'A feed-forward network passes inputs through hidden units before combining their outputs. Each unit forms a weighted sum plus a bias, then applies an activation function. The hyperbolic tangent, tanh, changes smoothly from −1 to 1. Its steepness and center can be learned. This lets a network adapt the features themselves. Here you set these parameters directly and see the resulting window.',
      derive: [
        'For marker position x and steepness k, the two hidden values are h₁ = tanh(kx + k) and h₂ = tanh(kx − k). The response is (h₁ − h₂)/2. Without tanh this would simplify to the constant k, losing all location information.',
        'At k = 1 and x = 0, tanh(1) ≈ 0.762 and tanh(−1) ≈ −0.762. The response is 0.762. At x = 2 both units are positive and the response falls to (0.995 − 0.762)/2 ≈ 0.117.',
        'Swap both units and their outgoing weights. The result is −h₂/2 + h₁/2, unchanged at every x. More generally, permuting hidden units together with their connections gives equivalent parameter settings.'
      ],
      pitfall: 'A very steep tanh looks like a switch but has derivative 1 − tanh² close to zero away from its center. A unit stuck near either extreme can learn slowly. Check activation ranges and scale inputs before training.',
      quiz: ['What if only the outgoing weights are exchanged?', 'The output changes sign.', 'The output stays identical.', 'Every output becomes zero.', 0, 'The new sum is −h₁/2 + h₂/2. Keeping a function unchanged requires moving the incoming and outgoing connections together.']
    },
    {
      title: 'Audit a shared gradient',
      summary: 'A shared weight receives a learning signal from every output that depends on it.',
      prompt: 'One hidden signal feeds two camera controls with opposing targets. Trace both paths to the loss. Can a small numerical nudge reveal whether the backward calculation has the right sign?',
      controls: [['Hidden weight', -1, 1, 0.05, 0], ['Difference step', 0, 5, 1, 3, '', ['1', '0.1', '0.01', '0.001', '0.000001', '0.000000000001']]],
      run: function run(w, step) {
        const delta = [1, 0.1, 0.01, 0.001, 1e-6, 1e-12][step]
        const hidden = weight => Math.tanh(1.5 * weight)
        function loss(weight) {
          const h = hidden(weight)
          return 0.5 * ((h - 1) ** 2 + (2 * h + 1) ** 2)
        }
        const h = hidden(w)
        const first = h - 1
        const second = 2 * (2 * h + 1)
        const derivative = 1.5 * (1 - h * h)
        const gradient = (first + second) * derivative
        const numeric = (loss(w + delta) - loss(w - delta)) / (2 * delta)
        return {
          bars: [['First path', first * derivative], ['Second path', second * derivative],
            ['Backpropagation', gradient], ['Numerical check', numeric]],
          result: 'The backward pass gives ' + gradient.toFixed(6) + ' loss units per weight unit. With step ' +
            delta + ', the numerical check gives ' + numeric.toFixed(6) + ', an absolute gap of ' +
            Math.abs(gradient - numeric).toExponential(2) + '.'
        }
      },
      idea: 'Backpropagation applies the chain rule in reverse. A forward pass stores each unit’s value. At an output, compute how the loss changes with that output. Multiply by the local derivative as you move toward the inputs. When paths meet, add their contributions. The resulting gradient tells you which direction locally increases loss. For training, take a small step in the opposite direction.',
      derive: [
        'The input is 1.5, the hidden signal is h = tanh(1.5w), and outputs h and 2h have targets 1 and −1. Half the squared error sum is L = ((h − 1)² + (2h + 1)²)/2. Its derivative with respect to h is (h − 1) + 2(2h + 1).',
        'Multiply by dh/dw = 1.5(1 − h²). At w = 0, the first path contributes −1.5 and the second contributes 3. The total derivative is 1.5. Moving slightly toward negative weights lowers loss even though the first output alone suggests the opposite.',
        'A separate check uses [L(w + δ) − L(w − δ)]/(2δ). Expanding both losses around w cancels the even powers. Dividing by 2δ leaves the derivative plus an error of order δ². At δ = 0.001 the estimate is about 1.499999.'
      ],
      pitfall: 'A large step samples curvature. An extremely small step subtracts almost equal floating-point numbers and loses precision. Try several sizes with identical data and randomness. Checking every one of P weights requires 2P forward passes, so audit a sample in large networks.',
      quiz: ['At zero a program reports a gradient of −1.5. What likely happened?', 'It doubled both losses.', 'It ignored the path through the second output.', 'It used a smaller numerical step.', 1, 'The first path alone gives −1.5. Look for an assignment that overwrites the accumulated signal before the hidden derivative is applied.'],
      related: 'gradient-descent'
    },
    {
      title: 'Save the best checkpoint',
      summary: 'Continuing to reduce training error can move predictions away from the pattern that repeats.',
      prompt: 'A calibration run contains a systematic recording error. Fit two output weights, then compare their predictions on a clean second run. Which checkpoint would you keep?',
      controls: [['Training steps', 1, 60, 1, 12], ['Weight penalty', 0, 0.5, 0.05, 0]],
      run: function run(steps, penalty) {
        // The two hidden units stay fixed. Train only the output layer.
        const rows = [-2, -1, -0.5, 0.5, 1, 2].map(x => [Math.tanh(x), Math.tanh(5 * x)])
        const average = f => rows.reduce((s, [u, v]) => s + f(u, v), 0) / rows.length
        const train = []
        const valid = []
        let a = 0
        let b = 0
        let best = 0
        for (let i = 0; i <= steps; i++) {
          const error = (u, v) => a * u + b * v - (u + 0.2 * v)
          train.push([i, average((u, v) => error(u, v) ** 2)])
          valid.push([i, average((u, v) => (a * u + b * v - u) ** 2)])
          if (valid[i][1] < valid[best][1]) best = i
          if (i === steps) break
          const gradA = average((u, v) => error(u, v) * u) + penalty * a
          const gradB = average((u, v) => error(u, v) * v) + penalty * b
          a -= 0.25 * gradA
          b -= 0.25 * gradB
        }
        return {
          bars: [['Training MSE', train[steps][1]], ['Validation MSE', valid[steps][1]],
            ['Best validation', valid[best][1]]],
          result: 'Step ' + steps + ' has validation error ' + valid[steps][1].toFixed(4) +
            ' squared units. The best checkpoint so far is step ' + best + ' at ' +
            valid[best][1].toFixed(4) + ' squared units.',
          plot: { x: 'Training step', y: 'Mean squared error', series: [
            { name: 'Train', type: 'line', points: train },
            { name: 'Validation', type: 'line', points: valid },
            { name: 'Best', type: 'dots', points: [valid[best]] }
          ] }
        }
      },
      idea: 'Training adjusts parameters to fit observed targets. Regularization limits how closely the model follows accidents of that sample. Weight decay adds a cost for large weights. Early stopping instead watches error on separate validation data and restores the weights with the lowest validation error. Here the hidden features are fixed to isolate how two output weights learn. The second run deliberately removes a distortion present in training.',
      derive: [
        'At each of six positions x, let u = tanh(x) and v = tanh(5x). The training target is u + 0.2v and the clean validation target is u. Prediction is au + bv. Write e for predicted minus training target.',
        'Minimize half the average of e² plus λ(a² + b²)/2. The derivatives are average(eu) + λa and average(ev) + λb. Subtract 0.25 times each gradient, computing both at the same old weights. The penalty shrinks each old weight by the factor 1 − 0.25λ before the data correction.',
        'With no penalty, validation MSE drops from 0.5743 at step zero to 0.0167 at step three. At step four it rises to 0.0200 while training MSE falls from 0.0600 to 0.0298. Keeping step three beats continuing to step four.'
      ],
      pitfall: 'The validation run is idealized here. In practice, save the actual weights when the score improves and allow several checks before stopping on noisy data. Reserve an untouched test set because choosing a checkpoint uses validation labels.',
      quiz: ['Why compute both gradients before updating either weight?', 'It guarantees zero validation error.', 'It keeps the two weights equal.', 'Both derivatives must describe the same point for a simultaneous gradient step.', 2, 'Updating a first would change the residuals used for b. That would implement a different update rule.'],
      related: 'cross-validation-and-tuning'
    },
    {
      title: 'Predict two possible positions',
      summary: 'When two positions are plausible, their average can land where the marker almost never appears.',
      prompt: 'A reflection makes one image consistent with a marker on the left or the right. Change the evidence for each side. Is the predicted mean near either likely location?',
      controls: [['Image cue', -3, 3, 0.1, 0], ['Position spread', 0.25, 2, 0.25, 0.5, ' cm']],
      run: function run(cue, spread) {
        // Two output scores set mixture weights. Locations and spreads are supplied.
        const right = 1 / (1 + Math.exp(-cue))
        const mean = -2 * (1 - right) + 2 * right
        const normal = d => Math.exp(-0.5 * (d / spread) ** 2) / (spread * Math.sqrt(2 * Math.PI))
        const density = x => (1 - right) * normal(x + 2) + right * normal(x - 2)
        const curve = Array.from({ length: 81 }, (_, i) => [i / 8 - 5, density(i / 8 - 5)])
        return {
          bars: [['Left component %', 100 * (1 - right)], ['Right component %', 100 * right]],
          result: 'The mean is ' + mean.toFixed(2) + ' cm with density ' + density(mean).toPrecision(3) +
            ' per cm. At the right component center, 2 cm, the density is ' +
            density(2).toPrecision(3) + ' per cm.',
          plot: { x: 'Position in cm', y: 'Density per cm', series: [
            { name: 'Mixture', type: 'line', points: curve },
            { name: 'At mean', type: 'dots', points: [[mean, density(mean)]] }
          ] }
        }
      },
      idea: 'A mixture density network predicts a distribution conditional on an input. One output group uses softmax to give component probabilities. Other outputs can predict centers and positive spreads, often by exponentiating a raw scale score. We vary just the mixing weights with the image cue and supply the remaining parameters. This keeps two possible explanations visible even when a squared-error model would return their average.',
      derive: [
        'Use two Gaussian components centered at −2 and 2 cm with common standard deviation s. If their output scores are 0 and c, the right weight is r = exp(c)/(1 + exp(c)). The conditional density is (1 − r)N(x | −2, s²) + rN(x | 2, s²).',
        'The mean is −2(1 − r) + 2r. At c = 0 it is zero. With s = 0.5 the midpoint is four standard deviations from each center. The density there is exp(−8)/(0.5√(2π)) ≈ 0.000268 per cm, compared with about 0.399 per cm at 2 cm.',
        'For an observed position x, train by minimizing the negative log of the summed density. The share of density from the right component is R = rN(x | 2, s²)/p(x). Differentiating the loss with respect to c gives r − R. Near 2 cm, R approaches one and the update increases the right score.'
      ],
      pitfall: 'A learned Gaussian can collapse onto a single observation by shrinking its spread toward zero. Put a lower bound on scale and check held-out log likelihood. A mixture weight is the chance of a component, which can differ from the chance of landing to the right of zero.',
      quiz: ['Why can zero still be the best single guess when the two narrow peaks have equal weight?', 'The mean minimizes expected squared error.', 'Zero has the highest density.', 'Both peaks have disappeared.', 0, 'Expected squared loss equals the variance plus squared distance from the mean. Choosing a high-density location serves a different objective.'],
      related: 'gaussian-mixtures'
    }
  ]
}
