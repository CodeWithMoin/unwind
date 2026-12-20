function constellation(canvas,xyz,words,{cover=false,select,rotate}={}){
 const ctx=canvas.getContext('2d'),tau=Math.PI*2,N=xyz.length
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
 // Dots are the projected vectors. The swatches indicate spatial regions only.
 const palette=['#155489','#185495','#353f73','#915039','#c34023','#dc4d2e','#b5761a','#176b66']
 function sprite(col){
  const img=document.createElement('canvas');img.width=img.height=20
  const c=img.getContext('2d')
  c.fillStyle=col;c.beginPath();c.arc(10,10,9,0,tau);c.fill()
  return img
 }
 const sprites=palette.map(sprite)
 const pts=xyz.map(([x,y,z],i)=>({x,y,z,i,k:(Math.floor((Math.atan2(x,y)+3.15)*1.27+z*2)+8)%8,u:0,v:0,visible:false}))
 const camera=[0,0,0,0,-.36,.14],goal=camera.slice(),velocity=camera.map(()=>0)
 const history=new Map()
 const caption=cover?null:canvas.parentElement.querySelector('#overlayStory')
 const storyBars=cover?null:canvas.parentElement.querySelector('#storyVector')
 let topInset=55,bottomInset=61
 function updateInsets(){
  const story=caption&&!caption.hidden
  topInset=story?(storyBars?.offsetHeight||42)+13:(w<500?52:64)
  bottomInset=story?caption.offsetHeight+16:(w<500?53:70)
  dirty=true
 }
 let w,h,cx,cy,scale,world=true,dirty=true,last=0,priorPaint=0,hover=-1,lines=true,guided=false,hot=[],labels=[],userRotate=cover&&!reduce.matches,drag=false,visible=true
 const guides='earth moon ocean guitar music piano game tennis moon sugar fruit apple mars forest car city king family computer science math football food health dog blue sport basketball school nature volcano software language ocean doctor bank cat tea coffee love train space tennis night flower book painting film london sea river paris cheese ice voice teacher dance planet movie technology education tree lake college dog sky money president radio snow airplane'.split(' ').map(x=>words.indexOf(x)).filter(i=>i>=0)
 let center=words.indexOf('moon'),pairView=null,turning=null
 const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
 function focus(indices,full=false,compare=false,immediate=false,mode={}){
  turning=null
  hot=indices;center=indices[0];world=full;hover=-1
  // Arithmetic ranks each word against the computed vector. Connecting
  // every answer to the top one would suggest a different comparison.
  lines=!mode.arithmetic;guided=mode.guided
  const a=pts[center],b=compare?pts[indices[1]]:a
  const d=compare?length(a,b):indices.slice(1).map(i=>length(a,pts[i])).sort((x,y)=>x-y)[Math.floor((indices.length-1)*.77)]||.25
  for(let j=0;j<3;j++)goal[j]=full?0:(xyz[center][j]+(compare?xyz[indices[1]][j]:xyz[center][j]))*.5
  goal[3]=Math.log(full?1:limit((compare?1.28:.78)/Math.max(d,.04),.79,34))
  if(compare){goal[4]=Math.atan2(b.z-a.z,b.x-a.x);goal[5]=-Math.atan2(b.y-a.y,Math.hypot(b.x-a.x,b.z-a.z))*.3}
  else if(immediate||full){goal[4]=-.36;goal[5]=.14}
  pairView=compare?goal.slice(4):null
  if(immediate||reduce.matches)goal.forEach((v,i)=>{camera[i]=v;velocity[i]=0})
  dirty=true
 }
 // Show the pair from the side, then at an oblique angle. Only the camera
 // turns. The same projected points and the same 100-D score stay in use.
 function turn(oblique,done){
  if(!pairView)return
  const target=[pairView[0]+(oblique?1.31:0),pairView[1]]
  const start=camera.slice(4)
  const change=target.map((angle,i)=>Math.atan2(Math.sin(angle-start[i]),Math.cos(angle-start[i])))
  turning={start,change,now:performance.now(),done}
  advanceTurn(turning.now)
 }
 function advanceTurn(now){
  const {start,change,now:at,done}=turning
  const t=reduce.matches?1:limit((now-at)/950,0,1)
  const blend=t*t*(3-2*t)
  for(let i=0;i<2;i++){
   camera[i+4]=goal[i+4]=start[i]+blend*change[i]
   velocity[i+4]=0
  }
  dirty=true
  if(t===1){turning=null;done?.()}
 }
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight
  const d=Math.min(devicePixelRatio,2);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)
  cx=w*.5;cy=h*(cover?.49:.48);scale=Math.min(w,h)*(cover?.458:.452)
  dirty=true
 }
 function draw(){
  const c=ctx,zoom=Math.exp(camera[3]),k=scale*zoom
  const ay=Math.cos(camera[4]),by=Math.sin(camera[4]),ax=Math.cos(camera[5]),bx=Math.sin(camera[5])
  c.clearRect(0,0,w,h)
  const live=[]
  for(const p of pts){
   const x=p.x-camera[0],y=p.y-camera[1],z=p.z-camera[2],xz=z*ay-x*by
   const depth=(xz*ax+y*bx)*zoom
   p.zv=depth;p.visible=false
   if(depth>2.35||depth< -5)continue
   const f=3.4/(3.4-depth)
   p.u=cx+(x*ay+z*by)*k*f;p.v=cy-(y*ax-xz*bx)*k*f
   if(p.u< -25||p.u>w+25||p.v< -25||p.v>h+25)continue
   p.visible=true;p.f=f
   live.push(p)
  }
  live.sort((a,b)=>a.zv-b.zv)
  const size=limit(Math.min(w,h)/510,.67,1.45)*limit(Math.pow(zoom,.29),1,2.75)
  const dense=limit(2.15/zoom,0,1)
  const focusOnly=guided&&!world
  for(const p of live){
   const radius=size*(1-.35*dense)*p.f*(1.85+.52*(Math.sin(p.i*56)+1))
   const r=cover?radius:Math.min(w<500?5:7,radius)
   c.globalAlpha=limit(.63+.42*p.zv,.18,cover?.97:.84)*(focusOnly?.48:1)
   c.drawImage(sprites[p.k],p.u-r,p.v-r,2*r,2*r)
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over'
  const a=pts[center]
  const pair=!cover&&hot.length===2&&a?.visible&&pts[hot[1]]?.visible?pts[hot[1]]:null
  // Keep incidental labels off the comparison line. Their dots remain visible
  // and can still be inspected directly.
  function crossesPair(x,y,halfWidth,halfHeight){
   if(!pair)return false
   const dx=pair.u-a.u,dy=pair.v-a.v
   if(Math.abs(x-(a.u+pair.u)/2)>Math.abs(dx)/2+halfWidth||
      Math.abs(y-(a.v+pair.v)/2)>Math.abs(dy)/2+halfHeight)return false
   return Math.abs((x-a.u)*dy-(y-a.v)*dx)<=halfWidth*Math.abs(dy)+halfHeight*Math.abs(dx)
  }
  if(lines&&a?.visible)for(const i of hot.slice(1)){
   const b=pts[i];if(!b.visible)continue
   if(pair){
    c.strokeStyle='#fffef9';c.lineWidth=5;c.globalAlpha=.8
    c.beginPath();c.moveTo(a.u,a.v);c.lineTo(b.u,b.v);c.stroke()
   }
   c.strokeStyle='#302e27';c.lineWidth=hot.length===2?1.6:1.1;c.globalAlpha=.72
   c.beginPath();c.moveTo(a.u,a.v);c.lineTo(b.u,b.v);c.stroke()
  }
  c.globalAlpha=1
  labels=[]
  const inView=p=>p.visible&&p.u>=4&&p.u<=w-4&&p.v>=4&&p.v<=h-4
  const order=focusOnly?[...new Set([...hot,hover])]:[...new Set([...hot,hover,...guides,...(cover?[]:live.slice().reverse().filter(p=>p.zv<1).map(p=>p.i))])]
  const maxLabels=cover?(w<460?5:8):limit(Math.round(w*h/33000),9,27)
  for(const i of order){
   if(i===-1||!pts[i]||!inView(pts[i])||labels.length>=maxLabels)continue
   const p=pts[i],sel=i===center,active=hot.includes(i),primary=active||i===hover
   const color=sel?'#b63920':primary?'#2659a0':palette[p.k]
   if(primary){
    c.strokeStyle=color;c.lineWidth=sel?1.6:1
    c.beginPath();c.arc(p.u,p.v,sel?9:6,0,tau);c.stroke()
    c.fillStyle='#fffef9';c.fill()
    c.fillStyle=color;c.beginPath();c.arc(p.u,p.v,sel?5:3,0,tau);c.fill()
   }
   if(!primary&&(p.zv>1.43||p.zv< -1.15))continue
   if(!primary&&crossesPair(p.u,p.v,6,6))continue
   const fontSize=(sel?22:primary?18:cover?16:15)*(w<500?.86:1)
   c.font=(primary?'italic 600 ':'italic ')+fontSize+'px Georgia,serif'
   const txt=words[i],tw=c.measureText(txt).width+14,th=fontSize+10
   let rect=null
   const dy=sel?15:9
   const dirs=[[dy,-th/2],[-tw/2,-dy-th],[-tw-dy,-th/2],[-tw/2,dy]]
   if(primary)dirs.push([dy,-dy-th],[-tw-dy,dy],[dy,dy],[-tw-dy,-dy-th])
   const anchor=sel&&hot.length===2?pts[hot[1]]:a
   if(!cover&&active&&anchor!==p&&anchor?.visible){
    // Keep the word on the far side of its dot, away from its connecting line.
    const dx=p.u-anchor.u,dy=p.v-anchor.v
    const score=([x,y])=>((x+tw/2)*dx+(y+th/2)*dy)/Math.hypot(x+tw/2,y+th/2)
    dirs.sort((d,e)=>score(e)-score(d))
   }
   for(const [x,y] of dirs){
    const l=p.u+x,t=p.v+y,r=l+tw,b=t+th
    if(l<5||r>w-5||t<(cover?9:topInset)||b>h-(cover?40:bottomInset))continue
    if(!primary&&crossesPair(l+tw/2,t+th/2,tw/2+2,th/2+2))continue
    const pad=primary?2:cover?15:18
    if(hot.some(id=>id!==i&&pts[id].visible&&pts[id].u>l-7&&pts[id].u<r+7&&pts[id].v>t-7&&pts[id].v<b+7))continue
    if(labels.some(u=>u.l<r+pad&&u.r>l-pad&&u.t<b+pad&&u.b>t-pad))continue
    if(!cover&&!primary&&labels.some(q=>p.u>=q.l&&p.u<=q.r&&p.v>=q.t&&p.v<=q.b))continue
    rect={l,t,r,b,i};break
   }
   if(!rect)continue
   labels.push(rect)
   if(!primary){
    c.beginPath();c.arc(p.u,p.v,2.8,0,tau);c.fillStyle=color;c.fill()
   }
   const {l,t}=rect
   c.fillStyle=cover?'#f8f6efee':'#fffef9f2'
   c.fillRect(l,t,tw,th)
   c.textBaseline='middle'
   c.fillStyle=primary?color:'#22231f'
   c.fillText(txt,l+7,t+th*.49)
  }
  canvas.style.cursor=drag?'grabbing':hover>=0?'pointer':'grab'
 }
 function loop(now){
  const dt=limit((now-last)/1000,0,.035);last=now
  if(visible){
   if(turning)advanceTurn(now)
   if(!history.size&&userRotate&&!reduce.matches){goal[4]+=dt*(cover?.056:.16);dirty=true}
   for(let i=0;i<6;i++){
    const d=camera[i]-goal[i],freq=(i<4?8:11)*(guided?1.55:1),vel=velocity[i]
    if(Math.abs(d)+Math.abs(vel)>.00001){
     const e=Math.exp(-freq*dt),q=vel+freq*d
     camera[i]=goal[i]+(d+q*dt)*e;velocity[i]=(vel-q*freq*dt)*e
     if(reduce.matches){camera[i]=goal[i];velocity[i]=0}
     dirty=true
    }
   }
   if(dirty&&w&&h&&(!userRotate||drag||now-priorPaint>=32)){draw();dirty=false;priorPaint=now}
  }
  requestAnimationFrame(loop)
 }
 function hit(x,y){
  for(const r of labels)if(x>=r.l&&x<=r.r&&y>=r.t&&y<=r.b)return r.i
  let index=-1,dist=14
  for(const p of pts)if(p.visible){
   const d=Math.hypot(x-p.u,y-p.v)
   if(d<dist){index=p.i;dist=d}
  }return index
 }
 function delta(factor){
  goal[3]=limit(goal[3]+Math.log(factor),Math.log(.5),Math.log(44));dirty=true
 }
 const pinch=()=>{const [a,b]=history.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{
  if(e.button!==0)return
  turning=null
  canvas.setPointerCapture(e.pointerId)
  history.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,time:e.timeStamp,vx:0,vy:0,pressed:cover?-1:hit(e.offsetX,e.offsetY)})
  drag=history.size>1;hover=-1;dirty=true
  for(let i=4;i<6;i++){goal[i]=camera[i];velocity[i]=0}
 }
 canvas.onpointermove=e=>{
  const p=history.get(e.pointerId)
  if(!p){const i=hit(e.offsetX,e.offsetY);if(hover!==i){hover=i;dirty=true}return}
  const pinch0=history.size===2?pinch():0
  if(!drag&&Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<4)return
  drag=true
  const t=Math.max(.004,(e.timeStamp-p.time)/1000),vx=(e.clientX-p.x)*.008,vy=(e.clientY-p.y)*.008
  p.x=e.clientX;p.y=e.clientY;p.time=e.timeStamp
  if(pinch0){delta(Math.max(.05,pinch()/pinch0));return}
  rotate?.()
  p.vx=limit(.65*p.vx+.35*vx/t,-5,5);p.vy=limit(.65*p.vy+.35*vy/t,-4,4)
  goal[4]=camera[4]+=vx;goal[5]=camera[5]+=vy;dirty=true
 }
 function release(e){
  const p=history.get(e.pointerId);if(!p)return
  history.delete(e.pointerId)
  if(!history.size){
   if(!drag&&e.type==='pointerup'){const i=cover?hit(e.offsetX,e.offsetY):p.pressed;if(i>=0)select(i)}
   else if(drag&&!reduce.matches&&e.timeStamp-p.time<90&&e.type==='pointerup'){
    velocity[4]=p.vx;goal[4]+=p.vx*.16;velocity[5]=p.vy;goal[5]+=p.vy*.16
   }
   drag=false;dirty=true
  }
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
 canvas.onpointerleave=()=>{hover=-1;dirty=true}
 if(!cover)canvas.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();delta(Math.exp(-limit(e.deltaY,-130,130)*.0025))},{passive:false})
 canvas.onkeydown=e=>{
  if(!cover&&(e.metaKey||e.ctrlKey||e.altKey))return
  if(e.key.startsWith('Arrow')){
   if(!cover){turning=null;e.stopPropagation();rotate?.()}
   e.preventDefault();goal[4]+=.23*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));goal[5]+=.23*((e.key==='ArrowDown')-(e.key==='ArrowUp'))
  }
  if(['+','=','-'].includes(e.key))delta(e.key==='-'?.8:1.25)
  if(e.key==='Enter'&&cover)select(center)
 }
 new ResizeObserver(()=>{resize();if(!cover)updateInsets()}).observe(canvas)
 if(!cover){
  const observer=new ResizeObserver(updateInsets)
  if(caption)observer.observe(caption)
  if(storyBars)observer.observe(storyBars)
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting}).observe(canvas)
 resize();requestAnimationFrame(loop)
 return {focus,zoom:delta,spin:on=>{userRotate=on;if(on)turning=null},snapshot:()=>[...camera],restore:v=>{goal.forEach((_,i)=>goal[i]=v[i]);dirty=true},turn}
}
