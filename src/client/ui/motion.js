// Narration uses the clip's own clock. Temporary fits never change the learner's lab.
;(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const unit=x=>Math.max(0,Math.min(1,x)),ease=t=>t*t*(3-2*t)
const lerp=(a,b,t)=>a+(b-a)*t
let chapter=-1,frame=-1,source,fit,key
window.storyFrame=(i,t)=>{
 if(i<0){chapter=-1;source=fit=null;return}
 const next=Math.round((reduce.matches?1:t)*180)
 if(i===chapter&&frame===next&&source===model)return
 if(source!==model){fit=null;source=model}
 chapter=i;frame=next;draw()
}
window.drawChapter=()=>{
 if(chapter<0||source!==model)return false
 const i=chapter,t=frame/180,u=ease(unit((t-.11)/.72)),data=points.train
 let m=model,probe=null
 function apply(name,value){
  if(value===model.params[name])return
  if(!fit||key!==value){
   key=value;fit=ML.fit(lab,model.method,data,{...model.params,[name]:value})
  }
  m=fit
 }
 if(lab==='descent'&&i){
  const start=i===2?1:0
  apply('steps',Math.floor(lerp(start,model.params.steps+1,unit((t-.12)/.74)*.999)))
 }
 if(lab==='trees'){
  if(i===1)apply('depth',1+Math.floor(unit((t-.1)/.75)*5.999))
  if(i===3)apply('trees',[1,3,5,9,15,25][Math.floor(unit((t-.1)/.75)*5.999)])
 }
 if(lab==='pca'&&(i===1||i===2))apply('angle',Math.round(lerp(i===1?45:90,model.params.angle,u)))
 if(lab==='classification'){
  if(i<2)probe={x:lerp(-.8,.8,u),y:lerp(-.22,.22,u)}
  else if(i===2){
   apply('k',1+2*Math.floor(unit((t-.15)/.63)*3.999))
   probe={x:.39,y:.09}
  }
  else{
   const miss=points.test.filter(q=>+(m.predict(q.x,q.y)>=.5)!==q.c)
   probe=miss[Math.floor(u*Math.min(3,miss.length-.01))]
  }
 }
 if(lab==='clustering'&&i===3){
  const dots=data.filter((q,j)=>model.labels[j]===0).sort((a,b)=>a.x-b.x)
  probe=dots[Math.round(u*(dots.length-1))]
 }
 function highlight(c,p){
  const {X,Y}=p,ink='#23241f',red='#b63920',blue='#2659a0'
  function line(x,y,a,b,col=ink,width=2,dash=[]){
   c.beginPath();c.setLineDash(dash);c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=width;c.strokeStyle=col;c.stroke();c.setLineDash([])
  }
  function ring(x,y,col=ink,r=7){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.lineWidth=5;c.strokeStyle='#fffef9';c.stroke()
   c.strokeStyle=col;c.lineWidth=2.4;c.stroke()
  }
  function tag(x,y,label,col=ink){
   c.font='500 '+(p.w<480?12:15)+'px Helvetica Neue,Arial,sans-serif'
   const w=c.measureText(label).width+22,h=31
   const {left:a,top:b}=Plots.callout(p,x,y,w,h)
   line(x,y,a+w/2,b+h/2,col,1.2,[3,4])
   c.beginPath();c.roundRect(a,b,w,h,5);c.fillStyle=col;c.fill()
   c.fillStyle='white';c.textAlign='center';c.textBaseline='middle';c.fillText(label,a+w/2,b+h/2+1)
  }
  if(lab==='regression'&&i===0){
   const x=X(.38),y=Y(m.predict(.38)),v=lerp(Y(-1),y,ease(unit((t-.24)/.37)))
   line(x,Y(-1),x,v,red,2,[5,4]);ring(x,v,red)
   if(t<.35)tag(x,v,'Start at 0.38',red)
   if(t>.61){
    line(x,y,lerp(x,X(-1.05),ease(unit((t-.61)/.23))),y,ink,1.5,[4,4])
    tag(x,y,'Guess  '+m.predict(.38).toFixed(2))
   }
  }else if((lab==='regression'&&i===1)||(lab==='descent'&&!i)){
   const second=t>.53
   const gap=q=>m.predict(q.x)-q.y
   const q=data.filter(q=>Math.abs(m.predict(q.x))<.99).reduce((a,b)=>(second?-1:1)*(gap(a)-gap(b))>0?a:b)
   const x=X(q.x),y=Y(q.y),b=lerp(Y(m.predict(q.x)),y,ease(unit((t-(second ? .53 : .07))/.29)))
   line(x,Y(m.predict(q.x)),x,b,red,3);ring(x,b,red)
   tag(x,b,(gap(q)>0?'Too high by ':'Too low by ')+Math.abs(gap(q)).toFixed(2),red)
  }else if(lab==='regression'&&i===2){
   const x=lerp(-.94,.94,u)
   c.beginPath()
   for(let n=0;n<=120;n++){const q=lerp(-.94,x,n/120);c.lineTo(X(q),Y(m.predict(q)))}
   c.lineWidth=3;c.strokeStyle=red;c.stroke();ring(X(x),Y(m.predict(x)),red)
  }else if(lab==='regression'&&i===3){
   const q=points.test.slice().sort((a,b)=>a.x-b.x)[Math.round((.1+.8*u)*(points.test.length-1))]
   ring(X(q.x),Y(q.y),blue,10);line(X(q.x),Y(q.y),X(q.x),Y(m.predict(q.x)),red,2)
   tag(X(q.x),Y(q.y),'Unseen dot',blue)
  }else if(lab==='descent'){
   const x=X(-.42),y=Y(m.predict(-.42))
   ring(x,y);tag(x,y,'Step '+m.params.steps+' · Loss '+m.trace.at(-1).loss.toFixed(3))
  }else if(lab==='trees'){
   const root=m.roots[0],vertical=root.feature==='x'
   const x=X(vertical?root.cut:lerp(-1,1,i ? .75 : u)),y=Y(vertical?lerp(1,-1,i ? .75 : u):root.cut)
   if(!i){
    line(vertical?x:X(-1),vertical?Y(1):y,x,y,red,3);ring(x,y,red);tag(x,y,root.feature+' = '+root.cut.toFixed(2),red)
   }else if(i===2){
    const misses=points.test.filter(q=>+(m.predict(q.x,q.y)>=.5)!==q.c)
    const count=Math.max(1,Math.ceil(misses.length*u))
    for(const q of misses.slice(0,count))ring(X(q.x),Y(q.y),ink,p.r+4)
    const q=misses[count-1]
    if(q)tag(X(q.x),Y(q.y),'Guessed '+(q.c?'A':'B')+' · Actual '+(q.c?'B':'A'))
   }else{
    const label=i===1?'Depth limit '+m.params.depth:m.params.trees+(m.params.trees===1?' tree':' trees')
    tag(x,y,label+' · '+ML.metrics(m,points.test)[0][1]+' on test')
   }
  }else if(lab==='pca'){
   if(i===1||i===2){
    const x=X(m.center.x+.65*m.axis.x),y=Y(m.center.y+.65*m.axis.y)
    ring(x,y);tag(x,y,Math.round(m.explained*100)+'% of spread kept')
   }else{
    const dist=q=>Math.hypot(q.x-m.project(q.x,q.y).x,q.y-m.project(q.x,q.y).y)
    const dot=data.reduce((a,b)=>dist(a)>dist(b)?a:b)
    for(const q of i?data:[dot]){
     const a=m.project(q.x,q.y),x=X(lerp(q.x,a.x,u)),y=Y(lerp(q.y,a.y,u))
     line(X(q.x),Y(q.y),x,y,red,i?1:3)
     if(i){c.beginPath();c.arc(x,y,p.r,0,Math.PI*2);c.fillStyle=red;c.fill()}
     else{ring(x,y,red);tag(x,y,u===1?'One coordinate  '+m.predict(q.x,q.y).toFixed(2):'Project this dot',red)}
    }
   }
  }else if(lab==='clustering'&&i!==3){
   const j=Math.min(m.centers.length-1,Math.floor(u*m.centers.length)),center=m.centers[j]
   data.forEach((q,k)=>{
    if(m.labels[k]===j)line(X(q.x),Y(q.y),X(center.x),Y(center.y),'#23241f66',1)
   })
   ring(X(center.x),Y(center.y),ink,12);tag(X(center.x),Y(center.y),'Center '+(j+1)+' of '+m.centers.length)
  }
 }
 highlight.lossHorizon=m.lab==='descent'?model.params.steps:0
 highlight.inspectRadius=i===3&&lab==='clustering'
 
 Plots.draw(plots,{model:m,...points,showTest:current.showTest,story:true,probe,overlay:highlight})
 return true
}
})()
