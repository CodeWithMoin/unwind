module.exports = {
  title: 'Resampling methods',
  intro: 'Set records aside to test predictions, then draw records again to measure how much an estimate might move.',
  lessons: [
    {
      title: 'How much can one split tell you?',
      summary: 'Holding different jobs back for testing can make the same learning method look better or worse.',
      prompt: 'A print shop predicts job time from poster count. One job jams the printer. Predict what happens to the error when that job moves from training to validation.',
      controls: [
        ['Validation jobs', 0, 2, 1, 1, '', ['1, 5, 9', '2, 6, 7', '3, 4, 8']],
        ['Extra time on job 9', 0, 20, 1, 9, ' min']
      ],
      run: function run(split, delay) {
        const held = [[1, 5, 9], [2, 6, 7], [3, 4, 8]][split]
        const jobs = Array.from({length: 9}, (_, i) => {
          const posters = i + 1
          return [posters, 4 + 2 * posters + (posters === 9 ? delay : 0)]
        })
        const train = jobs.filter(([x]) => !held.includes(x))
        const test = jobs.filter(([x]) => held.includes(x))
        const mean = rows => rows.reduce((s, n) => s + n, 0) / rows.length
        const xBar = mean(train.map(([x]) => x))
        const yBar = mean(train.map(([, y]) => y))
        const slope = mean(train.map(([x, y]) => (x - xBar) * (y - yBar))) /
          mean(train.map(([x]) => (x - xBar) ** 2))
        const predict = x => yBar + slope * (x - xBar)
        const mse = rows => mean(rows.map(([x, y]) => (y - predict(x)) ** 2))
        return {
          bars: [['Training MSE', mse(train)], ['Validation MSE', mse(test)]],
          result: 'The six training jobs give a slope of ' + slope.toFixed(2) +
            ' minutes per poster. On jobs ' + held.join(', ') +
            ' the mean squared error is ' + mse(test).toFixed(2) + ' min².',
          plot: {x: 'Posters', y: 'Minutes', series: [
            {name: 'Fit', points: [[1, predict(1)], [9, predict(9)]], type: 'line'},
            {name: 'Validation', points: test, type: 'dots'},
            {name: 'Training', points: train, type: 'dots'}
          ]}
        }
      },
      idea: 'The validation set is a group of observations you keep out of training. Fit a line using only the remaining rows, freeze it, and measure its errors on the reserved jobs. The average of those squared misses is the validation mean squared error, or MSE. Choosing a different split changes both the fitted line and the jobs that judge it. Here you can inspect three possible splits.',
      derive: [
        'Write x for posters and y for minutes. Withhold jobs 1, 5 and 9. Every training pair follows y = 4 + 2x, so least squares finds a line with zero training error.',
        'With a nine-minute jam, job 9 takes 31 minutes. The line predicts 4 + 2 × 9 = 22. The other validation jobs land on the line, giving MSE = (0² + 0² + 9²)/3 = 27 min².',
        'Move job 9 into training. Its large poster count lets it pull the slope above 2. The line now misses ordinary jobs even though none of them suffered a jam.'
      ],
      pitfall: 'A small validation set can miss rare events. Compare methods on the same splits and keep a separate final test set if you use validation results to choose the method.',
      quiz: ['Why can a split with zero training error give a large validation error?', 'Training MSE divides by too many jobs', 'Training may contain no examples of a rare delay', 'The validation rows set the slope', 1, 'A line can describe every ordinary job perfectly while missing the only jam. Moving the jam changes which behavior the model sees.'],
      related: 'split-without-leakage'
    },
    {
      title: 'Leave one observation out',
      summary: 'A point that pulls the line toward itself can hide a large prediction error.',
      prompt: 'Five deliveries normally take four minutes plus two per stop. A road closure delays the longest run. Which delivery looks most different once you remove it from the fit?',
      controls: [['Stops on omitted run', 1, 5, 1, 5], ['Delay on run 5', 1, 20, 1, 10, ' min']],
      run: function run(omit, delay) {
        const rows = [1, 2, 3, 4, 5].map(x => [x, 4 + 2 * x + (x === 5 ? delay : 0)])
        function fit(data) {
          const mx = data.reduce((s, [x]) => s + x, 0) / data.length
          const my = data.reduce((s, [, y]) => s + y, 0) / data.length
          const spread = data.reduce((s, [x]) => s + (x - mx) ** 2, 0)
          const slope = data.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / spread
          return x => my + slope * (x - mx)
        }
        const full = fit(rows)
        // The five x values have mean 3 and sum of squared deviations 10.
        const leverage = x => 1 / 5 + (x - 3) ** 2 / 10
        const deleted = (x, y) => (y - full(x)) / (1 - leverage(x))
        const cv = rows.reduce((s, [x, y]) => s + deleted(x, y) ** 2, 0) / rows.length
        const refit = fit(rows.filter(([x]) => x !== omit))
        const y = rows[omit - 1][1]
        const line = model => [[1, model(1)], [5, model(5)]]
        return {
          bars: [['Full fit miss', y - full(omit)], ['Shortcut miss', deleted(omit, y)], ['Refit miss', y - refit(omit)]],
          result: 'Run ' + omit + ' has leverage ' + leverage(omit).toFixed(2) +
            ' and a held-out residual of ' + deleted(omit, y).toFixed(2) +
            ' minutes. Across all five omissions the MSE is ' + cv.toFixed(2) + ' min².',
          plot: {x: 'Stops', y: 'Minutes', series: [
            {name: 'Full fit', points: line(full), type: 'line'},
            {name: 'Refit', points: line(refit), type: 'line'},
            {name: 'Observed', points: rows, type: 'dots'}
          ]}
        }
      },
      idea: 'Leave-one-out cross-validation (LOOCV) predicts every row from all the others. This usually requires one fit per observation. Ordinary least squares has a shortcut. Leverage measures how much the fitted value at a row responds to its own outcome. A high-leverage row can pull the line toward itself and hide a large prediction error. The bars compare the original signed residual, the correction and a direct refit.',
      derive: [
        'Let ŷ be a row’s fitted value, y its observation and q the prediction without it. Replace y by q. The reduced line still minimizes the old rows’ squared error and now fits the restored row exactly.',
        'Least squares is linear in outcomes. Changing y to q moves ŷ by h(q − y), where h is leverage. Thus q = ŷ + h(q − y). Rearranging gives y − q = (y − ŷ)/(1 − h).',
        'At five stops, h = 1/5 + (5 − 3)²/10 = 0.6. With ten minutes of delay the full fit predicts 20 and the trip takes 24. Correct the four-minute residual to 4/0.4 = 10 minutes.'
      ],
      pitfall: 'The shortcut requires fixed least-squares columns and a unique fit after deletion. Leverage near one signals a fragile prediction. Check the actual refit and collect more observations near that input.',
      quiz: ['If the original miss is −3 and leverage is 0.25, what is the signed miss after omission?', '−4', '−2.25', '4', 0, 'Divide by 1 − 0.25 = 0.75. The correction magnifies the miss while preserving its sign.'],
      related: 'linear-regression'
    },
    {
      title: 'Cross-validation for a classifier',
      summary: 'Take turns hiding groups of examples so every prediction gets a fair test.',
      prompt: 'A sorter flags cracked tiles by vibration. Try different numbers of neighbors. Will the rule that makes the fewest mistakes on familiar tiles also win on unseen tiles?',
      controls: [['Folds', 0, 4, 1, 1, '', ['2', '3', '4', '6', '12']], ['Neighbors', 1, 5, 2, 3]],
      run: function run(foldIndex, neighbors) {
        const k = [2, 3, 4, 6, 12][foldIndex]
        // Each pair records vibration and the crack label. Order fixes the split.
        const tiles = [[4,0],[19,1],[11,0],[1,0],[23,1],[8,1],
          [15,0],[28,1],[5,0],[18,1],[12,1],[9,0]]
        function mistake([x, label], train) {
          const closest = train.slice().sort((a, b) =>
            Math.abs(a[0] - x) - Math.abs(b[0] - x) || a[0] - b[0])
          const votes = closest.slice(0, neighbors).reduce((s, row) => s + row[1], 0)
          return Number(Number(votes > neighbors / 2) !== label)
        }
        const errors = []
        for (let fold = 0; fold < k; fold++) {
          const train = tiles.filter((_, i) => i % k !== fold)
          const validation = tiles.filter((_, i) => i % k === fold)
          const misses = validation.reduce((s, tile) => s + mistake(tile, train), 0)
          errors.push([fold + 1, 100 * misses / validation.length])
        }
        const training = tiles.reduce((s, tile) => s + mistake(tile, tiles), 0)
        const cv = errors.reduce((s, [, percent]) => s + percent, 0) / k
        return {
          bars: [['Training error %', 100 * training / tiles.length], ['Held-out error %', cv]],
          result: 'Each of the ' + k + ' fits uses ' + (12 - 12 / k) +
            ' tiles and votes among ' + neighbors + ' nearest. Together they miss ' +
            Math.round(12 * cv / 100) + ' of 12 held-out labels (' + cv.toFixed(1) + '%).',
          plot: {x: 'Fold', y: 'Error %', series: [{name: 'Held out', points: errors, type: 'dots'}]}
        }
      },
      idea: 'Split the observations into k groups called folds. In turn, reserve each fold and train on the rest. A classifier gets a loss of one for a wrong label and zero for a correct one. Average those losses over observations. Here each tile votes using the labels of its closest training neighbors, with smaller vibration breaking distance ties. The number of neighbors controls the rule. The number of folds controls its evaluation.',
      derive: [
        'With 12 tiles and three equal folds, each fit trains on eight and predicts four. Two training sets share four tiles. If a fold has one mistake, it contributes an error rate of 1/4 = 25%.',
        'If the mistake counts were 1, 0 and 2, averaging the three rates would give (25% + 0% + 50%)/3 = 25%. For unequal folds, divide total mistakes by total observations instead.',
        'With 12 folds each fit trains on 11 tiles and any two fits share ten. Training size better resembles the final fit, but the similar fits can give highly correlated errors. More folds need not reduce variance.'
      ],
      pitfall: 'A one-neighbor rule can look perfect when a training tile votes for itself. Use only the other folds for validation votes. If tiles come from batches, hold out whole batches to measure performance on new ones.',
      quiz: ['You choose the neighbor count with the lowest cross-validation error. How can you evaluate that choice fairly?', 'Report the smallest error as unbiased', 'Vote on the full training set', 'Test once on untouched tiles', 2, 'The winning setting benefited from any favorable noise in the comparisons. New tiles assess the chosen rule independently.'],
      related: 'cross-validation-and-tuning'
    },
    {
      title: 'Why a bootstrap sample has repeats',
      summary: 'Returning each item after a draw lets some items appear twice while others never appear.',
      prompt: 'A lab has only six specimens. Draw six times, returning each specimen before drawing again. How often will you see all six?',
      controls: [['Original specimens', 2, 30, 1, 6]],
      run: function run(n) {
        // mass[d] is the probability of having seen d different specimens.
        let mass = Array(n + 1).fill(0)
        mass[0] = 1
        for (let draw = 0; draw < n; draw++) {
          const next = Array(n + 1).fill(0)
          for (let d = 0; d <= draw; d++) {
            next[d] += mass[d] * d / n
            next[d + 1] += mass[d] * (n - d) / n
          }
          mass = next
        }
        const absent = n * (1 - 1 / n) ** n
        return {
          bars: [['Expected distinct', n - absent], ['Expected absent', absent]],
          result: 'After ' + n + ' draws, expect ' + (n - absent).toFixed(2) +
            ' distinct specimens. The chance of seeing every specimen is ' +
            (100 * mass[n] < 0.01 ? 'below 0.01' : (100 * mass[n]).toFixed(2)) + '%.',
          plot: {x: 'Distinct specimens', y: 'Chance %', series: [
            {name: 'Exact distribution', points: mass.map((p, i) => [i, 100 * p]).slice(1), type: 'both'}
          ]}
        }
      },
      idea: 'A nonparametric bootstrap treats the observed rows as a small population. Draw as many rows as the original sample, independently and with replacement. A specimen can appear multiple times, changing the weight it gets in a calculation. This experiment computes the entire distribution of the number of distinct specimens by tracking the chance of a repeat or a new specimen at each draw.',
      derive: [
        'If d of n specimens have appeared, the next draw repeats one with probability d/n. Otherwise the count rises by one. After two draws from six, the count is one with chance 1/6 and two with chance 5/6.',
        'One specific specimen escapes a draw with probability 5/6. Independent draws multiply, so it escapes all six with probability (5/6)⁶ ≈ 0.335. Sum the six inclusion probabilities to get 6 × (1 − 0.335) ≈ 3.99 distinct specimens.',
        'To see every specimen, each draw must be new. Multiply 6/6 × 5/6 × 4/6 × 3/6 × 2/6 × 1/6 ≈ 1.54%. For large n the expected included fraction approaches 1 − exp(−1) ≈ 63.2%.'
      ],
      pitfall: 'Drawing n rows without replacement only shuffles the sample. If every replicate gives the same mean despite varied observations, check for repeated indices before trusting the uncertainty estimate.',
      quiz: ['After three different specimens have appeared in a six-specimen experiment, what is the probability that the next one is new?', '1/6', '1/2', '1', 1, 'All six specimens are available on every draw. Three of those six would increase the count.'],
      related: 'uncertainty'
    },
    {
      title: 'Bootstrap the uncertainty of a change',
      summary: 'Repeatedly sampling whole pairs shows how much the average improvement could vary across similar groups.',
      prompt: 'Six benches run the same task before and after a software update. One bench gets slower. Predict how its slowdown changes the uncertainty in the average saving.',
      controls: [['Slowdown on bench 6', 0, 20, 1, 7, ' s'], ['Bootstrap samples', 50, 5000, 50, 500]],
      run: function run(slowdown, repeats) {
        const pairs = [[40,36], [22,19], [55,50], [34,32], [28,25], [61,61 + slowdown]]
        const n = pairs.length
        const mean = values => values.reduce((s, x) => s + x, 0) / values.length
        const savings = pairs.map(([before, after]) => before - after)
        const estimate = mean(savings)
        let seed = 881
        const samples = []
        for (let b = 0; b < repeats; b++) {
          let total = 0
          for (let draw = 0; draw < n; draw++) {
            // A fixed seed lets you replay the same draws.
            seed = seed * 16807 % 2147483647
            const index = Math.floor(n * seed / 2147483647)
            total += savings[index]
          }
          samples.push(total / n)
        }
        const center = mean(samples)
        const variance = samples.reduce((s, x) => s + (x - center) ** 2, 0) / (repeats - 1)
        const exact = Math.sqrt(mean(savings.map(x => (x - estimate) ** 2)) / n)
        return {
          bars: [['Bootstrap SE', Math.sqrt(variance)], ['Exact resampling SE', exact]],
          result: 'The mean saving is ' + estimate.toFixed(2) + ' seconds. Across ' +
            repeats + ' resamples the estimated standard error is ' + Math.sqrt(variance).toFixed(3) + ' seconds.'
        }
      },
      idea: 'A standard error describes how much an estimate varies across samples. To approximate it, apply the same statistic to many bootstrap samples and measure the standard deviation of the results. The sampling unit here is a bench with both timings attached. Computing the saving first keeps the measurements paired. The mean has an exact bootstrap benchmark, so you can check the simulation before applying it to more complicated statistics.',
      derive: [
        'At a seven-second slowdown the savings are 4, 3, 5, 2, 3 and −7 seconds. The mean is 10/6 ≈ 1.67. A resample of bench indices 1, 1, 2, 3, 4, 5 yields a mean of 21/6 = 3.5 seconds.',
        'Let m be the average of the B resampled means. Sum the squared distances of those means from m, divide by B − 1 and take the square root. That estimates the spread of one sample mean.',
        'A single draw has empirical variance (16 + 9 + 25 + 4 + 9 + 49)/6 − (10/6)² ≈ 15.89 s². Averaging six independent draws divides this by six. The exact bootstrap standard error is √(15.89/6) ≈ 1.63 seconds.'
      ],
      pitfall: 'More bootstrap samples reduce simulation noise. They cannot add missing kinds of benches. With only six benches, check sensitivity to the unusual one and qualify any claim about a wider population.',
      quiz: ['Why avoid resampling the before and after times independently?', 'It breaks the pairing that cancels baseline speed differences', 'It forces every sample mean to zero', 'It always makes the simulation slower', 0, 'Two measurements on one bench share its speed. Drawing separate indices changes the covariance and can distort the uncertainty of the difference.'],
      related: 'paired-and-clustered-data'
    }
  ]
}
