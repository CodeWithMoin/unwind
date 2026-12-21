// Auto. Reproduce the three splits with qa/course-evaluation.py.
// Four disjoint folds of 49 within each 196-car training half.
// Each row is line MSE, quadratic MSE, first held-out row (1 based),
// horsepower, mpg, fitted mpg from the line, fitted mpg from the curve.
const data={
 A:[[24.19167027,20.82584489,361,88,20.2,26.284439,25.702513],
    [22.01833418,14.43699256,129,80,26,27.100392,27.228739],
    [34.84908769,26.66430379,36,88,19,25.167905,24.613055],
    [20.44688271,15.96803129,221,110,17,22.617805,20.336369]],
 B:[[29.70057328,20.08529895,161,110,15,22.169136,20.691229],
    [19.86623859,22.0701511,119,91,20,25.567828,24.424085],
    [32.01199119,26.70643552,56,70,26,29.615204,30.62125],
    [28.53640533,24.37057103,390,84,32,26.66215,26.338893]],
 C:[[14.60212271,12.39677981,215,68,31.5,29.869972,31.307244],
    [29.52613122,27.57824055,155,170,16,13.027438,13.67642],
    [23.27413084,16.01852296,87,145,13,17.677634,16.088425],
    [26.74454985,22.76927316,280,85,19.8,26.541092,25.982222]],
 mpg:[18,19,22]
}
function calculate(data){
 const {mpg}=data
 const mean=a=>a.reduce((s,x)=>s+x,0)/a.length
 const truth=mean(mpg),noise=mean(mpg.map(y=>(y-truth)**2))
 function folds(n,split='B'){
  const rows=data[split].slice(0,n)
  const [line,curve]=[0,1].map(j=>mean(rows.map(v=>v[j])))
  return {rows,line,curve,seen:n*49}
 }
 // Controlled population, uniform independent draws with replacement.
 function risk(n,weight='All'){
  const w={None:0,Half:.5,All:1}[weight]
  const center=19*(1-w)+truth*w
  const bias2=(center-truth)**2,variance=w*w*noise/n
  return {truth,noise,center,bias2,variance,total:bias2+variance+noise}
 }
 function metric(guess){
  const residuals=mpg.map(y=>y-guess)
  const errors=residuals.map(Math.abs)
  const squares=errors.map(v=>v*v)
  return {residuals,average:mean(residuals),errors,squares,mae:mean(errors),rmse:Math.sqrt(mean(squares))}
 }
 return {folds,risk,metric,mpg}
}

