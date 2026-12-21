// A single coordinate transform drives plotting, probes and point editing.
const Plots=(()=>{
 // Same affine display scales for the plot, labels and walkthrough readouts.
 const cars={hp:x=>Math.round(110+70*x),mpg:y=>25+20*y,point:(hp,mpg)=>({x:(hp-110)/70,y:(mpg-25)/20,c:0})}
 const placements=new WeakMap(),fields=new WeakMap()
 const blue='#2659a0',red='#c54629',ink='#23241f',gray='#787a72',paper='#fffef9',rule='#d8d5c9'
 const groupColors=[blue,red,'#187b6e','#784892','#a77a10','#ae3361','#52752c','#703f29']
 function color(i){return i<0?gray:groupColors[i]||'hsl('+((i*137)%360)+' 60% 38%)'}
 const clamp=(a,l,h)=>Math.min(h,Math.max(l,a))
 function coords(canvas,x,y,raw=false){
  const p=placements.get(canvas)
  if(!p)return {x:0,y:0}
  x=(x-p.cx)/p.rx;y=(p.cy-y)/p.ry
  return raw?{x,y}:{x:clamp(x,-1,1),y:clamp(y,-1,1)}
 }
 function pixel(canvas,x,y){const p=placements.get(canvas);return {x:p.cx+p.rx*x,y:p.cy-p.ry*y}}
 function circle(c,x,y,r){c.beginPath();c.arc(x,y,r,0,Math.PI*2)}
 function disc(c,x,y,r,col){circle(c,x,y,r);c.fillStyle=col;c.fill()}
 function stroke(c,col,lineWidth=1){c.strokeStyle=col;c.lineWidth=lineWidth;c.stroke()}
 function line(c,x,y,u,v,col,width){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);stroke(c,col,width)}
 function box(c,x,y,w,h,r,fill,border){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(border)stroke(c,border)
 }
 function point(c,x,y,r,col,hollow=false,diamond=false){
  if(diamond){
   const a=1.22*r
   c.beginPath();c.moveTo(x-a,y);c.lineTo(x,y-a);c.lineTo(x+a,y);c.lineTo(x,y+a);c.closePath()
  }else circle(c,x,y,r)
  c.fillStyle=hollow?paper:col;c.fill()
  stroke(c,hollow?col:paper,hollow?clamp(r*.4,1.35,2):clamp(r*.2,.55,1.1))
 }
 function guide(c,p){
  const {X,Y,preview}=p
  if(preview)return
  c.save()
  for(let i=-4;i<=4;i++){
   const z=i/4,col=i===0?'#807e7688':i%2===0?'#817a6b40':'#817a6b1e'
   line(c,X(z),Y(-1.05),X(z),Y(1.05),col,i===0?1:.8)
   line(c,X(-1.05),Y(z),X(1.05),Y(z),col,i===0?1:.8)
  }
  c.restore()
 }
 function axes(c,p){
  if(p.preview)return
  const {X,Y,w,rx,ry}=p
  const left=X(-1.05),base=Y(-1.05),right=X(1.05),top=Y(1.05)
  c.save()
  line(c,left,top,left,base,'#777569',1)
  line(c,left,base,right,base,'#777569',1)
  c.font=(w<500?'11':'12')+'px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif'
  c.fillStyle='#56564e'
  for(let i=-4;i<=4;i++){
   const z=i/4,x=X(z),y=Y(z)
   const t=(''+(p.rates?3*z:z)).replace('-','−'),tick=i%2===0?5:3
   line(c,x,base,x,base+tick,'#777569')
   line(c,left-tick,y,left,y,'#777569')
   if(i%2!==0)continue
   c.textAlign='center';c.textBaseline='top';c.fillText(p.cars?cars.hp(z):t,x,base+9)
   c.textAlign='right';c.textBaseline='middle';c.fillText(p.cars?cars.mpg(z):t,left-9,y)
  }
  c.fillStyle=ink;c.font='italic '+(w<500?15:18)+'px Georgia, serif'
  c.textAlign='center';c.textBaseline='middle'
  if(p.cars||p.rates)c.font='500 12px Helvetica Neue, Arial, sans-serif'
  c.fillText(p.cars?'hp':p.rates?'Murder':'x',p.rates?right+26:right+11,base)
  c.fillText(p.cars?'mpg':p.rates?'Assault':'y',p.rates?left+6:left,top-13)
  c.restore()
 }
 function legend(c,p,items){
  if(p.preview||p.story)return
  const size=p.w<510?11:13,gap=p.w<510?13:25
  c.font='500 '+size+'px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif'
  c.textBaseline='middle';c.textAlign='left'
  const widths=items.map(([t])=>20+c.measureText(t).width)
  let len=widths.reduce((a,b)=>a+b,0)+gap*(items.length-1)
  const k=Math.min(1,(p.w-22)/len)
  c.save();c.translate((p.w-len*k)/2,p.h-(p.compact?12:24));c.scale(k,k)
  let x=0
  items.forEach(([text,col,kind],idx)=>{
   if(kind==='line'||kind==='dash'){
    if(kind==='dash')c.setLineDash([4,3])
    line(c,x,0,x+14,0,col,1.7);c.setLineDash([])
   }else if(kind==='center'){
    line(c,x+1,-4,x+10,4,col,1.8);line(c,x+1,4,x+10,-4,col,1.8)
   }else if(kind==='hollow'){circle(c,x+6,0,4);stroke(c,col,1.65)}
   else point(c,x+6,0,4.5,col,false,kind==='diamond')
   c.fillStyle='#383931';c.fillText(text,x+20,.5)
   x+=widths[idx]+gap
  })
  c.restore()
 }
 function fitLine(c,p){
  stroke(c,ink,p.preview?1.5:2.05)
 }
 function contour(c,p,field,nx,ny,level,blocky){
  const dx=p.w/nx,dy=p.h/ny
  c.beginPath()
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
   const i=y*(nx+1)+x,a=field[i]-level,b=field[i+1]-level,d=field[i+nx+1]-level,e=field[i+nx+2]-level
   const f=a>=0,g=b>=0,k=d>=0,j=e>=0
   if(f===g&&g===j&&j===k)continue
   if(blocky){
    const mx=(x+.5)*dx,my=(y+.5)*dy
    if(f!==g){c.moveTo(mx,y*dy);c.lineTo(mx,my)}
    if(k!==j){c.moveTo(mx,(y+1)*dy);c.lineTo(mx,my)}
    if(f!==k){c.moveTo(x*dx,my);c.lineTo(mx,my)}
    if(g!==j){c.moveTo((x+1)*dx,my);c.lineTo(mx,my)}
   }else{
    let n=0
    const v=(X,Y)=>n++%2?c.lineTo(X*dx,Y*dy):c.moveTo(X*dx,Y*dy)
    if(f!==g)v(x+a/(a-b),y)
    if(g!==j)v(x+1,y+b/(b-e))
    if(j!==k)v(x+d/(d-e),y+1)
    if(k!==f)v(x,y+a/(a-d))
   }
  }
  if(level===p.cutoff)fitLine(c,p)
  else stroke(c,level<.5?'#2659a036':'#c5462936',.8)
 }
 function classification(c,p,m){
  const {w,h,cx,cy,rx,ry,preview}=p
  const blocky=m.lab==='trees'
  const resolution=preview?78:blocky?198:m.method==='svm'||m.method==='knn'?128:173
  const nx=Math.ceil(resolution*w/Math.max(w,h)),ny=Math.ceil(resolution*h/Math.max(w,h))
  const temp=document.createElement('canvas');temp.width=nx+1;temp.height=ny+1
  const rc=temp.getContext('2d'),img=rc.createImageData(nx+1,ny+1),bytes=img.data
  const field=new Float64Array((nx+1)*(ny+1))
  for(let v=0,i=0;v<=ny;v++)for(let u=0;u<=nx;u++,i++){
   const x=(w*u/nx-cx)/rx,y=(cy-h*v/ny)/ry
   const score=field[i]=m.predict(x,y)
   const a=score<p.cutoff,q=.22+.78*Math.abs(score-p.cutoff)/(a?p.cutoff:1-p.cutoff)
   bytes[4*i]=255-q*(a?42:4)
   bytes[4*i+1]=254-q*(a?23:33)
   bytes[4*i+2]=249-q*(a?4:43)
   bytes[4*i+3]=255
  }
  rc.putImageData(img,0,0)
  c.imageSmoothingEnabled=!blocky
  c.drawImage(temp,-.5*w/nx,-.5*h/ny,w+w/nx,h+h/ny)
  c.imageSmoothingEnabled=true
  guide(c,p)
  if(!blocky&&m.method!=='knn')for(const level of [.1,.27,.73,.9]){
   if(level!==p.cutoff)contour(c,p,field,nx,ny,level,false)
  }
  if(m.method==='cart'&&m.roots){
   function split(t,x,y,u,v,depth){
    if(!t.feature)return
    const width=Math.max(.7,1.5-depth*.15)
    if(t.feature==='x'){
     const mid=p.X(t.cut)
     line(c,mid,y,mid,v,'#48473f77',width)
     split(t.left,x,y,mid,v,depth+1);split(t.right,mid,y,u,v,depth+1)
    }else{
     const mid=p.Y(t.cut)
     line(c,x,mid,u,mid,'#48473f77',width)
     split(t.left,x,mid,u,v,depth+1);split(t.right,x,y,u,mid,depth+1)
    }
   }
   split(m.roots[0],0,0,w,h,0)
  }
  // Draw the original logit = 0 as one continuous path. A segmented
  // contour would restart the dash pattern at every sampled cell.
  if(p.cutoff!==.5&&m.method==='logistic'){
   const [b,u,v]=m.w
   c.save();c.setLineDash([6,5])
   const r=1.05
   if(Math.abs(u)>Math.abs(v))line(c,p.X((-b+v*r)/u),p.Y(-r),p.X((-b-v*r)/u),p.Y(r),gray,1.5)
   else if(v)line(c,p.X(-r),p.Y((-b+u*r)/v),p.X(r),p.Y((-b-u*r)/v),gray,1.5)
   c.restore()
  }
  contour(c,p,field,nx,ny,p.cutoff,blocky)
 }
 function clusters(c,p,m){
  const {X,Y,rx,ry,r}=p
  if(m.method==='dbscan'&&p.densityLinks){
   c.save();c.globalAlpha=.55
   for(const [i,j] of m.links){
    const a=m.train[i],b=m.train[j]
    line(c,X(a.x),Y(a.y),X(b.x),Y(b.y),color(m.labels[i]),1.4)
   }
   c.restore();guide(c,p)
   return
  }
  for(let i=0;i<m.centers.length;i++){
   const points=m.train.filter((_,k)=>m.labels[k]===i)
   if(!points.length)continue
   const col=color(i),center=m.centers[i]
   if(m.method==='kmeans'){
    const x=X(center.x),y=Y(center.y)

    c.save();c.globalAlpha=.25
    for(const v of points)line(c,x,y,X(v.x),Y(v.y),col,.84)
    c.restore()
   }
   if(m.method==='dbscan'){
    c.save();c.beginPath()
    for(const v of points){
     c.moveTo(X(v.x)+rx*m.params.eps,Y(v.y))
     c.arc(X(v.x),Y(v.y),rx*m.params.eps,0,Math.PI*2)
    }
    c.globalAlpha=.08;c.fillStyle=col;c.fill()
    c.globalAlpha=.12;stroke(c,col,.85);c.restore()
   }
   if(m.method==='hierarchical'){
    const remaining=points.slice(1),costs=remaining.map(()=>Infinity),parents=[]
    let prev=points[0]
    c.beginPath()
    while(remaining.length){
     let chosen=0
     remaining.forEach((v,j)=>{
      const d=(prev.x-v.x)**2+(prev.y-v.y)**2
      if(d<costs[j]){costs[j]=d;parents[j]=prev}
      if(costs[j]<costs[chosen])chosen=j
     })
     const u=parents.splice(chosen,1)[0];prev=remaining.splice(chosen,1)[0];costs.splice(chosen,1)
     c.moveTo(X(u.x),Y(u.y));c.lineTo(X(prev.x),Y(prev.y))
    }
    c.save();c.globalAlpha=.45;stroke(c,col,1.45);c.restore()
   }
  }
  guide(c,p)
 }
 function principle(c,p,m){
  const {X,Y,rx,ry,r}=p
  const {center,axis,pc1}=m
  const dist=Math.hypot(p.w,p.h)/rx
  const path=a=>{c.beginPath();c.moveTo(X(center.x-dist*a.x),Y(center.y-dist*a.y));c.lineTo(X(center.x+dist*a.x),Y(center.y+dist*a.y))}
  guide(c,p)
  if(Math.abs(axis.x*pc1.y-axis.y*pc1.x)>.001){
   path(pc1);c.setLineDash([7,6]);stroke(c,'#2659a09c',1.5);c.setLineDash([])
  }
  path(axis);fitLine(c,p)
  for(const b of m.train){
   const a=m.project(b.x,b.y)
   line(c,X(b.x),Y(b.y),X(a.x),Y(a.y),'#2659a05a',.95)
   disc(c,X(a.x),Y(a.y),r*.65,red)
  }
 }
 function fitted(c,p,m){
  const {w,h,X,Y,rx,ry,cx,cy}=p
  const descent=m.lab==='descent'
  if(p.cars==='test'){
   const xs=m.train.map(t=>t.x)
   c.save()
   for(const [edge,outer] of [[Math.min(...xs),-1.05],[Math.max(...xs),1.05]]){
    c.fillStyle='#fae9dc'
    c.fillRect(X(edge),0,X(outer)-X(edge),h)
    c.setLineDash([4,4])
    line(c,X(edge),0,X(edge),h,'#a25234',1.1)
   }
   c.restore()
  }
  guide(c,p)
  if(descent){
   const slope=({w,b})=>{c.beginPath();c.moveTo(0,Y(b-w*cx/rx));c.lineTo(p.w,Y(b+w*(p.w-cx)/rx))}
   const trace=m.trace
   for(let i=0;i<trace.length-1;i+=Math.max(1,Math.ceil(trace.length/16))){
    slope(trace[i]);stroke(c,'#2659a053',1)
   }
   c.setLineDash([7,5]);slope(m.optimum);stroke(c,red,1.8);c.setLineDash([])
  }
  if(p.reference){
   c.save();c.setLineDash([5,4])
   line(c,X(-1.05),Y(p.reference.predict(-1.05)),X(1.05),Y(p.reference.predict(1.05)),gray,1.7)
   c.restore()
  }
  for(const v of m.train){
   const y=clamp(Y(m.predict(v.x,v.y)),-h,2*h)
   if(p.cars==='pull'||p.cars==='test')continue
   const col=descent?'#2659a070':'#c54629b5'
   line(c,X(v.x),Y(v.y),X(v.x),y,col,1.25)
   if(!descent)disc(c,X(v.x),y,p.r*.47,red)
  }
  c.beginPath()
  const steps=Math.ceil(w/1.75)
  for(let i=0;i<=steps;i++){
   const x=i/steps*w,y=clamp(Y(m.predict((x-cx)/rx,0)),-h,2*h)
   c.lineTo(x,y)
  }
  c.save();c.lineCap='round';c.lineJoin='round'
  fitLine(c,p);c.restore()
 }
 function annotate(c,p,m,train,test,showTest){
  const {X,Y,r}=p
  const numbered=m.lab==='clustering',classified=m.lab==='classification'||m.lab==='trees'
  const legendItems=[]
  if(classified)legendItems.push(['Class A',blue],['Class B',red,'diamond'],['Border',ink,'line'])
  else if(numbered){
   legendItems.push([m.centers.length===1?'1 group':m.centers.length+' groups',ink])
   if(m.method==='kmeans')legendItems.push(['Group centers',ink,'center'])
   else if(m.method==='dbscan'){if(p.densityLinks)legendItems.push(['Links',ink,'line']);legendItems.push(['Noise',gray])}
   else legendItems.push(['Nearby points',ink,'line'])
  }
  else if(m.lab==='pca'){
   legendItems.push([p.rates?'State':'Original',blue],['Projection',red],['Axis',ink,'line'])
   if(m.params.angle)legendItems.push(['Best axis',blue,'dash'])
  }else if(m.lab==='descent')legendItems.push(['Data',blue],['Current line',ink,'line'],['Best fit',red,'dash'])
  else if(p.cars==='pull')legendItems.push(['Car',blue],['Original',blue,'dash'],['Refit',ink,'line'],['Extra',red,'hollow'])
  else if(p.reference)legendItems.push(['Train',blue],['Line',gray,'dash'],['Curve',ink,'line'],['Miss',red,'line'])
  else if(p.cars)legendItems.push(['Train',blue],['Prediction',ink,'line'],['Miss',red,'line'])
  else legendItems.push(['Data',blue],['Prediction',ink,'line'],['Error',red,'line'])
  train.forEach((v,i)=>point(c,X(v.x),Y(v.y),r,numbered?color(m.labels[i]):classified?color(v.c):blue,false,classified&&v.c===1))
  if(numbered&&m.method==='kmeans')m.centers.forEach((v,i)=>{
   const x=X(v.x),y=Y(v.y),s=r*1.83
   disc(c,x,y,s,paper);circle(c,x,y,s);stroke(c,color(i),1.4)
   const a=s*.48
   line(c,x-a,y-a,x+a,y+a,ink,1.7);line(c,x-a,y+a,x+a,y-a,ink,1.7)
  })
  if(showTest&&test.length){
   test.forEach(v=>point(c,X(v.x),Y(v.y),r*.93,classified?color(v.c):blue,true,classified&&v.c===1))
   legendItems.push(['Test',ink,'hollow'])
  }
  legend(c,p,legendItems)
 }
 function lossBox(p){
  return {w:clamp(p.w*.21,96,174),h:clamp(p.h*.118,52,79),x:p.X(-1.05)+8,y:p.Y(1.05)+6}
 }
 function lossPlot(c,p,m){
  if(p.preview)return
  const trace=m.trace,peak=Math.max(.0001,...trace.map(v=>v.loss))
  const {w,h,x,y}=lossBox(p)
  const where=(i)=>[x+10+i*(w-20)/Math.max(p.lossHorizon||1,trace.length-1),y+h-10-trace[i].loss*(h-38)/peak]
  c.save()
  box(c,x,y,w,h,0,paper,rule)
  c.font='500 11px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif'
  c.textBaseline='middle';c.fillStyle='#48483f';c.textAlign='left';c.fillText('Loss',x+10,y+15)
  c.textAlign='right';c.fillStyle=blue;c.fillText(trace.at(-1).loss.toFixed(4),x+w-10,y+15)
  line(c,x+10,y+h-10,x+w-10,y+h-10,'#d3d0c4')
  c.beginPath();trace.forEach((v,i)=>c.lineTo(...where(i)));stroke(c,blue,1.6)
  disc(c,...where(trace.length-1),2.7,ink);c.restore()
 }
 // Rank callout positions by how much data they would hide.
 function callout(p,x,y,width,height,up=true){
  const inset=p.loss
  const topEdge=5,bottomEdge=p.story?p.Y(-1.05)-3:p.h-(p.compact?43:63)
  const dx=x<p.w/2?1:-1,dy=up?-1:1
  const candidates=[[dx,dy],[-dx,dy],[dx,-dy],[-dx,-dy],[0,dy],[0,-dy],[dx,0],[-dx,0]]
  let result,best=Infinity
  candidates.forEach(([u,v],i)=>{
   const left=clamp(x-width/2+u*(width/2+20),6,p.w-width-6)
   const top=clamp(y-height/2+v*(height/2+24),topEdge,bottomEdge-height)
   const right=left+width,bottom=top+height
   const inside=(a,b,r)=>a>left-r&&a<right+r&&b>top-r&&b<bottom+r
   let score=i*.26
   if(p.rates){
    for(let tick=-2;tick<=2;tick++)if(inside(p.X(-1.05)-16,p.Y(tick/2),10))score+=36
    if(inside(p.X(-1.05)+6,p.Y(1.05)-13,16))score+=36
    if(inside(p.X(1.05)+26,p.Y(-1.05),19))score+=36
   }
   if(inside(x,y,16))score+=1000
   if(inset&&left<inset.x+inset.w+3&&right>inset.x-3&&top<inset.y+inset.h+3&&bottom>inset.y-3)score+=200
   for(const q of p.visible)if(inside(p.X(q.x),p.Y(q.y),p.r+3))score++
   if(score<best){result={left,top};best=score}
  })
  return result
 }
 function cursor(c,p,m,probe,label){
  const {X,Y,r,w,h}=p,{x,y}=probe,s=p.inspectRadius?m.labels[m.train.indexOf(probe)]:m.predict(x,y)
  let left=X(x),top=Y(y),a=left,b=top,t='',col=ink
  if(m.lab==='pca'){
   const q=m.project(x,y);a=X(q.x);b=Y(q.y);col=red;t='On the axis  '+s.toFixed(2)
  }else if(m.lab==='descent'||m.lab==='regression'){
   b=clamp(Y(s),Y(1.05),Y(-1.05));t='Prediction  '+(Math.abs(s)>100?s.toExponential(2):s.toFixed(2))
   if(p.testMiss){
    const gap=y-s
    const amount=Math.abs(gap)<.0005?'<0.001':Math.abs(gap)>100?Math.abs(gap).toExponential(1):Math.abs(gap).toFixed(3)
    t='Test · '+(gap===0?'Exact hit':(gap>0?'Low by ':'High by ')+amount)
   }
   c.setLineDash([4,5]);line(c,a,Y(1.05),a,Y(-1.05),'#23241fa8');c.setLineDash([])
  }else if(m.lab==='clustering'){
   col=color(s);t=s<0?'Outside groups':'Group '+(s+1)
   const v=m.centers[s]
   if(v&&m.method==='kmeans'){
    c.setLineDash([3,5]);line(c,a,b,X(v.x),Y(v.y),'#23241fbf');c.setLineDash([])
   }
   if(m.method==='dbscan'){
    if(p.inspectRadius){
     const nearby=m.train.filter(v=>Math.hypot(v.x-x,v.y-y)<=m.params.eps)
     for(const v of nearby){
      circle(c,X(v.x),Y(v.y),r+1.8);stroke(c,ink,1)
     }
     t=nearby.length+' in reach'
    }
    c.setLineDash([3,4]);circle(c,a,b,m.params.eps*p.rx);stroke(c,ink);c.setLineDash([])
   }
  }else{
   t=s>=p.cutoff?'Class B':'Class A';col=s>=p.cutoff?red:blue
   if(m.method==='knn'){
    const near=m.train.map(v=>({...v,d:Math.hypot(v.x-x,v.y-y)})).sort((u,v)=>u.d-v.d).slice(0,m.params.k)
    if(near.length){
     c.setLineDash([4,5]);circle(c,a,b,near.at(-1).d*p.rx);stroke(c,'#23241f99');c.setLineDash([])
     near.forEach(v=>{
      line(c,a,b,X(v.x),Y(v.y),'#23241f66');circle(c,X(v.x),Y(v.y),r+2.8);stroke(c,ink,1.3)
     })
     t+='  ·  '+near.filter(v=>v.c===+(s>=.5)).length+' of '+near.length
    }
   }
  }
  if(a!==left||b!==top){
   line(c,left,top,a,b,'#23241fa7',1.45);disc(c,left,top,3,ink)
  }
  disc(c,a,b,r*1.8,paper);circle(c,a,b,r*1.8);stroke(c,ink,1.5);disc(c,a,b,r*.91,col)
  if(p.testMiss){
   line(c,left,top,a,b,red,2)
   point(c,left,top,r*1.18,red,true)
  }
  if(!label)return
  c.font='550 13px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif'
  c.textBaseline='middle';c.textAlign='center'
  const width=c.measureText(t).width+20,height=w<460?26:31
  const {left:l,top:u}=callout(p,a,b,width,height)
  c.setLineDash([3,3]);line(c,a,b,l+width/2,u+height/2,ink);c.setLineDash([])
  box(c,l,u,width,height,4,ink,ink);c.fillStyle=paper;c.fillText(t,l+width/2,u+height/2+.4)
 }
 function draw(canvas,opts){
  const {model:m,train=m.train,test=[],showTest=false,probe,preview=false,story=false,dotsOnly=false}=opts
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const d=Math.min(2,window.devicePixelRatio||1)
  const fixed=m.lab==='regression'||m.lab==='descent'
  const narrow=w<510
  const compact=!preview&&!story&&h<350
  const bottom=preview?0:story?Math.max(narrow?102:88,(document.getElementById('overlayStory')?.offsetHeight||0)+48):compact?47:71
  const top=preview?0:compact?21:31
  const left=preview?0:narrow?41:52,right=preview?0:opts.overlay?.rates?53:narrow?23:34
  const cx=(w+left-right)/2,cy=(h+top-bottom)/2
  const availableX=Math.max(20,(w-left-right)/2.1),availableY=Math.max(20,(h-top-bottom)/2.1)
  const across=fixed||m.lab==='trees'
  const rx=preview?(fixed?w*.48:Math.min(w*.43,h*.56)):across?availableX:Math.min(availableX,availableY)
  const ry=preview?(fixed?h*.54:rx):across?availableY:rx
  const r=opts.overlay?.cars?(compact?4.5:5.5):clamp(Math.min(rx,ry)/(fixed?50:54),preview?2.1:compact?2.55:3.25,5.6)
  const p={w,h,rx,ry,r,cx,cy,preview,story,X:x=>cx+x*rx,Y:y=>cy-y*ry}
  p.rates=opts.overlay?.rates
  p.cars=opts.overlay?.cars
  p.cutoff=opts.overlay?.cutoff??.5
  p.reference=opts.overlay?.reference
  p.inspectRadius=opts.overlay?.inspectRadius
  p.densityLinks=opts.overlay?.densityLinks
  p.lossHorizon=opts.overlay?.lossHorizon
  p.visible=showTest?train.concat(test):train
  p.testMiss=fixed&&showTest&&!story&&!opts.overlay&&probe&&test.some(q=>q.x===probe.x&&q.y===probe.y)
  p.compact=compact
  if(m.lab==='descent')p.loss=lossBox(p)
  placements.set(canvas,p)
  const W=Math.round(w*d),H=Math.round(h*d)
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  const c=canvas.getContext('2d')
  let cache=fields.get(canvas)
  if(!cache||cache.bottom!==bottom||cache.W!==W||cache.H!==H||cache.model!==m||cache.cutoff!==p.cutoff||cache.test!==showTest||cache.preview!==preview||cache.story!==story||cache.dotsOnly!==dotsOnly){
   const tmp=cache?.tmp||document.createElement('canvas')
   tmp.width=W;tmp.height=H
   const bg=tmp.getContext('2d')
   bg.scale(d,d);bg.fillStyle=paper;bg.fillRect(0,0,w,h)
   bg.save()
   if(!preview){bg.beginPath();bg.rect(p.X(-1.05),p.Y(1.05),rx*2.1,ry*2.1);bg.clip()}
   if(dotsOnly)guide(bg,p)
   else if(fixed)fitted(bg,p,m)
   else if(m.lab==='clustering')clusters(bg,p,m)
   else if(m.lab==='pca')principle(bg,p,m)
   else classification(bg,p,m)
   bg.restore();axes(bg,p)
   if(dotsOnly){
    train.forEach(v=>point(bg,p.X(v.x),p.Y(v.y),r,blue))
    legend(bg,p,[[p.cars?'Auto · 10 training cars':'Training data',blue]])
   }else annotate(bg,p,m,train,test,showTest)
   if(m.lab==='descent')lossPlot(bg,p,m)
   cache={W,H,bottom,model:m,cutoff:p.cutoff,tmp,test:showTest,preview,story,dotsOnly}
   fields.set(canvas,cache)
  }
  c.setTransform(1,0,0,1,0,0);c.drawImage(cache.tmp,0,0)
  // Reveal the fitted line over the same points, retaining the data and axes.
  const progress=opts.overlay?.lineProgress??1
  if(progress<1&&m.lab==='regression'&&!dotsOnly){
   c.save();c.scale(d,d)
   const edge=p.X(-1.05+2.1*progress)
   c.beginPath();c.rect(edge,p.Y(1.05),p.X(1.05)-edge,2.1*ry);c.clip()
   c.fillStyle=paper;c.fillRect(0,0,w,h);guide(c,p)
   for(const q of train)point(c,p.X(q.x),p.Y(q.y),r,blue)
   c.restore()
  }
  if(opts.overlay&&!preview){c.save();c.scale(d,d);opts.overlay(c,p);c.restore()}
  if(probe&&!preview){
   c.save();c.scale(d,d);cursor(c,p,m,probe,opts.probeLabel!==false);c.restore()
  }
 }
 return {draw,coords,pixel,callout,cars,color}
})()
