// ISL 4. Reproduce all embedded fit summaries with qa/classification-data.py.
// Each run function also runs on its own in the student's code editor.
const dollars = step => Array.from({length:2500/step+1},(_,i)=>'$'+(i*step).toLocaleString('en-US'))
const returns = [['Yesterday',-3,3,.1,1,'%'],['Two days ago',-3,3,.1,-.6,'%']]
module.exports = {
 title:'Classification with Default and Smarket',
 intro:'Learn a probability from simulated credit balances. Trace how two classifiers separate Up from Down days, then choose a cutoff and count its mistakes.',
 lessons:[
 {
  concept:'Logistic regression',topic:'Fit a probability',
  title:'Will this cardholder default?',
  summary:'Each card has a yes or no answer. A curve turns its balance into the chance of default, which means failing to repay the debt.',
  prompt:'The curve starts at 50% for everyone. Each step uses all 10,000 cards to adjust it. Watch it move toward the observed rates, then compare $1,500 with $2,000.',
  controls:[['Card balance',0,2500,25,1500],['Fitting step',0,9,1,9]],
  displayValues:[dollars(25)],
  run:function run(balance,step){
    // Nine recorded Newton updates on 10,000 simulated cards.
    // Each row holds intercept, slope per $1,000 and mean log loss.
    const trace = /*trace*/[[0.0,0.0,0.6931471806],[-2.3007678354,0.5194887264,0.1938803257],[-4.0056334356,1.4097146051,0.1225171077],[-6.0379532039,2.72739435,0.0943204631],[-8.1388747792,4.0282245504,0.0831105203],[-9.7996008592,5.0092843293,0.0801418541],[-10.5423631686,5.4370237438,0.0798275332],[-10.6494384657,5.4978491093,0.0798225857],[-10.6513300389,5.4989166072,0.0798225842],[-10.651330621,5.4989169349,0.0798225842]]
    // Mean balance, cards and defaults in each $500 band. Last band is $2,000+.
    const observed = /*observed*/[[237,2613,0],[757,3755,6],[1216,2721,69],[1685,805,177],[2157,106,81]]
    const [a,b,loss] = trace[step]
    const [start,rise] = /*line*/[-0.0751919588,0.1298721816]
    const x = balance/1000
    const score = a+b*x
    const p = 1/(1+Math.exp(-score))
    const straight = start+rise*x
    const multiplier = Math.exp(b/10)
    const pct = n => (100*n).toFixed(2)+'%'
    return {
      observed,trace,a,b,loss,start,rise,score,p,straight,multiplier,
      bars:[['Logistic %',p*100],['Straight line %',straight*100]],
      result:step===0?'Every card starts at 50%. Both coefficients are zero. Move one step forward to see the first correction.':
        'At $'+balance.toLocaleString('en-US')+', the curve gives '+pct(p)+'. '+
        (straight<0?'The straight line gives '+pct(straight)+'. A negative chance makes no sense.':
        'At this step, each extra $100 multiplies the odds by '+multiplier.toFixed(2)+'.')
    }
  },
  idea:'In ISL’s simulated Default data, 333 of 10,000 cards defaulted. Predicting the same 3.33% for everyone misses a pattern. Defaults are more common at higher balances. We fit a straight line to a score, then bend the score into a probability between zero and one.',
  terms:[['Odds','Divide the chance of yes by the chance of no. At 20% the odds are 20 to 80, or 1 to 4. Double those odds and the chance becomes 2 in 6.'],['Score','The natural log of the odds. A score of zero means even odds, so p = 50%.'],['Log loss','A confident wrong answer costs more than an uncertain one. Average −ln(p) for yes and −ln(1 − p) for no across the cards. Lower is better on that set.']],
  derive:['Measure balance in thousands of dollars. Multiply it by the slope and add the intercept. That score can be any number.',
   'Exponentiate the score to recover the odds. If the odds are 1 to 4, there is one yes in five cases. In general p = odds / (1 + odds).',
   'To learn the line, multiply the probabilities assigned to the observed answers. Maximizing this likelihood is equivalent to minimizing log loss. Each recorded update uses errors from all 10,000 cards.'],
  deeper:['Work through the first update','Write X with columns 1 and balance in thousands, and y with 1 for default. Differentiating the summed log likelihood gives Xᵀ(y − p). Its negative second derivative is XᵀWX with Wᵢᵢ = pᵢ(1 − pᵢ). Solve (XᵀWX)Δ = Xᵀ(y − p) and add Δ to the coefficients. At step 0 the intercept gradient is 333 − 5,000 = −4,667. With just an intercept the update would be −4,667 / 2,500 ≈ −1.87. Solving both equations together gives −2.301 and +0.519. See step 1.'],
  pitfall:'The straight line fits 0/1 answers by least squares. It can go below zero. Logistic regression fixes that range issue, but its log odds still assume a straight trend in balance. Check predicted versus observed rates on unseen cards.',
  edit:'Replace b*x with b*(x + 0.1). This adds $100 without fitting again. Compare the probability change at $500 and at $1,900.',
  quiz:['The fitted odds double from 1 ∶ 4 to 2 ∶ 4. What is the new probability?', '40%','About 33%','50%',1,'Two yes outcomes for four no outcomes means 2/(2 + 4), or one third.'],
  hints:['Doubling odds and doubling probability are different operations.','','Count both yes and no in the denominator.'],
  interview:['Why can a logistic fit fail to converge?', 'If one line perfectly separates the labels, increasing its magnitude keeps improving likelihood. Check for exploding coefficients, rare groups and leaked labels. Penalizing the coefficients can give a finite solution. Fix leakage before fitting again.'],
  related:'logistic-regression'
 },
 {
  concept:'Confounding',topic:'Compare similar cards',
  title:'Do students default more often?',
  summary:'Default means failing to repay a debt. In this sample, students default more often. Compare cards at the same balance and income and the model gives students a lower risk.',
  prompt:'Read the blue student bars first. Why does the top one beat the red bar while the bottom one falls short? Compare the shares in the highest balance band.',
  controls:[['Same balance',0,2500,50,1500],['Same annual income',15,55,5,30]],
  displayValues:[dollars(50),Array.from({length:9},(_,i)=>'$'+(15+i*5)+',000')],
  run:function run(balance,income){
    // Observed counts: cards, defaults, rounded mean balance.
    const groups = /*groups*/[[7056,206,772],[2944,127,988]]
    // In each balance band, count cards and defaults for others, then students.
    const strata = /*strata*/[[2140,0,473,0],[2709,6,1046,0],[1720,50,1001,19],[444,114,361,63],[43,36,63,45]]
    const band = Math.min(4, Math.floor(balance/500))
    const overall = groups.map(([cards,events])=>events/cards)
    // Both money inputs use thousands of dollars.
    const [a,b,c,d] = /*adjusted*/[-10.8690452127,5.7365052658,0.0030334501,-0.6467758082]
    const base = a+b*balance/1000+c*income
    const fitted = [base,base+d].map(z=>1/(1+Math.exp(-z)))
    const ratio = Math.exp(d)
    return {
      groups,strata,band,overall,fitted,a,b,c,d,base,ratio,
      bars:[['All others %',overall[0]*100],['All students %',overall[1]*100],
            ['Others at inputs %',100*fitted[0]],['Students at inputs %',100*fitted[1]]],
      result:'At these inputs the model estimates '+(100*fitted[1]).toFixed(3)+'% for students and '+
        (100*fitted[0]).toFixed(3)+'% for others. Only the lower pair holds both money amounts fixed.'
    }
  },
  idea:'The students in this simulation carry about $988 on average. Other customers carry $772. A higher balance goes with more defaults. Combining everyone within each group mixes that balance difference into the comparison.',
  terms:[['Overall rate','Count observed defaults and divide by all cards in that group. Every card keeps its actual balance and income.'],['Conditional estimate','Ask the fitted model twice at the same balance and income. Change only the indicator for being a student. The model uses all rows, even if no two cards match exactly.']],
  derive:['First compare two fractions using the actual outcomes. This answers a question about all the students and all the other customers in these data.',
   'Fit a second logistic model using balance, income and student status. Compute the score for a nonstudent. For a student add the student coefficient. Money is in thousands.',
   'Subtract the scores at identical inputs. All the shared terms cancel. Exponentiate the remaining coefficient to get the student-to-nonstudent odds ratio.'],
  deeper:['Which variables should you hold fixed?','For prediction, start with information available at prediction time and test on new cases. For a causal question, sketch the possible links first. A common cause such as prior resources → student status and prior resources → repayment can distort a comparison. If status → balance → default, holding balance fixed blocks part of that path. These are hypotheses. The table alone cannot pick the right diagram.'],
  pitfall:'An adjusted association alone cannot tell us what becoming a student would do. Check whether both groups have examples near your inputs. A fitted curve can give a precise-looking answer where there is little overlap.',
  edit:'Set d to 0. The fitted pair should coincide. Why do the observed overall rates stay different?',
  quiz:['Does the negative student coefficient contradict the higher observed student default rate?', 'Yes, one result has to be wrong.','No, the comparison changes when we hold inputs fixed.','No, student status prevents default.',1,'Overall rates average over different balances and incomes. The coefficient compares the groups at equal values of those inputs.'],
  hints:['Which pair uses the same balance and income?','','A conditional comparison cannot establish cause.'],
  interview:['Does an odds ratio of 0.52 mean a 48 percentage point drop?', 'No. Starting at 50%, odds of 1 become 0.52, giving about 34%. Starting at 1%, odds near 0.0101 become about 0.0053, giving about 0.52%. The same odds ratio produces different changes in probability.'],
  related:'confounding-and-standardization'
 },
 {
  concept:'Linear discriminant analysis',topic:'Pick a day',
  title:'Will the market close Up or Down today?',
  summary:'Imagine two clouds of past days, one for each outcome. Linear discriminant analysis (LDA) gives them the same shape. A straight line separates its guesses.',
  prompt:'Nudge yesterday’s return from 1% to 1.1%. Watch the label flip. How far did the chance of Up actually move? Then compare LDA with always guessing Up.',
  controls:returns,
  run:function run(x,y){
    // 2001–04. One row each for Down, Up. Columns: count, two
    // means, yesterday’s variance, covariance, earlier variance.
    const groups = /*market*/[[491.0,0.042790224,0.0338940937,1.5066227702,-0.039248061,1.5355949765],[507.0,-0.0395463511,-0.0313254438,1.5170057622,-0.0278734924,1.4902681528]]
    const total = groups[0][0]+groups[1][0]
    const shared = k => groups.reduce((sum,g)=>sum+(g[0]-1)*g[k],0)/(total-2)
    const a = shared(3), b = shared(4), c = shared(5)
    const det = a*c-b*b
    const prior = groups.map(g=>g[0]/total)
    function density([n,m1,m2]){
      const u=x-m1, v=y-m2
      const distance = (c*u*u-2*b*u*v+a*v*v)/det
      return Math.exp(-distance/2)/(2*Math.PI*Math.sqrt(det))
    }
    const densities = groups.map(density)
    const weights = prior.map((p,i)=>p*densities[i])
    const up = weights[1]/(weights[0]+weights[1])
    return {
      // Four 63-day blocks in 2005. Both right, Always Up only, LDA only, neither.
      held: /*ldaDays*/[[25,8,7,23],[29,6,12,16],[31,8,7,17],[21,13,9,20]],
      groups,shared:[a,b,c],prior,densities,weights,up,
      bars:[['Down %',100*(1-up)],['Up %',100*up]],
      result:'LDA picks '+(up>=.5?'Up':'Down')+'. The chance of Up moved from '+(prior[1]*100).toFixed(2)+
        '% before seeing the returns to '+(up*100).toFixed(2)+'% after. A close call can flip with a small change.'
    }
  },
  idea:'Look back at the 998 trading days from 2001 through 2004. Separate them by how each day ended. Describe each pile by the average of its two previous returns. Then give both piles the same spread and tilt. This is a model for where the dots might land.',
  terms:[['Prior','507 of the 998 days ended Up. That is the starting chance of Up before seeing the two returns.'],['Density','How concentrated a cloud is near the selected dot. A density describes how tightly dots pack into a small area. It is not itself a probability.'],['Posterior','The revised chance after seeing the returns. Bayes’ rule weights each cloud’s density by its prior and divides by the sum of both weights.']],
  derive:['Estimate the two starting chances from the training counts. These are the priors. Both classes get a chance even before you inspect the selected returns.',
   'Use a bell-shaped density for each class. Measure how far the dot is from each center, allowing for spread and tilt. Multiply each density by its prior.',
   'Turn the two weights into shares of their sum. This makes them add to one. With equal mistake costs, choose the larger share.'],
  deeper:['Why does a straight line appear?','For class k with center μₖ and shared covariance Σ, the log weight is ln πₖ − ½(x − μₖ)ᵀΣ⁻¹(x − μₖ) plus a common constant. When you subtract the two log weights, the xᵀΣ⁻¹x terms cancel. That leaves a linear score plus an intercept. Its zero set is the boundary. With three classes you compare all three scores and get straight edges between pairs.'],
  pitfall:'These two clouds almost overlap. On 252 unseen days in 2005, LDA matched 141 directions, exactly the count for always predicting Up. A clean line on a map can hide a very weak signal.',
  edit:'Use [0.5,0.5] as the prior. Try x = y = 0. Does the choice change? Compare probabilities as well as labels.',
  quiz:['A dot sits exactly on the LDA boundary. What must be equal?', 'The two priors.','The distances to the centers.','The two prior × density weights.',2,'The two posterior probabilities match because they divide equal weights by the same total. A larger prior can compensate for a smaller density.'],
  hints:['The prior comes from the training counts. It stays fixed as you move the dot.','One class starts with more days. How could a distance alone capture that?',''],
  interview:['How does this differ from logistic regression?', 'LDA models the inputs within each class plus the class frequencies, then applies Bayes’ rule. Logistic regression models the log odds directly. Both can yield linear boundaries. A good distributional assumption can reduce estimation noise, while a poor one can distort the probabilities.'],
  related:'conditional-probability'
 },
 {
  concept:'Quadratic discriminant analysis',topic:'Compare two boundaries',
  title:'What makes the boundary bend?',
  summary:'Quadratic discriminant analysis (QDA) lets each cloud have its own shape. The red boundary can bend.',
  prompt:'Tap the middle of the map to leave the gold strip. Which model changes its mind? Compare both models on the same unseen days below.',
  controls:returns.map((c,i)=>[...c.slice(0,4),i?-2:2,'%']),
  run:function run(x,y){
    // Down and Up: count, two means, then the three covariance entries.
    const groups = /*market*/[[491.0,0.042790224,0.0338940937,1.5066227702,-0.039248061,1.5355949765],[507.0,-0.0395463511,-0.0313254438,1.5170057622,-0.0278734924,1.4902681528]]
    const shared = [3,4,5].map(k=>groups.reduce((s,g)=>s+(g[0]-1)*g[k],0)/996)
    function model(separate){
      const scores = groups.map(([n,m1,m2,...cov])=>{
        const [a,b,c] = separate ? cov : shared
        const det = a*c-b*b
        const u=x-m1, v=y-m2
        const distance = (c*u*u-2*b*u*v+a*v*v)/det
        return Math.log(n/998)-0.5*(Math.log(det)+distance)
      })
      const gap = scores[1]-scores[0]
      return {scores,gap,up:1/(1+Math.exp(-gap))}
    }
    const lda=model(false), qda=model(true)
    const pick = m=>m.up>=.5?'Up':'Down'
    return {
      // Four 63-day blocks in 2005. Both right, LDA only, QDA only, neither.
      held: /*qdaDays*/[[32,0,2,29],[37,4,3,19],[37,1,4,21],[30,0,6,27]],
      groups,shared,lda,qda,
      bars:[['LDA Up %',100*lda.up],['QDA Up %',100*qda.up]],
      result:'LDA picks '+pick(lda)+' and QDA picks '+pick(qda)+'. '+
        (pick(lda)===pick(qda)?'The dot is on the same side of both boundaries.':
        'The dot is between the boundaries. Even a small shift near 50% can change a label.')
    }
  },
  idea:'Use exactly the same training days and the same two centers as LDA. This time measure the spread of each cloud separately. A return pair can be quite typical for a wide cloud but unusual for a narrow one, even at the same distance from their centers.',
  terms:[['Variance','How widely one input varies around its mean. The two variances set the horizontal and vertical spreads.'],['Covariance','Whether the two inputs tend to rise and fall together within a class. It affects the tilt of each cloud.'],['Decision boundary','Where the two class scores tie. Each side gets a label, even when both chances are close to half.']],
  derive:['Start with the shared LDA shape. Compare each dot to both centers using one common ruler. Larger log weight wins.',
   'Now give each class its own ruler. A wider cloud spreads the same probability over more area. Its density can be smaller near the center but larger toward the edges.',
   'Subtract the Down log weight from the Up log weight. Positive means Up wins. With separate shapes, squared terms can remain, so the tie can trace a curve.'],
  deeper:['What does QDA have to estimate?','For class k, the score is ln πₖ − ½ ln|Σₖ| − ½(x − μₖ)ᵀΣₖ⁻¹(x − μₖ), omitting the shared constant. The determinant term adjusts for area. With p inputs each covariance has p(p + 1)/2 free entries. Too few independent rows can make it singular. Try pooling or shrinking toward a shared matrix and compare on later data.'],
  pitfall:'On the 252 days in 2005, QDA got 151 right versus 141 for LDA. They disagreed on just 20 days. QDA won 15 of those, but nearby days can be related. One year gives limited evidence about the next. Use rolling time splits for selection and a later untouched period for a final check.',
  edit:'Change qda=model(true) to qda=model(false). With identical covariance estimates, should any difference survive?',
  quiz:['Suppose the two class covariances are identical. What happens?', 'QDA and LDA give identical probabilities here.','QDA still has to draw a curve.','Both predict Up for every dot.',0,'Both methods use the same priors and centers. Identical covariances make the two score calculations coincide.'],
  hints:['','A squared term can cancel out.','The centers still differ.'],
  interview:['Can QDA lose even when the true boundary curves?', 'Yes. Estimating many parameters from small groups adds variance. A slightly biased shared shape may predict new examples better. Compare out-of-sample log loss and decision costs on the same splits.'],
  companion:['isl-testing-on-future-days','Replay the 252 test days in Chapter 1'],
  related:'gaussian-mixtures'
 },
 {
  concept:'Decision thresholds',topic:'Choose a cutoff',
  title:'Can 96% accuracy miss every default?',
  summary:'A model gives a chance. You choose when it triggers an alert. If only 79 of 2,000 cards default, staying silent is 96.05% accurate.',
  prompt:'Alert when a card’s score reaches the cutoff. Lower it to 50%, then 20%, to catch more defaults. Change the cost of a miss. The bill changes even when the alerts stay the same.',
  controls:[['Alert at or above',0,100,5,100,'%'],['Cost of one miss',1,20,1,5,' points']],
  run:function run(cutoff,cost){
    // Fit on 8,000 rows. Hold out every fifth card for this exercise.
    const [a,b] = /*held*/[-10.8036464122,5.5703507321]
    // Actual yes and no counts in [0%,5%), [5%,10%), … [95%,100%].
    const bins = /*bins*/[[16,5,4,5,5,4,7,4,4,1,1,4,4,4,4,1,3,1,2,0],[1729,85,28,24,16,9,7,5,5,3,3,1,3,1,2,0,0,0,0,0]]
    function count(j){
      const [tp,fp] = bins.map(row=>row.slice(j).reduce((s,n)=>s+n,0))
      return {tp,fp,fn:79-tp,tn:1921-fp}
    }
    const {tp,fp,fn,tn} = count(cutoff/5)
    const recall = tp/79, precision = tp+fp ? tp/(tp+fp) : null
    const accuracy = (tp+tn)/2000
    const penalty = fp+cost*fn
    const rule = 1/(cost+1)
    // Compare every cutoff the slider allows. More than one may tie.
    const costs = Array.from({length:21},(_,j)=>{
      const {fp,fn} = count(j)
      return fp+cost*fn
    })
    const lowest = Math.min(...costs)
    const best = costs.flatMap((v,j)=>v===lowest?[5*j]:[])
    const reference = count(10) // 50% cutoff on the same 2,000 cards
    const baseline = reference.fp+cost*reference.fn
    const delta = n => n===0?'the same number of':Math.abs(n).toLocaleString('en-US')+(n>0?' more':' fewer')
    return {
      a,b,tp,fp,fn,tn,recall,precision,accuracy,penalty,rule,bins,reference,baseline,costs,lowest,best,
      bars:[['Caught',tp],['Missed',fn],['False alarms',fp],['Quiet and correct',tn]],
      result:tp+fp===0?'All 1,921 paid cards are correct. Every one of the 79 defaults slips through. With no alerts, precision has no denominator.':
        cutoff===50?'You catch 24 defaults and send 10 false alarms. Try 20% with the same cost per miss.':
        'Compared with 50%, you catch '+delta(tp-reference.tp)+
        ' defaults and send '+delta(fp-reference.fp)+' false alarms.'
    }
  },
  idea:'Return to the simulated cards. This time fit the balance model on 8,000 rows and set every fifth card aside. A 20% score triggers an alert at a 20% cutoff and stays quiet at 50%. The score stays put. Only the action changes.',
  terms:[['Recall or sensitivity','Of all actual defaults, what fraction did you catch? Divide caught by 79.'],['Precision','Of the alerts you sent, how many were real defaults? Divide caught by total alerts. With no alerts precision is undefined.'],['Specificity','Of the 1,921 cards with no default, what fraction stayed quiet? One minus this fraction is the false alarm rate.']],
  derive:['Call a default positive. An alert with a default is a true positive. Silence with a default is a false negative. Add those counts to find the denominator for recall.',
   'Now start with alerts instead. Some are true positives and the rest are false positives. Divide true positives by all alerts to find precision.',
   'Charge one point for a false alarm and more for a miss if needed. Add both costs. For an individual with calibrated chance p, alerting costs 1 − p in expectation. Staying quiet costs p times the miss cost.'],
  deeper:['Where does the cost cutoff come from?','Set 1 − p = c × p. This gives p = 1/(1 + c) when correct actions are free. At a 20% chance and c = 5, an alert costs 0.80 points on average versus 1.00 for silence. This assumes reliable probabilities, constant costs and no capacity limit. A finite sample can favor a different cutoff.'],
  pitfall:'The 2,000 cards are a practice set. Once you use their outcomes to choose a cutoff, you need fresh data to report final performance. Compare against the no-alert rule and inspect calibration before using a cost formula.',
  edit:'Change the false alarm penalty from 1 to 2 in penalty. How would you change rule to keep the expected-cost calculation consistent?',
  quiz:['At 50%, 24 of 34 alerts are true defaults. There are 79 defaults in total. Which fraction is recall?', '24/34','24/2,000','24/79',2,'Start with the 79 actual defaults. Recall asks how many of these received an alert. Precision starts with the 34 alerts.'],
  hints:['That is the fraction of alerts that were right.','The 2,000 include cards that never defaulted.',''],
  interview:['Why look beyond accuracy or ROC area?', 'A rule that always predicts the majority class gets 96.05% here. ROC area measures ranking across thresholds. It can look strong while rare positives still generate many false alerts. Compare precision and recall at feasible alert volumes, performance by group, and the cost of mistakes.'],
  related:'thresholds-roc-and-precision-recall'
 }
 ]
}
