module.exports = {
  title: 'Fitting curves beyond straight lines',
  intro: 'Build a curve from simple pieces, control its bends and combine several curves to predict one outcome.',
  lessons: [
    {
      title: 'Choose the building blocks of a curve',
      summary: 'Changing the columns you give a linear model lets it draw bends or sudden jumps.',
      prompt: 'A bakery measures loaf rise after seven different proofing times. Compare a smooth curve with a rule that changes at a fixed time. Which can find a peak?',
      controls: [['Time to predict', 20, 80, 1, 50, ' min'], ['Step starts at', 30, 70, 10, 50, ' min']],
      run: function run(time, cut) {
        const observations = [11, 16, 19, 22, 19, 16, 11].map((y, i) => [20 + 10 * i, y])
        const mean = pairs => pairs.reduce((s, [, y]) => s + y, 0) / pairs.length
        const low = mean(observations.filter(([t]) => t < cut))
        const high = mean(observations.filter(([t]) => t >= cut))
        // Symmetry makes the linear slope zero. Center the squared column.
        const q = t => ((t - 50) / 10) ** 2 - 4
        const slope = observations.reduce((s, [t, y]) => s + q(t) * y, 0) /
          observations.reduce((s, [t]) => s + q(t) ** 2, 0)
        const curve = t => mean(observations) + slope * q(t)
        const step = time < cut ? low : high
        const grid = Array.from({length: 61}, (_, i) => [20 + i, curve(20 + i)])
        return {
          bars: [['Quadratic', curve(time)], ['Two groups', step]],
          result: 'At ' + time + ' minutes the quadratic predicts ' + curve(time).toFixed(2) +
            ' mm of rise. Splitting at ' + cut + ' minutes gives ' + step.toFixed(2) + ' mm.',
          plot: {x: 'Proofing minutes', y: 'Rise in mm', series: [
            {name: 'Quadratic', points: grid, type: 'line'},
            {name: 'Step', points: [[20, low], [cut, low], [cut, high], [80, high]], type: 'line'},
            {name: 'Loaves', points: observations, type: 'dots'}
          ]}
        }
      },
      idea: 'A basis function transforms an input into a column for regression. A polynomial uses powers such as x and x². A step function uses indicators that switch from zero to one. The prediction can curve or jump as x changes, yet least squares still works because each unknown coefficient multiplies a known column. The step fit here uses an intercept and one indicator. Its two predicted levels are the two group means.',
      derive: [
        'Measure time in ten-minute units from 50, so x runs from −3 to 3. The rise values are 11, 16, 19, 22, 19, 16 and 11 mm. Symmetry cancels the linear term. Since the mean of x² is 4, the column q = x² − 4 sums to zero.',
        'This makes the intercept the mean rise, 114/7. The slope on q is Σ(qy)/Σq² = −92/84. At 50 minutes q = −4, so the fitted peak is 114/7 + 368/84 ≈ 20.67 mm.',
        'Splitting at 50 puts three loaves below the cut and four at or above it. Their means are 46/3 and 68/4. The step adds 17 − 15.33 ≈ 1.67 mm as soon as time reaches 50.'
      ],
      pitfall: 'With an intercept, including a separate indicator for every group duplicates a column combination. Leave one group as the reference. Validate the degree or cuts, especially where few observations constrain the ends.',
      quiz: ['Why does changing the step cut leave the quadratic unchanged?', 'Quadratic predictions are constant', 'The cut only changes the indicator column', 'Both methods always fit the same line', 1, 'The polynomial still uses exactly the same times, squared times and outcomes. Only the grouping changes.'],
      related: 'polynomial-regression'
    },
    {
      title: 'Join polynomial pieces at a knot',
      summary: 'A cubic term that starts at the join can change the curve without introducing a corner.',
      prompt: 'A machine speeds up after warming for a few minutes. Move the change point, called a knot. Can you change how the speed grows without a sudden jump or corner?',
      controls: [['Knot', 2, 6, 1, 4, ' min'], ['Added shape', 0, 2, 1, 2, '', ['Step', 'Linear hinge', 'Cubic spline']]],
      run: function run(knot, shape) {
        const base = x => 10 + 2 * x
        function extra(x) {
          const t = (x - knot) / 2
          if (t < 0) return 0
          if (shape === 0) return 4
          if (shape === 1) return 4 * t
          return 4 * t ** 3
        }
        const speed = x => base(x) + extra(x)
        const grid = Array.from({length: 81}, (_, i) => i / 10)
        const joined = grid.map(x => [x, speed(x)])
        if (shape === 0) joined.splice(10 * knot, 0, [knot, base(knot)])
        const changes = ['Speed jumps by 4 rpm', 'The slope jumps by 2 rpm per minute',
          'Speed, slope and second derivative all match']
        return {
          bars: [['One minute before', speed(knot - 1)], ['At knot', speed(knot)],
            ['One minute after', speed(knot + 1)]],
          result: changes[shape] + ' at minute ' + knot + '. One minute later the machine runs at ' +
            speed(knot + 1).toFixed(1) + ' rpm.',
          plot: {x: 'Minutes', y: 'Speed in rpm', series: [
            {name: 'Original line', points: [[0, base(0)], [8, base(8)]], type: 'line'},
            {name: 'Joined curve', points: joined, type: 'line'},
            {name: 'Knot', points: [[knot, speed(knot)]], type: 'dots'}
          ]}
        }
      },
      idea: 'A regression spline joins low-degree polynomials at chosen inputs called knots. A cubic spline matches value, first derivative (slope) and second derivative (rate of slope change) at each knot. This lab fixes the coefficients to isolate the join. To fit a cubic spline, give least squares the columns 1, x, x², x³ and one extra column max(0, x − k)³ for each knot k.',
      derive: [
        'Write u = x − k and start at speed 10 + 2x. The cubic addition on the right is 4(u/2)³ = u³/2. On the left it is zero. At u = 0 the two added values agree.',
        'Differentiate the right addition to obtain 3u²/2 and then 3u. Both vanish at zero. The third derivative equals 3 on the right and zero on the left, so the pieces can still differ.',
        'Two unrestricted cubics have eight coefficients. Three matching conditions leave five, including the intercept. Each extra fixed knot adds four coefficients and three constraints, giving 4 + K free coefficients for K interior knots.'
      ],
      pitfall: 'A cubic can climb rapidly beyond the final observations. Natural cubic splines constrain the tails to be linear. Put knots near input quantiles to spread support and use validation to compare knot counts.',
      quiz: ['Which derivative first fails to match for a linear hinge max(0, x − k)?', 'The first derivative', 'The second derivative only', 'The third derivative only', 0, 'The value is zero on both sides at the join, but the slope switches immediately from zero to one.'],
      related: 'polynomial-regression'
    },
    {
      title: 'Trade fit for smoothness',
      summary: 'A stronger penalty on bending reduces the influence of a spike and brings the fit closer to a line.',
      prompt: 'Three hourly readings show a short temperature spike. How much of it should a smooth curve follow? Raise the bending penalty and watch the fitted peak.',
      controls: [['Bending penalty', 0, 2, 0.02, 0.1], ['Middle reading', 3, 14, 1, 8, ' °C']],
      run: function run(lambda, peak) {
        const average = (4 + peak) / 3
        // For three equally spaced observations, only one direction can bend.
        const keep = 1 / (1 + 9 * lambda)
        const end = average + keep * (2 - average)
        const middle = average + keep * (peak - average)
        function predict(x) {
          const t = Math.min(x, 2 - x)
          // Linear extension outside the endpoints, cubic between readings.
          const shape = t < 0 ? 1.5 * t : (3 * t - t ** 3) / 2
          return end + (middle - end) * shape
        }
        const grid = Array.from({length: 61}, (_, i) => {
          const x = (i - 10) / 20
          return [x, predict(x)]
        })
        return {
          bars: [['Observed peak', peak], ['Fitted peak', middle], ['Straight line', average]],
          result: 'The fitted peak reaches ' + middle.toFixed(2) + ' °C with ' +
            (2 + keep).toFixed(2) + ' effective degrees of freedom. The fit keeps ' +
            (100 * keep).toFixed(1) + '% of the bend above the straight line.',
          plot: {x: 'Hours', y: 'Temperature °C', series: [
            {name: 'Natural spline', points: grid, type: 'line'},
            {name: 'Readings', points: [[0, 2], [1, peak], [2, 2]], type: 'dots'},
            {name: 'Linear fit', points: [[-0.5, average], [2.5, average]], type: 'line'}
          ]}
        }
      },
      idea: 'A smoothing spline puts a knot at each distinct observed input. It minimizes the sum of squared errors plus a penalty λ times the integral of squared second derivative. This integral adds up bending along the curve. The solution for positive λ is a natural cubic spline. Effective degrees of freedom measure how strongly fitted values respond to the data. They can be fractional because the penalty allows part of a bend.',
      derive: [
        'At hours 0, 1 and 2, readings 2, 8 and 2 have mean 4. By symmetry the best straight line is constant. Write a fitted curve’s values as (4 − 2r, 4 + 4r, 4 − 2r), keeping a fraction r of the bend. The squared errors sum to 24(1 − r)².',
        'On the first hour the natural cubic rises by 6r × (3t − t³)/2 at time t. Its second derivative is −18rt. Squaring and integrating over both mirrored hours gives 2 × 324r²/3 = 216r². Differentiate 24(1 − r)² + 216λr² and set it to zero to get r = 1/(1 + 9λ).',
        'At λ = 0.1 the fit keeps 1/1.9 ≈ 0.526, giving a peak of 4 + 4/1.9 ≈ 6.11 °C. The intercept and slope directions pass through unchanged. The bend contributes r more, giving 2.53 effective degrees of freedom.'
      ],
      pitfall: 'This shortcut assumes three equally spaced readings with matching endpoints. For more points, use a spline solver. For a fixed linear smoother, the effective degrees of freedom equal the sum of its diagonal weights. Use leave-one-out error to compare penalties.',
      quiz: ['As the bending penalty grows without bound, what survives?', 'A curve through all three readings', 'A curve forced to zero', 'The least-squares straight line', 2, 'A straight line pays no curvature penalty. Among those lines, least squares selects the one with the smallest residual sum of squares.']
    },
    {
      title: 'Fit a fresh line at each location',
      summary: 'Local regression follows nearby observations more closely when you narrow the neighborhood around a prediction.',
      prompt: 'A path climbs past a rocky outcrop at kilometer six. Can a line fitted to nearby elevations capture the peak without following every bump?',
      controls: [['Location', 0, 12, 1, 6, ' km'], ['Neighborhood radius', 2, 9, 1, 2, ' km']],
      run: function run(location, radius) {
        const points = [2, 3, 5, 7, 9, 10, 16, 12, 11, 10, 7, 5, 4].map((y, x) => [x, y])
        function fit(target) {
          let weight = 0, first = 0, second = 0, height = 0, cross = 0, count = 0
          for (const [x, y] of points) {
            const u = x - target
            const w = Math.max(0, 1 - Math.abs(u) / radius)
            if (w === 0) continue
            count++
            weight += w
            first += w * u
            second += w * u * u
            height += w * y
            cross += w * u * y
          }
          // Solve the two weighted least-squares equations for intercept and slope.
          const slope = (weight * cross - first * height) / (weight * second - first ** 2)
          const intercept = (height - slope * first) / weight
          return {slope, intercept, count}
        }
        const local = fit(location)
        const left = Math.max(0, location - radius)
        const right = Math.min(12, location + radius)
        const segment = [left, right].map(x => [x, local.intercept + local.slope * (x - location)])
        const curve = Array.from({length: 61}, (_, i) => [i / 5, fit(i / 5).intercept])
        return {
          bars: [['Measured height', points[location][1]], ['Local prediction', local.intercept]],
          result: 'At kilometer ' + location + ', ' + local.count + ' points have positive weight. The fitted line predicts ' +
            local.intercept.toFixed(2) + ' m with a slope of ' + local.slope.toFixed(2) + ' m per km.',
          plot: {x: 'Distance in km', y: 'Height in m', series: [
            {name: 'Local curve', points: curve, type: 'line'},
            {name: 'One line', points: segment, type: 'line'},
            {name: 'Measured', points, type: 'dots'}
          ]}
        }
      },
      idea: 'Local regression builds a whole curve by repeating a small fit at each target. Nearby observations get large weights. Distant ones get little or none. Fit a weighted straight line, read its value at the target and move the neighborhood along. Here the radius is fixed in kilometers. Another common choice is a span, the fraction of the nearest observations to include, so that the radius adapts to data density.',
      derive: [
        'At target x₀ define u = x − x₀ and weight w = max(0, 1 − |u|/radius). Minimize Σw(y − a − bu)². At u = 0 the line predicts its intercept a.',
        'Setting both derivatives to zero gives aΣw + bΣwu = Σwy and aΣwu + bΣwu² = Σwuy. At kilometer six with radius two the offsets are −1, 0, 1 and weights are 0.5, 1, 0.5. Symmetry gives Σwu = 0.',
        'The height estimate is (0.5 × 10 + 16 + 0.5 × 12)/2 = 13.5 m. The slope is (−5 + 6)/(0.5 + 0.5) = 1 m per km. Near the route ends, symmetry disappears and both equations matter.'
      ],
      pitfall: 'A tiny radius can leave too few distinct locations for a slope. Check the number of positive weights and the spread of their inputs. A wider span helps in sparse areas but may flatten real peaks.',
      quiz: ['Why can the blue curve bend when every individual fit is a line?', 'Each target uses different weights and a different line', 'The same line changes slope by itself', 'Every line is forced through the nearest point', 0, 'Each prediction comes from its own weighted regression. Collecting those predictions traces a flexible curve.'],
      related: 'linear-regression'
    },
    {
      title: 'Combine effects in an additive model',
      summary: 'Adding separate curves keeps each effect easy to read but misses changes that depend on another input.',
      prompt: 'Two ovens bake the same loaf at five temperatures. Can a temperature curve plus a fixed oven adjustment explain a gap that widens as the ovens heat up?',
      controls: [['Temperature', 160, 200, 10, 200, ' °C'], ['Interaction strength', 0, 3, 0.5, 2]],
      run: function run(temperature, interaction) {
        const levels = [-2, -1, 0, 1, 2]
        const ovens = [-1, 1]
        const mean = values => values.reduce((s, v) => s + v, 0) / values.length
        const rise = (x, z) => 25 - x * x + 3 * z + interaction * x * z
        const rows = levels.flatMap(x => ovens.map(z => ({x, z, y: rise(x, z)})))
        const intercept = mean(rows.map(row => row.y))
        // One backfitting sweep suffices because the design is balanced.
        const tempEffect = levels.map(x => mean(rows.filter(r => r.x === x).map(r => r.y - intercept)))
        const ovenEffect = ovens.map(z => mean(rows.filter(r => r.z === z)
          .map(r => r.y - intercept - tempEffect[r.x + 2])))
        const fit = (x, z) => intercept + tempEffect[x + 2] + ovenEffect[ovens.indexOf(z)]
        const curve = z => levels.map(x => [180 + 10 * x, fit(x, z)])
        const observed = rows.map(r => [180 + 10 * r.x, r.y])
        const x = (temperature - 180) / 10
        const gap = rise(x, 1) - rise(x, -1)
        const fittedGap = fit(x, 1) - fit(x, -1)
        return {
          bars: [['Actual B minus A', gap], ['Additive B minus A', fittedGap]],
          result: 'At ' + temperature + ' °C the measured difference is ' + gap +
            ' mm of rise. The additive model predicts ' + fittedGap + ' mm at every temperature.',
          plot: {x: 'Temperature °C', y: 'Rise in mm', series: [
            {name: 'Fit A', points: curve(-1), type: 'line'},
            {name: 'Fit B', points: curve(1), type: 'line'},
            {name: 'Observed', points: observed, type: 'dots'}
          ]}
        }
      },
      idea: 'A generalized additive model (GAM) adds a separate function of each predictor. A regression GAM can sum a temperature curve and an oven adjustment to predict mean rise. Backfitting updates one function at a time using the residuals left after subtracting the others. Here we use group means at five measured temperatures. Spline smoothers can share information across temperatures. For a binary outcome, a logistic GAM applies the sum to log odds.',
      derive: [
        'Let x = (temperature − 180)/10 and z be −1 for A or +1 for B. The observed rise is 25 − x² + 3z + c x z. Both ovens run at every temperature. The mean of x² is 2 and the z terms cancel, so the overall mean is 23.',
        'Average rise minus 23 at each temperature to get f(x) = 2 − x². After subtracting 23 + f(x), the residual is 3z + c x z. Its mean in each oven is g(z) = 3z because the average x is zero. Both fitted functions average to zero.',
        'Subtract A from B. The additive fit gives 3 − (−3) = 6 mm everywhere. Actual differences equal 6 + 2cx. At 200 °C and c = 2 the gap is 14 mm. The missing 8 mm comes from the interaction.'
      ],
      pitfall: 'Inspect residuals by oven across temperatures. Opposite trends suggest an interaction. Try an oven-specific curve and validate the improvement. With unbalanced groups, repeat centered backfitting updates until the fits stabilize.',
      quiz: ['A logistic GAM predicts log odds of zero for a loaf passing inspection. What is the probability?', '0%', '50%', '100%', 1, 'Exponentiating zero gives odds of one, so pass and fail are equally likely. In general, a sum s on the log-odds scale gives probability 1/(1 + exp(−s)).'],
      related: 'logistic-regression'
    }
  ]
}
