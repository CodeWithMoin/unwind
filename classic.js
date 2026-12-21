const $=id=>document.getElementById(id),def=ML.labs[lab],supervised=['regression','classification','trees','descent'].includes(lab)
const first=Object.keys(def.methods)[0],plots=$('chart')
let current,probe=null,model,points,activeCase=null,side='before',picked=0,extra=[],oldNumbers=''
const plotTool=()=>$('edit').querySelector(':checked').value
function setTool(value){
 $('edit').querySelector('input[value="'+value+'"]').checked=true
}
function saveLab(){return {current,probe,activeCase,side,extra,picked,message:$('message').textContent,edit:plotTool()}}
function restoreLab(s){({current,probe,activeCase,side,extra,picked}=s);rebuild();setTool(s.edit);$('message').textContent=s.message}
function applyStory(opt){load(opt)}
function load(opt={},which=null,view='before'){
 current={method:first,shape:lab==='regression'?1:lab==='classification'?2:0,noise:10,showTest:false,params:{},seed:47,...opt}
 activeCase=which;side=view;extra=[];probe=null;picked=0;oldNumbers='';rebuild()
}
function closeCase(){
 activeCase=null;$('comparebox').hidden=true
 if(location.hash.startsWith('#fix-'))history.replaceState(null,'',location.pathname+location.search+'#try-'+current.method)
}
function runCase(id,key){
 const opt=fixes[id][key]
 load({...opt,showTest:supervised},id,key)
}
function rebuild(){
 const m=current.method,meta=def.methods[m]
 if($('compareGroups'))$('compareGroups').hidden=m!=='kmeans'
 const option=$('method').querySelector('input[value="'+m+'"]')
 if(option)option.checked=true
 const intro=$('intuition')
 intro.replaceChildren()
 if(option&&lab!=='regression'&&lab!=='clustering'){
  const heading=document.createElement('strong')
  heading.textContent=meta.name+'. '
  intro.append(heading)
 }
 intro.append(lesson.methods[m].simple)
 $('detailsLink').href='#read-'+m
 $('symptomLink').href=window.unwindLink('debug.html#'+m)
 $('startFix').href='#fix-'+m
 document.querySelectorAll('#shapes button').forEach((b,i)=>b.setAttribute('aria-pressed',i===current.shape))
 $('controls').replaceChildren()
 const ctrl=[...meta.controls,{key:'noise',label:'Data noise',min:0,max:45,value:10,step:1}]
 for(const {key,label,min,max,value,step} of ctrl){
  const row=document.createElement('div');row.className='rangeRow'
  row.innerHTML='<label for="param-'+key+'">'+label+'<output></output></label><input id="param-'+key+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'">'
  const slider=row.lastChild,number=row.querySelector('output')
  slider.value=number.textContent=key==='noise'?current.noise:current.params[key]??value
  const fill=()=>slider.style.setProperty('--level',(slider.valueAsNumber-min)/(max-min)*100+'%')
  fill()
  slider.oninput=()=>{
   fill()
   closeCase();number.textContent=slider.value
   if(key==='noise')current.noise=+slider.value
   else current.params={...current.params,[key]:+slider.value}
   compute(label+' → '+slider.value)
  }
  $('controls').append(row)
 }
 $('showTest').checked=current.showTest
 $('comparebox').hidden=!activeCase
 if(activeCase){
  const pair=fixes[activeCase],title=lesson.methods[activeCase].debug.symptom
  $('problem').textContent=title
  $('change').textContent=side==='before'?lesson.methods[activeCase].debug.why:pair.change
  for(const v of ['before','after']){
   $(v).setAttribute('aria-pressed',v===side)
   $(v).onclick=()=>runCase(activeCase,v)
  }
  const summaries=['before','after'].map(v=>{
   const {method,shape,noise,params}=pair[v],d=ML.data(lab,shape,noise),m=ML.fit(lab,method,d.train,params)
   const values=ML.metrics(m,d.test)
   return lab==='descent'?values[1]:values[0]
  })
  $('delta').textContent=summaries[0][0]+' · '+summaries[0][1]+' → '+summaries[1][1]+' on the same data'+(activeCase==='kmeans'?'. Compare which dots changed group.':'')
 }
 setTool('probe')
 compute()
}
function startHint(){
 const hint={
  regression:'One dot is an input x and its answer y. Pick a spot to read the model’s prediction. Guide me uses real cars.',
  classification:'Each dot has two measurements. Its symbol gives the true class. Inspect a shaded region to check the prediction.',
  trees:'Each dot has two measurements. Inspect a region, then follow its questions in the tree below.',
  clustering:'The axes give each dot’s position. Try Moons and see which neighbors the model puts together.',
  pca:'Each dot has two measurements. Rotate the line and watch how much of their spread survives.',
  descent:'The line guesses y from x. Move Steps by one and watch the squared error change.'
 }
 return hint[lab]
}
function compute(reason=''){
 points=ML.data(lab,current.shape,current.noise,current.seed)
 points.train.push(...extra)
 model=ML.fit(lab,current.method,points.train,current.params)
 const a=ML.metrics(model),b=ML.metrics(model,points.test)
 if(lab==='descent')b[1]=['Test MSE',(points.test.reduce((s,p)=>s+(model.predict(p.x,p.y)-p.y)**2,0)/points.test.length).toFixed(4)]
 const rows=lab==='descent'?[a[1],b[1]]:supervised?[a[0],b[0],a[1],b[1]]:a
 $('metricsGrid').innerHTML=rows.map(([label,v])=>'<div><small>'+label+'</small><strong>'+v+'</strong></div>').join('')
 $('sampleCount').textContent=points.train.length+(supervised?' train · '+points.test.length+' test':' points')+' · seed '+current.seed
 $('undo').disabled=!extra.length
 const indicator=rows[supervised?1:0]
 const delta=reason&&oldNumbers&&oldNumbers!==indicator[1]?oldNumbers+' → ':''
 $('quickValue').textContent=indicator[0]+' '+delta+indicator[1]
 $('message').textContent=reason?reason+'. '+indicator[0]+' '+delta+indicator[1]+'.':startHint()
 window.refreshFolds?.()
 oldNumbers=indicator[1]
 draw()
}
function draw(){if(window.drawChapter?.())return;detailsForPoint();Plots.draw(plots,{...current,model,...points,probe,story:document.body.classList.contains('isStory'),probeLabel:true,dotsOnly:!!window.walkDots,overlay:window.walkPaint})}
function experiment(p){
 if(document.body.classList.contains('isStory'))return
 const tool=plotTool()
 if(tool==='probe'){
  probe=p;draw();const result=model.predict(p.x,p.y)
  $('message').textContent='At ('+p.x.toFixed(2)+', '+p.y.toFixed(2)+') · '+(lab==='clustering'?result<0?'Noise':'Group '+(result+1):lab==='pca'?'Position on axis '+result.toFixed(3):['regression','descent'].includes(lab)?'Predicted height '+result.toFixed(3):'Class '+(result>=.5?'B':'A')+' · B score '+result.toFixed(3))
 }else if(extra.length<64){
  closeCase();extra.push({...p,c:tool==='b'?1:0});probe=null;compute('Added a training point')
 }else $('message').textContent='64 points added. Undo one or reset to keep exploring.'
}
plots.onclick=e=>{
 if(window.walkPaint||document.body.classList.contains('isStory'))return
 const p=Plots.coords(plots,e.offsetX,e.offsetY,true)
 if(Math.abs(p.x)>1.05||Math.abs(p.y)>1.05)return
 experiment(Plots.coords(plots,e.offsetX,e.offsetY))
}
plots.onkeydown=e=>{
 if(document.body.classList.contains('isStory'))return
 if(window.walkPaint){window.walkKey(e);return}
 const p=probe||{x:0,y:0}
 if(e.key.startsWith('Arrow')){
 e.preventDefault();probe={x:Math.max(-.99,Math.min(.99,p.x+.05*((e.key==='ArrowRight')-(e.key==='ArrowLeft')))),y:Math.max(-.99,Math.min(.99,p.y+.05*((e.key==='ArrowUp')-(e.key==='ArrowDown'))))}
 draw();$('message').textContent='Position '+probe.x.toFixed(2)+', '+probe.y.toFixed(2)+'. Press Enter to use the selected tool.'
 }
 if(e.key==='Enter')experiment(p)
}
$('method').onchange=e=>{
 const tool=plotTool()
 closeCase()
 current.method=e.target.value
 history.replaceState(null,'','#try-'+current.method)
 current.params={}
 rebuild()
 setTool(tool)
}
def.shapes.forEach((name,i)=>{
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>{closeCase();current.shape=i;extra=[];probe=null;rebuild()};$('shapes').appendChild(b)
})
$('edit').onchange=()=>{
 const task=plotTool()==='probe'?'inspect the prediction':'add a training dot'
 $('message').textContent='Click the chart to '+task+'. With a keyboard, focus the chart, move with arrows and press Enter.'
 probe=null;draw()
}
$('showTest').onchange=e=>{current.showTest=e.target.checked;draw()}
$('undo').onclick=()=>{extra.pop();compute('Removed a point')}
$('shuffle').onclick=()=>{
 const hadAdded=extra.length>0
 closeCase();current.seed=(current.seed+1)>>>0;extra=[];probe=null
 compute(hadAdded?'Regenerated the dataset and cleared added points':'Regenerated the dataset')
}
$('clearCase').onclick=()=>{closeCase();$('message').textContent='Keep experimenting with these settings, or reset the lab.'}
$('reset').onclick=()=>{window.exitStory();history.replaceState(null,'',location.pathname+location.search);load()}
function hashAction(){
 if(window.walkPaint&&!location.hash.startsWith('#guide'))window.endWalk(false,false)
 if(location.hash.startsWith('#lab-')){window.exitStory?.();restoreShare();return}
 const hash=location.hash.slice(1),[action,id]=hash.split('-')
 if(Object.hasOwn(def.methods,id)&&(action==='try'||action==='fix')){
  window.exitStory?.()
  if(action==='fix')runCase(id,'before')
  else load({method:id,shape:id==='linear'?1:id==='logistic'?2:0})
  window.scrollTo(0,0)
 }
}
document.querySelectorAll('a[href^="#try-"],a[href^="#fix-"]').forEach(a=>a.onclick=e=>{if(a.hash===location.hash){e.preventDefault();hashAction()}})
window.addEventListener('hashchange',hashAction)
load();hashAction()
new ResizeObserver(draw).observe(plots)
function positionSummary(){
 $('inspector').style.setProperty('--toolbar-space',$('toolbar').getBoundingClientRect().height+'px')
}
positionSummary()
new ResizeObserver(positionSummary).observe($('toolbar'))
$('showResults').onclick=()=>{
 $('results').focus({preventScroll:true})
 $('results').scrollIntoView({block:'center'})
}

