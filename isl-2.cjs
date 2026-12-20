module.exports = {
  title: 'Statistical learning at the cinema',
  intro: 'Use a cinema’s booking records to plan a screening, then see what your model gets wrong on a new night.',
  lessons: [
    {
      title: 'One table, two predictions',
      summary: 'The same records can predict a head count or the chance of running out of seats.',
      prompt: 'How many people will turn up, and will you need to open the balcony? Pick a screening time and change the number of seats downstairs. Which forecast should move?',
      controls: [
        ['Screening', 0, 1, 1, 0, '', ['Matinee', 'Evening']],
        ['Downstairs seats', 10, 50, 1, 30]
      ],
      run: function run(evening, seats) {
        // Each row holds an evening flag and a head count.
        const shows = [[0, 14], [1, 28], [0, 22], [1, 36], [0, null],
          [1, 44], [0, 26], [1, 48], [0, 34]]
        const counts = shows.filter(([time, n]) => time === evening && n !== null)
          .map(([time, n]) => n)
        const average = counts.reduce((sum, n) => sum + n, 0) / counts.length
        const crowded = counts.filter(n => n > seats).length
        const risk = 100 * crowded / counts.length
        return {
          bars: [['Balcony needed %', risk], ['Fits below %', 100 - risk]],
          result: 'Expect ' + average + ' guests on average. With ' + seats +
            ' seats downstairs, ' + crowded + ' of ' + counts.length +
            ' recorded shows needed more room (' + risk + '%).',
          plot: { x: 'Recorded show', y: 'People', series: [
            { name: 'Guests', type: 'dots', points: counts.map((n, i) => [i + 1, n]) },
            { name: 'Seats', type: 'line', points: [[1, seats], [counts.length, seats]] }
          ] }
        }
      },
      idea: 'Each screening gives one row. Use the time as input X and attendance as the response Y. Learning from known outcomes is supervised learning. Regression predicts a number, such as the average head count. Classification predicts a category, such as whether the balcony is needed. Without outcomes you could still group shows by similar booking patterns. That is unsupervised learning. An inference question asks how attendance differs by time, while prediction asks how many people to expect tonight.',
      derive: [
        'Read the rows into a table, check the column types and plot the counts. In R, shows[shows$evening == 0, "guests"] selects the guest column for matinees. Drop the missing count with na.omit before calculating either summary.',
        'The remaining counts are 14, 22, 26 and 34. Their mean is (14 + 22 + 26 + 34) / 4 = 24. This estimates f(X), the long-run average attendance at that time.',
        'For the second question, replace each count above 30 by 1 and every other count by 0. The mean becomes (0 + 0 + 0 + 1) / 4 = 25%. A forecast below capacity can still leave a real chance of overflow.'
      ],
      pitfall: 'A missing count could be a rush that staff failed to record. Compare missing rates by show time and recover ticket scans where possible. Dropping busy shows would understate the risk, and entering zero would also pull down the mean.',
      quiz: ['If the missing matinee actually had 46 guests, what fraction needed the balcony with 30 seats below?', '25%', '40%', '50%', 1, 'Now 34 and 46 exceed capacity. Count both and update the denominator to five screenings, giving 2/5.'],
      related: 'frame-the-problem'
    },
    {
      title: 'A perfect fit on the wrong nights',
      summary: 'Copying each training example perfectly can make predictions on a new weekend worse.',
      prompt: 'The cinema tests nine start times on two weekends. Predict the second weekend from the first. Will copying every count exactly give the smallest error on the next weekend?',
      controls: [['Neighbors K', 1, 9, 2, 1]],
      run: function run(k) {
        // Slot 0 is noon, slot 8 is 8 pm.
        const first = [18, 30, 28, 38, 33, 39, 29, 26, 21]
        const next = [21, 26, 33, 34, 37, 34, 33, 28, 19]
        function predict(slot) {
          const ranked = first.map((guests, i) => ({ guests, distance: Math.abs(i - slot) }))
          ranked.sort((a, b) => a.distance - b.distance)
          const nearby = ranked.slice(0, k)
          return nearby.reduce((sum, row) => sum + row.guests, 0) / k
        }
        const fit = first.map((guests, i) => predict(i))
        function mse(observed) {
          const squares = observed.map((n, i) => (n - fit[i]) ** 2)
          return squares.reduce((sum, v) => sum + v, 0) / squares.length
        }
        const points = values => values.map((n, i) => [12 + i, n])
        return {
          bars: [['Training MSE', mse(first)], ['Validation MSE', mse(next)]],
          result: 'With K = ' + k + ', mean squared error is ' +
            mse(first).toFixed(2) + ' guests² in training and ' + mse(next).toFixed(2) +
            ' guests² a week later.',
          plot: { x: 'Start hour', y: 'Guests', series: [
            { name: 'Forecast', type: 'line', points: points(fit) },
            { name: 'Training', type: 'dots', points: points(first) },
            { name: 'Next weekend', type: 'dots', points: points(next) }
          ] }
        }
      },
      idea: 'A parametric model picks a form, such as a line with an intercept and a slope. The slope summarizes change per hour but cannot describe a peak. A nonparametric method like K-nearest neighbors (KNN) estimates the shape from nearby rows. Small K follows sharp changes, including random ones. Overfitting happens when capturing details of the training set hurts performance on fresh cases. Measure both errors to see the price of that flexibility.',
      derive: [
        'For each start hour, rank the training hours by absolute distance. Average the first K attendance counts to get a forecast ŷ. To score a weekend, average the squared misses (y − ŷ)² across its nine hours. This is mean squared error, or MSE.',
        'At 4 pm with K = 1, the training show predicts itself at 33. Next weekend brings 37, so that slot contributes (37 − 33)² = 16 to the sum of squared misses.',
        'With K = 3, the nearest shows give (38 + 33 + 39) / 3 ≈ 36.67. The new squared miss is only 1/9. Across all hours the validation MSE falls from 14.56 to 7.94 guests² even though training MSE rises.'
      ],
      pitfall: 'Once you use the second weekend to choose K, it serves as validation. Keep a third weekend untouched to estimate test error. Repeat across dates if holidays or particular releases can dominate one weekend.',
      quiz: ['Why do all forecasts coincide when K reaches nine?', 'The nine shows all sold the same number of tickets.', 'The code starts using the validation counts.', 'Every hour uses the entire training set.', 2, 'The ranking can change but all nine counts enter the mean. The forecast is always 262/9, about 29.11 guests.'],
      related: 'nearest-neighbors'
    },
    {
      title: 'Three sources of prediction error',
      summary: 'Blending an old average with a few new observations can make forecasts more reliable.',
      prompt: 'A new series averages 24 guests, but the old series averaged 20. Should you switch entirely to the new sample mean after just one show? Try collecting more shows.',
      controls: [['New shows sampled', 1, 25, 1, 1], ['Weight on new data', 0, 100, 5, 50, '%']],
      run: function run(n, percent) {
        const w = percent / 100
        const truth = 24
        const noise = 16 // Variance of one show, in guests squared.
        const meanForecast = (1 - w) * 20 + w * truth
        const biasSquared = (meanForecast - truth) ** 2
        const variance = w ** 2 * noise / n
        const risk = biasSquared + variance + noise
        const best = 100 * n / (n + 1)
        return {
          bars: [['Squared bias', biasSquared], ['Fit variance', variance],
            ['New show noise', noise], ['Expected MSE', risk]],
          result: 'Across repeated samples, forecasts average ' + meanForecast.toFixed(1) +
            ' guests with expected error ' + risk.toFixed(2) + ' guests². The best continuous weight on ' +
            n + ' new ' + (n === 1 ? 'show is ' : 'shows is ') + best.toFixed(1) + '%.'
        }
      },
      idea: 'Imagine repeating the study with different training shows at the same time slot. Bias is the gap between the average forecast and the true mean. Variance measures how much forecasts change between samples. Even a perfect mean leaves the unpredictable variation of the next show. In Y = f(X) + ε, this last part is the noise ε, which averages to zero given X. The split helps explain why a slightly biased procedure can predict better.',
      derive: [
        'Write the forecast as F = (1 − w)20 + wȲ, with Ȳ the mean of n independent new shows. Its bias is −4(1 − w). Each show has variance 16, so averaging gives variance 16/n and weighting gives 16w²/n.',
        'Split Y − F into (Y − 24) + (24 − E[F]) + (E[F] − F). Here E means a long-run average. After squaring, the mixed terms average to zero because the random parts are centered and the new outcome is independent of training.',
        'Expected squared error is 16 + 16(1 − w)² + 16w²/n. Set its derivative −32(1 − w) + 32w/n to zero to get w = n/(n + 1). For one show, half weight scores 16 + 4 + 4 = 24 guests². Full weight scores 32.'
      ],
      pitfall: 'Here we know the true mean and variance so we can inspect the tradeoff. In practice, choose the weight on held-out shows. A shared holiday effect makes observations dependent and can make 16/n too optimistic.',
      quiz: ['With full weight and infinitely many independent shows, where does the expected squared error tend?', '16 guests²', '0 guests²', '32 guests²', 0, 'Training variance tends to zero and the bias vanishes. A fresh show still has variance 16 around its true mean.'],
      related: 'bias-variance-and-learning-curves'
    },
    {
      title: 'The best possible classifier',
      summary: 'Even the best rule makes mistakes when identical inputs can lead to different outcomes.',
      prompt: 'Use advance bookings to predict whether the balcony opens. Compare a vote from nearby screenings with a rule that knows the true chance of overflow. Can either rule guarantee a correct call?',
      controls: [['Bookings', 0, 10, 1, 6], ['Neighbors K', 1, 11, 2, 3]],
      run: function run(bookings, k) {
        const opened = [0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1]
        // This invented population makes the hidden chance observable.
        const chance = x => 0.1 + 0.08 * x
        function vote(x) {
          const rows = opened.map((label, i) => ({ label, distance: Math.abs(i - x) }))
          rows.sort((a, b) => a.distance - b.distance)
          return rows.slice(0, k).reduce((sum, row) => sum + row.label, 0) / k
        }
        const p = chance(bookings)
        const share = vote(bookings)
        const predictOpen = share > 0.5
        const error = predictOpen ? 1 - p : p
        const points = fn => opened.map((label, i) => [i, 100 * fn(i)])
        return {
          bars: [['Vote error %', error * 100], ['Bayes error %', Math.min(p, 1 - p) * 100]],
          result: 'At ' + bookings + ' bookings, ' + Math.round(k * share) + ' of ' + k +
            ' neighbors opened, so KNN predicts ' + (predictOpen ? 'open' : 'closed') +
            '. The true opening chance is ' + Math.round(100 * p) + '%, so that call misses ' +
            Math.round(100 * error) + '% of the time.',
          plot: { x: 'Bookings', y: 'Open %', series: [
            { name: 'True chance', type: 'line', points: points(chance) },
            { name: 'Vote share', type: 'both', points: points(vote) },
            { name: 'Selected', type: 'dots', points: [[bookings, 100 * share]] }
          ] }
        }
      },
      idea: 'A classifier assigns a label. Its error rate is the fraction of cases it gets wrong. With equally costly mistakes, the Bayes classifier picks the most probable label given the inputs. Its error is the lowest possible using those inputs. Nearest neighbors estimates each class probability from the fraction of nearby training labels in that class. Changing K moves the decision boundary where the winning label switches.',
      derive: [
        'Let p be the true probability of opening at a given booking count. Calling open fails with probability 1 − p. Calling closed fails with probability p. Take the smaller error, so predict open if p exceeds ½. At a tie either label works.',
        'Here p = 0.10 + 0.08x for x bookings. At x = 6, p = 0.58. The three nearest labels at 5, 6 and 7 are 1, 0 and 1. Their vote gives 2/3, so the call is open and its error is 42%.',
        'With one neighbor at 6, the call flips to closed and misses 58%. For overall Bayes error, average the conditional minima across booking counts, weighting each by how often it occurs.'
      ],
      pitfall: 'A false opening and an unexpected crowd may have different costs. Compare the two expected costs before fixing a threshold. The lowest raw error need not minimize staffing expense.',
      quiz: ['At five bookings the true chance is 50%. What happens if more training data makes the estimate exact?', 'All future calls become correct.', 'The best call still misses half the time.', 'The error rises to 100%.', 1, 'Both outcomes are equally likely given five bookings. A new informative feature could help, but more precise knowledge of the same probability cannot.'],
      related: 'conditional-probability'
    },
    {
      title: 'How far away is a neighbor?',
      summary: 'Requiring a close match on every feature can leave surprisingly few neighbors.',
      prompt: 'To find a similar show, keep only records in the middle fifth of every feature range. Out of 1,000 shows, how many will still qualify when you match on five features?',
      controls: [['Features', 1, 10, 1, 3], ['Width per feature', 10, 100, 5, 20, '%']],
      run: function run(dimensions, percent) {
        const n = 1000
        const width = percent / 100
        const fraction = width ** dimensions
        const expected = n * fraction
        const atLeastOne = 100 * (1 - (1 - fraction) ** n)
        const chance = atLeastOne > 99.9 && width < 1 ? 'over 99.9' : Number(atLeastOne.toPrecision(3))
        const needed = 100 * (10 / n) ** (1 / dimensions)
        const curve = Array.from({ length: 51 }, (_, i) => [2 * i, n * (i / 50) ** dimensions])
        return {
          bars: [['Width now %', percent], ['Width for 10 (%)', needed]],
          result: 'At ' + percent + '% width, expect ' + Number(expected.toPrecision(3)) +
            ' matches on average. The chance of at least one match is ' + chance +
            '%, and a width of ' + needed.toFixed(1) + '% gives ten expected matches.',
          plot: { x: 'Width %', y: 'Expected matches', series: [
            { name: 'All widths', type: 'line', points: curve },
            { name: 'Selected', type: 'dots', points: [[percent, expected]] }
          ] }
        }
      },
      idea: 'A local method needs enough nearby examples. Think of each show as a point, with an axis for each feature scaled from zero to one. Look around the center using a box of equal width on each axis. With more dimensions, requiring a close match on every axis can leave the box nearly empty. This is one form of the curse of dimensionality. A simple line can sometimes outperform neighbors by pooling information across distant rows.',
      derive: [
        'Assume independent shows and independent, uniformly distributed features. A box of width w covers a fraction w on one axis. Multiply probabilities across d axes to get wᵈ. The expected count among 1,000 shows is 1,000wᵈ.',
        'At w = 0.2 and d = 5 the count averages 1,000 × 0.2⁵ = 0.32. A single show misses with probability 1 − wᵈ. All 1,000 miss with probability (1 − wᵈ)¹⁰⁰⁰, so at least one matches about 27.4% of the time.',
        'For ten expected matches solve wᵈ = 10/1,000. The fifth root gives w ≈ 0.398. Doubling the width nearly restores the count, at the cost of comparing less similar shows.'
      ],
      pitfall: 'Real features can move together, and a box near the edge may extend beyond the available range. Check actual neighbor distances on validation cases. Remove irrelevant features and estimate scales using training rows only.',
      quiz: ['If you copy the same feature into a second column, what happens to the fraction inside this box?', 'It gets squared.', 'It doubles.', 'It stays the same.', 2, 'Both conditions select exactly the same rows. Multiplying the two probabilities would require independent features.'],
      related: 'prepare-features'
    }
  ]
}
