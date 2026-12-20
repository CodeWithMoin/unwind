// Self-paced, repeatable experiments. Every value and figure uses the live model.
;(()=>{
const button=$('walkStart'),originalLabel=plots.getAttribute('aria-label')
const panel=document.createElement('aside')
panel.id='walkPanel';panel.hidden=true;panel.setAttribute('aria-label','Guided experiment')
panel.innerHTML=`<div id="walkHeader"><div class="across"><span class="folio" id="walkCount"></span><button id="walkAgain" class="minor">Restart</button></div><div id="walkSteps"></div></div>
<div class="walkBody"><h2 id="walkTitle" tabindex="-1"></h2><p id="walkHint"></p><div id="walkTools"></div>
<div id="walkResult" role="status" aria-atomic="true"></div></div>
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
const performanceNote=(p)=>{
 const hits=points.test.filter(t=>+(model.predict(t.x,t.y)>=.5)===t.c).length
 const correct=+(model.predict(p.x,p.y)>=.5)===p.c
 return (correct?'Right':'Wrong')+' on this dot. '+hits+' of '+points.test.length+' test dots correct. Black rings mark misses.'
}
const groupStats=()=>ML.metrics(model).map(r=>r[1])
const step=(title,hint,initial,tool,make,read,mark,at)=>({title,hint,initial,tool,make,read,mark,at})
const cloud=v=>opt('pca',0,{angle:v})
const knn=(k,test=false)=>opt('knn',1,{k},40,test)
const moons=(depth,leaf=1,test=false)=>opt('cart',1,{depth,leaf},30,test)
const best=(m=model)=>m.trace.at(-1).loss
const descent=(steps,rate=.2)=>opt('descent',0,{steps,rate})
// One unseen ring point, held fixed while the learner changes the rule.
const ringExample={x:.30221602849950197,y:.17059568712532244}
const voteAt=p=>{
 const k=model.params.k,b=Math.round(model.predict(p.x,p.y)*k)
 const winner=b>k/2?'B':'A'
 return pair('A votes',k-b,'B votes',b,k===1?`The closest dot votes ${winner}. Try 7. Can more neighbors overturn that vote?`:`${winner} wins with ${Math.max(b,k-b)} of ${k} votes. We use odd counts so the two classes can’t tie.`)
}
const lessons={
 regression:[
  step('Read one car','Each dot is a car in ISL’s Auto data. Right means more horsepower (hp). Up means more miles per gallon (mpg).',0,choices('Dots only','Fitted line'),()=>opt('linear',1),(v,p)=>{
   const guess=model.predict(p.x)
   return v?pair('Actual',mpg(p.y),'Predicted',mpg(guess,2),`The red gap is the miss at ${hp(p.x)} hp. Square each gap and add them. This line makes that total smallest.`):pair('Horsepower',hp(p.x)+' hp','Actual',mpg(p.y),'Tap a car. Two of the ten cars share the same dot at 145 hp and 13 mpg.')
  },'dot',car(98,18.5)),
  step('Pull the line','Add one imaginary 173 hp car. Drag its mileage up or down. The dashed line keeps the original fit.',.5,range('Extra car’s mileage',-.75,.75,.025),()=>opt('linear',1),v=>{
   const old=baseline.predict(.9),guess=model.predict(.9)
   return pair('Before · 173 hp',mpg(old,2),'After · 173 hp',mpg(guess,2),'The solid line fits all eleven cars. A car far from average horsepower can tilt the line more. This is leverage.')
  },'pull'),
  step('Try one bend','Back to the original ten cars. Will a curve fit them better? Compare the same dot under both fits.',0,choices('Straight line','Curve'),v=>v?opt('polynomial',0,{degree:2}):opt('linear',0),v=>
   pair('Train RMSE',carError(points.train)+' mpg','This miss',gap(model.predict(selected.x),selected.y),
    v?'The curve fits these cars better than the dashed line. Will it win on new cars too?':'RMSE is the square root of the average squared miss. Smaller is better. Try the curve.'),'gap',car(98,18.5)),
  step('Check ten new cars','Hollow dots are test cars. Neither fit saw them. Tap one to compare its miss. Lower test RMSE wins.',1,choices('Straight line','Curve'),v=>v?opt('polynomial',0,{degree:2},10,true):opt('linear',0,{},10,true),v=>
   feedbackWith(carComparison(v),
    v?'A sign of overfitting. The curve improves training error but misses badly at 49 hp, outside the 65–170 hp training range.':'The line has lower test error on these ten cars. Another sample can change the result.'),'test',car(49,29))
 ],
 classification:[
  step('Which side wins?','These simulated dots have two features, x and y. Tap either side of the line to predict A or B.',0,choices('Left example','Right example'),()=>opt('logistic',2),(_,p)=>{
   const n=model.predict(p.x,p.y)
   return pair('Class B score',fmt(n),'Prediction',n>=.5?'B':'A','Logistic regression estimates the chance of B. The line marks 0.5. At or above 0.5 we pick B.')
  },'probe',{x:-.45,y:0}),
  step('Can a line do it?','A sits inside a ring of B. Accuracy is the fraction correct. Test both rules on the same 96 unseen dots.',0,choices('Straight cut','7 neighbors'),v=>v?knn(7):opt('logistic',1,{},40),v=>
   feedbackWith(classComparison(v),v?'The seven nearest training dots vote. The border can wrap around A because each location has different neighbors.':'Logistic regression draws a straight border. It cuts through the ring and gets about half right. Try 7 neighbors.'),'probe',ringExample),
  step('Let the dots vote','Same ring. Set k to choose how many nearest training dots vote. The majority wins. Tap a new spot to try it.',1,range('Neighbors (k)',1,15,2),v=>knn(v),(_,p)=>voteAt(p),'probe',ringExample),
  step('Check the vote','Hollow dots are the 96 test cases. Black rings mark mistakes. Tap a test dot and switch k.',0,choices('1 neighbor','7 neighbors'),v=>knn(v?7:1,true),v=>
   feedbackWith(classComparison(v),v?'Seven votes smooth the border. More test dots are right. To choose k, compare on validation data before the final test.':'Each training dot is its own closest neighbor. Perfect training accuracy can hide mistakes on new dots.'),'miss',ringExample)
 ],
 trees:[
  step('Ask one question','Each side chooses its most common class. Watch the dot cross the cut.',0,choices('Below','Above'),()=>moons(1),(_,p)=>{
   const root=model.roots[0],n=model.predict(p.x,p.y)
   return pair('Your '+root.feature,fmt(p[root.feature]),'Prediction',n>=.5?'B':'A',`At or below ${fmt(root.cut)}? ${p[root.feature]<=root.cut?'Yes':'No'}. On this side, ${pc(Math.max(n,1-n))} of dots are ${n>=.5?'B':'A'}.`)
  },'split',{x:.32,y:-.2}),
  step('Grow more branches','Depth limits how many questions a dot faces. Raise it one step.',1,range('Maximum depth',1,10),v=>moons(v),v=>pair('Train accuracy',primaryMetric(model,[]),'Test accuracy',primaryMetric(),v>=6?'The tree can isolate individual dots. Training improves, but the test score can fall.':'Train counts familiar dots. Test counts new ones. Compare depths 5 and 7.'),'probe',{x:.1,y:.05}),
  step('Stop memorizing','Tap a hollow test dot. Require five examples per final box, or leaf.',0,choices('1 per leaf','5 per leaf'),v=>moons(10,v?5:1,true),(_,p)=>pair('Train accuracy',primaryMetric(model,[]),'Test accuracy',primaryMetric(),performanceNote(p)),'miss'),
  step('Combine many trees','Tap a spot. Add trees trained on different samples to the forest.',1,range('Trees',1,31,2),v=>opt('forest',1,{depth:6,trees:v},30),(_,p)=>pair('B score here',fmt(model.predict(p.x,p.y)),'Test accuracy',primaryMetric(),'The forest averages the trees’ scores. More trees can help, but gains vary.'),'probe',{x:.1,y:.05})
 ],
 descent:[
  step('Measure the miss','The black line is a first guess. Tap a dot to see how far it misses.',0,choices('Start','One step'),v=>descent(v),v=>pair('This gap',fmt(Math.abs(selected.y-model.predict(selected.x))),'Loss',fmt(best(),4),v?'Loss fell after one step. We moved downhill, against the slope of the loss.':'Loss is the average of all squared gaps. Try one step to lower it.'),'gap'),
  step('Repeat the update','Add training steps. Watch the line tilt and the loss chart flatten.',1,range('Training steps',0,40),v=>descent(v),v=>pair('Step',v,'Loss',fmt(best(),4),v<10?'The line keeps correcting its slope and height. The corrections shrink near the best fit.':'When the line is near the target, extra steps help less. Noise still leaves some error.'),'gap'),
  step('Choose a step size','Learning rate sets step size. Which rate wins after 12 steps?',0,choices('0.03','0.50','0.95'),v=>descent(12,[.03,.5,.95][v]),v=>pair('Loss',fmt(best(),4),'Best line loss',fmt(model.optimum.loss,4),['Small steps barely tilt the line in time.','This rate gets close to the best fit on this data.','Large steps overshoot the height and bounce back. Look at the pale lines.'][v]),'gap'),
  step('Watch it bounce','At rate 0.95, compare steps 1, 2 and 3. Watch the height at x = 0.',1,range('Training steps',0,15),v=>descent(v,.95),v=>pair('Height at x = 0',fmt(model.b),'Loss',fmt(best(),4),'The red ring jumps past the black target with each step. A smaller rate can settle sooner.'),'intercept')
 ],
 clustering:[
  step('Find the groups','Group similar dots. Each joins its nearest cross. Try three centers.',2,range('Centers',1,6),v=>opt('kmeans',0,{k:v}),v=>pair('Groups',groupStats()[0],'Dots',points.train.length,v===3?'Three centers match the clouds here. K-means needs you to pick the count.':v<3?'At least one center has to cover multiple clouds. Try three centers.':'More centers divide a visible cloud into pieces. Smaller groups aren’t always more useful.'),'probe',{x:-.23,y:.03}),
  step('Move the centers','Each round moves a cross to its group’s average position. Follow the arrows.',1,range('Iterations',1,3),v=>opt('kmeans',1,{k:2,steps:v},4),v=>{
   const a=model.trace[v-1],dist=a.reduce((s,c,i)=>s+Math.hypot(c.x-model.centers[i].x,c.y-model.centers[i].y),0)
   return pair('Iteration',v,'Total moved',fmt(dist),dist<1e-7?'The crosses stopped moving. The cut still divides both crescents.':dist<.02?'The moves are now tiny. Only a few dots changed sides last round.':'Arrows show this round’s moves. Add their lengths to get the total distance.')
  },'centers'),
  step('Follow a crescent','Can a group follow a bend? Try linking dense patches with DBSCAN.',0,choices('K-means','DBSCAN'),v=>v?opt('dbscan',1,{eps:.15,minPts:4},4):opt('kmeans',1,{k:2,steps:10},4),v=>pair('Groups',groupStats()[0],'Noise dots',groupStats()[1],v?'DBSCAN links nearby dense patches along each arm. It can leave isolated dots unassigned.':'Both centers are stable. The nearest-center rule draws a straight divide, splitting the arms.'),'probe',{x:.05,y:.36}),
  step('Break the bridge','Tap a dot. Shrink its dashed circle to split the two arms.',.30,range('Radius',.06,.32,.01),v=>opt('dbscan',1,{eps:v,minPts:4},4),v=>pair('Groups',groupStats()[0],'Noise dots',groupStats()[1],groupStats()[0]==='1'?'Circles link the arms. Try 0.15. A dot needs 4 in reach, itself included, to extend a group.':groupStats()[0]==='2'?'Two groups remain. A dot can extend a group if its circle holds at least 4 dots.':'Small circles leave gaps. Gray dots could not join a group.'),'probe',{x:.05,y:.36})
 ],
 pca:[
  step('Drop a shadow','Tap a blue dot. Its red shadow turns two coordinates into one number.',0,choices('Tilted axis','Best axis'),v=>cloud(v?0:45),(_,p)=>pair('Position on line',fmt(model.predict(p.x,p.y)),'Spread kept',pc(model.explained),'Each red mark below the scores is one shadow. The ring tracks your dot.'),'shadow',{x:.66,y:.55}),
  step('Find the widest spread','Watch the red marks spread as the line turns. Drag it to try another angle.',75,range('Turn from best axis',-90,90),cloud,v=>pair('Spread kept',pc(model.explained),'Maximum',pc(model.optimal),v===0?'This is the first principal component. It keeps the most spread on one line.':'Look at the red shadows. Spread them farther apart by turning toward 0°.'),'rotate'),
  step('Compare two views','Rotate the line by a quarter turn. Which view squeezes the dots together?',0,choices('Along','Across'),v=>cloud(v?90:0),v=>pair('Kept',pc(model.explained),'Lost',pc(1-model.explained),v?'Across the narrow part, the shadows bunch up. Most of the variation disappears.':'Along the long direction, the shadows cover more ground. The short gaps show what is lost.'),'shadow',{x:.66,y:.55}),
  step('Try a ring','Can one line keep as much spread for this ring?',0,range('Turn from best axis',-90,90),v=>opt('pca',2,{angle:v}),()=>pair('Spread kept',pc(model.explained),'Maximum',pc(model.optimal),'The ring is wide in every direction. One line keeps about half the spread.'),'rotate')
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
 paint.reference=mark==='gap'&&v?baseline:null
 paint.inspectRadius=lab==='clustering'&&idx===3
 window.walkDots=mark==='dot'&&!v
 // Fit once per change. Rebuild the free controls only when leaving the guide.
 current={seed:47,...make(v)}
 activeCase=null;probe=null
 if(paint.cars){
  const sample=autoPreview.map(([power,economy])=>car(power,economy))
  points={train:sample.slice(0,10),test:sample.slice(10)}
 }else points=ML.data(lab,current.shape,current.noise,current.seed)
 extra=mark==='pull'?[{x:.9,y:v,c:0}]:[]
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
  const focus=selected?`<circle cx="${at(selected)}" cy="13.5" r="5" fill="#fffef9" stroke="#2659a0" stroke-width="2.5"/>`:''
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
 const body=rows.map(([name,a,b],i)=>`<tr aria-current="${i===active}"><th scope="row">${name}</th><td>${a}</td><td>${b}</td></tr>`).join('')
 return `<table class="walkScores" aria-label="${label}"><thead><tr>${titles}</tr></thead><tbody>${body}</tbody></table>`
}
function carComparison(v){
 const fits=[baseline,v?model:ML.fit('regression','polynomial',points.train,{degree:2})]
 return scores('Root mean squared error in miles per gallon',['RMSE (mpg)','Train','Test'],
  fits.map((fit,i)=>[i?'Curve':'Line',carError(points.train,fit),carError(points.test,fit)]),v)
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
 const {stats,n}=read(v,selected)
 let detail=''
 if(selected){
  const {x,y,c:actual}=selected
  const predicted=model.predict(x,y)
  if(paint.cars&&here().mark!=='pull')detail=hp(x)+' hp. Actual '+mpg(y)+'. '+(window.walkDots?'':'Prediction '+mpg(predicted,2)+'. Miss '+gap(predicted,y)+'.')
  else if(here().mark==='miss')detail='Actual class '+(actual?'B':'A')+'. Predicted '+(predicted>=.5?'B':'A')+'.'
  else if(['test','gap'].includes(here().mark))detail='Selected dot at x '+fmt(x)+'. Actual '+fmt(y)+'. Predicted '+fmt(predicted)+'. Gap '+fmt(Math.abs(y-predicted))+'.'
  else if(here().mark==='probe')detail=lab==='clustering'?(predicted<0?'Outside groups.':'Group '+(predicted+1)+'.'):'Predicted class '+(predicted>=.5?'B':'A')+'.'
 }
 if(paint.inspectRadius){
  const count=points.train.filter(t=>Math.hypot(t.x-selected.x,t.y-selected.y)<=v).length
  detail+=' '+count+' dots in reach, including the selected dot.'
 }
 $('walkResult').innerHTML=`${stats}${resultGraphic()}<p>${n}</p><span class="walkDescription">${detail}</span>`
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
 if(reduced.matches||!['gap','dot','test','shadow'].includes(here().mark))return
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
 const interval=tool.labels?1250:tool.step<1||tool.max>=75?2200:2450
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
 if(here().tool.labels)traceGap(true)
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
 tools.classList.toggle('walkChoices',!!tool.labels)
 tools.replaceChildren()
 if(tool.labels){
  tool.labels.forEach((label,j)=>{
   const b=document.createElement('button');b.textContent=label;b.onclick=()=>change(j);tools.append(b)
  })
 }else{
  tools.innerHTML=`<label for="walkSlider">${tool.title}<output id="walkAmount" aria-hidden="true" for="walkSlider"></output></label><input id="walkSlider" type="range" min="${tool.min}" max="${tool.max}" step="${tool.step}">`
  $('walkSlider').oninput=e=>change(e.target.valueAsNumber)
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
 }else if(freePoint()&&selected){
  const vertical=['ArrowUp','ArrowDown'].includes(e.key)
  pick({x:clamp(selected.x+(vertical?0:n*.05),-1,1),y:clamp(selected.y+(vertical?n*.05:0),-1,1)})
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
 if(mark==='dot'||mark==='gap'||mark==='test'||mark==='shadow'){
  if(!selected)return
  const x=X(selected.x),y=Y(selected.y)
  if(mark==='shadow'){
   const q=model.project(selected.x,selected.y)
   const a=x+(X(q.x)-x)*reveal,b=y+(Y(q.y)-y)*reveal
   line(x,y,a,b,rust,[],2.6)
   if(reveal<1){ring(a,b,rust,7);ring(x,y,blue);return}
   ring(X(q.x),Y(q.y),rust,7)
   tag(X(q.x),Y(q.y),'Shadow',rust)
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
  const x=X(.9),y=Y(v)
  const prior=baseline
  line(X(-1.05),Y(prior.predict(-1.05)),X(1.05),Y(prior.predict(1.05)),blue,[6,5],1.6)
  line(x,Y(-.75),x,Y(.75),rust,[3,5])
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
   ring(u,z,ink,5);line(u,z,x,y,ink,[4,3])
   for(const angle of [theta-.5,theta+.5])line(x,y,x-Math.min(9,distance)*Math.cos(angle),y-Math.min(9,distance)*Math.sin(angle))
  })
 }else if(mark==='split'){
  const y=Y(model.roots[0].cut)
  line(X(-1.05),y,X(1.05),y,ink,[],2.4);tag(X(-.82),y,'y = '+fmt(model.roots[0].cut))
 }else if(mark==='intercept'){
  const target=Y(model.optimum.b),height=Y(model.b)
  line(X(0),target,X(0),height,rust,[4,3],2)
  ring(X(0),target,ink,5)
  ring(X(0),height,rust,8);tag(X(0),height,(model.b>model.optimum.b?'Above':'Below')+' target',rust)
 }
}
if(route())start(+(route()[1]||1)-1)
})()

