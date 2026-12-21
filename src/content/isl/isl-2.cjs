// Chapter 2 uses summaries of Advertising, rounded Income1 and labeled teaching simulations.
// The functions are also editable, so every calculation must be self-contained.
module.exports={
 title:'How do we know a model works?',
 intro:'Forecast sales, fit a flexible curve and find out why even a good model can make mistakes.',
 lessons:[
 {
  concept:'Prediction and inference',topic:'Choose the question',
  title:'Can TV spending predict sales?',
  summary:'A company advertised in 200 markets. Can we use each market’s TV budget to predict how many units sold? Could we also predict whether it reached a target?',
  prompt:'Pick a TV budget range. Each dot shows the average sales for a range. Switch to “Reach 15,000?” to count how many markets met the target.',
  controls:[['TV budget',0,5,1,3,''],['Predict',0,1,1,0,'',['Units sold','Reach 15,000?']]],
  displayValues:[['$0 to under $50k','$50k to under $100k','$100k to under $150k','$150k to under $200k','$200k to under $250k','$250k to under $300k']],
  run:function run(band,binary){
    // Each row gives markets, total units in thousands, markets reaching 15k.
    const rows = [[36,276.7,0],[34,369.2,1],[31,418,10],
                  [32,508.2,17],[43,759.3,30],[24,473.1,19]]
    const [n,total,met] = rows[band]
    const average = total*1000/n
    const rate = 100*met/n
    const guess = rate>=50 ? 'Yes' : 'No'
    const bars = binary ? [['Reached target',met],['Below target',n-met]]
      : [['All markets',14022.5],['This range',average]]
    return {
      rows,n,total,met,average,rate,guess,bars,
      result:binary ? met+' of '+n+' markets reached the target. At a 50% cutoff the answer is '+guess+'.'
        : 'A new market in this range gets a prediction of '+Math.round(average)+' units. That is an average, so an individual market may sell more or less.'
    }
  },
  idea:'Prediction asks how many units a new market might sell. Inference asks how sales tend to differ with TV spending. Both questions use the same records. Neither alone tells us what would happen if we changed one market’s budget.',
  terms:[['Input X','The TV budget, measured in thousands of dollars. We group nearby budgets before making a prediction.'],['Response Y','For regression, record units sold. For classification, mark each market Yes or No according to whether its sales reached 15,000.'],['Model','For a new budget, find its range and return the average sales or the fraction of Yes answers. Every market in that range gets the same prediction.']],
  derive:['Start with one real market. Its TV spending is X and its sales are Y. Write Y = f(X) + ε. The function f gives the average sales we would expect at that budget. The Greek letter ε (epsilon) is the difference between actual sales and that unknown average.',
    'We cannot see the true f. Call our estimate f̂, pronounced “f hat”. Estimate it by dividing all the sales in a range by the number of markets in that range.',
    'A different target gives a different rule. Code Yes as 1 and No as 0. Their average is the proportion of markets reaching 15,000 sales. Compare that proportion with the cutoff.'],
  deeper:['Why the mean cannot answer both questions','The mean uses how far every sale count is above or below the target. The proportion counts only which side it falls on. A few huge sales can lift the mean above the target even when most markets miss it. For a direct comparison, check how concentrated the outcomes are and ask whether the decision depends on volume or on passing the target.'],
  pitfall:'Larger markets might spend more and sell more even without ads. To estimate the effect of extra spending, randomly assign comparable markets to budget levels if possible and check for spillover between them.',
  transfer:'The original survey also has radio and newspaper budgets. Using just TV is an intentional simplification. Compare against a model that includes all three on the same held-out markets.',
  edit:'Change the decision cutoff from 50 to 60 and select Reach 15,000. Run with the $150k to $200k range. Which number changed and which stayed the same?',
  quiz:['You want to know whether increasing the TV budget will cause more sales. What would help most?','Add up sales in high-budget markets.','Randomly give comparable markets different budgets and compare outcomes.','Predict better on the same records.',1,'Random assignment helps separate the effect of spending from differences that already existed between markets.'],
  hints:['A large total might just mean there are more markets.','','Prediction can exploit a relationship without explaining what caused it.'],
  interview:['Can you predict accurately without knowing the cause?', 'Yes. Budget may be a reliable clue about market size. A forecast can use that link if it holds in new markets. A recommendation to raise spending needs evidence about the effect of changing the budget itself.'],
  lab:'regression',labTitle:'Explore regression'
 },
 {
  concept:'Overfitting',topic:'Try a closer fit',
  title:'Can a perfect score be a warning?',
  summary:'Can you guess someone’s income from their years of education? Learn from 20 people in the book’s simulation. Hide the other 10 incomes until you check the guesses. Those 10 people form the validation set.',
  prompt:'Average the incomes of the K nearest people by education. Try K = 1, 5 and 19. Watch the red gaps on the hidden people. Smaller gaps mean closer guesses.',
  controls:[['Neighbors K',1,19,2,1,''],['Hide every third person',0,2,1,1,'',['1, 4, 7…','2, 5, 8…','3, 6, 9…']]],
  run:function run(k,offset){
    // Income1, rounded to whole income units. We space education evenly from 10 to 22 years.
    const income = [27,27,22,21,15,26,17,26,37,40,34,41,45,47,48,
                    57,51,61,58,69,64,69,75,72,76,76,72,77,72,80]
    const ids = income.map((_,i) => i)
    const train = ids.filter(i => i%3 !== offset)
    const validation = ids.filter(i => i%3 === offset)
    // Distance in row index is proportional to distance in education.
    function neighbors(i,rows=train,count=k){
      return [...rows].sort((a,b) =>
        Math.abs(a-i)-Math.abs(b-i) || a-b).slice(0,count)
    }
    const predict = (i,rows,count=k) =>
      neighbors(i,rows,count).reduce((s,j) => s+income[j],0)/count
    const fitted = ids.map(i => predict(i,train))
    const mse = rows =>
      rows.reduce((s,i) => s+(income[i]-fitted[i])**2,0)/rows.length
    const trainError = mse(train)
    const validError = mse(validation)
    // Refit with each of the three sets of ten people hidden in turn.
    const scores = count => [0,1,2].map(start => {
      const rows = ids.filter(i => i%3 !== start)
      const hidden = ids.filter(i => i%3 === start)
      return hidden.reduce((s,i) => s+(income[i]-predict(i,rows,count))**2,0)/10
    })
    // Compare ten choices on exactly the same three splits.
    const sweep = Array.from({length:10},(_,i)=>scores(2*i+1))
    const folds = sweep[(k-1)/2] || scores(k)
    return {
      train,validation,fitted,income,near:neighbors(validation[4]),
      neighborsByPerson:validation.map(i => neighbors(i)),folds,sweep,
      bars:[['Training MSE',trainError],['Validation MSE',validError]],
      result:'Mean squared error (MSE) averages the squared gaps. '+
        (k===1?'Each training person can copy their own income. A hidden person cannot. ':
         k===19?'Averaging 19 of 20 incomes gives almost everyone the same guess. ':'')+
        'For the 10 hidden people, MSE is '+Number(validError.toFixed(2))+'.'
    }
  },
  idea:'The blue dots train the model. The hollow circles are used only for validation. With one neighbor, each training person can look up their own income. That is why training error is zero. A hidden person must borrow someone else’s income. That person may have very different pay.',
  terms:[['K-nearest neighbors','Find K similar training rows. For a number, average their answers. For a category, let them vote. Here we break a distance tie by choosing the person with less education.'],['Overfitting','The rule learns quirks of this training sample. It does better on training rows but worse on new ones than a simpler rule.'],['Underfitting','At K = 19 almost everyone receives nearly the same prediction, even though income changes with education. Both errors grow.']],
  derive:['Pick a hidden person. Order the training people by distance in years of education. We round incomes and space the 30 education values evenly from 10 to 22 years. This shifts each by less than 0.025 years. Now a difference of one row is always the same distance.',
   'Average the K nearest incomes, then subtract this guess from the hidden income. Square the miss. This squared error is one contribution to the average. One error of 4 counts as much as four errors of 2.',
   'Repeat that calculation for all ten hidden people and average the squared misses. This is mean squared error (MSE). Calculate training MSE separately using the 20 training people.'],
  deeper:['When the curve gets too flexible','A straight line uses two numbers, its slope and intercept. K-nearest neighbors keeps the examples and can bend with the data. Reducing K makes it more flexible. The best K depends on the amount of noise and how quickly the underlying relationship changes. Each flat stretch uses the same training neighbors. At a step, one person leaves the set and another joins. At the exact tie we keep the person with less education.'],
  pitfall:'Use validation errors to choose K. Since you have looked at those errors, keep a new test set to evaluate the chosen K. None of these 30 people count as untouched after trying all three splits.',
  transfer:'Try all three starting rows. Each person is held out once. Averaging the three validation scores at the same K gives a three-fold cross-validation estimate for these splits.',
  edit:'Change the tie breaker a-b to b-a. Run with K = 1. The training score is unchanged. Why can the validation score move?',
  quiz:['K = 1 has zero training error. Is it automatically the best choice?','Yes, it learned every answer.','Yes, more flexible rules always win.','No, compare errors on people left out of training.',2,'A perfect lookup on known rows can perform poorly when a new person has different pay from their closest neighbor.'],
  hints:['A hidden person cannot look up their own answer.','Flexibility can follow noise too.',''],
  interview:['How much validation data is enough?', 'It depends on the uncertainty you can tolerate. With just ten people, one unusual income can dominate squared error. Compare several splits, look at paired differences on the same people and report the uncertainty. Choose a split that matches deployment, such as later dates for a forecast.'],
  related:'nearest-neighbors'
 },
 {
  concept:'Bias and variance',topic:'Repeat the study',
  title:'What if we trained all over again?',
  summary:'Imagine people with the same years of education. Even with that clue, incomes vary. Can we separate mistakes in the model from variation in people’s pay?',
  prompt:'Each person earns 46 or 54 with equal chance. Mix the sample average with a fixed guess of 46. Increase the sample from 1 to 25. Do the guesses get steadier? Do they center on 50?',
  controls:[['People in each sample',1,25,1,1],['Weight on sample average',0,100,5,50,'%']],
  run:function run(n,percent){
    // A controlled simulation, independent equally likely incomes of 46 or 54.
    const w = percent/100
    const truth = 50
    const noise = 4**2
    const center = (1-w)*46 + w*truth
    const biasSquared = (center-truth)**2
    const variance = w*w*noise/n
    const risk = biasSquared + variance + noise
    // Exact probability of each possible number of 54s in the sample.
    const distribution = []
    let probability = 0.5**n
    for(let high=0;high<=n;high++){
      const sampleMean = 46+8*high/n
      distribution.push([(1-w)*46+w*sampleMean,probability])
      probability *= (n-high)/(high+1)
    }
    return {
      distribution,center,
      bars:[['Squared bias',biasSquared],['Fit variance',variance],
            ['New person noise',noise],['Expected MSE',risk]],
      result:'The average prediction is '+Number(center.toFixed(2))+
        '. Expected squared error on a new person is '+Number(risk.toFixed(2))+
        '. Even guessing 50 every time would leave 16.'
    }
  },
  idea:'Picture many teams training the same rule on different samples. If their guesses center on the wrong number, that is bias. If the teams disagree, that is variance. Even if every team guessed 50, the next person would still be 4 away.',
  terms:[['Bias','Average prediction minus true average. We square the gap to measure its contribution to squared error.'],['Variance','How far model guesses spread around their own average, measured in squared units.'],['Noise','How far the next income can fall from its true average, even if we know that average exactly. It depends on what information is available.']],
  derive:['For one new person, 46 and 54 are equally likely. Both differ from 50 by 4. So even the best possible fixed guess has an average squared miss of 16.',
    'Let w be the fraction of weight on the sample average. Across studies we predict 46 × (1 − w) + 50 × w on average. Subtract 50 and square the result for squared bias.',
    'Independent incomes give the sample average variance 16/n. Multiplying by w scales that variance by w². Add squared bias, variance and noise to get the expected test error at this input.'],
  deeper:['Where did the cross terms go?', 'Write a new miss as three parts. First, the new income minus 50. Second, 50 minus the average prediction. Third, the average prediction minus this fitted guess. Square the sum. The first and third parts each average to zero. They are independent here because the test income is fresh. All pairwise products therefore average to zero. The three remaining squares give noise, squared bias and model variance.'],
  pitfall:'We know the population in this simulation. A single training run on real data cannot reveal the true bias. Repeated training splits help estimate instability, but a small spread does not guarantee accuracy.',
  edit:'Set w to n/(n+1). The calculation now uses the best blend for these particular assumptions. Try changing the sample size and compare the errors.',
  quiz:['If every team always guesses exactly 50, which source of error survives?','Noise in the next income.','Variance across teams.','Bias of the average prediction.',0,'The teams agree and are centered correctly. The next income is still either 46 or 54.'],
  hints:['','If every team agrees, their predictions have no spread.','Their average prediction is exactly the true average.'],
  interview:['Does collecting more data solve every error?', 'In this example a larger sample shrinks variance. Keeping a fixed weight on 46 still pulls the average prediction down. Noise stays at 16 unless a new feature helps explain why incomes differ.'],
  related:'bias-variance-and-learning-curves'
 },
 {
  concept:'Bayes error and KNN',topic:'Vote with nearby dots',
  title:'Why can the best classifier still be wrong?',
  summary:'The book uses blue and orange dots to explain classification. Try a one-dimensional version. At the same position, either color can appear.',
  prompt:'The ring is a new point. Filled dots vote on its color. Change K from 3 to 1. Which changes, the vote or the actual chance of blue?',
  controls:[['Position',0,10,1,6],['Neighbors K',1,11,2,3]],
  run:function run(x,k){
    // Simulated training labels. 1 is blue and 0 is orange.
    const labels = [0,0,1,0,0,1,0,1,1,0,1]
    const p = 0.10+0.08*x
    const near = labels.map((_,i)=>i).sort((a,b)=>
      Math.abs(x-a)-Math.abs(x-b) || a-b).slice(0,k)
    const votes = near.reduce((s,i)=>s+labels[i],0)
    const blue = votes>k/2
    const risk = blue ? 1-p : p
    const best = Math.min(p,1-p)
    return {
      labels,near,votes,blue,p,
      bars:[['Vote error %',100*risk],['Best possible error %',100*best]],
      result:'KNN guesses '+(blue?'blue':'orange')+', so it misses the '+(blue?'orange':'blue')+
        ' points. That is '+Math.round(100*risk)+'% of new points here on average. The best possible guess still misses '+Math.round(100*best)+'%.'
    }
  },
  idea:'Training dots are past examples. A new dot at the same position can have a different color. In our simulation we know exactly how often that happens. In a real dataset we usually have to estimate it.',
  terms:[['KNN classifier','The K nearest training dots vote. The winning color is the prediction. We use odd K to avoid voting ties.'],['Bayes classifier','With equally costly mistakes, a rule that knows the true probabilities would pick the more likely color.'],['Bayes error','The error left even for that best rule. Here we show it at the selected position. The overall error averages these rates over where new points occur.']],
  derive:['In this simulation P(blue | x) means the chance of blue at position x. It starts at 10% and rises by eight percentage points for every step to the right.',
   'A blue guess misses every orange point. An orange guess misses every blue point. The smallest possible error is the smaller of the two color probabilities.',
   'KNN counts the blue votes among the K closest points and divides by K. Use that estimated probability to choose a color. Then use the true probabilities to score that choice.'],
  deeper:['When a good decision has a bad probability', 'Even a vote of 100% blue can make the right decision when the actual chance is only 58%. Both scores land on the same side of 50%. For a system that needs reliable probabilities, also evaluate the probabilities themselves, for example by averaging squared differences between each predicted probability and its 0 or 1 outcome.'],
  pitfall:'Knowing the true probabilities is a teaching device. The training votes do not tell us the true error on new cases. Unequal mistake costs also change the rule for choosing a color.',
  edit:'Set p to 0.5 everywhere. Run the code and move K. The winning vote may flip, but both choices miss half of new points.',
  quiz:['At position 5 the chance of blue is exactly 50%. What if we collect a million more examples at that position?', 'Every future prediction is correct.','Even the best guess still misses half on average.','Error rises to 100%.',1,'Knowing the probability perfectly does not tell us the next draw. An additional informative feature could change that probability.'],
  hints:['Certainty about a probability is different from certainty about a color.','','A blue guess would still be right half the time.'],
  interview:['Why can K = 1 have perfect training accuracy and still lose here?', 'A training point votes for itself. A new point gets a fresh random label even at the same position. Using several nearby examples can stabilize the vote, but too many can include points with very different probabilities.'],
  lab:'classification',labTitle:'Explore two input features'
 },
 {
  concept:'Curse of dimensionality',topic:'Look for close matches',
  title:'Where did all the neighbors go?',
  summary:'A neighbor has to be close on every feature we check. With 1,000 points, how many neighbors will be left after five checks?',
  prompt:'A match falls inside the middle band on every selected feature. Start at 20%, then add features. Compare the expected count with a sample of 1,000 simulated points.',
  controls:[['Features',1,10,1,1],['Width per feature',10,100,5,20,'%']],
  run:function run(d,percent){
    const w = percent/100
    const fraction = w**d
    const count = 1000*fraction
    const probability = -100*Math.expm1(1000*Math.log1p(-fraction))
    const needed = 100*(10/1000)**(1/d)
    return {
      count,probability,
      bars:[['Current width %',percent],['Width for 10 matches %',needed]],
      result:'Expect '+Number(count.toPrecision(3))+' matches on average. '+
        'For 10 expected matches the required width is '+Number(needed.toFixed(2))+'% per feature.'
    }
  },
  idea:'Out of 1,000 points, about 200 pass the first 20% filter. If the next feature is independent, about a fifth of those 200 pass again. That leaves 40. A third filter leaves 8. A neighbor can become hard to find without any change in the size of the dataset.',
  terms:[['Dimension','One feature we compare. Every new independent feature adds another condition.'],['Expected count','The average number of matches across many fresh datasets. A value below one means many datasets will have no match at all.'],['Independence','Knowing that a point passed one filter tells us nothing about whether it passes the next one.']],
  derive:['Scale each feature from 0 to 1. Assume values are uniformly spread and independent. A centered interval of width w covers a fraction w of one feature. A box in d dimensions covers w multiplied by itself d times.',
   'Multiply that fraction by 1,000 to get the expected number inside. To find the chance of any match, first find the chance that all 1,000 independent points miss the box.',
   'Want 10 expected matches? Set wᵈ = 10/1,000. Take the dth root to find how wide each interval must be. Wider intervals allow less similar examples into the neighborhood.'],
  deeper:['How much data would keep the width fixed?', 'For m expected points the required sample size is m divided by wᵈ. A width of one fifth means each new independent dimension multiplies that requirement by five. Real data may lie near a lower-dimensional surface. The number of useful independent directions then matters more than a raw count of columns.'],
  pitfall:'The multiplication assumes independent uniform features. Correlation, skewed data or a query near a boundary can give different counts. Inspect actual neighbor distances after learning any scaling from training data alone.',
  edit:'Change 1000 to 500 in all three formulas. How much wider must your search become? Here expm1(x) means exp(x) − 1 and log1p(x) means log(1 + x). They keep tiny probabilities accurate.',
  quiz:['What happens if you copy the same feature into a second column and apply the same filter?', 'The fraction is squared.','Twice as many points match.','Exactly the same points match.',2,'Both conditions select the same points. Multiplying the probabilities would require independence.'],
  hints:['The features are identical. Passing one guarantees passing the other.','A second condition cannot add points to the first set.',''],
  interview:['Would you always remove dimensions before using KNN?', 'Remove irrelevant features or rescale them if they drown out useful distances. Test the change on held-out examples. An extra feature that separates the classes can be worth the cost, and a projection can discard predictive information.'],
  related:'prepare-features'
 }
 ]
}
