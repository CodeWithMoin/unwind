// One guided action at a time. The learner controls navigation and can take over instantly.
window.guideCue=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let pending
 function cancel(){
  if(!pending)return
  const {frame,cancelled}=pending
  pending=null
  cancelAnimationFrame(frame)
  cancelled?.()
 }
 function start(play,{delay=1200,duration=0,cancelled,except}={}){
  cancel()
  if(reduced.matches||document.hidden)return false
  const task=pending={cancelled,except}
  let first
  function tick(now){
   if(task!==pending)return
   if(document.hidden||reduced.matches||document.querySelector('dialog[open]')){cancel();return}
   first??=now
   const elapsed=now-first-delay
   if(elapsed>=0){
    const t=duration?Math.min(1,elapsed/duration):1
    if(t===1)pending=null
    play(t)
   }
   if(task===pending)task.frame=requestAnimationFrame(tick)
  }
  task.frame=requestAnimationFrame(tick)
  return true
 }
 function interrupt(e){
  if(!pending||pending.except?.contains(e.target))return
  if(e.type==='wheel'&&e.target.id!=='atlas')return
  if(e.type==='keydown'&&['Tab','Shift','Control','Alt','Meta'].includes(e.key))return
  cancel()
 }
 for(const type of ['pointerdown','click','keydown','input','wheel'])document.addEventListener(type,interrupt,{capture:true,passive:true})
 addEventListener('pagehide',cancel)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()})
 reduced.addEventListener('change',cancel)
 return {start,cancel}
})()