function snapshots(){
 document.querySelectorAll('#shapes button').forEach((b,i)=>{
  const mini=document.createElement('canvas')
  mini.width=189;mini.height=93;mini.setAttribute('aria-hidden','true')
  const c=mini.getContext('2d'),sample=ML.data(lab,i,10).train
  c.scale(1.5,1.5);c.globalAlpha=.83
  for(const p of sample){
   c.fillStyle=(lab==='trees'||lab==='classification')&&p.c?'#c54629':'#2659a0'
   c.beginPath();c.arc(63+(lab==='regression'||lab==='descent'?49:31)*p.x,31-29*p.y,1.95,0,Math.PI*2);c.fill()
  }
  b.prepend(mini)
 })
}
function detailsForPoint(){
 if(lab!=='trees')return
 const p=probe||{x:.31,y:-.27}
 let root=model.roots[0],rows=''
 const f=v=>v.toFixed(3)
 while(root.feature){
  const dir=p[root.feature]<=root.cut
  rows+=`<li><b>${root.feature} ≤ ${f(root.cut)}?</b><span>${dir?'Yes · left':'No · right'}</span></li>`
  root=dir?root.left:root.right
 }
 const score=model.predict(p.x,p.y)
 $('treeTrace').innerHTML=`<h3>Why did the model choose ${score>=.5?'B':'A'}?</h3><p>${probe?'Your point':'Example point'} · x = ${f(p.x)}, y = ${f(p.y)}. Each question narrows the region containing the point. Select a different position in the plot to trace another path.</p>
 <div class="branch"><ol>${rows}<li><b>Leaf</b> ${model.method==='boosting'?'Logit adjustment before scaling':'Share of class B'} · ${f(root.value)}</li></ol>
 <div><span class="eyebrow">Final class B score</span><div class="readout">${f(score)}</div><p>${model.method==='forest'?'The path shows the first tree. The final score averages all '+model.roots.length+' trees.':model.method==='boosting'?'This is the first tree. The model adds scaled adjustments from all '+model.roots.length+' trees to the initial log odds and applies a sigmoid.':'The model chooses B at 0.5 or above. This leaf fraction can be unreliable when the leaf has few points.'}</p></div></div><small>Thresholds are rounded here. The model compares the full values.</small>`
}
function shareState(){
 const s=current,q=new URLSearchParams({m:s.method,d:s.shape,n:s.noise,s:s.seed,t:+s.showTest})
 for(const [key,v] of Object.entries(model.params))q.set(key,v)
 if(extra.length)q.set('pts',extra.map(({x,y,c})=>[x,y,c].join(',')).join(';'))
 if(probe)q.set('at',[probe.x,probe.y].join(','))
 return '#lab-'+q.toString()
}
function restoreShare(){
 try{
 const q=new URLSearchParams(location.hash.slice(5)),method=q.get('m')
 if(!Object.hasOwn(def.methods,method))throw Error()
 const n=(key,min,max,integer=false)=>{
  const x=+q.get(key)
  if(!q.has(key)||!Number.isFinite(x)||x<min||x>max||integer&&!Number.isInteger(x))throw Error()
  return x
 }
 const params={}
 for(const c of def.methods[method].controls)params[c.key]=n(c.key,c.min,c.max,Number.isInteger(c.step))
 const decode=s=>{
  const [x,y,c=0]=s.split(',').map(Number)
  if(!(Math.abs(x)<=1&&Math.abs(y)<=1&&[0,1].includes(c)))throw Error()
  return {x,y,c}
 }
 const added=q.has('pts')?q.get('pts').split(';').slice(0,64).map(decode):[]
 const spot=q.has('at')?decode(q.get('at')):null
 load({method,params,noise:n('n',0,45,true),shape:n('d',0,2,true),seed:n('s',0,4294967295,true),showTest:!!n('t',0,1,true)})
 extra=added;probe=spot;compute();$('message').textContent='Saved experiment restored. Change a setting to try a different fit.'
 }catch{load();$('message').textContent='This link has invalid settings. Showing the default experiment.'}
}
$('share').onclick=async()=>{
 history.replaceState(null,'',shareState())
 $('message').textContent='Your settings are in the address bar. Copy the link to reopen this experiment.'
 try{await navigator.clipboard.writeText(location.href);$('message').textContent=location.protocol==='file:'?'Local link copied. It works on this device while the folder stays in place.':'Experiment link copied, including the data seed, added points and model settings.'}catch{}
}
snapshots()

