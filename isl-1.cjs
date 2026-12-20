module.exports={
 title:'What can we learn from data?',
 intro:'Use mornings at a bike station to predict a number, make a decision and discover groups. Then read the same examples as a table of numbers.',
 lessons:[
 {
  title:'How many bikes will we need?',
  summary:'We can use what happened on similar mornings to predict how many riders will turn up tomorrow.',
  prompt:'On three cool mornings, 4, 5 and 6 riders came. On three warm ones, 8, 9 and 10 came. Change tomorrow’s weather. Then change one past count. Which prediction moves?',
  controls:[['Tomorrow',0,1,1,1,'',['Cool','Warm']],['Last warm morning',5,16,1,10,' riders']],
  run:function run(warm,lastCount){
    const coolDays = [4,5,6]
    const warmDays = [8,9,lastCount]
    function average(days) {
      return days.reduce((sum,count)=>sum+count,0) / days.length
    }
    const prediction = average(warm ? warmDays : coolDays)
    const points = [...coolDays,...warmDays].map((n,i)=>[i+1,n])
    return {
      plot:{x:'Morning',y:'Riders',series:[
        {name:'Past counts',type:'dots',points},
        {name:'Group averages',type:'line',points:[[1,5],[3.5,5],[3.5,average(warmDays)],[6,average(warmDays)]]},
        {name:'Tomorrow',type:'dots',points:[[7,prediction]]}
      ]},
      bars:[['All mornings',average([...coolDays,...warmDays])],['Similar mornings',prediction]],
      result:'For a '+(warm?'warm':'cool')+' morning, expect about '+Number(prediction.toFixed(2))+' riders. '+(warm?'Only the three warm days enter this prediction.':'Changing a warm day has no effect on this cool-day prediction.')
    }
  },
  idea:'Imagine taking a notebook to the station. Each day you write down the weather forecast and later count everyone who asks for a bike. The forecast is a feature, a clue you know in advance. The count is the target, the answer you want. Learning from past examples with answers is supervised learning. Predicting a number is called regression.',
  derive:['Start with the six original mornings. Ignoring the weather, add all the counts and divide by six. The average is 42 ÷ 6 = 7 riders. This simple guess is our baseline.',
    'Use only warm mornings. Their average is (8 + 9 + 10) ÷ 3 = 9. Call the warm-day average m. If we guess a different number g, the total squared error is (8 − g)² + (9 − g)² + (10 − g)².',
    'Write the three counts as 9 − 1, 9 and 9 + 1. Expanding the squares cancels the opposite terms. What remains is 2 + 3(9 − g)². Its smallest value occurs at g = 9. Raising just the last count by three raises that best guess by one.'],
  pitfall:'If the station runs out, rental records count only those who got a bike. Count requests, including riders who left empty-handed. Test your rule on later days before trusting it.',
  quiz:['At the original settings, a new cool day brings 9 riders. What is the updated warm-day prediction?','7.3 riders','9 riders','10 riders',1,'The added day is cool. The warm group still contains 8, 9 and 10, so its average stays at 9.'],
  related:'frame-the-problem'
 },
 {
  title:'Will we run out?',
  summary:'A count tells you how many bikes to send. A yes-or-no answer tells you whether to send help.',
  prompt:'Assume no bikes return during the morning. Change how many bikes are ready. When does the station turn someone away? Decide whether to alert the driver.',
  controls:[['Bikes ready',3,11,1,8],['Alert at',10,100,10,50,'%']],
  run:function run(stock,cutoff){
    const requests = [4,5,6,8,9,10]
    const shortages = requests.filter(count=>count>stock).length
    const percent = 100 * shortages / requests.length
    const alert = percent >= cutoff
    return {
      bars:[['Enough bikes',requests.length-shortages],['Shortage',shortages]],
      result:shortages+' of 6 mornings had unmet demand ('+Number(percent.toFixed(1))+'%). '+(alert?'Alert the driver. The rate meets the cutoff.':'No alert. The rate is below the cutoff.')
    }
  },
  idea:'A shortage is one of two possible labels. Predicting a label is classification. First we estimate the chance of a shortage from the fraction of past mornings with more requests than bikes. Then we decide how high that chance must be to trigger an alert. That cutoff is the decision threshold. Here we pool all six days and ignore the weather.',
  derive:['With 8 bikes, 8 requests use all the bikes but leave no one waiting. Only the mornings with 9 and 10 requests count as shortages. The observed rate is 2 ÷ 6, about 33%.',
    'Suppose a needless trip costs 2 units, missing a shortage costs 8 and correct decisions cost zero. Call the chance of a shortage p. A false alert happens with chance 1 − p. The expected cost of alerting is 2(1 − p), versus 8p for staying put.',
    'Alert when 2 − 2p ≤ 8p. Add 2p to both sides and divide by 10 to get p ≥ 0.2. Try a 20% cutoff. The past counts stay put while the decision changes.'],
  pitfall:'Six mornings give a shaky estimate of future risk. Check a longer stretch, especially weekends. A lower cutoff may catch more shortages but also send the driver on needless trips.',
  quiz:['At a 50% cutoff with 7 bikes ready, what does the example do?','Sends an alert','Stays quiet','Requires eight mornings',0,'Three counts exceed 7. The observed rate is exactly 50%, and the rule includes equality.'],
  related:'thresholds-roc-and-precision-recall'
 },
 {
  title:'Which stations look alike?',
  summary:'When there is no answer to predict, we can look for places that share a pattern.',
  prompt:'Compare a new station with two others using morning and evening counts. Keep its daily total fixed while you move riders between the two times.',
  controls:[['Morning riders',0,12,1,3]],
  run:function run(morning){
    const evening = 12 - morning
    function distance(am,pm) {
      return Math.hypot(morning-am, evening-pm)
    }
    const park = distance(2,10)
    const office = distance(10,2)
    return {
      plot:{x:'Morning',y:'Evening',series:[
        {name:'Park',type:'dots',points:[[2,10]]},
        {name:'Offices',type:'dots',points:[[10,2]]},
        {name:'New station',type:'dots',points:[[morning,evening]]}
      ]},
      bars:[['Distance to park',park],['Distance to offices',office]],
      result:morning+' morning and '+evening+' evening riders. '+(park===office?'The two patterns are equally close.':(park<office?'The park':'The office station')+' has the closer pattern.')
    }
  },
  idea:'Each station becomes a dot. Its position records two things at once. Dots near each other describe similar stations. Finding structure without supplied answers is unsupervised learning. This example performs one step of clustering, assigning a dot to its nearest group center. We supply two centers so you can focus on distance. Chapter 10 shows how to learn the centers themselves.',
  derive:['At the start the new station has counts (3, 9). The park has (2, 10). The differences are 1 and −1. These are the two sides of a right triangle between the dots.',
    'By the Pythagorean theorem the straight-line distance is √(1² + (−1)²) = √2. The differences from the office station are −7 and 7, giving √98. The park is closer.',
    'At (6, 6), both squared distances equal 32. If we reduced every station to its daily total, all three would equal 12. The distinction would vanish.'],
  pitfall:'A group does not tell you why people ride. Before changing service, test whether the grouping repeats across weeks and helps a real decision. Features in different units can also distort distance.',
  quiz:['Each station has exactly 12 riders a day. Which information would separate commuters from evening visitors here?','The daily total','The order of the rows','Counts by time of day',2,'The total hides the timing. Separate counts preserve when the riders arrive.'],
  related:'k-means'
 },
 {
  title:'What does one row mean?',
  summary:'Each row is one example. Each input column holds one clue about that example.',
  prompt:'Read three mornings as a tiny dataset. Pick a row and change the influence of warm weather. Compare the prediction with the rider count we later observed.',
  controls:[['Morning',1,3,1,2],['Extra riders if warm',0,8,1,4]],
  run:function run(day,extra){
    const X = [[0,0],[1,0],[1,1]]
    const actual = [5,8,7]
    const [warm,rain] = X[day-1]
    const predicted = 5 + warm*extra - 2*rain
    return {
      table:{columns:['Day','Warm','Rain','Riders'],rows:X.map((row,i)=>[i+1,...row,actual[i]]),row:day-1},
      bars:[['Predicted riders',predicted],['Actual riders',actual[day-1]]],
      result:'Day '+day+' gives 5 + '+warm+' × '+extra+' − 2 × '+rain+' = '+predicted+' riders. '+(predicted===actual[day-1]?'Exact this time.':'The miss is '+Math.abs(actual[day-1]-predicted)+'.')
    }
  },
  idea:'The day number identifies the row. It is not used to predict demand. Warm and Rain are clues known from the forecast. A 1 means yes and a 0 means no. Together these two columns form the input table X, called a matrix. The actual counts form a separate list y, called a vector. A model can combine the clues to guess each count.',
  derive:['We have n = 3 mornings and p = 2 features. X has shape 3 × 2. The notation xᵢⱼ means row i, column j. On morning two, x₂₁ = 1 and x₂₂ = 0.',
   'Start with a base of 5 riders. The two feature weights are 4 for warmth and −2 for rain. Multiply the row by those weights and add the results. This dot product is 1 × 4 + 0 × (−2) = 4. Adding 5 gives 9.',
   'Stack those calculations. Multiplying X (3 × 2) by the weight vector (2 × 1) gives three scores (3 × 1). Add 5 to each to get [5, 9, 7]. Transposing X swaps rows and columns, giving a 2 × 3 matrix. That changes which products fit.'],
  pitfall:'The weights here are chosen by hand. Later you will fit them using past outcomes. At prediction time check the order of columns. Swapping rain and warmth still produces a number, but it applies the wrong rule.',
  quiz:['A table has 70 days, two forecasts, a day ID and an actual count. If only the forecasts are inputs, what shape is X?','70 × 4','70 × 2','2 × 70',1,'One row for each day and one column for each forecast. The ID and answer stay outside X.'],
  related:'vectors'
 },
 {
  title:'Would it work next week?',
  summary:'To test a prediction, hide the answer until after the model has made its guess.',
  prompt:'Fit one constant guess on the first mornings. Move the dividing line to hold back different days. A new school opens on day 7. What happens to the errors?',
  controls:[['Training days',2,8,1,6],['Extra riders from day 7',0,8,1,5]],
  run:function run(n,increase){
    const counts = [4,6,5,5,4,6,4,6,5,5]
      .map((x,i)=>i>=6 ? x+increase : x)
    const train = counts.slice(0,n)
    const test = counts.slice(n)
    const guess = train.reduce((s,x)=>s+x,0)/n
    function averageMiss(rows){
      const misses = rows.map(x=>Math.abs(x-guess))
      return misses.reduce((s,x)=>s+x,0)/rows.length
    }
    const points = counts.map((x,i)=>[i+1,x])
    return {
      plot:{x:'Day',y:'Riders',series:[
       {name:'Earlier',type:'dots',points:points.slice(0,n)},
       {name:'Later',type:'dots',points:points.slice(n)},
       {name:'Guess',type:'line',points:[[1,guess],[10,guess]]}
      ]},
      bars:[['Earlier mean miss',averageMiss(train)],['Later mean miss',averageMiss(test)]],
      result:'The first '+n+' days give a guess of '+Number(guess.toFixed(2))+'. On the next '+test.length+' days it misses by '+Number(averageMiss(test).toFixed(2))+' riders on average.'
    }
  },
  idea:'A training set is the part we use to learn the rule. A test set shows how the rule handles fresh examples. Here we learn the average count from the earlier mornings and keep it fixed for the later ones. Successful learning means the rule can generalize, or transfer to new days. A change in the world can spoil that transfer.',
  derive:['At the original settings the first six counts sum to 30. Freeze the prediction at 30 ÷ 6 = 5. The later counts are 9, 11, 10 and 10.',
   'The four misses in riders are 4, 6, 5 and 5. Ignoring the direction of each miss and averaging gives a mean absolute error of 20 ÷ 4 = 5 riders. On the first six days the same calculation gives 4 ÷ 6.',
   'There are two choices here. We fit a mean, which minimizes squared error, and report an absolute miss, which is easy to interpret. A median would directly minimize absolute error. Both happen to be 5 on the original training days.'],
  pitfall:'If you change the model after seeing how it did on these later days, they now help you choose. Call them validation data and keep another untouched period for the final test.',
  quiz:['Why could a random split hide the problem caused by the school opening?','It can mix days from both periods into training.','It always leaves too few examples.','It stops the model calculating a mean.',0,'A random split can teach the model about the new period before it is asked to predict it. A forward split reproduces the actual timing.'],
  related:'split-without-leakage'
 }
 ]
}
