// Each run function is also a standalone Code lesson.
// Regenerate Hitters summaries with qa/selection-data.py.
module.exports={
 title:'Choosing and shrinking linear models',
 intro:'Which baseball statistics help predict a player’s salary? Try keeping fewer inputs, shrinking their effects or combining them. Then see how easily chance can fool a search.',
 lessons:[
 {
  concept:'Subset selection',topic:'Follow the first choice',
  title:'Can the best single clue lose its place?',
  summary:'Can 1986 baseball statistics predict a player’s 1987 pay? Of five statistics tried alone, runs batted in (RBI) gives the smallest errors on the training players.',
  prompt:'Tap a row to learn what it measures. Move to three inputs. Forward must keep earlier picks. Best subset checks every trio. Does RBI still earn a spot?',
  controls:[['Inputs to keep',1,5,1,1],['Compare with',0,1,1,0,'',['Forward','Backward']]],
  run:function run(size,backward){
   const names=['Hits','At-bats','RBI','Walks','Home runs']
   // Index = five on/off switches. Bits 1, 2, 4, 8, 16 follow names above.
   // Each pair is [training, validation] RMSE in $1000 from a least squares fit.
   const errors=/*errors*/[[444.44807532034,470.76560562126],[407.00108727569,403.210447901],[415.33379942452,414.85494422282],[403.14012408344,403.47460412366],[402.28428260078,404.75157949739],[399.52930674271,395.73343040861],[402.07842815331,402.89239929232],[393.06122759404,392.61729216262],[410.34928332403,387.79670038267],[398.46873468093,374.92641736994],[404.97143610039,381.99752960847],[388.99792026116,370.37371401574],[394.47391244193,376.61062016381],[393.55546613885,373.74259474866],[394.12811332334,377.28828292562],[381.8007182808,365.51582381184],[422.8957652907,426.90061730425],[404.07792837561,394.81019011498],[410.94640202533,405.36395326837],[399.19026376784,391.34608872822],[399.72839492577,407.7960544668],[398.57447790324,400.3325974486],[399.67765911843,409.09964054359],[391.83606087195,399.33994617404],[404.32901955725,378.10458762152],[396.96324647534,371.03978252948],[402.12772685032,376.67607153159],[386.78811091271,362.51288414891],[392.66023610843,380.75813467404],[392.47813453913,378.71699860579],[391.10853596448,384.798903079],[380.24165551039,374.09264892031]]
   const labels=mask=>names.filter((_,j)=>mask & (1<<j))
   const subsets=errors.map((_,mask)=>mask)
   const bestOf=ids=>ids.reduce((a,b)=>errors[a][0]<=errors[b][0]?a:b)
   const path=[]
   let previous=backward?31:0
   for(let i=1;i<=5;i++){
    const k=backward?5-i:i
    const all=subsets.filter(id=>labels(id).length===k)
    const allowed=all.filter(id=>(id & previous)===(backward?id:previous))
    const mask=bestOf(allowed),best=bestOf(all)
    path[k]={mask,best,all,allowed}
    previous=mask
   }
   if(backward)path[5]={mask:31,best:31,all:[31],allowed:[31]}
   const selected=path[size]
   const {mask,best}=selected
   const method=backward?'Backward':'Forward'
   const difference=errors[mask][0]-errors[best][0]
   const result=mask===best?method+' and best subset agree here. Both pick '+labels(best).join(', ')+'.':
    method+' keeps '+labels(mask).filter(x=>!labels(best).includes(x)).join(', ')+'. Best subset uses '+labels(best).filter(x=>!labels(mask).includes(x)).join(', ')+' instead, lowering training error by $'+difference.toFixed(1)+'k.'
   return {names,errors,path,selected,method,result,
    bars:[['Best training RMSE',errors[best][0]],[method+' training RMSE',errors[mask][0]]]}
  },
  idea:'One player is one row. A clue is a column. Hits measure successes, at-bats count chances, RBI counts runs driven in, walks are free trips to first base and home runs are hits that let a batter score immediately. For each set of columns, fit a new line with one weight per column and a starting value. Two clues can say almost the same thing. After you have one, adding a different kind of clue can help more.',
  terms:[['Best subset','Try every combination of a given size. Keep the one with the lowest training error.'],['Forward','Start empty. Add one column at a time and refit all the weights. Earlier columns stay.'],['Backward','Start with all five. Remove one at a time, keeping the best fit available at each step.']],
  derive:['Fit on the same 197 players every time. Subtract predicted pay from actual pay, square each miss and sum them. That is the residual sum of squares, RSS.',
   'The root mean squared error (RMSE) is √(RSS / 197). It ranks the fits just like RSS and puts the error back in thousands of dollars. Smaller is better.',
   'Compare the sets available to each search. A better combination can be unreachable if reaching it would undo a previous decision.'],
  deeper:['How much work does the shortcut save?', 'Each input can be in or out. Five switches give 2⁵ = 32 sets including the empty model. Forward search fits one empty model and 5 + 4 + 3 + 2 + 1 candidates. For p inputs this grows as 1 + p(p + 1)/2. Ordinary backward selection needs an estimable full fit.'],
  pitfall:'Best here means lowest training error among these five columns at this size. The pool was chosen to illustrate a disagreement. We have yet to check how these fits predict other players.',
  edit:'Change the 0s in errors[a][0] and errors[b][0] to 1. You now search on validation errors. Why would that spoil validation as a final test? The displayed bars still report training error.',
  quiz:['Why can forward search miss the best trio?', 'It never changes the first weight.','It cannot remove an earlier pick.','It always uses fewer training players.',1,'It refits all the weights, but keeps each selected column. Here the best trio needs three places without RBI.'],
  hints:['The weights are fitted again at every step.','','All fits use the same 197 players.'],
  interview:['Would you search every subset of 40 features?', 'That means over a trillion sets. Consider a greedy path or a regularized fit. Evaluate the entire selection procedure inside each training fold. Check whether correlated features trade places across splits.'],
  companion:['isl-choosing-model-size','Test on the other 66 players →']
 },
 {
  concept:'Model size',topic:'Check the last addition',
  title:'When does another clue hurt?',
  summary:'Fit on 197 players. Check the size of the misses on 66 other players. Watch what happens when you add home runs.',
  prompt:'Move from four inputs to five. What happens to the dashed validation line? Switch to adjusted R². Does that rule choose the same model?',
  controls:[['Number of inputs',0,5,1,4],['Choose by',0,3,1,0,'',['Validation','Cₚ','BIC','Adj. R²']]],
  run:function run(size,rule){
   // Best training fit at each size, including the mean-only baseline.
   // Pairs are training and validation RMSE in thousands of dollars.
   const scores=/*winners*/[[444.44807532034,470.76560562126],[402.28428260078,404.75157949739],[394.47391244193,376.61062016381],[388.99792026116,370.37371401574],[381.8007182808,365.51582381184],[380.24165551039,374.09264892031]]
   // Same five feature bits as the previous lesson, chosen by training error.
   const winningMasks=/*winningMasks*/[0,4,12,11,15,31]
   const inputs=['Hits','At-bats','RBI','Walks','Home runs'].filter((_,j)=>winningMasks[size] & (1<<j))
   const n=197, variance=scores[5][0]**2*n/(n-6)
   const rows=scores.map(([train,valid],k)=>{
    const mse=train**2,d=k+1
    const cp=mse+2*d*variance/n
    const bic=mse+Math.log(n)*d*variance/n
    const adjusted=1-mse*(n-1)/((n-d)*scores[0][0]**2)
    return [valid,cp,bic,adjusted]
   })
   const cost=values=>values[rule]*(rule===3?-1:1)
   const winner=rows.reduce((a,b,k)=>cost(b)<cost(rows[a])?k:a,0)
   const [train,valid]=scores[size]
   const name=['Validation','Cₚ','BIC','Adjusted R²'][rule]
   const change=size?valid-scores[size-1][1]:0
   const delta=size?'Versus size '+(size-1)+', validation RMSE '+(change>0?'rises':'falls')+' by $'+Math.abs(change).toFixed(1)+'k.':'Zero inputs predicts the training mean for everyone.'
   return {scores,rows,variance,winner,name,change,inputs,
    bars:[['Training RMSE',train],['Validation RMSE',valid]],
    result:delta+' '+name+' favors '+winner+' inputs on this split.'}
  },
  idea:'At each size, pick the subset using training data alone. Now freeze those choices and score each model on the other players. Home runs reduce training misses a little, but the model misses by more on the validation group. Extra flexibility can fit accidents of this sample.',
  terms:[['Validation','Measure error on held-out rows. Once used to choose a size, they have influenced your decision.'],['Cₚ and BIC','Add a cost for each fitted coefficient to training error. Here BIC charges more, since ln(197) exceeds 2. Lower wins.'],['Adjusted R²','Ask how much variation the fit explains after allowing for the number of weights. Higher wins.']],
  derive:['Size k has d = k + 1 weights including the intercept. Minimize RSS, the sum of squared misses. A larger model could always set its new weight to zero, so the best training error cannot rise.',
   'Estimate noise variance s² from full-model RSS / (197 − 6). On the mean squared error scale, add 2d s² / 197 for Cₚ or ln(197)d s² / 197 for this BIC approximation.',
   'Compare the selected rule across all six sizes. Validation measures mistakes on different players. Adjusted R² compares RSS / (197 − d) with the sample variance of pay.'],
  deeper:['Why do software scores look different?', 'For Gaussian errors with fixed variance, −2 log likelihood equals RSS / σ² plus a constant. AIC adds 2d and BIC adds d ln n. Multiplying by σ²/n gives the scale here. We plug in one common variance estimate. Estimating variance separately gives a log RSS form. Other Cₚ conventions rescale or subtract constants.'],
  pitfall:'These 66 players helped choose a size. They cannot give an unbiased final score for that decision. The five-column pool also came from exploration. Search within training folds and keep a separate test set. Penalized scores can underestimate the cost of searching many subsets.',
  edit:'Replace Math.log(n) with 2. Inspect the BIC and Cₚ entries in rows by returning them as bars. Why do the penalties now agree?',
  quiz:['Which rule would choose all five here?', 'Lowest training error','Lowest validation error','Lowest Cₚ',0,'Training keeps improving. Validation and Cₚ favor four, while adjusted R² also happens to favor five.'],
  hints:['','Follow the validation line at five.','Cₚ charges for the extra weight.'],
  interview:['How would you choose between two nearly tied sizes?', 'Repeat the search within each training fold and compare paired errors on the same validation folds. The one-standard-error rule favors the simplest size within one estimated standard error of the best score. Treat it as a heuristic. Report performance on an untouched test or use nested validation.'],
  related:'cross-validation-and-tuning',companion:['isl-cross-validation','See how folds work →']
 },
 {
  concept:'Ridge and lasso',topic:'Turn down two weights',
  title:'What happens when two clues overlap?',
  summary:'Players with more chances to bat tend to get more hits. A model using both can give them large, opposing weights. A larger penalty (λ) discourages large weights. A zero weight means the model ignores that input.',
  prompt:'With lasso, go from 0.01 to 0.02. At-bats drops out. Does the salary error fall too? Switch to ridge to see why shrinking can also change a sign.',
  controls:[['Penalty λ',0,.5,.01,0],['Follow the weights',0,1,1,1,'',['Ridge','Lasso']]],
  run:function run(lambda,method){
   // Standardized training columns H = hits, A = at-bats, Y = salary.
   // r = corr(H,A), p = corr(H,Y), q = corr(A,Y), then means and scales.
   const [r,p,q,mh,ma,my,sh,sa,sy]=
    /*training*/[0.96647415573,0.40176007601,0.35598041865,106.90862944162,402.08121827411,506.86974619289,45.96668156238,149.95448887426,444.44807532034]
   // Averages of H², HA, HY, A², AY, Y² on the validation rows.
   const [hh,ha,hy,aa,ay,yy]=
    /*holdout*/[0.84245612869,0.80635631646,0.54121229596,0.84635650847,0.50272543781,1.12193421185]
   function fit(l){
    // Minimize mean squared error / 2 plus the penalty.
    const d=1+l
    const ridge=[(d*p-r*q)/(d*d-r*r),(d*q-r*p)/(d*d-r*r)]
    const soft=x=>Math.sign(x)*Math.max(0,Math.abs(x)-l)
    let a=0,b=0
    for(let i=0;i<600;i++){
     const last=b
     a=soft(p-r*b)
     b=soft(q-r*a)
     if(Math.abs(last-b)<1e-13)break
    }
    return [ridge,[a,b]]
   }
   const [ridge,lasso]=fit(lambda)
   const validation=([a,b])=>sy*Math.sqrt(yy+a*a*hh+b*b*aa+2*(a*b*ha-a*hy-b*ay))
   const errors=[ridge,lasso].map(validation)
   const path=Array.from({length:51},(_,i)=>fit(i/100)[method])
   const [a,b]=[ridge,lasso][method]
   const name=method?'Lasso':'Ridge'
   const kept=[a,b].filter(v=>v!==0).length
   const result=lambda===0?'Both recover the same least squares fit. Hits and at-bats get opposite signs.':
    name+(kept===2?' uses both counts.':kept===1?' drops at-bats and keeps hits.':' predicts the training mean for everyone.')+' Validation RMSE is $'+errors[method].toFixed(1)+'k.'
   return {r,p,q,sh,sa,sy,ridge,lasso,errors,path,validationPath:path.map(validation),name,a,b,result,
    bars:[['Hits weight',a],['At-bats weight',b]]}
  },
  idea:'Many players with high hit counts also came to bat often. Two very different sets of weights can make similar predictions on these players. A penalty gives the fit a reason to prefer smaller weights, which can make predictions less sensitive to small changes in the sample.',
  terms:[['Standardize','Subtract the training mean and divide by the training standard deviation. We do this for both counts and pay. One weight means the predicted change in salary standard deviations for one standard deviation of that input, holding the other fixed.'],['Ridge','Charge for squared weights. It usually keeps both inputs.'],['Lasso','Charge for absolute weights. A small enough contribution gets cut to exactly zero.']],
  derive:['Let a and b weight standardized hits and at-bats. Minimize half the mean squared error plus a charge. The centered intercept is zero and gets no penalty.',
   'Ridge adds λ(a² + b²)/2. Lasso adds λ(|a| + |b|). For lasso, hold one weight fixed and find the other input’s average product with the remaining target. Pull this value toward zero by λ, stopping at zero. Alternate until stable.',
   'Use the training means and scales for all 66 unseen players. Convert standardized prediction misses back to dollars before interpreting RMSE. Tune the two methods separately.'],
  deeper:['Why can lasso hit zero?', 'At zero the possible slopes of λ|b| fill [−λ, λ]. If the loss slope lies inside, the penalty can cancel it there. For ridge the penalty slope λb vanishes at zero. For correlated columns ridge solves (XᵀX/n + λI)β = Xᵀy/n. Individual weights can even change sign as λ grows, while their combined length shrinks.'],
  pitfall:'A zero coefficient says the fitted model can do without that column at this penalty. A correlated substitute may have taken its place. Without scaling, a change from units to thousands changes the price of an equivalent prediction.',
  edit:'Replace the final [a,b] inside fit with [0,0]. This makes the lasso prediction the average training salary. Compare validation RMSE with a small penalty.',
  quiz:['Lasso drops at-bats. What did you learn?', 'At-bats have no relation to pay.','Ridge must drop them too.','Hits alone survived this penalty.',2,'Selection depends on the other inputs, the sample and the penalty. It cannot tell us which factor causes pay.'],
  hints:['Check how often hits and at-bats move together.','Ridge charges for squares, so the incentive to shrink weakens near zero.',''],
  interview:['What if my lasso picks a different variable every time?', 'Check correlations and selection frequencies across resamples. Several columns may carry nearly interchangeable information. Compare predictions and stability with ridge or elastic net. Fit the scaler inside each fold and choose the penalty using validation.'],
  related:'ridge-and-lasso'
 },
 {
  concept:'PCR and PLS',topic:'Read one player’s prediction',
  title:'What gets lost when we combine two clues?',
  summary:'Hits and batting chances often rise together. Can we predict pay from one number that combines them? PCR keeps the biggest differences between players. PLS also looks at how the counts move with pay.',
  prompt:'Try player B with two scores. Does the miss grow even as the group error falls? Switch to A and watch which numbers change. A miss is the gap between predicted and recorded pay.',
  controls:[['Validation player',0,2,1,0,'',['A','B','C']],['Scores to keep',1,2,1,1,'',['One','Two']]],
  run:function run(player,count){
   // Correlations, means and population SDs from the 197 training rows.
   const [r,p,q,mh,ma,my,sh,sa,sy]=
    /*training*/[0.96647415573,0.40176007601,0.35598041865,106.90862944162,402.08121827411,506.86974619289,45.96668156238,149.95448887426,444.44807532034]
   const [hh,ha,hy,aa,ay,yy]=
    /*holdout*/[0.84245612869,0.80635631646,0.54121229596,0.84635650847,0.50272543781,1.12193421185]
   const players=/*players*/[[110.0,341.0,560.0],[163.0,614.0,1900.0],[140.0,522.0,200.0]]
   const [hits,atBats,actual]=players[player]
   const h=(hits-mh)/sh,t=(atBats-ma)/sa
   function fit(u,v,d=count){
    // First component direction (u,v). Regress standardized salary on its score.
    const length=Math.hypot(u,v)
    u/=length; v/=length
    const slope=(p*u+q*v)/(1+2*r*u*v)
    // Two independent scores span both columns: same fit as ordinary regression.
    const a=d===1?slope*u:(p-r*q)/(1-r*r)
    const b=d===1?slope*v:(q-r*p)/(1-r*r)
    const guess=my+sy*(a*h+b*t)
    const error=sy*Math.sqrt(yy+a*a*hh+b*b*aa+2*(a*b*ha-a*hy-b*ay))
    return {u,v,slope,a,b,guess,error,score:u*h+v*t}
   }
   const pcr=fit(1,1),pls=fit(p,q)
   const comparison=[1,2].map(d=>fit(1,1,d))
   const retained=count===1?(1+r)/2:1
   return {h,t,hits,atBats,my,sy,actual,pcr,pls,retained,p,q,r,comparison,baseline:sy*Math.sqrt(yy),
    bars:[['PCR',pcr.guess],['PLS',pls.guess],['Recorded',actual]],
    result:count===1?'PCR keeps '+(100*retained).toFixed(1)+'% of the variation in the two batting counts. Salary never enters that percentage. Guessing the training average for everyone gives $'+(sy*Math.sqrt(yy)).toFixed(1)+'k RMSE.':
     'Both methods can now use the difference between the scaled counts. The group error falls, but the PCR miss for this player '+(Math.abs(actual-pcr.guess)>Math.abs(actual-comparison[0].guess)?'grows. An improvement for the group can hide individual losses.':'shrinks too. See if that holds for player B.')}
  },
  idea:'A player can get 110 hits in 341 at-bats. That is slightly more hits than average in fewer chances than average. Adding the standardized counts hides some of this contrast. A second score can recover it.',
  terms:[['PCR','Principal components regression first finds the direction with the most input variation. It then fits salary using the resulting score.'],['PLS','Partial least squares uses salaries to find its first direction. It weights the two inputs by how much each moves with pay.'],['Score','One new number per player, formed by mixing the original inputs.']],
  derive:['Standardize both counts. The two standardized columns have equal variance and positive correlation r, so their sum varies more than their difference. Scale the sum by 1/√2 to get the first PCR score.',
   'For PLS, start with the two training correlations with standardized salary. Divide by the length of that pair to get a unit direction. For either first score, fit a slope using covariance with salary divided by score variance.',
   'With both scores the model has access to every direction in the two inputs. It recovers ordinary least squares. Compare validation RMSE across all 66 players as well as the highlighted prediction.'],
  deeper:['Where did 98% come from?', 'The standardized input covariance matrix has ones on the diagonal and r off it. Its eigenvalues are 1 + r for the sum direction and 1 − r for the contrast. The first fraction is (1 + r)/2. Pay never enters this ratio. The second component can still contain valuable information about pay.'],
  pitfall:'PLS uses the outcome and can chase noise. PCR can discard useful variation. Fit the scaling, components and regression again inside each training fold. Choose the number of components on validation performance.',
  edit:'In fit(p,q), replace p and q with 1 and 1. Do the one-score predictions still differ?',
  quiz:['PCR retains 98% of the input variance. What follows?', 'It explains 98% of salary variation.','Hits and at-bats mostly move together.','It predicts 98% of players correctly.',1,'The percentage describes the two standardized input columns. It says nothing directly about accuracy or salary variation.'],
  hints:['Ask whether the calculation used salaries.','','These predictions are dollar amounts. We measure misses in dollars.'],
  interview:['Why might PLS need fewer components?', 'PCR ranks directions by predictor variance, so several unrelated directions can come first. PLS uses covariance with the outcome to guide the search. This can find predictive structure earlier, at the cost of more ways to fit accidental correlations.'],
  companion:['isl-principal-components','Explore the geometry of PCA →'],related:'pca-svd'
 },
 {
  concept:'High dimensions',topic:'Search through pure noise',
  title:'Can a useless clue look perfect?',
  summary:'ISL’s NCI60 data has 6,830 gene measurements per cell line. Imagine replacing each reading with a fair coin flip. How often could one column copy a hidden yes/no label just by luck?',
  prompt:'Start with one random column. Switch to 6,830 and pick the closest match to the training labels. Check it on 20 unseen rows. How many training rows make a perfect copy unlikely?',
  controls:[['Training rows',5,25,1,10],['Columns searched',0,3,1,0,'',['1','100','1,000','6,830']]],
  run:function run(n,index){
   const columns=[1,100,1000,6830][index]
   // Require an exact copy. A reversed pattern does not count.
   const one=2**(-n)
   const chance=-Math.expm1(columns*Math.log1p(-one))
   const expected=one*columns
   const percent=p=>p>.9999?'over 99.99%':p<.0001?'under 0.01%':(p*100).toFixed(2)+'%'
   // Simulate match or miss against fixed labels. Each bit is one fair flip.
   // Two words per column keep the same rows when we widen the search.
   function draw(seed){
    let best=-1,id=0,train,fresh,copies=0
    function word(){
     seed=(seed+0x6D2B79F5)>>>0
     let z=Math.imul(seed^seed>>>15,seed|1)
     z^=z+Math.imul(z^z>>>7,z|61)
     return (z^z>>>14)>>>0
    }
    for(let j=1;j<=columns;j++){
     const a=word(), b=word()
     let right=0
     for(let k=0;k<n;k++)right+=(a>>>k)&1
     if(right===n)copies++
     // Tie goes to the first column. Only training rows decide.
     if(right>best){best=right;id=j;train=a;fresh=b}
    }
    const bits=(v,m)=>Array.from({length:m},(_,i)=>(v>>>i)&1)
    return {id,copies,training:bits(train,n),test:bits(fresh,20)}
   }
   const trials=[1,2,3].map(draw)
   return {one,chance,columns,expected,trials,
    bars:[['One column (%)',100*one],['At least one (%)',100*chance],['Fresh accuracy (%)',50]],
    result:'Across '+columns.toLocaleString('en-US')+' random '+(columns===1?'column':'columns')+', the chance of at least one perfect copy is '+percent(chance)+'. A chosen noise column still averages 50% accuracy on fresh rows.'}
  },
  idea:'Say the first three labels are yes, no, yes. Only heads, tails, heads will copy them if heads means yes. That is one of eight equally likely patterns. Matching an entire column is much harder. But each extra column gives chance another try. A perfect training record can come entirely from the size of the search.',
  terms:[['High dimensional','There are many inputs relative to the number of independent rows.'],['Perfect copy','All flips in one column equal the corresponding labels. We fix the rule before looking.'],['Fresh accuracy','How often the selected rule matches new labels. Fresh flips are independent of every choice we made.']],
  derive:['Hold the labels fixed. Each row matches with probability ½. For n independent rows multiply ½ by itself n times. This gives q = 2⁻ⁿ for one column.',
   'One column fails with probability 1 − q. For p independent columns, all fail with probability (1 − q)ᵖ. Subtract from 1 to get the chance that at least one succeeds.',
   'After selection, try the chosen column on one new row. A new fair flip is independent of the answer even if every training flip matched. The expected accuracy is still ½.'],
  deeper:['What changes when p exceeds n?', 'The design matrix has rank at most n. With more columns than rows, different weight vectors can give identical training predictions. Full row rank even permits interpolating any numeric target. A penalty can pick a solution, but only independent evaluation can tell us how well it travels.'],
  pitfall:'Real genes are correlated, continuous measurements. This coin experiment only borrows the column count. If you screen using all labels and then split, the validation labels have already helped select the inputs.',
  edit:'Count either an exact copy or its complete opposite as a hit. Multiply one by 2. Why does the fresh accuracy stay at 50% even if you learn to flip the answer?',
  quiz:['Where should you select the most promising genes when using cross-validation?', 'Once on all rows','After reviewing the test results','Inside each training fold',2,'Each validation fold must be absent from screening as well as fitting. Otherwise even pure noise can look useful.'],
  hints:['The held-out labels would guide the selection.','Using the test results makes them part of model selection.',''],
  interview:['How would you test whether my pipeline exploits chance?', 'Permute labels under an appropriate null, respecting groups or other exchangeability restrictions. Repeat all screening, tuning and scoring for each permutation. Compare with the original score. Also audit fold boundaries, duplicates and features available at prediction time.'],
  related:'multiple-tests-and-stopping',companion:['isl-finding-similar-stations','Return to the actual NCI60 data →']
 }
 ]
}
