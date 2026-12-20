module.exports = [
  {
    title: 'Finding structure without labels',
    summary: 'When nobody has marked the right answers, what can the data tell us? Group nearby points, compress measurements and decide which surprises deserve a closer look.',
    lessons: [
      {
        id: 'k-means',
        title: 'K-means clustering',
        intro: 'Where would you put two tool stations so that everyone in a workshop has one nearby?',
        story: 'Four workbenches sit at 1, 3, 9 and 11 metres along a wall. Start the stations at 1 and 9. Each serves the two closest benches in this example. The left pair averages 2 and the right pair averages 10. Moving there cuts the sum of squared walks from 0 + 4 + 0 + 4 = 8 to 1 + 1 + 1 + 1 = 4 square metres. Nobody switches stations on the next round.',
        steps: [
          'Choose the number of groups, k, and pick a starting centre for each.',
          'Assign each point to its nearest centre, then move each centre to the average of its assigned points.',
          'Repeat until assignments settle or you reach a limit. Try several starts and compare the final costs.'
        ],
        math: 'J = Σᵢ ‖xᵢ − μᵢ‖². Here xᵢ is point i and μᵢ is the centre assigned to that point. The double bars mean straight-line distance. J adds the squared distances, so one walk of 4 costs as much as four walks of 2.',
        watch: 'A few distant points can pull a centre away from most users. Check the longest walks as well as J. If total walking distance is what matters, try medians along a straight wall. They minimise absolute distance and may choose different locations.',
        lab: 'clustering.html#guide-2',
        task: 'Move Iterations from 1 to 3. Follow the crosses and read Total moved. When the crosses stop, do the groups follow the two curved arms? Go to the next step to test a different rule.',
        hints: ["The median minimizes absolute distance. Check how much the long walk from 9 costs when squared.", "", "Moving toward 9 increases both shorter walks. Compare the sum of all three squared distances."],
        quiz: [
          'Three benches sit at 1, 2 and 9. Which single station has the lowest squared cost?',
          '2, the middle bench',
          '4, the average',
          '6, closer to the lone bench at 9',
          1,
          'At 4 the cost is 9 + 4 + 25 = 38. At 2 it is 50 and at 6 it is 50. The long walk from 9 matters more after squaring.'
        ],
        interview: [
          'A retailer wants customer groups. Training cost falls each time you add a group. How would you choose k?',
          'I would start with the decisions each group supports and the smallest group the team can serve. Adding centres can only improve or preserve the best achievable training cost, so that cost alone will favour too many groups. I would compare several values of k on later customers, check whether memberships stay stable across samples and look at which features dominate distance. If groups will drive offers, I would test whether using them improves outcomes against a simpler policy.'
        ],
        code: `points = [1, 3, 9, 11]
centres = [1, 9]
for _ in range(2):
    groups = [[] for c in centres]
    for x in points:
        j = min(range(len(centres)), key=lambda i: abs(x - centres[i]))
        groups[j].append(x)
    cost = sum((x - c)**2 for c, group in zip(centres, groups) for x in group)
    print(centres, cost)
    centres = [sum(g) / len(g) if g else c for c, g in zip(centres, groups)]`
      },
      {
        id: 'hierarchical-clustering',
        title: 'Hierarchical clustering',
        intro: 'Can the same songs fit into broad playlists and smaller collections inside them?',
        story: 'Four songs have tempos of 60, 62, 69 and 78 beats per minute. The first two merge because they differ by just 2. Their average distance to 69 is (9 + 7) / 2 = 8, less than the gap of 9 between 69 and 78. So 69 joins the slow pair next. Stop here for two playlists, or stop one merge earlier for three.',
        steps: [
          'Start with one group per song and choose a distance, here the absolute difference in tempo.',
          'Merge the two groups with the smallest distance under a chosen rule, called linkage.',
          'Record the merge and its distance. Keep merging to build a tree, then cut it at the level you need.'
        ],
        math: 'Average linkage uses D(A,B) = Σₐ Σᵦ d(a,b) / (|A| × |B|). Take every song a in group A and every song b in group B. Add their distances d and divide by the number of pairs. Single linkage uses the smallest pair distance. Complete linkage uses the largest.',
        watch: 'Early merges cannot be undone later in the same tree. A trail of songs at intermediate tempos can join two distinct styles under single linkage. Compare the groups under average or complete linkage and listen to songs near the joins. Tighter groups may split a genuine gradual transition.',
        lab: 'clustering.html#try-hierarchical',
        task: 'Keep the same dots and set Clusters to 4, then 3, then 2. Look for two groups that become one at each step. Track the positions of the dots because the colours may change. This lab uses average linkage.',
        hints: ["Five is the closest pair, used by single linkage. List every cross-group pair.", "Nine is the farthest pair, used by complete linkage. Use the other three distances too.", ""],
        quiz: [
          'One group contains 1 and 3. Another contains 8 and 10. What is their average-linkage distance?',
          '5',
          '9',
          '7',
          2,
          'The four gaps are 7, 9, 5 and 7. Their average is 28 / 4 = 7. Taking just 5 gives single linkage and taking 9 gives complete linkage.'
        ],
        interview: [
          'Would you use an exact hierarchy to group a million product descriptions?',
          'I would first ask whether users need a nested catalogue or a flat set of categories. A full table of distinct pair distances has nearly 500 billion entries, about 2 terabytes at four bytes each. I would test a hierarchy on a sample and compare it with merging small groups formed in a first pass. That shortcut makes early grouping errors permanent, so I would inspect rare products separately and test how new listings get assigned.'
        ]
      },
      {
        id: 'dbscan',
        title: 'DBSCAN and dense regions',
        intro: 'How can a group follow a winding trail without anyone picking its centre?',
        story: 'Five trail markers sit at 0, 1, 2, 3 and 7 metres. Give each a radius of 1.1 metres and require three markers in reach, counting itself. The markers at 1 and 2 each see three and can extend a group. Those at 0 and 3 see only two but touch a core marker, so they join the edge. The marker at 7 stays unassigned.',
        steps: [
          'Draw a circle of radius ε around each point. A point with at least the required count inside is a core point.',
          'Join core points that lie within each other’s radius. A chain of these links can bend around corners.',
          'Attach nearby non-core points as border points. Mark the rest as noise.'
        ],
        math: 'Nε(x) = {y with d(x,y) ≤ ε}. This is the set of neighbours of x, including x itself. The count |Nε(x)| must reach a minimum m for x to be a core point. A border point can join a group but cannot extend the chain.',
        watch: 'One radius can join two dense groups through a narrow bridge while missing a sparse group elsewhere. Sweep the radius and inspect both the group count and the unassigned fraction. If no useful setting survives small changes, test several density levels or revisit the distance measure.',
        lab: 'clustering.html#guide-4',
        task: 'Set Radius to 0.30, then 0.15, then 0.06. At each setting record Groups and Noise dots. Tap a point on the inside of a bend and see how much of the other arm its circle reaches.',
        hints: ["", "Count the point itself and the two others. Has the required count of four been reached?", "A nearby core point can bring a non-core point into the group."],
        quiz: [
          'A dot has two other dots in reach. One of them is a core point. The required count is four. What is the dot?',
          'A border point',
          'A core point',
          'Noise',
          0,
          'The dot counts itself and two others, giving 3. That falls short of 4. It can still join the group of its core neighbour.'
        ],
        interview: [
          'A map of delivery stops finds one huge city cluster and almost no rural clusters. What would you check?',
          'I would check distance units, repeated scans at the same stop and whether the collection process covers both regions equally. I would plot the distance to the required neighbour in each region and sweep the radius on several weeks of data. If sampling density differs sharply, a method that examines several density levels may help. I would compare the results with real route boundaries and check how many genuine rural stops end up marked as noise.'
        ]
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
