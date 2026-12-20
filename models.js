const ML = (() => {
 const control=(key,label,min,max,step,value)=>({key,label,min,max,step,value})
 const method=(name,...controls)=>({name,controls})
 const degree=control('degree','Degree',1,12,1,5)
 const depth=control('depth','Max depth',1,10,1,4)
 const clusters=control('k','Clusters',1,8,1,3)
 const labs={
  regression:{shapes:['Curve','Line','Steps'],methods:{
   linear:method('Linear regression'),
   polynomial:method('Polynomial regression',degree),
   ridge:method('Ridge regression',degree,control('lambda','L2 penalty',0,1,.005,.03)),
   lasso:method('Lasso regression',degree,control('lambda','L1 penalty',0,.5,.001,.01))
  }},
  classification:{shapes:['Moons','Rings','Blobs'],methods:{
   logistic:method('Logistic regression',control('lambda','L2 penalty',0,.5,.005,.01)),
   knn:method('K-nearest neighbors',control('k','Neighbors',1,41,2,7)),
   svm:method('Support vector machine',control('gamma','RBF gamma',.5,20,.5,5),control('cost','Cost C',.25,10,.25,2)),
   bayes:method('Gaussian naive Bayes',control('smoothing','Variance floor',0,.2,.005,.005))
  }},
  trees:{shapes:['XOR','Moons','Rings'],methods:{
   cart:method('Decision tree',depth,control('leaf','Min leaf size',1,20,1,2)),
   forest:method('Random forest',depth,control('trees','Trees',1,41,2,17)),
   boosting:method('Gradient boosting',control('depth','Max depth',1,5,1,2),control('trees','Trees',1,40,1,16),control('rate','Learning rate',.05,1,.05,.35))
  }},
  clustering:{shapes:['Blobs','Moons','Rings'],methods:{
   kmeans:method('K-means',clusters,control('steps','Iterations',1,25,1,10)),
   dbscan:method('DBSCAN',control('eps','Radius',.04,.45,.01,.14),control('minPts','Min points',2,15,1,5)),
   hierarchical:method('Hierarchical',clusters)
  }},
  pca:{shapes:['Cloud','Cross','Ring'],methods:{
   pca:method('Principal components',control('angle','Rotation from PC1 (°)',-90,90,1,0))
  }},
  descent:{shapes:['Line','Steep line','Flat line'],methods:{
   descent:method('Gradient descent',control('steps','Steps',0,100,1,6),control('rate','Learning rate',.01,.99,.01,.2))
  }}
 }
 const range=n=>Array.from({length:n},(_,i)=>i)
 const zeros=n=>new Float64Array(n)
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 const rng=seed=>()=>((seed=(1664525*seed+1013904223)>>>0)+.5)/4294967296
 const avg=(a,f=x=>x)=>a.reduce((s,p)=>s+f(p),0)/Math.max(1,a.length)
 const d2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2
 const mean=a=>({x:avg(a,p=>p.x),y:avg(a,p=>p.y)})
 const sigmoid=x=>1/(1+Math.exp(-clamp(x,-700,700)))
 function data(lab,shape=0,noise=10,seed=47){
  const reg=lab==='regression'||lab==='descent', unsup=lab==='clustering'||lab==='pca'
  const name=labs[lab].shapes[shape]||labs[lab].shapes[0]
  function sample(n,state){
   const rnd=rng(state),norm=()=>Math.cos(2*Math.PI*rnd())*Math.sqrt(-2*Math.log(rnd()))
   const jitter=.009+noise*.0045
   return range(n).map(i=>{
    let x,y,c=i%2,theta=2*Math.PI*rnd()
    if(reg){
     x=1.87*((i+rnd())/n-.5)
     if(lab==='descent')y=(shape===1?1.04:shape===2?.075:.69)*x+(shape===1?.03:.21)
     else y=shape===1?.71*x-.07:shape===2?(x<-.4?-.51:x<.4?.18:.57):.61*Math.sin(3.75*x)+.1*x
     y+=norm()*(.024+noise*.006);c=0
    }else if(lab==='pca'){
     const t=(rnd()-.5)*1.87,angle=.57+(shape===1&&i%4===0?Math.PI/2:0)
     x=shape===2?.68*Math.cos(theta):t*Math.cos(angle)
     y=shape===2?.68*Math.sin(theta):t*Math.sin(angle)
     x+=norm()*(.06+jitter);y+=norm()*(.06+jitter);c=0
    }else if(name==='Moons'){
     const t=Math.PI*(i+rnd())/n
     x=.595*Math.cos(t)+(c?.30:-.30)
     y=(c?-1:1)*(.595*Math.sin(t)-.147)
     x+=norm()*jitter;y+=norm()*jitter
    }else if(name==='Rings'){
     const r=(c?.769:.343)+jitter*norm()
     x=r*Math.cos(theta);y=r*Math.sin(theta)
    }else if(name==='XOR'){
     x=rnd()*1.84-.92;y=rnd()*1.84-.92;c=+(x*y<0)
     x+=norm()*jitter;y+=norm()*jitter
    }else if(unsup){
     c=i%3
     x=[-.5,.48,-.03][c]+norm()*(.065+jitter)
     y=[-.36,-.32,.48][c]+norm()*(.075+jitter)
    }else{
     x=(c?.41:-.41)+norm()*(jitter+.17)
     y=(c?.21:-.21)+norm()*(jitter+.21)
    }
    return {x:clamp(x,-.99,.99),y:clamp(y,-.99,.99),c}
   })
  }
  return {train:sample(reg?70:unsup?165:144,seed>>>0),test:sample(reg?70:unsup?0:96,(seed+320111)>>>0)}
 }
 // Pivoted elimination for small normal equations and Newton systems.
 function solve(A,b){
  const m=b.length
  for(let i=0;i<m;i++){
   let p=i
   for(let k=i+1;k<m;k++)if(Math.abs(A[k][i])>Math.abs(A[p][i]))p=k
   ;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]]
   const u=A[i][i]
   if(Math.abs(u)<1e-13){b[i]=0;continue}
   for(let k=i;k<m;k++)A[i][k]/=u
   b[i]/=u
   for(let j=0;j<m;j++)if(j!==i){
    const t=A[j][i]
    for(let k=i;k<m;k++)A[j][k]-=t*A[i][k]
    b[j]-=t*b[i]
   }
  }
  return b
 }
 function regression(train,method,{degree=1,lambda=0}){
  const mu=avg(train,p=>p.y),D=range(degree),n=train.length
  const means=D.map(j=>avg(train,p=>p.x**(j+1)))
  const sd=D.map(j=>Math.sqrt(avg(train,p=>(p.x**(j+1)-means[j])**2))||1)
  const columns=D.map(j=>train.map(p=>(p.x**(j+1)-means[j])/sd[j]))
  const cov=D.map(j=>D.map(k=>{
   let s=0;for(let i=0;i<n;i++)s+=columns[j][i]*columns[k][i]
   return s/n
  }))
  const rhs=D.map(j=>columns[j].reduce((s,x,i)=>s+x*(train[i].y-mu),0)/n)
  let coef=zeros(degree)
  if(method==='lasso'&&lambda>0){
   for(let it=0;it<5000;it++){
    let change=0
    for(let j=0;j<degree;j++){
     let z=rhs[j]
     for(let k=0;k<degree;k++)if(k!==j)z-=cov[j][k]*coef[k]
     const w=Math.sign(z)*Math.max(0,Math.abs(z)-lambda)/(cov[j][j]||1)
     change=Math.max(change,Math.abs(coef[j]-w));coef[j]=w
    }
    if(change<1e-8)break
   }
  }else{
   for(let j of D)cov[j][j]+=lambda+1e-12
   coef=solve(cov,rhs)
  }
  const coefficients=[mu,...D.map(j=>coef[j]/sd[j])]
  for(const j of D)coefficients[0]-=means[j]*coefficients[j+1]
  return {coefficients,predict(x){
   let y=0;for(let j=degree;j>=0;j--)y=y*x+coefficients[j];return y
  }}
 }
 function descent(train,method,{steps,rate}){
  const loss=(w,b)=>avg(train,p=>(w*p.x+b-p.y)**2)
  const [B,W]=regression(train,'linear',{}).coefficients
  let w=-.8,b=-.5
  const trace=[{w,b,loss:loss(w,b)}]
  for(let k=0;k<steps;k++){
   const dw=2*avg(train,p=>(w*p.x+b-p.y)*p.x),db=2*avg(train,p=>w*p.x+b-p.y)
   w-=rate*dw;b-=rate*db;trace.push({w,b,loss:loss(w,b)})
  }
  return {w,b,loss,trace,optimum:{w:W,b:B,loss:loss(W,B)},predict:x=>w*x+b}
 }
 function logistic(train,{lambda}){
  const w=[0,0,0],predict=(x,y)=>sigmoid(w[0]+x*w[1]+y*w[2])
  for(let i=0;i<40;i++){
   const H=[zeros(3),zeros(3),zeros(3)],g=zeros(3)
   for(const {x,y,c} of train){
    const p=predict(x,y),a=[1,x,y]
    for(let j=0;j<3;j++){
     g[j]+=(p-c)*a[j]
     for(let k=0;k<3;k++)H[j][k]+=a[j]*a[k]*p*(1-p)
    }
   }
   for(let j=0;j<3;j++){
    const reg=1e-8+(j?lambda*train.length:0)
    g[j]+=reg*w[j];H[j][j]+=reg
   }
   const step=solve(H,g)
   for(let j=0;j<3;j++)w[j]-=step[j]
   if(Math.max(...step.map(Math.abs))<1e-7)break
  }
  return {w,predict}
 }
 function knn(train,{k}){
  k=Math.min(k,train.length)
  const dist=zeros(k),cls=zeros(k)
  function predict(x,y){
   dist.fill(Infinity)
   for(let i=0;i<train.length;i++){
    const p=train[i],d=(p.x-x)**2+(p.y-y)**2
    if(d>=dist[k-1])continue
    let j=k-1
    while(j&&d<dist[j-1]){dist[j]=dist[j-1];cls[j]=cls[j-1];j--}
    dist[j]=d;cls[j]=p.c
   }
   let s=0;for(let j=0;j<k;j++)s+=cls[j];return s/k
  }
  return {predict}
 }
 function bayes(train,{smoothing}){
  const classes=[0,1].map(c=>{
   const samples=train.filter(t=>t.c===c),m=mean(samples)
   const sx=Math.max(1e-8,smoothing,avg(samples,t=>(t.x-m.x)**2))
   const sy=Math.max(1e-8,smoothing,avg(samples,t=>(t.y-m.y)**2))
   const b=Math.log(samples.length/train.length)-.5*Math.log(sx*sy)
   return (x,y)=>b-.5*((x-m.x)**2/sx+(y-m.y)**2/sy)
  })
  return {predict:(x,y)=>sigmoid(classes[1](x,y)-classes[0](x,y))}
 }
 function svm(train,{gamma,cost}){
  const n=train.length,grad=train.map(p=>2*p.c-1),z=zeros(n)
  const K=train.map(a=>train.map(b=>Math.exp(-gamma*d2(a,b))))
  // Optimize the soft-margin dual in signed coefficients z_i = y_i alpha_i.
  let bias=0
  for(let it=0;it<12000;it++){
   let a=-1,b=-1,hi=-Infinity,lo=Infinity
   for(let i=0;i<n;i++){
    const c=train[i].c
    if(z[i]<cost*c-1e-10&&grad[i]>hi){a=i;hi=grad[i]}
    if(z[i]>cost*(c-1)+1e-10&&grad[i]<lo){b=i;lo=grad[i]}
   }
   if(a<0||b<0){bias=train[0].c?1:-1;break}
   bias=(hi+lo)/2
   if(hi-lo<1e-5)break
   const step=Math.min((hi-lo)/Math.max(1e-12,2-2*K[a][b]),cost*train[a].c-z[a],z[b]+cost*(1-train[b].c))
   z[a]+=step;z[b]-=step
   for(let i=0;i<n;i++)grad[i]-=step*(K[a][i]-K[b][i])
  }
  const support=train.flatMap((p,i)=>Math.abs(z[i])>1e-9?[{x:p.x,y:p.y,w:z[i]}]:[])
  function margin(x,y){
   let f=bias
   for(let i=0;i<support.length;i++){
    const p=support[i]
    f+=p.w*Math.exp(-gamma*((x-p.x)**2+(y-p.y)**2))
   }
   return f
  }
  return {support,bias,margin,predict:(x,y)=>sigmoid(margin(x,y))}
 }
 const classification=(train,id,p)=>({logistic,knn,svm,bayes})[id](train,p)
 function trees(train,method,{depth,trees=1,leaf=1,rate=.35}){
  const rnd=rng(654),n=train.length,forest=method==='forest',boost=method==='boosting'
  const prior=clamp(avg(train,t=>t.c),1e-5,1-1e-5),offset=boost?Math.log(prior/(1-prior)):0
  const logits=zeros(n).fill(offset),roots=[]
  function evalTree(t,x,y){
   while(t.feature)t=(t.feature==='x'?x:y)<=t.cut?t.left:t.right
   return t.value
  }
  for(let round=0;round<trees;round++){
   const ids=range(n),prob=logits.map(sigmoid)
   const goal=train.map((p,i)=>boost?p.c-prob[i]:p.c)
   function grow(samples,level){
    const m=samples.length,total=samples.reduce((s,i)=>s+goal[i],0),value=total/m
    const stop=()=>{
     if(!boost)return {value}
     const curvature=samples.reduce((s,i)=>s+prob[i]*(1-prob[i]),0)
     return {value:clamp(total/(curvature+1e-6),-5,5)}
    }
    if(level===depth||m<leaf*2||samples.every(i=>Math.abs(goal[i]-goal[samples[0]])<1e-10))return stop()
    let best=-Infinity,feature,cut
    const features=forest?[rnd()<.5?'x':'y']:['x','y']
    for(const a of features){
     samples.sort((i,j)=>train[i][a]-train[j][a])
     let sum=0
     for(let j=1;j<=m-leaf;j++){
      sum+=goal[samples[j-1]]
      const l=train[samples[j-1]][a],r=train[samples[j]][a]
      if(j<leaf||l===r)continue
      // Between-node variance is equivalent to Gini gain for binary labels.
      const gain=sum*sum/j+(total-sum)**2/(m-j)-total*value
      if(gain>best){best=gain;feature=a;cut=(l+r)/2}
     }
    }
    if(!feature)return stop()
    const left=[],right=[]
    for(let i of samples)(train[i][feature]<=cut?left:right).push(i)
    if(!left.length||!right.length)return stop()
    return {feature,cut,left:grow(left,level+1),right:grow(right,level+1)}
   }
   const root=grow(forest?ids.map(()=>Math.floor(rnd()*n)):ids,0)
   roots.push(root)
   if(boost)for(let i=0;i<n;i++)logits[i]+=rate*evalTree(root,train[i].x,train[i].y)
  }
  function predict(x,y){
   let f=0
   for(let i=0;i<roots.length;i++)f+=evalTree(roots[i],x,y)
   return boost?sigmoid(offset+rate*f):f/roots.length
  }
  // Report individual leaf fractions only where prediction averages them.
  if(forest)return {roots,predict,treeScores:(x,y)=>roots.map(t=>evalTree(t,x,y))}
  return {roots,predict}
 }
 function nearest(points,x,y){
  let m=Infinity,j=-1
  for(let i=0;i<points.length;i++){
   const a=points[i],d=(a.x-x)**2+(a.y-y)**2
   if(d<m){j=i;m=d}
  }
  return j
 }
 function centroids(a,labels,k){return range(k).map(j=>mean(a.filter((_,i)=>labels[i]===j)))}
 function kmeans(train,{k,steps}){
  // K-means++ seeding with a reproducible random draw.
  const rnd=rng(291)
  k=Math.min(k,train.length)
  let centers=[train[Math.floor(train.length*rnd())]],labels
  while(centers.length<k){
   const weights=train.map(p=>d2(p,centers[nearest(centers,p.x,p.y)]))
   const sum=weights.reduce((s,t)=>s+t,0)
   if(sum===0)break
   let r=rnd()*sum
   const i=weights.findIndex(x=>(r-=x)<=0)
   centers.push(train[i<0?0:i])
  }
  const assign=()=>train.map(p=>nearest(centers,p.x,p.y))
  const trace=[centers]
  for(let it=0;it<steps;it++){
   labels=assign()
   const next=centroids(train,labels,centers.length)
   centers=centers.map((p,i)=>labels.includes(i)?next[i]:p)
   trace.push(centers)
  }
  labels=assign()
  return {labels,centers,trace,predict:(x,y)=>nearest(centers,x,y)}
 }
 // Evaluate the actual fitted partition. Silhouette uses Euclidean distances,
 // whereas the k-means objective sums squared distances to the chosen centers.
 function clusterScores({train,labels,centers}){
  const counts=centers.map(()=>0)
  let cost=0
  train.forEach(({x,y},i)=>{
   const j=labels[i],c=centers[j]
   cost+=(x-c.x)**2+(y-c.y)**2
   counts[j]++
  })
  const used=counts.filter(Boolean).length
  if(used<2||used===train.length)return {cost,counts,separation:null}
  const values=train.map((p,i)=>{
   const own=labels[i]
   if(counts[own]===1)return 0
   const totals=centers.map(()=>0)
   train.forEach((q,j)=>{totals[labels[j]]+=Math.hypot(p.x-q.x,p.y-q.y)})
   const a=totals[own]/(counts[own]-1)
   let b=Infinity
   for(let j=0;j<counts.length;j++){
    if(j!==own&&counts[j])b=Math.min(b,totals[j]/counts[j])
   }
   const scale=Math.max(a,b)
   return scale?(b-a)/scale:0
  })
  return {cost,counts,separation:values.reduce((s,v)=>s+v,0)/values.length}
 }
 function dbscan(train,{eps,minPts}){
  const n=train.length,R=eps**2,ids=range(n)
  const neighbors=train.map(p=>ids.filter(i=>d2(p,train[i])<=R))
  const labels=ids.map(()=>-1),core=neighbors.map(a=>a.length>=minPts),links=[]
  let k=0
  for(let start of ids){
   if(!core[start]||labels[start]!==-1)continue
   const queue=[start];labels[start]=k
   for(let j=0;j<queue.length;j++){
    for(let i of neighbors[queue[j]])if(labels[i]<0){
     labels[i]=k
     // Record the core point that first reached this neighbor.
     links.push([queue[j],i])
     if(core[i])queue.push(i)
    }
   }
   k++
  }
  const centers=centroids(train,labels,k)
  // Out-of-sample rule: inherit the closest core label within epsilon.
  const points=train.filter((_,i)=>core[i]),kept=labels.filter((_,i)=>core[i])
  function predict(x,y){
   const i=nearest(points,x,y)
   return i>=0&&d2(points[i],{x,y})<=R?kept[i]:-1
  }
  return {labels,centers,core,links,predict}
 }
 function hierarchical(train,{k}){
  const n=train.length,groups=range(n).map(i=>[i]),active=range(n)
  const D=train.map(p=>train.map(q=>Math.sqrt(d2(p,q))))
  // Unweighted pair-group method with arithmetic mean (average linkage).
  while(active.length>k){
   let a,b,min=Infinity
   for(let j=0;j<active.length;j++){
    const u=active[j]
    for(let h=0;h<j;h++){
     const v=active[h]
     if(D[u][v]<min){min=D[u][v];a=u;b=v}
    }
   }
   const x=groups[a].length,y=groups[b].length
   for(let i of active)if(i!==a&&i!==b)D[a][i]=D[i][a]=(x*D[a][i]+y*D[b][i])/(x+y)
   groups[a].push(...groups[b]);active.splice(active.indexOf(b),1)
  }
  const labels=range(n)
  active.forEach((g,c)=>groups[g].forEach(i=>labels[i]=c))
  const centers=centroids(train,labels,active.length)
  // Hierarchical clustering is transductive. Extend via nearest labeled point.
  return {labels,centers,predict:(x,y)=>labels[nearest(train,x,y)]}
 }
 const clustering=(train,id,p)=>({kmeans,dbscan,hierarchical})[id](train,p)
 function pca(train,method,{angle}){
  const center=mean(train),u=avg(train,p=>(p.x-center.x)**2),v=avg(train,p=>(p.y-center.y)**2)
  const r=avg(train,p=>(p.x-center.x)*(p.y-center.y)),theta=.5*Math.atan2(2*r,u-v)
  const vec=t=>({x:Math.cos(t),y:Math.sin(t)})
  const pc1=vec(theta),axis=vec(theta+angle*Math.PI/180)
  const ratio=a=>clamp((u*a.x*a.x+v*a.y*a.y+2*r*a.x*a.y)/(u+v||1),0,1)
  const predict=(x,y)=>(x-center.x)*axis.x+(y-center.y)*axis.y
  const project=(x,y)=>{const s=predict(x,y);return{x:center.x+s*axis.x,y:center.y+s*axis.y}}
  return {axis,pc1,center,predict,project,explained:ratio(axis),optimal:ratio(pc1)}
 }
 const algorithms={regression,classification,trees,clustering,pca,descent}
 function fit(lab,id,train,params={}){
  const methods=labs[lab].methods
  const m=id&&Object.hasOwn(methods,id)?id:Object.keys(methods)[0]
  const p={}
  for(const {key,min,max,value,step} of methods[m].controls){
   const x=params[key]??value,v=Number.isFinite(+x)?clamp(+x,min,max):value
   p[key]=Number.isInteger(step)?Math.round(v):v
  }
  if(!train.length)throw new RangeError('At least one training sample is required.')
  return Object.assign({lab,method:m,train,params:p},algorithms[lab](train,m,p))
 }
 const percent=f=>(100*f).toFixed(1)+'%'
 const num=(x,d=3)=>Math.abs(x)>=1e4?x.toExponential(1):x.toFixed(d)
 function metrics(m,test=[]){
  const {lab,train,predict}=m
  const held=!!test.length,set=held?test:train
  if(lab==='regression'){
   const mu=avg(set,p=>p.y),mse=avg(set,p=>(p.y-predict(p.x,p.y))**2),v=avg(set,p=>(p.y-mu)**2)
   return [[held?'Test RMSE':'Train RMSE',num(Math.sqrt(mse))],[held?'Test R²':'Train R²',v>0?num(1-mse/v):'—']]
  }
  if(lab==='descent')return [['Slope',num(m.w)],['Train MSE',num(m.trace.at(-1).loss,4)]]
  if(lab==='pca')return [['Variance kept',percent(m.explained)],['PC1 maximum',percent(m.optimal)]]
  if(lab==='clustering')return [['Clusters',String(new Set(m.labels.filter(v=>v>=0)).size)],['Noise points',String(m.labels.filter(v=>v<0).length)]]
  let tp=0,wrong=0
  for(const {x,y,c} of set){
   const p=+(predict(x,y)>=.5)
   if(p!==c)wrong++
   else if(c===1)tp++
  }
  return [[held?'Test accuracy':'Train accuracy',percent(1-wrong/set.length)],[held?'Test F1':'Train F1',2*tp+wrong?num(2*tp/(2*tp+wrong)):'—']]
 }
 return {labs,data,fit,metrics,clusterScores}
})()
if(typeof module!=='undefined')module.exports=ML
