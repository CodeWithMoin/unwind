// Data summaries and projection from ISLR 1.4. Regenerate with qa/isl-data.py.
// Keep data at the end of each example so the editable function stands alone.
module.exports={
 title:'What can we learn from data?',
 intro:'Predict a wage, classify a trading day and find groups in gene activity. Learn how to read the data and test your predictions.',
 lessons:[
 {
  slug:'wage-regression',concept:'Regression',topic:'Predict a wage',
  title:'What can age tell us about pay?',
  summary:'Regression predicts a number. If you only knew a worker’s age, what yearly pay would you guess?',
  prompt:'Pick an age on the chart. Widen the band to average nearby workers’ pay too.',
  controls:[['Worker’s age',18,80,1,40,' years'],['Years on each side',0,10,1,0,' years']],
  run:function run(age,radius){
    // Each row gives age, workers, total pay, lowest and highest pay in $1,000s.
    const rows = wages()
    const nearby = rows.filter(row => Math.abs(row[0]-age) <= radius)
    const count = nearby.reduce((s,row) => s+row[1],0)
    const total = nearby.reduce((s,row) => s+row[2],0)
    const baseline = rows.reduce((s,row) => s+row[2],0) / 3000
    // At ages 78 and 79 the survey has no exact matches.
    if (!count) return {
      rows,count,total,guess:baseline,
      bars:[['All workers ($k)',baseline],['Fallback ($k)',baseline]],
      result:'No matches. Only an empty band makes us fall back to all 3,000 workers. Add one year on each side to use nearby wages instead.'
    }
    const guess = total / count
    const low = Math.min(...nearby.map(row => row[3]))
    const high = Math.max(...nearby.map(row => row[4]))
    return {
      rows,count,total,guess,low,high,
      bars:[['All workers ($k)',baseline],['Selected workers ($k)',guess]],
      result:count===1
        ? 'One person sets the whole prediction. Widen the band to make it less sensitive to that one wage.'
        : 'Pay ranges from $'+Math.round(low)+'k to $'+Math.round(high)+'k. '+(radius
          ? 'Each worker counts once, so ages with more workers have more influence.'
          : 'The average gives us a starting guess. Individual wages can vary.')
    }
    function wages(){return /*ages*/[[18,11,709.4237,41.7,76.89],[19,14,755.8668,27.14,76.89],[20,20,1380.6668,43.74,82.68],[21,15,1138.6043,29.38,141.78],[22,38,2745.5634,32.37,114.48],[23,45,3362.8712,27.14,127.12],[24,32,2742.2768,43.74,172.22],[25,56,4785.8123,49.56,130.98],[26,47,4636.712,38.22,268.27],[27,53,4967.3142,23.27,200.54],[28,59,5823.5207,34.61,178.53],[29,58,5805.5858,59.63,182.02],[30,74,7884.1339,53.03,200.54],[31,63,6576.2358,40.41,176.99],[32,78,7895.1945,47.93,276.78],[33,87,9409.0118,20.93,276.78],[34,76,8435.2445,56.91,309.57],[35,75,8356.9102,59.1,268.27],[36,66,7737.0995,54.6,277.8],[37,77,8488.2559,34.61,267.9],[38,83,10973.4958,23.95,314.33],[39,89,10335.338,47.34,295.99],[40,113,13252.5852,27.14,299.26],[41,92,10597.5603,38.61,284.52],[42,88,10369.0655,32.37,272.29],[43,98,12267.7487,20.09,281.75],[44,93,10785.4349,43.74,277.8],[45,95,11639.3783,36.67,272.29],[46,80,9849.3908,43.74,318.34],[47,98,11681.6813,27.14,276.78],[48,93,10639.2799,23.95,278.96],[49,83,9969.9562,47.91,279.2],[50,95,10707.0995,46.76,277.8],[51,82,9837.1696,59.03,281.75],[52,69,7478.3903,22.96,191.57],[53,62,7613.6165,54.6,281.75],[54,68,8102.4356,65.11,277.8],[55,65,7633.3043,46.76,277.6],[56,62,7186.0287,40.41,276.78],[57,42,5175.1899,65.11,272.29],[58,57,6563.9926,32.37,309.57],[59,39,4890.2849,54.12,267.9],[60,37,4417.9376,35.03,277.6],[61,33,4094.4604,56.91,281.75],[62,30,3508.2723,25.29,279.5],[63,27,3446.1634,55.54,318.34],[64,11,1129.7333,49.56,133.97],[65,8,766.0776,71.32,125.53],[66,13,1550.3274,70.48,276.78],[67,7,788.749,59.1,160.64],[68,4,403.8158,87.98,118.02],[69,5,462.2589,40.41,148.41],[70,6,545.0825,50.35,127.9],[71,8,795.9878,87.98,118.88],[72,3,370.121,87.98,189.24],[73,5,417.8122,40.19,118.88],[74,3,318.5786,70.48,148.41],[75,2,138.7793,53.4,85.38],[76,3,327.659,73.78,176.99],[77,1,99.6895,99.69,99.69],[80,4,344.5883,79.85,94.07]]}
  },
  idea:'Suppose a new worker is 40. Look up the 40-year-olds in the survey and average their pay. You just built a model, a rule for turning a clue into a prediction. At a width of two years we pool everyone aged 38 to 42. This smooths small bumps but can hide real changes. Try age 78 with the width at zero. No one matches, so our rule uses the overall mean until you widen the window.',
  terms:[['Feature','The clue you have when you make a guess, here age.'],['Target','The answer you want to predict, here annual pay in thousands of dollars.'],['Supervised learning','We have examples with answers. Learning an average from those examples is training. Looking up that average for a new worker is prediction.']],
  derive:['First ignore age. Add all the wages and divide by 3,000. This overall average is a baseline, a simple guess to beat.',
    'Now select the workers in your age window. Add their wages and divide by the number of people. Counting each person once gives more weight to ages with more observations. When nobody matches we use the overall mean.',
    'Why the mean? Square each prediction error and add the squares. Moving one thousand dollars away from the mean adds one squared unit per person. This holds even when wages are spread far apart.'],
  deeper:['Why the mean minimizes squared error','Call the mean m, one wage y and your guess g. Expand (y − g)² as [(y − m) + (m − g)]². Add across workers. The cross term disappears because the deviations y − m sum to zero. The total is Σ(y − m)² + n(m − g)². Only the last term depends on g. It is smallest at g = m. For absolute errors, a median minimizes the total instead.'],
  pitfall:'The Wage survey covers 3,000 men in the US Mid-Atlantic region from 2003 to 2009. Age groups differ in education and jobs. The curve cannot tell you what raise one person will get as they age.',
  transfer:'A narrow window can follow random bumps, particularly at older ages with few observations. A wide one can hide a real bend. Compare predictions on workers left out of training to choose a window.',
  edit:'Try doubling the radius in the filter. Set the width above zero and run the code. Which workers now contribute? The pay data at the bottom are grouped by age.',
  quiz:['At age 40 the average pay is about $117k. What does that tell us?','Every 40-year-old earns about $117k.','It is a starting guess for a similar worker.','Turning 40 causes pay to rise to $117k.',1,'The mean summarizes a group. It cannot tell us one worker’s pay or the effect of a birthday.'],
  hints:['Check the lowest and highest pay with age 40 and no neighbors.','','Different ages here represent different people. We did not follow one person over time.'],
  interview:['How would you choose the age window?', 'Hold out some workers. Train several window sizes on the rest, then compare their average errors on the same held-out workers. A very narrow window may have no matches. Define a fallback, such as the training average, before scoring. After choosing the window, measure its performance on fresh data.'],
  companion:['learn-frame-the-problem','Compare a wage with a yes or no label in the learning plan'],
  lab:'regression',labTitle:'Fit a regression line'
 },
 {
  slug:'market-classification',concept:'Classification',topic:'Predict up or down',
  title:'Will the market go up or down?',
  summary:'Classification means picking a label. Before the market opens, can we use yesterday’s change in the S&P 500 stock index to guess today’s label, Up or Down?',
  prompt:'Choose yesterday’s direction. The highlighted row shows what happened the next day. Guess Up if the blue share reaches your cutoff.',
  controls:[['Yesterday’s market',0,1,1,0,'',['Down or flat','Up']],['Predict Up at or above',40,60,1,50,'%']],
  run:function run(rose,cutoff){
    // 2001–04. Each pair counts matching days and how many ended Up.
    const groups = /*groups*/[[491,267],[507,240]]
    const [days,up] = groups[rose]
    const percent = up/days * 100
    const prediction = percent >= cutoff ? 'Up' : 'Down'
    return {
      days,up,percent,prediction,groups,
      bars:[['Up days',up],['Down days',days-up]],
      result:'After '+(rose?'a rise':'a drop or no change')+', '+up+' of '+days+' days had the Up label. '+percent.toFixed(1)+'% is '+(percent>=cutoff?'at or above':'below')+' your '+cutoff+'% cutoff. We predict '+prediction+'.'
    }
  },
  idea:'Take the 491 days after a drop or no change. On 267 of them the market rose. Our estimate for a new day like these is 267 ÷ 491, about 54 in 100. That is how often Up appeared in this group. To measure accuracy, we must count how often the guesses match the answers across both groups. Classification can give you a label even when the evidence is weak.',
  terms:[['Class','One possible answer, Up or Down. We use the recorded labels. One day in 2003 shows 0.000% in the data and is labeled Up.'],['Estimated probability','The fraction of matching days that ended Up. We assume the past is informative about future days.'],['Threshold','The cutoff that turns a score into a decision. Changing it leaves the evidence alone.']],
  derive:['Use the 998 trading days in 2001–04. Separate them by whether the previous return was positive. Yesterday is known before today ends. Today’s own return would give away the answer.',
    'Count today’s Up labels in the selected group and divide by its size. This simple classifier learns one probability per group.',
    'Compare the percentage with the cutoff. If mistakes cost the same, choosing the more likely class makes sense. Requiring stronger evidence for Up reduces false Up calls but can miss more real rises.'],
  deeper:['Where does 50% come from?','Suppose p is the chance of Up. An Up guess is wrong with probability 1 − p. A Down guess is wrong with probability p. Pick Up when 1 − p ≤ p, or p ≥ 0.5. If a false Up costs twice as much as a false Down, the comparison becomes 2(1 − p) ≤ p. The cutoff rises to two thirds. This reasoning assumes reliable probability estimates.'],
  pitfall:'A majority in old data may disappear on new days. Lesson 5 tests this exact rule at 50% against simply saying Up every day. The history here is a learning example.',
  transfer:'Asking how much the index will move gives a number, so it is regression. Asking which direction it will move gives a category, so it is classification. Both learn from past answers.',
  edit:'Replace percent >= cutoff with percent >= 50. Move the cutoff and run again. Which part of the rule have you made constant?',
  quiz:['Yesterday was Up. You change the cutoff from 50% to 45%. What changes?','The guess flips to Up.','More of the past days now count as Up.','The guess stays Down.',0,'After a rise, 240 of 507 days ended Up, about 47.3%. That clears 45% but falls short of 50%.'],
  hints:['','A policy change cannot alter past labels.','Compare 47.3% with the new cutoff.'],
  interview:['Why can a classifier with 54% accuracy be useless?', 'First compare it with guessing the most common label on the same test set. Then ask which mistakes matter. Accuracy treats both mistakes equally. If the model outputs probabilities, check whether events scored near 60% actually happen about 60% of the time.'],
  lab:'classification',labTitle:'Explore classification boundaries'
 },
 {
  slug:'gene-expression-clustering',concept:'Clustering',topic:'Find groups of cells',
  title:'Which cell samples look alike?',
  summary:'Clustering finds groups without an answer key. Each dot is one of 64 samples of lab-grown cells. We can group them by which genes are active.',
  prompt:'Each dot joins its nearest diamond. The diamond moves to the middle of its group. Pick a dot to follow it, then reveal its recorded type.',
  controls:[['Number of groups',2,5,1,4,''],['What to show',0,1,1,0,'',['Groups','Reveal labels']]],
  run:function run(k,reveal){
    // Two coordinates per cell line, calculated before clustering.
    const points = mapPoints()
    let centers = [0,12,28,40,60].slice(0,k).map(i => points[i])
    const rounds = []
    for(let step=0;step<50;step++){
      const groups = points.map(([x,y]) => {
        const d = centers.map(([a,b]) => (x-a)**2 + (y-b)**2)
        return d.indexOf(Math.min(...d))
      })
      const next = centers.map((center,i) => {
        const members = points.filter((p,j) => groups[j]===i)
        if(!members.length) return center
        return [0,1].map(axis =>
          members.reduce((s,p) => s+p[axis],0)/members.length)
      })
      rounds.push({centers,groups,next})
      if(centers.every(([x,y],i) => x===next[i][0] && y===next[i][1])) break
      centers = next
    }
    const groups = rounds.at(-1).groups
    const sizes = centers.map((_,i) => groups.filter(g => g===i).length)
    const labels = reveal ? knownLabels() : []
    const mixed = centers.filter((_,i) =>
      new Set(labels.filter((name,j) => groups[j]===i)).size>1).length
    return {
      points,rounds,labels,sizes,
      bars:sizes.map((size,i) => ['Group '+(i+1),size]),
      result:reveal ? mixed+' of '+k+' groups contain more than one recorded label. The labels never chose the groups.' :
        'K-means settled in '+rounds.length+' rounds. The '+k+' groups contain '+sizes.join(', ')+' cell lines respectively.'
    }
    function mapPoints(){return /*points*/[[19.68,3.53],[22.91,6.39],[27.24,2.45],[42.48,-9.69],[54.98,-5.16],[26.96,6.73],[31.2,3.83],[22.16,10.31],[14.18,15.98],[29.51,23.81],[30.51,9.8],[34.14,9.67],[16.9,14.83],[25.02,16.72],[28.9,18.03],[21.74,23.7],[13.3,24.26],[17.58,14.27],[33.77,4.5],[16.6,5.25],[4.62,15.77],[9.79,25.59],[2.9,2.86],[-4.46,2.27],[-3.97,8.72],[13.0,6.76],[-4.0,7.52],[12.0,24.56],[4.89,15.35],[5.32,14.85],[19.89,4.93],[4.22,12.02],[-0.84,4.02],[-26.54,-17.49],[-51.53,-8.17],[-55.22,-9.85],[-58.01,-12.68],[-55.18,-9.92],[-69.23,-1.28],[-59.46,0.56],[-25.53,-6.76],[-14.85,9.06],[-36.92,10.17],[-26.57,15.74],[-19.8,17.82],[-18.06,9.49],[-28.84,7.52],[-20.93,21.2],[-38.28,12.7],[-35.52,6.08],[-30.48,7.61],[-11.59,1.96],[-0.24,17.45],[-7.4,2.71],[-14.61,3.11],[2.55,-52.93],[8.87,-58.45],[5.28,-60.58],[17.8,-39.99],[17.86,-46.87],[4.38,-41.98],[22.79,-35.82],[19.03,-50.0],[13.13,-34.85]]}
    function knownLabels(){return /*types*/["CNS","CNS","CNS","RENAL","BREAST","CNS","CNS","BREAST","NSCLC","NSCLC","RENAL","RENAL","RENAL","RENAL","RENAL","RENAL","RENAL","BREAST","NSCLC","RENAL","UNKNOWN","OVARIAN","MELANOMA","PROSTATE","OVARIAN","OVARIAN","OVARIAN","OVARIAN","OVARIAN","PROSTATE","NSCLC","NSCLC","NSCLC","LEUKEMIA","K562B-repro","K562A-repro","LEUKEMIA","LEUKEMIA","LEUKEMIA","LEUKEMIA","LEUKEMIA","COLON","COLON","COLON","COLON","COLON","COLON","COLON","MCF7A-repro","BREAST","MCF7D-repro","BREAST","NSCLC","NSCLC","NSCLC","MELANOMA","BREAST","BREAST","MELANOMA","MELANOMA","MELANOMA","MELANOMA","MELANOMA","MELANOMA"]}
  },
  idea:'A cell line is a population of cells grown in a lab. Researchers measured how active 6,830 genes were in each line. There is no target to predict here. We are exploring structure. This is unsupervised learning.',
  terms:[['Projection','Imagine a shadow. Two objects far apart can cast shadows that touch. Our flat map keeps about 18% of the spread across all the gene measurements. Dots that look close here can still differ a lot in the other directions.'],['K-means','You choose K, the number of groups. Each center is the average location of its members. Assign and average again until the centers stop moving.'],['Labels','The recorded cell-line categories are hidden while grouping. Reveal them afterward to check what the groups have in common.']],
  derive:['Some genes have a much wider range than others. For each gene we subtract its average and divide by its typical spread (standard deviation). Then principal component analysis (PCA) finds two perpendicular directions that capture as much of the spread as possible. This experiment uses those two coordinates for both drawing and grouping.',
    'Choose K starting dots as centers. Square the horizontal and vertical gaps from a dot to each center and add them. The smallest total wins. A tie goes to the first center.',
    'Average the horizontal positions in each group, then its vertical positions. Move the diamond there. Assign again until the centers stay put.'],
  deeper:['Why these two steps work','K-means adds the squared distances from each point to its assigned center. Choosing the nearest center can only lower that total or leave it unchanged. Taking the mean minimizes squared error in each coordinate, just as in regression. The algorithm can settle at different answers from different starts. Try several starts and test whether the groups persist when you change the projection.'],
  pitfall:'The book suggests groups from a picture. Here we run K-means on our own two-dimensional PCA projection of NCI60. Group numbers have no medical meaning. Even a tight group can contain several recorded types.',
  edit:'Try replacing starting index 0 with 55. Run the algorithm. Compare the final group sizes. Group numbers can swap even when membership stays the same.',
  quiz:['Suppose you use the recorded types to train a model that names the type of a new sample. What kind of task is that?','Regression','Clustering','Classification',2,'Now the task has known answers and they are categories. The same measurements can support different questions.'],
  hints:['The requested output is a name, even if we store it as a number.','Clustering was the earlier task, when the names were hidden.',''],
  interview:['How do we know there should be four groups?', 'We don’t. K-means will split the dots even when there are no natural groups. Compare several values of K, repeat with different starting dots and resample the observations. Look for groups that stay together and serve a purpose. Check the original measurements too. Selecting K just to match known labels would use that answer key.'],
  companion:['isl-choosing-a-distance','Check the map against all 6,830 genes in Chapter 10'],
  lab:'clustering',labTitle:'Experiment with K-means'
 },
 {
  slug:'rows-and-features',concept:'Features and weights',topic:'Read one row',
  title:'How does a table become a prediction?',
  summary:'Return to the wage survey. Each row is one worker. The model reads two clues, age and survey year, to predict one number.',
  prompt:'Choose a worker. Start at $110,270 for age 40 in 2006. Change what each year of age adds. Does a better guess for one person help everyone?',
  controls:[['Worker',1,3,1,2,'',['Row 1','Row 2','Row 3']],['Age weight per year ($k)',0,2,.1,.7,'']],
  run:function run(row,ageEffect){
    // First three workers. Wage is rounded to the nearest $10.
    const X = [[18,2006],[24,2004],[45,2003]]
    const y = [75.04,70.48,130.98]
    const guesses = X.map(([age,year]) =>
      110.27 + ageEffect*(age-40) + 1.20*(year-2006))
    const guess = guesses[row-1]
    const actual = y[row-1]
    const miss = actual-guess
    const three = Math.sqrt(guesses.reduce((s,p,i)=>s+(y[i]-p)**2,0)/3)
    // For all 3,000 workers, x = age − 40 and b = pay − 110.27 − 1.2 × (year − 2006).
    // Sum (b − ageEffect × x)² from the raw, unrounded Wage records.
    const sumBB=5208439.662620251, sumBX=291558.64997159713, sumXX=417040
    const full=Math.sqrt((sumBB-2*ageEffect*sumBX+ageEffect**2*sumXX)/3000)
    return {
      X,y,guesses,miss,three,full,
      bars:[['Prediction ($k)',guess],['Observed pay ($k)',actual]],
      result:'The model '+(miss>0?'underestimates':'overestimates')+' this worker’s pay by $'+Math.abs(miss).toFixed(2)+'k.'
    }
  },
  idea:'Our starting guess is $110,270 for a 40-year-old surveyed in 2006. The fitted line adds about $700 per year of age and $1,200 per calendar year. For earlier years we subtract instead.',
  terms:[['Feature matrix X','The rectangular table of clues. One row per worker, one column per clue.'],['Target vector y','The separate list of actual wages. We can check a prediction against this list after making it.'],['Weights','The amounts each extra year adds. The starting values are rounded estimates learned by fitting a straight-line model to all 3,000 workers. The slider lets you override one.']],
  derive:['Call the number of rows n and the number of input columns p. The complete table for our two-feature model has shape 3,000 × 2. Here we show just the first three rows.',
    'Why subtract 40 and 2006? We chose them as a convenient starting point. The differences count how many years to move from there. Multiply each difference by its weight. Adding these two products is a dot product. Add the starting value, called the intercept, to get predicted pay.',
    'Apply the same rule to all three rows. We write the resulting list as ŷ, pronounced “y hat”. Subtract a prediction from the corresponding actual wage to get a residual.'],
  deeper:['Read the symbols','xᵢⱼ means the value in row i and column j. In the raw table x₂₁ = 24. Let Z be the centered table, so z₂₁ = 24 − 40. With weights w, the product Zw has shape (3 × 2)(2 × 1) = 3 × 1. Add the intercept to each row. Least squares chooses weights and an intercept to minimize the sum of squared residuals.'],
  pitfall:'The first chart could bend. A single age weight forces the same increase from 25 to 26 as from 65 to 66. The three displayed workers also appear in the full survey. Both scores measure training error. To check how well the model predicts new people, set aside other workers before fitting.',
  edit:'Replace 1.20 with 0 and run the code. Worker 1 was surveyed in 2006. Why does that prediction stay the same?',
  quiz:['You add education as one numeric input column for all 3,000 people. What shape is X now?','3,000 × 4','3,000 × 3','3 × 3,000',1,'One row per worker and three inputs per row. Wages stay in the separate target vector.'],
  hints:['Keep the answer outside the input table.','','The first dimension counts people.'],
  interview:['Would a different starting age change the fitted line?', 'Keep the slope and adjust the starting pay to match. At the original $700 per year, moving the reference age from 40 to 41 adds $700 to the intercept and removes $700 from the age adjustment. They cancel for every worker.'],
  lab:'regression',labTitle:'Explore linear regression'
 },
 {
  slug:'testing-on-future-days',concept:'Training and testing',topic:'Test on new days',
  title:'Did the market model beat a simple guess?',
  summary:'Learn from 2001–04, then test on 2005. A fair test asks about days the model never saw during training.',
  prompt:'Each square is a day. Always Up sets the score to beat. Try Reversal from lesson 2, then QDA. Count the days each rule gains and loses.',
  controls:[['Prediction rule',0,2,1,0,'',['Always Up','Reversal','QDA']],['First trading days of 2005',21,252,21,252,' days']],
  run:function run(rule,n){
    const days = predictions()
    const train = days.slice(0,998)
    const test = days.slice(998,998+n)
    // Each digit stores three bits. 1 means Up and 0 means Down.
    function score(digit){
      const actual = digit & 1
      const guess = [1,(digit>>1)&1,(digit>>2)&1][rule]
      return guess === actual
    }
    const hits = [...test].map(score)
    const correct = hits.filter(Boolean).length
    const actualUp = [...test].map(d => Boolean(d & 1))
    const baseline = actualUp.filter(Boolean).length
    const difference = correct-baseline
    const training = [...train].filter(score).length
    return {
      training,hits,correct,baseline,actualUp,
      bars:[['Training accuracy (%)',100*training/998],['Test accuracy (%)',100*correct/n]],
      result:correct+' of '+n+' correct. '+(rule===0?'This is the score to beat.':
        difference===0?'A tie with Always Up.':Math.abs(difference)+(difference>0?' more':' fewer')+' correct than Always Up.')
    }
    function predictions(){return /*days*/"51075503510675074746667467466667027475110670747066711027466703503035106671103107426667551150274667511074674666751066670302674671074746671107514674675467474747026674666746666710750310346710274675035106671110354711470671067427102667475110747510751066746747467514675026667103426747503471030350667034746751466747474747027466666750666702710350675066674750674746710667467026750267466746667031110667111067103035074666670711067546674671067026670711103110347027471110667471067103470266674750670267106675503027127466667467507506667466710274747506747467511111107066675035467471070310671067034671027466751110711510675107106747474675071067506674750702674747511507551074755551114746754703027466747111107475074754747510750674667026674751147027474671075503547511471154747514746706747547503506746666755507554666747502666703107510667467554751074667514667506674755511475475107475474750667546674755466674746711554666750275110347515475507475554754746747507107467466750754671115551106671027547475467034675071146751147474666747474750666751475107034751554747510747510674746746674747027555475466750703474750702747467511075475475074674755554674667067507511555475074755075546674747474754674747507107466750667555551066674666750707502671075154751067511115474750746755506667554746"}
  },
  idea:'Training means learning from examples with known outcomes. Testing means freezing the rule, making predictions on fresh examples and only then checking the answers. Accuracy is the fraction we got right.',
  terms:[['Always Up','A baseline that ignores all inputs. If most days go up, it can get over half right without learning anything.'],['Reversal','At a 50% cutoff, lesson 2 predicts Down after an Up day and Up after a drop or no change. The training data gave us this rule. Copying yesterday would do the opposite.'],['QDA','Quadratic discriminant analysis uses the sizes of the last two returns. It learns what pairs tend to look like before Up days and Down days. It chooses the more likely group.']],
  derive:['Train on 998 days. For each method count how many predictions match the actual directions on these same days. This is training accuracy.',
    'Freeze the model. Predict each selected day in 2005 using only information available before that day. Divide correct predictions by all selected days.',
    'Compare with Always Up on those exact days. Subtract the two percentages. If the rules agree, that day contributes nothing to their difference. Count gains minus losses on days they disagree. Divide by the test size and multiply by 100 for the gap in percentage points.'],
  deeper:['How QDA makes the prediction','Plot yesterday’s return against the previous day’s return, separately for days ending Up and Down. Fit each cloud with a bell-shaped distribution using its own means and covariance matrix. Multiply each density at the new pair by its class frequency. Choose the larger score. On the first day of 2005 the inputs were −0.134% and +0.008%. The fitted Up score divided by the sum of both scores was 51.27%. QDA guessed Up. The market fell. A weak preference still leads to a definite guess. We computed these predictions in advance on Smarket using Lag1 and Lag2. This editor scores the saved predictions.'],
  pitfall:'One good year is weak evidence of a lasting pattern. For a fair comparison, you could train through 2003, use 2004 to choose a model (validation) and only then score the winner on 2005 (test). If you already chose using 2005, you need later data. Correct direction also says nothing about the size of gains or losses.',
  transfer:'To choose a method, ask what answer you need. A wage is a number, so use regression. Up or Down is a category, so use classification. If there are no target answers and you want to discover groups, try clustering.',
  edit:'Replace guess === actual with guess !== actual. Run the code. The bars now measure errors, so change the labels and result sentence too.',
  quiz:['You try 30 rules and keep the one that does best on 2005. How can you fairly estimate its performance?','Test it on a later, untouched period.','Report the best 2005 result.','Use the days it learned from.',0,'Using 2005 to choose the winner makes it part of model selection. A later period tests whether the choice holds up.'],
  hints:['','Picking the best of 30 gives lucky guesses a chance to win.','The rule has already learned from those days.'],
  interview:['Is 151 correct versus 141 convincing evidence?', 'QDA gets 30 right that Always Up missed but loses 20 that Always Up got right. That is ten extra correct days out of 252, about four percentage points. Check whether wins bunch together in time and repeat on untouched periods. A single year cannot establish a lasting advantage.'],
  companion:['isl-quadratic-discriminant-analysis','See how QDA draws its boundary in Chapter 4'],
  lab:'validation',labTitle:'Explore model evaluation'
 }
 ]
}
