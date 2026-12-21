// Hitters and Carseats diagrams. Only trusted, built-in lessons reach this renderer.
window.lessonCharts=({blue,red,green,ink,fmt,label,line,svg,headline,key})=>{
 const row=(s,v)=>`<div class="classPair"><span>${s}</span><b>${v}</b></div>`
 const paint=(s,c)=>`<span style="color:${c}">${s}</span>`
 const cash=v=>'$'+v.toFixed(1)+'k'
 const pct=p=>fmt(p*100)+'%'
 const show=(s,i=0)=>`<g class="unfold" style="--i:${i}">${s}</g>`
 const box=(x,y,w,h,c,r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const table=(labels,rows)=>`<table class="wages"><thead><tr>${labels.map(t=>`<th>${t}</th>`).join('')}</tr></thead><tbody>${rows.map(([s,...cells])=>`<tr><th>${s}</th>${cells.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`
 const edge=(x,y,u,v,active)=>line(x,y,u,v,active?blue:'#bdbbad',active?'stroke-width="2.6" class="sweep" pathLength="1"':'stroke-width="1.4"')
 const node=(x,y,w,s,active)=>box(x-w/2,y,w,27,active?blue:'#ecebe3')+label(x,y+18,s,active?'white':ink,13)
 const leaf=(x,y,w,g,active)=>box(x-w/2,y,w,44,active?'#deecf8':'#f0efe7')+
  label(x,y+17,cash(g.pay),active?blue:ink,14)+label(x,y+34,g.n+(g.n===1?' player':' players'),ink,11)
 function split(out,[season],step){
  const {chosen,best,candidates,goLeft,player,parent,prediction}=out
  const {left,right,cut,rss}=chosen
  const summary=player+' years → '+(goLeft?'left':'right')+' → '+cash(prediction.pay)
  const stage=step===0?'Count players':step===1?'Add leaf errors':'Choose a split'
  const tree=node(180,4,185,'Years below '+cut+'?',true)+
   edge(180,31,84,69,goLeft)+edge(180,31,276,69,!goLeft)+
   label(77,50,'Yes · up to '+(Math.ceil(cut)-1),goLeft?blue:ink)+label(283,50,'No · '+Math.ceil(cut)+' or more',goLeft?ink:blue)+
   show(leaf(84,69,130,left,goLeft)+leaf(276,69,130,right,!goLeft),2)
  const costs=candidates.map((c,i)=>{
   const x=18+17*i,h=c.rss/parent.rss*46
   const color=c===chosen?blue:c===best?green:'#cac9bc'
   return `<g data-range="${c.a}">${box(x-6,183-h,12,h,color,2)+box(x-8,134,17,65,'transparent')+([1,4,8,12,16,20].includes(c.a)?label(x,197,c.a):'')}</g>`
  }).join('')
  const detail=step===0?label(180,147,left.n+' + '+right.n+' = 263 players',blue,15):
   step===1?label(180,147,fmt(left.rss,2)+' + '+fmt(right.rss,2)+' = '+fmt(rss,2)+' RSS',blue,14):
    label(180,129,'Split after season · squared log error')+costs
  const conversion=`<div class="probeText statInfo logGuess">Average log pay for ${prediction.n} ${prediction.n===1?'player':'players'} · ${fmt(prediction.mean,4)}<br><b>exp(${fmt(prediction.mean,4)}) × $1,000 ≈ ${cash(prediction.pay)}</b></div>`+
   row('Average pay in the same group',cash(prediction.meanPay))+
   key('The tree averages logs and converts back with exp. This geometric mean gives big salaries less pull than the ordinary average.')
  return {summary,caption:'Hitters · '+stage,
   body:headline(player+' years · '+(goLeft?'left':'right')+' leaf',cash(prediction.pay))+
    svg(summary+'. '+left.n+' players on left, '+right.n+' on right. Best split after season '+best.a+'.',tree+detail,step===0||step===1?162:201)+
    key(season===20?'The last two observed levels are 20 and 24 seasons. The midpoint is 22.':step===0||step===1?'The midpoint is '+cut+' years. Blue follows your player.':'Shorter bars mean less error. Tap a bar to try its split.')+
    (step<0?conversion:'')+
    row('Squared log error (RSS)',fmt(rss,2))+row('Best split','After '+best.a+' · '+fmt(best.rss,2)),
   math:[
    'Left mean = '+fmt(left.total,2)+' / '+left.n+' ≈ '+fmt(left.mean,3)+'. Right mean ≈ '+fmt(right.mean,3)+'.',
    'Parent RSS ≈ '+fmt(parent.rss,2)+'. Splitting saves '+fmt(parent.rss-rss,2)+' squared log units.',
    'Your player reaches a mean log pay of '+fmt(prediction.mean,4)+'. exp('+fmt(prediction.mean,4)+') × $1,000 ≈ '+cash(prediction.pay)+'.'
   ],
   evidence:['Check all 20 boundaries',table(['After','Left','Right','RSS'],candidates.map(c=>[c.a+(c===best?' ★':''),c.left.n,c.right.n,c.rss.toFixed(2)]))+
    '<p>★ Lowest training error. No player has 21, 22 or 23 seasons, so the last midpoint is 22. The salary in a leaf is a geometric mean. RSS uses squared differences in log pay.</p>']
  }
 }
 function prune(out,[alpha],step){
  const {best,options,years,hits,branch,leaf:selected}=out
  const n=best.leaves.length
  const summary=`${n} ${n===1?'leaf':'leaves'} · ${years} years, ${hits} hits → ${cash(selected.pay)}`
  const side=j=>{
   const u=90+j*180,active=branch>>1===j
   const leaves=best.leaves.filter(g=>(g.ids[0]>>1)===j)
   const fork=edge(180,29,u,62,active)+label(u,46,j?'5+ years':'1–4 years')
   if(leaves.length===1)return fork+show(leaf(u,62,130,leaves[0],active),1)
   return fork+show(node(u,62,131,'Hits below '+(j?'117.5':'15.5')+'?',active),1)+
    leaves.map((g,i)=>{
     const x=u+(i?44:-44)
     return edge(u,89,x,126,g===selected)+label(x+(i?12:-12),108,i?'No':'Yes')+show(leaf(x,126,85,g,g===selected),3)
    }).join('')
  }
  const tree=n===1?leaf(180,40,148,selected,true)+label(180,111,'One leaf for all players'):
   node(180,2,155,'Years below 4.5?',true)+side(0)+side(1)
  const bars=options.map((o,i)=>{
   const y=10+32*i,w=234/(210+4*alpha)
   return label(37,y+13,['1 leaf','2 leaves','3 · left','3 · right','4 leaves'][i])+
    box(76,y,o.rss*w,17,o===best?blue:'#a9bcd1',2)+box(76+o.rss*w,y,o.charge*w,17,red,2)+
    (o===best?label(332,y+14,'★',green,15):'')
  }).join('')
  const full=options[4].leaves[branch]
  const path=n===1?'No questions · all players':(years<4.5?'1–4 years':'5+ years')+
   (selected.ids.length===1?' → '+['0–15 hits','16+ hits','0–117 hits','118+ hits'][branch]:' → any hits')
  const levels=[options[4],options[3],options[1],options[0]]
  const cuts=levels.slice(1).map((o,i)=>o.rss-levels[i].rss)
  const controls=[0,Math.floor(cuts[0]),...cuts.map(Math.ceil)].map(v=>`<button data-range="${v}" aria-pressed="${v===alpha}" aria-label="Penalty ${v}">${v}</button>`).join('')
  const i=Math.max(0,3-n),benefit=cuts[i]
  const question=['the hits question for 1–4 years','the hits question for 5+ years','the years split'][i]
  const reason=`Keeping ${question} saves ${fmt(benefit,2)} in squared log error. One extra leaf costs ${alpha}, so ${alpha<benefit?'keep it':'remove it'}.`
  const before=full.n===selected.n?`Same ${full.n} players · ${cash(selected.pay)}`:
   `Before · ${full.n} players · ${cash(full.pay)}<br>Now · ${selected.n} players · ${cash(selected.pay)}`
  const audit=`<div class="transport lambdaPicks agePicks" role="group" aria-label="Try a penalty"><span>α</span>${controls}</div>`+
    `<div class="probeText pruneRoute"><b>${path}</b><br>${before}</div>`+key(reason)
  return {summary,caption:'Hitters · '+years+' years, '+hits+' hits',
   body:headline('Winning tree',n+(n===1?' leaf':' leaves'))+
    svg(step===1?'Training error plus leaf charge in five candidate trees. '+summary:summary,step===1?bars:tree+(step===0?label(180,187,'Each leaf fits one mean log salary'):step===2?label(180,187,'Minimum cost · '+fmt(best.cost,2),green):''),step===0||step===2?194:174)+
    (step<0?audit:key(step===1?'Blue · RSS　Red · leaf charge　★ Lowest cost':'Follow the blue path to the predicted pay.'))+
    row('Training RSS + penalty',fmt(best.rss,2)+' + '+alpha+' × '+n)+row('Total cost',fmt(best.cost,2)),
   math:[
    'This leaf pools '+selected.n+' players and predicts '+cash(selected.pay)+'. Its training RSS is '+fmt(selected.rss,2)+'.',
    'Charge = '+alpha+' × '+n+' = '+best.charge+'. Add '+fmt(best.rss,2)+' RSS for a total of '+fmt(best.cost,2)+'.',
    'The four-leaf tree costs '+fmt(options[4].cost,2)+'. Pruning saves '+fmt(options[4].cost-best.cost,2)+' at α = '+alpha+'.'
   ],
   evidence:['Compare all five possible trees',table(['Tree','RSS','Penalty','Total'],options.map((o,i)=>[['1 leaf','2 leaves','3 · left','3 · right','4 leaves'][i]+(o===best?' ★':''),fmt(o.rss,2),o.charge,fmt(o.cost,2)]))+
    `<p>Relative to the full tree, training error rises by ${fmt(best.rss-options[4].rss,2)} and penalties fall by ${fmt(options[4].charge-best.charge,2)}. The total drops by ${fmt(options[4].cost-best.cost,2)}.</p>`+
    '<p>The three-leaf trees keep just one question about hits. Left asks the players with fewer seasons. Right asks those with more. ★ marks the lowest total cost.</p>']
  }
 }
 function purity(out,[price,metric],step){
  const {parent,left,right,gain,after,name,misses}=out
  const summary='Below $'+price+' · '+pct(left.p)+' high sales. At least $'+price+' · '+pct(right.p)+'.'
  const group=(g,i)=>{
   const y=10+55*i
   return label(63,y+13,['All stores','Below $'+price,'$'+price+' or more'][i],ink,13)+
    box(128,y,220,17,'#e5ded0')+`<rect class="classShare" x="128" y="${y}" rx="4" width="${220*g.p}" height="17" fill="${blue}"/>`+line(238,y-3,238,y+19,ink,'stroke-width="1.75"')+
    label(63,y+32,g.positive+' / '+g.total,blue)+
    label(238,y+34,step===1?name+' = '+fmt(g.loss,3):pct(g.p)+' high · predict '+g.guess)
  }
  const presets=[95,125,130,150].map(v=>`<button data-range="${v}" aria-pressed="${price===v}">$${v}</button>`).join('')
  const yes=left.positive,no=left.total-yes
  const flips=left.guess==='Yes'?`We correct ${yes} misses and introduce ${no}. That saves ${yes-no} mistakes.`:
    'Both groups still predict No. All 164 high-sales stores are still missed.'
  const meaning=metric===2?'Error only counts wrong labels.':name+' also responds to the difference between the two shares.'
  const counts=`<div class="probeText statInfo splitCount"><b>Below $${price} · ${yes} high vs ${no} other → ${left.guess}</b><br>${flips} ${meaning}</div>`
  return {summary,caption:'Carseats · 400 simulated stores',
   body:'<div class="purityPlot">'+headline(name+' gain',fmt(gain,3))+
    svg(summary,group(parent,0)+group(left,1)+group(right,2)+
     (step===2?label(180,181,'Weighted score · '+fmt(after,3),green,14):''),step===2?190:163)+
     key('Blue · over 8,000 sold　│ Majority cutoff · 50%')+
     (step<0?`<div class="transport lambdaPicks pricePicks" role="group" aria-label="Try a price split">${presets}</div>`:'')+
     row(name+' before → after',fmt(parent.loss,3)+' → '+fmt(after,3))+row('Wrong labels','164 → '+misses)+(step<0?counts:'')+'</div>',
   math:[
    'Below $'+price+', p = '+left.positive+' / '+left.total+' ≈ '+pct(left.p)+'. The other group has '+right.positive+' / '+right.total+' ≈ '+pct(right.p)+'.',
    name+' below $'+price+' ≈ '+['2 × '+fmt(left.p,4)+' × '+fmt(1-left.p,4),'−p log₂ p − (1 − p) log₂(1 − p)','min('+fmt(left.p,4)+', '+fmt(1-left.p,4)+')'][metric]+' ≈ '+fmt(left.loss,4)+'.',
    '('+left.total+' × '+fmt(left.loss,4)+' + '+right.total+' × '+fmt(right.loss,4)+') / 400 ≈ '+fmt(after,4)+'. Gain ≈ '+fmt(gain,4)+'.'
   ],
   evidence:['See the label counts',table(['Price','High','Other','Wrong'],[parent,left,right].map((g,i)=>[['All','< $'+price,'≥ $'+price][i],g.positive,g.total-g.positive,g.misses]))+
    '<p>We predict the larger group in each leaf. A higher share of high sales does not have to cross the majority cutoff.</p>']
  }
 }
 purity.animate=(from,to)=>{
  const previous=from.querySelectorAll('.classShare')
  to.querySelectorAll('.classShare').forEach((bar,i)=>{
   const old=previous[i]?.getAttribute('width'),value=bar.getAttribute('width')
   if(old&&old!==value&&bar.animate)bar.animate([{width:old+'px'},{width:value+'px'}],{duration:420,easing:'ease-out'})
  })
 }
 function forest(out,[trees,features],step,frame,inspect=1){
  const {first,covered,all,oob}=out
  const {votes,eligible,actual}=first
  const summary=eligible+' of '+trees+' trees can grade player 1 · '+covered+' of 24 players covered'
  const id=Math.min(inspect,trees)
  const vote=votes[id-1],bag=out.bags[id-1]
  const reason=vote.copies?'Trained on player 1 · excluded':'Never saw player 1 · eligible'
  const picked='Tree '+id+' · '+vote.copies+(vote.copies===1?' copy':' copies')+' of player 1'
  const description=picked+'. '+reason+'. Estimate '+cash(Math.exp(vote.value))
  const coverage=covered===24?'All 24 players have a vote.':'No votes for players '+out.voteCounts.flatMap((v,j)=>v?[]:[j+1]).join(' and ')+'. Both scores omit them.'
  const size=trees>50?17:trees>10?30:32,cols=trees>50?20:Math.min(trees,10)
  const tiles=votes.map((v,i)=>{
   const x=180-cols*size/2+(i%cols)*size,y=51+size*Math.floor(i/cols)
   const tile=box(x,y,size-3,size-3,v.copies?'#ece9df':green,3)+
    label(x+(size-3)/2,y+size*.59,step===0?v.copies:v.copies?'×':'✓',v.copies?ink:'white',Math.min(size*.64,15))
   if(step>=0)return show(tile,i%cols/2)
   return `<g data-probe="${i+1}">${tile}<rect x="${x-1}" y="${y-1}" width="${size-1}" height="${size-1}" rx="4" fill="transparent" stroke="${id===i+1?ink:'none'}" stroke-width="2"/></g>`
  }).join('')
  const y=51+size*Math.ceil(trees/cols)
  const clue=step===0?'How many times did the tree draw player 1?':step===1?'Keep predictions from the green trees':step===2?'Repeat with a new eligible set for each row':'Which trees left player 1 out?'
  const draws=`<div class="treeBag" role="img" aria-label="Training player numbers in draw order: ${bag.map(v=>v+1).join(', ')}">${bag.map(v=>`<span class="${v===0?'inBag':''}">${v+1}</span>`).join('')}</div>`
  const inspectTree=`<div class="treeVote"><b>${picked}</b>${draws}${key('Each number is a player drawn for tree '+id+'.') }${row(reason,cash(Math.exp(vote.value)))}</div>`+
    row('Eligible trees together',cash(Math.exp(first.oob)))+key('The check means eligible, even if the estimate misses the actual $75k.')
  const overview=out.voteCounts.map((v,i)=>{
   const x=6+i%6*59,y=35+Math.floor(i/6)*36
   return box(x,y,53,30,v?'#e5efe9':'#f8e5dd')+label(x+26,y+12,'P'+(i+1),ink,10)+label(x+26,y+26,v,v?green:red,13)
  }).join('')
  return {summary,caption:features===2?'Bagging · 24 Hitters players':'Forest · one input per split',
   probe:step<0?{name:'Inspect a tree',min:1,max:trees,value:id,description}:undefined,
   body:headline(step===2?'Players scored':'Eligible for player 1',step===2?covered+' / 24':eligible+' / '+trees)+
    (step===2?svg(coverage+' Eligible trees by player: '+out.voteCounts.join(', '),label(180,18,'Eligible trees for each player')+overview,180):
     svg(summary,label(180,16,clue,ink,13)+label(180,37,step===0?'Tree 1 drew them 3 times · tree 2 drew them 0 times':'✓ Left out → can vote     × Trained on → skip')+tiles,y+3))+
     key(step===0?'Zero copies means an unseen player.':step===2?coverage:'Tree 1 saw player 1 three times. Tree 2 never saw them.'+(step<0?' Tap a tile to see its training draw.':''))+
     (step<0?inspectTree:'')+
     row('All trees · MSE',fmt(all,3))+row('Out of bag · MSE',fmt(oob,3))+
     key('Mean squared log error (MSE) · '+covered+' of 24 players scored. '+(step<0?coverage+' The all-tree score includes trees that saw the answer.':'')),
   math:[
    'P(omitted) = (23 / 24)²⁴ ≈ '+pct((23/24)**24)+'. Expect about '+fmt(trees*(23/24)**24)+' eligible trees. This draw gives '+eligible+'.',
    'Mean of '+eligible+' votes ≈ '+fmt(first.oob,4)+'. Player 1 contributes ('+fmt(first.oob,4)+' − '+fmt(actual,4)+')² ≈ '+fmt((first.oob-actual)**2,4)+'.',
    'Sum of eligible player errors ≈ '+fmt(oob*covered,4)+'. Divide by '+covered+' to get OOB MSE ≈ '+fmt(oob,4)+'.'
   ],
   evidence:['Inspect the votes for player 1',`<p>Player 1 has two seasons, 81 hits and $75k recorded pay. Their actual log pay is ${fmt(actual,3)}. Average the eligible log predictions, then undo the log to get ${cash(Math.exp(first.oob))}.</p>`+
    table(['Tree','Copies','Log estimate','Votes?'],votes.map((v,i)=>[i+1,v.copies,fmt(v.value,3),v.copies?'No':'Yes']))]
  }
 }
 function boost(out,[rounds],step,frame){
  const {history,learn,base,start,initialValidation,actual}=out
  const i=step>=0?rounds-1:frame,h=history[i]
  const summary='Round '+(i+1)+' of '+rounds+' · Train '+fmt(h.train,3)+' · Validate '+fmt(h.validation,3)
  const x=j=>36+304*j/Math.max(5,rounds),y=v=>173-123*v
  const points=history.slice(0,i+1)
  const path=(id,first,c,broken)=>`<polyline points="${x(0)},${y(first)} ${points.map((v,j)=>x(j+1)+','+y(v[id])).join(' ')}" stroke="${c}" stroke-width="2.2" ${broken?'stroke-dasharray="4 3"':''} fill="none"/><circle cx="${x(i+1)}" cy="${y(h[id])}" r="4" fill="${c}"/>`
  const grid=[0,.4,.8].map(v=>line(36,y(v),340,y(v))+label(17,y(v)+4,v)).join('')+
   [0,Math.max(5,rounds)].map(j=>label(x(j),190,j)).join('')+label(183,190,'Rounds · squared log error')
  const question=(h.j?'Hits':'Years')+' below '+h.cut+'?'
  const split=step===0?'Recorded − predicted':step===1?question:'Old guess + rate × correction → new guess'
  const adjustment=learn*h.correction
  const calculation=step===0?fmt(actual,3)+' − '+fmt(h.before,3)+' ≈ '+fmt(h.residual,3):
    step===1?'Leaf suggests '+fmt(h.correction,3):fmt(h.before,3)+' + '+learn+' × ('+fmt(h.correction,3)+') ≈ '+fmt(h.after,3)
  const best=points.reduce((j,v,k)=>v.validation<points[j].validation?k:j,0)
  const bestText=`Round ${best+1} · ${points[best].validation.toFixed(4)}`
  const converted=`${cash(Math.exp(h.before))} → ${cash(Math.exp(h.after))}`
  const direction=adjustment<0?'down':'up'
  const feature=h.j?'Hits':'Years'
  const rule=feature+(h.members[0].feature<h.cut?' < ':' ≥ ')+h.cut
  const sum=h.members.reduce((s,r)=>s+r.miss,0)
  const group=`${rule} puts player 1 in a ${h.groupSize}-player group. Their average miss says move ${direction} by ${fmt(Math.abs(h.correction),3)}. Apply ${pct(learn)} of that change in log pay.`
  const targets=table(['Player',feature,'Actual','Guess','Miss'],h.members.map(r=>[r.id,r.feature,fmt(r.actual,3),fmt(r.old,3),fmt(r.miss,3)]))
  const trace=`<p><b>${rule}</b> sends these players to the same leaf. Each miss is actual log pay minus the old guess. Those misses are the new tree’s targets.</p>${targets}
   <p>Sum of misses ÷ players ≈ ${fmt(sum,4)} ÷ ${h.groupSize} ≈ <b>${fmt(h.correction,4)}</b>. One leaf gives everyone the same correction because the mean minimizes squared error.</p>
   <p>For player 1, add ${pct(learn)} of that correction. Log pay goes from ${fmt(h.before,4)} to ${fmt(h.after,4)} (${converted}). The table rounds after calculation.</p>`
  const taps=step<0&&rounds>1?history.map((_,j)=>{
   const w=x(1)-x(0)
   return `<rect data-probe="${j+1}" x="${x(j+1)-w/2}" y="65" width="${j===rounds-1?w/2+6:w}" height="113" fill="transparent"/>`
  }).join(''):''
  const marker=`<circle cx="${x(best+1)}" cy="${y(points[best].validation)}" r="6.2" stroke="${red}" stroke-width="1.6" fill="none"/>`
  return {summary,caption:'Boosting · player 1',
   probe:step<0&&rounds>1?{name:'Review a boosting round',min:1,max:rounds,value:i+1,description:summary+'. '+converted}:undefined,
   body:headline('Round '+(i+1)+' of '+rounds,cash(Math.exp(h.after)))+
    svg(summary+'. '+split+'. '+calculation,label(180,14,split)+show(label(180,39,calculation,blue,18))+
     label(180,58,step===0?'Actual pay $75k · log pay '+fmt(actual,3):'Tree suggests '+fmt(h.correction,3)+' · apply '+pct(learn)+' → '+fmt(adjustment,3),green,13)+grid+
     path('train',start,blue,false)+path('validation',initialValidation,red,true)+marker+taps,198)+
    `<div class="probeText boostGuess"><b>${converted}</b> · actual $75k</div>`+key(group)+
    row(paint('━ Train · 24 players',blue),fmt(h.train,3))+row(paint('┄ Validate · 8 players',red),fmt(h.validation,3))+
    row('Lowest validation MSE so far',bestText)+key('The ring marks the lowest validation error so far. Lower is better.'+(step<0&&rounds>1?' Tap the graph or move the slider to review a round.':'')),
   detail:i+1<rounds?question+' The leaf suggests '+fmt(h.correction,3)+'. At rate '+learn+' the adjustment is '+fmt(adjustment,3)+' in log pay.':undefined,
   math:[
    'Starting mean ≈ '+fmt(base,3)+'. At round '+(i+1)+', player 1 has residual '+fmt(actual,3)+' − '+fmt(h.before,3)+' ≈ '+fmt(h.residual,3)+'.',
    question+' Left average residual ≈ '+fmt(h.a,3)+', right ≈ '+fmt(h.b,3)+'. Player 1 has two years and 81 hits.',
    'New log estimate ≈ '+fmt(h.before,4)+' + ('+fmt(adjustment,4)+') ≈ '+fmt(h.after,4)+'. Back in dollars that gives '+cash(Math.exp(h.after))+'.'
   ],
   evidence:['Why this correction? See the '+h.groupSize+' misses',trace+'<p><b>Errors through round '+(i+1)+'</b></p>'+table(['Round','Change','Train','Valid'],[[0,'—',fmt(start,3),fmt(initialValidation,3)],...points.map((r,j)=>[j+1,fmt(learn*r.correction,4),fmt(r.train,4),fmt(r.validation,4)])])+
    '<p>Change shows the adjustment to player 1 in log pay. The last two columns are mean squared errors across players. Lower is better.</p>']
  }
 }
 boost.seek=(out,n)=>Math.min(n,out.history.length)-1
 boost.playback={label:'boosting round',last:o=>o.history.length-1,delay:1650}
 split.question=({player,prediction,goLeft},[season,id],run)=>{
  const target=goLeft?player-1:player
  const other=run(target,id)
  return {
   prompt:`Split after season ${target}. Does the same ${player}-year player get a higher or lower salary prediction?`,
   values:[target,id],correct:other.prediction.pay>prediction.pay?0:1,
   why:`The player crosses from ${goLeft?'left to right':'right to left'}. The estimate changes from ${cash(prediction.pay)} to ${cash(other.prediction.pay)}. Each leaf uses the geometric mean salary of its own players.`
  }
 }
 prune.question=({leaf,years,hits,best},[alpha,id],run)=>{
  const next=alpha<10?10:0
  const after=run(next,id)
  const changed=after.leaf.n!==leaf.n
  return {
   prompt:`Set the cost per leaf to ${next}. Will the prediction change for the player with ${years} years and ${hits} hits?`,
   values:[next,id],correct:changed?0:1,
   why:`The tree goes from ${best.leaves.length} to ${after.best.leaves.length} leaves. `+(changed?
    `This player’s leaf changes from ${leaf.n} to ${after.leaf.n} training players. Pay moves from ${cash(leaf.pay)} to ${cash(after.leaf.pay)}.`:
    `The change happens on the other branch. This player still lands with the same ${leaf.n} training players at ${cash(leaf.pay)}.`)
  }
 }
 purity.question=({},[price,metric],run)=>{
  const next=price===130?95:130
  const {left,right,misses,parent,name,gain}=run(next,metric)
  return {
   prompt:`At a $${next} cutoff, how many fewer labels are wrong compared with one unsplit group?`,
   values:[next,metric],correct:misses===parent.misses?0:1,
   why:`The two leaves predict ${left.guess} and ${right.guess}. They miss ${left.misses} + ${right.misses} = ${misses} stores, saving ${parent.misses-misses} mistakes. ${name} gain is ${fmt(gain,4)}. `+(misses===parent.misses?'Different proportions can give the same majority label.':'The lower-price leaf changed its majority label.')
  }
 }
 forest.question=({},[trees,features],run)=>{
  const next=trees===5?10:5
  const {covered,voteCounts}=run(next,features)
  const missed=voteCounts.flatMap((n,i)=>n?[]:[i+1])
  return {
   prompt:`With ${next} trees and ${features===1?'one random input':'both inputs'} per split, will every player get an out-of-bag vote?`,
   values:[next,features],correct:missed.length?1:0,
   why:`${covered} of 24 have an eligible tree. `+(missed.length?
    `Players ${missed.join(' and ')} appeared in every training draw. Both scores omit them.`:
    'Each player was left out of at least one draw. With a different seed the coverage could change.')
  }
 }
 boost.question=({learn,history},[rounds,rate],run)=>{
  const next=rounds===30?5:30
  const after=run(next,rate)
  const before=history.at(-1).validation,final=after.history.at(-1).validation
  return {
   prompt:`Keep the rate at ${learn}. Will validation error be lower at round ${next} than at round ${rounds}?`,
   values:[next,rate],correct:final<before?0:1,
   why:`Validation error moves from ${fmt(before,6)} to ${fmt(final,6)}. Through round ${next}, the smallest error is ${fmt(after.lowest.value,6)} at round ${after.lowest.round}. Fitting training residuals can eventually hurt validation.`
  }
 }
 return {
  'splitting-a-tree':[split,'',['Higher','Lower']],
  'pruning':[prune,'',['Yes','No']],
  'impurity':[purity,'',['Zero','More than zero']],
  'random-forests-and-out-of-bag-error':[forest,'',['Yes','No']],
  'boosting':[boost,'',['Yes','No']]
 }
}
