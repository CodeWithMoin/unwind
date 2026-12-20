// Each guide runs inside its lab, so even the measurements are from the live model.
module.exports = (html,id) => {
 if (html.includes('id="guideMe"')) return html
 const neural = id === 'learning'
 // Reuse the lab's real training clock, epoch snapshots and play/pause controls.
 if(neural)html=html
  .replace(/<label for="rate">Learning rate<\/label><div class="select">.*?<\/div>/,
   `<span id="rateName">Learning rate</span><div class="row count" role="group" aria-labelledby="rateName">
    <button id="slowerRate" aria-label="Decrease learning rate and restart training">−</button>
    <output id="rate" aria-label="Learning rate" style="min-width:5ch;text-align:center;font-variant-numeric:tabular-nums">0.012</output>
    <button id="fasterRate" aria-label="Increase learning rate and restart training">+</button></div>`)
  .replace("$('rate').value=settings.rate",`$('rate').value=settings.rate
 $('slowerRate').disabled=settings.rate<=.002
 $('fasterRate').disabled=settings.rate>=.05`)
  .replace("$('rate').onchange=e=>rebuild({rate:+e.target.value})",`function stepRate(direction){
 const rates=[.002,.005,.012,.02,.05]
 const next=rates[rates.indexOf(settings.rate)+direction]
 if(next)rebuild({rate:next})
}
$('slowerRate').onclick=()=>stepRate(-1)
$('fasterRate').onclick=()=>stepRate(1)`)
  .replace('function setPlay(v){',`let guideTraining=null
function setPlay(v){
 if(!v&&guideTraining){
  if($('speed').value==='5')$('speed').value=guideTraining.speed
  guideTraining=null
 }`)
  .replace("acc+=dt*10*Number($('speed').value)",`const end=guideTraining?.end??200
   if(guideTraining&&matchMedia('(prefers-reduced-motion: reduce)').matches)acc=end-epoch
   acc+=dt*10*Number($('speed').value)`)
  .replace('epoch=Math.min(200,epoch+Math.floor(acc))','epoch=Math.min(end,epoch+Math.floor(acc))')
  .replace('if(epoch===200)setPlay(false)','if(epoch===end)setPlay(false)')
  .replace('  let dirty=false','  const syncGuide=guideTraining?.refresh;let dirty=false')
  .replace('  if(dirty)draw()','  if(dirty){draw();syncGuide?.()}')
 return html.replace('<button id="guided"', '<button id="guideMe" class="pill" aria-expanded="false" aria-controls="walk">Guide me</button><button id="guided"')
  .replace('</header>',`</header>
<div id="walk" hidden role="region" aria-label="Hands-on guide">
 <div id="walkCopy" tabindex="-1" role="group" aria-labelledby="walkPosition walkTitle" aria-describedby="walkPrompt"><span id="walkPosition"></span><h2 id="walkTitle"></h2><p id="walkPrompt"></p></div>
 <div id="walkResult"><div aria-hidden="true" id="walkGauge"><i></i><b></b></div><p id="walkReading"></p></div>
 <div id="walkButtons"><button id="walkAction"></button><button id="walkBack">Back</button><button id="walkNext">Next</button><button id="walkExit" title="Exit and restore my settings">Exit</button></div>
 <div class="sr-only" role="status" id="walkStatus"></div>
</div>`)
  .replace('</style>',()=>style+'</style>')
  .replace('</body>',()=>'<script>;('+walk.toString()+')(('+ (neural?learning:attention).toString() +'))</script></body>')
}
const style=`
#app #guideMe{background:var(--heat);border-color:var(--heat);font-weight:600;color:white}
#app #guideMe:hover{background:#952e19}
#app:not(.story) #guided{background:transparent;color:var(--ink);border-color:#bdb9aa}
#app:not(.story) #guided:hover{background:#ece9df}
#app.story #guideMe,#app.walking #guideMe{display:none}
#app.walking{grid-template-rows:62px auto minmax(0,1fr) 72px;height:max(560px,100dvh)}
#app #walk{display:grid;gap:20px;align-items:center;grid-template-columns:1.3fr 1fr auto;padding:14px var(--pad);background:#fffef9;border-bottom:1px solid #b7b3a6;font-size:14px;line-height:1.4;color:var(--ink);z-index:1}
#app #walkCopy:focus{outline:none}
#app #walkPosition{font:11px/1.3 Menlo,monospace;color:var(--heat);margin-right:12px;letter-spacing:.04em;white-space:nowrap}
#app #walkTitle{font:400 22px/1.1 Georgia,serif;display:inline;letter-spacing:-.025em}
#app #walkPrompt{margin-top:5px;color:#55564d}
#app #walkResult{font-size:13px;color:#274668;font-variant-numeric:tabular-nums;min-height:48px;display:grid;align-content:center}
#app #walkGauge{position:relative;height:5px;margin:4px 0 9px;background:#e4e1d6}
#app #walkGauge i{height:100%;display:block;background:#2659a0}
#app:has(#plot.walkFocus) #walkGauge i{background:#c54629}
#app:has(#plot.walkFocus) #walkGauge b{background:#23241f}
#app #walkGauge b{position:absolute;top:-3px;height:11px;width:2px;background:#b63920}
#app #walkButtons{display:flex;gap:6px;align-items:center}
#app #walk button{border:1px solid #c8c4b7;min-height:36px;padding:6px 12px;font-size:13px}
#app #walk button:disabled{opacity:.48;cursor:default}
#app #walk #walkAction{background:#23241f;border-color:#23241f;color:white;margin-right:10px}
#app #walk #walkAction:hover{background:var(--heat);border-color:var(--heat)}
#app #walk #walkExit{border-color:transparent;text-decoration:underline;text-underline-offset:3px}
#app #walk #walkNext{border-color:#77776e}
#app .walkFocus{outline:2px dashed #b63920;outline-offset:3px}
#app #words .walkFocus{outline-offset:-1px}
#app .walkFocus:focus-visible{outline:2px solid var(--ice)}
#app #plot.walkFocus{outline-offset:-5px}
#app #words .walkFocus span{border-color:var(--heat)}
#app.walking #mix i{opacity:.46}
#app.walking #mix i.walkFocus{opacity:1;outline:1.5px solid var(--ink);outline-offset:2px}
#app #walk button:focus-visible{outline-offset:2px}
@media(min-width:801px) and (max-width:1140px){
 #app #walk{grid-template-columns:1.2fr 1fr auto;gap:16px;padding:10px 20px;font-size:13px}
 #app #walkButtons{display:grid;grid-template-columns:auto auto auto}
 #app #walk button{padding:5px 10px;min-height:33px}
 #app #walk #walkAction{grid-column:1/-1;margin:0}
 #app #walkTitle{font-size:19px}
}
@media(min-width:801px) and (max-height:800px){
 #app.walking{grid-template-rows:52px auto minmax(0,1fr) 60px}
 #app #walk{padding-block:9px}
 #app.walking #views{top:9px}
 #app.walking #picture{top:55px;bottom:76px}
 #app.walking #query{font-size:32px}
 #app.walking #explain{bottom:12px}
 #app.walking #tip{margin-top:4px}
 #app.walking #takeaway{font-size:18px}
 #app.walking aside section{padding-block:11px}
 #app.walking #arch{height:44px}
 #app.walking #chart{height:46px}
 #app.walking #data{margin:9px 0}
 #app.walking #data button{height:62px}
 #app.walking .gap,#app.walking .pickers,#app.walking .route,#app.walking #results{margin-top:8px}
}
@media(min-width:801px) and (max-width:1000px){
 #app #words span{padding:6px 3px;font-size:12px}
 #app #words{left:1%;width:98%;gap:2px}
 #app #words b{font-size:10px}
}
@media(max-width:800px){
 #app.walking{height:auto}#app #walk{padding:10px var(--pad);gap:8px;font-size:13px;grid-template-columns:1fr;position:sticky;top:0}
 #app #walkResult{display:grid;grid-template-columns:minmax(42px,18%) 1fr;gap:13px;align-items:center;font-size:12px;min-height:2.7em}
 #app #walkGauge{margin:0}#app #walkGauge[hidden]+p{grid-column:1/-1}#app #walkTitle{font-size:19px}#app #walkPrompt{margin-top:3px}
 #app #walk button{min-height:37px;padding:5px 9px;font-size:13px}
 #app #walk #walkAction{margin-right:auto}
 #app header .bar{gap:6px}#app #guideMe,#app #guided{font-size:12px;padding:0 10px}
 #app.walking #field{height:clamp(266px,calc(100dvh - var(--walkHeight,165px) - 131px),610px)}
 #app.walking :is(button,input,select,canvas,textarea){scroll-margin-top:calc(var(--walkHeight,165px) + 10px)}
 #app.walking #picture{top:62px;bottom:110px}
 #app.walking #explain{bottom:14px}
 #app.walking #tip{margin-top:4px}
 #app.walking #views{top:11px}
}
@media(max-height:735px) and (max-width:800px){
 #app.walking header,#app.walking footer{height:52px;flex:none}
 #app.walking #field{height:clamp(266px,calc(100dvh - var(--walkHeight,165px) - 105px),530px)}
 #app.walking #walk{line-height:1.3;gap:6px;padding-block:8px}
 #app.walking #walkTitle{font-size:18px}
 #app.walking #walkPosition{font-size:10px;margin-right:8px}
 #app.walking #views{top:7px}
 #app.walking #views button{height:28px}
 #app.walking #picture{top:46px;bottom:55px}
 #app.walking #query{font-size:26px}
 #app.walking #tip{display:none}
 #app.walking #explain{bottom:9px}
 #app.walking #takeaway{font-size:16px}
 #app.walking #words button{gap:5px;padding-block:6px}
 #app.walking #mix{height:20px;transform:scale(.7)}
 #app.walking #overlay{bottom:8px}
 #app.walking #go{width:36px;height:36px}
}
@media(min-width:801px) and (max-height:650px){
 #app.walking #tip{display:none}
 #app.walking #picture{bottom:56px}
}
@media(max-width:650px){#app header .navlab summary b{display:none}#app header .navlab{padding:0;margin-left:4px;border:0}}
@media(max-width:450px){
 #app header{padding-inline:10px}#app header .logo{gap:3px}#app header .logo>a{gap:5px!important}
 #app header .bar .icon{width:31px}#app #guideMe,#app #guided{padding:0 8px}
}
@media(max-width:379px){#app header .bar{gap:4px}#app #walk{padding:10px}#app #walkButtons{gap:4px}#app #walk button{padding-inline:7px}}
@media(max-width:359px){#app:not(.story) #guided{width:33px;font-size:0;gap:0}}
@media(max-height:530px){#app #walk{position:static}}
@media(max-height:530px) and (min-width:640px){
 #app.walking{height:max(378px,100dvh);grid-template-rows:45px auto minmax(0,1fr) 48px}
 #app.walking #walk{grid-template-columns:1.25fr 1fr auto;gap:12px;padding:5px 12px;font-size:12px;line-height:1.25}
 #app.walking #walkButtons{display:grid;grid-template-columns:auto auto auto;gap:4px}
 #app.walking #walk button{min-height:30px;font-size:12px;padding:4px 7px}
 #app.walking #walk #walkAction{grid-column:1/-1;margin:0}
 #app.walking #walkTitle{font-size:17px}
 #app.walking #walkPosition{font-size:10px;margin-right:7px}
 #app.walking #walkPrompt{margin-top:2px}
 #app.walking #walkResult{font-size:12px;display:block}
 #app.walking #views{top:4px}
 #app.walking #views button{height:25px}
 #app.walking #picture{top:38px;bottom:39px}
 #app.walking #query{font-size:24px}
 #app.walking #queryLabel{display:none}
 #app.walking #mix{position:absolute;left:100%;top:0;transform-origin:left center;transform:scale(.43);margin:0}
 #app.walking #words button{padding-block:4px;gap:4px}
 #app.walking #words span{padding-block:3px}
 #app.walking #explain{bottom:4px}
 #app.walking #takeaway{font-size:15px}
 #app.walking #go{width:34px;height:34px}
 #app.walking #overlay{bottom:6px}
}
@media(max-height:530px) and (min-width:640px) and (max-width:800px){
 #app.walking{height:auto}
 #app.walking header,#app.walking footer{height:45px}
 #app.walking #field{height:max(196px,calc(100dvh - var(--walkHeight,90px) - 91px))}
}
/* Keep the caption in its own row so a wrapped explanation never touches the scores. */
#app.walking #field:has(#picture){display:grid;grid-template-rows:auto minmax(0,1fr) auto;row-gap:clamp(12px,2.2vh,24px);padding-block:12px 18px}
#app.walking #field:has(#picture) #views{position:static;transform:none;justify-self:center}
#app.walking #field #picture{position:relative;inset:auto;min-width:0;margin-inline:1%}
#app.walking #field #explain{position:static;justify-self:center;overflow-wrap:anywhere}
#app.walking #field #tip{margin-top:6px}
@media(max-width:800px){#app.walking #field #picture{margin-inline:0}}
@media(max-height:650px),(max-width:800px) and (max-height:735px){
 #app.walking #field:has(#picture){padding-block:7px 9px;row-gap:8px}
}
@media(max-height:530px) and (min-width:640px){
 #app.walking #field:has(#picture){padding-block:4px;row-gap:5px}
}
@media(prefers-reduced-motion:reduce){#app #weightbar div,#app #mask:after,#app button{transition:none}}
`

