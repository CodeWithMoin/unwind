// Each proof keeps its technical argument in the static page. The extra steps
// connect that argument to measurements from the same lesson.
const {ads}=require('../examples/mini-regression.cjs').data
const classifier=require('../examples/mini-classification.cjs').data
const marginFit=require('../isl/isl-9.cjs').lessons[1].run(2,1)
const hitters=require('../isl/isl-6.cjs').lessons[2].run(0,1)
const groups=require('../examples/mini-groups.cjs').data
const foundation=require('../examples/mini-foundations.cjs').data
module.exports={
 'treatment-uplift':{
  data:null,
  steps:[
   ["Imagine 100 school mornings. Without a van, 40 would run short. With one, 24 would. Could some mornings run short either way? Slide those two sets over each other.",
    "Name the four possible outcomes","Short either way",0,24,1,0,12,"Overlap twelve"],
   ["Keep both rates fixed. Count the mornings the van saves and the ones it makes worse. Can more than 16 mornings benefit if the net gain stays 16?",
    "Find every possible amount of overlap","Short either way",0,24,1,24,0,"Remove overlap"],
   ["Suppose someone promises the van can never cause a shortage. How much does that assumption narrow the answer? Allow some harm and compare the range.",
    "Separate evidence from an assumption","Most mornings harmed",0,24,1,24,0,"Assume no harm"]
  ]
 },
 'off-policy-evaluation':{
  data:null,
  steps:[
   ["Zoom in on the 100 concert fans. This time, decide independently for each fan whether to show the tutorial. Assume 10% would click if shown. What does one recorded click represent?",
    "Weight a rare observation","Chance of showing tutorial",0,100,1,100,20,"Show to one in five"],
   ["Repeat that trial many times. Sometimes you record zero clicks even when fans are interested. How often does this happen as you lower the chance of showing the tutorial?",
    "Recover the mean and calculate the variance","Chance of showing tutorial",1,100,1,80,5,"Try 5%"],
   ["Go back to 20% exposure. The usual weight is five. Put a limit on how much one click counts. Can a less variable estimate also be less accurate on average?",
    "Calculate bias and mean squared error","Maximum weight",1,5,0.1,5,3,"Cap at three"]
  ]
 },
 'deployment-drift':{
  data:null,
  steps:[
   ["A team can fix 100 misread labels per shift. Errors occur on 5% of printed labels and 25% of handwritten ones. What mix fills every slot on average?",
    "Separate a change in traffic from a change in performance","Handwritten share",0,100,1,10,25,"Try 25%"],
   ["This week, 40% of labels are handwritten. Expect 130 mistakes. Would 130 correction slots cover most shifts? Move capacity and watch which shifts still overflow.",
    "Combine two sources of variation","Correction slots",90,180,10,130,150,"Allow 150"],
   ["Now the scanner sometimes misreads a whole batch. The error rate for each type stays the same. Does a 20-slot buffer still protect us?",
    "Calculate the cost of shared errors","Labels per batch",0,4,1,0,4,"Try batches of 20"]
  ]
 },
 'causal-experiments':{
  data:null,
  steps:[
   ["Shrink the library to four readers. A always returns the book. B and C return it only with a reminder. D never does. Remind two people and see which outcomes you would actually observe.",
    "Why each person has one missing outcome","Reminded pair",0,5,1,0,3,"Remind B and C"],
   ["Every pair has the same chance of being chosen. Step through all six possible trials. Is any one estimate guaranteed to equal the effect of reminding everyone?",
    "Average over randomized assignments","Trials included",1,6,1,1,6,"Average all six"],
   ["A and B live together. So do C and D. Now B and C also act on a housemate’s reminder. What happens if we assign whole households instead of people?",
    "Work through the spillover calculation","Experiment design",0,2,1,0,2,"Assign households"]
  ]
 },
 'ranking-recommendations':{
  data:require('../examples/mini-applied.cjs').data.top,
  steps:[
   ["Someone searches for tennis and wants sports. Move golf to a different position in the first three results. Does the share of useful results change?",
    "Value earlier results more","Place golf",1,3,1,3,2,"Move to second"],
   ["Now move tournament, the one result our reader would skip. A useful result earns 1 point in first place, about 0.63 in second and 0.5 in third. Which list earns the most?",
    "Calculate the gain from one swap","Place tournament",1,3,1,1,3,"Move to third"],
   ["Restore the original first three. Expand the collection we can choose from. How much better could an ideal top three be if volleyball were also available?",
    "Choose the right denominator","Eligible words",3,6,1,3,6,"All six"]
  ]
 },
 'forecasting':{
  data:require('../isl/isl-1.cjs').lessons[4].run(0,252).actualUp.map(Number),
  steps:[
   ["Start at 37 rolls. Imagine that each Monday, demand independently rises or falls by four with equal chances. Follow the branches. What sales counts can four Mondays lead to?",
    "Why the forecast stays put","Mondays ahead",1,6,1,1,4,"Look four ahead"],
   ["Compare two stories. In one, each change carries over. In the other, every week starts fresh at 37 before it rises or falls by four. Does forecasting further ahead always get harder?",
    "Add up the uncertainty of independent changes","Mondays ahead",1,9,1,1,4,"Compare at four"],
   ["Test a similar idea on Smarket. How many Up days will we see in the next few trading days? Compare the errors predicted by a fair-coin model with what actually happened in 2005.",
    "Check the rule on 243 overlapping windows","Trading days ahead",1,10,1,1,10,"Look ten ahead"]
  ]
 },
 'censoring-and-survival':{
  data:require('../examples/mini-stat.cjs').data.followup,
  steps:[
   ["Start with one subscription whose ending we know. Count only the time active in the first week. What happens to that total if the person cancels on day ten?",
    "Cap each duration at the chosen horizon","Cancellation day",1,12,1,2,10,"Cancel on day 10"],
   ["Return to the five subscriptions. Sweep from day zero to seven. A full day at 80% retention contributes 0.8 days to the estimated average. Can you see where each piece comes from?",
    "Add the area under the survival curve","Count through day",0,7,0.1,0,7,"Count the week"],
   ["Imagine tracking stopped for everyone on day five. We still want a seven-day average. Which part of the answer would we have to guess?",
    "Recognize unsupported extrapolation","Follow-up ends on day",1,7,1,7,5,"Stop on day 5"]
  ]
 },
 'paired-and-clustered-data':{
  data:null,
  steps:[
   ["Keep the old score at 80 and the new score at 88. A mistake introduced by the new model costs one correct answer. How many old mistakes must it fix to stay eight ahead?",
    "Cancel the ties to find the gain","New mistakes",0,12,1,0,2,"Try two mistakes"],
   ["Compare two ways to gain eight answers. Fix ten and lose two, or fix twenty and lose twelve. Which pattern would be more surprising in an even contest?",
    "Calculate the spread of paired changes","New mistakes",0,12,1,2,12,"Twenty fixes"],
   ["Return to ten fixes and two new mistakes. Suppose ten authors each wrote ten questions. If the model tends to improve on one author’s questions together, how much information do we have?",
    "Account for shared authors","Within-author correlation",0,1,0.01,0,0.2,"Try 0.20"]
  ]
 },
 'confounding-and-standardization':{
  data:require("../isl/isl-4.cjs").lessons[1].run(1500,30).strata,
  steps:[
   ["Try the same comparison on ISL’s simulated credit cards. Overall, 4.31% of students defaulted, versus 2.92% of others. Does that ordering hold within a balance band?",
    "Why the overall rates tell a different story","Balance band",0,4,1,0,3,"See $1,500 to $2,000"],
   ["Give the two groups increasingly similar balance distributions. Start with their actual mixes and move both toward the mix of all 10,000 cards. Watch when the comparison flips.",
    "Calculate both rates using one shared mix","Progress toward shared mix",0,100,1,0,100,"Match the mixes"],
   ["Keep balance bands matched. What if we serve more high-balance cardholders? Slide from the mix of nonstudents to the mix of students. Do the rates or the ordering change?",
    "What standardization can and cannot establish","Weight on student mix",0,100,1,0,100,"Use student mix"]
  ]
 },
 'multiple-tests-and-stopping':{
  data:null,
  steps:[
   ["A team tests three improvements, smallest p-value first. Holm’s rule stops at the first miss. Raise the middle p-value. Why does the last decision also change?",
    "Follow Holm’s rule in order","Second p-value",0.014,0.039,0.001,0.022,0.026,"Try 0.026"],
   ["What if some changes really help? Choose how many of the three claims have zero effect. Find the latest position where the first false alarm could start.",
    "Bound the chance of any false rejection","Claims with zero effect",1,3,1,1,3,"Three nulls"],
   ["Return to the 20 voters. If the team can declare victory early, how often would a tied contest produce a false headline? Add earlier looks at the same growing vote count.",
    "Count overlapping looks exactly","Number of looks",1,16,1,1,16,"Check after every vote from 5"]
  ]
 },
 'power-and-sample-size':{
  data:null,
  steps:[
   ["You have 800 people to compare delivery times. Move people between two designs. With the same 10-minute spread in each group, which split gives the most precise comparison?",
    "Add uncertainty from both groups","People in A",50,750,5,200,400,"Split evenly"],
   ["Keep groups equal. Assume the new design saves two minutes. Which studies would detect the change? Watch the curve narrow and the two cutoffs move as you add people.",
    "From a balanced split to power","People per group",100,800,1,200,393,"Plan for 80%"],
   ["The standard deviation is now 20 minutes in A and 10 in B. Would you still split evenly? Try allocating twice as many participants to the noisier group.",
    "Optimize with different group spreads","People in A",100,700,1,400,533,"Try 533 in A"]
  ]
 },
 'testing-a-claim':{
  data:require("../examples/mini-stat.cjs").calculate({}).fair(20,15,false).rows.map(r=>r.count),
  steps:[
   ["In a tied contest, count every way the new result could get at least 15 of 20 votes. Lower the cutoff by one vote. Why does the chance of a false alarm more than double?",
    "Count the extra ways to win","Minimum votes",12,17,1,15,14,"Include 14"],
   ["What if the new result is worse than a tie? Freeze one set of 20 random numbers, one per voter. A voter picks the new result when their number falls below its win chance.",
    "Why testing at a tie covers worse results","True win chance",0,50,1,25,50,"Raise to a tie"],
   ["Before inviting voters, set a false alarm limit. Which cutoff comes closest without going over? Compare the chance of detecting a real improvement if the new result wins 70% of the time.",
    "Why some of the allowance goes unused","False alarm limit (%)",0.5,15,0.1,1,5,"Allow 5%"]
  ]
 },
 'uncertainty':{
  data:foundation.scores,
  steps:[
   ["The rule got 112 of 252 days right. Draw from those results with replacement. Watch the number right spread out as you draw more days. Does the fraction right also spread out?",
    "Add up independent outcomes","Days drawn",1,12,1,1,9,"Draw nine"],
   ["Hold accuracy at 44.44%. How many independent days would cut the standard error in half? Compare the interval for 252 days with a bigger or smaller study.",
    "Why precision improves with the square root of sample size","Independent days",63,2016,9,252,1008,"Four times as many"],
   ["Return to 252 days. Suppose every pair of results tends to move together a little. How many independent results would give the same precision?",
    "Count all the pairs sharing noise","Correlation per pair",0,0.1,0.001,0,0.01,"Try 0.01"]
  ]
 },
 'gradients':{
  data:require("../examples/mini-math.cjs").data.ad,
  steps:[
   ["Market 171 sold 8,400 units. Follow one change through the model. If the TV weight rises by 0.01, how many more sales does the model predict?",
    "Expand the squared miss","Change in weight",-0.1,0.3,0.001,0,0.01,"Add 0.01"],
   ["Take two points on the loss curve. Divide the change in loss by the gap between their weights. Bring the points closer. Where does that slope settle?",
    "Get the derivative from a shrinking gap","Gap between weights",0.001,0.4,0.001,0.4,0.01,"Try a 0.01 gap"],
   ["Start at the same weight, 0.46. Subtract the slope (−10) times a learning rate. A rate of 0.02 adds 0.20 and hits the bottom. What if we go past it?",
    "Find where improvement stops","Learning rate",0,0.05,0.001,0,0.03,"Cross the bottom"]
  ]
 },
 'likelihood':{
  data:foundation.days.slice(0,4),
  steps:[
   ["Start with three Down days. Choose a daily chance of Down. How often would independent days with that chance produce the sequence you actually saw?",
    "From a sequence to a log likelihood","Assumed chance of Down",0,100,1,50,100,"Best fit for DDD"],
   ["Day four went Up. A model that says Down is certain now gives the whole sequence zero chance. Can you find the new peak?",
    "Solve for the best fitting probability","Assumed chance of Down",0,100,1,100,75,"Find the peak"],
   ["Go back to day three. Give each direction some starting votes before adding the three Downs. Compare the peak with the average over all plausible chances of Down.",
    "Why the peak and the next forecast differ","Starting votes each way",1,20,1,10,2,"Two each way"]
  ]
 },
 'distributions':{
  data:null,
  steps:[
   ["Smarket began 2005 with three Down days. Under a 50/50 model with independent days, find that sequence. Compare it with the ways to get exactly two Down days.",
    "Why three paths count for two Downs","Down days wanted",0,3,1,3,2,"Find two"],
   ["Keep looking for exactly two Downs. What if the chance of Down is the same every day but differs from 50%? Move the common Down probability and watch all eight paths get new weights.",
    "Count the paths without counting any twice","Daily Down chance",0,100,1,50,70,"Try 70%"],
   ["Return to a 50/50 chance each day. Sometimes one coin flip decides all three days. Other times we flip independently. Watch which counts become more likely as the days move together.",
    "Same average, different distribution","Chance of one shared flip",0,100,1,0,100,"Always share"]
  ]
 },
 'vectors':{
  data:require('../examples/mini-math.cjs').data.weights,
  steps:[
   ["Give market 171 an extra $10,000 for TV. The prediction rises by 460 sales. How much radio spending would you remove to cancel that rise in the model?",
    "Calculate the exchange rate","Radio cut",0,5000,50,0,2450,"Balance the two"],
   ["Now change TV and let the model adjust radio automatically. The budget change points across the weights at a right angle. Why does that leave predicted sales alone?",
    "Why a zero dot product keeps the prediction fixed","Extra TV budget",0,40000,500,0,30000,"Add $30,000"],
   ["Imagine every training market had equal budgets for TV and radio. Change one weight and let the other absorb the difference. Which prediction changes when the two budgets differ?",
    "Why duplicate inputs hide individual weights","TV weight",0,2.34,0.01,0.46,1.88,"Swap weights"]
  ]
 },
 'anomaly-detection':{
  data:require('./proof-audit.cjs'),
  steps:[
   ["The first 20 reviews found 12 defaults. Hide the answers for the other 1,980 cards. Choose a random audit size. If you find six defaults in that audit, how many might the original rule have missed?",
    "Define who gets a chance to be audited","Cards audited",99,990,99,99,198,"Check 10%"],
   ["Fix the audit at 198 cards. Each default you find represents about ten misses in the whole unseen group. How sure can you be about the total, especially if you find none?",
    "How to get a range for the missed count","Defaults in the audit",0,20,1,0,6,"Find six"],
   ["Reveal the hidden labels. The original rule missed 67. Imagine repeating the audit many times. How often would you see six defaults? Compare the estimated recall with the real one.",
    "Why average recall can still be biased","Audit result",0,20,1,1,6,"Try six"]
  ]
 },
 'pca-svd':{
  data:require('../../../pca-rates.json'),
  steps:[
   ["Place 50 states on a number line. Start with their horizontal positions, then turn the ruler. How much of the original spread can those 50 numbers keep?",
    "Get a variance from the projected scores","Ruler direction",0,180,1,0,45,"Try 45°"],
   ["What makes 45° special? Multiply a unit direction by the covariance matrix. The red result usually turns away from blue. Look for two directions where it stays on the same line.",
    "Why the winning direction is an eigenvector","Direction",0,180,1,0,45,"Align at 45°"],
   ["Try reading a principal axis backwards. California gets the opposite score. Does that change the point you reconstruct? Compare the long axis (PC1) and the short one (PC2).",
    "Get singular values from the same scores","Read the axis",0,3,1,0,1,"Reverse PC1"]
  ]
 },
 'gaussian-mixtures':{
  data:groups.points.map(row=>row[0]),
  steps:[
   ["Try dividing sample 7 between the two bells. The real log likelihood stays fixed. Your split gives a score that can approach it from below. Which share closes the gap?",
    "How the gap measures disagreement with the model","Credit given to A",0,100,0.1,0,40.7,"Use exact share"],
   ["Give all eight samples their best shares. Hold those shares still while you move the centers and group sizes toward their new values. Can the real score drop below its starting value here?",
    "Why an EM step cannot hurt the training fit","Progress toward the update",0,100,1,0,100,"Finish update"],
   ["What if we let one bell get arbitrarily narrow? Center it on sample 7 and shrink its spread. Watch that one sample lift the total score even as the bell loses contact with the others.",
    "The danger of a collapsing component","Tenfold reductions in spread",0,6,1,0,4,"Shrink 10,000×"]
  ]
 },
 'dbscan':{
  data:require('../../../nci60-map.json'),
  steps:[
   ["Give sample 4 a circle of reach. It already counts itself. Which two other samples does it need to reach to become a core point when the minimum is three?",
    "Identify the neighbors of 4 and 5","Radius",12,20,0.01,14,18,"Try 18"],
   ["Keep radius 18. Start at 7. Can the group reach 5 through 4? Raise the minimum count from three to four. Distances stay fixed. Who loses permission to pass the connection on?",
    "Trace the path through sample 4","Minimum count",2,8,1,3,4,"Require four"],
   ["Use all 64 samples in the same projection. Now 61 touches two separate groups. Which one gets it? Change the order in which the algorithm visits samples.",
    "Why a border can belong to either group","Visit order",0,1,1,0,1,"Reverse order"]
  ]
 },
 'hierarchical-clustering':{
  data:groups.distances.slice(0,3).map(row=>row.slice(3)),
  steps:[
   ["Samples 1 and 2 have joined. Sample 3 joins them next. As the group grows, find its average distance to sample 4. Does adding a member always push the average up?",
    "Read the distances from the full profiles","Group members",1,3,1,1,3,"Include 1, 2, 3"],
   ["Let the other side grow too. Each cell is one distance across the two groups. How much of the total should come from the branch containing samples 1 and 2?",
    "Count every cross-group pair","Samples on the other side",1,5,1,1,4,"Try four"],
   ["Return to sample 4 alone. What goes wrong if we give each branch half the vote? Move a horizontal cut. Notice when one calculation joins sample 4 and the other waits.",
    "Compare one vote per sample with one per branch","Cut height",99,104,0.01,99,101,"Cut at 101"]
  ]
 },
 'randomized-experiments':{
  data:null,
  steps:[
   ["Only 900 of the 1,100 new-page visitors appear in the report. Follow the missing 200 back into the total. How many clicks among them would make the original 10% claim accurate?",
    "Reconstruct the corrected rates","Clicks among the missing 200",0,200,1,0,9,"Recover 9 clicks"],
   ["Use the nine recovered clicks. The new page leads by one percentage point. Does that rule out a loss? Keep the rates fixed and imagine a larger experiment with independent visitors.",
    "Add the two sources of sampling variation","Visitors per page",1100,22000,1100,1100,11000,"Try 11,000 each"],
   ["Keep 11,000 visitors on each page. Now randomize entire five-person households. When members click alike, how much evidence do we actually have?",
    "Why clustering widens the interval","Within-household correlation",0,1,0.01,0,0.5,"Try 0.50"]
  ]
 },
 'probability-calibration':{
  data:null,
  steps:[
   ["Imagine cards that default 60% of the time. Report one probability for all of them. Do you get a better score by rounding up to sound more confident?",
    "Why a Brier score rewards honesty","Reported risk",0,100,1,60,80,"Report 80%"],
   ["Keep reporting 80%. Now change the true rate. The best possible score moves too. How much extra error comes from the wrong forecast alone?",
    "Separate uncertainty from the cost of a wrong probability","True risk",0,100,1,0,60,"Try 60%"],
   ["The true risk is 60% again. Fit your forecast to ten independent cards by copying their observed rate. Compare your score on those ten with the expected score on fresh cards.",
    "How to test a calibration adjustment","Defaults in 10",0,10,1,6,10,"All 10 default"]
  ]
 },
 'thresholds-roc-and-precision-recall':{
  data:require('../examples/mini-audit.cjs').data.bins,
  steps:[
   ["Imagine 100 cards with the same known risk. A false alarm costs 1 unit. Missing a default costs 4. If you must review either all of them or none, where do those choices cost the same?",
    "Compare the two expected costs","Default risk",0,100,1,0,20,"Find the tie"],
   ["Change the price of a missed default. The theoretical cutoff assumes perfect risk estimates. Does it match the cheapest cutoff we actually tried on the 2,000 Default cards?",
    "Solve for the break-even risk","Cost per miss",1,20,1,1,5,"Try 5 units"],
   ["Now each miss costs 5 units and the team has room for 40 reviews. Look for the lowest cost that fits. How many reviews would it take to reach the cheapest rule overall?",
    "What changes when review time varies?","Review capacity",0,165,1,0,40,"Allow 40"]
  ]
 },
 'regression-metrics':{
  data:require('../examples/mini-evaluation.cjs').data.mpg,
  steps:[
   ["Our three Auto readings are 18, 19 and 22 mpg. Imagine the last value was entered incorrectly. When you raise it, which single forecast follows it farther, the mean or the middle reading?",
    "Why choose a scoring rule first?","Last reading",22,40,1,22,34,"Try 34 mpg"],
   ["Restore the real readings. Square each gap and add the three squares. Can you make the total smaller than it is at the mean?",
    "Derive the extra cost of missing the mean","Forecast",17,23,0.01,22,19.67,"Use the mean"],
   ["Now charge equally for every mpg missed. Increase your forecast by 0.1 mpg. Which gaps get bigger and which get smaller? Try moving through 19.",
    "Why the median minimizes absolute error","Starting forecast",17,23,0.1,18.5,19,"Start at 19"]
  ]
 },
 'bias-variance-and-learning-curves':{
  data:require('../examples/mini-evaluation.cjs').data.mpg,
  steps:[
   ["All three cars have 112 horsepower. Imagine that you know their exact average mileage. Which of the three will come next? Even a perfect average leaves some error on an individual car.",
    "Define noise at one input","Next car",1,3,1,1,3,"Pick 22 mpg"],
   ["Draw one training car, then draw a fresh car independently. How much should you trust that single training value? Mix it with a fixed guess of 19 mpg and inspect all nine possible squared errors.",
    "Why the cross terms cancel","Weight on training car",0,100,1,0,50,"Try half"],
   ["Draw more training cars. Can we trust their average more? Compare using 19 every time, using the training average, and picking the best blend for this population.",
    "Derive the best weight and the limits of the result","Training draws",1,100,1,1,10,"Try 10 draws"]
  ]
 },
 'cross-validation-and-tuning':{
  data:null,
  steps:[
   ["Why save a final test set? Try two classifiers that both score 90% in the long run. Each gets either 88% or 92% on validation, independently and equally often. Keep the better score in each row.",
    "Average the four possible winners","Results included",1,4,1,1,4,"All four"],
   ["Keep both models equally good. Widen the range of possible scores around 90%. Every time the scores differ, keeping the higher one adds half the gap to their midpoint.",
    "Separate the winner’s score from the bonus","Swing either way",0,10,0.5,0,4,"Try ±4 points"],
   ["On the same folds, both models may stumble on the same hard examples. Let their scores match more often. Does that remove all the optimism from choosing the winner?",
    "What a fresh test measures","Matching scores",50,100,1,50,90,"Try 90%"]
  ]
 },
 'model-interpretation':{
  data:require('./proof-shuffles.cjs'),
  steps:[
   ["Lend player 1 a different player’s years of experience. Leave their 130 hits and actual salary alone. Which donors change the prediction?",
    "Count the possible donors","Borrow years from player",1,8,1,1,4,"Borrow from 4"],
   ["Shift the years column one place at a time, wrapping around at the end. A square records one player receiving one donor’s years. How many shifts cover the board?",
    "Why the average is exact","Shifts included",1,8,1,1,8,"All eight"],
   ["Do the eight shifts also tell us how often a shuffle goes badly? Mark a cutoff for mean squared error. Compare the fraction reaching it among the eight shifts and among all 40,320 permutations.",
    "Where the shortcut stops working","Error cutoff",0,1.4,0.05,0,1,"Try 1.00"]
  ]
 },
 'gradient-boosting':{
  data:(({groupSize,correction,residual})=>[groupSize,correction,residual])(require('../examples/mini-models.cjs').data.boost(1,2).history[0]),
  steps:[
   ["Start with the correction that fits player 1 exactly. The new leaf has to give all 11 players the same change in predicted log pay. Slide toward zero. Where does their total loss fall the most?",
    "Connect residuals to the slope of loss","Change in log pay",-1.6,0,0.001,-1.543,-0.825,"Fit the group"],
   ["Large corrections can fit noise. Add a penalty for moving far from zero. Watch how the best correction moves, even though the same 11 players are in the leaf.",
    "Find the minimum by setting the slope to zero","Penalty λ",0,33,1,0,11,"Try λ = 11"],
   ["For classification, the leaf still makes one correction. Now it changes a score that the sigmoid turns into a probability. Start four stores at 50%. How many sold well?",
    "Compute a Newton step for binary log loss","Stores with high sales",0,4,1,0,3,"Try 3 of 4"]
  ]
 },
 'random-forests':{
  data:null,
  steps:[
   ["If every tree makes the same mistakes, averaging will keep them. Look at every pair of trees, including each tree paired with itself. How many pairs can share mistakes?",
    "Why divide the sum by the number of squares?","Trees",1,10,1,1,4,"Try 4 trees"],
   ["Give every pair of different trees a correlation of 0.20. That means some of their errors move together. How much of one tree’s error variance survives averaging?",
    "Derive the limit as trees keep growing","Trees",1,100,1,1,10,"Try 10 trees"],
   ["Which forest wins with 10 trees? The blue trees each have 50% more error variance, but their errors move together less. Turn up their correlation until the advantage disappears.",
    "Why less correlation can come at a cost","Blue correlation",0,1,0.01,0,0.1,"Try 0.10"]
  ]
 },
 'decision-trees':{
  data:Array.from({length:20},(_,i)=>{
   const {left}=require('../examples/mini-models.cjs').data.split(65+5*i,0)
   return [left.total,left.positive]
  }),
  steps:[
   ["Pick a store twice, putting it back each time. Did one sell over 8,000 units and the other sell 8,000 or fewer? The chance of that disagreement is called Gini impurity.",
    "How two draws give the formula","High sellers among 400",0,400,1,0,164,"Restore 164"],
   ["Now split the 400 stores by price. Each group has its own chance of disagreement. When you average them, let every store count equally. A group with 71 stores gets 71 votes.",
    "Why the drop depends on both groups","Price cut",65,160,5,65,95,"Try $95"],
   ["Could a perfect group be too small to matter? Imagine a new rule that picks out only high sellers. Move more of the 164 high sellers into that group and watch the gain.",
    "Why a tiny pure group can disappoint","High sellers isolated",1,164,1,1,71,"Isolate 71"]
  ]
 },
 'kernel-svm':{
  data:[classifier.dots,[marginFit.u,marginFit.v,marginFit.b],classifier.rings,classifier.models],
  steps:[
   ["First, reuse the seven KNN points. Turn the black line through the gap. The dashed edges touch the closest points on either side at the widest setting. Can all seven stay correct while the safe strip narrows?",
    "Why the strip is twice the margin","Line slope",0.65,1.35,0.01,0.72,1,"Try slope 1"],
   ["Add a red point where the groups overlap. This fit allows mistakes. Check each point’s signed score. Above zero is correct, but a point needs at least 1 to avoid a penalty.",
    "From a hard margin to a soft margin","Inspect point",1,8,1,6,2,"Inspect point 2"],
   ["Return to the rings. At ×, each red support vector adds to the score and each blue one subtracts. Add the offset too. Does changing how far each point reaches flip the sign?",
    "From hinge loss to kernels","Kernel gamma",0,3,1,1,2,"Try 1"]
  ]
 },
 'gaussian-naive-bayes':{
  data:require('../examples/mini-classification.cjs').data.groups,
  steps:[
   ["Where do the two groups overlap? Move the line along the balance axis. Divide the height of the default curve by the height of the repayment curve. A ratio above 1 favors default.",
    "Why multiply by the curve-height ratio?","Balance",1000,2500,25,1000,1800,"Try $1,800"],
   ["Now include a $30,000 income. A data import accidentally adds a copy of the balance column. The copy tells us nothing new. Why does the estimated risk still move?",
    "How a duplicated feature changes the odds","Balance",1000,2500,25,1300,1800,"Try $1,800"],
   ["Look at log odds, a score where zero means 50% risk. Move each group’s balance variance toward one shared value. When do two $500 increases have the same effect on the score?",
    "See which terms cancel","Move to shared variance",0,100,1,0,100,"Use equal variances"]
  ]
 },
 'ridge-and-lasso':{
  data:[hitters.p,hitters.q,hitters.r,require('../examples/mini-regression.cjs').data.penalties.map(row=>row[1])],
  steps:[
   ["Start with hits alone. Standardize hits and salary. Choose the weight on hits. How far can you lower the loss before it starts climbing again?",
    "Why a single coefficient gives a bowl","Hits weight",-0.1,0.8,0.001,0,0.402,"Near the minimum"],
   ["Keep just hits. Both penalties pull its weight toward zero. Ridge divides the fitted weight by 1 + λ. Lasso subtracts λ until it reaches zero. Which weight disappears first?",
    "Derive both updates","Penalty λ",0,0.5,0.01,0.05,0.41,"Try 0.41"],
   ["Put at-bats back in. The hits count already explains part of the salary signal. The dot shows what is left for at-bats after accounting for hits. Lasso sets the at-bats weight to zero inside the shaded interval.",
    "Why the interval includes zero","Penalty λ",0,0.5,0.01,0.01,0.02,"Try 0.02"]
  ]
 },
 'polynomial-regression':{
  data:require('../../../auto-curves.json'),
  steps:[
   ["Each extra power gives the curve more freedom to bend. Move from 7 to 8. Does the lower training error carry over to the cars we held back?",
    "Why adding a column cannot worsen the best training fit","Polynomial degree",1,8,1,7,8,"Try degree 8"],
   ["Zoom in on powerful cars. Training data ends at 220 hp. Move 10 hp past that edge. How far apart are the two curves now?",
    "See why the eighth power matters","Horsepower",200,230,1,220,230,"Try 230 hp"],
   ["One car had 230 hp and got 16 mpg. Compare the same fitted models with and without that car in the score. Is that one miss the whole explanation?",
    "From one miss to the overall error","Polynomial degree",7,8,1,7,8,"Try degree 8"]
  ]
 },
 'k-means':{
  data:[groups.points,groups.runs['1 & 2'],groups.runs['1 & 8']],
  steps:[
   ["Start with centers at dots 1 and 2. Seven dots join the second center. Keep those assignments fixed. Slide the second center toward their average, then past it. Where is the cost lowest?",
    "Derive the extra cost of missing the mean","Move toward the mean",0,150,1,0,100,"Use the mean"],
   ["Freeze the two centers. Check each dot again, starting at 1. A dot switches only if the other center is closer. Which two switch? Watch the cost as you check them.",
    "Why can switching only help?","Dots checked",0,8,1,0,8,"Check all 8"],
   ["Run the same algorithm twice. Both start at dot 1. The second center starts at 2 on the left and 8 on the right. Does the first run to finish always have the smaller cost?",
    "Why stopping does not guarantee the best answer","Step",1,8,1,1,8,"Finish both"]
  ]
 },
 'nearest-neighbors':{
  data:require('../examples/mini-classification.cjs').data.dots,
  steps:[
   ["Slide × across the same seven labeled points. On the left only the closest dot votes. On the right the three closest vote. Find a spot where adding two votes changes the answer.",
    "What would make a majority more reliable?","Query x",1,4,0.1,2,3.2,"Try 3.2"],
   ["Suppose the query really is red. Now draw three independent votes, each with the same chance of red. Only four patterns give a red majority. Are those four patterns always equally likely?",
    "Count the winning patterns","Red chance per vote",0,100,1,50,80,"Try 80%"],
   ["Keep an 80% chance of red. Sometimes all three neighbors are copies of one observation. On the other trials the votes are independent. What happens to the benefit of voting as copies become more common?",
    "Where the independence assumption matters","Trials with copies",0,100,1,0,100,"Always copy"]
  ]
 },
 'gradient-descent':{
  data:[ads.dots.length,ads.xx,ads.xy,ads.yy],
  steps:[
   ["Start at slope zero. A step moves along the bowl of training loss. Can you jump past its lowest point and still land lower than where you started?",
    "From a slope update to a general rule","Learning rate",0,1.1,0.01,0.25,0.75,"Overshoot"],
   ["Each update multiplies the gap between your slope and the best one by the same number. Compare 0.25 and 0.75. Both halve the gap. The losses look identical because squaring hides the sign change at 0.75. Try 1.00 next.",
    "Why the stable range is an open interval","Learning rate",0,1.05,0.01,0.75,1,"Try 1"],
   ["Now imagine fitting two weights. The loss rises sharply in one direction and gently in the other. Give both directions the same rate. Can the steep one start bouncing while the flat one still improves?",
    "Derive the limit from curvature","Learning rate",0,0.55,0.01,0.25,0.5,"Find the limit"]
  ]
 },
 'split-without-leakage':{
  data:foundation.days,
  steps:[
   ["It’s the morning of trading day 5. Copy yesterday’s direction as your guess. Move the clock past the close. Which number could you have used when you made the guess?",
    "Inputs and training answers have different deadlines","Day 5",0,1,1,0,1,"After close"],
   ["Now it’s the start of day 9. We have eight days of inputs. Imagine each answer takes two extra trading days to arrive. Which rows have finished waiting?",
    "Find the last usable row","Extra days to wait",0,8,1,0,2,"Wait 2 days"],
   ["Try an interview case. You fit a model before day 121 opens. A row’s answer arrives at the close 30 trading days later. Check day 90, then move one day ahead. Can you include both rows?",
    "What goes wrong if we keep pending rows?","Row to check",60,120,1,90,91,"Check day 91"]
  ]
 },
 'prepare-features':{
  data:[foundation.cars,foundation.scale],
  steps:[
   ["A Mustang differs from the Chevrolet by 1 horsepower and 335 pounds. A Mercedes differs by 53 horsepower and 26 pounds. Square each gap and add. The shorter bar wins. What happens when you measure weight in thousands of pounds?",
    "Why compare squared distances?","Pounds in one unit",0,3,1,0,3,"Use 1,000 lb"],
   ["A 335-pound difference sounds big. How big is it compared with the usual variation in weight? Divide the Mustang’s gap by the training spread. Change units again and watch what cancels.",
    "Show why the units cancel","Pounds in one unit",0,3,1,0,3,"Use 1,000 lb"],
   ["Start with equal importance for both standardized gaps. Now give the weight part more influence. How much does it take to make the Mercedes the closer car?",
    "How should we choose the weights?","Weight multiplier",0,20,0.1,1,14,"Try 14×"]
  ]
 },
 'sampling-and-selection':{
  data:foundation.wage,
  steps:[
   ["Give the survey a new job. Use its 3,000 workers to represent a population where 60% hold degrees. How many people must each surveyed worker now stand for?",
    "From a target share to a weight","Target with degrees",0,100,1,50,60,"Try 60%"],
   ["Keep the 60% target. Suppose the survey missed some lower earners with degrees. If the true average for that group is $10k lower, can the right mix still give the wrong answer?",
    "Calculate the weighted average","Error in degree average",0,30,1,0,10,"Try $10k"],
   ["Each survey answer carries equal weight at the original mix. Now ask a smaller group to represent more people. What happens to the amount of independent information in the estimate?",
    "Where effective sample size comes from","Degree holders to represent",0,3000,1,1111,1800,"Represent 1,800"]
  ]
 },
 'conditional-probability':{
  data:foundation.bins,
  steps:[
   ['At a 20% risk cutoff, 49 cards both defaulted and triggered an alert. Start with everyone who defaulted, then switch to everyone who triggered an alert. Which cells count now?',
    'Two routes to the same 49 cards','Count among',0,1,1,0,1,'Look at alerts'],
   ['Build precision in two steps. Count the true alerts among all 2,000 cards, then divide that share by the share that triggered any alert. What happens if you stop sending alerts altogether?',
    'How Bayes’ rule cancels the sample size','Risk cutoff',0,100,5,50,20,'Use 20%'],
   ['Keep the 20% cutoff. Imagine 10,000 new cards. Suppose we still catch 49 of every 79 defaults and flag 55 of every 1,921 repayers. What if only 1% of cards default?',
    'Derive precision for a new population','Default rate',0,10,.05,3.95,1,'Try 1%']
  ]
 },
 'center-and-spread':{
  data:[88,93,189],
  steps:[
   ['Give all three workers one pay estimate. How much do you miss by in total? Switch from a guess near the mean to the median. Compare the totals two ways, adding the distances and adding their squares.',
    'Which score should I use?', 'Guess in $1,000s',80,200,.01,123.33,93,'Use the median'],
   ['Raise your guess by exactly $1k. Each worker at or below your starting guess gets another $1k of error. Each worker above gets $1k less. Move from 92 to 93 and watch B change sides.',
    'Why the middle minimizes distance', 'Starting guess in $1,000s',80,199,1,92,93,'Start at $93k'],
   ['Square each distance instead. A large miss now counts much more. Move the estimate toward the mean to remove the extra penalty. Which part can no single estimate erase?',
    'Derive the squared error identity', 'Guess in $1,000s',80,200,.01,93,123.33,'Use the mean']
  ]
 },
 'frame-the-problem':{
  data:[88,93,189],
  steps:[
   ['Give each worker an equal share of the total. What happens to that share when only C gets a raise? Watch when the average crosses $100k.',
    'Do most workers earn that much?', 'Worker C’s pay in $1,000s',93,250,1,105,189,'Original wages'],
   ['Now use the original three wages. Compare two rules. One checks whether the average exceeds the cutoff. The other counts who actually earns more. Move the cutoff until the rules disagree.',
    'Why count each worker first?', 'Pay cutoff in $1,000s',80,200,1,90,100,'Try $100k'],
   ['Keep the $100k cutoff. You must give the same answer for all three. A false yes costs one point. Make a missed yes more expensive. When does it pay to go against the majority?',
    'Add up the two kinds of mistake', 'Cost of a missed yes',1,6,1,1,3,'Triple the cost']
  ]
 },
 'logistic-regression':{
  data:require('../examples/mini-classification.cjs').data.logit,
  steps:[
   ['Log loss grades a forecast. The less probability you gave the outcome that happened, the higher the penalty. Raise the score for the $1,800 card. Which loss goes down?',
    'Why the derivative is p − y','Score before the sigmoid',-4,4,.01,-3,-.75,'Fitted score'],
   ['Keep the $1,800 balance fixed and suppose the card defaults. Adjust the weight on balance. The gradient tells us which way to move that weight to reduce the loss. When it is negative, subtracting it increases the weight.',
    'From one card to the full gradient','Weight per $1,000',4,8,.01,4.5,5.5,'Fitted weight'],
   ['Imagine two cards. One repays at $800 and one defaults at $1,800. A positive weight classifies both correctly here. Turn it up. Accuracy stays perfect, yet log loss keeps falling.',
    'Why a convex loss may have no finite minimum','Weight on the scaled balance',0,10,.1,.1,6,'Try 6']
  ]
 },
 'linear-regression':{
  data:[ads.dots.length,ads.x,ads.y,ads.xx,ads.xy,ads.yy,ads.dots],
  steps:[
   ['Keep the tilt fixed. Slide the line up and down. Where does the blue error curve reach its lowest point? Here the misses above and below the line cancel. The line passes through the average market.',
    'Write squared error in matrix form', 'Vertical shift in units',-5000,5000,100,3500,0,'Center the line'],
   ['Tilt the line around the average market. Its intercept changes to keep the mean miss at zero. Now give bigger TV budgets more weight. If this weighted miss is positive, the line is too shallow. Find the slope where it reaches zero.',
    'The normal equations','Sales per extra $1,000',0,95,.01,15,47.54,'Best slope'],
   ['Give every market the same average TV budget. Keep sales unchanged. Tilt the black line. It still crosses the same red dot and makes the same prediction for every market. The dashed error curve stays flat. Without budget variation, we cannot learn the slope.',
    'When is the solution unique?', 'Sales per extra $1,000',0,95,.01,47.54,80,'Try a steep line']
  ]
 }
}
