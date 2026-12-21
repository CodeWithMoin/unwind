// ISL Chapter 3. The editable functions are self-contained. Counts and money
// are in thousands internally. See qa/advertising-fit.py for source checks.
module.exports={
 title:'Linear regression with advertising data',
 intro:'Fit a line to 200 markets. Measure uncertainty, compare budgets fairly and find the observations that can change the answer.',
 lessons:[
 {
  concept:'Least squares',topic:'Move the line',
  title:'How does a line learn from 200 markets?',
  summary:'A dot is a market. Its position tells you the TV budget and sales. A straight line turns any budget into a sales prediction.',
  prompt:'Lift or tilt the red line. The black gap shows one market’s miss. Try to lower the error across all 200 markets, even if that gap gets bigger.',
  controls:[['Starting sales',4,12,.1,9,'k units'],['Extra units per $1,000 of TV',0,80,1,30,'']],
  run:function run(start,gain){
    // x = TV budget ($k), y = sales (thousands of units).
    const xMean = 147.0425, yMean = 14.0225
    const xx = 1466819.02875 // sum of squared (x - xMean)
    const xy = 69727.64875    // sum of (x - xMean)(y - yMean)
    const yy = 5417.14875     // squared misses using just yMean
    const slope = xy/xx
    const intercept = yMean - slope*xMean
    function rss(a,b){
      // Expand sum of (y - a - b*x)^2 around the two means.
      return yy - 2*b*xy + b*b*xx + 200*(yMean-a-b*xMean)**2
    }
    const trial = rss(start,gain/1000)
    const best = rss(intercept,slope)
    const predicted = start + gain/1000*230.1
    const miss = 22.1-predicted
    return {
      xMean,yMean,xx,xy,slope,intercept,predicted,miss,
      bars:[['Your sum of squared errors',trial],['Best line',best],['Mean alone',yy]],
      result:'At $230,100 in TV ads, your line predicts '+Math.round(predicted*1000).toLocaleString('en-US')+
        ' sales. The market sold 22,100 units. '+
        (Math.abs(miss)<.0005?'An exact match for this market.':'You are '+Math.round(Math.abs(miss)*1000).toLocaleString('en-US')+' units '+(miss>0?'low.':'high.'))
    }
  },
  idea:'Start at the left end of your line. That height is your prediction at zero TV spending. Now step right by $1,000. The extra units you predict are the slope. A straight line uses the same step every time.',
  terms:[['Residual','Actual sales minus predicted sales. The vertical gap is positive for a dot above the line and negative below it.'],['Least squares','Square every gap so a miss of +2 and a miss of −2 cost 4 each. Add all 200 squares. The line with the smallest total wins. That total is the residual sum of squares, or RSS.'],['Training RMSE','Average the 200 squared misses, then take the square root. This puts the error back in sales units. Lower is better on these markets. Check on new markets to measure how well the line generalizes.'],['R²','Start with a flat line at average sales. How much of its squared error did the fitted line remove? About 61% here. This describes the markets we fitted.']],
  derive:['Use thousands for both dollars and units. A line predicts a + bx. Here a is the starting height and b is the slope. For one market the residual e is the observed y minus that prediction.',
    'Fix the tilt. If the line is too low overall, raise it. The best height makes the residuals sum to zero, so the line passes through the mean budget and mean sales. Then find the tilt that minimizes the remaining squared gaps.',
    'Compare the fitted line with always guessing the mean. Divide its RSS by the mean-only RSS to find the share of error left. Subtract from 1 to get R². A poorly chosen trial line can score below zero.'],
  deeper:['Derive the two coefficients','Write S = Σ(yᵢ − a − bxᵢ)². The derivatives with respect to a and b are −2Σeᵢ and −2Σxᵢeᵢ. Setting the first to zero gives a = ȳ − bx̄. Substitute into the second. Since Σ(xᵢ − x̄) = 0, the slope is Σ(xᵢ − x̄)(yᵢ − ȳ) divided by Σ(xᵢ − x̄)². It is unique when budgets vary. For simple least squares with an intercept, R² equals the squared correlation if sales also vary.'],
  pitfall:'The intercept is a prediction at zero spending. The lowest observed TV budget was $700. A fitted relationship outside the observed range needs evidence. More sales in high-budget markets also cannot establish the effect of buying extra ads.',
  transfer:'A $1,000 step on this line adds about 47.5 predicted units. A $10,000 step adds about 475. Actual sales can move in either direction.',
  edit:'Set start = 14.0225 and gain = 0 inside run, before the calculations. Run the code and compare your total squared error with the mean-only total.',
  quiz:['Hold the best slope fixed. Lift its intercept by 1,000 units. How much does RSS rise when sales are in thousands?','Zero. The slope stayed fixed.','200 squared units.','We need the signs of all 200 residuals.',1,'Each e becomes e − 1. The change is Σ(1 − 2e). The fitted residuals sum to zero, so the total increase is 200.'],
  hints:['Moving the line changes every residual.','','What does least squares with an intercept guarantee about the sum of residuals?'],
  interview:['Why square the misses instead of adding their absolute sizes?', 'Both are legitimate losses. Squaring penalizes large misses strongly and gives a differentiable objective with a simple solution. Absolute error puts less weight on extremes and targets a conditional median when the model can represent it. Choose the loss to match the cost of mistakes.'],
  lab:'regression',labTitle:'Fit a line to data you control'
 },
 {
  concept:'Confidence and prediction',topic:'Compare the two ranges',
  title:'How much can one market surprise us?',
  summary:'The blue confidence interval estimates average sales at one TV budget. The orange prediction interval is wider because one new market can differ from that average.',
  prompt:'Tap a budget, then raise coverage to 99%. Watch both ranges widen. Open the simulation to see how often each catches its target across repeated studies.',
  controls:[['TV budget',10,310,5,150,'k dollars'],['Coverage',0,2,1,1,'',['90%','95%','99%']]],
  run:function run(tv,level){
    const n = 200, xx = 1466819.02875
    const b = 69727.64875/xx
    const mean = 14.0225 + b*(tv-147.0425)
    const rss = 5417.14875 - b*69727.64875
    const s = Math.sqrt(rss/(n-2))
    const h = 1/n + (tv-147.0425)**2/xx
    // Central Student t cutoffs, 198 degrees of freedom.
    const t = [1.65258578,1.97201748,2.60088728][level]
    const average = t*s*Math.sqrt(h)
    const single = t*s*Math.sqrt(1+h)
    return {
      b,mean,t,h,s,average,single,
      bars:[['Mean margin (k units)',average],['One market margin (k units)',single]],
      result:'At $'+tv+'k, the interval for one market is '+(single/average).toFixed(1)+' times as wide as the one for the mean.'+
        (tv>296.4?' This budget is outside the sample.':'')
    }
  },
  idea:'Imagine repeating the survey with the same budgets. Each new set of sales gives a slightly different line. At a fixed budget, about 95% of the 95% confidence intervals would cover the true average under our assumptions. This says how the method performs over repeated studies. It gives no guarantee for an entire line. Even if we knew the line exactly, one market could still land above or below it.',
  terms:[['Confidence interval','A range for the true mean sales at a fixed budget. It is tightest near average spending, where different plausible slopes agree most.'],['Prediction interval','A range for one independent new market. It includes the uncertainty in the mean plus the new market’s own variation.'],['95% coverage','Repeat the study many times under the model. About 95% of the intervals constructed this way should contain their respective targets.']],
  derive:['Estimate the scatter around the line. We fitted two coefficients, so divide RSS by 200 − 2 before taking the square root. This gives the residual standard error s in thousands of units. We divide by 198 to estimate the noise variance, while training MSE divides by 200 to describe the fit.',
    'The uncertainty in the mean depends on h. It starts at 1/200 and grows with the squared distance from average TV spending. Multiply s by √h and the chosen t cutoff to get the mean margin.',
    'The next market has its own independent variation, estimated by s². Add it to the variance of the estimated mean, s²h. Taking the square root gives s√(1 + h). Apply the same t cutoff.'],
  deeper:['How uncertain is the slope?', 'Divide s by the square root of the sum of squared budget deviations. The slope standard error is about 0.00269 in thousands of units per $1,000. Testing a zero slope gives t ≈ 0.04754 / 0.00269 ≈ 17.7 on 198 degrees of freedom. That exceeds the two-sided 5% cutoff of 1.972. The 95% slope interval is about 42.2 to 52.8 units per $1,000. This tests linear association under the model, not causation.'],
  pitfall:'The textbook t formulas assume a correct linear mean, independent observations, normal errors and constant error variance. The spread changes visibly in these data. Treat these as model-based intervals and check coverage on new markets. A negative lower bound is a warning about the model.',
  edit:'Change 1+h to h. Run the example. The orange margin loses the uncertainty of a new market and collapses to the blue margin.',
  quiz:['With many more comparable markets and the same amount of individual variation, which range can shrink toward zero at a well-supported budget?', 'Both ranges.','Only the prediction interval.','Only the confidence interval for the mean.',2,'We can learn the mean more precisely. The new market still brings its own variation.'],
  hints:['Even a known line cannot tell you one market’s exact sales.','Which interval has the extra 1 under the square root?',''],
  interview:['What if the business needs a conservative lower limit on sales?', 'Clarify whether it concerns one market or mean demand. Choose a one-sided lower prediction bound for a single market. Check its actual failure rate on fresh markets, including low and high budgets. A confidence interval for the mean would ignore individual risk.'],
  related:'testing-a-claim'
 },
 {
  concept:'Multiple regression',topic:'Compare like with like',
  title:'Why does the newspaper slope disappear?',
  summary:'Markets that spend more on newspaper ads tend to sell more. The pattern almost vanishes when we compare markets with similar TV and radio budgets.',
  prompt:'Compare a newspaper budget with $30k. First ignore the other ads. Then fix TV at about $147k and radio at $23k. Watch the predicted change shrink.',
  controls:[['Newspaper budget',0,100,5,60,'k dollars'],['Comparison',0,1,1,0,'',['Newspaper alone','TV & radio fixed']]],
  run:function run(news,adjust){
    // Centered cross-products in 200 markets. T = TV, R = radio,
    // N = newspaper and Y = sales. Each variable is in thousands.
    const TT=1466819.02875, RR=43865.1208, TR=13902.636
    const TN=21077.971, RN=22784.8988, NN=94387.3568
    const TY=69727.64875, RY=8882.502, NY=5162.337
    const simple = NY/NN
    // Predict newspaper spending from TV and radio first.
    const det = TT*RR-TR**2
    const t = (TN*RR-RN*TR)/det
    const r = (RN*TT-TN*TR)/det
    const remaining = NN-t*TN-r*RN
    const adjusted = (NY-t*TY-r*RY)/remaining
    // Remove what TV and radio predict, then fit the leftover newspaper effect.
    const YY = 5417.14875
    const tvSlope = (TY*RR-RY*TR)/det
    const radioSlope = (RY*TT-TY*TR)/det
    const fullRSS = YY-tvSlope*TY-radioSlope*RY-adjusted**2*remaining
    const se = [Math.sqrt((YY-simple*NY)/198/NN),
                Math.sqrt(fullRSS/196/remaining)]
    // Two-sided 95% t intervals, in sales units per $1,000.
    const limits = [simple,adjusted].map((b,i) => {
      const margin = [1.97201748,1.97214122][i]*se[i]
      return [1000*(b-margin),1000*(b+margin)]
    })
    const slope = adjust ? adjusted : simple
    const predict = x => 14.0225 + slope*(x-30.554)
    const change = 1000*(predict(news)-predict(30))
    return {
      simple,adjusted,slope,change,remaining,vif:NN/remaining,limits,se,
      bars:[['At $30k (units)',1000*predict(30)],['New budget (units)',1000*predict(news)]],
      result:'The model predicts '+Math.abs(Math.round(change))+
        (change<0?' fewer units.':change>0?' more units.':' units of change.')+
        (adjust?' With TV and radio fixed, the estimate is close to zero. This comparison alone cannot tell us whether the ads caused sales.':' TV and radio spending can also differ between these markets.')
    }
  },
  idea:'Markets with bigger newspaper budgets often spend more on radio too. A newspaper-only model gives newspaper spending credit for some of that shared pattern. Multiple regression asks a narrower question. If TV and radio stay fixed, what difference is associated with newspaper spending?',
  terms:[['Simple slope','Compare across the whole sample, allowing the other budgets to vary. Each extra $1,000 in newspaper spending is associated with about 55 more units.'],['Partial slope','Compare at the same TV and radio budgets. The fitted change becomes about one fewer unit per $1,000. That tiny change is too uncertain to conclude that newspaper ads hurt sales.'],['Collinearity','When predictors move together, little independent variation remains to separate their slopes. The estimates can become unstable even if joint predictions look good.']],
  derive:['For the newspaper-only slope, calculate how newspaper spending and sales move together. Divide the sum of their paired deviations by the sum of squared newspaper deviations.',
    'Fit newspaper spending from TV and radio first. Subtract those fitted amounts. The leftover spending is the part that a linear combination of the other two budgets cannot explain. Regress sales on that leftover to get the adjusted slope.',
    'Multiply the slope by the change from $30k. Our slopes use thousands of sales per thousand dollars, so multiply by 1,000 to express the result in individual units.'],
  deeper:['Check uncertainty, VIF and the joint F test', 'The adjusted slope is −0.00104 with standard error 0.00587. Dividing gives t ≈ −0.18, weak evidence against a zero slope. The variance inflation factor (VIF) is the original squared spread of newspaper budgets divided by the leftover spread, about 1.15. This modest value suggests limited inflation. A separate F test asks if all three slopes are zero together. Under the standard linear model, F = [(5417.15 − 556.83)/3] / [556.83/196] ≈ 570. Strong joint evidence can coexist with a weak individual slope.'],
  pitfall:'Holding other budgets fixed is a model comparison. It cannot rule out unmeasured differences in market size or prove that a budget change will cause the predicted result. Check whether similar budget combinations actually occur.',
  edit:'Replace 30 with 50 in both the change and reference prediction. Relabel the reference bar. Does the adjusted slope itself change?',
  quiz:['The newspaper coefficient shrinks after adding TV and radio. What can we conclude?','Newspapers never affect sales.','The earlier slope included variation shared with the other budgets.','The adjusted model must be less accurate.',1,'The two slopes answer different questions. The adjusted estimate compares markets with TV and radio held fixed.'],
  hints:['The coefficients describe associations in these records.','','Assess predictive accuracy on a common set of new markets.'],
  interview:['What if the three budgets always rise in a fixed ratio?', 'The design matrix loses rank. Many sets of coefficients give the same fitted sales, so the individual effects are not identifiable. Collect markets with independent variation or estimate a combined budget effect. Regularization can select a stable solution but cannot create independent evidence.'],
  related:'linear-regression'
 },
 {
  concept:'Interactions',topic:'Change the radio budget',
  title:'Can radio spending change the TV slope?',
  summary:'An interaction means that the prediction for one input depends on another. Here the same $1,000 step in TV spending can mean different sales gains at different radio budgets.',
  prompt:'Increase TV spending from $100k. The two vertical steps show extra units predicted at different radio budgets. Turn on the interaction. Do the gains still match?',
  controls:[['Radio budget',0,45,1,35,'k dollars'],['Model',0,1,1,0,'',['Additive','With interaction']]],
  run:function run(radio,interact){
    // Two separate least squares fits on all 200 markets.
    // Coefficients are rounded. Budgets and sales are in thousands.
    const additive = [2.92109991241,0.0457548151,0.18799422662,0]
    const product = [6.75022020308,0.01910107383,0.0288603399,0.00108649470]
    const [a,b,c,d] = interact ? product : additive
    const gains = [additive,product].map(fit => 1000*(fit[1]+fit[3]*radio))
    const slope = r => b+d*r
    const sales = (tv,r) => a+c*r+slope(r)*tv
    const extra = 1000*slope(radio)
    return {
      a,b,c,d,extra,gains,at150:sales(150,radio),
      bars:[['TV gain at $5k radio',1000*slope(5)],['TV gain at chosen radio',extra]],
      result:'With $'+radio+'k in radio ads, an extra $1,000 on TV predicts '+
        extra.toFixed(1)+' more units. At $5k in radio ads the gain is '+
        (1000*slope(5)).toFixed(1)+' units.'
    }
  },
  idea:'In the additive model each channel contributes separately. Radio shifts the line up or down. In the interaction model we also include TV spending multiplied by radio spending. Radio can now change the line’s tilt.',
  terms:[['Additive','The predicted gain from TV is the same at every radio budget. The lines are parallel.'],['Interaction','A product term lets the predicted gain from TV change as radio spending changes. At the same radio budget the two lines being compared overlap.'],['Linear in coefficients','Once TV, radio and their product are columns, the model multiplies each column by a coefficient and adds them. Least squares still works.']],
  derive:['Write TV as T and radio as R. Start with a + bT + cR. Add dTR to allow the effect of TV to vary with radio. We refit every coefficient in each model.',
    'Collect the terms containing TV. The new expression is (a + cR) + (b + dR)T. At a fixed radio budget the first part sets the height at T = 0. The second sets the slope.',
    'A $1,000 increase in TV means T increases by one. Multiply the slope by 1,000 for individual units. Compare with the slope at R = 5 to see how much the interaction contributes.'],
  deeper:['What if one feature is a category?', 'Let R be 0 or 1 for two categories. When R = 0 the line is a + bT. When R = 1 it becomes (a + c) + (b + d)T. The coefficient c changes the starting height and d changes the slope. With an intercept and several categories, use one fewer indicator than categories to avoid an exact dependency. Keep the main effects when including their interaction so changing the reference level does not change the model family.'],
  pitfall:'Adding the product raises training R² from about 0.897 to 0.968. Extra terms cannot worsen unpenalized least squares fit on these same rows. Check performance on new data before relying on that improvement.',
  edit:'In the product array set the last coefficient to 0. Compare the two slopes. They become equal, but they need not equal the additive fit because you did not refit the other coefficients.',
  quiz:['In the interaction model, what does the TV coefficient b by itself tell you?','The TV slope when radio spending is zero.','The TV slope at every radio budget.','The difference in radio budgets.',0,'The TV slope is b + dR. At R = 0 only b remains.'],
  hints:['','Keep the product term when collecting the TV terms.','It multiplies TV, so look for the change associated with one TV step.'],
  interview:['How would you make b describe a typical radio budget?', 'Subtract the sample mean from radio spending before forming the product. Refit with both main effects and an intercept. The fitted surface stays the same, but the new TV coefficient is its slope at the original mean radio budget.'],
  related:'linear-regression'
 },
 {
  concept:'Leverage and influence',topic:'Add one market',
  title:'How can one dot pull the whole line?',
  summary:'Start with the first 12 markets from Advertising. Add a hypothetical market. You control how unusual its TV budget is and how far its sales miss the original forecast.',
  prompt:'Compare a typical TV budget with a far larger one. Keep the sales surprise fixed. How much does the line move? Then try zero surprise.',
  controls:[['New TV budget',10,600,10,400,'k dollars'],['Sales surprise',-6,10,1,8,'k units']],
  run:function run(tv,surprise){
    // Sums over the first 12 markets, in thousands.
    const n = 12, x = 1299.7/n, y = 146.8/n
    const xx = 219152.27 - n*x*x
    const xy = 19634.22 - n*x*y
    const original = xy/xx
    const forecast = y + original*(tv-x)
    const observed = forecast+surprise
    const newX = (n*x+tv)/(n+1)
    const newY = (n*y+observed)/(n+1)
    const spread = xx + n/(n+1)*(tv-x)**2
    const slope = (xy + (tv-newX)*(observed-y))/spread
    const leverage = 1/(n+1) + (tv-newX)**2/spread
    const residual = observed - (newY+slope*(tv-newX))
    // The full residual sum of squares includes the cost of adding this row.
    const oldRSS = 2069.16-n*y*y-original*xy
    const rss = oldRSS + surprise**2*(1-leverage)
    const variance = rss/(13-2)
    const cooksD = surprise**2*leverage/(2*variance)
    return {
      x,y,original,forecast,observed,newX,newY,spread,slope,leverage,residual,variance,cooksD,
      bars:[['Before refit (k units)',surprise],['After refit (k units)',residual]],
      result:'The TV slope changes from '+(1000*original).toFixed(1)+' to '+
        (1000*slope).toFixed(1)+' units per $1,000. '+
        (surprise===0?'The new point is already on the line.':'The new line absorbs '+(100*leverage).toFixed(1)+'% of the surprise.')
    }
  },
  idea:'Move a dot far from the others horizontally and it gains leverage. That means it has the power to pull the line. Whether it actually does depends on how far it sits above or below the original prediction.',
  terms:[['Outlier','A surprising answer given its inputs. A large vertical miss is a clue.'],['Leverage','How much a dot can move its own fitted value. Only the inputs determine it.'],['Influence','How much the fitted model actually changes when you include or remove the dot. A high-leverage point that agrees with the line can leave it unchanged.']],
  derive:['Fit the original 12 markets and predict sales at the new budget. Add the surprise to create one hypothetical observation. The surprise is its error before the model sees it.',
   'Refit using all 13 points. Compute leverage h from the new budget’s squared distance to the new mean, divided by the new total squared spread, plus 1/13.',
   'The new fitted value moves by h times the surprise. The residual left after fitting is only (1 − h) times the surprise. A small residual can hide a large change in slope.'],
  deeper:['Measure influence with Cook’s distance','For p fitted coefficients including the intercept and residual variance estimate s², Cook’s distance is eᵢ²hᵢ / [p s²(1 − hᵢ)²]. It summarizes how much all fitted values change when observation i is removed. Here p = 2. The residual eᵢ equals (1 − hᵢ) times our sales surprise, so the squared (1 − hᵢ) terms cancel. Compare the largest values with the rest and refit without those rows to understand sensitivity. A flag is a reason to investigate.'],
  pitfall:'Budgets above $230.1k are outside this subset. The added point is an experiment. In real work, verify units and records, inspect residuals against fitted values for curves or widening spread, and check their time order for dependence before removing anything.',
  edit:'Force surprise to 0 at the start of run. Try a budget of $600k. If the slopes now match, does that mean leverage disappeared?',
  quiz:['The new dot is far to the right but exactly on the original line. What changes?', 'It has low leverage because its residual is zero.','It must change the fitted slope.','It has high leverage but leaves the fit unchanged.',2,'A distant budget gives it leverage. A zero surprise gives the model no reason to move.'],
  hints:['Only the inputs enter the leverage calculation.','The original fit already gives this point zero error.',''],
  interview:['Would you delete an influential observation?', 'First verify its source. Correct errors if you can. For a valid observation, compare fits with and without it, examine whether it belongs to the target population and consider a model that handles the observed pattern. Report how much the conclusion depends on that choice.'],
  lab:'regression',labTitle:'Add your own points in the lab'
 }
 ]
}
