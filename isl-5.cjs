// ISL 5. Every run function executes independently in the Code tab.
// Reproduce derived inputs and reference fits with qa/resampling-data.py.
module.exports = {
 title:'Cross-validation and the bootstrap',
 intro:'Test a mileage prediction on cars the model has never seen. Then use repeated samples to measure uncertainty in an estimate.',
 lessons:[
 {
  concept:'Validation split',topic:'Hold back half the cars',
  title:'Would the same model pass a different test?',
  summary:'A car’s horsepower is a clue to its miles per gallon (mpg). Fit a line on half the cars. Only the other half can tell you how well it predicts unseen cars.',
  prompt:'Follow the ringed 180 hp car. Switch from A to B. Its mileage stays at 12 mpg, but now it helps fit the line. Does the validation error move?',
  controls:[['Split',0,2,1,0,'',['A','B','C']],['Model',1,2,1,1,'',['Line','Curve']]],
  run:function run(split,degree){
    // Sums over n cars: n, x, x², x³, x⁴, y, y², xy, x²y.
    // x = (horsepower - 100) / 50. y = miles per gallon.
    const all=/*allCars*/[392.0,35.04,234.8496,255.38736,583.20348864,9190.8,239305.74,-1007.224,4288.24904]
    const training=/*splits*/[[196.0,26.28,134.3984,167.477424,382.60708928,4535.0,116249.28,-321.976,2418.63552],[196.0,5.72,106.208,101.994752,244.14067904,4679.4,123614.7,-708.692,2032.52656],[196.0,3.52,108.688,102.326704,232.46688832,4788.8,128780.92,-809.794,2077.75156]]
    const train=training[split]
    const valid=all.map((v,i)=>v-train[i])
    const [n,x,xx,xxx,xxxx,y,yy,xy,xxy]=train
    // Least squares with centered columns x and x².
    const A=xx-x*x/n, B=xxx-x*xx/n, C=xxxx-xx*xx/n
    const D=xy-x*y/n, E=xxy-xx*y/n
    const c=degree===1?0:(A*E-B*D)/(A*C-B*B)
    const b=(D-B*c)/A
    const a=(y-b*x-c*xx)/n
    function mse([n,x,xx,xxx,xxxx,y,yy,xy,xxy]){
      // Expand the sum of (y - a - bx - cx²)², then divide by n.
      return (yy+n*a*a+b*b*xx+c*c*xxxx+2*a*b*x+2*a*c*xx+
              2*b*c*xxx-2*(a*y+b*xy+c*xxy))/n
    }
    const fits=mse(train), held=mse(valid)
    const dots=preview()
    // Prefer the 180 hp car unless it was part of the training set.
    const focus=dots.findIndex(row=>row[0]===180)
    const hidden=dots[focus][split+2]?dots.findIndex(row=>!row[2+split]):focus
    const [hp,actual]=dots[hidden]
    const u=(hp-100)/50
    const prediction=a+b*u+c*u*u
    return {
      a,b,c,dots,fits,held,hp,actual,prediction,hidden,focus,
      bars:[['Train MSE',fits],['Validation MSE',held]],
      result:'On split '+'ABC'[split]+', the '+(degree===1?'line':'curve')+' has a validation RMSE of '+Math.sqrt(held).toFixed(2)+
        ' mpg. '+(held<fits?'This half was easier to predict than the training half.':'The validation error is larger than the training error.')
    }
    // 20 display rows. Horsepower, mpg, then training indicators for A, B and C.
    function preview(){return /*dots*/[[53.0,33.0,0.0,1.0,1.0],[54.0,23.0,0.0,1.0,0.0],[65.0,46.6,1.0,1.0,0.0],[65.0,34.4,1.0,0.0,0.0],[70.0,26.0,0.0,1.0,0.0],[72.0,15.0,1.0,0.0,1.0],[75.0,36.0,0.0,1.0,1.0],[85.0,21.0,1.0,0.0,1.0],[90.0,29.8,1.0,0.0,0.0],[100.0,16.0,0.0,0.0,0.0],[100.0,23.7,1.0,0.0,1.0],[115.0,25.0,1.0,0.0,0.0],[130.0,18.0,1.0,1.0,1.0],[132.0,32.7,0.0,0.0,1.0],[140.0,13.0,0.0,0.0,0.0],[145.0,19.2,0.0,1.0,1.0],[153.0,14.0,1.0,1.0,1.0],[180.0,12.0,0.0,1.0,0.0],[200.0,10.0,0.0,0.0,1.0],[230.0,16.0,1.0,1.0,0.0]]}
  },
  idea:'Imagine covering the mpg column for 196 cars in ISL’s Auto data. Learn the relationship using the other 196. Freeze that rule and use it to guess the hidden values. Only then uncover them and measure the misses.',
  terms:[['Training set','The only cars that decide where the line goes. Changing the split refits the model.'],['Validation set','The cars used to compare choices such as a line or a quadratic curve. Each split here is a fixed shuffle, so you can repeat a comparison.'],['MSE and RMSE','Square each miss and average the squares to get mean squared error. Its square root, RMSE, puts the result back in mpg. Large misses count heavily.']],
  derive:['Separate the rows before fitting. Use horsepower to predict mpg. We rescale the input as x = (horsepower − 100) / 50. A line uses an intercept and x. The curve also uses x².',
   'Fit by least squares using only the training half. Look at the ringed validation car. Subtract the prediction from its recorded mpg. Square the difference.',
   'Repeat for all 196 validation cars. Add the squared misses and divide by 196. Compare models on identical splits so the difficulty of the test stays fixed.'],
  deeper:['How do the sums in Code fit a curve?', 'Let u and v be the centered x and x² columns. Let A = uᵀu, B = uᵀv and C = vᵀv. The least squares conditions give Ab + Bc = uᵀy and Bb + Cc = vᵀy. Solve these two equations and restore the intercept from the means. The validation sums enter only after a, b and c are fixed.'],
  pitfall:'A lucky split can make a model look better. Repeating on many splits reveals this sensitivity. If you use validation results to pick a model, save untouched data for a final evaluation. Random splits assume future cars resemble this sample.',
  edit:'Replace degree===1 with true. The quadratic coefficient is now always zero. Compare both choices on the same split.',
  quiz:['On split B, validation error is lower than training error. What follows?', 'The code must have used hidden answers.','The validation cars might simply be easier.','Future cars will always have lower error.',1,'The two halves contain different cars. A lower validation score on a particular split can occur even with a clean separation.'],
  hints:['Inspect the fit. Which sums determine the coefficients?','','Try split C before generalizing.'],
  interview:['When would a random split give an optimistic answer?', 'If variants of the same car appear on both sides, a model can benefit from near duplicates. Group related vehicles for a new-model question. To forecast next year, train only on earlier years and evaluate on later ones. Fit learned preprocessing inside the split.'],
  related:'split-without-leakage'
 },
 {
  concept:'Leave-one-out',topic:'Hide one answer',
  title:'How much did a car help predict itself?',
  summary:'Remove one car, fit again on the other 391 and predict the missing mpg. Repeat once per car. This is leave-one-out cross-validation.',
  prompt:'This 230 hp car got 16 mpg. The straight line predicts less than 4 mpg even with its answer. Try Curve. Compare the guesses with and without the car.',
  controls:[['Car by horsepower',0,3,1,0,'',['230 hp','65 hp','130 hp','132 hp']],['Model',1,2,1,1,'',['Line','Curve']]],
  run:function run(index,degree){
    const all=/*allCars*/[392.0,35.04,234.8496,255.38736,583.20348864,9190.8,239305.74,-1007.224,4288.24904]
    const rows=/*chosen*/[[230.0,16.0],[65.0,46.6],[130.0,18.0],[132.0,32.7]]
    const [hp,actual]=rows[index], t=(hp-100)/50
    const one=[1,t,t*t,t**3,t**4,actual,actual**2,t*actual,t*t*actual]
    function fit([n,x,xx,xxx,xxxx,y,yy,xy,xxy]){
      const A=xx-x*x/n,B=xxx-x*xx/n,C=xxxx-xx*xx/n
      const D=xy-x*y/n,E=xxy-xx*y/n
      const c=degree===1?0:(A*E-B*D)/(A*C-B*B)
      const b=(D-B*c)/A, a=(y-b*x-c*xx)/n
      const u=t-x/n, v=t*t-xx/n
      const leverage=1/n+u*u/A+(degree===1?0:(v-B*u/A)**2/(C-B*B/A))
      return {a,b,c,leverage,prediction:a+b*t+c*t*t}
    }
    const full=fit(all)
    const refit=fit(all.map((v,j)=>v-one[j]))
    const residual=actual-full.prediction
    const corrected=residual/(1-full.leverage)
    const omitted=actual-refit.prediction
    // If this row's answer changes by d, the full prediction changes by h × d.
    // The model trained without that row has exactly the same inputs.
    const changes=Array.from({length:11},(_,j)=>full.prediction+(j-5)*full.leverage)
    // Independent reference from 392 direct refits per model.
    const mse=/*loo*/[24.2315135179,19.2482131245]
    return {
      hp,actual,full,refit,residual,corrected,omitted,changes,mse:mse[degree-1],
      bars:[['Original miss',residual],['Shortcut',corrected],['Refit miss',omitted]],
      result:'Hiding this car increases its absolute miss by '+(Math.abs(omitted)-Math.abs(residual)).toFixed(3)+
        ' mpg. Across all 392 omissions, the '+(degree===1?'line':'curve')+' has an RMSE of '+
        Math.sqrt(mse[degree-1]).toFixed(2)+' mpg.'
    }
  },
  idea:'A car near the edge of the horsepower range can pull a line toward itself. Its training miss can understate the error you would make without it. Hiding that car means removing its influence and solving for new coefficients.',
  terms:[['Residual','Actual mpg minus predicted mpg. A negative value means we guessed too high.'],['Leverage','How much a fitted value responds to its own answer. An unusual input can have high leverage even if its prediction is accurate.'],['Leave-one-out error','One held-out prediction per car. We average the 392 squared errors. Changing the highlighted car shows a different contribution to that same average.']],
  derive:['Fit on all 392 cars. Compute the signed miss for the selected one. This residual comes from a model that saw the answer.',
   'Subtract that row’s contribution to the sums in the first lesson. Fit again. The selected row has no say in this second prediction.',
   'For ordinary least squares there is a shortcut. Divide the original residual by 1 minus its leverage. Compare with the direct refit before squaring.'],
  deeper:['Why divide by 1 − h?', 'Let x be the selected feature column vector including the intercept, and A = XᵀX. Write β for the full fit and β₋ for the fit without this row. Subtracting the normal equations gives A(β − β₋) = x(y − xᵀβ₋). Multiply by xᵀA⁻¹. With h = xᵀA⁻¹x, the original residual equals (1 − h) times the omitted residual. This needs fixed columns and full rank after deletion.'],
  pitfall:'With h close to one the shortcut becomes sensitive to rounding. Check by direct refitting. For a learned pipeline including feature selection, repeat the entire pipeline without the row. The fixed-design formula cannot account for changing columns.',
  edit:'Replace corrected with just residual. Pick 230 hp and the curve. The shortcut and the direct refit should now disagree.',
  quiz:['The original miss is −3 mpg and leverage is 0.25. What is the omitted miss?', '−4 mpg','−2.25 mpg','4 mpg',0,'Divide −3 by 0.75. Omitting the row magnifies this residual while preserving its sign.'],
  hints:['','Divide by 1 − h. Multiplying reverses the correction.','The sign tells us which way we missed.'],
  interview:['Why use five or ten folds if leave-one-out uses more training data?', 'Leave-one-out often has small training-size bias, but many fits can be costly and the training sets overlap heavily. Their errors can be highly correlated. Five or ten folds often balance cost and variability. Respect groups and time even when a random split is convenient.'],
  companion:['isl-leverage-and-influence','Revisit leverage in Chapter 3'],
  related:'linear-regression'
 },
 {
  concept:'K-fold cross-validation',topic:'Rotate the hidden group',
  title:'How can every car get a fair turn?',
  summary:'Can weight predict whether a car gets at least 25 mpg? Divide 12 cars into groups called folds. Each group takes one turn as the hidden test.',
  prompt:'Orange cars sit out together. Blue cars with the closest weights vote. Try three voters per car. Then add folds. Which change shrinks the hidden group?',
  controls:[['Folds',0,4,1,1,'',['2','3','4','6','12']],['Voters per car (k)',1,5,2,1]],
  run:function run(choice,k){
    // Weight in pounds, 1 if the car gets at least 25 mpg.
    const cars=/*cars*/[[1795,1],[1990,1],[2605,1],[2489,0],[2725,0],[2124,0],[2205,1],[2075,1],[3060,0],[2245,1],[2957,0],[2228,1]]
    const folds=[2,3,4,6,12][choice]
    const ids=cars.map((_,i)=>i)
    function vote(i,train){
      const distance=j=>Math.abs(cars[j][0]-cars[i][0])
      const nearest=train.slice().sort((a,b)=>distance(a)-distance(b)||a-b).slice(0,k)
      const yes=nearest.reduce((s,j)=>s+cars[j][1],0)
      const guess=Number(yes>k/2)
      return {id:i,nearest,yes,guess,wrong:guess!==cars[i][1]}
    }
    const rounds=Array.from({length:folds},(_,f)=>{
      const train=ids.filter(i=>i%folds!==f)
      const test=ids.filter(i=>i%folds===f)
      const votes=test.map(i=>vote(i,train))
      return {train,test,votes,misses:votes.filter(v=>v.wrong).length}
    })
    const wrong=rounds.reduce((s,r)=>s+r.misses,0)
    const apparent=ids.filter(i=>vote(i,ids).wrong).length
    return {
      cars,rounds,wrong,apparent,
      bars:[['On training cars',apparent],['Held out',wrong]],
      result:'The '+folds+' rounds miss '+wrong+' of 12 cars ('+(100*wrong/12).toFixed(1)+
        '%). Scoring on the same cars used for training misses '+apparent+' of 12.'
    }
  },
  idea:'This small Auto exercise uses a fixed sample of 12 so you can follow every prediction. The hidden car’s weight is known. Only its answer is covered. Find the training cars closest in weight and let their answers vote.',
  terms:[['Folds','The number of groups determines which cars sit out together. Every car is hidden once.'],['Neighbors','The number of eligible training cars that vote on a prediction. Ties in distance favor the smaller car ID.'],['Classification error','Count one for each wrong label and zero for a match. Divide the total mistakes by the total held-out predictions.']],
  derive:['Deal the cars into folds in turn. In the first round, hold out the first group and train only on the others.',
   'For the first held-out car, compare weight gaps to every training car. Take the closest k. If more than half get at least 25 mpg, predict yes.',
   'Rotate the hidden group. Add the mistake counts and divide by 12. If fold sizes differ, weighting each fold’s rate by its size gives every car equal weight.'],
  deeper:['Two different choices called k','Nearest neighbors uses k to control how local its predictions are. K-fold validation uses K to set the number of holdouts. For each candidate k, reuse the same K splits. If you tune k and need a performance estimate without a separate test, repeat the entire tuning process inside the training portion of each outer fold.'],
  pitfall:'The one-neighbor rule gets a perfect training score here because each weight is unique and a car is its own closest match. A held-out car cannot vote for itself. Twelve cars are too few for reliable performance claims.',
  edit:'Replace vote(i,train) in the test.map call with vote(i,ids). Set one neighbor. Why does the error collapse? Restore the code to remove the leak.',
  quiz:['After picking the neighbor count with the lowest validation error, how can you check that choice fairly?', 'Report that minimum as unbiased.','Let all 12 cars vote for themselves.','Evaluate once on untouched cars.',2,'A setting can win partly by luck on these folds. New examples test how well the entire choice transfers.'],
  hints:['You used these labels to choose the winner.','Did the rule see the answer before voting?',''],
  interview:['How would you handle several records per vehicle?', 'If the next task is prediction on new vehicles, assign each vehicle to a single fold. Otherwise a model may recognize a car it saw before. For future observations of known vehicles, a chronological split may match the task better.'],
  related:'cross-validation-and-tuning'
 },
 {
  concept:'Bootstrap sampling',topic:'Draw a row, put it back',
  title:'Why does the same row show up twice?',
  summary:'The bootstrap makes a new sample from the rows you already have. After every draw, put the chosen row back. It can be picked again.',
  prompt:'Each number is a row ID. Try another draw. Which rows appear twice? Which never appear? Increase the table size and compare a single sample with the long-run average.',
  controls:[['Rows in the table',2,30,1,6],['Repeatable draw',0,2,1,0,'',['A','B','C']]],
  run:function run(n,draw){
    // Draw n times from the same n IDs. Fixed seeds keep the lesson repeatable.
    let state=[12,45,878][draw]
    const ids=Array.from({length:n},()=>{
      state=(Math.imul(1664525,state)+1013904223)>>>0
      return 1+Math.floor(n*state/4294967296)
    })
    const counts=Array(n).fill(0)
    ids.forEach(i=>counts[i-1]++)
    const distinct=counts.filter(Boolean).length
    // Exact probability of seeing j distinct rows after each draw.
    let prob=[1,...Array(n).fill(0)]
    for(let t=0;t<n;t++){
      const next=Array(n+1).fill(0)
      for(let j=0;j<=t;j++){
        next[j]+=prob[j]*j/n
        next[j+1]+=prob[j]*(1-j/n)
      }
      prob=next
    }
    const absent=n*(1-1/n)**n
    return {
      ids,counts,distinct,prob,absent,
      bars:[['Expected distinct',n-absent],['Expected missing',absent]],
      result:'This draw contains '+distinct+' different rows. Across many samples of size '+n+
        ', expect '+(n-absent).toFixed(2)+' different rows on average.'
    }
  },
  idea:'The original table stands in for a population we cannot repeatedly visit. Draw the same number of rows as before, with replacement. Each copy gives that observation another vote in whatever statistic you calculate.',
  terms:[['Resample','A list of row IDs drawn from the original data. The repeated rows are copies, so no new information was collected.'],['Out of bag','The original rows omitted from a given resample. On average, a large bootstrap sample leaves out about 37% of the distinct rows.']],
  derive:['Focus on row 1. One random pick misses it with probability (n − 1)/n. Returning each row to the table keeps that chance unchanged.',
   'Multiply that probability by itself n times. This gives the chance row 1 never appears. Every row has that same chance to be missing.',
   'Multiply by n to get the expected number missing. Subtract from n for the expected distinct count. A single resample always has a whole-number count.'],
  deeper:['Where does 63.2% come from?', 'As n grows, (1 − 1/n)ⁿ approaches exp(−1) ≈ 0.368. The included fraction therefore approaches 0.632. For the full distribution, suppose j distinct IDs have appeared. The next draw repeats one with probability j/n. Otherwise the count moves to j + 1. Code accumulates both possibilities after every draw.'],
  pitfall:'Without replacement, taking n from n merely changes their order. The sample mean stays fixed. For time-dependent rows or repeated observations per person, draw suitable blocks or whole groups to preserve dependence.',
  edit:'Replace ids with the numbers 1 through n in order. Check how the realized number of distinct rows differs from the expectation for drawing with replacement.',
  quiz:['Three different rows have appeared so far from a six-row table. What is the chance the next ID is new?', '1/6','1/2','1',1,'Three unseen IDs are still available among six equally likely choices. The next pick has chance 3/6 to add a new one.'],
  hints:['More than one row is still unseen.','','The three familiar IDs remain eligible.'],
  interview:['Why can the expected count be fractional?', 'Each resample gives an integer. The expectation averages across possible samples with their probabilities. You can also sum the n indicators of being included. Linearity of expectation works even though those indicators are dependent.'],
  related:'uncertainty'
 },
 {
  concept:'Bootstrap uncertainty',topic:'Repeat the estimate',
  title:'How much could one estimate move?',
  summary:'ISL’s simulated Portfolio table has 100 pairs of numbers, X and Y. Find the mix that varies least, then repeat with resampled pairs to see how stable that mix is.',
  prompt:'One repeat draws 100 pairs and estimates the mix once. Try 50 repeats, then 1,000. Does the spread disappear? The seed changes only the draws.',
  controls:[['Resamples',0,3,1,1,'',['50','200','1,000','5,000']],['Seed for the draws',0,2,1,0,'',['A','B','C']]],
  run:function run(size,seed){
    const pairs=data()
    const B=[50,200,1000,5000][size]
    let state=[12,45,878][seed]
    function pick(){
      state=(Math.imul(1664525,state)+1013904223)>>>0
      return Math.floor(pairs.length*state/4294967296)
    }
    // Minimize variance of Y + share*(X-Y) on the selected pairs.
    function estimate(sample){
      let sx=0,sy=0,xx=0,yy=0,xy=0
      for(const [x,y] of sample){
        sx+=x;sy+=y;xx+=x*x;yy+=y*y;xy+=x*y
      }
      const n=sample.length
      const vx=(xx-sx*sx/n)/(n-1),vy=(yy-sy*sy/n)/(n-1)
      const cov=(xy-sx*sy/n)/(n-1)
      return {vx,vy,cov,share:(vy-cov)/(vx+vy-2*cov)}
    }
    const original=estimate(pairs)
    const estimates=[], first=[]
    for(let b=0;b<B;b++){
      const sample=[]
      for(let i=0;i<pairs.length;i++){
        const row=pick()
        if(!b)first.push(row+1)
        sample.push(pairs[row])
      }
      estimates.push(estimate(sample).share)
    }
    const mean=estimates.reduce((a,b)=>a+b,0)/B
    const se=Math.sqrt(estimates.reduce((s,v)=>s+(v-mean)**2,0)/(B-1))
    return {
      original,estimates,first,mean,se,
      bars:[['X share',original.share],['Bootstrap mean',mean],['Standard error',se]],
      result:'The original X share is '+(original.share*100).toFixed(2)+'%. Across '+B+
        ' resamples its estimated standard error is '+(se*100).toFixed(2)+' percentage points.'
    }
    // Both columns are centered and rounded to seven decimal places.
    function data(){return /*pairs*/[[-0.8181188,-0.1379788],[-1.4853222,-0.7882313],[-0.3399578,0.3688327],[1.1214878,-0.6372528],[-0.2384363,0.9389282],[-1.6599917,-1.9402463],[2.0435453,1.5499014],[2.23,-0.3371939],[-0.0040759,1.5477532],[-0.8146497,0.917961],[-0.2160696,-0.9454464],[0.5829113,0.7054225],[0.6038834,-0.1255486],[1.1436014,1.3283014],[0.371148,0.7255342],[0.1196814,-1.1706289],[1.9081017,-0.4758069],[-0.2498054,-0.3905277],[0.5986125,2.66293],[1.4770005,-0.2608914],[-0.5683155,-1.3154867],[-0.8272198,-0.4713601],[-1.687454,-0.6493278],[-1.7333525,0.5906921],[-1.0927668,-2.6283368],[-0.6082436,-0.360671],[1.1680501,0.1114392],[-0.355208,-0.3028863],[0.3459469,-0.1046636],[-0.7747086,-1.6448846],[-1.4199521,-0.7290886],[0.1659069,-0.790416],[-1.5245922,-0.5983543],[-1.1697251,-1.4326402],[-0.985857,-0.0136927],[-0.1891509,0.1421082],[1.7537159,2.6169976],[0.1967047,0.6324875],[-0.0088759,1.4605405],[0.4452124,1.8263172],[-0.1943621,1.476212],[-0.0087944,-0.0307179],[-0.113618,-0.3643886],[-0.7045477,1.1193426],[0.8695685,-0.7173534],[-0.2057378,-0.9415241],[-0.1594934,1.0253953],[1.2489622,1.8267762],[0.5740749,-0.8281951],[-0.8102389,-2.1865532],[-1.2298211,-2.2846559],[-2.355632,-1.9286009],[-0.3300569,-0.2381539],[-0.2085332,-1.2118366],[1.599347,1.2979479],[-0.9209748,-0.8493242],[-0.2128416,0.3032013],[-1.1597071,-0.5785028],[-0.2823749,-2.6032097],[0.6206913,0.5194923],[-0.3265152,0.0425548],[1.380441,1.4259122],[-0.6399851,1.4283245],[-0.9355758,-0.8278245],[0.909125,2.3446906],[1.4147757,0.9652012],[0.6788256,-0.1012728],[1.3799831,1.2016111],[-0.8045685,-1.4437401],[-0.747397,-1.2400632],[-0.9072244,-1.0422155],[-1.3078594,0.7996447],[-0.2817105,-1.597568],[-0.1494861,0.8988833],[-0.8639453,-0.636244],[2.5374681,0.0485719],[0.7939294,0.6992815],[-0.1709549,-0.9215457],[1.087905,0.1499227],[2.3901807,1.8493036],[0.9123119,1.0826596],[-0.9947712,-1.1503532],[-1.573394,0.3124093],[-0.5233536,-0.3239958],[0.0186027,0.2245656],[0.1528589,-0.4252045],[-1.0806995,0.6878385],[1.7507382,0.211568],[-0.9668561,-0.3219996],[0.0918196,-0.4618019],[0.7524541,1.5795745],[1.8554744,1.0397188],[-1.2186315,-0.9882591],[0.1567341,-0.4421561],[2.3379898,0.7701696],[0.556223,1.5517192],[-0.4578879,-0.3022301],[-0.6959972,-0.8602301],[0.4807664,1.4929829],[-0.5113643,-0.4003404]]}
  },
  idea:'Each row contains two simulated returns recorded together. Mix them with a share of X and the rest Y. The least-variable share depends on the rows we happened to observe. The bootstrap asks how much that estimate varies when we repeat the calculation with different copies of those rows.',
  terms:[['Paired sampling','Pick one row ID and keep both numbers together. This preserves how X and Y moved together.'],['Standard error','The typical spread of an estimate over repeated samples. We approximate it by the standard deviation of the bootstrap estimates. The units here are percentage points of the X share.'],['Seed','The starting value for a repeatable stream of draws. Increasing the repeat count keeps the same initial draws for that seed.']],
  derive:['Call the share of X a. The mixture is aX + (1 − a)Y. Its variance is a²Vₓ + (1 − a)²Vᵧ + 2a(1 − a)C, where C is covariance. Differentiate and set the derivative to zero.',
   'The stationary point is a = (Vᵧ − C)/(Vₓ + Vᵧ − 2C). Draw 100 whole pairs with replacement and recalculate these quantities. Each new table gives a new estimate.',
   'Average the B estimates. Subtract this mean from each estimate, square the gaps, add and divide by B − 1. The square root is the bootstrap estimate of standard error.'],
  deeper:['When is that minimum meaningful?', 'The denominator is Var(X − Y). If positive, the second derivative is twice that variance and the stationary point is a minimum. If X − Y is constant, every share gives the same variance. This classroom calculation is unconstrained. Restricting shares to [0, 1] would require clipping each fit, which can change the sampling distribution near a boundary.'],
  pitfall:'More resamples reduce simulation noise. They do not create more than 100 original pairs. This simulated exercise assumes independent rows. A time series with dependence needs a sampling scheme that preserves it.',
  edit:'Try sample.push([pairs[row][0],pairs[pick()][1]]) instead. This deliberately breaks the pairing. Compare the distribution with the original calculation, then restore it.',
  quiz:['Increasing repeats from 50 to 5,000 makes the histogram smoother. Did your original sample become larger?', 'Yes, it grew to 5,000 observations.','Yes, the standard error must now be zero.','No, we still have 100 observed pairs.',2,'More repetitions estimate the spread more precisely. The 100 original pairs remain the only source of information.'],
  hints:['A bar counts simulated estimates, not newly observed pairs.','The sample is still finite, so estimates can vary.',''],
  interview:['Why does pairing matter?', 'Using separate row IDs replaces the empirical joint distribution with a product of the two marginal distributions. It erases their dependence in expectation. Here covariance enters both the numerator and denominator, so even the center of the bootstrap distribution can change.'],
  related:'paired-and-clustered-data'
 }
 ]
}
