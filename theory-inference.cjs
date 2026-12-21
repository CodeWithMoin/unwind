module.exports={
 'testing-a-claim':[
  'Why does a 5% test stop at 15 wins?',
  'With 20 voters, the number of wins jumps in whole steps. Under an even contest, 15 or more wins occur 2.07% of the time. Lowering the cutoff by one adds all 38,760 ways to get exactly 14 wins. The false alarm rate jumps to 60,460 / 1,048,576 ≈ 5.77%.',
  'The claim we want to rule out includes every win probability p ≤ 0.5. Imagine drawing an independent random number uniformly from 0 to 1 for each voter and counting a win when the number is below p. Raising p can only add wins for the same draws. So the chance of reaching 15 is greatest at p = 0.5 among all probabilities in the claim.',
  'Fifteen is the smallest whole-number cutoff that keeps the risk below 5%. The unused allowance is a consequence of counting votes. If voters influence one another, the independent-draw calculation needs a different model.'
 ],
 'power-and-sample-size':[
  'Where should the next participant go?',
  'Split 800 people between two delivery designs. With a standard deviation of 10 minutes in both groups, a 400–400 split gives a standard error of 0.71 minutes for the difference. A 200–600 split raises it to 0.82 minutes without saving a single observation.',
  'Let n people try the first design and N − n try the second. For independent groups with common variance σ², the difference of means has variance σ²[1/n + 1/(N − n)] = σ²N / [n(N − n)]. The denominator is N²/4 − (n − N/2)². It reaches its maximum at an equal split, making the estimate most precise. With n people per group, the standard error becomes s = σ√(2/n). A two-sided 5% normal test detects differences outside ±1.96s. If the real saving is 2 minutes, the measured saving is approximately normal with mean 2 and standard deviation s. Subtract 2 from both cutoffs and divide by s. The area outside these positions on a standard normal curve gives power. With 393 per group the cutoffs on that curve are roughly −4.76 and −0.84. Nearly all of the 80% detection probability is in the right tail.',
  'If the two standard deviations are σ₁ and σ₂, the variance becomes σ₁²/n + σ₂²/(N − n). Setting its derivative to zero gives n/(N − n) = σ₁/σ₂. With equal costs and twice the variability measured by standard deviation in the first group, put roughly twice as many people there.'
 ],
 'multiple-tests-and-stopping':[
  'Why Holm’s stopping rule protects a family',
  'Order three planned p-values from smallest to largest. For 0.013, 0.022 and 0.040, compare them in order with 0.05/3, 0.05/2 and 0.05. All three pass. Change the middle value to 0.026 and you stop there. Only the first claim passes.',
  'Suppose m₀ of the tested claims really have zero effect. To make even one false rejection, the procedure must reject the first true null it reaches. At that point at least m₀ claims remain, so the cutoff can be at most 0.05/m₀. Each valid true-null p-value has probability at most 0.05/m₀ of falling that low. Adding those m₀ probabilities bounds the chance of any false rejection by 0.05.',
  'This argument allows the metrics to be correlated. It still requires valid p-values for the stated testing plan. Repeatedly checking a fixed-sample test and keeping its smallest p-value can break that requirement before Holm’s procedure even begins. In the voting example, consider all 2²⁰ equally likely sequences under a tie. Test each growing prefix from vote 5 to vote 20 at the one-sided 5% level. Count each sequence only on its first crossing. This flags 103,472 sequences, compared with just 21,700 when checking once at vote 20. Reusing votes makes the checks dependent. Dividing the limit by 16 flags only 5,348 sequences but sacrifices power.'
 ],
 'confounding-and-standardization':[
  'How mixing groups can reverse a comparison',
  'The extra-help team receives 90% hard cases, compared with 10% for usual service. Suppose the extra-help team first handled its own mix at the usual service’s success rates. It would solve 0.9 × 40% + 0.1 × 80% = 44%. That gives us a common reference. In Default, the mix differs too. Of 2,944 students, 424 (14.4%) have a balance of at least $1,500. Only 487 of 7,056 others (6.9%) do. Those high-balance bands have the highest observed default rates in both groups.',
  'Let H and U be observed success rates with help and usual service, and let R be the 44% reference. Insert R into the difference. H − U = (H − R) + (R − U) = (54% − 44%) + (44% − 76%). The first term gives a 10-point improvement within the helped team’s mix. The second gives a 32-point loss from the harder mix, leaving a 22-point deficit overall. For Default use all 10,000 cards as the reference. The $1,500 to under $2,000 band gets weight (361 + 444) / 10,000. It contributes 0.0805 × 63/361 to the student rate and 0.0805 × 114/444 to the other rate. Sum over all five bands to obtain 2.68% versus 3.83%.',
  'In the support example both difficulty groups improve by 10 points, so any shared mix gives the same adjusted difference. If improvement varies by difficulty, the answer depends on whom you intend to serve. Name that population before choosing the weights. The Default comparison changes in size because the differences vary across bands. Even after matching, balances within each band can differ. The adjusted association alone cannot tell us whether becoming a student would change default risk.'
 ],
 'paired-and-clustered-data':[
  'What does pairing remove?',
  'Give a question a score D of +1 when only the new model is correct, −1 when only the old model is correct and 0 when both agree. The 100 questions give an average score of 0.08. Squaring D erases the direction and leaves a 1 on each of the 12 disagreements.',
  'Variance equals the mean square minus the squared mean. Substituting the observed proportions gives 0.12 − 0.08² = 0.1136. For 100 independent questions, the estimated standard error of the average difference is √(0.1136/100) ≈ 0.034. With 20 fixes and 12 losses the same calculation uses 0.32 in place of 0.12, raising the estimated standard error to 0.056. Treating the accuracies as independent would give √[(0.88 × 0.12 + 0.80 × 0.20)/100] ≈ 0.052.',
  'Pairing helps here because the models tend to succeed on the same questions. If their successes were negatively correlated, ignoring pairing could make the uncertainty look too small. If an author supplies many related questions, keep those paired questions together when resampling authors. In a block of ten questions there are ten variance terms and 90 ordered covariance terms. With a common within-author correlation ρ, variance grows by 1 + 9ρ compared with independent questions. Standard error grows by √(1 + 9ρ).'
 ],
 'censoring-and-survival':[
  'Read average subscription time from the curve',
  'A subscriber who leaves on day 2 contributes two active days to the first week. A subscriber who stays for a year contributes seven. Capping everyone at seven lets the team compare the first week without guessing how long the longest subscriptions will last.',
  'Let T be time to cancellation. The area under a line that equals 1 while T exceeds the current time and 0 afterward, from day 0 to 7, is min(T, 7). Averaging those lines gives the survival probability at each time. Integrating the estimated survival curve therefore gives 2 × 1 + 2 × 4/5 + 2 × 8/15 + 1 × 4/15 = 74/15 ≈ 4.93 active days.',
  'Losing contact on day 3 changes who is observed at the next cancellation. It leaves the estimated curve level on days 2 through 4. If tracking stops for everyone by day 5, extending that last level to day 7 would impose an unsupported assumption about the missing days.'
 ],
 'ranking-recommendations':[
  'Why moving a result up can matter',
  'Keep only the three suggestions badminton, tournament and golf. A reader wants sports. Moving golf ahead of tournament leaves two useful items in three places. To reward finding them sooner, give each useful result at position j a weight wⱼ = 1 / log₂(j + 1), using a base-two logarithm.',
  'The first three weights are 1, about 0.631 and 0.5. The original order earns 1 + 0.5 = 1.5. Swapping positions 2 and 3 gains 0.631 − 0.5. In general, moving a useful item above an irrelevant one gains the earlier weight minus the later weight. Repeating such swaps gives the best ordering. Dividing by that ideal score gives a normalized discounted cumulative gain of 1.5 / 1.631 ≈ 0.920 for the original list.',
  'The ideal here is restricted to these three candidates. If a larger eligible collection includes three useful sports, its ideal top three score is about 2.131. Always state which collection defines the denominator. With no relevant candidates, the ideal score is zero and you need an explicit reporting convention.'
 ],
 'causal-experiments':[
  'Why random assignment supplies a comparison',
  'Imagine two possible outcomes for each library reader. Yᵢ(1) says whether reader i would return a book if assigned a reminder. Yᵢ(0) says whether the same reader would return it under usual service. Only one outcome is observed for each person.',
  'Let Aᵢ be 1 for assignment to the reminder group and 0 otherwise. With exactly 500 of 1,000 readers chosen uniformly, the expected value of Aᵢ is 1/2. Averaged over assignments, the reminder return rate Σᵢ AᵢYᵢ(1)/500 therefore equals Σᵢ Yᵢ(1)/1,000 in expectation. The same calculation for usual service uses 1 − Aᵢ. Subtracting gives the average effect of assignment across all 1,000 readers.',
  'This argument assumes each reader’s outcome depends only on their own assignment. A reminder that prompts a whole family to return books can also change outcomes in the comparison group. Assigning entire households together lets the experiment address a household-level policy. In the illustration, reminding everyone gets three returns and reminding nobody gets one. That is (3 − 1) / 4 = 50 percentage points. With sharing and individual assignment the six differences for AB, AC, AD, BC, BD and CD are 100, 50, −50, 50, −50 and 0 points. Their mean is 100/6 ≈ 16.7 points. Assigning one household at random gives just AB or CD, averaging (100 + 0) / 2 = 50 points.'
 ],
 'deployment-drift':[
  'How much room should the team leave?',
  'Suppose the sorting team can correct 100 mistakes per 1,000 labels. Let h be the handwritten share. At the usual error rates the expected mistake count is 1,000 × [0.05(1 − h) + 0.25h] = 50 + 200h. At 25% handwritten labels, the expected workload already fills every slot.',
  'Even with a fixed mix, the actual count fluctuates. For a single label with error probability p, its error indicator has variance p(1 − p). Assuming independent errors, 600 printed and 400 handwritten labels give a total variance of 600 × 0.05 × 0.95 + 400 × 0.25 × 0.75 = 103.5. The expected count is 130 and the standard deviation is about 10.2 mistakes. To get the full distribution, pair every possible printed error count with every handwritten count. Multiply their binomial probabilities, then add those products for pairs that exceed capacity. Exactly 150 mistakes still fit in 150 slots.',
  'A shared scanner fault can make many errors arrive together. Suppose all g labels in a batch share one error indicator. There are 1/g as many independent indicators, but each has g times the impact. This multiplies variance by g²/g = g and standard deviation by √g. The calculation that treats all labels as independent can understate the risk of overflow. Compare whole shifts and measure how often their counts exceed capacity before choosing a staffing buffer.'
 ],
 'off-policy-evaluation':[
  'Why a rare exposure creates noisy estimates',
  'Imagine a fresh trial in which every fan independently gets the tutorial with probability p. A fan shown the tutorial clicks with probability q. One fan’s weighted contribution Z is 1/p if shown the tutorial and clicked, and zero otherwise. At p = 0.2 a single click contributes 5.',
  'Random exposure makes the chance of a recorded tutorial click pq. Multiplying outcomes by their probabilities gives E[Z] = pq × (1/p) = q and E[Z²] = pq × (1/p²) = q/p. Thus Var(Z) = q/p − q². For q = 0.1 the variance is 0.49 at 20% exposure and 0.09 at full exposure. The average stays the same while the noise grows.',
  'At zero exposure there is no recorded signal about fan clicks. Even before reaching zero, a weight cap changes the estimate. Capping the weight of 5 at 3 makes the expected contribution 0.2 × 0.1 × 3 = 0.06 instead of 0.10. Check that bias before trusting a smoother estimate.'
 ],
 'treatment-uplift':[
  'How many mornings did the van actually save?',
  'Take the school shortage rates of 40% without a van and 24% with one as population rates for this thought experiment. Some mornings might have a shortage either way. Others might benefit from the van, and a delayed or disruptive delivery might even cause a shortage.',
  'Let b be the fraction of mornings with shortages under both decisions. The fraction helped is 0.40 − b and the fraction harmed is 0.24 − b. Subtraction cancels b, leaving the measured net benefit of 0.16. Since b can range from 0 to 0.24, the fraction helped could be anywhere from 16% to 40%.',
  'If delivery can never cause a shortage, the harmed fraction must be zero. Then b = 0.24 and exactly 16% benefit under these assumed rates. Random assignment alone cannot establish that extra assumption because each morning reveals only one of the two possible outcomes.'
 ]
}