function walk(create) {
 if($('app').inert)return
 const app=$('app'),bar=$('walk'),start=$('guideMe')
 const actions=$('walkAction'),next=$('walkNext'),back=$('walkBack'),out=$('walkReading')
 let lab,idx=0,step,timer,speech,mark,origin=''
 const route=()=>location.hash.match(/^#guide(?:-([1-5]))?$/)
 const pointTo=hash=>history.replaceState(null,'',location.href.split('#')[0]+hash)
 const visible=()=>!bar.hidden
 const layout=new ResizeObserver(entries=>{
  if(!visible())return
  for(const {target} of entries){
   if(target===bar)app.style.setProperty('--walkHeight',Math.ceil(bar.getBoundingClientRect().height)+'px')
   else lab.reflow()
  }
 })
 function refresh(){
  const [reading,value,base]=step.measure()
  if(out.textContent!==reading){
   out.textContent=reading
   clearTimeout(speech)
   speech=setTimeout(()=>{$('walkStatus').textContent=reading},380)
  }
  const gauge=$('walkGauge')
  gauge.hidden=value==null
  gauge.firstElementChild.style.width=(100*(value||0))+'%'
  gauge.lastElementChild.hidden=base==null
  gauge.lastElementChild.style.left=(100*(base||0))+'%'
  const label=step.label?.()||step.action
  if(actions.textContent!==label)actions.textContent=label
  const prompt=step.instruction?.()||step.prompt
  if($('walkPrompt').textContent!==prompt)$('walkPrompt').textContent=prompt
  const target=document.querySelector(step.highlight?.()||step.focus)
  if(mark!==target){
   mark?.classList.remove('walkFocus')
   mark=target
   mark?.classList.add('walkFocus')
  }
 }
 function show(index){
  guideCue.cancel()
  idx=index
  step=lab.steps[index]
  $('walkPosition').textContent='STEP '+(index+1)+' / '+lab.steps.length
  $('walkTitle').textContent=step.title
  $('walkPrompt').textContent=step.prompt
  actions.textContent=step.action
  back.disabled=index===0
  next.textContent=index+1===lab.steps.length?'Finish':'Next'
  next.title=next.textContent==='Finish'?'Keep this view and close the guide':''
  pointTo('#guide-'+(idx+1))
  step.prepare()
  refresh()
  guideCue.start(t=>{
   if(!visible()||idx!==index)return
   if(step.animate)step.animate(t)
   else step.run(refresh)
   refresh()
  },{delay:step.delay||1350,duration:step.animate?1700:0})
  $('walkCopy').focus({preventScroll:true})
  if(app.getBoundingClientRect().top<0)app.scrollIntoView({block:'start'})
 }
 function stop(restore,focus=true){
  if(!visible())return
  guideCue.cancel();lab.pause?.()
  clearInterval(timer);clearTimeout(speech)
  layout.disconnect()
  mark?.classList.remove('walkFocus');mark=null
  app.classList.remove('walking');bar.hidden=true
  start.setAttribute('aria-expanded','false')
  if(route())pointTo(origin)
  if(restore)lab.restore()
  lab.reflow()
  lab=null;step=null
  if(focus)start.focus()
 }
 function openGuide(index=0){
  if(film)$('guided').click()
  if(!visible()){
   lab=create()
   origin=route()?'':location.hash
   bar.hidden=false;app.classList.add('walking')
   start.setAttribute('aria-expanded','true')
   timer=setInterval(refresh,120)
   layout.observe(bar)
   layout.observe($('field'))
  }
  show(Math.min(index,lab.steps.length-1))
  lab.reflow()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&visible())lab.pause?.()})
 for(const type of ['pointerdown','keydown'])app.addEventListener(type,e=>{
  if(visible()&&e.target.closest('#plot,#chart,#latent,#input,#speed,#noise,#timeline'))lab.pause?.()
 },true)
 start.onclick=()=>openGuide()
 app.addEventListener('click',e=>{
  if(visible()&&step.depthChange&&e.target.closest('#more,#less')){
   step.depthChange()
   refresh()
  }
 })
 actions.onclick=()=>{
  step.run(refresh);refresh()
  if($('field').getBoundingClientRect().top<bar.getBoundingClientRect().bottom-1)app.scrollIntoView({block:'start'})
 }
 back.onclick=()=>{if(idx>0)show(idx-1)}
 next.onclick=()=>idx===lab.steps.length-1?stop(false):show(idx+1)
 $('walkExit').onclick=()=>stop(true)
 $('guided').addEventListener('click',()=>stop(true,false),true)
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&visible()&&!document.querySelector('dialog[open],.navlab[open]')){
   event.preventDefault();event.stopPropagation();stop(true)
  }
 },true)
 function followHash(){
  const hash=route()
  if(hash)openGuide(Number(hash[1]||1)-1)
  else if(visible())stop(true,false)
 }
 window.addEventListener('hashchange',followHash)
 followHash()
}