function examples({fmt},calc){
 const blue='#255c9f',red='#ad391e',ink='#23241f',gray='#656358'
 const chart=(h,aria,parts)=>`<svg viewBox="0 0 340 ${h}" role="img" aria-label="${aria}">${parts}</svg>`
 const text=(x,y,s,c=ink,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${c}">${s}</text>`
 const line=(x,y,u,v,c,w=1.5)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${w}"/>`
 const dot=(x,y,c,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const source=s=>'<div class="paySource">'+s+'</div>'
 const pair=(a,b)=>`<div class="mathStep"><span>${a}</span><b>${b}</b></div>`
 const f=x=>x.toFixed(2)
 function folds(n,split='B'){
  const {rows,line:straight,curve,seen}=calc.folds(n,split)
  const [a,b,id,hp,y,lin,quad]=rows.at(-1)
  const graphic=chart(151,'Fold '+n+' held out for both models. Mean squared errors by fold for the line and curve: '+rows.map(row=>f(row[0])+' and '+f(row[1])).join(', '),
   [1,2,3,4].map(i=>{
    const x=41+(i-1)*86,now=i===n
    return line(x-39,18,x+39,18,now?blue:'#eae7de',30)+text(x,23,now?'Hide '+i:'Fit '+i,now?'white':ink)
   }).join('')+
   text(5,57,'Fold',gray,'start')+text(112,57,'Line',ink)+text(213,57,'Curve',ink)+text(335,57,'Lower',gray,'end')+
   [0,1,2,3].map(i=>{
    const y=80+21*i,c=i===n-1?blue:ink
    return text(20,y,i+1,c)+(i>=n?text(112,y,'–',gray)+text(213,y,'–',gray):text(112,y,f(rows[i][0]),c)+text(213,y,f(rows[i][1]),c)+text(335,y,rows[i][0]<rows[i][1]?'Line':'Curve',c,'end'))
   }).join(''))
  return [source('Auto · fit 147 cars, score 49 · mean squared error')+graphic+
    pair('Average so far','Line '+f(straight)+' · Curve '+f(curve)),
   'Fold '+n+' goes to the '+(a<b?'line':'curve')+'. Across '+seen+' cars the '+(straight<curve?'line':'curve')+' leads.'+(n===4?' Check the winner on untouched data.':''),
   'One hidden car in fold '+n+' · row '+id+', '+hp+' hp. Actual '+y+' mpg. Line '+f(lin)+', curve '+f(quad)+'.']
 }
 function risk(n,weight='All'){
  const {noise,center,bias2,variance,total}=calc.risk(n,weight)
  const X=i=>35+(i-1)*10,Y=v=>131-29*(v-2.5)
  const points=Array.from({length:30},(_,i)=>X(i+1)+','+Y(calc.risk(i+1,weight).total))
  const plot=chart(157,'Expected squared error for sample sizes 1 through 30. At '+n+' draws: '+f(total)+'. Noise floor '+f(noise)+'.',
   text(4,15,'Blue · total error',blue,'start')+text(336,15,'Red · noise floor',red,'end')+
   [3,4,5,6].map(v=>text(18,Y(v)+5,v,gray)+line(35,Y(v),325,Y(v),'#dcd8cc',1)).join('')+
   line(35,Y(noise),325,Y(noise),red,2)+line(X(n),Y(total),X(n),132,gray)+
   `<polyline points="${points.join(' ')}" stroke="${blue}" stroke-width="2.8" fill="none"/>`+
   dot(X(n),Y(total),blue,5)+[1,10,20,30].map(i=>text(X(i),151,i)).join(''))
  return [source('Auto · pick 18, 19 or 22 mpg with replacement')+plot+
    pair('Squared bias',f(bias2))+pair('Fit variance · wobble',f(variance))+pair('Noise floor',f(noise)),
   'Total '+f(total)+' mpg². Average prediction '+f(center)+' mpg.',
   (weight==='None'?'Always guess 19. More draws cannot change a fixed guess.':weight==='Half'?'Average 19 and the sample mean. More draws reduce the wobble but leave some bias.':'Use the sample mean. More draws make it steadier.')+' Red marks the error even with the true mean.']
 }
 function metric(guess,view='Size'){
  const {errors,squares,mae,rmse,residuals,average}=calc.metric(guess)
  const direction=view==='Direction'
  const sign=v=>(v>0?'+':'')+fmt(v)
  const low=residuals.filter(x=>x>0).length,high=residuals.filter(x=>x<0).length
  const X=v=>63+27*(v-16)
  const graphic=chart(161,'Guess '+guess+' miles per gallon. '+(direction?'Actual minus prediction':'Absolute misses')+' for cars at 18, 19 and 22 mpg: '+(direction?residuals:errors).map(f).join(', '),
    text(6,15,'Actual',blue,'start')+text(171,15,'Guess '+guess,red)+text(336,15,direction?'Error':'Gap',ink,'end')+
    line(X(guess),24,X(guess),132,red,2)+calc.mpg.map((y,i)=>{
     const row=41+i*39
     return line(X(y),row,X(guess),row,ink,2)+dot(X(y),row,blue,5)+
      text(26,row+5,y,blue)+text(336,row+5,direction?sign(residuals[i]):f(errors[i]),ink,'end')
    }).join('')+line(63,132,279,132,'#aaa69a')+[16,18,20,22,24].map(i=>text(X(i),153,i,gray)).join(''))
  if(direction)return [source('Auto · actual − guess · positive means too low')+graphic+
    pair('Low guesses',low+' / 3')+pair('High guesses',high+' / 3'),
   'Mean signed error is '+sign(average)+' mpg. '+(low===3?'Every guess is low.':high===3?'Every guess is high.':'The errors can cancel out.'),
   'Add the three signed errors and divide by 3. A small average can hide large misses. Switch to Size to see how far off you are.']
  return [source('Auto · all three 112 hp cars · gaps in mpg')+graphic+
    pair('Absolute gaps',errors.map(v=>fmt(v,1)).join(' + '))+pair('Squared gaps',squares.map(v=>fmt(v)).join(' + ')),
   'MAE '+f(mae)+' mpg · RMSE '+f(rmse)+' mpg.',
   'MAE is smallest at the median, 19. RMSE is smallest at the mean, about 19.67. '+(guess===19?'Try 19.7 to shrink the largest gap.':guess===19.7?'This is the closest slider setting to the mean.':'Try both guesses and compare.')]
 }
 return {
  'cross-validation-and-tuning':['Folds scored',1,4,1,1,4,'',folds,
   ['In split B, who wins fold 2 alone?',['Line','Curve'],0,2,'19.87 is smaller than 22.07. Average both folds and the curve still leads.','B'],
   ['Split',['A','B','C'],'B']],
  'bias-variance-and-learning-curves':['Training examples',1,30,1,1,10,'',risk,
   ['Will 30 draws remove the bias when you use Half?',['Yes','No'],1,30,'The rule still gives half the weight to 19. Squared bias stays at 0.11 even as variance falls.','Half'],
   ['Use sample mean',['None','Half','All'],'All']],
  'regression-metrics':['Your guess',16,24,.1,16,19,' mpg',metric,
   ['At 19.7 instead of 19, which error gets smaller?',['MAE','RMSE'],1,19.7,'RMSE falls from 1.83 to 1.70. MAE rises from 1.33 to 1.57. A smaller worst miss matters more after squaring.','Size'],
   ['Measure',['Size','Direction']]]
 }
}
module.exports={data,calculate,examples}
