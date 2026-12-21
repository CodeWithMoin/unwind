// Same two-dimensional teaching projection and full-dimensional distances as ISL 10.
const book=require('../isl/isl-10.cjs').lessons
const {points}=book[2].run(0,4)
const starts={'1 & 2':0,'1 & 8':1,'1 & 4':2}
const linkage=['Single','Average','Complete']
const data={
 points,
 runs:Object.fromEntries(Object.entries(starts).map(([key,index])=>[key,book[2].run(index,4).rounds])),
 trees:Object.fromEntries(linkage.map((key,i)=>[key,book[3].run(i,105).joins])),
 distances:book[3].run(1,105).d
}

function calculate({points,runs,trees,distances}){
 const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 function means(phase,start='1 & 2'){
  const stages=runs[start],limit=stages.length*2
  const i=Math.max(0,Math.ceil(phase/2)-1)
  const {centers,groups,next,before,after}=stages[i]
  const move=phase>0&&phase%2===0
  const previous=i?stages[i-1].groups:groups
  const switches=groups.flatMap((g,j)=>g===previous[j]?[]:[j+1])
  return {groups,centers:move?next:centers,previous:centers,move,limit,switches,
          before,loss:move?after:before,round:i+1}
 }
 function hierarchy(cut,method='Average'){
  const joins=trees[method]
  let groups=points.map((_,i)=>[i])
  let last=null
  for(const join of joins){
   if(join.height>cut)break
   const merged=join.left.concat(join.right)
   groups=groups.filter(g=>!merged.includes(g[0])).concat([merged])
   last=join
  }
  const focus=last||joins[0]
  const gaps=focus.left.flatMap(i=>focus.right.map(j=>distances[i][j]))
  return {joins,groups,focus,gaps,started:!!last}
 }
 function density(epsilon,min=3){
  const nearby=points.map(p=>points.flatMap((q,j)=>d(p,q)<=epsilon?[j]:[]))
  const core=nearby.map(row=>row.length>=min)
  const labels=points.map(()=>-1)
  let count=0
  for(let i=0;i<points.length;i++){
   if(!core[i]||labels[i]!==-1)continue
   labels[i]=count
   const queue=[i]
   for(const j of queue)for(const q of nearby[j]){
    if(labels[q]!==-1)continue
    labels[q]=count
    if(core[q])queue.push(q)
   }
   count++
  }
  const types=labels.map((id,i)=>core[i]?'Core':id===-1?'Noise':'Border')
  return {nearby,labels,types,count,noise:labels.filter(v=>v===-1).length}
 }
 return {points,means,hierarchy,density}
}

