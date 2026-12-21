// Tiny batches let us show every pair and every possible ordering directly.
// The workbook uses sorting and tie blocks to avoid enumerating these at scale.
function calculate(){
 function auc(mode,score){
  const y=mode===0?[1,0,0]:[1,0],scores=mode===0?[score,5,3]:[score,5]
  const pairs=scores.slice(1).map(other=>({other,credit:score>other?1:score===other ? .5 : 0}))
  return {y,scores,pairs,value:pairs.reduce((s,p)=>s+p.credit,0)/pairs.length}
 }
 function ndcg(mode,grade,k){
  const grades=[grade,0],scores=[[1,1],[2,1],[1,2]][mode]
  const gain=2**grade-1
  const first=gain,second=k===1?0:gain/Math.log2(3)
  const earned=mode===0?(first+second)/2:mode===1?first:second
  return {grades,scores,first,second,earned,value:first?earned/first:0}
 }
 function cosine(mode,k,magnitude){
  const size=[1,1e-200,1e200][magnitude]
  const q=[[1,0],[0,1],[-1,0],[0,0]][mode].map(x=>x*size)
  const docs={a:[-1,0],b:[0,0],c:[3,4]}
  const unit=([x,y])=>{
   const length=Math.hypot(x,y)
   return length?[x/length,y/length]:[0,0]
  }
  const u=unit(q)
  const list=Object.entries(docs).map(([id,x])=>{
   const dir=unit(x)
   return {id,x,dir,score:u[0]*dir[0]+u[1]*dir[1]}
  }).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id))
  return {q,u,docs,list,answer:list.slice(0,k)}
 }
 return {auc,ndcg,cosine}
}
function run(ui,calc){
 const {exercise,group,range,table,stats,fmt}=ui
 exercise('roc-auc',{mode:0,score:5},group('mode','Negative samples',['Two negatives','One negative'])+range('score','Positive score',1,7,1),
  ({mode,score})=>{
   const {pairs,value,scores}=calc.auc(mode,score)
   const bars=scores.map((x,i)=>`<div class="rankBar"><span>${!i?'Positive':'Negative '+i}</span><span><i style="width:${100*x/7}%"></i></span><b>${x}</b></div>`).join('')
   const evidence=pairs.map(({other,credit},i)=>['Pair '+(i+1),score+' vs '+other,credit===1?'Win':credit?'Tie':'Loss',credit])
   const rule=`<div class="runCalculation">AUC = (${pairs.map(p=>p.credit).join(' + ')}) / ${pairs.length} = <b>${value}</b></div>`
   const note=pairs.some(p=>p.credit===.5)?
    'Equal scores give no reason to put one case first. Randomly breaking the tie gives the positive a 50% chance of winning.':
    'Only the order matters. Moving a score without crossing or tying another leaves AUC unchanged. For larger batches, sort scores once and count the negatives below each group.'
   return [bars+table(['Pair','Scores','Result','Credit'],evidence,'Compare the positive against each negative')+rule,note,score===5?'Break the tie →':'Tie at 5 →']
  },s=>({score:s.score===5?6:5}))
 exercise('ndcg-at-k',{mode:0,k:1,grade:3},
  group('mode','Model order',['Equal scores','A first','B first'])+
  '<div class="runPair">'+range('grade','Grade of A',0,4,1)+range('k','Keep top k',1,3,1)+'</div>',
  ({mode,k,grade})=>{
   const {first,second,earned,value}=calc.ndcg(mode,grade,k)
   const order=(a,b,points,active)=>`<div class="rankOrder ${active?'used':''}"><span>1 · ${a}</span><span class="${k===1?'excluded':''}">2 · ${b}</span><b>${fmt(points)} pts</b><small>${active?mode?'Used':'½ chance':'Unused'}</small></div>`
   const explanation=`<p class="runRule">A earns 2<sup>${grade}</sup> − 1 = ${first} points in first place. ${k===1?'Second place is outside the cutoff.':'In second place divide by log₂(3), giving '+fmt(second)+' points.'}</p>`
   const rule=mode===0?`(${fmt(first)} + ${fmt(second)}) / 2 ≈ ${fmt(earned)}`:`${fmt(earned)} points from the chosen order`
   const division=grade===0?'No ideal gain · return 0':`NDCG ≈ ${fmt(earned)} / ${first} ≈ <b>${fmt(value)}</b>`
   const why=grade===0?'Both grades are zero. No order can earn points, so this workbook returns 0 by convention.':
    `Normalized discounted cumulative gain (NDCG) divides expected points by the best possible points. ${k===3?'There are only two results, so asking for three keeps both.':mode===0?'The tie makes the order uncertain. It doesn’t change either relevance grade.':'No tie means just one order gets credit.'}`
   return [explanation+order('A','B',first,mode!==2)+order('B','A',second,mode!==1)+`<div class="runCalculation">${rule}<br>${division}</div>`+
    stats([['Expected',fmt(earned)],['Best',first],['NDCG',fmt(value)]]),why,k===1?'Keep both results →':'Keep only the first →']
  },s=>({k:s.k===1?2:1}))
 function compass({list,u},mode){
  const ray=(x,y,size,color,label,offset=0)=>{
   if(!x&&!y)return ''
   const px=152+size*x,py=85-size*y
   const end=`${px},${py} ${px-8*x+4*y},${py+8*y+4*x} ${px-8*x-4*y},${py+8*y-4*x}`
   return `<line x1="152" y1="85" x2="${px}" y2="${py}" stroke="${color}" stroke-width="3"/><polygon points="${end}" fill="${color}"/><text x="${px+offset}" y="${py+(y?-9:20)}" fill="${color}">${label}</text>`
  }
  return `<svg viewBox="0 0 304 120" class="rankCompass" role="img" aria-label="Directions only. Document a points left, c points up and right, b is empty. Query ${['points right','points up','points left','is empty'][mode]}.">
    <path d="M15 85 H289 M152 6 V106" stroke="#cfcdbf"/><circle cx="152" cy="85" r="4" fill="#414337"/>
    ${list.map(r=>ray(...r.dir,73,'#2659a0',r.id)).join('')}
    ${ray(...u,58,'#b63920','Query',mode===2?17:0)}
    <text x="43" y="22" fill="#2659a0">Documents</text><text x="43" y="41" fill="#b63920">${mode===3?'No direction':'Query'}</text>
    <text x="148" y="105">b</text>
   </svg>`
 }
 exercise('cosine-top-k',{mode:0,k:2,magnitude:0},
  group('mode','Query direction',['Right','Up','Left','Empty'])+
  group('magnitude','Query magnitude',['Scale × 1','× 10⁻²⁰⁰','× 10²⁰⁰'])+range('k','Results to keep',0,4,1),
  ({mode,k,magnitude})=>{
   const a=calc.cosine(mode,k,magnitude)
   const rows=a.list.map((r,i)=>[r.id,'('+r.x.join(', ')+')',fmt(r.score),i<k?'<span class="winner">Keep</span>':'Skip'])
   const c=a.list.find(r=>r.id==='c')
   const formula=mode===3?'Without a query direction all scores are 0. Break ties by document ID.':
    `c has length 5. Its unit direction is (3/5, 4/5). Dot it with the unit query. ${a.u[0]} × 0.6 + ${a.u[1]} × 0.8 = ${fmt(c.score)}.`
   const note=`Return ${a.answer.map(r=>r.id).join(', ')||'an empty list'}. ${!k?'With k = 0 nothing is requested.':k>3?'Only three documents exist.':mode===3?'This zero-vector rule is a design choice.':magnitude?'Changing the length leaves direction unchanged. Compute lengths with hypot to avoid overflow or underflow.':'b outranks a negative score only because we assigned it zero. In a search system you could filter empty documents before ranking.'}`
   return [`<p class="runRule compact">Query (${a.q.join(', ')}) · Arrows show direction only.</p>`+compass(a,mode)+table(['ID','Inputs','Cosine','Top '+k],rows,'Documents in similarity order')+'<div class="runCalculation">'+formula+'</div>',note,mode===0?'Turn the query left →':'Point right →']
  },s=>({mode:s.mode===0?2:0}))
}
module.exports={calculate,run}
