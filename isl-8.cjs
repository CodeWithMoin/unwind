// ISL 8. Each function runs independently, including in the isolated editor.
// Reproduce grouped Hitters and simulated Carseats inputs in qa/tree-data.py.
module.exports={
 title:'Trees, forests and boosting',
 intro:'Use yes or no questions to predict baseball pay. Decide which questions to keep. Then discover two ways of combining many trees.',
 lessons:[
 {
  concept:'Regression trees',topic:'Move the dividing line',
  title:'What should the tree ask first?',
  summary:'Predict a baseball player’s pay from years in the major leagues. A yes or no question divides the players into two groups. Each group gets one prediction.',
  prompt:'Change the split from four to five. Which group now includes the five-year player? Compare the tree’s prediction with the group’s average pay. Why are they different?',
  controls:[['Split after season',1,20,1,4],['Player experience',0,2,1,1,'',['3 years','5 years','10 years']]],
  run:function run(season,example){
   // Years, count, sum of log pay, sum of squared log pay and sum of pay.
   // Salary is in $1,000. We use natural logs.
   const rows=
    /*years*/[[1,17,79.997306587,382.6468616206,2544.0],[2,21,102.4612881064,510.4872447178,4558.833],[3,24,120.8337231519,613.5234367897,4142.0],[4,28,156.3187466945,882.832629272,9080.0],[5,26,158.7492485156,982.2516145934,14806.5],[6,28,174.1190292824,1097.2065665976,17468.833],[7,19,122.7811246926,796.7995836398,13185.833],[8,11,69.3052352932,442.009556605,7525.834],[9,12,79.0030645528,524.1581741419,10075.833],[10,12,75.5670834933,482.4665014769,8478.81],[11,8,52.964403868,352.2060009043,6687.5],[12,10,62.524828504,393.6334667427,5926.667],[13,10,68.2776678869,470.4241968748,11190.571],[14,12,79.0224047358,524.6089740669,10203.127],[15,7,44.4255533835,282.6889209214,4211.666],[16,4,24.6850785069,153.7794758239,2285.0],[17,5,31.5093021258,200.2137214171,3153.333],[18,5,31.9918869988,206.0948199009,3486.667],[19,1,6.2146080984,38.621353817,500.0],[20,2,11.487607657,66.379481216,687.5],[24,1,6.6200732065,43.8253692598,750.0]]
   function leaf(group){
    let n=0,total=0,squares=0,payroll=0
    for(const [,count,sum,ss,dollars] of group){
     n+=count; total+=sum; squares+=ss; payroll+=dollars
    }
    const mean=total/n
    return {n,total,squares,mean,pay:Math.exp(mean),meanPay:payroll/n,rss:squares-total*mean}
   }
   const candidates=rows.slice(0,-1).map(([a],i)=>{
    const left=leaf(rows.slice(0,i+1)),right=leaf(rows.slice(i+1))
    return {a,cut:(a+rows[i+1][0])/2,left,right,rss:left.rss+right.rss}
   })
   const best=candidates.reduce((a,b)=>a.rss<=b.rss?a:b)
   const chosen=candidates.find(c=>c.a===season)
   const player=[3,5,10][example],goLeft=player<chosen.cut
   const prediction=goLeft?chosen.left:chosen.right
   return {rows,candidates,best,chosen,player,goLeft,prediction,parent:leaf(rows),
    bars:[['Chosen error',chosen.rss],['Lowest error',best.rss]],
    result:'The '+player+'-year player goes '+(goLeft?'left':'right')+' and gets $'+prediction.pay.toFixed(1)+'k. '+(chosen===best?'This split has the smallest training error.':'Splitting after season '+best.a+' would cut total squared log error by '+(chosen.rss-best.rss).toFixed(2)+'.')}
  },
  idea:'Every split creates two groups. Predict one value for everyone in each group. We take the natural log of salaries first. That makes a doubling from $100k to $200k as big a step as one from $500k to $1 million. Try every boundary between observed experience levels and keep the best.',
  terms:[['Split','A yes or no question. Years below 4.5 means four or fewer completed seasons.'],['Leaf','A final group. It holds a prediction, so players in the same leaf get the same answer.'],['Log pay','ISL takes the natural logarithm of pay in thousands. This puts more emphasis on proportional differences. Exponentiating the average log gives a geometric mean.']],
  derive:['At a proposed split, send each training player to one side. Use log pay as the target. The best constant for squared error is the mean of the targets in that group.',
   'For each player subtract the leaf mean from log pay, then square. Add all misses in both leaves to get residual sum of squares (RSS). Smaller is better.',
   'Try each of the 20 boundaries between the 21 observed experience levels. The smallest training RSS wins. Exponentiate the chosen leaf mean to read the prediction in thousands of dollars.'],
  deeper:['Why does the mean win?', 'For any guess c, write each miss as (y − mean) + (mean − c). The cross term sums to zero, leaving RSS at the mean plus n(mean − c)². This also gives the shortcut Σy² − (Σy)²/n in Code. The target is log pay. Predicting average pay in dollars would require a different fit or a retransformation correction.'],
  pitfall:'A training winner can fail on new players. Trees choose a split greedily and cannot see which first question will lead to the best later questions. Every value past the last split receives the same prediction.',
  edit:'Compare payroll / n with Math.exp(mean) in leaf. To minimize squared dollar errors, which sums and squared sums would you have to change?',
  quiz:['Two players have five and ten seasons. With the split after four, how do their predictions compare?', 'They match.','Ten seasons means double the pay.','The five-year player goes left.',0,'Both players reach the right leaf. Until we add a question there, the tree has only one value to give them.'],
  hints:['','The tree has no slope within a leaf.','Five is greater than four.'],
  interview:['Would you try every possible number as a threshold?', 'Moving a threshold between successive distinct values keeps the same rows on each side. Sort once, scan the boundaries and update counts, sums and squared sums. Compare features using the same loss and enforce minimum leaf size.'],
  companion:['isl-subset-selection','Compare with linear models on Hitters →'],related:'decision-trees'
 },
 {
  concept:'Pruning',topic:'Which branch disappears?',
  title:'Is another question worth asking?',
  summary:'One question gives just two players a prediction of their own. Should we keep it? Pruning removes questions. Each extra leaf must save enough training error to cover its penalty, α.',
  prompt:'Start with 3 years and 12 hits. Move α from 9 to 10. How many players now share the prediction? Try 24 and 93. The penalty uses the same units as squared log error.',
  controls:[['Penalty per leaf α',0,100,1,0],['Player · years and hits',0,3,1,0,'',['3y, 12','3y, 90','8y, 90','8y, 140']]],
  run:function run(alpha,player){
   // Four leaf summaries: players, sum of log pay, sum of squared log pay.
   const rows=
    /*leaves*/[[2,14.4869980315,105.2878880935],[88,445.1240665082,2284.2022843066],[90,539.8541862668,3266.3441799414],[83,559.3940145347,3791.0235980579]]
   const [years,hits]=[[3,12],[3,90],[8,90],[8,140]][player]
   // A leaf can merge several original groups.
   function merge(ids){
    let n=0,s=0,ss=0
    for(const i of ids){n+=rows[i][0];s+=rows[i][1];ss+=rows[i][2]}
    return {ids,n,pay:Math.exp(s/n),rss:ss-s*s/n}
   }
   const options=[
    [[0,1,2,3]],[[0,1],[2,3]],[[0],[1],[2,3]],[[0,1],[2],[3]],[[0],[1],[2],[3]]
   ].map((groups,id)=>{
    const leaves=groups.map(merge)
    const rss=leaves.reduce((sum,l)=>sum+l.rss,0)
    const charge=alpha*leaves.length
    return {id,leaves,rss,charge,cost:rss+charge}
   })
   const best=options.reduce((a,b)=>a.cost<=b.cost?a:b)
   const branch=years<4.5?(hits<15.5?0:1):(hits<117.5?2:3)
   const leaf=best.leaves.find(l=>l.ids.includes(branch))
   const n=best.leaves.length
   const why=['','One prediction now costs least.','Neither hits question earns its cost.','Only the experienced group keeps its hits question.','Both hits questions earn their cost.'][n]
   return {options,best,branch,leaf,years,hits,
    bars:[['Training RSS',best.rss],['Complexity charge',best.charge],['Total cost',best.cost]],
    result:why+' This $'+leaf.pay.toFixed(1)+'k prediction comes from '+leaf.n+' training players.'}
  },
  idea:'Start with a tree that has already grown. For the less experienced group, separating two unusual salaries reduces total squared log error by 9.34. A single extra leaf costs α. Once that cost exceeds the gain, merging wins.',
  terms:[['Hits','The number of successful hits in 1986. Both branches can use this clue at different thresholds.'],['Pruning','Replace a branch and all the questions below it with a single prediction.'],['Cost complexity','Compare training error plus a fixed price per leaf. α is measured in squared log-pay units, not dollars.']],
  derive:['Start with the four leaves. For a merged group, recompute its mean log pay using all the players. Larger groups get more weight.',
   'List the five ways to prune this small tree, including the whole tree and a single leaf. Add α times the number of leaves to each training RSS.',
   'Choose the smallest total. If costs tie, prefer fewer leaves. This gives the best subtree for the selected α. Validation is still needed to choose α itself.'],
  deeper:['How does this scale to a large tree?', 'Weakest-link pruning compares the increase in RSS from collapsing each branch divided by the number of leaves removed. Prune at the lowest ratio, recompute ratios and repeat. The nested sequence contains optimal subtrees as α increases. A split with a small immediate gain can support valuable deeper splits.'],
  pitfall:'These are all rooted subtrees of our two-level tree. We allowed two-player leaves to expose instability. A minimum leaf size can prevent some fragile splits. The example players you route are hypothetical, so the group counts stay fixed.',
  edit:'Change alpha*leaves.length to alpha*(leaves.length-1). Every cost falls by the same amount. Check whether the winning tree changes.',
  quiz:['At α = 10 a new leaf reduces training RSS by 9.34. Does it pay for itself?', 'Yes, RSS fell.','No, its cost exceeds its gain.','Only if its prediction is large.',1,'The combined cost increases by 0.66. Its predicted dollar amount does not determine the complexity charge.'],
  hints:['Compare the reduction with the extra charge.','','Every leaf has the same price.'],
  interview:['How would you choose α?', 'In each training fold grow a fresh tree and prune it at candidate penalty values on a common scale. Score predictions on held-out rows without adding the leaf charge. Choose a penalty using those scores, refit and report on untouched data.'],
  related:'decision-trees'
 },
 {
  concept:'Class purity',topic:'Look inside each group',
  title:'Can a split help without fixing a single mistake?',
  summary:'In ISL’s simulated Carseats data, 164 of 400 stores sold over 8,000 seats. Use price to predict whether a store crosses that mark. A group can lean toward “no” by a little or a lot.',
  prompt:'Switch from $130 to $125. Watch the cheaper stores cross the halfway mark. How many mistakes disappear? Switch to Error and try both prices again.',
  controls:[['Split at price ($)',65,160,5,130],['Measure',0,2,1,0,'',['Gini','Entropy','Error']]],
  run:function run(price,metric){
   // Price threshold, number below it, high-sales count below it.
   const counts=
    /*stores*/[[65,7,6],[70,10,8],[75,19,16],[80,24,21],[85,35,28],[90,49,39],[95,71,52],[100,98,62],[105,128,77],[110,157,90],[115,186,99],[120,217,110],[125,252,127],[130,289,139],[135,326,152],[140,346,157],[145,355,159],[150,368,160],[155,379,160],[160,388,163]]
   const [,n,yes]=counts.find(row=>row[0]===price)
   function group(total,positive){
    const p=positive/total,q=1-p
    const entropy=-[p,q].reduce((s,v)=>s+(v?v*Math.log2(v):0),0)
    const loss=[2*p*q,entropy,Math.min(p,q)][metric]
    return {total,positive,p,loss,guess:p>.5?'Yes':'No',misses:Math.min(positive,total-positive)}
   }
   const left=group(n,yes),right=group(400-n,164-yes),parent=group(400,164)
   const after=(left.total*left.loss+right.total*right.loss)/400
   const gain=parent.loss-after
   const misses=left.misses+right.misses
   const name=['Gini','Entropy','Error'][metric]
   const majority=left.guess===right.guess?'Both leaves predict '+left.guess+'.':'The leaves predict different labels.'
   return {left,right,parent,after,gain,name,misses,
    bars:[['Before',parent.loss],['Weighted after',after],['Gain',gain]],
    result:majority+' '+name+(gain<1e-12?' stays the same.':' drops by '+gain.toFixed(3)+'.')+' The split makes '+misses+' label errors, compared with 164 before.'}
  },
  idea:'Suppose one group has almost as many yes votes as no votes and the other has very few yes votes. A majority vote can answer no twice. For planning inventory, the two probabilities might still matter a lot.',
  terms:[['Gini impurity','Chance that two independent draws from the group’s label proportions disagree. It is zero for a single class.'],['Entropy','Average surprise, in bits here. It is highest for a 50–50 group and zero when the label is certain.'],['Classification error','Share of rows whose labels disagree with the majority. This example predicts No on a tie.']],
  derive:['Find the share p of high sales in each group. The unsplit share is 164 / 400. Use the actual group sizes when combining scores.',
   'Calculate impurity. Gini is 2p(1 − p). Entropy is −p log₂ p − (1 − p) log₂(1 − p), counting a zero contribution at zero. Error is min(p, 1 − p).',
   'Multiply each child score by its fraction of stores, then add. Subtract this weighted average from the parent score to get the gain. Compare cuts using the same measure.'],
  deeper:['Why can Gini improve without fewer wrong labels?', 'Write w for the left fraction and pL and pR for the two high-sales shares. Expanding the Gini difference gives 2w(1 − w)(pL − pR)². It rewards separation of probabilities. Classification error is linear on either side of one half, so two child rates on the same side give zero error gain.'],
  pitfall:'A small group can be pure by chance. Check its size. To judge probabilities on new stores, look at calibration and a proper score such as log loss. If business costs differ, choose the classification threshold using those costs.',
  edit:'Change the 0.5 majority cutoff to 0.3. Update misses to count the mistakes of that new rule. Gini and entropy still depend only on the label shares.',
  quiz:['Both leaves predict No. Can the Gini gain be positive?', 'No, the labels match.','Only when the groups are equal in size.','Yes, if the shares differ.',2,'Gini rewards separating different class proportions even when the majority label stays fixed.'],
  hints:['Look at the two shares rather than just the two labels.','Group size affects the weight, but unequal groups can still separate.',''],
  interview:['Why grow a tree with Gini and then evaluate it with a different metric?', 'Gini can distinguish candidate splits that give identical majority labels. At evaluation, choose the score that represents the prediction task. For example, use expected decision cost for actions and log loss for reported probabilities.'],
  related:'decision-trees',companion:['isl-decision-thresholds','Turn probabilities into actions →']
 },
 {
  concept:'Random forests',topic:'Follow one player through the forest',
  title:'Which trees get to grade a prediction?',
  summary:'Each tree draws 24 players, allowing repeats. To check a prediction for player 1, use only trees that left that player out of training. Player 1 is “out of bag” for those trees.',
  prompt:'Inspect trees 1 and 2. Which one guessed the $75k salary exactly? Which one gets a vote? Then try five trees and see who has no votes.',
  controls:[['Trees',5,100,5,10],['Inputs per split',1,2,1,2,'',['One random','Both']]],
  run:function run(trees,features){
   // 24 players. Years of experience, hits, then 1987 salary in $1,000.
   const rows=players()
   const ids=rows.map((_,i)=>i),y=rows.map(r=>Math.log(r[2]))
   const mean=values=>values.reduce((s,v)=>s+v,0)/values.length
   function random(seed){
    return ()=>{seed=seed*16807%2147483647;return seed/2147483647}
   }
   // Keep the bootstrap draws fixed when changing the feature rule.
   const draw=random(1)
   const bags=Array.from({length:trees},()=>ids.map(()=>Math.floor(draw()*ids.length)))
   function grow(group,depth,pick){
    const base=mean(group.map(i=>y[i]))
    if(depth===3||group.length<2)return ()=>base
    const inputs=features===2?[0,1]:[Math.floor(pick()*2)]
    let best=null
    for(const j of inputs){
     const order=group.slice().sort((a,b)=>rows[a][j]-rows[b][j])
     let sum=0
     for(let n=1;n<order.length;n++){
      sum+=y[order[n-1]]
      const boundary=rows[order[n-1]][j]
      if(boundary===rows[order[n]][j])continue
      // Reduction in squared error from two means instead of one.
      const gain=(sum-n*base)**2*order.length/(n*(order.length-n))
      if(gain>1e-12&&(!best||gain>best.gain+1e-12)){
       best={gain,j,cut:(boundary+rows[order[n]][j])/2}
      }
     }
    }
    if(!best)return ()=>base
    const goesLeft=i=>rows[i][best.j]<best.cut
    const left=grow(group.filter(goesLeft),depth+1,pick)
    const right=grow(group.filter(i=>!goesLeft(i)),depth+1,pick)
    return i=>goesLeft(i)?left(i):right(i)
   }
   const forest=bags.map((bag,j)=>grow(bag,0,random((j+1)*7919)))
   const records=ids.map(i=>{
    const votes=forest.map((predict,j)=>({value:predict(i),copies:bags[j].filter(v=>v===i).length}))
    const unseen=votes.filter(v=>!v.copies)
    return {votes,actual:y[i],all:mean(votes.map(v=>v.value)),
     oob:unseen.length?mean(unseen.map(v=>v.value)):null,eligible:unseen.length}
   })
   const scored=records.filter(r=>r.eligible>0)
   const mse=key=>mean(scored.map(r=>(r.actual-r[key])**2))
   const all=mse('all'),oob=mse('oob'),first=records[0]
   return {first,all,oob,bags,voteCounts:records.map(r=>r.eligible),covered:scored.length,
    bars:[['All trees MSE',all],['Out of bag MSE',oob]],
    result:first.eligible+' trees can grade player 1. Across the '+scored.length+' players with a vote, mean squared log error is '+oob.toFixed(3)+' out of bag versus '+all.toFixed(3)+' using every tree.'}
   function players(){return (
    /*sample*/[[2.0,81.0,75.0],[14.0,148.0,1861.46],[9.0,83.0,600.0],[12.0,56.0,250.0],[3.0,92.0,145.0],[1.0,172.0,165.0],[4.0,76.0,240.0],[2.0,144.0,165.0],[7.0,73.0,708.333],[6.0,163.0,765.0],[4.0,86.0,250.0],[3.0,60.0,137.0],[7.0,127.0,1183.333],[3.0,108.0,215.0],[5.0,102.0,80.0],[13.0,128.0,587.5],[9.0,135.0,750.0],[4.0,46.0,180.0],[7.0,94.0,875.0],[13.0,43.0,240.0],[2.0,93.0,150.0],[7.0,147.0,1150.0],[10.0,129.0,750.0],[14.0,154.0,750.0]]
   )}
  },
  idea:'We drew a fixed sample of 24 Hitters players for a small experiment. Each tree gets 24 random picks with replacement. Player 1 might appear several times, once or never. Zero appearances means the tree can make an unseen prediction for that player.',
  terms:[['Bagging','Fit separate trees on bootstrap samples, then average predictions. Both inputs compete at every split here.'],['Random forest','Try a fresh random subset of the inputs at each split. Here one of years or hits gets a turn. This can reduce how often trees make the same mistakes.'],['Out of bag (OOB)','Use only trees whose sample omitted the row being scored. The eligible group differs for each player.']],
  derive:['One draw misses player 1 with probability 23/24. The 24 picks are independent. Raise 23/24 to the power 24 to get the probability of staying out of one tree.',
   'For player 1, collect the eligible predictions in log-pay units. Average those predictions first. Then square the difference between the average and actual log pay.',
   'Repeat for each player with at least one eligible tree. Average squared errors across those players. For comparison, score the same players using every tree, including trees that practiced on them.'],
  deeper:['Why randomize the inputs?', 'For B equally variable predictions with variance v and common pairwise correlation ρ, their average has variance v[ρ + (1 − ρ)/B]. More trees reduce the second term. Randomizing which features compete may reduce ρ, but can also weaken individual trees. Compare on held-out data.'],
  pitfall:'This illustration caps trees at three questions per path. The sample is small. Five trees may leave some players with no eligible prediction, so check coverage before comparing. Repeated tuning on OOB error still calls for a separate test. Grouped or time-dependent rows need appropriate splits.',
  edit:'Change the depth limit from 3 to 1. The same bootstrap samples now grow stumps. Check how the all-tree and OOB errors move.',
  quiz:['Tree A drew player 1 twice. Tree B drew them zero times. Who can score player 1 out of bag?', 'Tree B only','Both trees','Tree A only',0,'Even one appearance can influence the fit. Only tree B learned without the player.'],
  hints:['','The samples must omit the player entirely.','Tree A saw the player twice.'],
  interview:['Does adding trees always improve validation accuracy?', 'It usually stabilizes the ensemble average, but individual validation scores can fluctuate. Strongly correlated errors and bias can persist. Check feature sampling, depth and minimum leaf size and evaluate on a split that matches deployment.'],
  related:'random-forests',companion:['isl-bootstrap-sampling','Watch bootstrap sampling →']
 },
 {
  concept:'Boosting',topic:'Follow one correction',
  title:'What does the next tree learn?',
  summary:'A forest makes separate guesses and averages them. Boosting builds one prediction in stages. Each new tree learns how far the current guesses missed.',
  prompt:'Follow player 1’s $75k salary. The tree suggests a correction for a whole group. How much does the model accept? Try rate 1 for 30 rounds and find where validation stops improving.',
  controls:[['Rounds to train',1,30,1,5],['Learning rate',0,3,1,2,'',['0.1','0.25','0.5','1']]],
  run:function run(rounds,rate){
   // Same first 24 players as the forest. Eight more are held out.
   const data=players(),learn=[.1,.25,.5,1][rate]
   const y=data.map(r=>Math.log(r[2]))
   const ids=Array.from({length:24},(_,i)=>i)
   const mean=vs=>vs.reduce((s,v)=>s+v,0)/vs.length
   const base=mean(y.slice(0,24))
   let guesses=y.map(()=>base)
   const errors=()=>guesses.map((v,i)=>(v-y[i])**2)
   const mse=()=>mean(errors().slice(0,24))
   const valid=()=>mean(errors().slice(24))
   const start=mse(),initialValidation=valid()
   const history=[]
   for(let n=0;n<rounds;n++){
    const target=ids.map(i=>y[i]-guesses[i])
    let best=null
    for(const j of [0,1]){
     const values=[...new Set(ids.map(i=>data[i][j]))].sort((a,b)=>a-b)
     for(let t=1;t<values.length;t++){
      const cut=(values[t]+values[t-1])/2
      const left=ids.filter(i=>data[i][j]<cut),right=ids.filter(i=>data[i][j]>=cut)
      const a=mean(left.map(i=>target[i])),b=mean(right.map(i=>target[i]))
      const loss=mean(ids.map(i=>(target[i]-(data[i][j]<cut?a:b))**2))
      if(!best||loss<best.loss-1e-12)best={j,cut,a,b,loss}
     }
    }
    const {j,cut,a,b}=best
    const before=guesses[0],previous=mse()
    const corrections=data.map(r=>r[j]<cut?a:b)
    const group=ids.filter(i=>(data[i][j]<cut)===(data[0][j]<cut))
    const members=group.map(i=>({id:i+1,feature:data[i][j],actual:y[i],old:guesses[i],miss:target[i]}))
    guesses=guesses.map((v,i)=>v+learn*corrections[i])
    history.push({j,cut,a,b,before,members,previous,residual:target[0],correction:corrections[0],groupSize:group.length,
     after:guesses[0],train:mse(),validation:valid()})
   }
   const final=history.at(-1)
   const lowest=history.reduce((best,h,i)=>h.validation<best.value?{round:i+1,value:h.validation}:best,{round:0,value:initialValidation})
   return {history,learn,base,start,initialValidation,actual:y[0],lowest,heldOut:data.slice(24),
    bars:[['Previous training MSE',final.previous],['Training MSE',final.train],['Validation MSE',final.validation]],
    result:'After '+rounds+(rounds===1?' round':' rounds')+', training error is '+final.train.toFixed(3)+' and validation error is '+final.validation.toFixed(3)+'. The lowest validation error so far came at round '+lowest.round+'.'}
   function players(){return (
    /*boost*/[[2.0,81.0,75.0],[14.0,148.0,1861.46],[9.0,83.0,600.0],[12.0,56.0,250.0],[3.0,92.0,145.0],[1.0,172.0,165.0],[4.0,76.0,240.0],[2.0,144.0,165.0],[7.0,73.0,708.333],[6.0,163.0,765.0],[4.0,86.0,250.0],[3.0,60.0,137.0],[7.0,127.0,1183.333],[3.0,108.0,215.0],[5.0,102.0,80.0],[13.0,128.0,587.5],[9.0,135.0,750.0],[4.0,46.0,180.0],[7.0,94.0,875.0],[13.0,43.0,240.0],[2.0,93.0,150.0],[7.0,147.0,1150.0],[10.0,129.0,750.0],[14.0,154.0,750.0],[3.0,130.0,480.0],[4.0,53.0,225.0],[3.0,152.0,215.0],[12.0,78.0,416.667],[14.0,106.0,850.0],[15.0,158.0,775.0],[7.0,104.0,750.0],[3.0,73.0,100.0]]
   )}
  },
  idea:'If the current guess is too high, the remaining error is negative. The next small tree groups players by experience or hits and averages those signed errors. Each group gets a correction. Individual guesses can still move the wrong way.',
  terms:[['Residual','Actual log pay minus the current prediction. The next tree uses this as its target.'],['Stump','A tree with one question and two leaves. Its predictions here are adjustments to log pay.'],['Learning rate','The fraction of the proposed change we apply. A smaller fraction usually needs more rounds.']],
  derive:['Start every player at the mean training log pay. Compute residuals on the 24 training rows. Keep eight additional players out of the fit.',
   'Try the possible cuts in experience and hits. Find the stump giving the smallest squared residual-fitting error. Its two leaf values are the average residuals on the two sides.',
   'Multiply the correction by the learning rate and add it to the previous prediction. Recompute the errors. Repeat with fresh residuals, keeping validation rows out of every fit.'],
  deeper:['Why does this count as gradient descent?', 'For half squared error the derivative with respect to the current prediction is prediction minus actual. A tree fitted to residuals approximates the negative gradient in prediction space. Other losses produce other targets. For logistic loss the negative gradient in logit space is the label minus the current probability.'],
  pitfall:'This is a small experiment. The best round can move when the eight validation players change. Use repeated validation to choose depth, learning rate and stopping round together. Keep a separate test set for the final estimate.',
  edit:'Change the first learning rate from 0.1 to 0 and select it. No correction now reaches the prediction. What happens to both errors?',
  quiz:['A player’s predicted log pay is 5. A stump suggests −0.6 and the learning rate is 0.5. What is the new prediction?', '4.4','4.7','−0.3',1,'Apply half the suggestion. The update is −0.3, so the new prediction is 5 − 0.3 = 4.7.'],
  hints:['That takes the full step.','','That is the adjustment. Add it to the previous prediction.'],
  interview:['Can you train every boosting tree at the same time?', 'The next target depends on predictions from the previous trees, so ordinary boosting is sequential across rounds. Split searches can still run in parallel. A bagged forest can grow independent trees concurrently.'],
  related:'gradient-boosting'
 }
 ]
}
