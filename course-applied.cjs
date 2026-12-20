module.exports = [
  {
    title: 'Finding structure without labels',
    summary: 'When nobody has marked the right answers, what can the data tell us? Group nearby points, compress measurements and decide which surprises deserve a closer look.',
    lessons: [
      {
        id:'k-means',title:'K-means clustering',
        intro:'Eight dots, two groups. Which dots belong together?',
        story:'Each number is a sample on the NCI60 map. The diamonds are two starting guesses for where the groups are centered. Every dot joins the closer diamond. Then each diamond moves to the average position of its group. Those two steps make one round.',
        companion:['isl-k-means.html','Trace all three starts in ISL Chapter 10'],
        steps:[
          'Start with 1 and 2. At step 1, sample 1 gets its own group. The other seven join sample 2. At step 2 the second center moves right, toward those seven points.',
          'Pause at step 3. Samples 2 and 8 now switch to the first group. Moving the centers has changed which one is closer. Repeat until no sample wants to switch.',
          'After four rounds, samples 4 and 5 form a pair and the other six stay together. The sum of squared distances is 217.8. Try starting at 1 and 8. That run stops after just one round, with a much larger cost.'
        ],
        math:'For a fixed number of groups K, add the squared distance from each point to its assigned center. In symbols, J = Σᵢ ‖xᵢ − μ(gᵢ)‖². Each assignment minimizes a single term for the current centers. Moving a center to its group mean minimizes the sum for a fixed assignment.',
        watch:'The map uses two rounded principal component scores. It discards much of the original variation. A stable grouping in this view can change with a new start or a different distance. Compare several starts at the same K, inspect group sizes and check stability under resampling.',
        lab:'clustering.html#guide-2',task:'Move Iterations from 1 to 3. Follow the crosses and read Total moved. When they stop, do the groups follow the curved shapes you see?',
        hints:['This start finished faster. Check the sum of squared distances at the end of each run.','','Both runs use two centers, but the assignments differ. Compare the final costs.'],
        quiz:['A run reaches 1,246.5 in one round. Another reaches 217.8 in four. Which is better by the K-means objective?','One round','Four rounds','A tie',1,'At fixed K, smaller total squared distance wins. Speed and fit answer different questions.'],
        interview:['A colleague doubled K and lowered training cost. Is the new grouping more useful?', 'Even a separate center per point can give zero cost. Compare stability, useful group sizes and whether the groups support the intended decision. Plot cost versus K and check a separation measure such as silhouette, which itself depends on the distance and group shape.'],
        code:`from math import dist
points = [(19.68,3.53),(22.91,6.39),(27.24,2.45),(42.48,-9.69),
          (54.98,-5.16),(26.96,6.73),(31.2,3.83),(22.16,10.31)]
centers = points[:2]
for step in range(4):
    labels = [min(range(2),key=lambda j: dist(p,centers[j])) for p in points]
    for j in range(2):
        group = [p for p,g in zip(points,labels) if g == j]
        if group:
            centers[j] = tuple(sum(c)/len(c) for c in zip(*group))
    print(labels, round(sum(dist(p,centers[g])**2 for p,g in zip(points,labels)),1))`
      },
      {
        id:'hierarchical-clustering',title:'Hierarchical clustering',
        intro:'Can we see small groups inside larger ones?',
        story:'Start with one branch per sample. Read from the bottom up. The closest samples join first. Their branch can then join another branch. The dashed line cuts through this history. Count the branches crossing it to find the number of groups.',
        companion:['isl-hierarchical-clustering.html','Inspect the distances behind the same tree'],
        steps:[
          'We now compare the same eight samples using all 6,830 standardized measurements. Samples 1 and 2 meet at distance 77.05. Slide the cut from 77 to 78 to see them become one group.',
          'How far is that pair from sample 3? The two distances are 87.31 and 88.90. Average linkage uses their mean, about 88.10 using the unrounded values. Single uses the smaller distance and Complete the larger.',
          'Keep the cut at 105. Single gives three groups. Average gives five. Complete gives six. Changing the rule rebuilds the tree. Moving the cut simply reads off a different grouping.'
        ],
        math:'For average linkage, add each cross-group distance once and divide by the number of pairs. Two groups of sizes a and b give a × b pairs. The horizontal position only arranges the branches for reading. The vertical height records the distance at a merge.',
        watch:'A chain of close pairs can connect faraway groups under single linkage. Complete linkage is sensitive to one very distant point. Early joins are permanent in this method. Check stability under scaling and resampling before interpreting the tree.',
        lab:'clustering.html#try-hierarchical',task:'Keep the same dots and set Clusters to 4, then 3, then 2. Look for groups that join. Compare the last two groups with K-means on the same dots.',
        hints:['That is single linkage, which uses the closest pair.','That is complete linkage, which uses the farthest pair.',''],
        quiz:['Distances from a new point to two members of a group are 4 and 10. What is the average-linkage distance?','4','10','7',2,'There are two cross-group pairs, so divide 4 + 10 by 2.'],
        interview:['Can you recover a dendrogram from a flat K-means assignment?', 'The assignment has no record of which subgroups merged or their distances. You can cluster the original observations hierarchically, or cluster the centroids as a separate approximation. Neither recovers a unique history from flat labels alone.'],
        code:`# Distances from samples 1 and 2 to sample 3
gaps = [87.3056095865, 88.8953074103]
for height in (min(gaps),sum(gaps)/len(gaps),max(gaps)):
    print(round(height,2))`
      },
      {
        id:'dbscan',title:'DBSCAN and dense regions',
        intro:'Can two nearby samples still be left out of every group?',
        story:'Return to the two-dimensional map. The circle shows the reach of sample 4. Imagine the same circle around every other point. DBSCAN counts who is close enough, including the point itself. Dense neighborhoods can grow into a group. Some points may stay outside.',
        companion:['isl-choosing-a-distance.html','Compare neighbors on the map and in the full data'],
        steps:[
          'Set the minimum to 3 and radius to 14. Samples 4 and 5 see each other and themselves. Two falls short of three. Neither touches a dense neighborhood, so both are noise.',
          'Increase the radius to 18. Sample 4 now reaches 7 as well as 5 and itself. That makes 4 a core point. It connects to the core of the larger group through 7. Sample 5 joins as a border point.',
          'Keep radius 18 and raise the minimum to 4. Sample 4 becomes a border point. A border can join a group but cannot extend it to another point. Sample 5 is noise again.'
        ],
        math:'A point is core if at least minPts points are within distance ε, counting itself. Join core points whose distance is at most ε. Each connected component forms a cluster. A noncore point adjacent to a core is a border point. All other points are noise.',
        watch:'The radius is in map units. Clustering this projection is an illustrative extension of ISL. Distances in the full dataset differ. One radius can bridge distinct groups or erase less dense ones. Noise means unassigned under these settings, not a data error.',
        lab:'clustering.html#guide-4',task:'Try radius 0.30, then 0.15 and 0.06 on the simulated curves. Check Groups and Noise dots. Can a very small radius break one shape into several groups?',
        hints:['','Count the point itself and two others. Has the required count of four been reached?','A nearby core point can bring a noncore point into the group.'],
        quiz:['A point has two other points in reach. One is core. The required count is four. What is the point?','A border point','A core point','Noise',0,'The point counts itself and two others. Three is below the minimum, but a core neighbor lets it join.'],
        interview:['A density method finds one huge group and many isolated points. What would you inspect?', 'Check units, repeated observations, local density and distance concentration. Inspect a plot of distances to the required neighbor and test sensitivity to radius. Where densities vary, compare a hierarchical density method and check whether group boundaries survive new samples.'],
        code:`from math import dist
# Samples 4, 5 and 7 on the map
p = [(42.48,-9.69),(54.98,-5.16),(31.20,3.83)]
for radius in (14,18):
    print(radius, sum(dist(p[0],q)<=radius for q in p))`
      },
      {
        id: 'gaussian-mixtures',
        title: 'Gaussian mixtures and EM',
        intro: 'If two bus routes share a stop, can a waiting time partly fit both routes?',
        story: 'Suppose three quarters of recorded waits come from route A and one quarter from B. Each route has its own bell-shaped curve. At a particular wait the curves have heights 0.10 and 0.30 per minute. Weight them by route frequency and both give 0.075. The model gives each route half the credit for that observation.',
        steps: [
          'Choose how many bell-shaped components to fit. Give each a starting weight, centre and spread.',
          'In the expectation step, divide the credit for every observation among the components according to their weighted curve heights.',
          'In the maximisation step, update the weights, centres and spreads using those credits. Repeat until the fit changes very little.'
        ],
        math: 'For two components, rₐ = wₐ fₐ(x) / [wₐ fₐ(x) + wᵦ fᵦ(x)]. Here x is the wait, w is a component’s share, f is its probability density and rₐ is A’s share of credit. A density is a curve height. Its area over a range gives a probability. For waits of 3 and 7 with A credits of 0.75 and 0.25, A’s updated mean is (3 × 0.75 + 7 × 0.25) / (0.75 + 0.25) = 4.',
        watch: 'A component can collapse around one observation and give it an enormous density. Check for tiny spreads or components with almost no credit. Set a minimum spread and try different starting points. A large minimum can blur a real narrow group.',
        lab: 'clustering.html#guide-1',
        task: 'Set Centers to 2 and tap on either side of a boundary. K-means gives each point just one group. Imagine giving a point near the boundary partial credit for both. The lab shows hard assignments, so use the formula above for each component’s credit.',
        hints: ["The density values match, but the two routes supply different numbers of waits. Multiply by the route shares.", "", "Both routes have positive weight and positive density. Route B must receive some credit."],
        quiz: [
          'At a new wait the two curves have equal positive heights. Route A supplies 80% of the waits. How much credit does A receive?',
          '50%',
          '80%',
          '100%',
          1,
          'The common height cancels. The remaining ratio is 0.8 / (0.8 + 0.2) = 0.8. Equal curve heights leave the original route shares unchanged.'
        ],
        interview: [
          'A mixture fits three components to waiting times. Have you discovered three bus routes?',
          'The components describe a distribution, and one route with rush-hour delays could need several curves. I would compare held-out likelihood across component counts, repeat fits from several starts and check whether the patterns survive a change of week. If waits are strongly skewed, I would try a distribution restricted to positive values. To attach route names I would need independent route records and a check that the inferred memberships match them.'
        ]
      },
      {
        id: 'pca-svd',
        title: 'PCA and singular values',
        intro: 'If two sensors always move together, how many numbers do you really need to store?',
        story: 'Two sensors report (1, 1), (3, 3) and (5, 5). Subtract their average reading (3, 3). All three points now lie on a diagonal through zero. Their signed distances along it are −2√2, 0 and 2√2. Store one distance per reading, the shared direction and the average. You can rebuild every pair exactly.',
        steps: [
          'Subtract the training average from each column. Decide whether the units also need rescaling.',
          'Find the direction with the most spread, then the best remaining direction at right angles to it. These are principal components.',
          'Keep a few directions and project each centred row onto them. Rebuild some rows and examine what was lost.'
        ],
        math: 'The singular value decomposition, or SVD, writes the centred table as X = U Σ Vᵀ. Columns of V give the PCA directions. The diagonal of Σ contains the singular values σⱼ. Columns of U Σ give the projected readings. The variance share of direction j is σⱼ² / Σₖ σₖ², where the denominator adds all squared singular values. The example has singular values 4 and 0, so the first direction keeps 16 / 16 of the variance.',
        watch: 'Large spread can come from units or background noise. A small difference between two sensors might be the very signal that detects a fault. Compare original and compressed inputs on held-out faults. Fit the average, scaling and directions on training rows only.',
        lab: 'pca.html#guide-3',
        task: 'Choose Along and Across for the same points. Compare Kept and Lost. Move to the ring in the next step and rotate the line. Can any one angle keep almost all the spread?',
        hints: ["That is the ratio of the first singular value to their sum. Variance uses their squares.", "You compared the second singular value with the first. The denominator should contain both squared values.", ""],
        quiz: [
          'A centred table has two singular values, 4 and 3. How much variance does the first direction keep?',
          'About 57%',
          '75%',
          '64%',
          2,
          'Square both values first. The first direction contributes 16 out of 16 + 9 = 25, or 64%.'
        ],
        interview: [
          'Two teams fit PCA to the same data. One gets every first-component score with the opposite sign. Is something broken?',
          'An axis can point either way. Flipping both its direction and its scores leaves the reconstructed readings unchanged. I would compare explained variance and reconstruction error, then align signs before comparing scores. If several singular values are nearly tied, I would compare the space their directions span because the individual axes can rotate within it.'
        ]
      },
      {
        id: 'anomaly-detection',
        title: 'Anomaly detection',
        intro: 'A packing line can inspect only 20 boxes per shift. Which boxes deserve a second look?',
        story: 'A normal box weighs about 500 grams. A 530-gram box is 30 grams away from that reference. Rank 1,000 boxes by the size of the gap and inspect the top 20. Eight contain mistakes. An independent audit of the rest finds two more. Inspectors found 8 of 10 mistakes while opening only 2% of boxes in the first pass.',
        steps: [
          'Learn a reference from earlier examples. For a single product, start with the middle weight, or median.',
          'Give each new box a score for how unusual it looks. Choose the review cutoff using a separate batch and the inspection budget.',
          'Check flagged boxes and sample unflagged boxes. Record confirmed mistakes so you can estimate what the rule misses.'
        ],
        math: 'One simple score is s(x) = |x − m|, where x is the box weight and m is the reference median. Larger means more unusual. Precision is the fraction of alarms that are real, 8 / 20 = 40%. Recall is the fraction of all mistakes caught, 8 / 10 = 80%.',
        watch: 'A rare gift pack can be perfectly correct. Inspect false alarms by product type and compare each type with its own usual weight when there is enough history. Auditing only alarms hides misses. If you sample the rest, account for the sampling rate when estimating total misses.',
        lab: 'validation.html#imbalance',
        task: 'Choose Check for cracks. Compare alarm settings 4 and 10 out of 25. Add cracks caught and false alarms to count inspections. Which setting needs less work? This detector learns from labelled examples, but its review budget works like the box example.',
        hints: ["", "One more error was caught. Count how many extra boxes had to be opened to find it.", "Higher recall says more mistakes were found. Inspect the change in the total number of flags."],
        quiz: [
          'A new cutoff flags 40 boxes and catches 9 of the same 10 mistakes. How much extra work buys the extra catch?',
          '20 additional inspections for one more catch',
          'One additional inspection for one more catch',
          'No additional inspections because recall went up',
          0,
          'The inspection count rises from 20 to 40 while true catches rise from 8 to 9. Precision falls to 9 / 40 = 22.5%, even though recall rises to 90%.'
        ],
        interview: [
          'The most unusual boxes all come from a new machine. Should operations stop it?',
          'I would compare its product mix, scale calibration and packaging materials with those of the other machines. I would inspect a random sample from each machine as well as the high-scoring boxes to separate a weight shift from a defect increase. If defects are expensive, I would increase checks temporarily while gathering evidence. Updating the reference immediately could teach the detector to accept a real fault.'
        ]
      }
    ]
  },
  {
    title: 'Making decisions with models',
    summary: 'Forecast demand, rank useful suggestions, test whether a change helped and investigate a model that seems to be getting worse. Each case asks what evidence would change your decision.',
    lessons: [
      {
        id: 'forecasting',
        title: 'Time series forecasting',
        intro: 'On Sunday evening, how many rolls should a bakery plan to sell next Monday?',
        story: 'The last four Mondays sold 30, 35, 33 and 37 rolls. For each of the last three, guess the previous Monday’s sales. The absolute misses are 5, 2 and 4. A second method logged guesses of 32, 34 and 34 before those Mondays. Its misses are 3, 1 and 3. It wins this short trial by about 1.33 rolls per Monday.',
        steps: [
          'Set the forecast time and how far ahead the prediction must reach. Start with a simple comparison such as the same day last week.',
          'Recreate past forecast dates in order. At each date, train only on records that would have been available then and predict the next period.',
          'Compare both methods on the same dates. Keep the latest period untouched until you have chosen the method.'
        ],
        math: 'MAE = Σₜ |yₜ − ŷₜ| / n. For each forecast date t, yₜ is actual sales and ŷₜ is the forecast. Divide the sum of absolute misses by the number of forecasts n. The previous-Monday rule scores 11 / 3 ≈ 3.67 rolls and the second method scores 7 / 3 ≈ 2.33. The difference before rounding is 4 / 3.',
        watch: 'Monday’s actual rainfall is unavailable on Sunday. Rebuild the feature using the weather forecast saved on Sunday. If those snapshots are missing, compare with a model that leaves weather out. Also flag days when bread sold out because recorded sales can understate demand.',
        lab: 'validation.html#leakage',
        task: 'Compare With report and Without report on the same gems. Record the change in accuracy. The report arrives too late, just like Monday’s measured rainfall. The gem lab illustrates that timing mistake. It does not simulate a series of dates.',
        hints: ["A random split can give the model days that were still in the future at the order date.", "", "A one-day forecast has six more days of information than this supplier can use."],
        quiz: [
          'A supplier needs seven days of notice. Which check best matches that decision?',
          'Fit on a random 80% of days and predict the rest.',
          'At each past order date, forecast seven days ahead using only information available then.',
          'Use the previous day’s actual sales to predict tomorrow, then report that error.',
          1,
          'The supplier acts seven days ahead. A one-day check gives the model six extra days of information. A random split can even put future days into training.'
        ],
        interview: [
          'Your forecast wins on average error but the bakery throws away more rolls. What do you change?',
          'I would separate the demand forecast from the order rule and replay both using the same historical order dates. I would estimate the cost of one unsold roll and the lost margin from one unmet sale, allowing for sales hidden by stockouts. If missing a sale costs three times as much as wasting a roll, a simple one-period model with linear costs targets the 75th percentile of demand because 3 / (3 + 1) = 0.75. I would compare realised cost and stockout rates on later dates, including busy holidays.'
        ],
        code: `sales = [30, 35, 33, 37]
logged = [32, 34, 34]
previous = [sales[t - 1] for t in range(1, len(sales))]
for name, guesses in [("Previous Monday", previous), ("Second method", logged)]:
    misses = [abs(y - guess) for y, guess in zip(sales[1:], guesses)]
    print(name, misses, round(sum(misses) / len(misses), 2))`
      },
      {
        id: 'ranking-recommendations',
        title: 'Ranking recommendations',
        intro: 'A reader looking up tennis sees only three suggestions. What makes that short list useful?',
        story: 'Suppose a reader wants the names of sports. The word map returns badminton, tournament and golf in its first three places. Two fit the request. If the reader wanted competitions instead, the very same list would deserve a different score. Decide what counts as useful before measuring a ranking.',
        steps: [
          'Retrieve a manageable set of candidates, for example words with similar embeddings or books enjoyed by similar readers.',
          'Score the candidates for this request, remove unavailable items and sort the rest. Keep the number of suggestions that fit on screen.',
          'Judge the list using independent relevance labels. Check retrieval separately because a ranker cannot rescue a missing candidate.'
        ],
        math: 'Precision@k = h / k, where k is the number shown and h is the number of useful items among them. Here it is 2 / 3 ≈ 67%. Recall@k = h / R, where R is the total number of relevant items in the eligible collection. If five items qualify, recall is 2 / 5 = 40%. Without knowing R, the list alone cannot tell us recall.',
        watch: 'People click high positions more often because they see them first. A model trained on clicks can learn to repeat yesterday’s order. Compare with independent judgements or a small randomised ordering test. Track new items separately because they have had fewer chances to collect clicks.',
        lab: 'embeddings.html#words/tennis',
        task: 'Read the first three words under Closest to tennis. Count only names of sports. Extend to five, where volleyball and Wimbledon appear. How does precision change? This list uses word similarity alone, so it knows nothing about the individual reader.',
        hints: ["Precision at three only counts how many of the first three items are useful. Did that count double?", "Moving an item changes its rank. Was a new useful item actually added to the three?", ""],
        quiz: [
          'A useful result moves from third place to first. The same three suggestions remain. What happens to precision@3?',
          'It doubles.',
          'It increases by one third.',
          'It stays the same.',
          2,
          'The number of useful items in the first three stayed fixed. A measure sensitive to order would tell a different story. For a single relevant result, reciprocal rank rises from 1 / 3 to 1.'
        ],
        interview: [
          'A new recommender improves offline precision but readers save fewer books. How would you investigate?',
          'I would check whether the offline labels measure clicks, purchases or saves, and whether both evaluations include the same readers and available books. I would inspect candidate recall, position effects, repeated titles and the share of recommendations going to new books. I would randomise readers between the two systems and count saves per assigned reader over the same follow-up period. I would also check latency and cancellations before adopting a more expensive ranker.'
        ]
      },
      {
        id: 'causal-experiments',
        title: 'Experiments and causal effects',
        intro: 'A library sends a reminder and more books come back. How many would have come back anyway?',
        story: 'Take 1,000 readers with one overdue book each. Randomly assign 500 to a reminder and 500 to the usual service. Within a week, 130 readers assigned a reminder return their books, compared with 100 in the other group. That is 26% versus 20%. The estimated gain is 6 percentage points, or about 30 extra returns per 500 readers.',
        steps: [
          'Choose who qualifies, the outcome, the follow-up window and the stopping rule before looking at results.',
          'Assign readers at random. Keep each reader in the group they were assigned to, even if the reminder goes unopened.',
          'Compare return rates, report uncertainty and check costs or side effects such as requests to stop reminders.'
        ],
        math: 'Effect estimate Δ = p₁ − p₀. Here p₁ and p₀ are the observed return rates in the reminder and comparison groups. For independent readers, an approximate standard error is √[p₁(1 − p₁) / n₁ + p₀(1 − p₀) / n₀], with n₁ and n₀ the group sizes. It is about 0.0265. A large-sample 95% interval, Δ ± 1.96 standard errors, runs from about 0.8 to 11.2 percentage points.',
        watch: 'People who open a reminder may already be more likely to return a book. Comparing openers with everyone else breaks the random assignment. Estimate the effect of offering reminders first. If messages reach family members in the other group, consider assigning whole households and accounting for the smaller number of independent units.',
        lab: 'validation.html#scaling',
        task: 'Keep the same 200 gems and change Cloudiness scale from 0–1,000 to 0–1 in Raw units. Repeat in Standard units. Which guesses change? Here you can run both rules on every gem. Explain why one reader cannot simultaneously receive and skip the same reminder. That missing comparison motivates a randomised trial.',
        hints: ["", "Six percentage points is the absolute gain. Divide it by the starting rate for a relative gain.", "That is the final rate. Calculate the change first and compare it with the starting rate."],
        quiz: [
          'The return rate rose from 20% to 26%. What is the relative increase?',
          '30%',
          '6%',
          '26%',
          0,
          'The absolute change is 6 percentage points. Divide by the starting rate to get the relative increase, 0.06 / 0.20 = 0.30.'
        ],
        interview: [
          'Only readers who signed up for reminders received them. Can historical data tell us the effect of sending one?',
          'I would first define the eligible readers and compare recipients with similar nonrecipients at the same point in time. Adjustment for earlier return habits can help only where comparable readers exist and the important common causes of signup and return are measured. Unrecorded motivation could still explain the difference, so I would describe that uncertainty explicitly. If permitted, I would randomise reminder timing among consenting readers to estimate the effect of an earlier reminder.'
        ],
        code: `from math import sqrt
p1, p0 = 130 / 500, 100 / 500
effect = p1 - p0
se = sqrt(p1 * (1 - p1) / 500 + p0 * (1 - p0) / 500)
print("Percentage points", round(100 * effect, 1))
print("Approximate 95% interval", [round(100 * (effect + z * se), 1) for z in (-1.96, 1.96)])`
      },
      {
        id: 'deployment-drift',
        title: 'Deployment and model drift',
        intro: 'The error rate almost doubled after launch. Did the model actually get worse at its job?',
        story: 'A sorter misreads 5% of printed labels and 25% of handwritten labels. Last week, 900 printed and 100 handwritten labels produced 45 + 25 = 70 errors. This week, 600 printed and 400 handwritten labels produce 30 + 100 = 130 errors. Overall error rose from 7% to 13%, even though both within-group rates stayed exactly the same.',
        steps: [
          'Before launch, compare the proposed model with the current rule on recent examples. Record their inputs, predictions, costs and errors by group.',
          'Run the new model alongside the old one without acting on its predictions first. Check for missing fields, slow responses and differences between training and live calculations.',
          'Roll out to a small share of traffic with a clear rollback rule. When the true answers arrive, compare like periods and groups before deciding whether to retrain.'
        ],
        math: 'Overall error E = Σᵢ wᵢ eᵢ. For each group i, wᵢ is its fraction of traffic and eᵢ is its error rate. The groups must cover all examples without overlap. Using last week’s mix with this week’s error rates gives 0.9 × 0.05 + 0.1 × 0.25 = 0.07. This separates a change in traffic mix from changes in the measured group rates.',
        watch: 'A change in inputs is a reason to investigate. It may reflect seasonality, a broken data feed or different customers. Check the raw records and wait for equally complete outcomes before comparing error. Even if group rates stay fixed, plan for the extra 60 errors because the workload is real.',
        lab: 'validation.html#imbalance',
        task: 'Choose Check for cracks and set the alarm to 4. Write down missed cracks and false alarms. Select Lock rule and test, then compare both counts on the new batch. Differences between two finite samples can happen by chance. This lab changes the sample without simulating a time trend.',
        hints: ["That rate uses the earlier mix. This time half of all labels are handwritten.", "", "That is the error rate for handwritten labels alone. Include the other half of the traffic."],
        quiz: [
          'Suppose half the labels next week are handwritten. The two error rates stay at 5% and 25%. What overall error should the team plan for?',
          '7%',
          '15%',
          '25%',
          1,
          'Each group supplies half the traffic. The weighted average is 0.5 × 5% + 0.5 × 25% = 15%, or about 150 errors per 1,000 labels.'
        ],
        interview: [
          'A drift alarm fires hours after launch, but verified labels arrive two weeks later. How do you decide whether to roll back?',
          'I would first compare the old and new systems on the same live requests, checking missing inputs, feature units and unexpected changes in routing. If an agreed safety or service limit is breached, I would roll back or route affected cases for review. Otherwise I would hold the rollout at its current size and audit a sample of disagreements while waiting for outcomes. Once labels mature, I would compare costs by group and traffic mix, then choose between fixing the pipeline, adjusting the decision rule and retraining.'
        ]
      }
    ]
  }
]
