module.exports = [
  {
    id: 'retrieval-ranking',
    title: 'Search a marketplace in 180 milliseconds',
    brief: 'Design the first ten search results for a marketplace with 120 million active listings. Traffic peaks at 12,000 searches per second. At least 95% of responses must arrive within 180 ms. Buyers search for everything from exact part numbers to “a quiet fan for a small bedroom”. Stock changes every minute.',
    rounds: [
      {
        question: 'What would you optimize, and how would you tell whether the right items ever reached the ranker?',
        answer: 'I would measure the share of eligible search sessions leading to an attributed purchase within 24 hours that the buyer keeps for at least 14 days after delivery. I would define session boundaries and purchase attribution before training. On a judged query set, I would measure the fraction of relevant items retrieved in the candidate pool, then use NDCG at 10 to reward placing highly relevant results near the top. If a desired part never enters the pool, improving the final ordering cannot recover it.',
        check: 'Separate candidate recall from top-ten quality and name a buyer outcome.'
      },
      {
        question: 'How would you get from 120 million listings to ten? Estimate memory for 384 numbers per item stored at two bytes each.',
        answer: 'I would search an exact-term index and an approximate nearest-neighbor vector index in parallel. Retrieve 200 lexical and 300 semantic matches, merge by listing ID, apply region and inventory rules, then use a cheap model to select 60 for richer scoring. Raw vectors alone take 120 million × 384 × 2 = 92.16 GB in decimal units. Three complete copies require 276.48 GB before graph links, metadata or a rebuild. I would benchmark compression against retrieval recall, especially for rare parts.',
        check: 'Give a plausible retrieval funnel and distinguish raw vector bytes from total serving memory.'
      },
      {
        question: 'One GPU scores 60,000 query–item pairs per second at the intended batch size. How many GPUs would you plan for at 70% utilization?',
        answer: 'At peak, 12,000 × 60 = 720,000 pairs arrive each second. Each GPU has a planning budget of 42,000 pairs per second, so round 17.14 up to 18. A nineteenth lets one fail while preserving that budget. I would load-test realistic query lengths, queueing and fan-out end to end. I would reserve 45 ms for the parallel retrieval stage and 55 ms for final scoring, leaving 80 ms for other work. A missed scoring deadline returns the cheap ranking after a fresh stock check.',
        check: 'Compute 18 GPUs before redundancy and explain a deadline-safe fallback.'
      },
      {
        question: 'Most clicks go to the first few results. How would you avoid training the system to repeat its own choices?',
        answer: 'I would log the candidate set, displayed positions, views, purchases and policy version. An unshown item has an unknown response. Within a small, eligible traffic slice, I would randomize close alternatives and record their selection probabilities. That gives evidence about position effects and some support for evaluating alternative orders. Large inverse-probability weights can make estimates unstable. I would compare weighted results with independent relevance judgments and explicitly flag items with zero exposure.',
        check: 'Identify exposure bias and explain how to collect evidence about overlooked items.'
      },
      {
        question: 'What would earn a launch, and what would trigger rollback tonight?',
        answer: 'First I would replay traffic against a shadow index and compare stock freshness, empty results, latency and recall by query type. Then I would assign buyers consistently to old or new search, ramp in stages and wait for purchase and return labels to mature before declaring a win. I would track exact-part success and new-seller exposure separately. If p95 exceeds 180 ms for two consecutive five-minute peak windows, I would disable the expensive reranker. If retrieval broke, I would restore the previous compatible encoder and index together.',
        check: 'Specify a controlled launch, a measurable stop condition and the component to revert.'
      }
    ],
    twist: 'You can afford only 12 GPUs. The semantic retriever wins on descriptive queries but sometimes buries an exact product code. What changes?',
    defense: 'At 70% utilization the fleet supports 504,000 pairs per second, or 42 per query on average at peak. With one GPU unavailable that falls to 38.5. I would cap the expensive stage at 38 candidates under peak load, preserve exact matches through filtering and use a deterministic exact-code route when the identifier is unambiguous. More budget can go to descriptive queries when queues are short. I would verify code-match recall, buyer outcomes and tail latency by route before making the cap permanent.'
  },
  {
    id: 'delivery-eta',
    title: 'Promise a delivery time customers can trust',
    brief: 'A delivery app handles 3 million accepted orders per day across 120 cities. It gives a customer an arrival time at acceptance and refreshes it during delivery, averaging 12 estimates per order including the first. Peak traffic is 12 times the daily average. The prediction service has a 60 ms p95 budget.',
    rounds: [
      {
        question: 'A minute later than promised costs four times as much as a minute earlier. What should the customer see?',
        answer: 'I would predict remaining minutes given the facts available at each update. If actual time is y and the estimate is q, the cost is 4 × max(y − q, 0) + max(q − y, 0). Minimizing that expected cost targets the conditional 80th percentile because 4 / (4 + 1) = 0.8. I would measure both realized cost and the fraction arriving by the promise. A median forecast remains a useful benchmark for typical duration. The product team should confirm those costs across order types.',
        check: 'Derive the 80th percentile and state which direction of error costs more.'
      },
      {
        question: 'How would you reconstruct training rows if routes change and some orders are canceled?',
        answer: 'I would replay each order at the actual prediction times and join only events received by that instant. A location measured at noon but uploaded five minutes later cannot inform an estimate made one minute past noon. I would split by acceptance date, keep each order’s updates together and allow orders to finish before labeling. Cancellations have no delivery time. I would model cancellation risk separately and clearly state that arrival quantiles are conditional on completion. I would also evaluate initial promises separately so long trips with many updates cannot dominate.',
        check: 'Use information available at prediction time and handle repeated updates and cancellations explicitly.'
      },
      {
        question: 'Choose a first model and explain how it would handle a restaurant that opened yesterday.',
        answer: 'I would start with a route-time estimate plus expected time until pickup, accounting for preparation and driver travel that happen in parallel. If food needs 12 minutes and the driver needs 8 to arrive, pickup can begin around minute 12. Adding a 15-minute trip gives a 27-minute baseline before handoff delays. I would train a quantile tree ensemble on full remaining time using that baseline, live queues and recent traffic. For a new restaurant I would borrow neighborhood and cuisine averages, gradually giving its own completed orders more weight.',
        check: 'Address overlapping stages and give a concrete fallback for sparse history.'
      },
      {
        question: 'Size the prediction path. What happens if live traffic data stops updating?',
        answer: 'The service makes 36 million estimates per day, about 417 per second on average and 5,000 per second at peak. I would precompute route summaries, fetch order and area features in parallel and record the age of every live input. An illustrative 60 ms budget gives 20 ms to feature lookup, 10 ms to model inference and 30 ms to transport, queues and headroom. I would test the full path under rush-hour bursts. When traffic data expires, a model trained with historical speeds and missing-input flags takes over.',
        check: 'Compute peak load and describe a fallback that has been tested with stale inputs.'
      },
      {
        question: 'How would you detect a model that hits 80% overall by disappointing one city and padding another?',
        answer: 'I would compare observed on-time shares and average minutes early or late by city, hour, trip stage and forecast horizon. For two equally sized cities, 65% and 95% average to 80% while both miss the target. I would shadow the model, then randomize by customer if dispatch is unchanged. I would track cancellations, support contacts and large revisions as well as forecast cost. For a sustained breach in a well-sampled city, I would route that city to the previous model and replay its recent feature snapshots.',
        check: 'Check local calibration and customer impact, with a rollback path scoped to the affected city.'
      }
    ],
    twist: 'Dispatch now sends spare drivers to orders predicted to be late. Predicted delays suddenly look too pessimistic. Should you shorten every estimate?',
    defense: 'First I would log the dispatch decision, pre-dispatch prediction and additional resources. Successful rescue makes a correct warning look pessimistic. I would define whether we need the arrival time under the current dispatch policy or the delay without help. Because nearby orders compete for drivers, I would compare dispatch policies across randomized area and time blocks with time for the previous policy’s effects to clear. I would measure all orders in each block, including those that lost access to the spare driver.'
  },
  {
    id: 'parcel-rescue',
    title: 'Choose which missing parcels to rescue',
    brief: 'A carrier handles 2 million parcels a day. Historically 0.15% are confirmed lost by day 30. A specialist can intervene once at a routing checkpoint. The team can investigate 2,000 parcels per day. An investigation costs $5 and preventing a loss saves $120. Successful interventions change the outcome later used for training.',
    rounds: [
      {
        question: 'What decision should the model make, and why might the highest-risk parcel be the wrong choice?',
        answer: 'The historical rate implies about 3,000 losses per day’s shipments, while the team can inspect only 0.1% of parcels. I would estimate how much investigation reduces loss probability for each eligible parcel. Expected net benefit is $120 times that reduction minus $5. The break-even reduction is 5 / 120, about 4.17 percentage points. A destroyed parcel may have high loss risk and little chance of rescue. I would prioritize positive expected benefit up to capacity, allowing for different handling times if those vary.',
        check: 'Distinguish loss risk from preventable loss and compute the break-even risk reduction.'
      },
      {
        question: 'The existing rules always investigate some routes. How can you learn the effect of acting there?',
        answer: 'I would record eligibility, checkpoint features, assignment probabilities, actual action and the later loss outcome for every parcel. A route where everyone was investigated provides no direct evidence of what would happen without it. Where both choices are operationally acceptable, I would randomize investigation offers within route and risk groups, reserving part of the daily capacity for this pilot. Required interventions stay in place. For those routes I would report the lack of a comparison and avoid claiming an effect from extrapolation.',
        check: 'Explain missing counterfactuals, overlap and how a pilot could produce usable comparisons.'
      },
      {
        question: 'How would you train and evaluate the policy with a 30-day label delay?',
        answer: 'I would train only on cohorts that have completed day 30 plus the reporting delay. Pending parcels stay unlabeled. I would begin with treatment and comparison loss rates in broad pilot groups, then compare a model that estimates both rates using shared features. I would score competing policies on later randomized cohorts, honoring the 2,000-case limit each day. The main measure is incremental dollars saved after investigation costs. Precision at capacity measures risk concentration but cannot tell us which losses were prevented.',
        check: 'Use mature labels and evaluate incremental value under the real daily capacity.'
      },
      {
        question: 'A randomized pilot assigns 1,000 eligible parcels to each arm. Losses are 120 with standard handling and 60 with investigation. Is it worth expanding?',
        answer: 'The estimated reduction is 12% − 6% = 6 percentage points. At $120 per loss, that saves $7.20 per case before the $5 fee, or $2.20 net. For 2,000 comparable cases, that projects to $4,400 per day. Assuming independent parcels, the standard error of the rate difference is about 1.27 percentage points. A rough 95% interval runs from 3.5 to 8.5 points, crossing the 4.17-point break-even level. I would extend the pilot and measure benefit in the marginal cases before filling every slot.',
        check: 'Calculate $2.20 net per case and distinguish a positive point estimate from reliable profitability.'
      },
      {
        question: 'How do you keep the queue useful tomorrow morning, a month before the labels arrive?',
        answer: 'I would score parcels at the checkpoint and release cases in batches, reserving capacity for later arrivals using historical traffic. A parcel ID prevents duplicate investigations. I would monitor queue age, expired opportunities, missing scans, completion rates and route mix immediately. After labels mature, I would compare losses and net benefit by assigned group and cohort. I would keep a small randomized comparison where permitted. If scan freshness fails or duplicate actions appear, I would stop automated selection and restore the previous routing rules.',
        check: 'Separate immediate operational checks from delayed outcome monitoring and identify a safe rollback.'
      }
    ],
    twist: 'Three months later, the investigated group loses fewer parcels than the untouched group. A retrained risk model has stopped sending specialists to routes that used to benefit most. What happened?',
    defense: 'The training labels reflect the old intervention policy. Prevented losses appear as safe deliveries, so a model that ignores action can learn that a highly rescuable route needs no help. I would reconstruct assignment and outcome histories, compare randomized groups within each route and check whether capacity displaced other investigations. I would restore the last validated selection policy while estimating loss with and without intervention. Comparing raw outcomes between selected and untouched parcels cannot establish that help caused the difference.'
  }
]
