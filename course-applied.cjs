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
        lab:'clustering.html#guide-2',aim:'Track the centers', task:'Move Iterations from 1 to 3. Follow the crosses and read Total moved. When they stop, do the groups follow the curved shapes you see?',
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
        lab:'clustering.html#try-hierarchical',aim:'Merge two groups', task:'Keep the same dots and set Clusters to 4, then 3, then 2. Look for groups that join. Compare the last two groups with K-means on the same dots.',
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
        lab:'clustering.html#guide-4',aim:'Shrink the radius', task:'Try radius 0.30, then 0.15 and 0.06 on the simulated curves. Check Groups and Noise dots. Can a very small radius break one shape into several groups?',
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
        id:'gaussian-mixtures',title:'Gaussian mixtures and EM',
        intro:'Could the same dot fit two groups? Give each group a share of the dot.',
        story:'Keep just the horizontal position of each of our eight NCI60 samples. Sample 7 sits at 31.2, between two possible group centers. Imagine each group makes a bell shape. At the dashed line, both bells have some height. The higher one gets more say in explaining sample 7.',
        companion:['isl-k-means.html','Compare with one group per dot in ISL Chapter 10'],
        steps:[
          'Start at round 0 with equal shares and centers at 20 and 40. Spread is the standard deviation of each bell. Try 5 and 12 to see what makes the bells overlap.',
          'Return to spread 8. The expectation step gives A about 41% of sample 7 and B the other 59%. Do this for every sample. A gets the equivalent of 4.64 whole samples.',
          'Move to round 1. The maximization step moves A to its weighted average, 24.19, and gives it 4.64 out of 8 shares. Read the heights again. Now A gets 64% of sample 7. Repeat to fit the mixture.'
        ],
        math:'Each curve shows a group’s share times its density. The area under both curves together over an interval is the probability of landing there. At round 0, A’s credit for sample 7 is 0.00936 / (0.00936 + 0.01362) ≈ 0.407. Call each dot’s credit rᵢ. The next center is Σ rᵢxᵢ / Σ rᵢ. Add the logs of the combined heights at all eight dots for the log likelihood. It rises from −31.382 to −30.375 after one round.',
        watch:'This one-dimensional exercise fixes the spread. A full Gaussian mixture can also learn each spread. With too little data a bell can shrink around a single point and inflate the likelihood. Try a minimum spread and repeat from several starts.',
        lab:'clustering.html#guide-1',
        aim:'Cross a boundary', task:'Set Centers to 2. Tap on either side of a boundary and watch the assigned group change. How would the two shares of a mixture change as you crossed the same boundary?',
        hints:['Equal raw heights still need to be multiplied by each group’s share.','','Both groups have positive shares and density here. Some credit must go to B.'],
        quiz:['The two bell heights before weighting are equal and positive. A has 80% of the mixture. What credit does A get for this dot?','50%','80%','100%',1,'The common height cancels. A gets 0.8 / (0.8 + 0.2) = 0.8.'],
        interview:['A two-component Gaussian mixture fits eight observations better than a single Gaussian. Does that prove there are two kinds of samples?','Several bells can approximate a single skewed population. Compare held-out log likelihood across component counts and check stability across starts and sample draws. With just eight points I would treat this as a demonstration. I would need independent evidence to name any groups.'],
        code:`from math import exp
x = [19.68,22.91,27.24,42.48,54.98,26.96,31.20,22.16]
a,b,p = 20,40,0.5
for step in range(3):
    # Common normalizing factors cancel in the ratio.
    left = [p*exp(-0.5*((v-a)/8)**2) for v in x]
    right = [(1-p)*exp(-0.5*((v-b)/8)**2) for v in x]
    r = [l/(l+h) for l,h in zip(left,right)]
    print(step, round(a,2), round(b,2), round(r[6],3))
    a = sum(v*w for v,w in zip(x,r))/sum(r)
    b = sum(v*(1-w) for v,w in zip(x,r))/(len(x)-sum(r))
    p = sum(r)/len(x)`
      },
      {
        id:'pca-svd',title:'PCA and singular values',
        intro:'Can one number stand in for two measurements? Rotate the line to see what gets lost.',
        story:'Each blue dot represents one US state in 1973. Its horizontal and vertical positions show arrest rates for murder and assault, respectively, measured in standard deviations from each column’s average. Imagine sliding every dot to the nearest point on a ruler. Its position on the ruler is the one number you keep.',
        companion:['isl-principal-components.html','Follow California’s projection in ISL Chapter 10'],
        steps:[
          'At 0°, the ruler is horizontal. Keep the first measurement and lose the second. The red dots show where you would rebuild the states using only that score.',
          'Turn to 45°. Most gaps get shorter. Both rates tend to rise together, so their sum tells you more about the pair than their difference does. Try 135° to keep the difference.',
          'Double the vertical scale. Now a vertical mistake costs four times as much in squared distance. Try 67°. Principal component analysis (PCA) finds the direction that minimizes the sum of squared gaps.'
        ],
        math:'At 45° California’s score is (0.278 + 1.263) / √2 ≈ 1.09. Place that distance along the line to recover (0.77, 0.77). Across all 50 states the two standardized columns have correlation 0.802. Their sum divided by √2 has variance (1 + 1 + 2 × 0.802) / 2 = 1.802. That keeps 1.802 / 2 ≈ 90.1% of total variance. For more columns, singular value decomposition (SVD) writes the centered table as UΣVᵀ. V gives the directions, UΣ gives scores and each squared singular value divided by their sum of squares gives the corresponding variance fraction.',
        watch:'A tiny direction might predict your target well. Check held-out prediction error as well as reconstruction. Learn centering, scaling and directions on training rows alone. These historical arrest records reflect enforcement and reporting as well as events.',
        lab:'pca.html#guide-3',
        aim:'Rotate the axis', task:'Choose Along and Across for the same points. Compare Kept and Lost. Move to the ring in the next step. Can any one angle keep almost all the spread?',
        hints:['This divides the first singular value by the sum. Variance uses their squares.','You compared one singular value with the other. Add both squares in the denominator.',''],
        quiz:['A centered table has singular values 4 and 3. What fraction of variance does the first direction keep?','About 57%','75%','64%',2,'The first contributes 16 out of 16 + 9 = 25, or 64%.'],
        interview:['Two teams get opposite signs for every first-component score. Is something broken?','Imagine pointing an arrow in the opposite direction. Flipping both the axis and its scores leaves the rebuilt points unchanged. Compare explained variance and reconstruction errors, then align signs. If several singular values are nearly tied, compare their joint subspace because the axes can rotate within it.'],
        code:`from math import radians, sin, cos
r = 0.8018733117  # correlation across 50 states
for angle,scale in [(45,1),(135,1),(45,2),(67,2)]:
    a = cos(radians(angle))
    b = scale*sin(radians(angle))
    score = a*0.278268 + b*1.262814
    variance = a*a + b*b + 2*r*a*b
    print(angle,scale,round(score,2),round(variance/(1+scale**2),3))`
      },
      {
        id:'anomaly-detection',title:'Anomaly detection',
        intro:'If you only review 20 records, will the most unusual ones reveal the most defaults?',
        story:'Return to the simulated Default data. Hide every fifth card and use the other 8,000 to learn typical balances and incomes. Rank the 2,000 hidden cards without seeing who defaulted. Now uncover the answers. Of 79 defaults, how many did the first 20 reviews find?',
        companion:['isl-decision-thresholds.html','Change the decision threshold in ISL Chapter 4'],
        steps:[
          'Choose Unusual and 20 reviews. A very high or low income can push a card near the front of this queue. The top bar asks how often a review finds a default.',
          'Read the second bar. Only 12 of the 79 defaults appeared in the first 20 reviews. Slide to 30. Ten more reviews find four more defaults.',
          'Return to 20 and choose High balance. The same budget now finds 17. A rule built for one particular outcome can beat a general search for anything rare.'
        ],
        math:'For each column, compute z = (value − training mean) / training standard deviation. Unusual uses √(z_balance² + z_income²). For a card with about $2,344 balance and $51,095 income the two z values are 3.14 and 1.31, giving a distance of about 3.40. High balance uses only z_balance. Among the 20 most unusual cards, precision is 12 / 20 = 60%. Among all defaults, recall is 12 / 79 ≈ 15.2%.',
        watch:'This score ignores correlations. A rare combination can hide near the center. Compare against a simple rule and inspect false alarms. Choosing a rule after seeing these results makes this a validation comparison. Reserve fresh data for a final test.',
        lab:'validation.html#imbalance',
        aim:'Count the alarms', task:'Choose Check for cracks. Compare alarm settings 4 and 10 out of 25. Add cracks caught and false alarms to count reviews. Which setting needs less work?',
        hints:['','Count the ten extra reviews as well as the four new discoveries.','Recall measures which defaults you find. The number of reviews sets the workload.'],
        quiz:['With Unusual, 20 reviews find 12 defaults and 30 find 16. What fraction of the ten extra reviews found defaults?','40%','About 53%','About 20%',0,'The new reviews add 16 − 12 = 4 hits. That is 4 / 10 = 40%. The overall precision at 30 is 16 / 30.'],
        interview:['You can only confirm outcomes on reviewed records. How would you measure recall?','Count confirmed hits in the queue and audit a random sample of the rest. Weight the missed cases by the inverse chance of being audited. Report uncertainty and compare rules at the same review budget. Treating every unreviewed case as a negative would hide exactly the misses you need to estimate.'],
        code:`from math import hypot
balance = (2344 - 832.15338)/481.7276
income = (51095 - 33536.23214)/13363.83778
print(round(hypot(balance,income),2))
# Counts from the two rankings at 20 reviews
for hits in [12,17]:
    print("precision",round(hits/20,3),"recall",round(hits/79,3))`
      }
    ]
  },
  {
    title: 'Making decisions with models',
    summary: 'Forecast demand, rank useful suggestions, test whether a change helped and investigate a model that seems to be getting worse. Each case asks what evidence would change your decision.',
    lessons: [
      {
        id: 'forecasting',
        companion: ['isl-testing-on-future-days.html','Check a baseline on unseen trading days in ISL'],
        title: 'Time series forecasting',
        intro: 'Could you beat a bakery that always orders as many rolls as it sold last Monday?',
        story: 'The last four Mondays sold 30, 35, 33 and 37 rolls. For each of the last three, guess the previous Monday’s sales. The absolute misses are 5, 2 and 4. A second method logged guesses of 32, 34 and 34 before those Mondays. Its misses are 3, 1 and 3. It wins this short trial by about 1.33 rolls per Monday.',
        steps: [
          'Set the forecast time and how far ahead the prediction must reach. Start with a simple comparison such as the same day last week.',
          'Recreate past forecast dates in order. At each date, train only on records that would have been available then and predict the next period.',
          'Compare both methods on the same dates. Keep the latest period untouched until you have chosen the method.'
        ],
        math: 'MAE = Σₜ |yₜ − ŷₜ| / n. For each forecast date t, yₜ is actual sales and ŷₜ is the forecast. Divide the sum of absolute misses by the number of forecasts n. The previous-Monday rule scores 11 / 3 ≈ 3.67 rolls and the second method scores 7 / 3 ≈ 2.33. The difference before rounding is 4 / 3.',
        watch: 'Monday’s actual rainfall is unavailable on Sunday. Rebuild the feature using the weather forecast saved on Sunday. If those snapshots are missing, compare with a model that leaves weather out. Also flag days when bread sold out because recorded sales can understate demand.',
        lab: 'validation.html#leakage',
        aim:'Hide late data', task: 'Compare With report and Without report on the same gems. Record the change in accuracy. The report arrives too late, just like Monday’s measured rainfall. The gem lab illustrates that timing mistake. It does not simulate a series of dates.',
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
        companion: ['isl-choosing-a-distance.html','See why a change of distance can change the closest match'],
        title: 'Ranking recommendations',
        intro: 'A reader looking up tennis sees only three suggestions. What makes that short list useful?',
        story: 'Suppose a reader wants the names of sports. The word map returns badminton, tournament and golf in its first three places. Two fit the request. If the reader wanted competitions instead, the very same list would deserve a different score. Decide what counts as useful before measuring a ranking.',
        steps: [
          'Retrieve a manageable set of candidates, for example words with similar embeddings or books enjoyed by similar readers.',
          'Score the candidates for this request, remove unavailable items and sort the rest. Keep the number of suggestions that fit on screen.',
          'Judge the list using independent relevance labels. Check retrieval separately because a ranker cannot rescue a missing candidate.'
        ],
        math: 'Precision@k = h / k, where k is the number shown and h is the number of useful items among them. Here it is 2 / 3 ≈ 67%. Recall@k = h / R, where R is the total number of relevant items in the eligible collection. In this set of six, three are sports. Recall@3 is 2 / 3. If we instead evaluated a larger collection with five relevant items, recall@3 would be 2 / 5 = 40%. The shortlist alone cannot tell us recall in the whole collection.',
        watch: 'People click high positions more often because they see them first. A model trained on clicks can learn to repeat yesterday’s order. Compare with independent judgements or a small randomised ordering test. Track new items separately because they have had fewer chances to collect clicks.',
        lab: 'embeddings.html#words/tennis',
        aim:'Rank five words', task: 'Scroll to “Closest to tennis”. The list ranks words by how closely their vectors point in the same direction (cosine similarity). Count sports in the top three, then the top five. What fraction are sports each time? This ranking uses no reader history.',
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
        companion: ['isl-confounding.html','See how different customer groups can change a comparison'],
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
        aim:'Change the scale', task: 'Keep the same 200 gems and change Cloudiness scale from 0–1,000 to 0–1 in Raw units. Repeat in Standard units. Which guesses change? Here you can run both rules on every gem. Explain why one reader cannot simultaneously receive and skip the same reminder. That missing comparison motivates a randomised trial.',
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
        companion: ['isl-testing-on-future-days.html','Test on a later year to see how performance changes'],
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
        aim:'Try a fresh batch', task: 'Choose Check for cracks and set the alarm to 4. Write down missed cracks and false alarms. Select Lock rule and test, then compare both counts on the new batch. Differences between two finite samples can happen by chance. This lab changes the sample without simulating a time trend.',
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
