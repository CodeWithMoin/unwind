// Only the original examples render as HTML here. The Code tab uses the sandbox.
window.lessonCharts=({blue,red,green,ink,fmt,label,line,svg,headline,key})=>{
const pct=p=>fmt(100*p)+'%'
const row=(title,data)=>`<div class="classPair"><span>${title}</span><b>${data}</b></div>`
const dot=(x,y,c,r=4,s='#fffdf7')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="1.5"/>`
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const trace=shape=>`<g class="mathTrace">${shape}</g>`
const table=(labels,rows)=>`<table class="wages"><thead><tr>${labels.map(t=>`<th>${t}</th>`).join('')}</tr></thead>
 <tbody>${rows.map(([t,...cells])=>`<tr><th>${t}</th>${cells.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`
const colored=(text,c)=>`<span style="color:${c}">${text}</span>`
const thick='stroke-width="2.4"'
function split(out,[i,degree],step,frame,selection){
 const {a,b,c,dots,held,fits}=out
 const exploring=step<0
 const selected=(selection??(out.focus+1))-1
 const index=exploring||!dots[selected][2+i]?selected:out.hidden
 const [hp,actual]=dots[index]
 const training=!!dots[index][2+i]
 const t=(hp-100)/50
 const prediction=a+b*t+c*t*t
 const role=training?'Train':'Validate'
 const x=h=>36+1.6*(h-45),y=v=>159-3.1*v
 const grid=[0,15,30,45].map(t=>line(36,y(t),342,y(t))+label(17,y(t)+4,t)).join('')+
  [50,100,150,200].map(t=>label(x(t),179,t)).join('')+label(190,200,'Horsepower · mpg on vertical axis')
 const fit=seq(93,j=>{
   const h=46+2*j,t=(h-100)/50
   return x(h)+' '+y(a+b*t+c*t*t)
 }).join(' L')
 const points=dots.map(([h,v,...flags],j)=>{
  const training=flags[i]
  if(step===0&&!training)return ''
  const t=(h-100)/50
  const gap=step===2&&!training?line(x(h),y(v),x(h),y(a+t*b+c*t*t),red):''
  const shape=training?dot(x(h),y(v),blue,4.5):`<rect x="${x(h)-4}" y="${y(v)-4}" width="8" height="8" fill="${red}" stroke="#fffdf7"/>`
  return `<g class="autoSample" data-role="${training?'Train':'Validate'}" ${exploring?'data-probe="'+(j+1)+'"':''}>
    ${gap}${shape}<circle cx="${x(h)}" cy="${y(v)}" r="8" fill="transparent"/></g>`
 }).join('')
 const mark=`<g pointer-events="none">${line(x(hp),y(actual),x(hp),y(prediction),ink,'stroke-width="2" stroke-dasharray="3 2"')}${dot(x(hp),y(actual),'none',8,ink)}${dot(x(hp),y(prediction),ink,3)}</g>`
 const read=`${hp} hp · ${actual} mpg · ${role}`
 const summary=step===0?'196 training cars · 196 cars held back':`Split ${'ABC'[i]} · Validation RMSE ${fmt(Math.sqrt(held),2)} mpg`
 const miss=actual-prediction
 const stage=step===0?'196 train · answers hidden for the other half':step===1?'Read one hidden car':step===2?'Count all validation misses':'196 train · 196 validate'
 return {
  summary,caption:'Auto · '+stage,
  probe:exploring?{name:'Inspect a displayed car by horsepower',min:1,max:20,value:index+1,description:read}:undefined,
  body:(step===0?headline('Training RMSE',fmt(Math.sqrt(fits),2)+' mpg'):headline('Validation RMSE',fmt(Math.sqrt(held),2)+' mpg'))+
   svg(step===0?summary:summary+'. '+hp+' hp, predicted '+fmt(prediction,2)+', recorded '+actual+' mpg.',
    grid+`<path class="sweep" d="M${fit}" stroke="${ink}" stroke-width="2" pathLength="1" fill="none"/>`+
    points+(step===0?'':trace(mark)),207)+
   key(colored('● Train',blue)+(step===0?' · 10 of 196 shown':'　'+colored('■ Validate',red)+'　·　10 shown per half'))+
   (step===0?'':row('Training RMSE',fmt(Math.sqrt(fits),2)+' mpg'))+
   (exploring?`<div class="probeText carRole">Inspect a car · <b>${read}</b><br>Prediction ${fmt(prediction,2)} mpg · ${training?'used to fit':'used to score'}</div>`:
   step===0?key('Validation answers stay hidden until the fit is fixed.'):row('Validation MSE',fmt(held,2)+' mpg²')),
  detail:['Only blue cars determine this fit. The orange validation answers are hidden in this view.',
    `The ring marks a ${hp} hp car. The fit predicts ${fmt(prediction,2)} mpg. The record says ${actual} mpg.`,
    'The vertical gaps show the misses for the visible validation cars. The calculation includes all 196.'][step],
  math:[
   `Split ${'ABC'[i]} · 392 = 196 + 196. The training fit gives ${fmt(a,3)} − ${fmt(-b,3)}x${degree===2?' + '+fmt(c,3)+'x²':''}.`,
   `${actual} − ${fmt(prediction,3)} ≈ ${fmt(miss,3)} mpg. Squaring contributes ${fmt(miss*miss,3)} mpg².`,
   `${fmt(held*196,2)} / 196 ≈ ${fmt(held,2)} mpg². Its square root is ${fmt(Math.sqrt(held),2)} mpg.`
  ],
  evidence:step===0?null:['Compare the split errors',row('Training MSE',fmt(fits,2)+' mpg²')+row('Validation MSE',fmt(held,2)+' mpg²')+
    '<p>RMSE is the square root of the average squared miss. That puts the number back in miles per gallon.</p>'+
    row('Horsepower',hp)+row('Prediction',fmt(prediction,2)+' mpg')+
    row('Actual',actual+' mpg')+row('Signed miss',fmt(miss,2)+' mpg')+
    '<p>The same 20 cars stay visible to make the changes easy to follow. The fit uses all 196 training cars, and the validation score uses all 196 held back.</p>']
 }
}
function leave(out,[index,degree],step,frame,change=1){
 const {hp,actual,full,refit,omitted,corrected,residual,mse}=out
 const x=v=>35+5.94*v
 const grid=seq(6,i=>line(x(i*10),28,x(i*10),169)+label(x(i*10),186,i*10)).join('')+label(185,205,'Miles per gallon')
 const target=[0,1].map(i=>line(x(actual),55+i*76,x(actual),82+i*76,ink,'stroke-dasharray="4 3" stroke-width="1.5"')).join('')+
   label(Math.max(43,Math.min(316,x(actual))),18,'Actual '+actual,ink,13)
 function rail(i,title,v,c){
  const y=60+i*76
  const band=step===i?trace(`<rect x="4" y="${y-29}" width="352" height="62" rx="5" fill="#ecebe1"/>`):''
  return band+label(93,y-10,title,c,13)+line(35,y+8,332,y+8)+line(x(v),y+8,x(actual),y+8,c,thick)+
    dot(x(v),y+8,c,5)+dot(x(actual),y+8,'none',5,ink)+label(263,y-10,'Guess '+fmt(v,3)+' mpg',c,14)
 }
 const summary=`${hp} hp · Predicted ${fmt(refit.prediction,2)} mpg without it`
 const revised=out.changes[change+5]
 const adjusted=fmt(actual+change,1)
 const delta=revised-full.prediction
 const signed=n=>(n>0?'+':'')+fmt(n,4)
 const scenario=`If the record were ${adjusted} mpg`
 const trial=`<div class="probeText tryMileage">
  <b>${scenario}</b><br>With this car · ${fmt(revised,3)} mpg (${signed(delta)})<br>
  Without it · ${fmt(refit.prediction,3)} mpg (unchanged)</div>`
 const compare=step===2?trace(label(180,102,'Shortcut and refit agree',green,13)):''
 return {
  caption:'Auto · '+hp+' horsepower',summary,
  probe:step===-1?{name:'Try a hypothetical mileage change',min:-5,max:5,value:change,description:scenario+', the first prediction would change by '+signed(delta)+' mpg. The other would stay fixed.'}:undefined,
  body:headline('Recorded mileage',actual+' mpg')+
   svg(summary+'. Prediction with the car '+fmt(full.prediction,3)+' mpg.',
    grid+rail(0,'Trained with this car',full.prediction,blue)+rail(1,'Trained without it',refit.prediction,red)+target+compare,213)+
   key('● Prediction　○ Recorded mpg　·　Bar = size of miss')+
   row('Absolute miss · with → without',fmt(Math.abs(residual),3)+' → '+fmt(Math.abs(omitted),3)+' mpg')+
   key(index===0&&degree===1?'The straight line falls too steeply at 230 hp. Try the curve on the same car.':
    'The second fit never sees the mileage of this car.')+
   (step===-1?trial:row('Leverage',fmt(full.leverage,5))),
  math:[
   `Original residual = ${actual} − ${fmt(full.prediction,4)} ≈ ${fmt(residual,4)} mpg.`,
   `Direct refit · ${actual} − ${fmt(refit.prediction,4)} ≈ ${fmt(omitted,4)} mpg.`,
   `${fmt(residual,4)} / (1 − ${fmt(full.leverage,5)}) ≈ ${fmt(corrected,4)} mpg. Across all omissions, MSE ≈ ${fmt(mse,3)} mpg².`
  ],
  evidence:['How much can one reading change the fit?',
    `<p>For this car, adding 1 mpg to the record raises the full prediction by ${fmt(full.leverage,5)} mpg. This sensitivity is its leverage. The second fit ignores the changed record. The original errors above use ${actual} mpg.</p>`+table(['Term','392 cars','391 cars'],['a','b','c'].slice(0,degree+1).map(s=>[s,fmt(full[s],4),fmt(refit[s],4)]))+
   '<p>Use x = (horsepower − 100) / 50 and predict a + bx'+(degree===2?' + cx²':'')+'. The overall MSE comes from 392 separate refits.</p>']
 }
}
function folds(out,[choice,k],step,frame,selected){
 const {rounds,cars,wrong,apparent}=out
 const n=rounds.length
 const turn=step===0||step===1?0:frame
 const r=rounds[turn],first=r.votes[0]
 const picked=(step<0&&r.votes.find(v=>v.id+1===selected))||first
 const focus=step===1||step===-1
 const car=picked.id
 const weight=cars[car][0]
 const yn=n=>n?'Yes':'No'
 const decision=`Car ${car+1} · ${weight} lb · Guess ${yn(picked.guess)}, actual ${yn(cars[car][1])}`
 const votes=picked.nearest.map(i=>[i+1,cars[i][0],Math.abs(cars[i][0]-weight),yn(cars[i][1])])
 const count=`Yes votes for 25+ mpg · ${picked.yes} of ${k}`
 const voters=votes.map(([id,,distance,vote])=>`<span>Car ${id} · ${distance} lb away · ${vote}</span>`).join('')
 const roundGuide=`<div class="roundGuide">Hide ${r.test.length===1?'car':'cars'} ${r.test.map(id=>id+1).join(', ')}. Only the ${r.train.length} blue cars can vote.</div>`
 const visible=step===2||step===3||turn===n-1
 const tested=rounds.slice(0,turn+1)
 const mistakes=tested.reduce((s,t)=>s+t.misses,0)
 const total=tested.length*r.test.length
 const dots=cars.map(([weight,answer],i)=>{
  const x=37+(i%6)*57,y=28+Math.floor(i/6)*54
  const vote=r.votes.find(v=>v.id===i)
  const ring=focus&&picked.nearest.includes(i)?dot(x,y,'none',18,green):
   focus&&i===car?dot(x,y,'none',17,ink):''
  const mark=step===0||!vote?'':label(x+21,y+3,vote.wrong?'×':'✓',vote.wrong?red:green,16)
  return `<g class="foldCar" ${step<0?'data-probe="'+(i+1)+'"':''}>`+
   dot(x,y,vote?red:blue,13)+label(x,y+4,i+1,'white',13)+label(x,y+30,weight,ink,12)+ring+mark+
   `<rect x="${x-24}" y="${y-20}" width="48" height="52" fill="transparent"/></g>`
 }).join('')
 const countBars=rounds.map((part,i)=>{
  const dx=324/n,x=18+dx*i,h=part.misses/part.test.length*36
  const shown=i<=turn||visible
  return `<rect x="${x+3}" y="145" width="${dx-6}" height="36" fill="#efeee5"/>`+
    (shown?`<rect x="${x+3}" y="${181-h}" width="${dx-6}" height="${h}" fill="${i===turn?red:blue}"/>`:'')+
    label(x+dx/2,198,i+1)+label(x+dx/2,139,shown?part.misses:'·',ink,13)
 }).join('')
 const summary=`${r.train.length} train · ${r.test.length} hidden · ${k} ${k===1?'voter':'voters'} per car`
 const arithmetic=(turn?tested.map(t=>t.misses).join(' + ')+' = ':'')+mistakes+' wrong out of '+total
 const scores=visible?`${wrong}/12 wrong · ${pct(wrong/12)}`:`${mistakes}/${total} wrong so far`
 return {
  caption:'Auto · '+k+(k===1?' voter':' voters')+' per car',summary,
  probe:step<0?{name:'Inspect a car in its held-out round',min:1,max:12,value:car+1,description:decision+'. '+count}:undefined,
  body:`<div class="round"><b>Round ${turn+1} of ${n}</b><span>${scores}</span></div>`+
    (step<0?roundGuide:'')+
    svg(summary+'. Held out IDs '+r.test.map(i=>i+1).join(', ')+'.',
     dots+(step===0?trace(line(19,115,342,115,red,thick)):countBars+label(180,217,'Mistakes by round'))+
      (step===2?trace(line(19,184,342,184,green,thick)):''),step===0?122:224)+
    key(colored('● Train '+r.train.length,blue)+'　'+colored('● Hide '+r.test.length,red)+'　·　Weights in lb')+
    (step===0?'':key(arithmetic))+
    (focus?`<div class="probeText voterTrace"><b>${decision}</b><br>Green rings · ${count}${step<0?`<div class="nearVotes">${voters}</div>`:''}</div>`:
      step===0?'':row('Mistakes when cars can vote for themselves',apparent+' of 12')),
  detail:!visible?summary+'. Round '+(turn+1)+' has '+r.misses+' incorrect. The next round hides a different group.':undefined,
  math:[
   `Round 1 hides cars ${rounds[0].test.map(i=>i+1).join(', ')}. That leaves ${rounds[0].train.length} cars to vote.`,
   `Car ${first.id+1} weighs ${cars[first.id][0]} lb. Green rings mark voters ${first.nearest.map(i=>i+1).join(', ')}. ${first.yes} of ${k} vote yes. The recorded answer is ${cars[first.id][1]?'yes':'no'}.`,
   `(${rounds.map(t=>t.misses).join(' + ')}) / 12 = ${pct(wrong/12)} error.`
  ],
  evidence:step===0?null:['Check the voters and training score',
    '<p>Closest training cars to car '+(car+1)+' ('+weight+' lb). Yes means at least 25 mpg.</p>'+
    table(['Voter','Weight','Gap (lb)','Vote'],votes)+
    '<p>Round '+(turn+1)+' · Only blue cars vote. Orange cars have to wait for their answers to be checked.</p>'+table(['Car','Voters','Guess','Actual'],r.votes.map(v=>[v.id+1,v.nearest.map(i=>i+1).join(', '),v.guess?'Yes':'No',cars[v.id][1]?'Yes':'No']))+
    row('Mistakes using all 12 cars to train and score',apparent+' of 12')+
    (k===1?'<p>With one voter, each car can pick itself at distance zero. That perfect score disappears when we hide its answer.</p>':'<p>When the same cars train and score the rule, each gets to vote for itself. Judge the rule on the held-out cars.</p>')]
 }
}
folds.seek=(out,number)=>out.rounds.findIndex(r=>r.test.includes(number-1))
folds.playback={label:'validation round',last:out=>out.rounds.length-1,delay:1700}
function sampling(out,[n,draw],step,frame){
 const {ids,counts,distinct,prob,absent}=out
 const picks=step<0?frame:n
 const done=picks===n
 const visible=ids.slice(0,picks)
 const seen=new Set(visible)
 const last=visible.at(-1)
 const repeat=ids.map((id,i)=>ids.indexOf(id)!==i)
 const cols=Math.min(10,n),rows=Math.ceil(n/cols)
 const x=i=>180+((i%cols)-(cols-1)/2)*31
 const y=i=>35+Math.floor(i/cols)*30
 const offset=45+rows*30
 const source=counts.map((_,i)=>{
  const missing=done&&!seen.has(i+1)
  const picked=step<0&&last===i+1
  const ring=picked||(step===0&&i===0)||(step===2&&missing)
  return `<g class="originalRow">${dot(x(i),y(i),missing?'none':ink,12,missing?'#73736a':ink)}
   ${label(x(i),y(i)+4,i+1,missing?ink:'white',12)}${ring?dot(x(i),y(i),'none',14,green):''}</g>`
 }).join('')
 const selected=ids.map((id,i)=>{
  const cy=y(i)+offset
  if(i>=picks)return dot(x(i),cy,'none',12,'#d1cfc4')
  const c=repeat[i]?red:blue
  const moving=step<0&&i===picks-1
  const from=`--fromX:${x(id-1)-x(i)}px;--fromY:${y(id-1)-cy}px`
  return `<g class="drawnRow${moving?' newCopy':''}" style="${from}">
   ${dot(x(i),cy,c,12,c)}${label(x(i),cy+4,id,'white',12)}
   ${step===1&&repeat[i]?trace(dot(x(i),cy,'none',14,green)):''}</g>`
 }).join('')
 const original=label(180,13,done?'Original rows · hollow means missing':'Original rows · all can be picked again',ink,13)
 const again=label(180,57+rows*30,picks?'Pick '+picks+' of '+n+' · copy row '+last+(repeat[picks-1]?' again':''):'Start with an empty sample',ink,13)
 const summary=`${seen.size} distinct · ${n-seen.size} missing · ${picks} of ${n} picks`
 const soFar=n*(1-(1-1/n)**picks)
 const peak=Math.max(...prob),w=315/n
 const dist=seq(n,i=>{
  const x=31+w*i,h=prob[i+1]*65/peak
  return `<rect x="${x+1}" y="${77-h}" width="${w-2}" height="${h}" fill="${i+1===distinct?red:blue}"/>`+
   (n<=12||i===0||i===n-1||(i+1)%5===0?label(x+w/2,95,i+1):'')
 }).join('')
 return {
  caption:'Bootstrap · sample '+'ABC'[draw],summary,
  detail:done?undefined:!picks?'Pick one of the original rows at random. Every row has the same chance.':
    `Row ${last} ${repeat[picks-1]?'came up again. The distinct count stays at':'is new to this sample. The distinct count rises to'} ${seen.size}. All ${n} rows can still be picked.`,
  body:headline('Distinct rows so far',seen.size+' of '+n)+
    svg(summary+'. Drawn IDs '+visible.join(', '),original+source+again+selected,67+60*rows)+
    key(colored('● First copy',blue)+'　'+colored('● Extra copy',red))+
    row('Average after '+picks+(picks===1?' pick':' picks'),fmt(soFar,2))+row('Missing so far',n-seen.size),
  math:[
   `Chance to miss row 1 on one draw = ${n-1}/${n} ≈ ${pct(1-1/n)}. Row 1 appears ${counts[0]} ${counts[0]===1?'time':'times'} here.`,
   `Chance of no copies = (${n-1}/${n}) raised to ${n} ≈ ${pct(absent/n)}. Red dots mark extra copies of any row.`,
   `Expected missing ≈ ${fmt(absent,2)}. Expected distinct ≈ ${fmt(n-absent,2)}. This sample has ${distinct}.`
  ],
  evidence:!done?null:['How likely is this count?',svg('Distribution of distinct row counts',dist+line(31,77,346,77)+label(188,114,'Number of distinct rows'),123)+
    `<p>Bar height is proportional to probability. The red bar is ${distinct} distinct rows, with probability ${pct(prob[distinct])}. The chance of seeing all ${n} is ${prob[n]<.0001?'below 0.01%':fmt(100*prob[n],2)+'%'}.</p>`]
 }
}
sampling.playback={label:'bootstrap pick',last:out=>out.ids.length,delay:n=>Math.max(350,Math.min(1050,7000/n))}
function varianceCurve({vx,vy,cov,share}){
 const variance=a=>a*a*vx+(1-a)**2*vy+2*a*(1-a)*cov
 const x=a=>39+a*303,y=v=>160-119*(v-.8)/.6
 const curve=seq(101,i=>x(i/100)+' '+y(variance(i/100))).join(' L')
 const grid=[.8,1,1.2,1.4].map(v=>line(39,y(v),342,y(v))+label(18,y(v)+4,v)).join('')+
  [0,.25,.5,.75,1].map(v=>label(x(v),178,pct(v))).join('')+label(189,199,'X share · variance on vertical axis')
 return svg(`Smallest variance ${fmt(variance(share),4)} at ${pct(share)} X.`,
  grid+`<path class="sweep" pathLength="1" d="M${curve}" stroke="${blue}" stroke-width="2.4" fill="none"/>`+
  trace(line(x(share),160,x(share),y(variance(share)),red,thick)+dot(x(share),y(variance(share)),red,5))+
  label(183,69,'Minimum at '+pct(share)+' X',red,14),207)+
  key(`All Y · ${fmt(vy,3)}　Best mix · ${fmt(variance(share),3)}　All X · ${fmt(vx,3)}`)+
  row('X and Y shares',pct(share)+' and '+pct(1-share))
}
function uncertainty(out,[size,seed],step,frame,selection){
 const {original,estimates,first,mean,se}=out
 const B=estimates.length, {vx,vy,cov,share}=original
 const bin=v=>Math.floor(v*20)-4
 const counts=Array(18).fill(0)
 for(const s of estimates)counts[bin(s)]++
 const chosen=step===1?bin(estimates[0]):selection??bin(share)
 const low=20+chosen*5
 const range=`${low}% to under ${low+5}% X`
 const number=counts[chosen]
 const inspect=`${number.toLocaleString('en-US')} of ${B.toLocaleString('en-US')} estimates · ${pct(number/B)}`
 const example=estimates.findIndex(v=>bin(v)===chosen)
 const sampleRead=example===-1?'No resample here. Pick a taller bar.':
  `Resample ${(example+1).toLocaleString('en-US')} gave ${fmt(100*estimates[example],3)}% X.`
 const firstBin=bin(estimates[0])
 const max=Math.max(...counts)
 const x=v=>37+302*(v-.2)/.9,y=v=>152-113*v/max
 const grid=[0,Math.floor(max/2),max].map(t=>label(17,y(t)+4,t)+line(37,y(t),339,y(t))).join('')+
   [.2,.4,.6,.8,1].map(t=>label(x(t),171,pct(t))).join('')+label(189,193,'X share · number of estimates on vertical axis')
 const bars=counts.map((v,i)=>{
  const left=x(.2+i*.05)+1,width=302/18-2
  const active=(step===-1||step===1)&&i===chosen
  return `<g class="shareBin" ${step<0?'data-probe="'+i+'"':''}>
   <rect x="${left}" y="37" width="${width}" height="115" fill="${active?'#e1f2eb':'transparent'}"/>
   <rect class="estimatesBar" x="${left}" width="${width}" y="${y(v)}" height="${152-y(v)}" fill="${active?green:blue}"/>
   ${active?label(left+width/2,31,'▼',ink,11):''}</g>`
 }).join('')
 const lineAt=(v,c)=>line(x(v),35,x(v),152,c,thick+' pointer-events="none"')
 const band=line(x(mean-se),19,x(mean+se),19,green,thick)+[-1,1].map(t=>line(x(mean+t*se),13,x(mean+t*se),25,green,thick)).join('')
 const overlay=step===1?trace(lineAt(estimates[0],green)+dot(x(estimates[0]),28,green,5)):trace(band+line(x(mean),12,x(mean),26,green,thick))
 const summary=`${B.toLocaleString('en-US')} estimates · SE ${fmt(se*100,2)} percentage points`
 return {
  caption:'Portfolio · 100 simulated pairs',summary,
  probe:step<0?{name:'Inspect an X share range',min:0,max:17,value:chosen,description:range+'. '+inspect}:undefined,
  body:headline('Original X share',pct(share))+(step===0?varianceCurve(original):
    (step<0?`<p class="bootLabel">X shares from ${B.toLocaleString('en-US')} resamples · 100 pairs each</p>`:'')+
    svg(summary+'. Mean share '+pct(mean)+'. '+(step===-1||step===1?range+' '+inspect:''),grid+bars+lineAt(share,red)+overlay,204)+
    key(colored('━ Original',red)+(step===1?'　'+colored('━ First resample',green):'　'+colored('↔ Mean ± one SE',green)))+
    row('Standard error',fmt(se*100,2)+' percentage points')+
    row('Bootstrap mean',pct(mean))+
    (step===-1||step===1?`<div class="probeText binCount"><b>${range}</b><br>${inspect}${step<0?`<p class="binExample">${sampleRead}</p><button class="firstDraw" data-probe="${firstBin}" aria-pressed="${chosen===firstBin}">Find the first resample · ${pct(estimates[0])} X</button>`:''}</div>`:
      key('One standard error around the mean spans '+pct(mean-se)+' to '+pct(mean+se)+'.'))),
  math:[
   `Vₓ ≈ ${fmt(vx,3)}, Vᵧ ≈ ${fmt(vy,3)}, C ≈ ${fmt(cov,3)}. The slope of variance is 2a(Vₓ + Vᵧ − 2C) − 2(Vᵧ − C).`,
   `Original share ≈ ${fmt(vy-cov,4)} / ${fmt(vx+vy-2*cov,4)} ≈ ${pct(share)}. The first resample uses ${new Set(first).size} distinct pairs and gives ${pct(estimates[0])}.`,
   `Mean ≈ ${fmt(mean,4)}. SE = √(${fmt(se*se*(B-1),4)} / ${B-1}) ≈ ${fmt(se,4)}, or ${fmt(se*100,2)} percentage points.`
  ],
  evidence:step===0?null:['Follow the first resample',`<p>The first ten of 100 row IDs are ${first.slice(0,10).join(', ')}. Each ID supplies both X and Y. This sample contributes one estimate of ${pct(estimates[0])} to the histogram.</p>`+
   `<p>Each bin spans five percentage points. An unconstrained estimate can exceed 100%. The standard error measures typical variation around the resampled mean. The span of one standard error on each side describes spread without specifying a confidence level.</p>`]
 }
}
split.question=({},[i,degree],run)=>{
 const index=(i+1)%3
 const {fits,held}=run(index,degree)
 const easier=held<fits
 return {
  prompt:`Keep the ${degree===1?'line':'curve'} and use split ${'ABC'[index]}. Will validation error be lower than training error?`,
  values:[index,degree],correct:easier?0:1,
  why:`Validation RMSE is ${fmt(Math.sqrt(held),2)} mpg versus ${fmt(Math.sqrt(fits),2)} mpg in training. ${easier?'These unseen cars happened to be easier to predict.':'The held-out cars have larger errors on average.'} Different splits give different estimates.`
 }
}
leave.question=({hp,omitted},[i,degree],run)=>{
 const next=3-degree
 const after=run(i,next)
 const smaller=Math.abs(after.omitted)<Math.abs(omitted)
 return {
  prompt:`Hide the same ${hp} hp car. Does switching to the ${next===1?'line':'curve'} reduce its absolute miss?`,
  values:[i,next],correct:smaller?0:1,
  why:`The absolute miss goes from ${fmt(Math.abs(omitted),3)} to ${fmt(Math.abs(after.omitted),3)} mpg. Both fits leave out this car. Compare all 392 omissions before picking a model.`
 }
}
folds.keepSelection=true
folds.question=({rounds,wrong},[choice,k],run)=>{
 const next=k===3?1:3
 const after=run(choice,next)
 const changes=rounds.flatMap((r,j)=>r.votes.map((v,i)=>Number(v.wrong)-Number(after.rounds[j].votes[i].wrong)))
 const fixes=changes.filter(c=>c>0).length,losses=changes.filter(c=>c<0).length
 return {
  prompt:`Keep the same ${rounds.length} folds. Will going from ${k} to ${next} ${next===1?'voter':'voters'} reduce mistakes overall? A tie counts as no.`,
  values:[choice,next],correct:after.wrong<wrong?0:1,
  why:`Across all rounds, ${wrong} − ${fixes} corrected + ${losses} new = ${after.wrong} wrong out of 12. These cars helped compare settings. Use fresh cars for a final test.`
 }
}
sampling.question=({},[n,i],run)=>{
 const draw=(i+1)%3
 const {distinct,counts}=run(n,draw)
 const missing=counts.flatMap((count,i)=>count?[]:[i+1])
 return {
  prompt:`With ${n} picks in sample ${'ABC'[draw]}, will every row appear at least once?`,
  values:[n,draw],correct:distinct===n?0:1,
  why:`After all ${n} picks we have ${distinct} distinct ${distinct===1?'row':'rows'}. `+(missing.length?
   `Missing IDs are ${missing.join(', ')}. Each repeat uses a pick that could have gone to a missing row.`:
   'Every ID came up once by chance. Sampling with replacement allows repeats without requiring them.')
 }
}
uncertainty.question=({se,estimates},[i,seed],run)=>{
 const size=i===3?1:3
 const after=run(size,seed)
 const count=n=>n.toLocaleString('en-US')
 return {
  prompt:`Keep seed ${'ABC'[seed]}. In this run, does the estimated standard error fall when we go from ${count(estimates.length)} to ${count(after.estimates.length)} resamples?`,
  values:[size,seed],correct:after.se<se?0:1,
  why:`The spread moves from ${fmt(se*100,4)} to ${fmt(after.se*100,4)} percentage points. More resamples make our estimate of the spread steadier. They add no new observations to the 100 original pairs.`
 }
}
return {
 'validation-split':[split,'',['Yes','No']],
 'leave-one-out':[leave,'',['Yes','No']],
 'cross-validation':[folds,'',['Yes','No']],
 'bootstrap-sampling':[sampling,'',['Yes','No']],
 'bootstrap-uncertainty':[uncertainty,'',['Yes','No']]
}
}
