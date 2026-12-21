// ISL 9. Standalone calculations for the diagrams and the editable Code tab.
// See qa/svm-reference.py for the fitted weights and independent checks.
module.exports={
 title:'Support vector machines',
 intro:'Separate two groups of points. Give the closest ones room, then decide what to do when a perfect split is impossible. Explore curved boundaries, three classes and the cost of a mistake.',
 lessons:[
 {
  concept:'Maximum margin',topic:'Find the widest clear strip',
  title:'Which dividing line would you trust?',
  summary:'Red circles belong above the line. Blue squares belong below. Many lines can get all seven right. A maximum-margin classifier leaves the most room for the closest points.',
  prompt:'Start at the small cross. Changing slope turns the line around it. Try slope 1. Then move the line up by 0.2. Can all seven stay correct while the gap shrinks?',
  controls:[['Slope',0,2,.05,.75],['Shift from y = 2.5 at x = 3',-1,1,.1,0]],
  run:function run(slope,shift){
   // ISL exercise 9.3. Coordinates, then +1 for red and −1 for blue.
   const points=[[3,4,1],[2,2,1],[4,4,1],[1,4,1],[2,1,-1],[4,3,-1],[4,1,-1]]
   // The divider passes through (3, 2.5 + shift).
   const w=[-slope,1],b=3*slope-2.5-shift
   const length=Math.hypot(...w)
   function inspect([x,y,label],i){
    const score=w[0]*x+w[1]*y+b
    const distance=label*score/length
    const foot=[x-score*w[0]/length**2,y-score*w[1]/length**2]
    return {id:i+1,x,y,label,score,distance,foot}
   }
   const rows=points.map(inspect)
   const smallest=Math.min(...rows.map(r=>r.distance))
   const gap=Math.abs(smallest)<1e-10?0:smallest
   const nearest=rows.filter(r=>Math.abs(r.distance-gap)<1e-9)
   const safe=rows.filter(r=>r.distance>1e-10).length
   const optimal=Math.abs(gap-Math.SQRT1_2/2)<1e-9
   const result=optimal?'Widest gap. Points 2, 3, 5 and 6 touch the edges. They are the support vectors.':
    gap>0?'All seven are correctly separated. The nearest point is '+gap.toFixed(3)+' units away. Try to reach 0.354.':
    gap===0?'At least one point sits on the line. There is no clear space yet.':
     (7-safe)+' of 7 points are on the line or on the wrong side. Try slope 1 with zero shift.'
   return {rows,w,b,length,gap,nearest,safe,optimal,result,
    bars:[['Smallest signed distance',gap],['Best possible margin',Math.SQRT1_2/2]]}
  },
  idea:'Imagine a ruler centered on the divider. Make it thicker until an edge touches a point. Half the thickness is the margin. A point far away could move a little and the ruler would still fit. Move a touching point inward and the ruler may have to shrink or turn.',
  terms:[['Decision boundary','The line where the score is zero. In higher dimensions we call this flat divider a hyperplane.'],['Signed distance','Distance measured straight across the line, with a positive sign on the correct side and a negative sign on the wrong side.'],['Support vectors','The training points that determine the fitted divider. In this example they sit on the edges of the widest strip.']],
  derive:['Write the line as f(x) = w₁x₁ + w₂x₂ + b = 0. Above it, the score is positive. Multiply by the known label, +1 or −1, so correct predictions have positive signed scores.',
   'The vector w points straight across the line. Walking one unit in that direction changes the score by the length of w. Divide a signed score by that length to get a distance in plot units.',
   'The smallest signed distance limits the entire strip. The red segment from 2 to 3 and blue segment from 5 to 6 come within 0.7071 units. Any separating strip must fit between them, so half that distance is an upper bound. The centered slope-1 line attains it.'],
  deeper:['Why do SVMs minimize the squared length of w?', 'Multiplying every coefficient by the same positive constant leaves the boundary unchanged. For separable data, scale the closest signed score to 1. Then the margin is 1 / ‖w‖. Maximize it by minimizing ‖w‖² / 2 subject to every label times score being at least 1. Here w = (−2, 2) and b = 1 achieve that normalization.'],
  pitfall:'Distances depend on units. Standardize measured features using training data if their scales should be comparable. A single unusual point can dominate a hard margin. If classes overlap there may be no separating line.',
  edit:'Set slope to 1 and shift to 0. Change the seventh point from [4,1,-1] to [4.5,0.5,-1]. Check the minimum distance. Then move it to [4,3.4,-1] and compare.',
  quiz:['Multiply both weights and the intercept by 3. What happens to the geometric margin?', 'It triples.','It stays the same.','It shrinks by a factor of three.',1,'The signed scores and the length of the weight vector both triple. Their ratio stays fixed.'],
  hints:['Divide by the new weight length too.','','Check how the numerator changes.'],
  interview:['Would removing one point change this fitted line?', 'Removing point 7 leaves the supporting segments and the optimum intact. Removing a support vector can change the solution, although redundant constraints can leave the same optimum. Check the refit instead of assuming every edge point is essential.'],
  related:'kernel-svm'
 },
 {
  concept:'Soft margins',topic:'Inspect one violation',
  title:'What if a red point lands among the blues?',
  summary:'Add red point 8 inside the blue triangle. No straight line can separate all eight. Each point pays for falling short of its target. We call the shortfall slack. The model balances total slack against the width of the strip.',
  prompt:'Tap 2. It is above the black line, but below its red target. Now tap 8 and raise the price C to 8. Can one point fall further behind while the group improves?',
  controls:[['Inspect point',1,8,1,8],['Penalty C',0,4,1,1,'',['0.125','0.25','0.5','1','8']]],
  run:function run(id,setting){
   const points=[[3,4,1],[2,2,1],[4,4,1],[1,4,1],[2,1,-1],[4,3,-1],[4,1,-1],[3,1.5,1]]
   // Pre-fitted linear SVM solutions [w1, w2, b], one for each C.
   const fits=
    /*soft*/[[-0.125,0.3125,0.1875],[-0.25,0.625,-0.5625],[-0.5,0.666666667,0.333333333],[-0.666666667,0.666666667,1.0],[-2.0,2.0,1.0]]
   const C=[.125,.25,.5,1,8][setting]
   const [u,v,b]=fits[setting]
   const clean=s=>Math.abs(s)<1e-7?0:s
   const rows=points.map(([x,y,label],i)=>{
    const score=clean(u*x+v*y+b),signed=label*score
    const slack=clean(Math.max(0,1-signed))
    const state=slack===0?'Meets the target':signed===0?'On the divider':signed>0?'Correct but too close':'Wrong side'
    const [a,d,e]=fits[1]
    const initial=Math.max(0,1-label*(a*x+d*y+e))
    return {id:i+1,x,y,label,score,signed,slack,state,initial}
   })
   const point=rows[id-1]
   const total=rows.reduce((sum,r)=>sum+r.slack,0)
   const size=(u*u+v*v)/2,price=C*total
   const initialTotal=rows.reduce((sum,r)=>sum+r.initial,0)
   const width=1/Math.hypot(u,v)
   return {C,rows,point,initialTotal,total,size,price,width,u,v,b,
    bars:[['Weight cost',size],['Violation cost',price],['Total objective',size+price]],
    result:'Point '+id+' · '+point.state+'. It uses '+point.slack.toFixed(3)+' slack units. The eight points together use '+total.toFixed(3)+'.'}
  },
  idea:'A red point wants a score of at least +1. A blue point wants −1 or less. A correct answer can still be too close to the line. Slack is how far a point falls short of its own goal.',
  terms:[['Slack ξ','Zero means on or beyond the correct margin edge. Between zero and one means correct but too close. One is the divider. More than one means the wrong side.'],['Penalty C','The cost of one unit of slack. Larger C puts more pressure on the fit to reduce total slack.'],['Budget','ISL also describes a cap on total slack. Raising a cap allows more slack. Raising a price discourages it. Check which convention a library uses.']],
  derive:['Calculate the score using the fitted weights. Multiply by the point’s true label so the correct side is positive for both colors.',
   'The signed score should be at least 1. Its shortfall is ξ = max(0, 1 − y f(x)). Add the shortfalls for the eight training points.',
   'The optimizer minimizes ‖w‖² / 2 + C Σξ. The first term favors wide margins and the second discourages shortfalls. Each button loads a separate fitted solution. Compare settings with validation data, since changing C also changes the price.'],
  deeper:['Can a larger C make one point worse?', 'Yes. At C = 8 this fit accepts three units of slack on point 8 alone. The total falls while its individual shortfall grows. The optimizer trades aggregate hinge loss against weight length. It does not promise fewer classification mistakes at each step.'],
  pitfall:'The two dashed score limits can lie beyond the plot. Their perpendicular distance to the divider is 1 / ‖w‖. Slack is measured in score units. To convert it to distance from the desired edge, divide by ‖w‖.',
  edit:'Put 2 * before the penalty array in the line that assigns C. The price changes but those weights stay fixed. Which step would a real training program need to repeat?',
  quiz:['A red point scores +0.4. How much slack does it need?', '0','1.4','0.6',2,'Its sign is correct. It still falls 0.6 short of the target +1.'],
  hints:['The point needs to reach +1.','The score has the correct sign.',''],
  interview:['What is the difference between a penalty and a budget?', 'A penalty charges for each unit of slack. A constraint places an upper bound on their sum. Related optimal solutions can be obtained by matching the constraint to the achieved slack, but the numeric settings are not interchangeable. Tune inside training folds with consistent scaling.'],
  related:'kernel-svm'
 },
 {
  concept:'The kernel trick',topic:'Bend the boundary',
  title:'Can a straight line surround the red dots?',
  summary:'Blue squares form a ring around red circles. A single line cannot separate them. A radial kernel lets each training point influence a patch around it. The patches add up to a curved boundary.',
  prompt:'Red belongs inside the dashed circle. Choose Reach and raise γ from 0.2 to 1. Watch the green ring shrink. Switch to Grid and compare the same two settings. Both fit all 21 training points. Where do they disagree?',
  controls:[['Move the cross · x on row y = 2',-4,2,.1,.7],['Faster fade → larger γ',0,3,1,1,'',['0.03','0.2','1','5']]],
  run:function run(x,setting){
   // Nine inside points, then twelve outside. The circle is centered at (−1, 2).
   const points=
    /*points*/[[-1.0,2.0],[0.0,2.0],[-0.29289322,2.70710678],[-1.0,3.0],[-1.70710678,2.70710678],[-2.0,2.0],[-1.70710678,1.29289322],[-1.0,1.0],[-0.29289322,1.29289322],[1.6,2.0],[1.25166605,3.3],[0.3,4.25166605],[-1.0,4.6],[-2.3,4.25166605],[-3.25166605,3.3],[-3.6,2.0],[-3.25166605,0.7],[-2.3,-0.25166605],[-1.0,-0.6],[0.3,-0.25166605],[1.25166605,0.7]]
   // Pre-fitted SVMs at C = 2. Each row starts with b, then signed weights.
   const models=
    /*radial*/[[-2.890173604,2.0,2.0,2.0,2.0,2.0,2.0,2.0,2.0,2.0,-1.500291592,-1.499848228,-1.499872131,-1.500267689,-1.499872133,-1.499848225,-1.500291595,-1.499848227,-1.49987213,-1.500267691,-1.499872129,-1.499848229],[-1.073967051,0.0,0.610879857,0.611082259,0.610879859,0.611082258,0.610879858,0.61108226,0.610879857,0.61108226,-0.407315684,-0.407323216,-0.407323216,-0.407315685,-0.407323216,-0.407323216,-0.407315684,-0.407323216,-0.407323216,-0.407315684,-0.407323216,-0.407323216],[-0.505119759,0.0,0.638769964,0.638399231,0.638769964,0.638399231,0.638769964,0.638399231,0.638769964,0.638399231,-0.426290792,-0.425439202,-0.425439202,-0.426290792,-0.425439202,-0.425439202,-0.426290792,-0.425439202,-0.425439202,-0.426290792,-0.425439202,-0.425439202],[-0.192018432,1.134347041,1.069899464,1.069898875,1.069899464,1.069898875,1.069899464,1.069898875,1.069899464,1.069898875,-0.807796132,-0.807794484,-0.807794484,-0.807796132,-0.807794484,-0.807794484,-0.807796132,-0.807794484,-0.807794484,-0.807796132,-0.807794484,-0.807794484]]
   const gamma=[.03,.2,1,5][setting]
   const [b,...weights]=models[setting]
   function predict(x,y){
    return points.reduce((s,[u,v],i)=>s+weights[i]*Math.exp(-gamma*((x-u)**2+(y-v)**2)),b)
   }
   const score=predict(x,2),red=score>0
   const distance=Math.abs(x+1)
   const similarity=Math.exp(-gamma*distance**2)
   const terms=points.map(([u,v],i)=>weights[i]*Math.exp(-gamma*((x-u)**2+(2-v)**2)))
   const redSum=terms.slice(0,9).reduce((a,b)=>a+b,0)
   const blueSum=terms.slice(9).reduce((a,b)=>a+b,0)
   const correct=points.filter(([x,y],i)=>(predict(x,y)>0)===(i<9)).length
   // Check the same 400 new locations against the known circle rule.
   // These are cell centers, independent of the 21 points used for fitting.
   const grid=Array.from({length:400},(_,i)=>{
    const a=-4+(i%20+.5)*.3,b=5-(Math.floor(i/20)+.5)*.3
    const inside=(a+1)**2+(b-2)**2<4
    return {a,b,inside,miss:(predict(a,b)>0)!==inside}
   })
   const misses=grid.filter(cell=>cell.miss).length
   const radius=1/Math.sqrt(gamma)
   return {points,weights,b,gamma,score,red,correct,grid,misses,similarity,radius,distance,predict,redSum,blueSum,
    bars:[['Training points correct',correct],['Training points missed',21-correct]],
    result:'At ('+x+', 2) the model predicts '+(red?'red':'blue')+' with score '+score.toFixed(3)+'. '+correct+' of 21 training points are correct. The model misses '+misses+' of 400 new grid locations. '+(distance===2?'The probe sits on the original circle.':red===(distance<2)?'The prediction matches the circle rule here.':'The circle rule gives the other color here.')}
  },
  idea:'Start with a simpler trick. For a circle of radius 2, compute a new feature, squared distance from the center. One cutoff at 4 now separates inside from outside. An SVM can also learn curved boundaries without being told the center or the radius.',
  terms:[['Kernel','A way to calculate a dot product in a new feature space directly from the original inputs.'],['Radial basis function (RBF)','A similarity of 1 for identical locations. It fades toward 0 with distance. Larger γ makes it fade faster.'],['Support vector','A training point with nonzero weight in the fitted expansion. The weight carries its sign. A nearby point with zero weight adds nothing.']],
  derive:['From ISL exercise 9.2, the circle has equation (x + 1)² + (y − 2)² = 4. At y = 2, square the horizontal distance to the center. The fitted SVM only sees the 21 labeled examples.',
   'The radial kernel K = exp(−γd²) turns a distance d into similarity. At d = 1/√γ the similarity is about 0.37. That distance describes reach. It is not a hard cutoff.',
   'Compute f(x) = b + Σᵢ βᵢ K(xᵢ,x). Positive scores predict red. The weights βᵢ were fitted separately for each γ. The background samples this function on a grid. The probe uses the exact input coordinates.'],
  deeper:['How does this avoid building the new features?', 'A linear separator in transformed features φ has weights expressible as a sum of training feature vectors scaled by signed coefficients. Substitute that sum into the score. Each remaining dot product φ(xᵢ) · φ(x) is exactly a kernel evaluation. RBF corresponds to an infinite-dimensional map, yet scoring only needs distances to the support vectors.'],
  pitfall:'The grid counts each location equally. It measures agreement with our circle across this square. Real cases may concentrate in other places. Very small γ can blur the whole ring. Large γ can leave isolated patches around individual examples. Even a perfect training score can hide gaps. Scale features inside each training fold and tune C and γ together on validation data.',
  edit:'Change predict(x,2) to predict(x,3) for the probe score. Compare scores at x = 0. Update distance to Math.hypot(x+1,1) and the result label to match the new row.',
  quiz:['Two models both get 21 of 21 right. Which should you pick?', 'The one with the largest γ.','Compare on unseen examples from the intended task.','They must give identical scores.',1,'The fitted boundaries can disagree between observations. Compare on validation data and leave the test set untouched.'],
  hints:['Look at the patches between dots.','','Training labels constrain the sign at only 21 locations.'],
  interview:['Would you always choose an RBF SVM here?', 'If the center is known, a single distance feature and a cutoff may be easier to explain and scale. With unknown geometry, compare linear and radial models by cross-validation. Exact kernel fitting can be expensive on large samples.'],
  related:'kernel-svm'
 },
 {
  concept:'Multiclass SVMs',topic:'Combine binary decisions',
  title:'How do two-way decisions pick a third color?',
  summary:'Add three green triangles to the original seven points. One approach runs three head-to-head contests. Another trains three separate models, one for each color against the rest. They can pick different winners.',
  prompt:'Read the three contests on the left. Red wins twice. Now use three new models, each facing both other colors at once. Which score is closest to zero from below? Move the cross to compare.',
  controls:[['Probe x',0,5,.25,1.5],['Probe y',0,5,.25,2]],
  run:function run(x,y){
   const points=[[3,4],[2,2],[4,4],[1,4],[2,1],[4,3],[4,1],[.5,.5],[.5,2],[1,1]]
   const colors=['Red','Blue','Green']
   // Three separate pairwise fits and three one-vs-rest fits, all C = 1.
   const pairwise=
    /*pairwise*/[[-0.615384615,1.076923077,-0.846153846],[1.333333333,0.666666667,-3.0],[1.0,0.0,-1.75]]
   const rest=
    /*rest*/[[-0.0,1.0,-3.0],[1.0,-1.0,-1.0],[-1.333333333,-0.666666667,3.0]]
   const score=([a,b,c])=>a*x+b*y+c
   const votes=[0,0,0]
   const matches=[[0,1],[0,2],[1,2]].map(([i,j],k)=>{
    const value=score(pairwise[k])
    const winner=Math.abs(value)<1e-7?-1:value>0?i:j
    if(winner>=0)votes[winner]++
    return {i,j,value,winner}
   })
   const scores=rest.map(score)
   function best(numbers){
    const tied=colors.filter((_,i)=>Math.max(...numbers)-numbers[i]<1e-7)
    return tied.length===1?tied[0]:'Tie ('+tied.join(', ')+')'
   }
   const byVote=best(votes),byScore=best(scores)
   return {points,colors,pairwise,rest,matches,scores,votes,byVote,byScore,
    bars:colors.map((name,i)=>[name+' votes',votes[i]]),
    result:'By votes → '+byVote+'. By one-vs-rest scores → '+byScore+'. '+(Math.max(...scores)<0?'Even the highest score is negative. Each color lost its own contest against the rest.':'Each method trains on different groups of points.')}
  },
  idea:'In one-vs-one, red plays blue without seeing green. Each pair awards one vote. In one-vs-rest, a separate red classifier faces both blue and green at once. Each classifier sees all ten points. We pick the largest raw score.',
  terms:[['One-vs-one','One model for each pair of classes. The class with the most votes wins.'],['One-vs-rest','One model for each class against all other classes together. Take the highest score.'],['Ties','Here a pair abstains within 0.0000001 of zero and equal leaders share a tie within that tolerance. A deployed classifier needs an explicit tie policy.']],
  derive:['For a pair, plug the probe coordinates into its own line equation. A positive score votes for the first color. A negative score votes for the second.',
   'Repeat for each unordered pair. With K classes there are K(K − 1)/2 pairs because reversing a contest gives the same pair. Count the votes.',
   'For one-vs-rest, fit K different lines. A negative score means that classifier favors the combined opposition. Even if all three are negative, we can still rank them.'],
  deeper:['Are the scores comparable?', 'These independently fitted margins can have different scales and offsets. The largest score rule is a useful convention, not a probability estimate. If the decision depends on probabilities, compare calibrated estimates on held-out predictions and check class-specific errors.'],
  pitfall:'A vote of 2 out of 3 is not a 67% chance of being right. Pairwise models share observations. With many classes, inspect the confusion matrix and per-class recall to find which pairs are difficult.',
  edit:'Set the probe to (1.5, 2). Replace best(scores) with Math.max(...scores) < 0 ? "Abstain" : best(scores). What would your system do with the withheld decisions?',
  quiz:['With five colors, how many one-vs-one models do you train?', '10','5','20',0,'Choose two colors out of five. There are 5 × 4 ordered choices. Divide by two to count each pair once.'],
  hints:['','One per color describes one-vs-rest.','Red vs blue and blue vs red count only once.'],
  interview:['Which strategy trains faster?', 'Count both fits and rows per fit. Pairwise uses many small problems. One-vs-rest uses fewer fits on the entire dataset, often with imbalanced labels. Solver cost, class frequencies and available parallelism affect the answer. Benchmark training and prediction separately.'],
  related:'kernel-svm'
 },
 {
  concept:'Hinge and logistic loss',topic:'Separate fitting from deciding',
  title:'When is a correct answer good enough?',
  summary:'Positive scores favor red. At +0.5 a red point is on the right side, but short of the SVM target of +1. Move its score to see when the penalty vanishes. Then choose a cutoff for eight different points.',
  prompt:'First raise the training score past 1. Then move only the cutoff from 0 to 0.8. Count the mistakes. What if a false alarm costs three times as much as a miss?',
  controls:[['Score → training losses',-3,3,.1,.5],['Cutoff → validation labels',-2,2,.1,0]],
  run:function run(score,cutoff){
   // True class +1, so signed score = raw score.
   const hinge=Math.max(0,1-score)
   const logistic=Math.log1p(Math.exp(-score))
   // Separate illustrative scores for four known reds and four known blues.
   const red=[-.4,.5,1.2,1.8],blue=[-1.7,-1.1,-.3,.7]
   const count=values=>values.filter(v=>v>=cutoff).length
   const hits=count(red),alarms=count(blue)
   // Validation scores stay fixed. A miss is a red point below the cutoff.
   function compare(missPrice,alarmPrice){
    const cost=(h,a)=>(red.length-h)*missPrice+a*alarmPrice
    const choices=Array.from({length:41},(_,i)=>{
     const t=(i-20)/10
     return {t,bill:cost(red.filter(v=>v>=t).length,blue.filter(v=>v>=t).length)}
    })
    const min=Math.min(...choices.map(p=>p.bill))
    return {missPrice,alarmPrice,bill:cost(hits,alarms),min,best:choices.filter(p=>p.bill===min).map(p=>p.t)}
   }
   const costs=[compare(1,1),compare(3,1),compare(1,3)]
   return {hinge,logistic,red,blue,hits,alarms,costs,
    bars:[['Red caught (%)',hits*25],['Blue called red (%)',alarms*25]],
    result:'Training loss is '+hinge.toFixed(3)+' for hinge and '+logistic.toFixed(3)+' for logistic. The cutoff catches '+hits+' of 4 reds and calls '+alarms+' of 4 blues red.'}
  },
  idea:'During training, loss tells a model how costly a score is. After training, a decision rule says when to act. The top graph changes one training score in isolation. The lower graph keeps all eight validation scores fixed and moves the decision rule.',
  terms:[['Signed score z','Multiply the raw score by the known label (+1 or −1). Positive means the correct side of the zero line.'],['Hinge loss','The slack used by a soft-margin SVM. Once z reaches 1, the loss stays at zero.'],['Logistic loss','The negative log probability of the observed class under a logistic model. It keeps shrinking even for easy cases.']],
  derive:['The training example is red, so z = (+1) × f(x). Its shortfall is max(0, 1 − z). Right of the corner, the hinge line runs along zero.',
   'Logistic regression assigns the known label probability 1 / (1 + exp(−z)). Take its negative natural log to get log(1 + exp(−z)). This comparison uses the same input score for both losses.',
   'On the validation strip, predict red at or above the cutoff. Plot the false positive rate horizontally and true positive rate vertically to get one point on the ROC curve.'],
  deeper:['What changes during optimization?', 'For z below 1 the hinge slope is −1. Above 1 it is zero. At exactly 1 any subgradient between −1 and 0 is valid. The logistic slope is −1 / (1 + exp(z)), so even easy points can exert a small pull. Both objectives can include a weight penalty.'],
  pitfall:'An SVM score of 0.8 is not an 80% probability. If probabilities matter, fit a calibration model on held-out predictions. Choose the threshold before the final test. Eight validation points are enough to count mistakes by hand. Expect much less stable cutoffs than on a large representative sample.',
  edit:'Replace v>=cutoff with v>cutoff and set the cutoff to 0.5. Count which point changes sides and check the recall.',
  quiz:['A correct signed score rises from 2 to 3. What changes?', 'Both losses reach zero.','Only hinge falls.','Logistic falls and hinge stays at zero.',2,'Both scores already clear the hinge target. The logistic probability of the observed label continues to grow.'],
  hints:['The smooth curve approaches zero gradually.','Look beyond the hinge corner at 1.',''],
  interview:['Should you refit the model every time the cost of a false alarm changes?', 'Start by reevaluating cutoffs on representative validation scores. If the ranking is still useful, the decision rule may be enough. If the population or relationships have shifted, check calibration, ranking and subgroup performance before deciding whether to refit.'],
  related:'kernel-svm',companion:['isl-decision-thresholds','Revisit decision thresholds']
 }
 ]
}