function learning(){
 const original={nn,settings,epoch,probe,goal,playing,speed:$('speed').value}
 const setup=(depth=3,at=136)=>{rebuild({...defaults,depth},false);seek(at)}
 const percent=v=>(100*v).toFixed(1)+'%'
 let ref
 const steps=[
  {
   title:'Guess the color',prompt:'Can the model guess a dot’s color from its position? Watch the line move as it learns.',
   action:'Train model',focus:'#timeline',delay:950,
   instruction(){return epoch?'The background shows the model’s guess. A dot on the wrong color is a mistake.':null},
   prepare(){setup(3,0)},
   label(){return guideTraining?'Pause training':epoch===136?'Rewind':'Train model'},
   run(refresh){
    if(guideTraining){setPlay(false);return}
    if(epoch===136){seek(0);return}
    if(epoch>136||matchMedia('(prefers-reduced-motion: reduce)').matches){seek(136);return}
    guideTraining={end:136,speed:$('speed').value,refresh}
    $('speed').value='5';setPlay(true)
   },
   measure(){
    const a=frame().accuracy;ref=nn.trace[0].accuracy
    if(guideTraining)return ['Training pass '+epoch+' of 136. The model gets '+percent(a)+' of 256 unseen dots right.',a,ref]
    return [epoch?'At epoch '+epoch+' it gets '+percent(a)+' of 256 unseen dots right. It started at '+percent(ref)+'.':'One epoch is one pass through the dots. Before training, '+percent(a)+' of guesses are right.',a,ref]
   }
  },
  {
   title:'Can a line fit?',prompt:'Compare zero and three hidden layers after the same 136 training passes.',
   instruction(){return settings.depth===3?'Look at the gap between the two arms. Switch back to zero layers to compare.':null},
   action:'Use 3 layers',focus:'#more',
   prepare(){setup(0);ref=frame().accuracy},
   // The direct +/− controls normally restart training. Hold the epoch fixed in this comparison.
   depthChange(){seek(136)},
   label(){return settings.depth===3?'Use 0 layers':'Use 3 layers'},
   highlight(){return settings.depth===3?'#less':'#more'},
   run(){setup(settings.depth===3?0:3)},
   measure(){
    const a=frame().accuracy
    if(epoch!==136||settings.shape!==0||settings.noise!==defaults.noise||settings.rate!==defaults.rate)return ['At epoch '+epoch+', '+percent(a)+' correct. Choose “'+this.label()+'” to return to the spiral at epoch 136.',a]
    return [!settings.depth?'The straight line cuts across both arms. It gets '+percent(a)+' of unseen dots right.':settings.depth+' hidden '+(settings.depth===1?'layer gets ':'layers get ')+percent(a)+' right. The straight line got '+percent(ref)+'.',a,ref]
   }
  },
  {
   title:'Inside the network',prompt:'Follow the same dots from their original positions into learned space.',
   instruction(){return goal?'The network uses these new positions to guess the colors. Switch back to see the same dots.':null},
   action:'Learned space',focus:'#latent',
   label(){return goal?'Input space':'Learned space'},
   highlight(){return goal?'#input':'#latent'},
   prepare(){setup()},
   run(){view(1-goal)},
   measure(){const a=frame().accuracy;return [(goal?'The final decision uses a straight line here. ':'These are the original positions. ')+'The score stays at '+percent(a)+'.',a]}
  },
  {
   title:'Where is it unsure?',prompt:'Tap near the line or use the arrow keys on the plot. Look for a 50/50 split.',
   action:'Find boundary',focus:'#plot',
   prepare(){setup()},
   run(){
    if(goal||transition)view(0)
    transition=0;setPlay(false)
    const score=p=>nn.forward(p.x,p.z,frame().w)
    let a=nn.train.find(p=>score(p)<0),b=nn.train.find(p=>score(p)>0)
    if(!a||!b){setup();a=nn.train.find(p=>score(p)<0);b=nn.train.find(p=>score(p)>0)}
    for(let i=0;i<28;i++){
     probe={x:(a.x+b.x)/2,z:(a.z+b.z)/2}
     if(score(probe)<0)a=probe;else b=probe
    }
    draw()
   },
   measure(){
    if(!probe)return ['Blue means class A, red means class B. Choose “Find boundary” to see a tie.']
    const p=sigmoid(nn.forward(probe.x,probe.z,frame().w))
    return ['Class B gets '+percent(p)+'. '+(Math.abs(p-.5)<.05?'The model is nearly undecided.':'The model favors class '+(p>.5?'B.':'A.')),p,.5]
   }
  }
 ]
 return {steps,reflow:resize,pause(){if(guideTraining)setPlay(false)},restore(){
  setPlay(false);nn=original.nn;settings=original.settings;epoch=original.epoch;runId++
  view(original.goal);transition=goal;probe=original.probe;$('speed').value=original.speed
  sync();draw();setPlay(original.playing)
 }}
}
function attention(){
 const original={...state},index=example
 const setup=(changes={})=>patch({...defaults,...changes},false)
 const top=()=>current().att[state.q][best()]
 let ref
 const steps=[
  {
   title:'Which words connect?',prompt:'Follow the lines from “stars”, then “shine”. Each word compares itself with every word.',
   instruction(){return state.q===3&&state.text===defaults.text&&!state.grid?'Follow the thick red line. Now select “stars” to see how the best match changes.':null},
   action:'Select shine',focus:'#words button:nth-child(4)',
   label(){return state.q===3&&state.text===defaults.text?'Select stars':'Select shine'},
   highlight(){return state.text!==defaults.text||state.grid?'#walkAction':state.q===3?'#words button:nth-child(3)':'#words button:nth-child(4)'},
   prepare(){setup({q:2,stage:0})},
   run(){setup({stage:0,q:state.q===3&&state.text===defaults.text?2:3})},
   measure(){return ['The query starts at “'+tokens[state.q]+'”. Its strongest match is “'+tokens[best()]+'” with a score of '+fixed(current().scores[state.q][best()])+'.']}
  },
  {
   title:'Scores to shares',prompt:'Watch softmax turn these scores into shares that add up to 100%.',
   instruction(){return state.stage===1?'A larger score gets a larger share. The shares are called attention weights.':null},
   action:'Weigh',focus:'#stages button:nth-of-type(2)',
   label(){return state.stage===1?'Compare':'Weigh'},
   highlight(){return state.stage===1?'#stages button:first-child':'#stages button:nth-of-type(2)'},
   prepare(){setup({stage:0})},
   run(){patch({stage:state.stage===1?0:1},false)},
   measure(){
    const score=fixed(current().scores[state.q][best()])
    return [state.stage===0?'“'+tokens[best()]+'” scores '+score+'. Its share depends on all the other scores too.':'For “'+tokens[best()]+'”, a score of '+score+' gives '+pct(top())+' of the attention.',state.stage===0?null:top()]
   }
  },
  {
   title:'Sharpen the focus',prompt:'Watch the largest share as temperature falls from 1 to 0.5.',
   instruction(){return state.temp===.5?'At 0.5, score gaps double before softmax. Compare the largest share with its old size.':null},
   action:'Set to 0.5',focus:'#temp',
   label(){return state.temp===.5?'Set to 1':'Set to 0.5'},
   prepare(){setup();ref=top()},
   animate(t){
    const temp=(20-Math.round(t*10))/20
    if(temp!==state.temp)patch({temp,stage:1},false)
   },
   run(){patch({temp:state.temp===.5?1:.5,stage:1},false)},
   measure(){
    const max=Math.max(...current().scores[state.q].filter((_,i)=>!state.mask||i<=state.q))
    ref=1/current().scores[state.q].reduce((sum,x,i)=>sum+(state.mask&&i>state.q?0:Math.exp(x-max)),0)
    return ['“'+tokens[best()]+'” gets '+pct(top())+' at '+fixed(state.temp)+'. '+(state.temp===1?'Will its share rise or fall?':'At temperature 1 it gets '+pct(ref)+'.'),top(),ref]
   }
  },
  {
   title:'Can it look ahead?',prompt:'Head 2 scores words differently. Try blocking words that come after “shine”.',
   instruction(){return state.mask?'The causal mask blocks later words. A word can still use itself and earlier words.':null},
   action:'Mask future',focus:'#mask',
   label(){return state.mask?'Remove mask':'Mask future'},
   prepare(){setup({head:1,target:4});ref=current().att[3][4]},
   run(){patch({mask:!state.mask,stage:1},false)},
   measure(){
    if(state.text!==defaults.text||state.q!==3||state.temp!==1||state.head!==1||state.layer!==1)return ['“'+tokens[state.q]+'” gives “'+tokens[best()]+'” the most weight ('+pct(top())+').',top()]
    const w=current().att[3][4]
    return ['“shine” gives “in” '+pct(w)+'. '+(state.mask?'Before masking, it gave “in” '+pct(ref)+'.':'“in” comes later in the sentence.'),w,ref]
   }
  },
  {
   title:'Mix the values',prompt:'Back on head 1, each word contributes its value times its share.',
   instruction(){return state.stage===2?(state.grid?'Add the numbers in the selected row for one part of the result.':'Add the numbers below the words. Their sum gives the outlined bar above.'):null},
   action:'Mix',focus:'#stages button:nth-of-type(3)',
   label(){return state.stage===2?'Weigh':'Mix'},
   highlight(){return state.stage===2&&!state.grid?'#mix i:nth-child('+(state.dim+1)+')':state.stage===2?'#stages button:nth-of-type(2)':'#stages button:nth-of-type(3)'},
   prepare(){setup()},
   run(){patch({stage:state.stage===2?1:2},false)},
   measure(){
    const h=current(),j=best(),d=state.dim,w=top()
    const v=h.v[j][d]
    return [state.stage===2?'“'+tokens[j]+'” gives '+fixed(w,5)+' × '+fixed(v,5)+' ≈ '+fixed(w*v,3)+'. Total ≈ '+fixed(h.outputs[state.q][d],3)+'.':'“'+tokens[j]+'” has a '+pct(w)+' share. Its value in position '+(d+1)+' is '+fixed(v,3)+'.',state.stage===2?null:w]
   }
  }
 ]
 return {steps,reflow:paint,restore(){state=original;example=index;hover=null;render()}}
}
