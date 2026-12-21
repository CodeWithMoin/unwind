// Self-paced, repeatable experiments. Every value and figure uses the live model.
;(()=>{
const button=$('walkStart'),originalLabel=plots.getAttribute('aria-label')
const panel=document.createElement('aside')
panel.id='walkPanel';panel.hidden=true;panel.setAttribute('aria-label','Guided experiment')
panel.innerHTML=`<div id="walkHeader"><div class="across"><span class="folio" id="walkCount"></span><button id="walkAgain" class="minor">Restart</button></div><div id="walkSteps"></div></div>
<div class="walkBody"><h2 id="walkTitle" tabindex="-1"></h2><p id="walkHint"></p><div id="walkTools"></div>
<div id="walkResult" role="status" aria-atomic="true"></div>
<details class="gradientWork" hidden><summary>Where does the gradient come from?</summary><div></div></details></div>
<div id="walkFoot"><button class="action" id="walkPrev">← Back</button><button class="action" id="walkDemo" aria-pressed="false">Show me</button><button class="action primary" id="walkNext">Next →</button></div>`
$('experiment').append(panel)
const fmt=(n,d=3)=>n.toFixed(d),pc=n=>fmt(100*n,1)+'%'
const feedbackWith=(stats,n)=>({stats,n})
const pair=(a,b,c,d,n)=>feedbackWith(`<div class="walkStats">${stat(a,b)}${stat(c,d)}</div>`,n)
const choices=(...labels)=>({labels}),range=(title,min,max,step=1)=>({title,min,max,step})
const opt=(method,shape,params={},noise=10,showTest=false)=>({method,shape,params,noise,showTest})
const primaryMetric=(m=model,rows=points.test)=>ML.metrics(m,rows)[0][1]
const {hp,mpg:mileage,point:car}=Plots.cars
const mpg=(y,d=1)=>fmt(mileage(y),d)+' mpg'
const gap=(a,b)=>fmt(Math.abs(a-b)*20,2)+' mpg'
const carError=(rows,fit=model)=>fmt(20*Math.sqrt(rows.reduce((s,p)=>s+(p.y-fit.predict(p.x))**2,0)/rows.length),2)
const groupStats=()=>ML.metrics(model).map(r=>r[1])
const step=(title,hint,initial,tool,make,read,mark,at)=>({title,hint,initial,tool,make,read,mark,at})
const cloud=v=>opt('pca',0,{angle:v})
const knn=(k,test=false)=>opt('knn',1,{k},40,test)
const moons=(depth,leaf=1,test=false)=>opt('cart',1,{depth,leaf},30,test)
const descent=(steps,rate=.2)=>opt('descent',0,{steps,rate})
// One unseen ring point, held fixed while the learner changes the rule.
const ringExample={x:.30221602849950197,y:.17059568712532244}
function logisticDecision(_,p){
 const score=model.predict(p.x,p.y),cut=paint.cutoff,guess=score>=cut?'B':'A'
 const [a,b,c]=model.w,z=a+b*p.x+c*p.y
 let missed=0,alarms=0,positives=0
 for(const t of points.test){
  const yes=model.predict(t.x,t.y)>=cut
  positives+=t.c
  if(!yes&&t.c)missed++
  if(yes&&!t.c)alarms++
 }
 const caption=`On ${points.test.length} unseen simulated dots`
 const counts=`<div class="cutCounts"><span>${caption}</span>
  <div>Missed B <b>${missed}</b><i style="--error:${pc(missed/positives)}"></i></div><div>False alarms <b>${alarms}</b><i style="--error:${pc(alarms/(points.test.length-positives))}"></i></div></div>`
 const value=fmt(score)===fmt(cut)&&score!==cut?(score<cut?'< ':'> ')+fmt(cut,2):fmt(score)
 const stats=pair('Class B score',value,'Prediction',guess,'').stats+counts
 const n=cut===.5?'Tap a spot, then try 0.90 and 0.10. Its score stays fixed.':
  cut>.5?'Fewer spots qualify for B. Watch for misses. The dashed line marks 0.50.':
   'More spots qualify for B. Watch for false alarms. The dashed line marks 0.50.'
 const detail=`<p>Logistic regression estimates the chance of B from x and y. The fitted weights stay fixed. Only the decision changes.</p>
  <p>At this spot z ≈ ${fmt(a)} + ${fmt(b)} × (${fmt(p.x)}) + ${fmt(c)} × (${fmt(p.y)}) ≈ ${fmt(z)}. The sigmoid 1 / (1 + exp(−z)) gives ${fmt(score)}. We compare the unrounded score to ${fmt(cut,2)}.</p>
  <p>Of ${positives} actual B dots, we catch ${positives-missed}. Recall is ${pc(1-missed/positives)}. We incorrectly call ${alarms} of ${points.test.length-positives} A dots B. The false alarm rate is ${pc(alarms/(points.test.length-positives))}.</p>
  <p>These validation dots are separate from the ${points.train.length} training dots drawn here. Choose a cutoff by comparing the costs of misses and false alarms. Estimate final performance on fresh data.</p>`
 return {stats,n,detail}
}
const voteAt=p=>{
 const k=model.params.k,b=Math.round(model.predict(p.x,p.y)*k)
 const winner=b>k/2?'B':'A'
 return pair('A votes',k-b,'B votes',b,k===1?`The closest dot votes ${winner}. Try 7. Can more neighbors overturn that vote?`:`${winner} wins with ${Math.max(b,k-b)} of ${k} votes. We use odd counts so the two classes can’t tie.`)
}
// The bounds, counts and decision follow the fitted tree. Test dots never
// participate in a split or contribute to the count inside a leaf.
function leafAt(p){
 let t=model.roots[0],rows=points.train
 const min={x:-1.05,y:-1.05},max={x:1.05,y:1.05},path=[]
 while(t.feature){
  const {feature:f,cut}=t,left=p[f]<=cut
  path.push(f+(left?' ≤ ':' > ')+fmt(cut))
  rows=rows.filter(r=>(r[f]<=cut)===left)
  if(left)max[f]=cut
  else min[f]=cut
  t=left?t.left:t.right
 }
 const b=rows.filter(r=>r.c===1).length
 return {min,max,path,b,a:rows.length-b,count:rows.length}
}
const treeExample={x:-.17294940029309624,y:-.1496566480244149}
function traceSplit(_,p){
 const root=model.roots[0],cut=fmt(root.cut)
 const answers=[true,false].map(left=>{
  const rows=points.train.filter(t=>(t.y<=root.cut)===left)
  const b=rows.filter(t=>t.c===1).length
  return [left?'Yes · below':'No · above',(rows.length-b)+' A · '+b+' B',b*2>=rows.length?'B':'A']
 })
 return feedbackWith(scores('Which side contains the new dot?',['y ≤ '+cut+'?','Training dots','Pick'],answers,+(p.y>root.cut)),
  `Your dot is at y = ${fmt(p.y)}. The tree tries both axes and picks the cut that reduces class mixing most.`)
}
function treeDepth(v,p){
 const leaf=leafAt(p),n=leaf.path.length
 const tip=v<5?'Compare depth 5 with 7.':v===5?'Will two more questions help on new dots?':v<7?'Go to 7 and check test accuracy.':'Depth 5 scored higher on new dots.'
 return pair('Train accuracy',primaryMetric(model,[]),'Test accuracy',primaryMetric(),
  `This path used ${n} of ${v} allowed questions. Its leaf holds ${leaf.count} training dot${leaf.count===1?'':'s'}. ${tip}`)
}
function compareLeaves(v,p){
 const rows=[1,5].map((leaf,i)=>{
  const fit=v===i?model:ML.fit(lab,'cart',points.train,{depth:10,leaf})
  return [leaf+' or more',primaryMetric(fit,[]),primaryMetric(fit)]
 })
 const {a,b}=leafAt(p)
 const guess=b>=a?'B':'A'
 return feedbackWith(scores('Accuracy by minimum training examples per leaf',['Minimum','Train','Test'],rows,v),
  `This leaf has ${a} A and ${b} B. It predicts ${guess}${a===b?' by our tie rule':''}. ${v?'Fewer training dots are right, but more new dots are.':'A single training dot can decide a tiny region.'}`)
}
function forestAt(v,p){
 const values=model.treeScores(p.x,p.y),mean=model.predict(p.x,p.y)
 const stats=pair('Mean B score here',fmt(mean),'Test accuracy',primaryMetric(),'').stats
 const bars=values.map(n=>`<i style="--share:${100*n}%"></i>`).join('')
 const summary='B scores in tree order: '+values.map(n=>fmt(n)).join(', ')
 const strip=`<div class="forestBars" role="img" aria-label="${summary}">${bars}</div>`
 const note=v===1?'One tree. Blue is its A share, red its B share. Add two trees to average their scores.':v===3?
  `Average the red B shares. (${values.map(n=>+n.toFixed(3)).join(' + ')}) ÷ 3 ≈ ${fmt(mean)}. At 0.5 or higher we pick B.`:
  `Each tree reports the B share in its leaf. We average these red shares and pick B at 0.5 or higher. Here we pick ${mean>=.5?'B':'A'}.`
 return feedbackWith(stats+strip,note)
}
// The first guide scene always uses the same 165 dots (shape 0, seed 47).
// Cache the six deterministic fits only for this scene, outside pointer updates.
let clusterTrials
function chooseGroups(k){
 clusterTrials??=Array.from({length:6},(_,i)=>ML.clusterScores(
   i+1===k?model:ML.fit('clustering','kmeans',points.train,{k:i+1})))
 const {cost,counts}=clusterTrials[k-1]
 function spark(name,key,scale){
  const values=clusterTrials.map(r=>r[key])
  const show=v=>v==null?'—':fmt(v,2)
  let path=''
  const marks=values.map((v,i)=>{
   const x=11+27*i,y=37-30*v/scale,active=k===i+1
   const ink=active?'#b63920':'#2659a0'
   if(v!=null)path+=(path?'L':'M')+x+' '+y
   const dot=v==null?'':`<circle cx="${x}" cy="${y}" r="${active?5:2.7}" fill="${ink}"/>`
   return dot+`<text x="${x}" y="54" text-anchor="middle" font-weight="${active?700:400}" fill="${ink}">${i+1}</text>`
  }).join('')
  return `<div>${name} <b>${show(values[k-1])}</b>
    <svg viewBox="0 0 157 59" role="img" aria-label="${name} for one to six centers: ${values.map(v=>v==null?'undefined':show(v)).join(', ')}">
     <path d="M4 37H153" stroke="#aaa69a"/><path d="${path}" fill="none" stroke="#2659a0" stroke-width="1.8"/>${marks}
    </svg></div>`
 }
 const chart=`<div class="groupChoice">${spark('Cost ↓','cost',clusterTrials[0].cost)}${spark('Silhouette ↑','separation',1)}</div>`
 const stats=`<div class="walkStats">${stat('Groups',groupStats()[0])}${stat('Dots',counts.reduce((s,n)=>s+n,0))}</div>`+chart
 const drop=k>1?clusterTrials[k-2].cost-cost:0
 const note=k===1?'One center has no other group to compare with. Try two.':
  k===2?'One cross serves both lower clouds. Try three. Does separation improve?':
  k===3?'Three is the elbow. Separation peaks here. A fourth center saves just '+fmt(cost-clusterTrials[3].cost,2)+'.':
  'One more center saves '+fmt(drop,2)+'. The groups are less separated than at three.'
 const detail=`<p>Group sizes · ${counts.join(' + ')}. Each dot goes to the nearest cross. Add up the squared lengths of those connections to get the cost.</p>
  <p>The elbow is where adding centers starts saving much less. A tiny cost alone is easy to get with one center per dot. Silhouette measures separation from −1 to 1. Higher means clearer groups.</p>
  <p>For each dot, call the average distance to its own other members <i>a</i>. Of the other groups, take the smallest average distance <i>b</i>. Average (b − a) / max(a, b) over dots. A dot alone scores zero.</p>
  <p>Each fit uses one fixed start and ten updates on the same simulated dots. Try several starts on real data. Check scaling and whether the groups are useful.</p>`
 return {stats,n:note,detail}
}
function centerRound(v){
 const old=model.trace[v-1],now=model.centers
 const distance2=(p,c)=>(p.x-c.x)**2+(p.y-c.y)**2
 const cost=centers=>points.train.reduce((sum,p)=>sum+Math.min(...centers.map(c=>distance2(p,c))),0)
 const moved=old.reduce((s,c,i)=>s+Math.sqrt(distance2(c,now[i])),0)
 const from=cost(old),to=cost(now)
 const change=moved<1e-7?'Stable means the centers stopped moving. K-means rewards short distances, even when it cuts a crescent in two.':
   `Square each dot’s distance to its nearest cross. The sum fell from ${fmt(from)} to ${fmt(to)}.`
 return pair('Total moved',fmt(moved),'Squared distance sum',fmt(to),change)
}
function inspectDot(v,p){
 const i=points.train.indexOf(p),n=points.train.filter(t=>Math.hypot(t.x-p.x,t.y-p.y)<=v).length
 const role=model.core[i]?'Core':model.labels[i]<0?'Noise':'Border'
 const why=role==='Core'?'Only core dots can extend a group.':role==='Noise'?'No core dot reaches it.':'A core dot reaches it, but it can’t extend the group.'
 const note=groupStats()[0]==='1'?'Try 0.15 to cut the bridge.':groupStats()[0]==='2'?'Try 0.06 to make gaps.':'Even a tiny group needs a core.'
 return pair('Groups',groupStats()[0],'Noise dots',groupStats()[1],`${role} · ${n} in reach, including itself. ${why} ${note}`)
}
// The renderer uses a -1 to 1 square. One plot unit spans three standard
// deviations on *both* axes, so angles and proportions stay unchanged.
const statePoints=lab==='pca'?guideRows.map(([name,x,y])=>({name,x:x/3,y:y/3,c:0})):[]
const california=statePoints.find(p=>p.name==='California')
const stateBest=statePoints.length?ML.fit('pca','pca',statePoints,{angle:0}).optimal:0
function stateScore(p){return fmt(3*model.predict(p.x,p.y),2)}
function stateVariance(){
 const sum=points.train.reduce((s,t)=>s+(3*model.predict(t.x,t.y))**2,0)
 return sum/(points.train.length-1)
}
function stateGap(p){
 const q=model.project(p.x,p.y)
 return fmt(3*Math.hypot(p.x-q.x,p.y-q.y),2)
}
function rateProjection(v,p){
 const x=fmt(3*p.x,2),y=fmt(Math.abs(3*p.y),2)
 const note=v?`At 45°, add the scaled rates and divide by √2. (${x} ${p.y<0?'−':'+'} ${y}) ÷ √2 ≈ ${stateScore(p)}.`:
  'Zero means average. One unit is one standard deviation. The arrow points toward positive scores.'
 return pair('State',p.name,'Score',stateScore(p),note)
}
function compareViews(v,p){
 return pair('Kept',pc(model.explained),'Lost',pc(1-model.explained),
  `Score variance ÷ total is ${fmt(stateVariance())} ÷ 2 ≈ ${pc(model.explained)}. The remaining ${pc(1-model.explained)} is spread across the line.`)
}
const rates=[.03,.50,.95]
function firstStep(v,p){
 const trace=v?model.trace:ML.fit('descent','descent',points.train,{steps:1,rate:.2}).trace
 const rows=trace.map(({w,b,loss},i)=>[i?'Step 1':'Start',fmt(w),fmt(b),fmt(loss,4)])
 const gap=Math.abs(p.y-model.predict(p.x))
 return feedbackWith(scores('Slope, intercept and mean squared error',['Line','Slope','Height','Loss'],rows,v),
  `This gap is ${fmt(gap)}. ${v?'Both numbers moved up. The line tilts and rises, lowering average squared error.':'Loss averages all 70 squared gaps. Can moving this line lower it?'}`)
}
function stepUpdate(v,p){
 const now=model.trace[v],prev=model.trace[v-1]
 const stats=pair('Slope',fmt(now.w),'Loss',fmt(now.loss,4),'').stats
 if(!prev)return feedbackWith(stats,'Start at slope −0.800 and height −0.500. Add one step to see the first correction.')
 const error=q=>prev.w*q.x+prev.b-q.y
 const mean=f=>points.train.reduce((sum,q)=>sum+f(q),0)/points.train.length
 const slopeGrad=mean(q=>2*error(q)*q.x),heightGrad=mean(q=>2*error(q))
 const update=(before,grad,after)=>`${fmt(before)} − 0.20 × (${fmt(grad)}) ≈ ${fmt(after)}`
 const note=v<10?'Subtracting a negative number raises the slope.':'Near the best fit, corrections get smaller.'
 const detail=`<p>Start from the previous line. For each dot, let e = prediction − actual. We want to lower the average of e².</p>
 <p>A small rise in slope changes the prediction in proportion to x. The derivative of e² is 2e × x for slope and 2e for height.</p>
 <p>For the selected dot, x ≈ ${fmt(p.x)} and e ≈ ${fmt(error(p))}. Its slope contribution is 2 × (${fmt(error(p))}) × (${fmt(p.x)}) ≈ ${fmt(2*error(p)*p.x)}.</p>
 <p>Average all ${points.train.length} contributions. The slope gradient is ${fmt(slopeGrad)} and the height gradient is ${fmt(heightGrad)}.</p>
 <p>The height update is ${update(prev.b,heightGrad,now.b)}. Both updates use the same old line.</p>`
 return {stats,n:`${update(prev.w,slopeGrad,now.w)}. ${note}`,detail}
}
function compareRates(v){
 const rows=rates.map((rate,i)=>{
  const trace=i===v?model.trace:ML.fit('descent','descent',points.train,{steps:12,rate}).trace
  const path=trace.map(({loss},j)=>`${2+4*j},${20-18*loss/trace[0].loss}`).join(' ')
  const spark=`<svg class="lossTrend" viewBox="0 0 52 22" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="1.6" points="${path}"/></svg>`
  return [fmt(rate,2),spark,fmt(trace[1].loss,4),fmt(trace[12].loss,4)]
 })
 const notes=['Small steps need more time to reach the best fit.','This rate comes closest in 12 steps on these dots.','This rate jumps past the target. Check the next step.']
 return feedbackWith(scores('Mean squared loss by learning rate',['Rate','Loss','Step 1','Step 12'],rows,v),
  `Best line loss is ${fmt(model.optimum.loss,4)}. ${notes[v]}`)
}
function bounce(v){
 const target=model.optimum.b
 const x=i=>6+19*i,y=h=>27-28*(h-target)
 const path=model.trace.map(({b},i)=>`${x(i)},${y(b)}`).join(' ')
 const graph=`<svg class="heightTrace" viewBox="0 0 300 54" aria-hidden="true">
 <path d="M2,27H298" stroke="#34372f" stroke-dasharray="4 3"/>
 <polyline points="${path}" fill="none" stroke="#b63920" stroke-width="2"/>
 <circle cx="${x(v)}" cy="${y(model.b)}" r="3.5" fill="#b63920"/></svg>`
 const delta=model.b-target
 const stats=pair('Height now',fmt(model.b),'Target',fmt(target),'').stats
 return feedbackWith(stats+graph,`Step ${v} is ${fmt(Math.abs(delta))} ${delta>0?'above':'below'} target. The height crosses the dashed line on every step while loss falls.`)
}
const lessons={
 regression:[
  step('Read one car','Each dot is a car in ISL’s Auto data. Right means more horsepower (hp). Up means more miles per gallon (mpg).',0,choices('Dots only','Fitted line'),()=>opt('linear',1),(v,p)=>{
   const guess=model.predict(p.x)
   return v?pair('Actual',mpg(p.y),'Predicted',mpg(guess,2),`The red gap is the miss at ${hp(p.x)} hp. Square each gap and add them. This line makes that total smallest.`):pair('Horsepower',hp(p.x)+' hp','Actual',mpg(p.y),'Tap a car. Two of the ten cars share the same dot at 145 hp and 13 mpg.')
  },'dot',car(98,18.5)),
  step('Pull the line','Add an imaginary car. Drag its mileage, then switch horsepower. The dashed line stays fixed.',.5,range('Extra car’s mileage',-.75,.75,.025),()=>opt('linear',1),carLeverage,'pull'),
  step('Try one bend','Back to the original ten cars. Will a curve fit them better? Compare the same dot under both fits.',0,choices('Straight line','Curve'),v=>v?opt('polynomial',0,{degree:2}):opt('linear',0),v=>
   pair('Train RMSE',carError(points.train)+' mpg','This miss',gap(model.predict(selected.x),selected.y),
    v?'The curve fits these cars better than the dashed line. Will it win on new cars too?':'RMSE is the square root of the average squared miss. Smaller is better. Try the curve.'),'gap',car(98,18.5)),
  step('Check ten new cars','Hollow dots are test cars. Shading lies beyond the training range. Tap a car to compare misses.',1,choices('Straight line','Curve'),v=>opt(v?'polynomial':'linear',0,v?{degree:2}:{},10,true),carComparison,'test',car(49,29))
 ],
 classification:[
  step('Which side wins?','Predict B if the score reaches the cutoff. Slide to move the border without retraining.',0,choices('Left example','Right example'),()=>opt('logistic',2),logisticDecision,'probe',{x:-.45,y:0}),
  step('Can a line do it?','A sits inside a ring of B. Accuracy is the fraction correct. Test both rules on the same 96 unseen dots.',0,choices('Straight cut','7 neighbors'),v=>v?knn(7):opt('logistic',1,{},40),v=>
   feedbackWith(classComparison(v),v?'The seven nearest training dots vote. The border can wrap around A because each location has different neighbors.':'Logistic regression draws a straight border. It cuts through the ring and gets about half right. Try 7 neighbors.'),'probe',ringExample),
  step('Let the dots vote','Same ring. Set k to choose how many nearest training dots vote. The majority wins. Tap a new spot to try it.',1,range('Neighbors (k)',1,15,2),v=>knn(v),(_,p)=>voteAt(p),'probe',ringExample),
  step('Check the vote','Hollow dots are the 96 test cases. Black rings mark mistakes. Tap a test dot and switch k.',0,choices('1 neighbor','7 neighbors'),v=>knn(v?7:1,true),v=>
   feedbackWith(classComparison(v),v?'Seven votes smooth the border. More test dots are right. To choose k, compare on validation data before the final test.':'Each training dot is its own closest neighbor. Perfect training accuracy can hide mistakes on new dots.'),'miss',ringExample)
 ],
 trees:[
  step('Ask one question','Move the dot above or below the cut. The more common class on that side wins.',0,choices('Move below','Move above'),()=>moons(1),traceSplit,'split',{x:.32,y:-.2}),
  step('Grow more branches','Depth limits how many questions a dot faces. Tap a spot. The outline shows its final box, called a leaf.',1,range('Maximum depth',1,10),v=>moons(v),treeDepth,'probe',treeExample),
  step('Stop memorizing','With depth capped at 10, set the minimum training dots per leaf. Black rings mark missed test dots.',0,choices('At least 1','At least 5'),v=>moons(10,v?5:1,true),compareLeaves,'miss',treeExample),
  step('Inside a forest','Each bar is a tree. We draw training dots at random, allowing repeats. Tap a spot or add trees.',3,range('Trees',1,31,2),v=>opt('forest',1,{depth:6,trees:v},30),forestAt,'probe',{x:.1,y:.05})
 ],
 descent:[
  step('Measure the miss','Fit a line to simulated dots. Slope sets its tilt. Height is where it crosses x = 0. Tap a dot to see its gap.',0,choices('Start','One step'),v=>descent(v),firstStep,'gap'),
  step('Repeat the update','The gradient tells us how loss changes. For each parameter, subtract its gradient times the learning rate (0.20).',1,range('Training steps',0,40),v=>descent(v),stepUpdate,'gap'),
  step('Choose a step size','Same start and same 12 updates. Which learning rate gives the smallest loss by step 12?',0,choices(...rates.map(n=>fmt(n,2))),v=>descent(12,rates[v]),compareRates,'gap'),
  step('Watch it bounce','At rate 0.95, the height jumps across the best line’s height at x = 0. Compare steps 1, 2 and 3.',1,range('Training steps',0,15),v=>descent(v,.95),bounce,'intercept')
 ],
 clustering:[
  step('Find the groups','Slide to add centers (×). Aim for short lines (low cost) and clear groups (high silhouette).',2,range('Centers',1,6),v=>opt('kmeans',0,{k:v}),chooseGroups,'probe'),
  step('Move the centers','New data, two crescents. Each round assigns dots to the nearest center, then moves each center to its group average.',1,range('Iterations',1,3),v=>opt('kmeans',1,{k:2,steps:v},4),centerRound,'centers'),
  step('Follow a crescent','Same crescents. Both methods find two groups. Do they put the same dots together?',0,choices('K-means','DBSCAN'),v=>v?opt('dbscan',1,{eps:.15,minPts:4},4):opt('kmeans',1,{k:2,steps:10},4),v=>pair('Groups',groupStats()[0],'Noise dots',groupStats()[1],v?'Lines show which nearby dot first reached each new dot. At radius 0.15 these chains follow the curves.':'Nearest-center distance draws a straight divide through both arms. Try DBSCAN to group by density.'),'probe',{x:.05,y:.36}),
  step('Break the bridge','Start with a wider radius ε. A core dot needs 4 dots in its circle, itself included. Tap a dot to inspect it.',.30,range('Radius (ε)',.06,.32,.01),v=>opt('dbscan',1,{eps:v,minPts:4},4),inspectDot,'probe',{x:.30735,y:-.15396})
 ],
 pca:[
  step('Two rates, one score','Can one number replace two 1973 arrest rates? Tap a US state. Its score runs from zero to its shadow on the line.',0,choices('Murder rate only','Best axis'),v=>cloud(v?0:-45),rateProjection,'shadow',california),
  step('Spread the scores','Drag the line. Each red tick below is one state’s score. PCA turns the line to keep the most variation.',75,range('Turn from best axis',-90,90),cloud,v=>
   pair('Variance kept',pc(model.explained),'Best possible',pc(model.optimal),v===0?'At 0° from the best axis, the line follows the cloud. This direction is the first principal component.':'Variance measures spread around the average. Turn toward 0° to spread the scores farther apart.'),'rotate'),
  step('What gets lost?','Each scaled rate has variance 1. Together they have 2. Turn the line across the cloud and watch the gaps.',0,choices('Along','Across'),v=>cloud(v?90:0),compareViews,'shadow',california),
  step('Try a ring','New, simulated dots form a ring. Can one line keep as much variation as it did for the states?',0,range('Turn from best axis',-90,90),v=>opt('pca',2,{angle:v}),()=>pair('Variance kept',pc(model.explained),'States · best',pc(stateBest),'The ring spreads in every direction. Even its best line keeps only about half. A second score restores the missing direction.'),'rotate')
 ]
}


const path=lessons[lab],tools=$('walkTools'),progress=$('walkSteps'),title=$('walkTitle')
const clamp=(n,l,h)=>Math.max(l,Math.min(n,h))
let baseline,session=null,states=[],idx=0,selected,origin,drag=null
const here=()=>path[idx],state=()=>states[idx]
const candidates=()=>['test','miss'].includes(here().mark)?points.test:points.train
const ringPoint=()=>['dot','shadow','gap','test','miss'].includes(here().mark)
function nearest(p,screen=false){
 // Use display coordinates for taps, stable data coordinates for presets.
 const map=q=>screen?Plots.pixel(plots,q.x,q.y):q
 const target=map(p)
 let closest,dist=Infinity
 for(const q of candidates()){
  const xy=map(q),d=(xy.x-target.x)**2+(xy.y-target.y)**2
  if(d<dist){dist=d;closest=q}
 }
 return closest
}
const freePoint=()=>['probe','split','pull','rotate'].includes(here().mark)
const route=()=>location.hash.match(/^#guide(?:-([1-4]))?$/)
function replace(hash){history.replaceState(null,'',location.pathname+location.search+hash)}
function populate(){
 const {v,at}=state(),{mark,make}=here()
 paint.lossHorizon=lab==='descent'?[1,40,12,15][idx]:0
 paint.cars=lab==='regression'?mark:null
 paint.rates=lab==='pca'&&idx<3
 paint.reference=mark==='gap'&&v?baseline:null
 paint.cutoff=lab==='classification'&&idx===0?state().cutoff??.5:.5
 paint.inspectRadius=lab==='clustering'&&idx===3
 paint.densityLinks=lab==='clustering'&&idx>=2
 window.walkDots=mark==='dot'&&!v
 // Fit once per change. Rebuild the free controls only when leaving the guide.
 current={seed:47,...make(v)}
 activeCase=null;probe=null
 if(paint.cars){
  const sample=guideRows.map(([power,economy])=>car(power,economy))
  points={train:sample.slice(0,10),test:sample.slice(10)}
 }else if(paint.rates)points={train:statePoints,test:[]}
 else points=ML.data(lab,current.shape,current.noise,current.seed)
 extra=mark==='pull'?[car(state().power??173,mileage(v))]:[]
 if(paint.cars&&!baseline)baseline=ML.fit(lab,'linear',points.train)
 if(extra.length)points.train=points.train.concat(extra)
 model=ML.fit(lab,current.method,points.train,current.params)
 selected=at
 if(ringPoint()){
  if(mark==='miss'&&!at)selected=points.test.find(t=>+(model.predict(t.x,t.y)>=.5)!==t.c)
  selected=state().at=nearest(selected||{x:.4,y:.7})
 }
 if(paint.inspectRadius)selected=state().at=nearest(at)
 if(mark==='probe'||mark==='split')probe=selected
 window.refreshFolds?.()
 draw();feedback()
}
// These marks use the same fitted model as the main plot. Keep the scale
// fixed during rotation so narrowing the cloud actually narrows the strip.
function resultGraphic(){
 if(lab==='pca'){
  const at=t=>150+98*model.predict(t.x,t.y)
  const ticks=points.train.map(t=>`M${at(t).toFixed(2)},7v13`).join('')
  const tracked=selected||(paint.rates?states[0].at:null)
  const focus=tracked?`<line x1="150" y1="13.5" x2="${at(tracked)}" y2="13.5" stroke="#2659a0" stroke-width="3"/><circle cx="${at(tracked)}" cy="13.5" r="5" fill="#fffef9" stroke="#2659a0" stroke-width="2.5"/>`:''
  return `<svg class="shadowStrip" viewBox="0 0 300 27" aria-hidden="true">
   <path d="M2,13.5H298 M150,1V26" stroke="#b5afa1"/>
   <path d="${ticks}" stroke="#b63920" stroke-width="1.2" opacity=".8"/>${focus}</svg>`
 }
 return ''
}
function stat(label,value){
 const cls=label==='A votes'?0:label==='B votes'?1:null
 const votes=cls===null?'':`<div class="voteStrip" aria-hidden="true">${`<i class="vote${cls}"></i>`.repeat(value)}</div>`
 const accuracy=label.endsWith('accuracy')
 const track=accuracy?`<div class="correctBar" aria-hidden="true"><i style="width:${value}"></i></div>`:''
 return `<div><span>${label}</span><strong>${value}</strong>${track}${votes}</div>`
}
function scores(label,head,rows,active){
 const titles=head.map(name=>`<th scope="col">${name}</th>`).join('')
 const body=rows.map(([name,...cells],i)=>`<tr aria-current="${i===active}"><th scope="row">${name}</th>${cells.map(value=>`<td>${value}</td>`).join('')}</tr>`).join('')
 return `<table class="walkScores" aria-label="${label}"><thead><tr>${titles}</tr></thead><tbody>${body}</tbody></table>`
}
function carLeverage(){
 const p=extra[0],x=p.x,at=hp(x),rows=points.train
 const old=baseline.predict(x),guess=model.predict(x)
 const mean=rows.reduce((s,r)=>s+r.x,0)/rows.length
 const spread=rows.reduce((s,r)=>s+(r.x-mean)**2,0)
 const leverage=1/rows.length+(x-mean)**2/spread
 const stats=pair('Before · '+at+' hp',mpg(old,2),'After · '+at+' hp',mpg(guess,2),'').stats
 const n=`Each 1 mpg change moves the prediction at ${at} hp by ${fmt(leverage,2)} mpg. ${at===173?'Try 114 hp, near the middle.':'Try 173 hp, far from the middle.'}`
 const detail=`<p>The ten real cars average 113.7 hp. Adding one far from that average gives it more power to tilt the line. This sensitivity is called leverage.</p>
  <p>For a line with an intercept, leverage is 1/n + (x − x̄)² / Σ(xᵢ − x̄)². Use all eleven cars, including the new one. Their mean is ${fmt(110+70*mean,1)} hp. Here h = ${fmt(leverage)}.</p>
  <p>The actual change in prediction depends on how far the new car was from the original line. Multiply that signed gap by h. Here ${fmt(leverage)} × (${fmt(mileage(p.y),1)} − ${fmt(mileage(old),2)}) ≈ ${fmt((guess-old)*20,2)} mpg.</p>
  <p>Set 173 hp and 10 mpg. Even with high leverage, a dot almost on the original line barely moves it.</p>`
 return {stats,n,detail}
}
function carComparison(v,p){
 const fits=[baseline,v?model:ML.fit('regression','polynomial',points.train,{degree:2})]
 const stats=scores('Root mean squared error in miles per gallon',['RMSE (mpg)','Train','Test'],
  fits.map((fit,i)=>[i?'Curve':'Line',carError(points.train,fit),carError(points.test,fit)]),v)
 const xs=points.train.map(t=>t.x),lo=Math.min(...xs),hi=Math.max(...xs)
 const inside=t=>t.x>=lo&&t.x<=hi
 const held=points.test.filter(inside)
 const misses=fits.map(fit=>gap(fit.predict(p.x),p.y))
 const n=`${hp(p.x)} hp is ${inside(p)?'inside':'outside'} ${hp(lo)}–${hp(hi)} hp. The line misses by ${misses[0]}, the curve by ${misses[1]}.`
 const detail=`<p>At ${hp(p.x)} hp the car gets ${mpg(p.y)}. The ${v?'curve':'line'} predicts ${mpg(model.predict(p.x),2)}. The red miss is the absolute difference. To get RMSE, square each miss, average the squares, then take the square root.</p>
  <p>The curve wins on training cars but loses on the ten test cars. This reversal can signal overfitting. One small test set cannot tell us which shape will always win.</p>
  <p>Predicting beyond the training range is extrapolation. The 49 hp car is outside. Even for the ${held.length} test cars inside, RMSE is ${carError(held,fits[0])} mpg for the line and ${carError(held,fits[1])} mpg for the curve. The curve’s biggest miss is inside, at 100 hp.</p>
  <p>Choose the degree with validation data or cross-validation. Use a fresh test set for the final estimate if these scores influenced your choice.</p>`
 return {stats,n,detail}
}
function classComparison(v){
 const methods=idx===1?[opt('logistic',1,{},40),knn(7)]:[knn(1),knn(7)]
 const rows=methods.map(({method,params},i)=>{
  const fit=v===i?model:ML.fit(lab,method,points.train,params)
  if(idx===1){
   const right=points.test.filter(t=>+(fit.predict(t.x,t.y)>=.5)===t.c).length
   return [i?'7 neighbors':'Straight cut',right+' / '+points.test.length,primaryMetric(fit)]
  }
  return [i?'7 neighbors':'1 neighbor',primaryMetric(fit,[]),primaryMetric(fit)]
 })
 return idx===1?scores('Correct predictions on unseen dots',['Rule','Correct','Test accuracy'],rows,v):
  scores('Accuracy on training and unseen dots',['Accuracy','Seen (train)','New (test)'],rows,v)
}
function feedback(){
 const {v}=state(),{tool,read}=here()
 const {stats,n,detail:extraMath=''}=read(v,selected)
 let detail=''
 if(selected){
  const {x,y,c:actual}=selected
  const predicted=paint.inspectRadius?model.labels[points.train.indexOf(selected)]:model.predict(x,y)
  if(paint.rates)detail=selected.name+'. Murder '+fmt(3*x,2)+', assault '+fmt(3*y,2)+', score '+stateScore(selected)+', gap '+stateGap(selected)+'.'
  else if(paint.cars&&here().mark!=='pull')detail=hp(x)+' hp. Actual '+mpg(y)+'. '+(window.walkDots?'':'Prediction '+mpg(predicted,2)+'. Miss '+gap(predicted,y)+'.')
  else if(here().mark==='miss')detail='Actual class '+(actual?'B':'A')+'. Predicted '+(predicted>=.5?'B':'A')+'.'
  else if(['test','gap'].includes(here().mark))detail='Selected dot at x '+fmt(x)+'. Actual '+fmt(y)+'. Predicted '+fmt(predicted)+'. Gap '+fmt(Math.abs(y-predicted))+'.'
  else if(here().mark==='probe')detail=lab==='clustering'?(predicted<0?'Outside groups.':'Group '+(predicted+1)+'.'):'Predicted class '+(predicted>=paint.cutoff?'B':'A')+'.'
 }
 if(lab==='trees'&&model.method==='cart'&&idx>0)detail+=' Path: '+leafAt(selected).path.join(', then ')+'.'
 if(paint.inspectRadius){
  detail+=' Radius '+fmt(v,2)+'.'
 }
 $('walkResult').innerHTML=`${stats}${resultGraphic()}<p>${n}</p><span class="walkDescription">${detail}</span>`
 const math=panel.querySelector('.gradientWork')
 if(lab==='regression'){
  math.querySelector('summary').textContent=here().mark==='pull'?'How does leverage work?':'Why does the line win on test cars?'
  for(const b of panel.querySelectorAll('[data-power]')){
   const value=here().mark==='pull'?hp(extra[0].x):hp(selected.x)
   b.setAttribute('aria-pressed',String(+b.dataset.power===value))
  }
 }
 if(lab==='classification'&&idx===0)math.querySelector('summary').textContent='From coordinates to a decision'
 if(lab==='clustering')math.querySelector('summary').textContent='How do I read these scores?'
 math.hidden=!extraMath
 if(extraMath)math.lastElementChild.innerHTML=extraMath
 else math.open=false
 if(tool.labels)Array.from(tools.children).forEach((el,i)=>el.setAttribute('aria-pressed',i===v))
 else{
  const slider=$('walkSlider'),unit=here().mark==='rotate'?'°':''
  slider.value=v
  const value=here().mark==='pull'?mpg(v):(tool.step<1?fmt(v,2):v)+unit
  slider.setAttribute('aria-valuetext',value)
  $('walkAmount').textContent=value
  slider.style.setProperty('--done',100*(v-tool.min)/(tool.max-tool.min)+'%')
 }
}
// Each preview plays the same inputs a learner can try by hand.
const previews={
 regression:[[0,1],[-.75,.75],[0,1],[0,1]],
 classification:[[0,1],[0,1],[1,7],[0,1]],
 trees:[[0,1],[1,7],[0,1],[1,15]],
 clustering:[[2,3],[1,3],[0,1],[.30,.15]],
 pca:[[0,1],[75,0],[0,1],[0,90]],
 descent:[[0,1],[0,16],[0,1,2],[0,7]]
}
const demo=$('walkDemo'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
let inkFrame=0,reveal=1,finishing=false
function stop(){
 finishing=false
 guideCue.cancel()
 cancelAnimationFrame(inkFrame);inkFrame=0
 if(reveal!==1){reveal=paint.lineProgress=1;draw()}
 labelDemo(false)
}
function traceGap(fit=false){
 if(reduced.matches||!['gap','dot','test','shadow','centers'].includes(here().mark))return
 cancelAnimationFrame(inkFrame)
 const started=performance.now()
 const traceLine=fit&&here().mark==='dot'&&!window.walkDots
 function ink(now){
  const elapsed=now-started
  paint.lineProgress=traceLine?clamp(elapsed/680,0,1):1
  reveal=clamp((elapsed-(traceLine?680:0))/(window.walkDots?950:530),0,1)
  draw()
  if(reveal<1)inkFrame=requestAnimationFrame(ink)
  else if(finishing){finishing=false;labelDemo(false)}
 }
 ink(started)
}
function labelDemo(active){
 demo.textContent=active?'Stop':reduced.matches?'Show me':'Replay'
 demo.setAttribute('aria-pressed',String(active))
 if(active)$('walkResult').setAttribute('aria-busy','true')
 else $('walkResult').removeAttribute('aria-busy')
}
function demonstrate(replay=false){
 const seq=previews[lab][idx],{tool}=here()
 if(reduced.matches){
  if(replay)change([...seq].reverse().find(v=>v!==state().v)??seq.at(-1))
  return
 }
 if(replay||state().v!==seq[0])change(seq[0],true)
 // Let the first observation settle, then change one thing. Discrete fits
 // use whole model steps. Only continuous sliders ease in and out.
 const delay=replay?550:1150
 const interval=here().mark==='centers'?4100:tool.labels?1250:tool.step<1||tool.max>=75?2200:2450
 const moving=idx===0&&['classification','trees'].includes(lab)
 const duration=moving?1550:tool.labels?(seq.length-2)*interval:interval
 let last=seq[0]
 const started=guideCue.start(t=>{
  if(moving){
   const f=t*t*(3-2*t)
   const q=lab==='trees'?{x:.32,y:-.2+.76*f}:{x:-.45+.9*f,y:0}
   probe=selected=state().at=q
   state().v=lab==='trees'?+(q.y>model.roots[0].cut):t===1?1:-1
   draw();feedback()
   if(t===1)labelDemo(false)
   return
  }
  let v
  if(tool.labels)v=seq[1+Math.floor(t*(seq.length-2))]
  else{
   const f=tool.step<1||tool.max>=75?t*t*(3-2*t):t
   v=+(seq[0]+tool.step*Math.round((seq[1]-seq[0])*f/tool.step)).toFixed(3)
  }
  if(last!==v){last=v;change(v,true)}
  if(t===1){
   finishing=reveal<1
   if(!finishing)labelDemo(false)
  }
 },{delay:tool.labels?delay:replay?200:740,duration,except:demo,cancelled:()=>labelDemo(false)})
 labelDemo(started)
}
demo.onclick=()=>{
 const playing=demo.getAttribute('aria-pressed')==='true'
 stop()
 state().edited=playing
 if(!playing)demonstrate(true)
}
reduced.addEventListener('change',()=>{if(session)stop()})


function change(v,automatic=false){
 if(!automatic){stop();state().edited=true}
 const s=state()
 if(s.v===v&&!here().tool.labels)return
 s.v=v
 if(here().mark==='split')s.at={x:.32,y:v?.56:-.2}
 if(lab==='classification'&&idx===0)s.at={x:v?.45:-.45,y:0}
 populate()
 if(here().tool.labels||here().mark==='centers')traceGap(true)
}
function show(i,focus=true){
 stop()
 idx=i
 selected=null;drag=null
 const {title:heading,hint,tool,mark}=here()
 $('walkCount').textContent='Step '+(idx+1)+' of '+path.length
 title.textContent=heading;$('walkHint').textContent=hint
 $('walkPrev').disabled=idx===0
 $('walkNext').textContent=idx===path.length-1?(lab==='regression'?'Practice →':'Explore →'):'Next →'
 Array.from(progress.children).forEach((b,j)=>{
  b.classList.toggle('done',j<idx)
  if(j===i)b.setAttribute('aria-current','step')
  else b.removeAttribute('aria-current')
 })
 panel.querySelector('.cutControl')?.remove()
 if(lab==='classification'&&idx===0){
  const wrap=document.createElement('div')
  wrap.className='cutControl'
  wrap.innerHTML='<label for="walkCutoff">Cutoff for B <output for="walkCutoff" aria-hidden="true"></output></label><input type="range" id="walkCutoff" min="0.1" max="0.9" step="0.05">'
  tools.after(wrap)
  const slider=$('walkCutoff'),value=wrap.querySelector('output')
  slider.value=state().cutoff??.5
  function update(){
   const text=fmt(slider.valueAsNumber,2)
   value.textContent=text
   slider.setAttribute('aria-valuetext',text)
  }
  update()
  slider.oninput=()=>{
   stop();state().edited=true
   paint.cutoff=state().cutoff=slider.valueAsNumber
   update();draw();feedback()
  }
 }
 panel.querySelector('.carChoices')?.remove()
 if(lab==='regression'&&['pull','test'].includes(mark)){
  const pull=mark==='pull',row=document.createElement('div')
  row.className='walkChoices carChoices'
  row.setAttribute('role','group')
  row.setAttribute('aria-label',pull?'Extra car horsepower':'Inspect a test car')
  for(const power of pull?[114,173]:[49,100]){
   const b=document.createElement('button')
   b.textContent=power+' hp · '+({114:'near',173:'far',49:'outside',100:'inside'})[power]
   b.dataset.power=power
   b.onclick=()=>{
    if(!pull)return pick(points.test.find(t=>hp(t.x)===power))
    stop();state().edited=true;state().power=power
    populate()
   }
   row.append(b)
  }
  if(pull)tools.before(row)
  else tools.after(row)
 }
 tools.classList.toggle('walkChoices',!!tool.labels)
 tools.replaceChildren()
 if(tool.labels){
  tool.labels.forEach((label,j)=>{
   const b=document.createElement('button');b.textContent=label;b.onclick=()=>change(j);tools.append(b)
  })
 }else{
  tools.innerHTML=`<label for="walkSlider">${tool.title}<output id="walkAmount" aria-hidden="true" for="walkSlider"></output></label><input id="walkSlider" type="range" min="${tool.min}" max="${tool.max}" step="${tool.step}">`
  const slider=$('walkSlider')
  // Home or a click on the existing thumb may leave the value unchanged.
  // The learner still took control, even when the browser fires no input.
  slider.onpointerdown=()=>change(slider.valueAsNumber)
  slider.onkeydown=e=>{
   if(/^(Home|End|PageUp|PageDown|ArrowLeft|ArrowRight|ArrowUp|ArrowDown)$/.test(e.key))change(slider.valueAsNumber)
  }
  slider.oninput=e=>change(e.target.valueAsNumber)
 }
 plots.classList.toggle('readOnly',!ringPoint()&&!freePoint())
 plots.classList.toggle('grabbable',['pull','rotate'].includes(mark))
 plots.setAttribute('aria-label',heading+'. '+hint+' Use arrow keys on this chart or the controls in the guide.')
 if(mark==='pull' || mark==='rotate')plots.style.touchAction='none'
 else plots.style.touchAction='manipulation'
 if(!state().edited&&!reduced.matches){
  state().v=previews[lab][idx][0]
  if(idx===0&&['classification','trees'].includes(lab))state().at=here().at
 }
 populate();traceGap()
 if(!state().edited)demonstrate()
 replace('#guide-'+(idx+1))
 if(focus)title.focus({preventScroll:true})
 const top=$('workbench').getBoundingClientRect().top
 if(Math.abs(top-$('toolbar').offsetHeight)>1)window.scrollTo({top:0,behavior:'instant'})
}
function fresh(){states=path.map(x=>({v:x.initial,at:x.at}))}
function start(i=0){
 if(!session){
  window.exitStory()
  origin=route()?'':location.hash
  session=saveLab()
  fresh()
  window.walkPaint=paint
  document.body.classList.add('walkOpen')
  panel.hidden=false;$('inspector').hidden=true
  button.textContent='Exit guide';button.setAttribute('aria-pressed','true')
 }
 show(i)
}
function exit(keep=false,restoreUrl=true){
 if(!session)return
 stop();const previous=session;session=null;drag=null
 window.walkPaint=null;window.walkDots=false
 panel.hidden=true;$('inspector').hidden=false
 document.body.classList.remove('walkOpen')
 button.textContent='Guide me';button.setAttribute('aria-pressed','false')
 plots.setAttribute('aria-label',originalLabel)
 plots.classList.remove('grabbable');plots.style.touchAction=''
 plots.classList.remove('readOnly')
 if(keep){rebuild();$('message').textContent=lab==='regression'?'Free practice uses synthetic points. Choose Guide me to return to the cars.':'Your last step is still on the chart. Change a setting or try another sample.'}
 else restoreLab(previous)
 if(restoreUrl){
  replace(keep?shareState():origin)
  if(keep)($('method').querySelector('input:checked')||$('method')).focus({preventScroll:true})
  else button.focus({preventScroll:true})
 }
}
window.endWalk=exit
button.onclick=()=>session?exit():start()
$('walkPrev').onclick=()=>show(idx-1)
$('walkNext').onclick=()=>idx===path.length-1?exit(true):show(idx+1)
$('walkAgain').onclick=()=>{fresh();show(0)}
path.forEach(({title},i)=>{
 const b=document.createElement('button')
 b.setAttribute('aria-label','Step '+(i+1)+'. '+title);b.title=title;b.onclick=()=>show(i)
 progress.append(b)
})
for(const id of ['recording','reset'])$(id).addEventListener('click',()=>exit(),true)
document.addEventListener('keydown',e=>{
 if(session&&e.key==='Escape'&&!document.querySelector('dialog[open]')){e.preventDefault();exit()}
})
addEventListener('hashchange',()=>{if(route())start(+(route()[1]||1)-1)})
function pick(p){
 stop();state().edited=true
 const {mark}=here(),s=state()
 if(mark==='pull')return change(+(Math.round(clamp(p.y,-.75,.75)*40)/40).toFixed(3))
 if(mark==='rotate'){
  const {center,pc1}=model
  if(Math.hypot(p.x-center.x,p.y-center.y)<.06)return
  const deg=(Math.atan2(p.y-center.y,p.x-center.x)-Math.atan2(pc1.y,pc1.x))*180/Math.PI
  return change(Math.round((deg+450)%180-90))
 }
 if(ringPoint()){
  // Two Auto rows coincide. Keep the exact row when stepping by keyboard.
  selected=s.at=candidates().includes(p)?p:nearest(p,true)
  if(paint.rates)states[0].at=states[2].at=selected
 }else if(freePoint()){
  selected=s.at=probe=paint.inspectRadius?nearest(p,true):p
  if(mark==='split')s.v=+(p.y>model.roots[0].cut)
  if(lab==='classification'&&idx===0)s.v=-1
 }else return
 draw();feedback();traceGap()
}
function pointer(e){
 const r=plots.getBoundingClientRect()
 pick(Plots.coords(plots,e.clientX-r.left,e.clientY-r.top))
}
plots.addEventListener('pointerdown',e=>{
 if(!session||e.button!==0)return
 stop()
 if(plots.classList.contains('grabbable')){
  drag=e.pointerId;plots.setPointerCapture(drag);pointer(e)
 }
})
plots.addEventListener('pointermove',e=>{if(session&&drag===e.pointerId)pointer(e)})
for(const type of ['pointerup','pointercancel','lostpointercapture'])plots.addEventListener(type,()=>{drag=null})
plots.addEventListener('click',e=>{if(session&&!plots.classList.contains('grabbable'))pointer(e)})
window.walkKey=e=>{
 if(!session||!e.key.startsWith('Arrow'))return
 e.preventDefault()
 const {mark,tool}=here(),s=state()
 const n=e.key==='ArrowRight'||e.key==='ArrowUp'?1:-1
 if(ringPoint()||paint.inspectRadius){
  const list=candidates(),j=list.indexOf(selected)
  pick(list[(j+n+list.length)%list.length])
 }else if(freePoint()){
  const from=selected||{x:0,y:0}
  const vertical=['ArrowUp','ArrowDown'].includes(e.key)
  pick({x:clamp(from.x+(vertical?0:n*.05),-1,1),y:clamp(from.y+(vertical?n*.05:0),-1,1)})
 }else if(tool.labels)change((s.v+n+tool.labels.length)%tool.labels.length)
 else change(+clamp(s.v+n*(mark==='pull'?.05:tool.step),tool.min,tool.max).toFixed(3))
}
function paint(c,p){
 if(!session)return
 const {X,Y,w,h}=p,{mark}=here(),v=state().v
 const ink='#252822',rust='#b63920',blue='#2659a0'
 const line=(x,y,u,v,col=ink,dash=[],width=1.5)=>{
  c.beginPath();c.setLineDash(dash);c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=width;c.strokeStyle=col;c.stroke();c.setLineDash([])
 }
 const ring=(x,y,col=rust,r=10)=>{
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.lineWidth=4;c.strokeStyle='#fffef9';c.stroke()
  c.lineWidth=1.75;c.strokeStyle=col;c.stroke()
 }
 function tag(x,y,text,col=ink,up=true){
  c.font='500 '+(w<460?12:14)+'px Helvetica Neue,Arial,sans-serif'
  const width=c.measureText(text).width+22,height=w<460?27:32
  const {left,top}=Plots.callout(p,x,y,width,height,up)
  line(x,y,left+width/2,top+height/2,col,[3,3],1.2)
  c.fillStyle=col;c.beginPath();c.roundRect(left,top,width,height,4);c.fill()
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(text,left+width/2,top+height/2+1)
 }
 if(lab==='trees'&&model.method==='cart'&&idx>0){
  const {min,max}=leafAt(selected)
  const x=X(min.x),y=Y(max.y),w=X(max.x)-x,h=Y(min.y)-y
  c.save()
  c.strokeStyle='#fffef9';c.lineWidth=4;c.strokeRect(x,y,w,h)
  c.strokeStyle=ink;c.lineWidth=1.8;c.strokeRect(x,y,w,h)
  c.restore()
 }
 if(paint.rates){
  const {center:o,axis:d}=model
  const x=X(o.x+.94*d.x),y=Y(o.y+.94*d.y),angle=Math.atan2(-d.y,d.x)
  for(const side of [-.47,.47])line(x,y,x-10*Math.cos(angle+side),y-10*Math.sin(angle+side),ink,[],2)
  const point=selected||states[0].at,q=model.project(point.x,point.y)
  if(mark==='rotate'){
   line(X(point.x),Y(point.y),X(q.x),Y(q.y),rust,[],2.4)
   ring(X(point.x),Y(point.y),blue)
   ring(X(q.x),Y(q.y),rust,6)
  }
  if(reveal===1)line(X(o.x),Y(o.y),X(q.x),Y(q.y),blue,[],3.8)
  ring(X(o.x),Y(o.y),ink,3)
 }
 if(mark==='dot'||mark==='gap'||mark==='test'||mark==='shadow'){
  if(!selected)return
  const x=X(selected.x),y=Y(selected.y)
  if(mark==='shadow'){
   const q=model.project(selected.x,selected.y)
   const a=x+(X(q.x)-x)*reveal,b=y+(Y(q.y)-y)*reveal
   line(x,y,a,b,rust,[],2.6)
   if(reveal<1){ring(a,b,rust,7);ring(x,y,blue);return}
   ring(X(q.x),Y(q.y),rust,7)
   tag(X(q.x),Y(q.y),idx===2?'Gap '+stateGap(selected):'Score '+stateScore(selected),rust)
  }else if(!window.walkDots){
   const prediction=model.predict(selected.x),y2=Y(clamp(prediction,-1.05,1.05))
   const endpoint=y+(y2-y)*reveal
   line(x,y,x,endpoint,rust,[],3)
   if(reveal<1){if(paint.lineProgress===1)ring(x,endpoint,ink,5);ring(x,y,blue);return}
   if(Math.abs(prediction)<=1.05)ring(x,y2,ink,5)
   else for(const dir of [-1,1])line(x,y2,x+dir*5,y2+Math.sign(prediction)*7,rust,[],2)
   tag(x,(y+y2)/2,paint.cars?(mark==='test'?'Test miss ':'Miss ')+gap(selected.y,prediction):(mark==='test'?'Test gap ':'Gap ')+fmt(Math.abs(selected.y-prediction),3),rust,y>y2)
  }else{
   const up=Math.min(1,reveal*2),across=Math.max(0,reveal*2-1)
   line(x,Y(-1.05),x,Y(-1.05)+(y-Y(-1.05))*up,blue,[4,4])
   line(x,y,x+(X(-1.05)-x)*across,y,blue,[4,4])
   tag(x,y,'Actual '+mpg(selected.y),blue)
  }
  ring(x,y,blue)
 }else if(mark==='pull'){
  const x=X(extra[0].x),y=Y(v)
  const prior=baseline
  line(X(-1.05),Y(prior.predict(-1.05)),X(1.05),Y(prior.predict(1.05)),blue,[6,5],1.6)
  line(x,Y(-.75),x,Y(.75),rust,[3,5])
  const before=Y(prior.predict(extra[0].x)),after=Y(model.predict(extra[0].x))
  line(x,before,x,after,ink,[],2.5)
  ring(x,before,blue,4);ring(x,after,ink,4)
  ring(x,y,rust,11);tag(x,y,'↕  '+mpg(v),rust)
 }else if(mark==='rotate'){
  const {axis,center}=model
  const x=X(center.x+.81*axis.x),y=Y(center.y+.81*axis.y)
  ring(x,y,rust,9);tag(x,y,'Turn the axis',rust)
 }else if(mark==='miss'){
  for(const t of points.test)if(+(model.predict(t.x,t.y)>=.5)!==t.c)ring(X(t.x),Y(t.y),ink,p.r+3)
  const x=X(selected.x),y=Y(selected.y),guess=model.predict(selected.x,selected.y)>=.5?'B':'A'
  ring(x,y,rust,p.r+7)
  tag(x,y,'Actual '+(selected.c?'B':'A')+' · Guess '+guess)
 }else if(mark==='centers'){
  model.trace[v-1].forEach((t,i)=>{
   const a=model.centers[i],x=X(a.x),y=Y(a.y),u=X(t.x),z=Y(t.y),theta=Math.atan2(y-z,x-u)
   const distance=Math.hypot(y-z,x-u)
   if(distance<1)return
   const endX=u+(x-u)*reveal,endY=z+(y-z)*reveal
   line(u,z,endX,endY,'#fffef9',[],5)
   line(u,z,endX,endY,ink,[],2)
   if(distance>12){
    ring(u,z,ink,6)
    for(const angle of [theta-.5,theta+.5])line(endX,endY,endX-9*Math.cos(angle),endY-9*Math.sin(angle),ink,[],2)
    if(i===1&&reveal===1)tag(u,z,'Old center')
   }
  })
 }else if(mark==='split'){
  const y=Y(model.roots[0].cut)
  line(X(-1.05),y,X(1.05),y,ink,[],2.4);tag(X(-.82),y,'y = '+fmt(model.roots[0].cut))
 }else if(mark==='intercept'){
  const target=Y(model.optimum.b),height=Y(model.b)
  line(X(0),target,X(0),height,rust,[4,3],2)
  ring(X(0),target,ink,5)
  ring(X(0),height,rust,8);tag(X(0),height,'Step '+v+' · '+(model.b>model.optimum.b?'above':'below'),rust)
 }
}
if(route())start(+(route()[1]||1)-1)
})()

