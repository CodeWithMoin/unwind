// Wage · Chapter 7. All five functions also run in an isolated editor.
// Rebuild the grouped observations and fitted coefficients with qa/wage-curves.py.
module.exports={
 title:'Fitting curves beyond straight lines',
 intro:'Return to the 3,000 workers from Chapter 1. Does average pay rise by the same amount at every age? Try five ways of letting a regression bend.',
 lessons:[
 {
  concept:'Basis functions',topic:'Give the line a bend',
  title:'Does pay keep climbing with age?',
  summary:'A straight line adds the same amount for every extra year. Real averages rise fast, level off and get noisy. Let a model bend or take steps instead.',
  prompt:'The blue dot at 65 averages eight workers. How far above it is the line? Try Quadratic. Then choose Steps and compare ages 29 and 30. What moved?',
  controls:[['Age',18,80,1,65,' years'],['Shape',0,3,1,0,'',['Line','Quadratic','Degree 4','Steps']]],
  run:function run(age,shape){
   // Least squares coefficients fitted to 3,000 workers. Last row holds group means.
   const models=
    /*polys*/[[109.99577259254,7.07275928715],[116.527867394,10.53624548011,-5.30050685847],[117.35769752344,6.26270795551,-5.41445028519,1.68455911429,-0.32038303749],[86.72816524616,114.50743957556,118.31853066418,113.93378001139]]
   const weights=models[shape]
   const term=a=>(a-40)/10
   const band=a=>Number(a>=30)+Number(a>=45)+Number(a>=60)
   const contributions=a=>weights.map((b,j)=>b*term(a)**j)
   const predict=a=>shape===3?weights[band(a)]:contributions(a).reduce((s,v)=>s+v,0)
   const baseline=a=>models[0][0]+models[0][1]*term(a)
   const otherAge=age===80?79:age+1
   const prediction=predict(age),line=baseline(age),next=predict(otherAge)
   const curve=Array.from({length:125},(_,i)=>{
    const a=18+i/2
    return [a,predict(a),baseline(a)]
   })
   const parts=shape===3?[prediction]:contributions(age)
   const name=['Line','Quadratic','Degree 4','Steps'][shape]
   const delta=age===80?prediction-next:next-prediction
   const change=Math.abs(delta)<1e-9?'stays flat':(delta>0?'rises':'falls')+' by $'+Math.round(1000*Math.abs(delta)).toLocaleString('en-US')
   const rows=observations()
   const [,count,observed]=rows.find(row=>row[0]===age)||[age,0,null]
   const group=rows.filter(([a])=>band(a)===band(age)).reduce((s,row)=>s+row[1],0)
   return {rows,count,observed,curve,weights,parts,otherAge,group,delta,band:band(age),x:term(age),name,line,prediction,next,
    bars:[['Line',line],['Chosen model',prediction],['At age '+otherAge,next]],
    result:(count?'':'Nobody in this sample is '+age+'. The fitted rule can still predict between observed ages. ')+'From age '+Math.min(age,otherAge)+' to '+Math.max(age,otherAge)+', the prediction '+change+'. '+(shape===3?'The step pools '+group+' workers in the selected band. The jump comes from switching bands.':shape===0?'The line makes this same change at every age.':'The change now depends on age.')}
   function observations(){return (
    /*ages*/[[18,11,64.493062936],[19,14,53.990486416],[20,20,69.033341251],[21,15,75.906952313],[22,38,72.25166745],[23,45,74.730470905],[24,32,85.696151173],[25,56,85.460934596],[26,47,98.653447407],[27,53,93.722908535],[28,59,98.703740415],[29,58,100.096307324],[30,74,106.542350013],[31,63,104.384695036],[32,78,101.22044276],[33,87,108.14956059],[34,76,110.990058661],[35,75,111.425469146],[36,66,117.228780164],[37,77,110.237089952],[38,83,132.210792377],[39,89,116.12739296],[40,113,117.279514926],[41,92,115.190873176],[42,88,117.830289401],[43,98,125.181109153],[44,93,115.972417942],[45,95,122.519771353],[46,80,123.117385581],[47,98,119.200829838],[48,93,114.400859047],[49,83,120.119954247],[50,95,112.70631041],[51,82,119.965482882],[52,69,108.382467914],[53,62,122.800265656],[54,68,119.153464135],[55,65,117.435450786],[56,62,115.903689019],[57,42,123.218807444],[58,57,115.157765496],[59,39,125.39192081],[60,37,119.4037183],[61,33,124.074556288],[62,30,116.942409766],[63,27,127.635681862],[64,11,102.703030528],[65,8,95.759702982],[66,13,119.255953292],[67,7,112.678429065],[68,4,100.953951138],[69,5,92.451777454],[70,6,90.847078457],[71,8,99.498470425],[72,3,123.373680169],[73,5,83.562433464],[74,3,106.192880816],[75,2,69.389643635],[76,3,109.219665427],[77,1,99.689463698],[80,4,86.147071284]]
   )}
  },
  idea:'Start with one number, age. Hand the model another number made from it, such as age squared. Regression can now bend because the squared number changes faster at some ages than others. The weights are still learned by least squares.',
  terms:[['Basis function','A recipe for turning one input into a model column. Squaring and checking membership in an age band are both recipes.'],['Polynomial','Combine powers of age using fitted weights. Degree four includes the first four powers.'],['Step function','Split ages into bands. Each prediction is the average pay of the workers in that band.']],
  derive:['Measure age in decades from 40. This gives smaller numbers for the powers and makes the constant term of a polynomial the prediction at age 40.',
   'For each shape, fit the weights to all 3,000 individual observations by minimizing squared errors. Multiply each column value by its weight, then add. For steps, exactly one band is active.',
   'Compare neighboring ages using the same fit. A line always changes by its slope. A polynomial can even reverse direction. A step is flat until a boundary.'],
  deeper:['How can a curve be a linear model?', 'The coefficients enter as a weighted sum. For fixed inputs, each power is just another known column. Linear least squares works even though the shape in age is curved. Orthogonal polynomial columns can improve conditioning without changing the fitted values when they span the same space.'],
  pitfall:'These are different workers observed in 2003–2009. The curve does not trace one person through time or tell you what a birthday will do to their pay. Choose degree and cut points inside validation. High powers can behave wildly beyond observed ages.',
  edit:'For Steps, change a>=30 to a>=31. You moved a boundary but kept the original band means. What would you have to recompute to refit the model?',
  quiz:['Steps jumps at age 30. Why?', 'Every worker gets a raise.','The age band changes.','The curve has a large constant slope.',1,'The fitted rule switches between two group averages. The observations do not establish a sudden change at a birthday.'],
  hints:['Each person contributes one row.','','Check two ages inside the same band.'],
  interview:['Would you use age and age squared without standardizing them?', 'For full-rank unpenalized least squares with an intercept, a change of basis that preserves the column span preserves the predictions. Centering helps numerical stability. Penalties depend on scale, so fit scaling and basis construction inside each fold.'],
  related:'polynomial-regression',companion:['isl-how-many-bikes-will-we-need','Return to the original Wage averages →']
 },
 {
  concept:'Regression splines',topic:'Inspect the join',
  title:'How can two curves meet smoothly?',
  summary:'Imagine drawing the wage curve in two pieces. The age where they meet is called a knot. What would it take to draw across the knot without lifting your pencil or turning a sharp corner?',
  prompt:'At 50, match Height to close the gap. Match Slope to remove the corner. Now plot Bend and see what still jumps. Match Bend to close that gap too.',
  controls:[['Knot age',0,3,1,2,'',['35','45','50','55']],['Match through (each adds a rule)',0,3,1,0,'',['None','Height','Slope','Bend']]],
  run:function run(index,join){
   // Cubic on the left plus extra terms on the right. Fitted to all 3,000 rows.
   const fits=
    /*joins*/[[[108.49946379273,-3.06589082551,-30.36669238494,-6.33249851793,8.31144878051,4.61642404032,31.44031310884,5.6561023515],[115.43236143963,29.9182780713,10.7680370576,8.42761854886,-25.5734318195,-11.19480660297,-8.87564220211],[113.11507744038,9.66019434957,-20.36965767718,-4.03248084621,16.90696218696,4.06413080746],[111.96199142252,13.54058508131,-6.0485752869,3.7039872715,-3.22653525277]],[[118.47987934414,-6.35644863597,-11.88027682806,-0.42428880002,2.37987085155,-4.55604996511,23.06483645857,-3.06062455017],[120.05891793649,-1.56993349969,-8.0661928253,0.45243042002,-7.10939961119,17.66152280301,-3.62594341312],[119.16407083577,-5.30098192706,-11.44947570756,-0.3826171744,18.31377636351,-2.21834697416],[119.05614102566,2.06416863559,-1.69137986515,2.47976511976,-2.96955278934]],[[116.94936071516,-10.57314408913,-8.3313942639,0.26138507934,-4.02278913379,32.44336038031,-9.87704813417,2.29364183522],[114.6216433892,-16.3938101828,-12.21114306894,-0.48888924378,32.79460560771,-1.51429700702,2.03610638907],[118.54951151502,-4.04789400812,-3.10288505785,1.3774770562,9.54818062555,-4.80745621539],[119.01683363813,-0.44162423331,0.29218973761,2.1639245165,-3.72127469585]],[[114.6787848319,-8.30184395849,-2.11081866762,1.21891527445,1.15285035169,35.84405146438,-37.46611217227,8.62274521657],[115.21696884017,-7.17572018702,-1.47156445204,1.32497772827,37.066739121,-40.32561706618,9.09333160124],[119.02381056501,2.01646084303,4.12352156862,2.29256032543,-12.85600658172,-1.49192575701],[118.01982820917,-1.66311214745,1.49599585913,1.79671359109,-4.92881706244]]]
   const knot=[35,45,50,55][index],b=fits[index][join]
   const d=join
   const left=b.slice(0,4)
   const right=left.map((v,j)=>j<d?v:v+b[4+j-d])
   const evaluate=(a,coefs)=>coefs.reduce((sum,c,j)=>sum+c*((a-knot)/10)**j,0)
   const curve=Array.from({length:125},(_,i)=>{
    const a=18+i/2
    return [a,evaluate(a,a<knot?left:right)]
   })
   // Value, slope per year, second derivative per year squared.
   const at=c=>[c[0],c[1]/10,2*c[2]/100]
   const [a,before,second]=at(left),[z,after,last]=at(right)
   const difference=z-a
   const result=join===0?'The left and right limits differ by $'+Math.abs(difference).toFixed(1)+'k. The right piece supplies the prediction at age '+knot+'.':
    join===1?'Same height. The slope changes from '+before.toFixed(2)+' to '+after.toFixed(2)+' thousand dollars per year.':
    join===2?'The direction matches. The slope still changes at different rates on either side. Look at the bend row.':
    'The pieces agree in height, slope and second derivative. The third derivative can still change.'
   return {knot,curve,left,right,limits:[at(left),at(right)],difference,before,after,second,last,result,
    bars:[['Left limit',a],['Right limit',z],['Next year',evaluate(knot+1,right)]]}
  },
  idea:'Draw one cubic on younger ages and another on older ages. Independent fits have no reason to agree at the meeting point. Each extra rule ties one more property together. A cubic spline has three ties.',
  terms:[['Height','What wage does each side approach at the knot?'],['Slope','How fast does each prediction change per year?'],['Second derivative','How fast does that slope change? Matching this too makes the bend smooth.']],
  derive:['Set t = (age − knot)/10. At the knot, t = 0. Each side has four coefficients. The constant term gives the height as you approach the knot.',
   'Sharing the constant removes the jump. Sharing the linear coefficient also removes the corner. Divide this coefficient by 10 to express the slope per year.',
   'A smooth cubic spline adds only a multiple of max(0,t)³ to the first cubic. This extra term, its slope and its second derivative are all zero at the knot.'],
  deeper:['How many parameters did we save?', 'Two independent cubics have eight coefficients. Three matching conditions leave five. With K fixed interior knots a cubic spline has K + 4 coefficients including the intercept. A natural cubic spline also forces linear tails beyond its boundary knots, reducing erratic extrapolation.'],
  pitfall:'A knot is a modeling choice. A visible corner at 50 is not evidence of a real change at that birthday. Compare knots inside training folds or place them at training quantiles. Check how much data supports each end.',
  edit:'With Bend selected, double b[4] after selecting the fit. The right piece bends differently. Which three properties still agree at the knot?',
  quiz:['Two cubics agree in height and slope. What might still jump?', 'The second derivative','The fitted value','The first derivative',0,'Matching the first two properties does not constrain the quadratic coefficients. The second derivatives could differ.'],
  hints:['','Height is the fitted value.','Slope is another name for first derivative.'],
  interview:['Could I get the same fit by running separate regressions on either side?', 'Only for the unrestricted case. A shared join couples the two fits. Construct a single design matrix with a common cubic and right-side terms that vanish to the required order. Fit all coefficients together.'],
  related:'polynomial-regression'
 },
 {
  concept:'Smoothing splines',topic:'Follow the bump at 72',
  title:'Should we follow every bump?',
  summary:'Three workers aged 72 earn an average of $123.4k. Their neighbors earn less on average. Should the curve climb all the way up for just three observations?',
  prompt:'Raise the penalty to smooth out bumps. Which setting predicts unseen workers best? At 72, even a perfect fit to the blue dot can miss all three salaries.',
  controls:[['Age',18,80,1,72,' years'],['Bending penalty',0,4,1,0,'',['None','Low','Mid','High','Max']]],
  run:function run(age,level){
   // One row per observed age: age, worker count, mean wage in thousands.
   const rows=observations(),n=rows.length
   const lambda=[0,10,100,5000,1000000][level]
   const degrees=
    /*edf*/[61.0,30.44769962525,17.88628669174,7.24684261066,2.50500503132]
   // Precomputed on the original 3,000 workers. Columns are training RMSE,
   // leave-one-out RMSE and pay predicted without the only 77-year-old.
   const scores=
    /*validation*/[[39.52387761086,40.28403771153,142.26340915065],[39.6882875857,40.05517537098,95.27949078414],[39.77096701297,39.98114783622,92.29935712486],[39.83493857246,39.91757944502,91.53495900621],[40.35907646431,40.39061892704,121.73396027551]]
   const df=degrees[level],metrics=scores[level]
   const x=rows.map(v=>v[0]),w=rows.map(v=>v[1]),y=rows.map(v=>v[2])
   const i=x.indexOf(age),m=n-2
   // Q takes differences of neighboring slopes. R accounts for age spacing.
   const h=x.slice(1).map((a,j)=>a-x[j])
   const Q=Array.from({length:m},(_,j)=>{
    const a=1/h[j],b=1/h[j+1]
    return [a,-a-b,b]
   })
   // Solve (R + λ Qᵀ W⁻¹ Q) z = Qᵀy for the interior second derivatives.
   // The matrix has only two nonzero bands on each side of the diagonal.
   const A=Q.map((row,j)=>{
    const a=Array(m+1).fill(0)
    a[j]=(h[j]+h[j+1])/3
    if(j>0)a[j-1]=h[j]/6
    if(j<m-1)a[j+1]=h[j+1]/6
    for(let k=0;k<3;k++){
     const s=j+k
     a[m]+=row[k]*y[s]
     for(let l=Math.max(s-2,0);l<=Math.min(s,m-1);l++)
      a[l]+=lambda*row[k]*Q[l][s-l]/w[s]
    }
    return a
   })
   for(let j=0;j<m;j++)for(let k=j+1;k<=Math.min(m-1,j+2);k++){
    const ratio=A[k][j]/A[j][j]
    for(let l=j;l<=Math.min(m-1,j+2);l++)A[k][l]-=ratio*A[j][l]
    A[k][m]-=ratio*A[j][m]
   }
   const z=Array(n).fill(0),f=y.slice()
   for(let j=m-1;j>=0;j--){
    let value=A[j][m]
    for(let k=j+1;k<=Math.min(m-1,j+2);k++)value-=A[j][k]*z[k+1]
    z[j+1]=value/A[j][j]
    for(let k=0;k<3;k++)f[j+k]-=lambda*Q[j][k]*z[j+1]/w[j+k]
   }
   // Evaluate the natural cubic between observed ages.
   const curve=[]
   let bend=0
   for(let j=0;j<n-1;j++){
    const s=h[j]
    bend+=s*(z[j]**2+z[j]*z[j+1]+z[j+1]**2)/3
    for(let k=0;k<4*s;k++){
     const u=k/(4*s),v=1-u
     const yhat=v*f[j]+u*f[j+1]+s*s*((v**3-v)*z[j]+(u**3-u)*z[j+1])/6
     curve.push([x[j]+k/4,yhat])
    }
   }
   curve.push([x[n-1],f[n-1]])
   const prediction=curve[4*(age-18)][1]
   const count=w[i]||0,observed=count?y[i]:null
   const miss=count?prediction-observed:null
   return {rows,curve,lambda,df,bend,observed,count,prediction,miss,metrics,scores,
    bars:count?[['Age mean',observed],['Fitted wage',prediction]]:
     [['Fit at 77',curve[236][1]],['Fitted wage',prediction],['Fit at 80',curve[248][1]]],
    result:!count?'No workers here. The fitted curve connects ages 77 and 80. There is no age average to compare with.':
     lambda===0?'The fit passes through all 61 age averages, even where just one worker supplies the average.':
     'At '+age+', the fit is $'+Math.abs(miss).toFixed(1)+'k '+(miss>=0?'above':'below')+' the age average. '+(level===4?'A very high cost pushes the whole curve toward a straight line.':'The curve can now miss a dot to avoid a sharp bend.')}
   function observations(){return (
    /*ages*/[[18,11,64.493062936],[19,14,53.990486416],[20,20,69.033341251],[21,15,75.906952313],[22,38,72.25166745],[23,45,74.730470905],[24,32,85.696151173],[25,56,85.460934596],[26,47,98.653447407],[27,53,93.722908535],[28,59,98.703740415],[29,58,100.096307324],[30,74,106.542350013],[31,63,104.384695036],[32,78,101.22044276],[33,87,108.14956059],[34,76,110.990058661],[35,75,111.425469146],[36,66,117.228780164],[37,77,110.237089952],[38,83,132.210792377],[39,89,116.12739296],[40,113,117.279514926],[41,92,115.190873176],[42,88,117.830289401],[43,98,125.181109153],[44,93,115.972417942],[45,95,122.519771353],[46,80,123.117385581],[47,98,119.200829838],[48,93,114.400859047],[49,83,120.119954247],[50,95,112.70631041],[51,82,119.965482882],[52,69,108.382467914],[53,62,122.800265656],[54,68,119.153464135],[55,65,117.435450786],[56,62,115.903689019],[57,42,123.218807444],[58,57,115.157765496],[59,39,125.39192081],[60,37,119.4037183],[61,33,124.074556288],[62,30,116.942409766],[63,27,127.635681862],[64,11,102.703030528],[65,8,95.759702982],[66,13,119.255953292],[67,7,112.678429065],[68,4,100.953951138],[69,5,92.451777454],[70,6,90.847078457],[71,8,99.498470425],[72,3,123.373680169],[73,5,83.562433464],[74,3,106.192880816],[75,2,69.389643635],[76,3,109.219665427],[77,1,99.689463698],[80,4,86.147071284]]
   )}
  },
  idea:'Put a knot at every observed age. The fit pays for missing wages and for bending. A sharp wiggle can reduce the first bill while increasing the second. When just three workers support a bump, there is little reward for chasing it.',
  terms:[['Bending penalty','The multiplier λ sets how expensive a bend is. At zero we use the natural cubic passing through the age averages.'],['Flexibility','Effective degrees of freedom describe how strongly the fitted values can respond to the data. A line with a slope and intercept uses two.']],
  derive:['At a single age, everyone gets the same prediction. The part of squared error we can change is the worker count times the squared gap from their mean. This is why a dot with more workers has more pull.',
   'Add the cost of bending. The second derivative measures change in slope. Square it so opposite bends cannot cancel. Integrate along the age axis and multiply by λ.',
   'The best curve balances these costs. As λ grows, the fit approaches a straight line. Choose λ using validation, never by picking the smallest training error.'],
  deeper:['What are effective degrees of freedom?', 'At fixed ages and λ the predictions at the observed ages are a linear transformation of the age means, f = Sy. Each diagonal entry of S measures how much a fitted value responds to its own mean. Their sum, trace(S), is the effective degrees of freedom. We precompute this trace for the five settings. The curve itself is solved in the browser.'],
  pitfall:'One dot is an average. A curve hitting every dot still misses individual salaries. The highest penalty shown is finite, so some bending remains. A flatter fit can miss the rise at young ages.',
  edit:'Change the third penalty from 100 to 200. The fit updates. The reference degrees of freedom and validation scores were computed separately for the original settings.',
  quiz:['Which fit must win on training squared error here?', 'The smoothest line','The one passing through each age mean','Whichever has seven effective degrees of freedom',1,'The mean minimizes the sum of squared misses at a fixed age. The interpolating fit attains that minimum at every observed age.'],
  hints:['A line must compromise across ages.','','Seven limits flexibility. It can help validation performance.'],
  interview:['Can you get leave-one-out errors without thousands of refits?', 'For a fixed linear smoothing spline, divide each individual residual by one minus its individual leverage. With repeated ages the individual leverage is the grouped diagonal divided by the group count. For the only 77-year-old with zero penalty, leverage is one. The shortcut divides by zero. Omit that worker and interpolate from the remaining age means. Reserve separate data to evaluate a tuned choice.'],
  companion:['isl-leave-one-out','See the same leverage correction for cars →']
 },
 {
  concept:'Local regression',topic:'Fit one age at a time',
  title:'Which workers pull on this prediction?',
  summary:'To predict pay at 70, fit a line to workers near 70. Give closer workers more weight. Move the center one year and refit. The green curve connects the resulting predictions.',
  prompt:'Keep the center at 70. Which group would move the prediction more if everyone in it earned $1,000 extra, age 70 or 71? Tap their bars. Then widen the radius to 15.',
  controls:[['Age',18,80,1,70,' years'],['Radius in years',4,25,1,4]],
  run:function run(age,radius){
   const rows=observations()
   function fit(target,raiseAge){
    let total=0,x=0,xx=0,y=0,xy=0,count=0
    for(const [a,n,mean] of rows){
     const d=a-target
     const w=n*Math.max(0,1-(Math.abs(d)/radius)**3)**3
     if(w===0)continue
     count+=n
     const pay=mean+(a===raiseAge?1:0) // Pay is in thousands. Change one age at a time.
     total+=w;x+=w*d;xx+=w*d*d;y+=w*pay;xy+=w*d*pay
    }
    const slope=(total*xy-x*y)/(total*xx-x*x)
    return {slope,prediction:(y-slope*x)/total,total,count,x,y,xx,xy}
   }
   const selected=fit(age)
   const curve=Array.from({length:63},(_,i)=>[i+18,fit(i+18).prediction])
   const {prediction,slope,count}=selected
   const shifts=rows.filter(([a])=>Math.abs(a-age)<radius).map(([a,n])=>{
    const changed=fit(age,a).prediction
    return {a,n,changed,dollars:1000*(changed-prediction)}
   })
   const observed=rows.find(r=>r[0]===age)
   return {...selected,rows,curve,shifts,
    bars:[['Local prediction',prediction],observed?['Age mean',observed[2]]:['Local weighted mean',selected.y/selected.total]],
    result:count+' workers have positive weight. The local line '+(slope>=0?'rises':'falls')+' by $'+Math.round(Math.abs(slope)*1000).toLocaleString('en-US')+' per year at this setting. Only its center prediction joins the curve.'}
   function observations(){return (
    /*ages*/[[18,11,64.493062936],[19,14,53.990486416],[20,20,69.033341251],[21,15,75.906952313],[22,38,72.25166745],[23,45,74.730470905],[24,32,85.696151173],[25,56,85.460934596],[26,47,98.653447407],[27,53,93.722908535],[28,59,98.703740415],[29,58,100.096307324],[30,74,106.542350013],[31,63,104.384695036],[32,78,101.22044276],[33,87,108.14956059],[34,76,110.990058661],[35,75,111.425469146],[36,66,117.228780164],[37,77,110.237089952],[38,83,132.210792377],[39,89,116.12739296],[40,113,117.279514926],[41,92,115.190873176],[42,88,117.830289401],[43,98,125.181109153],[44,93,115.972417942],[45,95,122.519771353],[46,80,123.117385581],[47,98,119.200829838],[48,93,114.400859047],[49,83,120.119954247],[50,95,112.70631041],[51,82,119.965482882],[52,69,108.382467914],[53,62,122.800265656],[54,68,119.153464135],[55,65,117.435450786],[56,62,115.903689019],[57,42,123.218807444],[58,57,115.157765496],[59,39,125.39192081],[60,37,119.4037183],[61,33,124.074556288],[62,30,116.942409766],[63,27,127.635681862],[64,11,102.703030528],[65,8,95.759702982],[66,13,119.255953292],[67,7,112.678429065],[68,4,100.953951138],[69,5,92.451777454],[70,6,90.847078457],[71,8,99.498470425],[72,3,123.373680169],[73,5,83.562433464],[74,3,106.192880816],[75,2,69.389643635],[76,3,109.219665427],[77,1,99.689463698],[80,4,86.147071284]]
   )}
  },
  idea:'Draw a window around the age you care about. Workers exactly at that age get full weight. A worker near the edge has a tiny vote and anyone at or beyond the edge gets none. Fit a line to these weighted observations and keep its value at the center.',
  terms:[['Radius','Maximum distance in years. A fixed radius can include very different numbers of workers at different ages.'],['Local linear regression','Fit a fresh intercept and slope at each target age. The center prediction is the local intercept.']],
  derive:['For a worker d years from the target, divide the absolute distance by the radius to get u. Give them weight (1 − u³)³ if u < 1 and zero otherwise. Multiply by the number at that age when fitting to age means.',
   'Minimize the weighted sum of squared misses for a line in signed distance d. Divide the weighted covariance of distance and wage by the weighted variance of distance to get the slope.',
   'The line passes through the weighted averages of distance and pay. Subtract slope times average distance from average pay to get the prediction at distance zero. Then move and refit.'],
  deeper:['Why fit a line instead of averaging?', 'Near a boundary most observations lie to one side. An average can be pulled toward the middle even for a perfectly straight trend. A local line reproduces that trend exactly if it has enough distinct ages. Its slope can be unstable when support is thin.'],
  pitfall:'A very small radius may leave too few distinct ages to estimate a slope. A large radius can flatten real changes. Textbook span often keeps a fraction of observations and adapts its width. Here the control is a distance in years.',
  edit:'Replace the fitted slope expression with 0 to get a weighted average instead. Compare the predictions near age 18.',
  quiz:['With radius 4 and target 70, which age gets zero weight?', '70','72','74',2,'At age 74 the distance equals the radius, so the weight reaches zero.'],
  hints:['The center gets full weight.','Halfway to the edge still gets positive weight.',''],
  interview:['Why can local regression struggle with many features?', 'Nearby regions can become almost empty in high dimensions. Check support and distance scales, tune the neighborhood on validation data, and consider additive structure or dimension reduction when justified.'],
  related:'linear-regression'
 },
 {
  concept:'Additive models',topic:'Watch the gap',
  title:'Must two groups follow the same curve?',
  summary:'Compare predicted pay for two education groups at the same age and year. If both share the same age curve, their gap stays fixed. A gap alone cannot tell us what college caused.',
  prompt:'Switch to Interaction. Does the gap widen from 30 to 60? Then check 2009. Does the more flexible rule make better predictions for both groups?',
  controls:[['Age',25,65,1,30,' years'],['Model',0,1,1,0,'',['Additive','Interaction']]],
  run:function run(age,interaction){
   // Both fits use all five education levels. Compare two at the same year.
   const models=
    /*gam*/[[90.58996352975,7.01436197123,-5.06186804082,0.52975161718,1.16327535968,10.81270929674,23.28400077987,37.88225270357,62.44018480257],[91.29485505144,4.20964911402,-5.27856434878,0.6473929098,1.2031881345,10.70705874891,22.5634845395,37.54332941651,60.71596388978,0.98589993632,5.46196711478,1.98553937727,4.9373060541]]
   // Each row is [workers, additive RMSE, interaction RMSE] from separate
   // fits on 2003–08. Rows are training, all 2009, then five education groups.
   const evaluation=
    /*evaluation*/[[2611,34.85822032063,34.80792480668],[389,37.00773278016,36.82761084472],[37,23.63050234981,23.0822677399],[125,36.33007761785,36.1415734361],[73,31.62835782649,30.92114871089],[90,35.52952477251,35.57286668191],[64,50.07517251504,50.14277440015]]
   const b=models[interaction],year=2006
   function predict(a){
    const t=(a-40)/10
    const base=b[0]+b[1]*t+b[2]*t*t+b[3]*t**3+b[4]*(year-2006)
    return [1,3].map(k=>base+b[4+k]+(interaction?b[8+k]*t:0))
   }
   const pair=predict(age),gap=pair[1]-pair[0]
   const curve=Array.from({length:41},(_,i)=>[i+25,...predict(i+25)])
   const slope=interaction?b[11]-b[9]:0
   return {pair,gap,slope,year,curve,evaluation,baseGap:b[7]-b[5],t:(age-40)/10,
    bars:[['High school',pair[0]],['College',pair[1]],['Gap',gap]],
    result:'At age '+age+', the predicted gap is $'+gap.toFixed(1)+'k. '+(interaction?'Each additional decade changes the gap by about $'+Math.round(slope*1000).toLocaleString('en-US')+'.':'Every age gets the same gap by design.')}
  },
  idea:'Think of a shared age curve printed on a transparent sheet. Adding a fixed education effect slides the sheet up or down. To let the gap widen with age, also let the group change the slope. Here both fits use the same 3,000 rows and hold the prediction year at 2006.',
  terms:[['Generalized additive model (GAM)','Combine separate functions of different inputs. For a numeric outcome with an identity link, these effects add directly to the predicted mean.'],['Interaction','An effect that depends on another input. Here the model includes age times education indicators.']],
  derive:['Use a cubic for age, a linear year term and indicators for education. Include an intercept and leave one education category as the reference. All weights are fitted together.',
   'At the same age and year, subtract the high school prediction from the college prediction. In the additive fit, the shared age and year effects cancel. Only the difference in education offsets remains.',
   'With interactions, add the difference in age slopes multiplied by decades from 40. This model allows a changing gap. Check held-out predictions before deciding that extra flexibility helps.'],
  deeper:['What about binary outcomes?', 'With a logistic GAM the additive sum gives log odds. A fixed gap on that scale implies a constant odds ratio, but the probability gap can change with age. Smooth GAMs can estimate one component at a time by fitting partial residuals, often centering each effect for identifiability.'],
  pitfall:'The groups differ in ways beyond age, schooling and year. The fitted gap is an association. It cannot tell us the effect of sending a specific person to college. Crossing into ages with little group overlap also makes comparisons fragile.',
  edit:'Set year to 2009. The predictions both change. Why does the gap at age 40 stay the same within each model?',
  quiz:['In the additive dollar model, why is the gap constant?', 'The sample groups have identical ages.','The age curve is shared.','Neither prediction uses age.',1,'Both predictions include the very same function of age, so subtraction removes it.'],
  hints:['The model imposes this structure even if the groups differ.','','Each prediction bends with age.'],
  interview:['How would you decide whether to add an interaction?', 'Identify a plausible mechanism, inspect residuals by group and age, and check overlap. Compare both pipelines on the same validation folds and examine subgroup errors. If many interactions were searched, reserve a separate final test.'],
  companion:['isl-interactions','Explore interacting advertising channels →'],related:'logistic-regression'
 }
 ]
}
