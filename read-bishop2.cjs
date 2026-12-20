module.exports = [
  {
    chapter: 8,
    title: 'When two good guesses disagree',
    sections: [
      ['8.1', 380, 'Write one probability per node, conditioning on its parents. Multiplying the terms gives the chance of a complete configuration.'],
      ['8.2.2', 398, 'Trace a path where two arrows meet head to head. Observing their common effect or one of its descendants can open a path between the causes.'],
      ['8.3.2', 404, 'Multiply the compatibility scores for cliques, groups in which every pair of variables is linked. Sum the resulting scores over all configurations to find the divisor that turns them into probabilities.'],
      ['8.4.3', 419, 'Draw each local calculation as its own node. Connecting it to the variables it needs shows exactly what information must travel between calculations.'],
      ['8.4.4', 422, 'On a tree, start at a leaf and sum away unneeded states. Multiply incoming messages at the variable of interest and normalize across states to obtain its exact marginal.'],
      ['8.4.5', 431, 'To recover the most probable joint choice, maximize the sum of log scores. Save the winning branch at each step so you can trace the choices back.']
    ],
    lesson: 'conditional-probability',
    question: 'A route has two stops. Out of 100 equally likely trips, the counts ending at X, Y and Z are (0, 22, 18) for trips starting at A, (23, 6, 4) for B and (20, 3, 4) for C. Would choosing the most popular stop at each position win a prize for predicting the whole route?',
    answer: 'The first-stop totals are 40%, 33% and 27%. The second-stop totals are 43%, 31% and 26%. Picking the two leaders gives A then X, a route with zero probability. The biggest single cell is B then X at 23%, so that pair gives the highest chance of winning. Summing across alternatives answered a different question at each stop.',
    limit: 'If each correct stop earns its own point and any pair is allowed, A and X earn 0.40 + 0.43 = 0.83 points on average. If the pair must be possible, compare those sums only over valid routes. B and X then lead with 0.76.'
  },
  {
    chapter: 9,
    title: 'Learning from partial membership',
    sections: [
      ['9.1', 444, 'Check why assigning points to their nearest center and moving each center to its group mean both keep the sum of squared distances from increasing.'],
      ['9.2.1', 452, 'Shrink one Gaussian around a single observation while another covers the remaining data. Watch why the likelihood can grow without bound.'],
      ['9.2.2', 455, 'Give each observation a share in each group. Add the shares to get the effective group size, then use them again to update its mean and spread.'],
      ['9.3.2', 463, 'Let all groups share the same shrinking spherical variance. With fixed positive group weights and a unique nearest center, its membership share approaches one.'],
      ['9.3.3', 464, 'Consider two yes-or-no features that are independent inside each group. Mixing groups with different response rates can make the two features move together.'],
      ['9.4', 470, 'Track the gap between log likelihood and its lower bound. The exact E step closes that gap at the current parameters, so raising the bound in the M step cannot lower the likelihood.']
    ],
    lesson: 'gaussian-mixtures',
    question: 'Three packages arrive 1, 4 and 10 minutes late. A two-group Gaussian model gives them probabilities 0.9, 0.7 and 0.4 of belonging to group A. Update A’s share, mean delay and variance for the next round. Would dropping the last package from A make much difference?',
    answer: 'The shares add to 2, so A gets 2/3 of the total weight. Its new mean is (0.9 × 1 + 0.7 × 4 + 0.4 × 10) / 2 = 3.85 minutes. Its weighted mean squared delay is (0.9 + 11.2 + 40) / 2 = 26.05. Subtracting 3.85² gives a variance of 11.2275 square minutes. If we drop just the last contribution, the weighted mean falls to 3.7 / 1.6 ≈ 2.31 minutes. Even a minority share can matter for a long delay.',
    limit: 'These are unconstrained likelihood updates. A group with almost no weight can collapse onto one point. Check effective counts and compare several starting positions with a positive lower bound on variance.'
  },
  {
    chapter: 10,
    title: 'What an approximation forgets',
    sections: [
      ['10.1.1', 484, 'Update one probability factor at a time. Average the log joint over the other factors, exponentiate and normalize to obtain the new factor.'],
      ['10.1.2', 486, 'Fit independent bell curves to a tilted Gaussian cloud. Watch how the direction of the KL divergence changes which spreads the approximation preserves.'],
      ['10.2.4', 503, 'Swap two group names in a mixture. When comparing models by a bound that covers one solution, check how many equally good labelings it leaves out.'],
      ['10.3.2', 508, 'Separate random noise in a new observation from uncertainty in the fitted weights. Only the second contribution depends on the input in this regression model.'],
      ['10.6', 518, 'Look for the adjustable bound on each logistic term. Its quadratic form makes a Gaussian update possible, and tightening each bound improves the approximation objective.'],
      ['10.7', 525, 'Remove one approximate term, put back its exact counterpart and match moments of the result. Removing the old term first prevents counting its evidence twice.']
    ],
    lesson: 'uncertainty',
    question: 'A new measurement equals w₁ + 2w₂ plus independent noise of mean zero and variance 0.36. The fitted weights have means 2 and 1, variances 1 and 0.25, and covariance −0.4. What happens if an approximation keeps both individual weight distributions but treats them as independent?',
    answer: 'Both forecasts center on 2 + 2 × 1 = 4. For the original weights, the variance of the weighted sum is 1 + 2² × 0.25 + 2 × 1 × 2 × (−0.4) = 0.4. Adding the noise gives 0.76. The independence approximation drops the negative cross term, giving 1 + 1 + 0.36 = 2.36. It loses the tendency of a high first weight to coincide with a low second weight.',
    limit: 'Change the input to w₁ − 2w₂ and the cross term becomes positive. Now independence understates the variance. A fitted factorized approximation can also change the individual variances. Check prediction interval coverage for different inputs.'
  },
  {
    chapter: 11,
    title: 'How a sampler spends its time',
    sections: [
      ['11.1.2', 548, 'Draw a proposal curve and scale it until it covers the target everywhere. A loose cover wastes draws, while a missed peak can bias the accepted sample.'],
      ['11.1.4', 552, 'Weight each draw by the target density divided by the proposal density. Check that the proposal can reach every region that contributes to the estimate.'],
      ['11.2.2', 561, 'Compare the chances of proposing a move in both directions. The acceptance rule must correct any imbalance to keep the desired distribution stationary.'],
      ['11.3', 562, 'Resample one variable given the others. In a long tilted cloud, even exact conditional draws may take many turns to travel from one end to the other.'],
      ['11.4', 566, 'Pick a random height under the current density. The horizontal slice at that height defines the allowed positions for the next move.'],
      ['11.5.2', 572, 'Follow a simulated trajectory using gradients and momentum. The final acceptance check corrects energy errors from taking finite numerical steps.']
    ],
    lesson: 'off-policy-evaluation',
    question: 'A sampler should spend three times as long in B as in A. From A it proposes B with probability 0.8. From B it proposes A with probability 0.1. Otherwise it proposes staying put. Which Metropolis–Hastings acceptance probabilities give the desired split, and how can you check them?',
    answer: 'For A to B, multiply the target ratio by the reverse proposal probability divided by the forward one. This gives 3 × 0.1 / 0.8 = 0.375. In reverse, the reciprocal exceeds one, so accept every proposal to A. The actual move probabilities are 0.8 × 0.375 = 0.3 and 0.1 × 1 = 0.1. At the intended split, 0.25 × 0.3 = 0.75 × 0.1 = 0.075 of the total mass moves each way per step.',
    limit: 'Keep the current state in the record after a rejection. Recording only changes would produce alternating A and B, erasing the longer stays in B. Balance alone also cannot rescue a sampler that cannot reach part of its target.'
  },
  {
    chapter: 12,
    title: 'How much variation belongs to noise?',
    sections: [
      ['12.1.2', 583, 'Rebuild a point from a short list of coordinates. The average squared reconstruction error equals the sum of the discarded covariance eigenvalues.'],
      ['12.1.4', 589, 'With more features than examples, form the smaller matrix of dot products between centered examples. Map its nonzero directions back to feature space and normalize.'],
      ['12.2.1', 594, 'Fit a common noise variance using the discarded directions. Subtract this variance from each retained eigenvalue to find how much the hidden factors jointly explain along each retained direction.'],
      ['12.2.4', 603, 'Allow each measured feature to have its own noise variance. This changes which patterns the model must explain through shared hidden factors.'],
      ['12.3', 606, 'Center the matrix of pairwise kernel values on both sides. This performs centering in the transformed space even when its coordinates are unavailable.'],
      ['12.4.1', 611, 'Compare uncorrelated signals with independent sources. Non-Gaussian structure can distinguish rotations that a covariance matrix alone cannot tell apart.']
    ],
    lesson: 'pca-svd',
    question: 'You collect n = 100 observations from four sensors. After centering each sensor, the covariance matrix computed with divisor n has eigenvalues 12, 6, 2 and 1. Keep two directions. How much variation does ordinary PCA retain, and how much does a fitted probabilistic PCA model attribute to its two hidden factors?',
    answer: 'Ordinary PCA keeps (12 + 6) / 21 ≈ 85.7% of observed variation. Probabilistic PCA fits a common noise variance of (2 + 1) / 2 = 1.5 in every direction. Along the retained axes, the two factors therefore supply 12 − 1.5 = 10.5 and 6 − 1.5 = 4.5. Together they account for 15 / 21 ≈ 71.4%. The remaining 6 units are noise spread across all four directions, including the two kept by PCA.',
    limit: 'The shared noise level forces both discarded eigenvalues to 1.5 in the fitted model. If individual sensors have very different measurement errors, examine the residuals by sensor and consider factor analysis with separate noise variances.'
  },
  {
    chapter: 13,
    title: 'What was knowable at the time?',
    sections: [
      ['13.1', 627, 'Write down exactly how much history the next prediction uses. For a discrete chain, every extra remembered step multiplies the number of possible histories.'],
      ['13.2.2', 638, 'Combine evidence up to a given time with evidence from later observations. The result estimates hidden states and neighboring state pairs across a completed sequence.'],
      ['13.2.4', 647, 'Normalize the forward calculation at each step to avoid multiplying tiny numbers. Adding the logs of the successive predictive probabilities recovers the sequence log likelihood.'],
      ['13.2.5', 649, 'For each possible current state, keep the best path score and the previous state that achieved it. Trace back from the best ending to recover a valid whole path.'],
      ['13.3.1', 658, 'Compare a live Kalman estimate with the same estimate revised after later measurements arrive. Track which observations each calculation is allowed to use.'],
      ['13.3.4', 665, 'Carry many candidate states forward and weight them by the observations. Resampling concentrates work on likely states but can leave too few distinct candidates.']
    ],
    lesson: 'forecasting',
    question: 'A shop has a 20% chance of a busy day before opening. The queue is long on 70% of busy days and 10% of quiet days. Tomorrow is busy with probability 0.8 after a busy day and 0.25 after a quiet one. Today’s queue is long. Under this hidden Markov model, how likely is another long queue tomorrow?',
    answer: 'A busy day and a long queue have probability 0.2 × 0.7 = 0.14. A quiet day and a long queue have probability 0.8 × 0.1 = 0.08. Given the queue, today’s busy probability is 0.14 / 0.22 = 7/11. Carry both possible states forward to get 0.8 × 7/11 + 0.25 × 4/11 = 0.6 for a busy tomorrow. The forecast for a long queue is then 0.7 × 0.6 + 0.1 × 0.4 = 0.46.',
    limit: 'Tomorrow’s queue can help reconstruct today’s state in a retrospective report. Using that revised state to recreate today’s forecast leaks future information. Replay each forecast with only the observations available at its decision time.'
  },
  {
    chapter: 14,
    title: 'How models share the work',
    sections: [
      ['14.1', 674, 'Compare competing explanations for the whole dataset. Each model contributes to the prediction according to how probable it is after seeing the data.'],
      ['14.2', 675, 'Expand the squared error of an average of predictors. The cross terms show why models that make the same mistakes gain little from averaging.'],
      ['14.3', 677, 'Follow one missed example through the next training round. Its weight rises relative to correctly classified examples, changing which mistakes matter most.'],
      ['14.3.2', 681, 'Compare exponential and logistic losses on a very confident mistake. Their different growth rates help explain how a mislabeled point can dominate training.'],
      ['14.4', 683, 'Sketch the regions created by successive one-feature splits. Count how many rectangular pieces it takes to approximate a diagonal boundary.'],
      ['14.5.3', 692, 'Follow two different inputs through the same experts. A gating model changes each expert’s share with the input, allowing different specialists to take the lead.']
    ],
    lesson: 'gradient-boosting',
    question: 'In binary AdaBoost, ten equally weighted examples start the first round. The first classifier misses two. The second misses one of those two plus three previously correct examples. Using the rule that multiplies only mistake weights by (1 − e) / e for weighted error e, should the second classifier get a positive vote?',
    answer: 'The first error is 2/10 = 0.2, so each mistake gets a factor of 4. Starting with unit weights, the new total is 2 × 4 + 8 = 16. An old mistake now carries 4/16 and each old success carries 1/16. The second error is (4 + 3) / 16 = 7/16, below one half. Its vote is positive at ln(9/7) ≈ 0.251, much smaller than the first vote of ln(4) ≈ 1.386.',
    limit: 'Counting four misses out of ten ignores the new training weights. A different convention increases mistake weights and decreases correct weights symmetrically. It uses half the log ratio for each vote and gives the same normalized training weights.'
  }
]
