(()=>{
if($('recording').disabled)return
const audio=new Audio(),guideBtn=$('recording'),original=guideBtn.innerHTML
let idx=0,playing=false,silent=false,t=0,last=0,active=false,raf,session
const progress=$('segments')
story.forEach(([title],i)=>{
 const b=document.createElement('button')
 b.title=title;b.setAttribute('aria-label',title);b.onclick=()=>jump(i);progress.appendChild(b)
})
function pause(v){
 window.pauseVisuals?.(v);playing=!v;$('toggleAudio').textContent=v?'Play':'Pause'
 if(v)audio.pause()
 else if(!silent)audio.play().catch(e=>{if(e.name!=='AbortError')silent=true})
 last=performance.now()
}
function jump(i){
 if(i>=story.length){mode(false);return}
 idx=i;t=0;silent=false;audio.pause();audio.src=clips[i]
 Array.from(progress.children).forEach((b,j)=>j===idx?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'))
 $('recTitle').textContent=(idx+1)+' / '+story.length+'   '+story[i][0]
 $('captionText').textContent=story[i][1]
 $('skipAudio').textContent=i===story.length-1?'Finish':'Next'
 applyStory(story[i][2]);window.storyFrame?.(i,0);pause(false)
}
function tick(now){
 if(!active)return
 if(playing){
  if(!silent&&!audio.ended)t=audio.currentTime
  else t+=Math.min(.1,(now-last)*.001)
  const duration=audio.duration||story[idx][1].length/15
  window.storyFrame?.(idx,Math.min(1,t/duration))
  Array.from(progress.children).forEach((el,n)=>el.style.setProperty('--p',(n===idx?Math.min(100,100*t/duration):n<idx?100:0)+'%'))
  if(t>duration+.55)jump(idx+1)
 }
 last=now
 if(active)raf=requestAnimationFrame(tick)
}
function mode(on){
 if(active===on)return
 active=on
 if(on)session=saveLab()
 document.body.classList.toggle('isStory',on)
 for(let name of ['overlayStory','record'])$(name).hidden=!on
 $('inspector').inert=on
 guideBtn.setAttribute('aria-label',on?'Exit story':'Play story')
 guideBtn.innerHTML=on?'Exit story':original
 if(on){document.getElementById('workbench').scrollIntoView({block:'start'});jump(0);raf=requestAnimationFrame(tick)}
 else {cancelAnimationFrame(raf);pause(true);window.storyFrame?.(-1,0);restoreLab(session);if($('record').contains(document.activeElement))guideBtn.focus({preventScroll:true})}
}
guideBtn.onclick=()=>mode(!active)
$('toggleAudio').onclick=()=>pause(playing)
$('skipAudio').onclick=()=>jump(idx+1)
$('prevAudio').onclick=()=>jump(Math.max(0,idx-1))
window.exitStory=()=>mode(false)
document.addEventListener('keydown',e=>{
 if(!active||document.querySelector('dialog[open]'))return
 if(e.key==='Escape')mode(false)
 if(e.target.matches('input,textarea,select,[contenteditable=true]'))return
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();pause(playing)}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault()
  jump(e.key==='ArrowRight'?idx+1:Math.max(0,idx-1))
 }
})
window.addEventListener('hashchange',()=>mode(false))
window.addEventListener('pagehide',()=>mode(false))
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)pause(true)})
})()