function examples({fmt},calc){
 const palette=['#245692','#a6371e','#47713e','#854472','#795624','#156970','#515385','#87323d']
 const source=text=>'<div class="paySource">NCI60 · '+text+'</div>'
 const svg=(label,body)=>`<svg role="img" aria-label="${label}" viewBox="0 0 340 180">${body}</svg>`
 const line=(x,y,u,v,c,width=1.6,dash='none')=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${width}" stroke-dasharray="${dash}"/>`
 const label=(x,y,t,c='#24251e')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}">${t}</text>`
 const loc=([x,y])=>[40+(x-19)*7,90-y*7]
 const points=calc.points.map(loc)
 const dot=([x,y],i,c,edge=false)=>`<circle cx="${x}" cy="${y}" r="9" fill="${edge?'white':c}" stroke="${c}" stroke-width="1.6"/>`+label(x,y+4,i+1,edge?c:'white')
 const ids=a=>a.map(i=>i+1).join(', ')
 function means(phase,start='1 & 2'){
  const {groups,centers,previous,move,limit,switches,before,loss,round}=calc.means(phase,start)
  const hubs=centers.map(loc)
  const old=previous.map(loc)
  const stable=phase===limit
  const toHub=phase===0?'':points.map((p,i)=>line(...p,...hubs[groups[i]],palette[groups[i]],1.3)).join('')
  const tracks=move?hubs.map((p,j)=>line(...old[j],...p,'#272820',2.8,'4 3')).join(''):''
  const glyphs=points.map((p,i)=>dot(p,i,phase?palette[groups[i]]:'#686960')).join('')
  const diamonds=hubs.map(([x,y],i)=>`<path d="M${x} ${y-14}l14 14 -14 14 -14 -14Z" fill="none" stroke="${palette[i]}" stroke-width="2.5"/>`).join('')
  const stage=!phase?'Start · two centers':('Round '+round+' · '+(move?'move to the means':'assign each point'))
  const member=j=>ids(groups.flatMap((g,i)=>g===j?[i]:[]))
  return [source('8 samples on the 2D map · diamonds are centers')+
   svg(stage+(phase?'. Group A includes '+member(0)+'. Group B includes '+member(1):' at '+start),toHub+tracks+glyphs+diamonds)+
   `<div class="mathStep"><span>${stage}</span><b>${phase} / ${limit}</b></div>`,
   !phase?'Centers begin at samples '+start+'.':(move?'Squared distance · '+fmt(before,1)+' → '+fmt(loss,1):'Squared distance · '+fmt(loss,1))+(stable?' · stable':''),
   !phase?'Next, connect each sample to the closer center.':move?(stable?'Another assignment changes nothing. Compare a different starting pair.':'The dashed tracks show where centers moved. Check the connections again.'):(switches.length?'Changed sides · '+switches.join(', ')+'. ':'')+'Group A · '+member(0)+'. Group B · '+member(1)+'.']
 }
 function hierarchy(cut,method='Average'){
  const {joins,groups,focus,gaps,started}=calc.hierarchy(cut,method)
  const X=i=>47+39*i,Y=h=>149-(h-65)*2.05
  const key=g=>g.join(',')
  const order=joins.at(-1).left.concat(joins.at(-1).right)
  const coords=new Map(order.map((id,i)=>[String(id),[X(i),Y(65)]]))
  const groupOf=i=>groups.findIndex(g=>g.includes(i))
  const color=i=>palette[groupOf(i)]
  let chart=groups.map((g,j)=>{
   const left=Math.min(...g.map(i=>order.indexOf(i)))
   return `<rect x="${X(left)-16}" y="${Y(cut)}" width="${39*g.length-7}" height="${179-Y(cut)}" rx="5" fill="${palette[j]}" opacity=".09"/>`
  }).join('')+order.map((id,i)=>dot([X(i),166],id,color(id))).join('')
  for(const j of joins){
   const [u,y]=coords.get(key(j.left)),[v,z]=coords.get(key(j.right)),h=Y(j.height)
   coords.set(key(j.left.concat(j.right)),[(u+v)/2,h])
   const c=j.height<=cut?color(j.left[0]):'#a4a397'
   chart+=`<path d="M${u} ${y}V${h}H${v}V${z}" stroke="${c}" fill="none" stroke-width="${j===focus?3:1.7}"/>`
  }
  const y=Y(cut)
  chart+=line(34,y,335,y,'#24251e',1.6,'4 3')+label(16,y+4,cut)
  const caption=(started?'Last join':'First join ahead')+' · ('+ids(focus.left)+') + ('+ids(focus.right)+') at '+focus.height.toFixed(2)+'.'
  const rule=method==='Single'?'Minimum':method==='Average'?'Mean':'Maximum'
  return [source('same 8 samples · all 6,830 measurements')+svg(caption+' Groups '+groups.map(ids).join(' and '),chart),
    groups.length+(groups.length===1?' group. ':' groups. ')+caption,
    rule+' of '+(gaps.length<=4?gaps.map(v=>v.toFixed(2)).join(', '):gaps.length+' cross-group distances')+'. Each shaded band below the cut is one group.']
 }
 function density(radius,min=3){
  const {nearby,labels,types,count,noise}=calc.density(radius,min)
  const [x,y]=points[3]
  const ring=`<circle cx="${x}" cy="${y}" r="${radius*7}" fill="#ece2c3" fill-opacity=".45" stroke="#816e38" stroke-dasharray="4 3"/>`
  const plot=svg('Neighborhood around sample 4. '+types.map((k,i)=>(i+1)+' '+k).join(', '),ring+
   nearby[3].map(i=>line(x,y,...points[i],'#816e38')).join('')+
   points.map((p,i)=>dot(p,i,labels[i]<0?'#6b6a60':palette[labels[i]],types[i]==='Border')).join(''))
  return [source('8 samples in 2D · circle around sample 4')+plot+
    `<div class="mathStep"><span>${count} ${count===1?'group':'groups'} · ${noise} noise</span><b>4 · ${types[3]}</b></div>
     <div class="nearCount"><span>Sample</span>${nearby.map((_,i)=>'<span>'+(i+1)+'</span>').join('')}
      <span>Count</span>${nearby.map((list,i)=>'<b aria-label="Sample '+(i+1)+', '+list.length+' including itself, '+types[i]+'">'+list.length+'</b>').join('')}</div>`,
    'Sample 4 reaches '+ids(nearby[3])+'. Count '+nearby[3].length+' including itself.',
    'Each point counts itself. A core needs '+min+' in reach. Hollow points are borders. Gray means noise.']
 }
 return {
  'k-means':['Step',0,8,1,0,8,'',means,
   ['Does starting with 1 & 8 reach the same low error as 1 & 2?',['Yes','No'],1,2,'This start stops at 1,246.5 after one round. Starting with 1 & 2 reaches 217.8 in four rounds.','1 & 8'],
   ['Start at',['1 & 2','1 & 8','1 & 4']],{maxFor:key=>calc.means(0,key).limit,interval:1250}],
  'hierarchical-clustering':['Cut height',70,130,1,73,105,'',hierarchy,
   ['At 105, does Single give fewer groups than Average?',['Yes','No'],0,105,'Single uses the closest pair. It already links six samples, leaving three groups in total. Average leaves five.','Single'],
   ['Linkage',['Single','Average','Complete'],'Average']],
  dbscan:['Radius',3,20,.5,3,14,'',density,
   ['With a minimum of 3, can sample 4 reach core status at radius 18?',['Yes','No'],0,18,'Samples 4, 5 and 7 are now in reach. Sample 4 becomes core and brings 5 into the group.',3],
   ['Minimum count',[2,3,4],3]]
 }
}
module.exports={data,calculate,examples}
