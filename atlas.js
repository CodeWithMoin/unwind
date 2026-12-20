const $=id=>document.getElementById(id)
if(typeof vectorData==='undefined'||typeof constellation==='undefined'){
 $('experiment').inert=true
 $('recording').disabled=$('reset').disabled=true
 $('walkStart').disabled=true
 $('report').textContent='Could not load the word map. Keep glove.js and cloud.js with this page and reload.'
 $('message').textContent='You can still read the lesson below.'
}else{
const buf=atob(vectorData),bytes=new Uint8Array(buf.length)
for(let i=0;i<bytes.length;i++)bytes[i]=buf.charCodeAt(i)
const vectors=new Float32Array(bytes.buffer)
const ix=t=>words.indexOf(t.trim().toLowerCase()),vec=i=>vectors.subarray(i*100,i*100+100)
const norm=v=>Math.sqrt(v.reduce((t,x)=>t+x*x,0)),sizes=words.map((_,i)=>norm(vec(i)))
function cosine(v,i,n=norm(v)){
 let d=0;for(let k=0;k<100;k++)d+=vectors[i*100+k]*v[k]
 return Math.min(1,Math.max(-1,d/(n*sizes[i])))
}
function rank(v,skip){
 const n=norm(v)
 return words.map((word,i)=>({word,i,s:cosine(v,i,n)})).filter(r=>!skip.includes(r.i)).sort((a,b)=>b.s-a.s).slice(0,6)
}
function arithmetic(terms){
 const [start,subtract,add]=terms.map(word=>vec(ix(word)))
 return Array.from(start,(x,k)=>x-subtract[k]+add[k])
}
const chart=$('atlas')
const cloud=constellation(chart,xyz,words,{select:i=>{
 if(walk){if(walk.step===0)walkAction(words[i]);return}
 if(!document.body.classList.contains('isStory'))go(state.compare?{word:state.word,compare:words[i]}:{word:words[i]})
},rotate:turnFeedback})
let state,spin=false,world=false,results,ids,ready=false
const fmt=x=>Math.abs(x)<.0005?'0.000':x.toFixed(3)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const xkeys=['word','against','leftTerm','subtract','add']
function setSpin(on){
 spin=on&&!reduced.matches;cloud.spin(spin);$('spin').setAttribute('aria-pressed',spin);$('spin').textContent=spin?'Stop orbit':'Orbit'
}
function fly(full=false,instant=false){
 world=full;cloud.focus(ids,full,!!state.compare,instant,{arithmetic:!!state.math,guided:!!walk})
 if(walk?.step===2){walk.oblique=false;$('mapChoices').firstChild.textContent='Turn the map'}
 $('all').setAttribute('aria-pressed',full)
 $('near').setAttribute('aria-pressed',!full)
}
function saveLab(){return {state,world,spin,cam:cloud.snapshot(),inputs:xkeys.map(id=>$(id).value),error:$('fail').textContent}}
function restoreLab(s){
 go(s.state,false);fly(s.world);cloud.restore(s.cam);setSpin(s.spin)
 xkeys.forEach((id,i)=>$(id).value=s.inputs[i])
 $('fail').textContent=s.error
 $('storyVector').hidden=true
}
function applyStory(opt){
 go(opt,false);setSpin(true)
 const showVector=opt.word==='ocean'&&!opt.compare
 $('storyVector').hidden=!showVector
 if(showVector)$('storyBars').replaceChildren(...$('values').cloneNode(true).children)
}
window.pauseVisuals=paused=>setSpin(!paused)
function mapReport(text){
 $('report').textContent=text
 $('report').title=text
}
function go(opt,link=true){
 const active=document.activeElement
 const list=active.parentElement?.id
 const position=['ranking','presets'].includes(list)?[...active.parentElement.children].indexOf(active):-1
 const math=opt.math,compare=opt.compare,query=opt.word??'moon'
 const keys=math||[query,...(compare!==undefined?[compare]:[])]
 const bad=keys.findIndex(w=>ix(w)<0)
 if(bad>=0){
  const input=$(xkeys[(math?2:0)+bad])
  $('fail').textContent=keys[bad]?'“'+keys[bad]+'” is outside this collection. Try moon, sea or music.':'Enter a word in each field.'
  input.focus({preventScroll:true});input.select()
  return
 }
 state=opt;setSpin(false)
 const indexes=keys.map(ix),a=indexes[0]
 const v=math?arithmetic(math):vec(a)
 results=rank(v,math?indexes:[a])
 ids=compare?indexes:math?results.map(o=>o.i):[a,...results.map(o=>o.i)]
 const answer=words[ids[0]]
 $('word').value=query;$('against').value=compare||'sea'
 ;(math||['paris','france','italy']).forEach((w,i)=>$(xkeys[i+2]).value=w)
 $('calcbox').hidden=!math;$('baseWord').hidden=!!math;$('pairbox').hidden=!compare
 $('fail').textContent=''
 const pair=compare?cosine(v,indexes[1]):0
 const mode=math?'math':compare?'pair':'solo'
 for(const id of ['solo','pair','math'])$(id).setAttribute('aria-pressed',mode===id)
 $('near').textContent=math?'Matches':compare?'Word pair':'Neighbors'
 $('vecname').textContent=math?'Result':query
 $('resultTitle').textContent=math?'Closest to result':'Closest to '+query
 const match=compare?query+' ↔ '+compare+' · '+fmt(pair):query+' → '+results[0].word+' · '+fmt(results[0].s)
 mapReport(math?math[0]+' − '+math[1]+' + '+math[2]+' ≈ '+answer:walk?match:'Similarity · '+match)
 $('values').replaceChildren()
 const max=Math.max(...Array.from(v,Math.abs))
 v.forEach((x,i)=>{
  const b=document.createElement('i')
  b.style.cssText='height:'+Math.max(1,Math.abs(x)/max*50)+'%;background:'+(x>0?'#2659a0;bottom:50%':'#c54629;top:50%')+';left:'+i+'%'
  b.title='Number '+(i+1)+' of 100 · '+fmt(x)
  $('values').append(b)
 })
 $('comparison').hidden=!compare
 if(compare)$('comparison').textContent=match
 $('ranking').replaceChildren()
 for(const r of results){
  const b=document.createElement('button')
  b.innerHTML='<span>'+r.word+'</span><i><u style="width:'+Math.max(r.s,0)*100+'%"></u></i><output>'+fmt(r.s)+'</output>'
  b.onclick=()=>go(compare?{word:query,compare:r.word}:{word:r.word})
  b.title=compare?'Compare with '+r.word:'Explore '+r.word
  if(compare===r.word)b.setAttribute('aria-current','true')
  $('ranking').append(b)
 }
 const note=math?'The red word scores highest against the result of the calculation. The three words you entered are excluded.':compare?'Select a dot or a word in the list to compare it with '+query+'. The line joins the pair. Its length on screen changes as you rotate the map.':'Each dot is a word. Follow a line from the red word to one of its closest matches. Select a dot to explore it.'
 $('message').textContent=note
 const examples=math?[['paris','france','italy'],['king','man','woman'],['walked','walk','play']]:compare?[['sea','ocean'],['ocean','guitar'],['tennis','badminton']]:['moon','music','apple','badminton','ocean']
 $('presets').replaceChildren()
 for(const e of examples){
  const b=document.createElement('button')
  b.textContent=math?e[0]+' − '+e[1]+' + '+e[2]:compare?e.join(' · '):e
  b.onclick=()=>go(math?{math:e}:compare?{word:e[0],compare:e[1]}:{word:e})
  $('presets').append(b)
 }
 if(position>=0)$(list).children[position]?.focus({preventScroll:true})
 fly(!!opt.world,!ready);ready=true
 if(link)history.replaceState(null,'','#'+(math?'sum/':'words/')+keys.join('/'))
}
function inputSubmit(e){
 e.preventDefault()
 const val=id=>$(id).value.toLowerCase().trim()
 go(state.math?{math:xkeys.slice(2).map(val)}:{word:val('word'),compare:state.compare?val('against'):undefined})
}
$('finder').onsubmit=inputSubmit
for(const id of xkeys){
 const input=$(id),list=$('options')
 input.onfocus=()=>{input.select();options()}
 input.oninput=()=>{$('fail').textContent='';options()}
 function options(){
  const q=input.value.toLowerCase().trim()
  const s=words.filter(w=>w.startsWith(q)).sort((a,b)=>a.length-b.length).slice(0,12)
  list.replaceChildren(...s.map(w=>new Option(w,w)))
 }
}
$('solo').onclick=()=>go({word:state.word||words[ids[0]]})
$('pair').onclick=()=>go({word:state.word||words[ids[0]],compare:state.compare||results[state.math?1:0].word})
$('math').onclick=()=>go({math:state.math||['paris','france','italy']})
$('moreZoom').onclick=()=>cloud.zoom(1.45)
$('lessZoom').onclick=()=>cloud.zoom(1/1.45)
$('all').onclick=()=>fly(true)
$('near').onclick=()=>fly(false)
$('spin').onclick=()=>{setSpin(!spin);if(spin)turnFeedback()}
function motionPreference(){
 $('spin').hidden=reduced.matches
 if(reduced.matches)setSpin(false)
}
motionPreference()
reduced.addEventListener('change',motionPreference)
// The guide uses the explorer's full vectors and camera. Restore the original
// URL and unfinished searches when the reader exits.
let walk=null
const walkRoute=()=>location.hash.match(/^#guide(?:-([1-4]))?$/)
const walkURL=hash=>history.replaceState(null,'',location.href.split('#')[0]+hash)
const walkSteps=[
 ['One dot, one word','Pick a word or tap a dot. The lines connect the red word to words used in similar ways.', ['moon','music','badminton']],
 ['Which word fits?','“I’m learning to play the <em>piano</em>.” Which word could replace <em>piano</em> here? Pick your guess.', ['ocean','guitar']],
 ['Do they get closer?','Turn the map or drag it. Watch the line between <em>piano</em> and <em>guitar</em>. Does the score change when the line looks shorter?', ['Turn the map']],
 ['Find a capital','Imagine moving from France to its capital, Paris. Pick a country. Will the same move take you to its capital?', ['Italy','Japan','Australia']]
]
const canvasLabel=chart.getAttribute('aria-label')
const pianoScore=word=>cosine(vec(ix('piano')),ix(word))
function turnFeedback(){
 if(walk?.step!==2||walk.turned)return
 walk.turned=true
 $('mapResponse').innerHTML='Still <b>'+fmt(pianoScore('guitar'))+'</b>.<p>From some angles the dots almost overlap. The score stays the same because it uses the original 100 numbers for each word. Use the score to rank matches.</p>'
}
function walkAction(value,automatic=false){
 const step=walk.step,out=$('mapResponse')
 if(step===2){
  if(world)fly(false)
  setSpin(false)
  walk.oblique=!walk.oblique
  $('mapPrompt').innerHTML='Watch the line between <em>piano</em> and <em>guitar</em>. Does turning the map change their score?'
  $('mapChoices').firstChild.textContent=walk.oblique?'Turn back':'Turn the map'
  cloud.turn(walk.oblique,turnFeedback)
  return
 }
 if(!automatic)walk.choices[step]=value
 for(const b of $('mapChoices').children)b.setAttribute('aria-pressed',b.textContent===value)
 if(step===0){
  go({word:value},false)
  mapReport('Best match · '+results[0].word)
  out.innerHTML='The model learned 100 numbers for <em>'+value+'</em> from the words around it in text.<div id="mapBars" aria-hidden="true"></div><p>Each bar is one number. Together they form the word’s <b>embedding</b>.</p>'
  $('mapBars').replaceChildren(...$('values').cloneNode(true).children)
  if(!reduced.matches)$('mapBars').animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:900,easing:'ease-out'})
 }else if(step===1){
  go({word:'piano',compare:value},false)
  const scores=['guitar','ocean'].map(word=>({word,s:pianoScore(word)})).sort((a,b)=>b.s-a.s)
  out.innerHTML=scores.map(({word,s})=>'<div class="reading">piano ↔ '+word+'<i><u style="width:'+100*Math.max(0,s)+'%"></u></i><span>'+fmt(s)+'</span></div>').join('')+
   '<p>'+(automatic?'':value===scores[0].word?'You got it. ':'Try guitar. ')+'Piano and guitar fit many of the same sentences. Their score is closer to 1, the strongest possible match.</p>'
 }else{
  go({math:['paris','france',value.toLowerCase()]},false)
  const best=results[0]
  const city=best.word[0].toUpperCase()+best.word.slice(1)
  const answer=value==='Australia'?'Australia’s capital is Canberra. It scores '+fmt(cosine(arithmetic(state.math),ix('canberra')))+'. The best match in language can still be the wrong answer.':city+' is the capital of '+value+'. Its numbers match the result best. Try Australia. Does the pattern still work?'
  out.innerHTML='Best match · <em>'+city+'</em> <b>'+fmt(best.s)+'</b><p>'+answer+'</p>'
 }
}
function walkPage(step){
 guideCue.cancel()
 walk.step=step
 walkURL('#guide-'+(step+1))
 const [title,prompt,choices]=walkSteps[step]
 $('mapStep').textContent='Step '+(step+1)+' of '+walkSteps.length
 $('mapTitle').textContent=title
 $('mapPrompt').innerHTML=prompt
 $('mapBack').disabled=step===0
 $('mapNext').textContent=step===walkSteps.length-1?'Finish':'Next'
 $('mapChoices').replaceChildren(...choices.map(value=>{
  const b=document.createElement('button')
  b.textContent=value;b.className='action';b.onclick=()=>walkAction(value)
  return b
 }))
 if(walk.choices[step])walkAction(walk.choices[step])
 else if(step===1){
  go({word:'piano'},false)
  ids=[ix('piano')];fly(false)
  mapReport('piano')
  $('mapResponse').innerHTML='How to read the score<p>We compare all 100 numbers for each word. This score, called <b>cosine similarity</b>, ranges from −1 to 1. Higher means a closer match.</p>'
 }else if(step===2){
  go({word:'piano',compare:'guitar'},false)
  walk.turned=false;walk.oblique=false
  $('mapResponse').innerHTML='Starting score · <b>'+fmt(pianoScore('guitar'))+'</b><p>To place a dot in 3D, the map squeezes 100 numbers into three. That can distort distances even before you turn it.</p>'
 }else{
  go({word:'france',compare:'paris'},false)
  mapReport('France → Paris')
  $('mapResponse').innerHTML='Paris − France + …<p>We subtract and add the 100 numbers one by one. Then we find the best match among the remaining words.</p>'
 }
 if(!walk.choices[step]){
  guideCue.start(()=>{
   if(!walk||walk.step!==step)return
   if(step===1)walkAction('guitar',true)
   else if(step===2)walkAction('Turn the map',true)
   else if(step===3)walkAction('Italy',true)
  },{delay:step===2?1300:1900})
 }
 $('mapTitle').focus({preventScroll:true})
 const target=matchMedia('(max-width:860px) and (max-height:770px)').matches?'experiment':'workbench'
 $(target).scrollIntoView({block:'start'})
}
function endWalk(focus=false){
 if(!walk)return
 guideCue.cancel()
 const saved=walk;walk=null
 if(walkRoute())walkURL(saved.origin)
 $('walkStart').textContent='Guide me'
 $('walkStart').setAttribute('aria-pressed','false')
 document.body.classList.remove('mapWalking')
 $('mapWalk').hidden=true;$('inspector').hidden=false
 chart.setAttribute('aria-label',canvasLabel)
 restoreLab(saved.lab)
 if(focus){$('walkStart').focus();$('workbench').scrollIntoView({block:'start'})}
}
function beginWalk(step=0){
 if(walk){walkPage(step);return}
 window.exitStory?.()
 walk={origin:walkRoute()?'':location.hash,lab:saveLab(),choices:['moon']}
 $('walkStart').textContent='Exit guide'
 $('walkStart').setAttribute('aria-pressed','true')
 document.body.classList.add('mapWalking')
 $('inspector').hidden=true;$('mapWalk').hidden=false
 chart.setAttribute('aria-label','3D word map. Use arrow keys to rotate, plus or minus to zoom. Choose words in the guide.')
 walkPage(step)
}
$('walkStart').onclick=()=>walk?endWalk(true):beginWalk()
$('mapNext').onclick=()=>walk.step===walkSteps.length-1?endWalk(true):walkPage(walk.step+1)
$('mapBack').onclick=()=>walkPage(walk.step-1)
$('mapAgain').onclick=()=>{walk.choices=['moon'];walkPage(0)}
$('recording').addEventListener('click',()=>endWalk(),true)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!document.querySelector('dialog[open]'))endWalk(true)
})
$('reset').onclick=()=>{endWalk();window.exitStory();go({word:'moon'});cloud.restore([...cloud.snapshot().slice(0,4),-.36,.14]);fly(false)}
function deep(){
 const route=walkRoute()
 if(route){beginWalk(+(route[1]||1)-1);return}
 endWalk()
 window.exitStory?.()
 const [key,...terms]=location.hash.slice(1).split('/')
 if(!terms.length||terms.some(w=>ix(w)<0))return
 if(key==='words'||key==='sum')window.scrollTo(0,0)
 if(key==='sum'&&terms.length===3)go({math:terms},false)
 if(key==='words')go({word:terms[0],compare:terms[1]},false)
}
document.querySelector('.checkin a').addEventListener('click',e=>{
 if(e.currentTarget.hash===location.hash){e.preventDefault();deep()}
})
go({word:'moon'},false);deep();addEventListener('hashchange',deep)


Object.assign(window,{saveLab,restoreLab,applyStory})
}
